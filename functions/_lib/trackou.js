import { TRACKOU_WEBHOOK_SECRET, TRACKOU_WEBHOOK_URL } from "./config.js";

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

function resolveAmountCents(tx, product) {
  if (product && Number.isFinite(Number(product.priceCents)) && Number(product.priceCents) > 0) {
    return Math.round(Number(product.priceCents));
  }
  const raw = (tx && tx.amount !== undefined ? tx.amount : tx && tx.transaction && tx.transaction.amount);
  if (typeof raw === "string" && raw.includes(".")) {
    const num = Number(raw);
    if (Number.isFinite(num) && num > 0) return Math.round(num * 100);
  }
  const num = Number(raw);
  if (Number.isFinite(num) && num > 0) return Math.round(num);
  return 0;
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
  const nestedTx = tx.transaction && typeof tx.transaction === "object" ? tx.transaction : {};

  let eventName = "sale.approved";
  if (event === "sale.pending" || event === "cashin.created") {
    eventName = "sale.pending";
  } else if (event === "sale.refunded" || event === "cashin.refunded" || event === "refunded") {
    eventName = "sale.refunded";
  } else if (event === "sale.chargeback" || event === "chargeback") {
    eventName = "sale.chargeback";
  }

  const isPending = eventName === "sale.pending";
  const isRefunded = eventName === "sale.refunded";
  const txId = clean(transactionId || tx.id || nestedTx.id, 160);
  const createdIso = isoDate(createdAt || tx.created_at || tx.createdAt || nestedTx.created_at || saleDate);
  const eventIso = isoDate(
    isPending
      ? createdIso
      : isRefunded
        ? (saleDate || tx.refunded_at || tx.updated_at || nestedTx.updated_at || Date.now())
        : (saleDate || tx.paid_at || tx.updated_at || nestedTx.updated_at || Date.now()),
  );
  const amountCents = resolveAmountCents(tx, product);
  const mergedMetadata = mergeTrackingMetadata(tx.metadata, { product, tracking, ip, userAgent });

  const payload = {
    event: eventName,
    transaction_id: txId,
    external_id: clean(tracking.external_id || tracking.orderRef || txId, 160),
    gateway: "xspay",
    payment_method: "pix",
    status: isPending ? "pending" : isRefunded ? "refunded" : "paid",
    currency: "BRL",
    amount: Number((amountCents / 100).toFixed(2)),
    amount_cents: amountCents,
    product_id: clean(product && product.id, 64) || undefined,
    product_name: clean(product && product.name, 160) || undefined,
    offer_id: clean(product && product.id, 64) || undefined,
    offer_name: clean(product && product.name, 160) || undefined,
    customer_name: clean(customer.name, 160) || undefined,
    customer_email: clean(customer.email, 160) || undefined,
    customer_phone: clean(customer.phone, 40) || undefined,
    customer_document: clean(customer.document, 32) || undefined,
    sale_date: eventIso,
    created_at: createdIso,
    utm_source: mergedMetadata.utm_source || undefined,
    utm_medium: mergedMetadata.utm_medium || undefined,
    utm_campaign: mergedMetadata.utm_campaign || undefined,
    utm_content: mergedMetadata.utm_content || undefined,
    utm_term: mergedMetadata.utm_term || undefined,
    utm_id: mergedMetadata.utm_id || undefined,
    src: mergedMetadata.src || undefined,
    sck: mergedMetadata.sck || undefined,
    fbclid: mergedMetadata.fbclid || undefined,
    fbc: mergedMetadata.fbc || undefined,
    fbp: mergedMetadata.fbp || undefined,
    tk_id: mergedMetadata.tk_id || undefined,
    gclid: mergedMetadata.gclid || undefined,
    gbraid: mergedMetadata.gbraid || undefined,
    wbraid: mergedMetadata.wbraid || undefined,
    ttclid: mergedMetadata.ttclid || undefined,
    tblci: mergedMetadata.tblci || undefined,
    ttp: mergedMetadata.ttp || undefined,
    twclid: mergedMetadata.twclid || undefined,
    epik: mergedMetadata.epik || undefined,
    click_id: mergedMetadata.click_id || undefined,
    client_ip_address: mergedMetadata.client_ip_address || undefined,
    client_user_agent: mergedMetadata.client_user_agent || undefined,
    event_source_url: mergedMetadata.event_source_url || undefined,
    metadata: mergedMetadata,
  };

  if (isRefunded) {
    payload.refunded_at = eventIso;
  }

  return payload;
}

export async function sendTrackouSale(webhookPayload) {
  const webhookUrl = clean(TRACKOU_WEBHOOK_URL, 512);
  const webhookSecret = clean(TRACKOU_WEBHOOK_SECRET, 256);
  if (!webhookUrl || !webhookSecret) {
    return { skipped: true, reason: "not_configured" };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": webhookSecret,
      },
      body: JSON.stringify(webhookPayload),
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = new Error("A Trackou recusou o webhook.");
      error.statusCode = response.status >= 500 ? 502 : response.status;
      error.providerStatus = response.status;
      throw error;
    }
    return { skipped: false, statusCode: response.status };
  } catch (error) {
    if (error && error.name === "AbortError") {
      const timeoutError = new Error("Tempo limite excedido ao enviar evento para a Trackou.");
      timeoutError.statusCode = 504;
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
