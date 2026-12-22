import { cleanText, sendJson, xspayRequest } from "../_lib/xspay.js";
import { syncPaidTransaction, syncRefundedTransaction } from "../_lib/payment.js";

function getSyncedSet() {
  if (!globalThis.__XSPAY_WEBHOOK_SYNCED) globalThis.__XSPAY_WEBHOOK_SYNCED = new Set();
  return globalThis.__XSPAY_WEBHOOK_SYNCED;
}

function rememberSynced(key) {
  const set = getSyncedSet();
  if (set.size > 1000) set.clear();
  set.add(key);
}

export async function onRequestPost(context) {
  const { request } = context;

  const rawBody = await request.text();
  let event;
  try {
    event = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return sendJson(400, { success: false, error: "Payload inválido." });
  }

  const data = event && event.data && typeof event.data === "object" ? event.data : event;
  const txnId = cleanText(
    (data && data.id) || (event.transaction && event.transaction.id) || event.id,
    160,
  );

  if (!txnId || !/^[a-zA-Z0-9_-]+$/.test(txnId)) {
    return sendJson(400, { success: false, error: "Transação inválida." });
  }

  try {
    const transaction = await xspayRequest(`/transactions/${encodeURIComponent(txnId)}`, {
      method: "GET",
      timeoutMs: 25000,
    });
    const status = cleanText(transaction.status || data.status, 40);
    const fallbackCtx = {
      id: txnId,
      gateway: "xspay",
      user: (data && (data.user || data.customer || data.payer)) || event.user,
      metadata: (data && data.metadata) || event.metadata,
      createdAt: (event.transaction && event.transaction.created_at) || data.created_at,
      updatedAt: (event.transaction && event.transaction.updated_at) || data.updated_at,
    };

    if (status === "paid") {
      const dedupKey = `xspay:${txnId}:paid`;
      if (getSyncedSet().has(dedupKey)) {
        return sendJson(200, { success: true, paid: true, status: "paid", duplicate: true });
      }
      const sync = await syncPaidTransaction(transaction, request, fallbackCtx);
      if (sync.synced) rememberSynced(dedupKey);

      console.info(JSON.stringify({
        route: "/api/xspay-webhook",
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

    if (status === "refunded") {
      const dedupKey = `xspay:${txnId}:refunded`;
      if (getSyncedSet().has(dedupKey)) {
        return sendJson(200, { success: true, paid: false, refunded: true, status: "refunded", duplicate: true });
      }
      const sync = await syncRefundedTransaction(transaction, request, fallbackCtx);
      if (sync.synced) rememberSynced(dedupKey);
      return sendJson(200, {
        success: true,
        paid: false,
        refunded: true,
        status: "refunded",
        trackingSynced: sync.synced,
        trackouSynced: sync.trackouSynced,
      });
    }

    console.info(JSON.stringify({
      route: "/api/xspay-webhook",
      transactionId: txnId,
      status,
      success: true,
    }));
    return sendJson(200, { success: true, paid: false, status });
  } catch (error) {
    console.error(JSON.stringify({
      route: "/api/xspay-webhook",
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
