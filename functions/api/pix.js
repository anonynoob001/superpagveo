import { PRODUCTS, cleanDigits, cleanText, xspayRequest, sendJson } from "../_lib/xspay.js";
import { buildUtmifyOrder, clientIp, sendUtmifyOrder } from "../_lib/utmify.js";
import { buildTrackouSale, sendTrackouSale } from "../_lib/trackou.js";
import { sendMetaEvent } from "../_lib/meta.js";

function logTrackingResult({ provider, event, transactionId, result }) {
  const base = { route: "/api/pix", provider, event, transactionId };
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

const XSPAY_METADATA_KEYS = [
  "offer",
  "orderRef",
  "createdAt",
  "external_id",
  "payer_name",
  "payer_phone",
  "payer_email",
  "payer_document",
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
  "gbraid",
  "wbraid",
  "ttclid",
  "tblci",
  "ttp",
  "twclid",
  "epik",
  "click_id",
  "clientIp",
  "userAgent",
  "event_source_url",
];

function buildXsPayMetadata(tracking) {
  const result = {};
  for (const key of XSPAY_METADATA_KEYS) {
    const raw = key === "event_source_url"
      ? compactSourceUrl(tracking[key])
      : cleanText(tracking[key], 200);
    if (raw) result[key] = raw;
  }
  return result;
}

export async function onRequestPost(context) {
  const { request } = context;

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const upKey = cleanText(body.upKey, 32);
    const product = PRODUCTS[upKey];
    let name = cleanText(body.nome, 120);
    let cpf = cleanDigits(body.cpf);
    let email = cleanText(body.email, 160).toLowerCase();
    let phone = cleanDigits(body.phone);

    if (!product) {
      return sendJson(400, { success: false, error: "Oferta inválida." });
    }

    const utms = body.utms && typeof body.utms === "object" ? body.utms : {};
    const orderRef = cleanText(body.eid, 80) || `order_${Date.now()}`;
    const validName = name.length >= 3;
    const validCpf = isValidCpf(cpf);
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const validPhone = phone.length >= 10 && phone.length <= 15;
    const usedCustomerFallback =
      !validName || !validCpf || !validEmail || !validPhone;

    const fallbackEmail = `cliente.${orderRef.replace(/[^a-zA-Z0-9]/g, "").slice(0, 48)}@superatendimento.app`;
    if (!validName) name = "Cliente Superatendimento";
    if (!validCpf) cpf = "00000000191";
    if (!validEmail) email = fallbackEmail;
    if (!validPhone) phone = "11999999999";

    const baseUrl = new URL(request.url).origin;

    const buyerIp = cleanText(clientIp(request), 128);
    const buyerUserAgent = cleanText(request.headers && request.headers.get("user-agent"), 512);

    const tracking = {
      offer: upKey,
      orderRef,
      customerFallback: usedCustomerFallback ? "true" : "false",
      createdAt: new Date().toISOString(),
      payer_name: validName ? name : "",
      payer_phone: validPhone ? phone : "",
      payer_email: validEmail ? email : "",
      payer_document: validCpf ? cpf : "",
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

    const xspayMetadata = buildXsPayMetadata(tracking);

    const externalId = `${upKey}_${orderRef}_${Date.now().toString(36)}`
      .replace(/[^a-zA-Z0-9-_:.]/g, "")
      .slice(0, 100);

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
      metadata: xspayMetadata,
    };

    if (isPublicHttpsOrigin(baseUrl)) {
      txPayload.postbackUrl = `${baseUrl}/api/xspay-webhook`;
    }

    let transaction;
    try {
      transaction = await xspayRequest("/transactions", {
        method: "POST",
        headers: {
          "Idempotency-Key": externalId,
        },
        body: JSON.stringify(txPayload),
      });
    } catch (firstError) {
      const providerStatus = Number(firstError && firstError.providerStatus) || 0;
      const code = firstError && firstError.providerCode;
      const details = Array.isArray(firstError && firstError.providerDetails)
        ? firstError.providerDetails
        : [];
      const hasFieldError = (prefix) => details.some((d) => String((d && (d.field || d.path)) || "").startsWith(prefix));
      const shouldRetryValidation =
        (providerStatus === 400 || providerStatus === 422) && code !== "INTERNAL_SERVER_ERROR";

      if (shouldRetryValidation) {
        const retryExternalId = `${externalId}_rt`.slice(0, 100);
        const retryPayload = {
          ...txPayload,
          customer: {
            ...txPayload.customer,
            document: { ...txPayload.customer.document },
          },
          items: txPayload.items.map((item) => ({ ...item })),
          pix: { ...txPayload.pix },
          metadata: { ...txPayload.metadata },
        };

        if (!details.length || hasFieldError("postbackUrl") || String(firstError.message || "").toLowerCase().includes("postback")) {
          delete retryPayload.postbackUrl;
        }
        if (hasFieldError("metadata")) {
          retryPayload.metadata = {
            offer: upKey,
            orderRef: cleanText(orderRef, 120),
            createdAt: tracking.createdAt,
          };
        }
        if (hasFieldError("customer.name")) retryPayload.customer.name = "Cliente Superatendimento";
        if (hasFieldError("customer.document")) retryPayload.customer.document.number = "00000000191";
        if (hasFieldError("customer.email")) retryPayload.customer.email = fallbackEmail;
        if (hasFieldError("customer.phone")) retryPayload.customer.phone = "11999999999";

        transaction = await xspayRequest("/transactions", {
          method: "POST",
          headers: {
            "Idempotency-Key": retryExternalId,
          },
          body: JSON.stringify(retryPayload),
        });
      } else {
        throw firstError;
      }
    }

    const txnId = cleanText(transaction.id || (transaction.transaction && transaction.transaction.id), 160);
    const qrcode = cleanText(
      (transaction.pix && (transaction.pix.qrcode || transaction.pix.copy_paste || transaction.pix.emv)) ||
      (transaction.transaction && transaction.transaction.pix && transaction.transaction.pix.qrcode),
      8192,
    );
    if (!txnId || !qrcode) {
      return sendJson(502, { success: false, error: "Resposta PIX incompleta." });
    }

    const trackingTasks = [
      {
        provider: "utmify",
        event: "waiting_payment",
        promise: sendUtmifyOrder(buildUtmifyOrder({
          orderId: txnId,
          status: "waiting_payment",
          product: { id: upKey, ...product },
          customer: { name, email, phone, document: cpf },
          tracking,
          createdAt: tracking.createdAt,
          ip: buyerIp,
        })),
      },
      {
        provider: "trackou",
        event: "sale.pending",
        promise: sendTrackouSale(buildTrackouSale({
          event: "sale.pending",
          transactionId: txnId,
          transaction,
          product: { id: upKey, ...product },
          customer: { name, email, phone, document: cpf },
          tracking,
          createdAt: tracking.createdAt,
          saleDate: tracking.createdAt,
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
    // O PIX já foi criado. Falha de rastreamento não pode impedir sua exibição.
    const trackingResults = await Promise.allSettled(trackingTasks.map((task) => task.promise));
    trackingResults.forEach((result, index) => logTrackingResult({
      ...trackingTasks[index],
      transactionId: txnId,
      result,
    }));

    const rawStatus = cleanText(
      transaction.status || (transaction.transaction && transaction.transaction.status),
      40,
    ) || "waiting_payment";
    const normalizedStatus = rawStatus === "waiting_payment" ? "pending" : rawStatus;

    return sendJson(201, {
      success: true,
      txnId,
      qrcode,
      qrcodeImage: null,
      amount: product.priceCents / 100,
      status: normalizedStatus,
    });
  } catch (error) {
    const statusCode = Number(error.statusCode) || 500;
    console.error(JSON.stringify({
      route: "/api/pix",
      success: false,
      statusCode,
      providerStatus: error.providerStatus || null,
      providerCode: error.providerCode || null,
      providerDetails: error.providerDetails || null,
      message: error.message || "pix_failed",
    }));
    return sendJson(statusCode, {
      success: false,
      error: statusCode === 503
        ? "Gateway PIX não configurado."
        : "Não foi possível gerar o PIX agora.",
    });
  }
}
