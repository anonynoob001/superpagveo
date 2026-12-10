import { TRACKOU_WEBHOOK_SECRET } from "./config.js";

const TRACKOU_WEBHOOK_URL = "https://trackou.io/api/webhooks/sales";

function clean(value, maxLength = 512) {
  const text = String(value || "").trim();
  return text ? text.slice(0, maxLength) : "";
}

function isoDate(value) {
  let date = value instanceof Date ? value : new Date(value || Date.now());
  if (Number.isNaN(date.getTime())) date = new Date();
  return date.toISOString();
}

export function buildTrackouSale({
  event,
  transactionId,
  product,
  customer = {},
  tracking = {},
  saleDate,
  ip,
  userAgent,
}) {
  const amount = Number(((Number(product && product.priceCents) || 0) / 100).toFixed(2));
  const payload = {
    event: event === "sale.pending" ? "sale.pending" : "sale.approved",
    transaction_id: clean(transactionId, 160),
    amount,
    currency: "BRL",
    platform: "PagVeo",
    gateway: "pagveo",
    payment_method: "pix",
    country: "BR",
    sale_date: isoDate(saleDate),
  };

  const optional = {
    product_id: clean(product && product.id, 64),
    product_name: clean(product && product.name, 160),
    offer_id: clean(product && product.id, 64),
    offer_name: clean(product && product.name, 160),
    customer_name: clean(customer.name, 160),
    customer_email: clean(customer.email, 160),
    customer_phone: clean(customer.phone, 40),
    utm_source: clean(tracking.utm_source, 255),
    utm_medium: clean(tracking.utm_medium, 255),
    utm_campaign: clean(tracking.utm_campaign, 255),
    utm_content: clean(tracking.utm_content, 255),
    utm_term: clean(tracking.utm_term, 255),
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
    client_ip_address: clean(ip, 128),
    client_user_agent: clean(userAgent, 512),
  };

  for (const [key, val] of Object.entries(optional)) {
    if (val) payload[key] = val;
  }

  return payload;
}

export async function sendTrackouSale(salePayload) {
  const secret = clean(TRACKOU_WEBHOOK_SECRET, 256);
  if (!secret) return { skipped: true, reason: "not_configured" };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(TRACKOU_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": secret,
      },
      body: JSON.stringify(salePayload),
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = new Error("A Trackou recusou o evento da venda.");
      error.statusCode = response.status >= 500 ? 502 : response.status;
      error.providerStatus = response.status;
      throw error;
    }
    return { skipped: false, statusCode: response.status };
  } catch (error) {
    if (error && error.name === "AbortError") {
      const timeoutError = new Error("Tempo limite excedido ao enviar venda para a Trackou.");
      timeoutError.statusCode = 504;
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
