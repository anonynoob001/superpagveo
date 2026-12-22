import {
  DEFAULT_AUTO_FALLBACK,
  DEFAULT_GATEWAY,
  GATEWAY_ADMIN_PIN,
} from "./config.js";

const KV_CONFIG_KEY = "active_gateway_config";

export const VALID_GATEWAYS = Object.freeze(["xspay", "pagveo"]);

export function normalizeGateway(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "xspay" || raw === "skalepay" || raw === "skale") return "xspay";
  if (raw === "pagveo") return "pagveo";
  return "";
}

export function getOtherGateway(gateway) {
  return gateway === "pagveo" ? "xspay" : "pagveo";
}

export function gatewayLabel(gateway) {
  return gateway === "pagveo" ? "PagVeo" : "SkalePay / XS Pay";
}

function parseBool(value, fallback) {
  if (typeof value === "boolean") return value;
  const raw = String(value ?? "").trim().toLowerCase();
  if (raw === "true" || raw === "1" || raw === "yes" || raw === "on") return true;
  if (raw === "false" || raw === "0" || raw === "no" || raw === "off") return false;
  return fallback;
}

export function hasKvBinding(env) {
  return Boolean(
    env &&
      env.GATEWAY_KV &&
      typeof env.GATEWAY_KV.get === "function" &&
      typeof env.GATEWAY_KV.put === "function",
  );
}

export function getExpectedAdminPin(env) {
  const envPin = env && typeof env.GATEWAY_ADMIN_PIN === "string"
    ? env.GATEWAY_ADMIN_PIN.trim()
    : "";
  return envPin || String(GATEWAY_ADMIN_PIN || "").trim();
}

function constantTimeEqual(a, b) {
  const sa = String(a || "");
  const sb = String(b || "");
  if (!sa || !sb || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

export function verifyAdminPin(request, env) {
  const expected = getExpectedAdminPin(env);
  if (!expected) return false;

  const headerPin = request.headers.get("x-admin-pin") || "";
  const authHeader = request.headers.get("authorization") || "";
  const bearerPin = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const provided = (headerPin || bearerPin).trim();

  return constantTimeEqual(provided, expected);
}

function normalizeStoredConfig(raw, fallbackActive, fallbackAuto, source, kvBound) {
  const active = normalizeGateway(raw && raw.active) || fallbackActive;
  const autoFallback = raw && typeof raw.autoFallback === "boolean"
    ? raw.autoFallback
    : fallbackAuto;
  const updatedAt = raw && typeof raw.updatedAt === "string" ? raw.updatedAt : null;
  return {
    active,
    autoFallback,
    updatedAt,
    source,
    kvBound,
  };
}

export async function getGatewayConfig(env) {
  const envActive = normalizeGateway(env && env.ACTIVE_GATEWAY);
  const envAuto = parseBool(env && env.AUTO_FALLBACK, DEFAULT_AUTO_FALLBACK);
  const defaultActive = normalizeGateway(DEFAULT_GATEWAY) || "xspay";
  const fallbackActive = envActive || defaultActive;
  const kvBound = hasKvBinding(env);

  if (kvBound) {
    try {
      const storedText = await env.GATEWAY_KV.get(KV_CONFIG_KEY);
      if (storedText) {
        const parsed = typeof storedText === "string" ? JSON.parse(storedText) : storedText;
        if (parsed && typeof parsed === "object" && normalizeGateway(parsed.active)) {
          return normalizeStoredConfig(parsed, fallbackActive, envAuto, "kv", true);
        }
      }
    } catch {
      // Fallback para memória / env / padrão
    }
  }

  const memConfig = globalThis.__XSPAY_GATEWAY_CONFIG;
  if (memConfig && typeof memConfig === "object" && normalizeGateway(memConfig.active)) {
    return normalizeStoredConfig(memConfig, fallbackActive, envAuto, "memory", kvBound);
  }

  if (envActive || (env && env.AUTO_FALLBACK !== undefined)) {
    return {
      active: fallbackActive,
      autoFallback: envAuto,
      updatedAt: null,
      source: "env",
      kvBound,
    };
  }

  return {
    active: defaultActive,
    autoFallback: Boolean(DEFAULT_AUTO_FALLBACK),
    updatedAt: null,
    source: "default",
    kvBound,
  };
}

export async function saveGatewayConfig({ active, autoFallback }, env) {
  const normalizedActive = normalizeGateway(active);
  if (!normalizedActive) {
    const error = new Error("Gateway inválido. Escolha 'xspay' ou 'pagveo'.");
    error.statusCode = 400;
    throw error;
  }

  const current = await getGatewayConfig(env);
  const nextAutoFallback = typeof autoFallback === "boolean"
    ? autoFallback
    : parseBool(autoFallback, current.autoFallback);

  const payload = {
    active: normalizedActive,
    autoFallback: nextAutoFallback,
    updatedAt: new Date().toISOString(),
  };

  globalThis.__XSPAY_GATEWAY_CONFIG = payload;

  const kvBound = hasKvBinding(env);
  if (kvBound) {
    await env.GATEWAY_KV.put(KV_CONFIG_KEY, JSON.stringify(payload));
    return {
      ...payload,
      source: "kv",
      kvBound: true,
    };
  }

  return {
    ...payload,
    source: "memory",
    kvBound: false,
  };
}
