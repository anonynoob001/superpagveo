import { PAGVEO_WEBHOOK_SECRET } from "../_lib/config.js";
import { cleanText, sendJson } from "../_lib/xspay.js";
import { pagveoRequest } from "../_lib/pagveo.js";
import { syncMedEvent, syncPaidTransaction, syncRefundedTransaction } from "../_lib/payment.js";

function hexEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getSyncedSet() {
  if (!globalThis.__XSPAY_WEBHOOK_SYNCED) globalThis.__XSPAY_WEBHOOK_SYNCED = new Set();
  return globalThis.__XSPAY_WEBHOOK_SYNCED;
}

function rememberSynced(key) {
  const set = getSyncedSet();
  if (set.size > 1000) set.clear();
  set.add(key);
}

async function verifyPagVeoSignature(rawBody, signatureHeader) {
  const secret = cleanText(PAGVEO_WEBHOOK_SECRET, 256);
  if (!secret) return true;
  if (!signatureHeader) return false;

  const parts = {};
  for (const part of String(signatureHeader).split(",")) {
    const [k, v] = part.split("=");
    if (k && v) parts[k.trim()] = v.trim();
  }
  if (!parts.t || !parts.v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(parts.t)) >= 300) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sigBuf = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${parts.t}.${rawBody}`),
  );
  const expected = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hexEqual(parts.v1, expected);
}

async function fetchCashinSafe(cashinId) {
  if (!cashinId || !/^[a-zA-Z0-9_-]+$/.test(cashinId)) return {};
  try {
    return await pagveoRequest(`/cashins/${encodeURIComponent(cashinId)}`, { method: "GET" });
  } catch {
    return {};
  }
}

async function fetchMedSafe(medId, fallbackData) {
  if (!medId || !/^[a-zA-Z0-9_-]+$/.test(medId)) return fallbackData;
  try {
    return await pagveoRequest(`/meds/${encodeURIComponent(medId)}`, { method: "GET" });
  } catch {
    return fallbackData;
  }
}

async function findMedForCashinSafe(cashinId) {
  if (!cashinId || !/^[a-zA-Z0-9_-]+$/.test(cashinId)) return null;
  try {
    const list = await pagveoRequest(`/meds?q=${encodeURIComponent(cashinId)}`, { method: "GET" });
    const items = Array.isArray(list && list.data) ? list.data : [];
    return items.find((item) => item && item.cashin_id === cashinId) || items[0] || null;
  } catch {
    return null;
  }
}

export async function onRequestPost(context) {
  const { request } = context;

  const rawBody = await request.text();
  const signature = request.headers.get("X-PagVeo-Signature") || request.headers.get("x-pagveo-signature");
  const validSig = await verifyPagVeoSignature(rawBody, signature);
  if (!validSig) {
    return sendJson(401, { success: false, error: "Assinatura inválida." });
  }

  let event;
  try {
    event = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return sendJson(400, { success: false, error: "Payload inválido." });
  }

  const eventName = cleanText(
    (event && event.event) ||
    request.headers.get("X-PagVeo-Event") ||
    request.headers.get("x-pagveo-event"),
    64,
  );

  if (eventName === "ping") {
    return sendJson(200, { success: true, ping: true });
  }

  const data = event && event.data && typeof event.data === "object" ? event.data : event;

  if (eventName === "cashout.completed" || eventName === "cashout.failed") {
    return sendJson(200, { success: true, event: eventName, ignored: true });
  }

  if (eventName === "med.opened" || eventName === "med.updated") {
    const medId = cleanText(data && data.id, 160);
    const cashinId = cleanText(data && data.cashin_id, 160);

    if ((!medId || !/^[a-zA-Z0-9_-]+$/.test(medId)) && (!cashinId || !/^[a-zA-Z0-9_-]+$/.test(cashinId))) {
      return sendJson(400, { success: false, error: "MED inválido." });
    }

    try {
      const med = await fetchMedSafe(medId, data);
      const resolvedCashinId = cleanText((med && med.cashin_id) || cashinId, 160);
      const transaction = await fetchCashinSafe(resolvedCashinId);
      const sync = await syncMedEvent({
        eventName,
        eventId: cleanText(event && event.id, 160),
        med,
        transaction,
        request,
        createdAt: (event && event.created_at) || (med && med.created_at),
      });

      return sendJson(200, {
        success: true,
        event: eventName,
        medId: cleanText(med && med.id, 160) || medId,
        cashinId: resolvedCashinId || null,
        trackouSynced: sync.trackouSynced,
      });
    } catch (error) {
      console.error(JSON.stringify({
        route: "/api/pagveo-webhook",
        event: eventName,
        medId,
        cashinId,
        success: false,
        providerStatus: (error && error.providerStatus) || null,
        message: (error && error.message) || "med_webhook_failed",
      }));
      return sendJson(Number(error.statusCode) || 500, {
        success: false,
        error: "Não foi possível processar o MED.",
      });
    }
  }

  const txnId = cleanText(
    (data && data.id) || (event.transaction && event.transaction.id),
    160,
  );

  if (!txnId || !/^[a-zA-Z0-9_-]+$/.test(txnId)) {
    return sendJson(400, { success: false, error: "Transação inválida." });
  }

  try {
    const transaction = await pagveoRequest(`/cashins/${encodeURIComponent(txnId)}`, {
      method: "GET",
    });
    const status = cleanText(transaction.status, 40);
    const fallbackCtx = {
      id: txnId,
      gateway: "pagveo",
      user: (data && data.payer) || event.user,
      metadata: (data && data.metadata) || event.metadata,
      createdAt: (data && data.created_at) || (event.transaction && event.transaction.created_at),
      updatedAt: (data && data.paid_at) || (event.transaction && event.transaction.updated_at),
    };

    if (status === "paid") {
      const dedupKey = `pagveo:${txnId}:paid`;
      if (getSyncedSet().has(dedupKey)) {
        return sendJson(200, { success: true, paid: true, status: "paid", duplicate: true });
      }
      const sync = await syncPaidTransaction(transaction, request, fallbackCtx);
      if (sync.synced) rememberSynced(dedupKey);

      console.info(JSON.stringify({
        route: "/api/pagveo-webhook",
        transactionId: txnId,
        status: "paid",
        success: true,
        trackouSynced: sync.trackouSynced,
        metaSynced: sync.metaSynced,
      }));

      return sendJson(200, {
        success: true,
        paid: true,
        status: "paid",
        trackingSynced: sync.synced,
        trackouSynced: sync.trackouSynced,
        metaSynced: sync.metaSynced,
      });
    }

    if (status === "refunded" || eventName === "cashin.refunded") {
      const dedupKey = `pagveo:${txnId}:refunded`;
      if (getSyncedSet().has(dedupKey)) {
        return sendJson(200, { success: true, paid: false, refunded: true, status: "refunded", duplicate: true });
      }
      const sync = await syncRefundedTransaction(transaction, request, fallbackCtx);
      if (sync.synced) rememberSynced(dedupKey);
      return sendJson(200, {
        success: true,
        paid: false,
        refunded: true,
        status: status || "refunded",
        trackingSynced: sync.synced,
        trackouSynced: sync.trackouSynced,
      });
    }

    if (status === "med") {
      const med = await findMedForCashinSafe(txnId);
      let trackouSynced = false;
      if (med) {
        const sync = await syncMedEvent({
          eventName: "med.opened",
          eventId: cleanText(event && event.id, 160),
          med,
          transaction,
          request,
          createdAt: (event && event.created_at) || med.created_at,
        });
        trackouSynced = sync.trackouSynced;
      }
      return sendJson(200, {
        success: true,
        paid: false,
        status: "med",
        trackouSynced,
      });
    }

    console.info(JSON.stringify({
      route: "/api/pagveo-webhook",
      transactionId: txnId,
      status,
      success: true,
    }));
    return sendJson(200, { success: true, paid: false, status });
  } catch (error) {
    console.error(JSON.stringify({
      route: "/api/pagveo-webhook",
      transactionId: txnId,
      success: false,
      providerStatus: (error && error.providerStatus) || null,
      message: (error && error.message) || "webhook_failed",
    }));
    return sendJson(Number(error.statusCode) || 500, {
      success: false,
      error: "Não foi possível processar a confirmação.",
    });
  }
}
