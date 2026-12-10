import { PAGVEO_WEBHOOK_SECRET } from "../_lib/config.js";
import { cleanText, pagveoRequest, sendJson } from "../_lib/pagveo.js";
import { syncPaidTransaction } from "../_lib/payment.js";

function hexEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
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

  if (event && event.event === "ping") {
    return sendJson(200, { success: true, ping: true });
  }

  const data = event && event.data && typeof event.data === "object" ? event.data : event;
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

    if (status !== "paid") {
      console.info(JSON.stringify({
        route: "/api/pagveo-webhook",
        transactionId: txnId,
        status,
        success: true,
      }));
      return sendJson(200, { success: true, paid: false, status });
    }

    const sync = await syncPaidTransaction(transaction, request, {
      id: txnId,
      user: (data && data.payer) || event.user,
      metadata: (data && data.metadata) || event.metadata,
      createdAt: (data && data.created_at) || (event.transaction && event.transaction.created_at),
      updatedAt: (data && data.paid_at) || (event.transaction && event.transaction.updated_at),
    });

    console.info(JSON.stringify({
      route: "/api/pagveo-webhook",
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
