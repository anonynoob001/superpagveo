import { sendJson, xspayRequest } from "../_lib/xspay.js";
import { pagveoRequest } from "../_lib/pagveo.js";
import {
  gatewayLabel,
  getGatewayConfig,
  normalizeGateway,
  saveGatewayConfig,
  verifyAdminPin,
} from "../_lib/gateway-config.js";

async function checkXsPayHealth() {
  const start = Date.now();
  try {
    await xspayRequest("/transactions/00000000-0000-0000-0000-000000000000", {
      method: "GET",
      timeoutMs: 7000,
    });
    return { ok: true, status: 200, latencyMs: Date.now() - start, message: "Online" };
  } catch (err) {
    const providerStatus = Number(err && err.providerStatus) || 0;
    const statusCode = Number(err && err.statusCode) || 0;
    if (providerStatus === 404 || providerStatus === 400) {
      return { ok: true, status: providerStatus, latencyMs: Date.now() - start, message: "Online" };
    }
    if (providerStatus === 401 || providerStatus === 403) {
      return { ok: false, status: providerStatus, latencyMs: Date.now() - start, message: "Chave inválida" };
    }
    if (statusCode === 504) {
      return { ok: false, status: 504, latencyMs: Date.now() - start, message: "Lento / Timeout" };
    }
    return {
      ok: false,
      status: providerStatus || statusCode || 502,
      latencyMs: Date.now() - start,
      message: (err && err.message) || "Indisponível",
    };
  }
}

async function checkPagVeoHealth() {
  const start = Date.now();
  try {
    await pagveoRequest("/cashins?limit=1", {
      method: "GET",
      timeoutMs: 7000,
    });
    return { ok: true, status: 200, latencyMs: Date.now() - start, message: "API respondeu (verifique criação PIX)" };
  } catch (err) {
    const providerStatus = Number(err && err.providerStatus) || 0;
    const statusCode = Number(err && err.statusCode) || 0;
    if (providerStatus === 401 || providerStatus === 403) {
      return { ok: false, status: providerStatus, latencyMs: Date.now() - start, message: "Credenciais inválidas" };
    }
    if (statusCode === 504) {
      return { ok: false, status: 504, latencyMs: Date.now() - start, message: "Lento / Timeout" };
    }
    return {
      ok: false,
      status: providerStatus || statusCode || 502,
      latencyMs: Date.now() - start,
      message: (err && err.message) || "Indisponível",
    };
  }
}

export async function onRequestGet(context) {
  const { request, env } = context;

  if (!verifyAdminPin(request, env)) {
    return sendJson(401, { success: false, error: "PIN incorreto." });
  }

  const checkHealth = new URL(request.url).searchParams.get("health") !== "0";
  const config = await getGatewayConfig(env);

  let health = null;
  if (checkHealth) {
    const [xspay, pagveo] = await Promise.all([checkXsPayHealth(), checkPagVeoHealth()]);
    health = { xspay, pagveo };
  }

  return sendJson(200, {
    success: true,
    config: {
      ...config,
      label: gatewayLabel(config.active),
    },
    health,
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!verifyAdminPin(request, env)) {
    return sendJson(401, { success: false, error: "PIN incorreto." });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const active = normalizeGateway(body.active || body.gateway);
  if (!active) {
    return sendJson(400, {
      success: false,
      error: "Gateway inválido. Escolha 'xspay' ou 'pagveo'.",
    });
  }

  try {
    const saved = await saveGatewayConfig(
      {
        active,
        autoFallback: body.autoFallback,
      },
      env,
    );

    return sendJson(200, {
      success: true,
      config: {
        ...saved,
        label: gatewayLabel(saved.active),
      },
    });
  } catch (error) {
    return sendJson(Number(error.statusCode) || 500, {
      success: false,
      error: (error && error.message) || "Não foi possível salvar a configuração.",
    });
  }
}
