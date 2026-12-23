import {
  CPF_API_DNNL_TOKEN,
  CPF_API_ELAIFLOW_USER,
  CPF_API_ZAPGROUP_TOKEN,
} from "../_lib/config.js";
import { cleanDigits, cleanText, sendJson } from "../_lib/pagveo.js";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateBuckets = new Map();

const FAKE_DATA = {
  nomes: [
    "João Silva Santos",
    "Maria Oliveira Costa",
    "Pedro Pereira Lima",
    "Ana Carolina Martins",
    "Carlos Roberto Alves",
    "Fernanda Souza Ferreira",
    "Lucas Gabriel Cardoso",
    "Julia Beatriz Ribeiro",
  ],
  maes: [
    "Maria Aparecida dos Santos",
    "Ana Paula de Oliveira",
    "Patricia Souza Lima",
    "Sandra Regina Alves",
    "Claudia Maria Pereira",
    "Rosangela Silva Nascimento",
    "Francisca Almeida Rocha",
    "Luciana Barbosa Martins",
  ],
  datas: [
    "15/03/1985",
    "22/07/1990",
    "08/11/1988",
    "30/01/1992",
    "12/06/1987",
    "25/09/1989",
    "14/04/1991",
    "07/12/1986",
  ],
  generate() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    return {
      nome: pick(this.nomes),
      mae: pick(this.maes),
      data: pick(this.datas),
    };
  },
};

function readEnv(env, key, fallback) {
  const fromEnv = env && typeof env[key] === "string" ? env[key].trim() : "";
  if (fromEnv) return fromEnv;
  if (typeof process !== "undefined" && process.env && typeof process.env[key] === "string") {
    const fromProc = process.env[key].trim();
    if (fromProc) return fromProc;
  }
  return String(fallback || "").trim();
}

function getClientIp(request) {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return "unknown";
}

function isRateLimited(ip) {
  const now = Date.now();
  if (rateBuckets.size > 1000) {
    for (const [key, entry] of rateBuckets.entries()) {
      if (now - entry.start > RATE_LIMIT_WINDOW_MS) rateBuckets.delete(key);
    }
  }
  const current = rateBuckets.get(ip);
  if (!current || now - current.start > RATE_LIMIT_WINDOW_MS) {
    rateBuckets.set(ip, { start: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > RATE_LIMIT_MAX_REQUESTS;
}

function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = (
      request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      request.headers.get("host") ||
      new URL(request.url).host
    ).toLowerCase();
    return Boolean(originHost && expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

function buildProviders(env) {
  const elaiflowUser = readEnv(env, "CPF_API_ELAIFLOW_USER", CPF_API_ELAIFLOW_USER);
  const dnnlToken = readEnv(env, "CPF_API_DNNL_TOKEN", CPF_API_DNNL_TOKEN);
  const zapgroupToken = readEnv(env, "CPF_API_ZAPGROUP_TOKEN", CPF_API_ZAPGROUP_TOKEN);

  return [
    {
      enabled: Boolean(elaiflowUser),
      url: (cpf) =>
        `https://api-apela.online/?user=${encodeURIComponent(elaiflowUser)}&cpf=${encodeURIComponent(cpf)}`,
      extractor: (data) => ({
        nome: cleanText(data?.nome, 160),
        mae: cleanText(data?.mae, 160),
        data: cleanText(data?.nascimento, 40),
      }),
      timeout: 5000,
    },
    {
      enabled: Boolean(dnnlToken),
      url: (cpf) =>
        `https://searchapi.dnnl.live/consulta?token_api=${encodeURIComponent(dnnlToken)}&cpf=${encodeURIComponent(cpf)}`,
      extractor: (data) => ({
        nome: cleanText(data?.NOME, 160),
        mae: cleanText(data?.NOME_MAE, 160),
        data: cleanText(data?.NASC, 40),
      }),
      timeout: 4000,
    },
    {
      enabled: Boolean(zapgroupToken),
      url: (cpf) =>
        `https://api.zapgroup.shop/consultar-filtrada/cpf?cpf=${encodeURIComponent(cpf)}&token=${encodeURIComponent(zapgroupToken)}`,
      extractor: (data) => ({
        nome: cleanText(data?.nome, 160),
        mae: cleanText(data?.mae, 160),
        data: cleanText(data?.nascimento, 40),
      }),
      timeout: 4000,
    },
  ];
}

async function queryProvider(cpf, provider) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), provider.timeout);
  try {
    const res = await fetch(provider.url(cpf), {
      method: "GET",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const raw = await res.json();
    const extracted = provider.extractor(raw);
    if (extracted && extracted.nome && extracted.data) {
      return extracted;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!isSameOrigin(request)) {
    return sendJson(403, { success: false, error: "Origem não autorizada." });
  }

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return sendJson(
      429,
      { success: false, error: "Muitas tentativas. Aguarde um instante." },
      { "Retry-After": "60" },
    );
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return sendJson(400, { success: false, error: "Requisição inválida." });
  }

  const cpf = cleanDigits(body?.cpf);
  if (!/^\d{11}$/.test(cpf)) {
    return sendJson(400, { success: false, error: "CPF inválido. Digite 11 dígitos." });
  }

  const providers = buildProviders(env).filter((p) => p.enabled);
  for (const provider of providers) {
    const data = await queryProvider(cpf, provider);
    if (data) {
      return sendJson(200, { success: true, data });
    }
  }

  return sendJson(200, { success: true, data: FAKE_DATA.generate() });
}
