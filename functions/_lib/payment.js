import { PRODUCTS, cleanDigits, cleanText } from "./pagveo.js";
import { buildTrackouMedEvent, buildTrackouSale, sendTrackouSale } from "./trackou.js";
import { clientIp, sendMetaEvent } from "./meta.js";

export function customerFromTransaction(transaction, fallback = {}) {
  const user = (transaction && (transaction.payer || transaction.customer || transaction.user)) || fallback.user || {};
  const metadata = (transaction && transaction.metadata) || fallback.metadata || {};
  return {
    name: cleanText(user.name || fallback.name, 120),
    email: cleanText(user.email || fallback.email || metadata.payer_email || metadata.email, 160).toLowerCase(),
    phone: cleanDigits(user.phone || fallback.phone || metadata.payer_phone || metadata.phone),
    document: cleanDigits(
      user.cpf ||
      (user.document && user.document.number) ||
      user.document ||
      fallback.cpf ||
      fallback.document,
    ),
  };
}

function resolveOrderContext(transaction, request, fallback = {}) {
  const tx = transaction && typeof transaction === "object" ? transaction : {};
  const metadata = tx.metadata || fallback.metadata || {};
  const offer = cleanText(metadata.offer, 32);
  const product = PRODUCTS[offer];
  const customer = customerFromTransaction(tx, fallback);
  const transactionId = cleanText(tx.id, 160) || cleanText(fallback.id, 160);
  const customerRef = cleanText(metadata.orderRef || metadata.external_id || transactionId, 160)
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 48) || "pedido";

  if (!customer.name) customer.name = "Cliente Superatendimento";
  if (!customer.email) customer.email = `cliente.${customerRef}@superatendimento.app`;

  const resolvedIp = cleanText(metadata.clientIp, 128) || clientIp(request);
  const resolvedUa = cleanText(metadata.userAgent, 512)
    || cleanText(request && request.headers && request.headers.get("user-agent"), 512);

  return {
    tx,
    metadata,
    offer,
    product,
    customer,
    transactionId,
    resolvedIp,
    resolvedUa,
  };
}

export async function syncPaidTransaction(transaction, request, fallback = {}) {
  const {
    tx,
    metadata,
    offer,
    product,
    customer,
    transactionId,
    resolvedIp,
    resolvedUa,
  } = resolveOrderContext(transaction, request, fallback);

  if (!product || !transactionId) {
    console.warn(JSON.stringify({
      route: "/api/payment-sync",
      transactionId,
      success: false,
      reason: "missing_order_context",
      hasOffer: Boolean(offer),
      hasProduct: Boolean(product),
      hasName: Boolean(customer.name),
      hasEmail: Boolean(customer.email),
      transactionFields: Object.keys(tx || {}).sort(),
      metadataFields: Object.keys(metadata || {}).sort(),
      customerFields: Object.keys(tx.payer || tx.customer || tx.user || {}).sort(),
    }));
    return { synced: false, reason: "missing_order_context" };
  }

  const approvedAt = metadata.payment_date || tx.paid_at || tx.updatedAt || fallback.updatedAt || new Date();

  const trackouPromise = sendTrackouSale(buildTrackouSale({
    event: "cashin.paid",
    transactionId,
    transaction: tx,
    product: { id: offer, ...product },
    customer,
    tracking: metadata,
    createdAt: metadata.createdAt || tx.created_at || tx.createdAt || fallback.createdAt,
    saleDate: approvedAt,
    ip: resolvedIp,
    userAgent: resolvedUa,
  }));
  const metaPromise = sendMetaEvent({
    eventName: "Purchase",
    eventId: transactionId,
    value: product.priceCents / 100,
    request,
    eventSourceUrl: metadata.event_source_url,
    user: {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      document: customer.document,
      externalId: metadata.external_id || metadata.orderRef,
      fbp: metadata.fbp,
      fbc: metadata.fbc,
    },
    customData: {
      content_name: product.name,
      content_ids: [offer],
      content_type: "product",
    },
  });

  const [trackouResult, metaResult] = await Promise.allSettled([
    trackouPromise,
    metaPromise,
  ]);
  const trackouSynced = trackouResult.status === "fulfilled" && !trackouResult.value.skipped;
  const metaSynced = metaResult.status === "fulfilled" && metaResult.value.sent;

  [
    { provider: "trackou", event: "cashin.paid", result: trackouResult, success: trackouSynced },
    { provider: "meta", event: "Purchase", result: metaResult, success: metaSynced },
  ].forEach(({ provider, event, result, success }) => {
    const reason = result.status === "rejected" ? result.reason : result.value;
    console[success ? "info" : "error"](JSON.stringify({
      route: "/api/payment-sync",
      provider,
      event,
      transactionId,
      success,
      providerStatus: (reason && reason.providerStatus) || null,
      message: success ? null : (reason && (reason.message || reason.reason)) || "tracking_failed",
    }));
  });

  const anySynced = trackouSynced || metaSynced;

  if (!anySynced) {
    const failure = trackouResult.status === "rejected"
      ? trackouResult.reason
      : metaResult.status === "rejected"
        ? metaResult.reason
        : new Error("Rastreamento de pagamento não configurado.");
    failure.statusCode = Number(failure.statusCode) || 502;
    throw failure;
  }

  return { synced: anySynced, trackouSynced, metaSynced };
}

export async function syncRefundedTransaction(transaction, request, fallback = {}) {
  const {
    tx,
    metadata,
    offer,
    product,
    customer,
    transactionId,
    resolvedIp,
    resolvedUa,
  } = resolveOrderContext(transaction, request, fallback);

  if (!transactionId) {
    return { synced: false, trackouSynced: false, reason: "missing_transaction_id" };
  }

  const refundedAt = tx.refunded_at || tx.updated_at || tx.updatedAt || fallback.updatedAt || new Date();
  const resolvedProduct = product ? { id: offer, ...product } : {
    id: offer || "seguro",
    priceCents: Number(tx.amount) || 0,
    name: cleanText(tx.description, 140) || "Pix",
  };

  const trackouResult = await sendTrackouSale(buildTrackouSale({
    event: "cashin.refunded",
    transactionId,
    transaction: tx,
    product: resolvedProduct,
    customer,
    tracking: metadata,
    createdAt: metadata.createdAt || tx.created_at || tx.createdAt || fallback.createdAt,
    saleDate: refundedAt,
    ip: resolvedIp,
    userAgent: resolvedUa,
  })).then(
    (value) => ({ status: "fulfilled", value }),
    (reason) => ({ status: "rejected", reason }),
  );
  const trackouSynced = trackouResult.status === "fulfilled" && !trackouResult.value.skipped;

  const reason = trackouResult.status === "rejected" ? trackouResult.reason : trackouResult.value;
  console[trackouSynced ? "info" : "error"](JSON.stringify({
    route: "/api/payment-sync",
    provider: "trackou",
    event: "cashin.refunded",
    transactionId,
    success: trackouSynced,
    providerStatus: (reason && reason.providerStatus) || null,
    message: trackouSynced ? null : (reason && (reason.message || reason.reason)) || "tracking_failed",
  }));

  if (!trackouSynced) {
    const failure = trackouResult.status === "rejected"
      ? trackouResult.reason
      : new Error("Rastreamento de reembolso não configurado.");
    failure.statusCode = Number(failure.statusCode) || 502;
    throw failure;
  }

  return { synced: trackouSynced, trackouSynced };
}

export async function syncMedEvent({
  eventName,
  eventId,
  med = {},
  transaction = {},
  request,
  createdAt,
}) {
  const tx = transaction && typeof transaction === "object" ? transaction : {};
  const metadata = (med && typeof med.metadata === "object" && med.metadata)
    || tx.metadata
    || {};
  const offer = cleanText(metadata.offer, 32);
  const product = PRODUCTS[offer];
  const customer = customerFromTransaction(tx, { user: med.payer });
  const resolvedIp = cleanText(metadata.clientIp, 128) || clientIp(request);
  const resolvedUa = cleanText(metadata.userAgent, 512)
    || cleanText(request && request.headers && request.headers.get("user-agent"), 512);

  const payload = buildTrackouMedEvent({
    event: eventName,
    eventId,
    med,
    transaction: tx,
    product: product ? { id: offer, ...product } : undefined,
    customer,
    tracking: metadata,
    createdAt: createdAt || med.created_at,
    ip: resolvedIp,
    userAgent: resolvedUa,
  });

  const result = await sendTrackouSale(payload);
  const trackouSynced = !result.skipped;
  console[trackouSynced ? "info" : "warn"](JSON.stringify({
    route: "/api/payment-sync",
    provider: "trackou",
    event: payload.event,
    medId: payload.data.id,
    cashinId: payload.data.cashin_id,
    medStatus: payload.data.status,
    success: trackouSynced,
  }));

  return { synced: trackouSynced, trackouSynced };
}
