import { XSPAY_API_KEY } from "./config.js";

const XSPAY_BASE_URL = "https://api.skalepayments.com.br";

export const PRODUCTS = Object.freeze({
  seguro: { priceCents: 2739, name: "Bolas de Natal Personalizadas" },
  up1: { priceCents: 2482, name: "Touca de Papai Noel" },
  up2: { priceCents: 2391, name: "Meias Natalinas Divertidas" },
  up3: { priceCents: 2037, name: "Mini Pisca-Pisca de LED" },
  up4: { priceCents: 2147, name: "Kit de Adesivos Natalinos para Janelas" },
  up5: { priceCents: 2239, name: "Kit de Laços e Enfeites para Árvore" },
  up6: { priceCents: 2361, name: "Vídeo Personalizado do Papai Noel" },
  up7: { priceCents: 2473, name: "Carta Personalizada do Papai Noel" },
  up8: { priceCents: 2186, name: "E-book com 100 Receitas para Ceia de Natal" },
  up9: { priceCents: 2058, name: "Ensaio Fotográfico Natalino com IA" },
  up10: { priceCents: 2327, name: "Pack de Brincadeiras para a Noite de Natal" },
  up11: { priceCents: 2439, name: "Kit de Atividades Natalinas Infantis" },
  up12: { priceCents: 3192, name: "Pack de Artes Natalinas Editáveis no Canva" },
  seguro_ds: { priceCents: 1182, name: "Kit de Fitas e Ganchos para Enfeites" },
  up1_ds: { priceCents: 1290, name: "Tiara Natalina de Rena" },
  up2_ds: { priceCents: 1290, name: "Pantufas Natalinas" },
  up3_ds: { priceCents: 1490, name: "Mini Estrela Iluminada para Árvore" },
  up4_ds: { priceCents: 990, name: "Adesivos Decorativos de Flocos de Neve" },
  up5_ds: { priceCents: 1290, name: "Kit de Mini Presentes Decorativos" },
  up6_ds: { priceCents: 990, name: "Certificado personalizado do Papai Noel" },
  up7_ds: { priceCents: 1290, name: "Áudio Personalizado do Papai Noel" },
  up8_ds: { priceCents: 990, name: "E-book de Sobremesas de Natal" },
  up9_ds: { priceCents: 990, name: "Cartão de Natal com foto da família" },
  up10_ds: { priceCents: 990, name: "Kit de Bingo Natalino" },
  up11_ds: { priceCents: 1290, name: "Livro de Histórias Natalinas Infantis" },
  up12_ds: { priceCents: 1490, name: "Downsell UP12 - Pack de Artes Natalinas Editáveis no Canva" },
});

export function cleanDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

export function cleanText(value, maxLength = 160) {
  return String(value || "").trim().slice(0, maxLength);
}

function requireXsPayApiKey() {
  const apiKey = cleanText(XSPAY_API_KEY, 256);
  if (!apiKey || apiKey.includes("COLE_SUA_CHAVE")) {
    const error = new Error("Credenciais da XS Pay não configuradas no servidor.");
    error.statusCode = 503;
    throw error;
  }
  return apiKey;
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    const error = new Error("A XS Pay retornou uma resposta inválida.");
    error.statusCode = 502;
    throw error;
  }
}

function extractApiErrorMessage(data) {
  if (!data || typeof data !== "object") return "";
  if (typeof data.message === "string" && data.message.trim()) return data.message.trim();
  if (Array.isArray(data.message) && data.message.length) return String(data.message[0]);
  if (typeof data.error === "string" && data.error.trim()) return data.error.trim();
  if (data.error && typeof data.error.message === "string") return data.error.message.trim();
  return "";
}

export async function xspayRequest(path, options = {}) {
  const apiKey = requireXsPayApiKey();
  const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 90000;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const { timeoutMs: _ignored, ...fetchOptions } = options;

  try {
    const response = await fetch(`${XSPAY_BASE_URL}${path}`, {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
        ...(fetchOptions.headers || {}),
      },
      signal: controller.signal,
    });
    const data = await readJson(response);

    if (!response.ok) {
      const apiMessage = extractApiErrorMessage(data);
      const error = new Error(apiMessage || "A XS Pay recusou a solicitação.");
      error.statusCode = response.status >= 500 ? 502 : response.status;
      error.providerStatus = response.status;
      error.providerCode = (data && data.error && data.error.code) || (data && data.code) || null;
      error.providerDetails = Array.isArray(data && data.message)
        ? data.message
        : (data && data.error && Array.isArray(data.error.details))
          ? data.error.details
          : null;
      throw error;
    }
    return data;
  } catch (error) {
    if (error && error.name === "AbortError") {
      const timeoutError = new Error("Tempo limite excedido ao consultar a XS Pay.");
      timeoutError.statusCode = 504;
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function sendJson(status, body, extraHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: Object.assign(
      { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
      extraHeaders || {},
    ),
  });
}
