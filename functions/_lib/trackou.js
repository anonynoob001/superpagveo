import { TRACKOU_PAGVEO_WEBHOOK_URL } from "./config.js";

function clean(value, maxLength = 512) {
  const text = String(value || "").trim();
  return text ? text.slice(0, maxLength) : "";
}

function isoDate(value) {
  let date = value instanceof Date ? value : new Date(value || Date.now());
  if (Number.isNaN(date.getTime())) date = new Date();
  return date.toISOString();
}

function mergeTrackingMetadata(baseMetadata = {}, { product, tracking = {}, ip, userAgent } = {}) {
  const merged = { ...(baseMetadata && typeof baseMetadata === "object" ? baseMetadata : {}) };
  const extra = {
    offer: clean(product && product.id, 64),
    product_id: clean(product && product.id, 64),
    product_name: clean(product && product.name, 160),
    offer_id: clean(product && product.id, 64),
    offer_name: clean(product && product.name, 160),
    utm_source: clean(tracking.utm_source, 255),
    utm_medium: clean(tracking.utm_medium, 255),
    utm_campaign: clean(tracking.utm_campaign, 255),
    utm_content: clean(tracking.utm_content, 255),
    utm_term: clean(tracking.utm_term, 255),
    utm_id: clean(tracking.utm_id, 255),
    src: clean(tracking.src, 255),
    sck: clean(tracking.sck, 255),
    fbclid: clean(tracking.fbclid, 512),
    fbc: clean(tracking.fbc, 255),
    fbp: clean(tracking.fbp, 255),
    gclid: clean(tracking.gclid, 255),
    gbraid: clean(tracking.gbraid, 255),
    wbraid: clean(tracking.wbraid, 255),
    ttclid: clean(tracking.ttclid, 255),
    tblci: clean(tracking.tblci || tracking.tbclid, 255),
    ttp: clean(tracking.ttp, 255),
    twclid: clean(tracking.twclid, 255),
    epik: clean(tracking.epik, 255),
    click_id: clean(tracking.click_id, 255),
    tk_id: clean(tracking.tk_id, 160),
    external_id: clean(tracking.external_id || tracking.orderRef, 160),
    event_source_url: clean(tracking.event_source_url, 2048),
    client_ip_address: clean(ip || tracking.clientIp, 128),
    client_user_agent: clean(userAgent || tracking.userAgent, 512),
  };

  for (const [key, val] of Object.entries(extra)) {
    if (val) merged[key] = val;
  }
  return merged;
}

function mergePayer(txPayer = {}, customer = {}) {
  const payer = { ...(txPayer && typeof txPayer === "object" ? txPayer : {}) };
  const payerName = clean(customer.name || payer.name, 160);
  const payerDoc = clean(customer.document || payer.document, 32);
  const payerEmail = clean(customer.email || payer.email, 160);
  const payerPhone = clean(customer.phone || payer.phone, 40);
  if (payerName) payer.name = payerName;
  if (payerDoc) payer.document = payerDoc;
  if (payerEmail) payer.email = payerEmail;
  if (payerPhone) payer.phone = payerPhone;
  return payer;
}

export function buildTrackouSale({
  event,
  transactionId,
  transaction,
  product,
  customer = {},
  tracking = {},
  createdAt,
  saleDate,
  ip,
  userAgent,
}) {
  const tx = transaction && typeof transaction === "object" ? transaction : {};
  let eventName = "cashin.paid";
  if (event === "sale.pending" || event === "cashin.created") {
    eventName = "cashin.created";
  } else if (event === "cashin.refunded" || event === "refunded") {
    eventName = "cashin.refunded";
  }

  const isPending = eventName === "cashin.created";
  const isRefunded = eventName === "cashin.refunded";
  const txId = clean(transactionId || tx.id, 160);
  const createdIso = isoDate(createdAt || tx.created_at || tx.createdAt || saleDate);
  const eventIso = isoDate(
    isPending
      ? createdIso
      : isRefunded
        ? (saleDate || tx.refunded_at || tx.updated_at || Date.now())
        : (saleDate || tx.paid_at || Date.now()),
  );
  const amountCents = Number.isFinite(Number(tx.amount)) && Number(tx.amount) > 0
    ? Math.round(Number(tx.amount))
    : (Math.round(Number(product && product.priceCents)) || 0);

  const mergedMetadata = mergeTrackingMetadata(tx.metadata, { product, tracking, ip, userAgent });
  const payer = mergePayer(tx.payer, customer);

  const { pix: _pix, spei: _spei, oxxo: _oxxo, ...txRest } = tx;
  const data = {
    ...txRest,
    id: txId,
    external_id: clean(tx.external_id || tracking.external_id || tracking.orderRef || txId, 160),
    status: isPending
      ? (clean(tx.status, 32) || "pending")
      : isRefunded
        ? "refunded"
        : "paid",
    currency: clean(tx.currency, 16) || "BRL",
    method: clean(tx.method, 32) || "pix",
    amount: amountCents,
    description: clean(tx.description || (product && product.name), 160),
    payer,
    paid_at: isPending ? null : (tx.paid_at ? isoDate(tx.paid_at) : eventIso),
    created_at: createdIso,
    env: clean(tx.env, 32) || "live",
    metadata: mergedMetadata,
  };
  if (isRefunded) {
    data.refunded_at = eventIso;
  }

  return {
    id: clean(`${txId}_${eventName}`, 180),
    event: eventName,
    env: clean(tx.env, 32) || "live",
    created_at: eventIso,
    data,
  };
}

export function buildTrackouMedEvent({
  event,
  eventId,
  med = {},
  transaction,
  product,
  customer = {},
  tracking = {},
  createdAt,
  ip,
  userAgent,
}) {
  const tx = transaction && typeof transaction === "object" ? transaction : {};
  const eventName = event === "med.updated" ? "med.updated" : "med.opened";
  const medId = clean(med.id, 160);
  const cashinId = clean(med.cashin_id || tx.id, 160);
  const medStatus = clean(med.status, 40) || "awaiting_defense";
  const createdIso = isoDate(createdAt || med.created_at || Date.now());
  const amountCents = Number.isFinite(Number(med.amount)) && Number(med.amount) >= 0
    ? Math.round(Number(med.amount))
    : (Number.isFinite(Number(tx.amount)) ? Math.round(Number(tx.amount)) : 0);
  const blockedCents = Number.isFinite(Number(med.blocked_amount)) && Number(med.blocked_amount) >= 0
    ? Math.round(Number(med.blocked_amount))
    : amountCents;

  const baseMeta = (med.metadata && typeof med.metadata === "object" ? med.metadata : tx.metadata) || {};
  const mergedMetadata = mergeTrackingMetadata(baseMeta, { product, tracking, ip, userAgent });
  const payer = mergePayer(tx.payer || med.payer, customer);

  const data = {
    ...med,
    id: medId || cashinId,
    cashin_id: cashinId || medId,
    protocol: clean(med.protocol, 120) || undefined,
    amount: amountCents,
    blocked_amount: blockedCents,
    reason: clean(med.reason, 255) || undefined,
    status: medStatus,
    created_at: med.created_at ? isoDate(med.created_at) : createdIso,
    env: clean(med.env || tx.env, 32) || "live",
    currency: clean(med.currency || tx.currency, 16) || "BRL",
  };

  if (Object.keys(payer).length) data.payer = payer;
  if (Object.keys(mergedMetadata).length) data.metadata = mergedMetadata;

  return {
    id: clean(eventId || `${medId || cashinId}_${eventName}_${medStatus}`, 180),
    event: eventName,
    env: clean(med.env || tx.env, 32) || "live",
    created_at: createdIso,
    data,
  };
}

export async function sendTrackouSale(webhookPayload) {
  const webhookUrl = clean(TRACKOU_PAGVEO_WEBHOOK_URL, 512);
  if (!webhookUrl) return { skipped: true, reason: "not_configured" };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const headers = {
      "Content-Type": "application/json",
    };
    if (webhookPayload && webhookPayload.event) {
      headers["X-PagVeo-Event"] = String(webhookPayload.event);
    }
    if (webhookPayload && webhookPayload.id) {
      headers["X-PagVeo-Delivery"] = String(webhookPayload.id);
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(webhookPayload),
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = new Error("A Trackou recusou o webhook PagVeo.");
      error.statusCode = response.status >= 500 ? 502 : response.status;
      error.providerStatus = response.status;
      throw error;
    }
    return { skipped: false, statusCode: response.status };
  } catch (error) {
    if (error && error.name === "AbortError") {
      const timeoutError = new Error("Tempo limite excedido ao enviar webhook PagVeo para a Trackou.");
      timeoutError.statusCode = 504;
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
