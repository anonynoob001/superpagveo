import { cleanText, pagveoRequest, sendJson } from "../_lib/pagveo.js";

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

    return sendJson(200, {
      success: true,
      paid: status === "paid",
      status,
      txnId: cleanText(transaction.id, 160) || txnId,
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
