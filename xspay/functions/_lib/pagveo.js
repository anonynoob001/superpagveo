import { PAGVEO_CLIENT_ID, PAGVEO_CLIENT_SECRET } from "./config.js";
import { cleanText } from "./xspay.js";

const PAGVEO_BASE_URL = "https://api.pagveo.com/v1";

function requirePagVeoAuthHeader() {
  const clientId = cleanText(PAGVEO_CLIENT_ID, 256);
  const clientSecret = cleanText(PAGVEO_CLIENT_SECRET, 256);
  if (
    !clientId ||
    !clientSecret ||
    clientId.includes("COLE_SEU_CLIENT_ID") ||
    clientSecret.includes("COLE_SEU_CLIENT_SECRET")
  ) {
    const error = new Error("Credenciais da PagVeo não configuradas no servidor.");
    error.statusCode = 503;
    throw error;
  }
  return `Basic ${btoa(`${clientId}:${clientSecret}`)}`;
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    const error = new Error("A PagVeo retornou uma resposta inválida.");
    error.statusCode = 502;
    throw error;
  }
}

export async function pagveoRequest(path, options = {}) {
  const authorization = requirePagVeoAuthHeader();
  const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 15000;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const { timeoutMs: _ignored, ...fetchOptions } = options;

  try {
    const response = await fetch(`${PAGVEO_BASE_URL}${path}`, {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        "Authorization": authorization,
        ...(fetchOptions.headers || {}),
      },
      signal: controller.signal,
    });
    const data = await readJson(response);

    if (!response.ok) {
      const apiMessage = (data && data.error && data.error.message)
        || (data && typeof data.message === "string" && data.message)
        || (data && typeof data.error === "string" && data.error);
      const error = new Error(apiMessage || "A PagVeo recusou a solicitação.");
      error.statusCode = response.status >= 500 ? 502 : response.status;
      error.providerStatus = response.status;
      error.providerCode = (data && data.error && data.error.code) || (data && data.code) || null;
      error.providerDetails = (data && data.error && Array.isArray(data.error.details))
        ? data.error.details
        : null;
      throw error;
    }
    return data;
  } catch (error) {
    if (error && error.name === "AbortError") {
      const timeoutError = new Error("Tempo limite excedido ao consultar a PagVeo.");
      timeoutError.statusCode = 504;
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
