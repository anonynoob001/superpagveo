import { cleanText, sendJson, xspayRequest } from "../_lib/xspay.js";
import { pagveoRequest } from "../_lib/pagveo.js";
import { getGatewayConfig, getOtherGateway, normalizeGateway } from "../_lib/gateway-config.js";

async function fetchFromGateway(gw, txnId) {
  if (gw === "pagveo") {
    return pagveoRequest(`/cashins/${encodeURIComponent(txnId)}`, {
      method: "GET",
      timeoutMs: 12000,
    });
  }
  return xspayRequest(`/transactions/${encodeURIComponent(txnId)}`, {
    method: "GET",
    timeoutMs: 20000,
  });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const params = new URL(request.url).searchParams;
  const txnId = cleanText(params.get("id"), 160);
  const requestedGw = normalizeGateway(params.get("gw"));

  if (!txnId || !/^[a-zA-Z0-9_-]+$/.test(txnId)) {
    return sendJson(400, {
      success: false,
      paid: false,
      error: "Transação inválida.",
    });
  }

  const gatewayCfg = await getGatewayConfig(env);
  const order = requestedGw
    ? [requestedGw, getOtherGateway(requestedGw)]
    : [gatewayCfg.active, getOtherGateway(gatewayCfg.active)];

  let transaction = null;
  let resolvedGw = null;
  let lastError = null;

  for (let i = 0; i < order.length; i++) {
    const gw = order[i];
    try {
      transaction = await fetchFromGateway(gw, txnId);
      resolvedGw = gw;
      break;
    } catch (err) {
      lastError = err;
      const status = Number((err && err.providerStatus) || (err && err.statusCode)) || 0;
      if (requestedGw && i === 0 && status !== 404 && status !== 400) {
        break;
      }
    }
  }

  if (!transaction) {
    const statusCode = Number(lastError && lastError.statusCode) || 500;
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

  const rawStatus = cleanText(transaction.status, 40) || "waiting_payment";
  const status = rawStatus === "waiting_payment" ? "pending" : rawStatus;

  return sendJson(200, {
    success: true,
    paid: rawStatus === "paid",
    status,
    rawStatus,
    gateway: resolvedGw,
    txnId: cleanText(transaction.id, 160) || txnId,
  });
}
