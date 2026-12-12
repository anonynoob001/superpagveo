import { XSPAY_WEBHOOK_SECRET } from "../_lib/config.js";
import { cleanText, xspayRequest, sendJson } from "../_lib/xspay.js";
import { syncPaidTransaction, syncRefundedTransaction } from "../_lib/payment.js";

function secretEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function verifyXsPaySecret(request) {
  const expected = cleanText(XSPAY_WEBHOOK_SECRET, 256);
  if (!expected) return true;
  const provided = cleanText(
    request.headers.get("webhook-secret") ||
    request.headers.get("webhook_secret") ||
    request.headers.get("x-webhook-secret"),
    256,
  );
  return secretEqual(provided, expected);
}

export async function onRequestPost(context) {
  const { request } = context;

  if (!verifyXsPaySecret(request)) {
    return sendJson(401, { success: false, error: "Assinatura inválida." });
  }

  let payload;
  try {
    const rawBody = await request.text();
    payload = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return sendJson(400, { success: false, error: "Payload inválido." });
  }

  if (payload && payload.event === "ping") {
    return sendJson(200, { success: true, ping: true });
  }

  const nestedTx = payload && payload.transaction && typeof payload.transaction === "object"
    ? payload.transaction
    : {};

  const txnId = cleanText(
    (payload && payload.id) || nestedTx.id || (payload && payload.data && payload.data.id),
    160,
  );

  if (txnId.startsWith("test-")) {
    return sendJson(200, { success: true, test: true, ignored: true });
  }

  if (!txnId || !/^[a-zA-Z0-9_-]+$/.test(txnId)) {
    return sendJson(400, { success: false, error: "Transação inválida." });
  }

  try {
    const fetched = await xspayRequest(`/transactions/${encodeURIComponent(txnId)}`, {
      method: "GET",
    });

    const fetchedTx = fetched && fetched.transaction && typeof fetched.transaction === "object"
      ? fetched.transaction
      : {};

    const mergedTransaction = {
      ...payload,
      ...fetched,
      id: cleanText(fetched.id || fetchedTx.id || txnId, 160),
      user: fetched.user || fetched.customer || payload.user || payload.customer,
      metadata: {
        ...(payload && typeof payload.metadata === "object" && payload.metadata ? payload.metadata : {}),
        ...(fetched && typeof fetched.metadata === "object" && fetched.metadata ? fetched.metadata : {}),
      },
      transaction: {
        ...nestedTx,
        ...fetchedTx,
      },
    };

    const status = cleanText(
      fetched.status || fetchedTx.status,
      40,
    );

    const fallbackCtx = {
      id: txnId,
      user: (payload && (payload.user || payload.customer)) || undefined,
      metadata: (payload && payload.metadata) || undefined,
      createdAt: nestedTx.created_at || payload.created_at,
      updatedAt: nestedTx.updated_at || payload.updated_at,
    };

    if (status === "paid") {
      const sync = await syncPaidTransaction(mergedTransaction, request, fallbackCtx);

      console.info(JSON.stringify({
        route: "/api/xspay-webhook",
        transactionId: txnId,
        status: "paid",
        success: true,
        utmifySynced: sync.utmifySynced,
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
      const sync = await syncRefundedTransaction(mergedTransaction, request, fallbackCtx);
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
