import { cleanText, pagveoRequest, sendJson } from "../_lib/pagveo.js";
import { syncPaidTransaction, syncRefundedTransaction } from "../_lib/payment.js";

export async function onRequestGet(context) {
  const { request } = context;
  const txnId = cleanText(new URL(request.url).searchParams.get("id"), 160);

  if (!txnId || !/^[a-zA-Z0-9_-]+$/.test(txnId)) {
    return sendJson(400, {
      success: false,
      paid: false,
      error: "Transação inválida.",
    });
  }

  try {
    const transaction = await pagveoRequest(`/cashins/${encodeURIComponent(txnId)}`, {
      method: "GET",
    });
    const status = cleanText(transaction.status, 40);
    let trackingSynced = false;
    let trackouSynced = false;
    let metaSynced = false;

    if (status === "paid") {
      try {
        const sync = await syncPaidTransaction(transaction, request);
        trackingSynced = sync.synced;
        trackouSynced = Boolean(sync.trackouSynced);
        metaSynced = sync.metaSynced;
      } catch (error) {
        console.error(JSON.stringify({
          route: "/api/status",
          event: "paid_sync",
          transactionId: txnId,
          success: false,
          providerStatus: (error && error.providerStatus) || null,
          message: (error && error.message) || "tracking_failed",
        }));
      }
    } else if (status === "refunded") {
      try {
        const sync = await syncRefundedTransaction(transaction, request);
        trackingSynced = sync.synced;
        trackouSynced = Boolean(sync.trackouSynced);
      } catch (error) {
        console.error(JSON.stringify({
          route: "/api/status",
          event: "refunded_sync",
          transactionId: txnId,
          success: false,
          providerStatus: (error && error.providerStatus) || null,
          message: (error && error.message) || "tracking_failed",
        }));
      }
    }

    return sendJson(200, {
      success: true,
      paid: status === "paid",
      status,
      txnId: cleanText(transaction.id, 160) || txnId,
      trackingSynced,
      trackouSynced,
      metaSynced,
    });
  } catch (error) {
    const statusCode = Number(error.statusCode) || 500;
    return sendJson(statusCode, {
      success: false,
      paid: false,
      error: statusCode === 404
        ? "Transação não encontrada."
        : statusCode === 503
          ? "Gateway PIX não configurado."
          : "Não foi possível consultar o pagamento agora.",
    });
  }
}
