import { PRODUCTS, cleanDigits, cleanText, sendJson, xspayRequest } from "../_lib/xspay.js";
import { pagveoRequest } from "../_lib/pagveo.js";
import { getGatewayConfig, getOtherGateway } from "../_lib/gateway-config.js";
import { buildTrackouSale, sendTrackouSale } from "../_lib/trackou.js";
import { clientIp, sendMetaEvent } from "../_lib/meta.js";

function logTrackingResult({ provider, event, transactionId, gateway, result }) {
  const base = { route: "/api/pix", gateway, provider, event, transactionId };
  if (result.status === "rejected") {
    console.error(JSON.stringify({
      ...base,
      success: false,
      providerStatus: (result.reason && result.reason.providerStatus) || null,
      message: (result.reason && result.reason.message) || "tracking_failed",
    }));
    return;
  }
  const skipped = Boolean(result.value && (result.value.skipped || result.value.sent === false));
  console[skipped ? "warn" : "info"](JSON.stringify({
    ...base,
    success: !skipped,
    skipped,
    reason: (result.value && result.value.reason) || null,
  }));
}

function isValidCpf(cpf) {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(cpf[i]) * (10 - i);
  let d1 = (sum * 10) % 11;
  if (d1 === 10) d1 = 0;
  if (d1 !== Number(cpf[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += Number(cpf[i]) * (11 - i);
  let d2 = (sum * 10) % 11;
  if (d2 === 10) d2 = 0;
  return d2 === Number(cpf[10]);
}

function isPublicHttpsOrigin(origin) {
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || !host.includes(".")) return false;
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
      return false;
    }
    if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) {
      return false;
    }
    if (host.includes(":")) return false;
    return true;
  } catch {
    return false;
  }
}

function compactSourceUrl(rawUrl) {
  const full = cleanText(rawUrl, 2048);
  if (!full) return "";
  if (full.length <= 200) return full;
  try {
    const parsed = new URL(full);
    const base = `${parsed.origin}${parsed.pathname}`;
    if (base.length <= 200) return base;
  } catch {
    // ignore invalid URL
  }
  return full.slice(0, 200);
}

const METADATA_KEYS = [
  "offer",
  "orderRef",
  "createdAt",
  "external_id",
  "payer_name",
  "payer_email",
  "payer_phone",
  "tk_id",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
  "src",
  "sck",
  "fbclid",
  "fbp",
  "fbc",
  "gclid",
  "click_id",
  "clientIp",
  "userAgent",
  "event_source_url",
];

function buildMetadata(tracking) {
  const result = {};
  for (const key of METADATA_KEYS) {
    if (Object.keys(result).length >= 20) break;
    const raw = key === "event_source_url"
      ? compactSourceUrl(tracking[key])
      : cleanText(tracking[key], 200);
    if (raw) result[key] = raw;
  }
  return result;
}

function extractXsPayQrCode(transaction) {
  if (!transaction || typeof transaction !== "object") return "";
  return cleanText(
    (transaction.pix && (transaction.pix.qrcode || transaction.pix.copy_paste)) ||
      transaction.qrcode ||
      "",
    8192,
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function createXsPayCharge({
  upKey,
  product,
  name,
  email,
  phone,
  cpf,
  fallbackEmail,
  orderRef,
  externalId,
  baseUrl,
  metadata,
  createdAt,
  hasFallback,
}) {
  const timeoutMs = hasFallback ? 25000 : 90000;
  const txPayload = {
    amount: product.priceCents,
    paymentMethod: "pix",
    customer: {
      name,
      email,
      phone,
      document: {
        type: "cpf",
        number: cpf,
      },
    },
    items: [
      {
        title: cleanText(product.name, 140),
        unitPrice: product.priceCents,
        quantity: 1,
        tangible: false,
        externalRef: upKey,
      },
    ],
    pix: {
      expiresInDays: 1,
    },
    metadata,
  };

  if (isPublicHttpsOrigin(baseUrl)) {
    txPayload.postbackUrl = `${baseUrl}/api/xspay-webhook`;
  }

  let transaction;
  try {
    transaction = await xspayRequest("/transactions", {
      method: "POST",
      timeoutMs,
      headers: {
        "Idempotency-Key": externalId,
      },
      body: JSON.stringify(txPayload),
    });
  } catch (firstError) {
    if (firstError && firstError.providerStatus === 400) {
      const retryExternalId = `${externalId}_rt`.slice(0, 100);
      const retryPayload = {
        ...txPayload,
        customer: {
          name: "Cliente Superatendimento",
          email: fallbackEmail,
          phone: "11999999999",
          document: {
            type: "cpf",
            number: "00000000191",
          },
        },
        metadata: {
          offer: upKey,
          orderRef: cleanText(orderRef, 120),
          createdAt,
        },
      };
      delete retryPayload.postbackUrl;

      transaction = await xspayRequest("/transactions", {
        method: "POST",
        timeoutMs,
        headers: {
          "Idempotency-Key": retryExternalId,
        },
        body: JSON.stringify(retryPayload),
      });
    } else {
      throw firstError;
    }
  }

  const txnId = cleanText(transaction && transaction.id, 160);
  let qrcode = extractXsPayQrCode(transaction);

  if (txnId && !qrcode) {
    for (let attempt = 0; attempt < 2 && !qrcode; attempt++) {
      await sleep(1200);
      try {
        const refreshed = await xspayRequest(`/transactions/${encodeURIComponent(txnId)}`, {
          method: "GET",
          timeoutMs: 15000,
        });
        qrcode = extractXsPayQrCode(refreshed);
        if (qrcode) transaction = refreshed;
      } catch {
        // ignore poll retry error
      }
    }
  }

  if (!txnId || !qrcode) {
    const err = new Error("Resposta PIX incompleta na SkalePay / XS Pay.");
    err.statusCode = 502;
    throw err;
  }

  const rawStatus = cleanText(transaction.status, 40) || "waiting_payment";
  const normalizedStatus = rawStatus === "waiting_payment" ? "pending" : rawStatus;

  return {
    gateway: "xspay",
    txnId,
    qrcode,
    qrcodeImage: null,
    status: normalizedStatus,
    transaction,
  };
}

async function createPagVeoCharge({
  upKey,
  product,
  name,
  email,
  phone,
  cpf,
  fallbackEmail,
  orderRef,
  externalId,
  baseUrl,
  metadata,
  createdAt,
  hasFallback,
}) {
  const timeoutMs = hasFallback ? 12000 : 20000;
  const cashinPayload = {
    amount: product.priceCents,
    payer: {
      name,
      document: cpf,
      email,
      phone,
    },
    description: cleanText(product.name, 140),
    external_id: externalId,
    expires_in: 86400,
    metadata,
  };

  if (isPublicHttpsOrigin(baseUrl)) {
    cashinPayload.webhook_url = `${baseUrl}/api/pagveo-webhook`;
  }

  let transaction;
  try {
    transaction = await pagveoRequest("/cashins", {
      method: "POST",
      timeoutMs,
      headers: {
        "Idempotency-Key": externalId,
      },
      body: JSON.stringify(cashinPayload),
    });
  } catch (firstError) {
    const code = firstError && firstError.providerCode;
    const details = Array.isArray(firstError && firstError.providerDetails)
      ? firstError.providerDetails
      : [];
    const hasFieldError = (prefix) => details.some((d) => String((d && d.field) || "").startsWith(prefix));

    if (code === "invalid_webhook_url" || code === "validation_error") {
      const retryExternalId = `${externalId}_rt`.slice(0, 100);
      const retryPayload = {
        ...cashinPayload,
        external_id: retryExternalId,
        payer: { ...cashinPayload.payer },
        metadata: { ...cashinPayload.metadata },
      };

      if (code === "invalid_webhook_url" || hasFieldError("webhook_url")) {
        delete retryPayload.webhook_url;
      }
      if (hasFieldError("metadata")) {
        retryPayload.metadata = {
          offer: upKey,
          orderRef: cleanText(orderRef, 120),
          createdAt,
        };
      }
      if (hasFieldError("payer.name")) retryPayload.payer.name = "Cliente Superatendimento";
      if (hasFieldError("payer.document")) retryPayload.payer.document = "00000000191";
      if (hasFieldError("payer.email")) retryPayload.payer.email = fallbackEmail;
      if (hasFieldError("payer.phone")) retryPayload.payer.phone = "11999999999";

      transaction = await pagveoRequest("/cashins", {
        method: "POST",
        timeoutMs,
        headers: {
          "Idempotency-Key": retryExternalId,
        },
        body: JSON.stringify(retryPayload),
      });
    } else {
      throw firstError;
    }
  }

  const txnId = cleanText(transaction && transaction.id, 160);
  const qrcode = cleanText(transaction && transaction.pix && transaction.pix.copy_paste, 8192);
  if (!txnId || !qrcode) {
    const err = new Error("Resposta PIX incompleta na PagVeo.");
    err.statusCode = 502;
    throw err;
  }

  return {
    gateway: "pagveo",
    txnId,
    qrcode,
    qrcodeImage: (transaction.pix && transaction.pix.qr_code_base64) || null,
    status: cleanText(transaction.status, 40) || "pending",
    transaction,
  };
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const upKey = cleanText(body.upKey || body.offer, 32);
    const product = PRODUCTS[upKey];
    let name = cleanText(body.nome || body.name, 120);
    let cpf = cleanDigits(body.cpf || body.document);
    let email = cleanText(body.email, 160).toLowerCase();
    let phone = cleanDigits(body.phone || body.telefone || body.telephone);

    if (!product) {
      return sendJson(400, { success: false, error: "Oferta inválida." });
    }

    const utms = body.utms && typeof body.utms === "object" ? body.utms : {};
    const orderRef = cleanText(body.eid, 80) || `order_${Date.now()}`;
    const validCpf = isValidCpf(cpf);
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const validPhone = phone.length >= 10 && phone.length <= 15;
    const usedCustomerFallback =
      name.length < 3 || !validCpf || !validEmail || !validPhone;

    const fallbackEmail = `cliente.${orderRef.replace(/[^a-zA-Z0-9]/g, "").slice(0, 48)}@superatendimento.app`;
    if (name.length < 3) name = "Cliente Superatendimento";
    if (!validCpf) cpf = "00000000191";
    if (!validEmail) email = fallbackEmail;
    if (!validPhone) phone = "11999999999";

    const baseUrl = new URL(request.url).origin;
    const buyerIp = cleanText(clientIp(request), 128);
    const buyerUserAgent = cleanText(request.headers && request.headers.get("user-agent"), 512);
    const createdAt = new Date().toISOString();

    const tracking = {
      offer: upKey,
      orderRef,
      customerFallback: usedCustomerFallback ? "true" : "false",
      createdAt,
      payer_name: name,
      payer_email: email,
      payer_phone: validPhone ? phone : "",
      utm_source: cleanText(utms.utm_source, 120),
      utm_medium: cleanText(utms.utm_medium, 120),
      utm_campaign: cleanText(utms.utm_campaign, 120),
      utm_content: cleanText(utms.utm_content, 120),
      utm_term: cleanText(utms.utm_term, 120),
      utm_id: cleanText(utms.utm_id, 120),
      src: cleanText(utms.src, 120),
      sck: cleanText(utms.sck, 120),
      fbclid: cleanText(utms.fbclid || body.fbclid, 512),
      fbp: cleanText(body.fbp, 255),
      fbc: cleanText(body.fbc, 255),
      external_id: cleanText(body.eid, 160),
      event_source_url: cleanText(body.sourceUrl, 2048),
      tk_id: cleanText(utms.tk_id || body.tk_id, 160),
      gclid: cleanText(utms.gclid, 255),
      gbraid: cleanText(utms.gbraid, 255),
      wbraid: cleanText(utms.wbraid, 255),
      ttclid: cleanText(utms.ttclid, 255),
      tblci: cleanText(utms.tblci || utms.tbclid, 255),
      ttp: cleanText(utms.ttp || body.ttp, 255),
      twclid: cleanText(utms.twclid, 255),
      epik: cleanText(utms.epik, 255),
      click_id: cleanText(utms.click_id, 255),
      clientIp: buyerIp,
      userAgent: buyerUserAgent,
    };

    const metadata = buildMetadata(tracking);
    const externalId = `${upKey}_${orderRef}_${Date.now().toString(36)}`
      .replace(/[^a-zA-Z0-9-_:.]/g, "")
      .slice(0, 100);

    const gatewayCfg = await getGatewayConfig(env);
    const attemptOrder = gatewayCfg.autoFallback
      ? [gatewayCfg.active, getOtherGateway(gatewayCfg.active)]
      : [gatewayCfg.active];

    let created = null;
    let lastError = null;
    let fallbackUsed = false;

    for (let i = 0; i < attemptOrder.length; i++) {
      const gw = attemptOrder[i];
      const hasFallback = i < attemptOrder.length - 1;
      const args = {
        upKey,
        product,
        name,
        email,
        phone,
        cpf,
        fallbackEmail,
        orderRef,
        externalId: i === 0 ? externalId : `${externalId}_${gw}`.slice(0, 100),
        baseUrl,
        metadata,
        createdAt,
        hasFallback,
      };
      try {
        created = gw === "pagveo"
          ? await createPagVeoCharge(args)
          : await createXsPayCharge(args);
        fallbackUsed = i > 0;
        break;
      } catch (err) {
        lastError = err;
        console.error(JSON.stringify({
          route: "/api/pix",
          gateway: gw,
          attempt: i + 1,
          willFallback: hasFallback,
          providerStatus: (err && err.providerStatus) || null,
          providerCode: (err && err.providerCode) || null,
          message: (err && err.message) || "gateway_charge_failed",
        }));
      }
    }

    if (!created) {
      throw lastError || new Error("Nenhum gateway disponível.");
    }

    const trackingTasks = [
      {
        provider: "trackou",
        event: "cashin.created",
        promise: sendTrackouSale(buildTrackouSale({
          event: "cashin.created",
          transactionId: created.txnId,
          transaction: {
            ...created.transaction,
            amount: product.priceCents,
            metadata,
          },
          product: { id: upKey, ...product },
          customer: { name, email, phone, document: cpf },
          tracking,
          createdAt,
          saleDate: createdAt,
          ip: buyerIp,
          userAgent: buyerUserAgent,
        })),
      },
    ];

    const metaUser = {
      name,
      email,
      phone,
      document: cpf,
      externalId: tracking.external_id || orderRef,
      fbp: tracking.fbp,
      fbc: tracking.fbc,
    };
    const sourceUrl = tracking.event_source_url;
    const initiateCheckoutId = cleanText(body.icEventId, 160);
    const leadId = cleanText(body.leadEventId, 160);
    if (/^[a-zA-Z0-9._:-]+$/.test(initiateCheckoutId)) {
      trackingTasks.push({
        provider: "meta",
        event: "InitiateCheckout",
        promise: sendMetaEvent({
          eventName: "InitiateCheckout",
          eventId: initiateCheckoutId,
          value: product.priceCents / 100,
          request,
          eventSourceUrl: sourceUrl,
          user: metaUser,
          customData: {
            content_name: product.name,
            content_ids: [upKey],
            content_type: "product",
          },
        }),
      });
    }
    if (/^[a-zA-Z0-9._:-]+$/.test(leadId)) {
      trackingTasks.push({
        provider: "meta",
        event: "Lead",
        promise: sendMetaEvent({
          eventName: "Lead",
          eventId: leadId,
          request,
          eventSourceUrl: sourceUrl,
          user: metaUser,
        }),
      });
    }

    const trackingPromise = Promise.allSettled(trackingTasks.map((task) => task.promise))
      .then((results) => {
        results.forEach((result, index) => logTrackingResult({
          ...trackingTasks[index],
          gateway: created.gateway,
          transactionId: created.txnId,
          result,
        }));
      });

    if (context && typeof context.waitUntil === "function") {
      context.waitUntil(trackingPromise);
    } else {
      await trackingPromise;
    }

    return sendJson(201, {
      success: true,
      txnId: created.txnId,
      qrcode: created.qrcode,
      qrcodeImage: created.qrcodeImage,
      amount: product.priceCents / 100,
      status: created.status,
      gateway: created.gateway,
      fallbackUsed,
    });
  } catch (error) {
    const statusCode = Number(error && error.statusCode) || 500;
    console.error(JSON.stringify({
      route: "/api/pix",
      success: false,
      statusCode,
      providerStatus: (error && error.providerStatus) || null,
      providerCode: (error && error.providerCode) || null,
      providerDetails: (error && error.providerDetails) || null,
      message: (error && error.message) || "pix_failed",
    }));
    return sendJson(statusCode, {
      success: false,
      error: statusCode === 503
        ? "Gateway PIX não configurado."
        : "Não foi possível gerar o PIX agora.",
    });
  }
}
