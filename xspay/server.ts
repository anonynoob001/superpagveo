import "dotenv/config";
import express from "express";
import type { Request as ExpressRequest, Response as ExpressResponse } from "express";
import fs from "node:fs";
import path from "node:path";
import { onRequestPost as pixPost } from "./functions/api/pix.js";
import { onRequestGet as statusGet } from "./functions/api/status.js";
import { onRequestPost as trackPost } from "./functions/api/track.js";
import { onRequestPost as xspayWebhookPost } from "./functions/api/xspay-webhook.js";
import { onRequestPost as pagveoWebhookPost } from "./functions/api/pagveo-webhook.js";
import { onRequestGet as gatewayGet, onRequestPost as gatewayPost } from "./functions/api/gateway.js";

const app = express();
const rootDir = process.cwd();
const port = Number(process.env.PORT || 3000);
const gatewayStatePath = path.join(rootDir, ".gateway-state.json");

const fileKv = {
  async get(key: string): Promise<string | null> {
    try {
      if (!fs.existsSync(gatewayStatePath)) return null;
      const store = JSON.parse(fs.readFileSync(gatewayStatePath, "utf8")) as Record<string, string>;
      return typeof store[key] === "string" ? store[key] : null;
    } catch {
      return null;
    }
  },
  async put(key: string, value: string): Promise<void> {
    let store: Record<string, string> = {};
    try {
      if (fs.existsSync(gatewayStatePath)) {
        store = JSON.parse(fs.readFileSync(gatewayStatePath, "utf8")) as Record<string, string>;
      }
    } catch {
      store = {};
    }
    store[key] = value;
    fs.writeFileSync(gatewayStatePath, JSON.stringify(store, null, 2), "utf8");
  },
};

function buildEnv() {
  return {
    GATEWAY_KV: fileKv,
    ACTIVE_GATEWAY: process.env.ACTIVE_GATEWAY,
    AUTO_FALLBACK: process.env.AUTO_FALLBACK,
    GATEWAY_ADMIN_PIN: process.env.GATEWAY_ADMIN_PIN,
  };
}

const BLOCKED_TOP_LEVEL = new Set([
  "functions",
  "scripts",
  "node_modules",
  "src",
  "dist",
  "server.ts",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "vite.config.ts",
  "metadata.json",
]);

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".eot": "application/vnd.ms-fontobject",
};

app.set("trust proxy", true);
app.use(express.raw({ type: "*/*", limit: "1mb" }));

function toWebRequest(req: ExpressRequest): Request {
  const protocol = req.protocol || "http";
  const forwardedHost = req.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.get("host") || `localhost:${port}`;
  const url = `${protocol}://${host}${req.originalUrl}`;

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item);
    } else if (typeof value === "string") {
      headers.set(key, value);
    }
  }

  const method = req.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD" && Buffer.isBuffer(req.body) && req.body.length > 0;

  return new Request(url, {
    method,
    headers,
    body: hasBody ? new Uint8Array(req.body) : undefined,
  });
}

async function sendWebResponse(res: ExpressResponse, webResponse: Response): Promise<void> {
  res.status(webResponse.status);
  webResponse.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });
  const bodyBuffer = Buffer.from(await webResponse.arrayBuffer());
  res.send(bodyBuffer);
}

function adaptHandler(handler: (ctx: { request: Request; env: ReturnType<typeof buildEnv> }) => Promise<Response>) {
  return async (req: ExpressRequest, res: ExpressResponse) => {
    try {
      const request = toWebRequest(req);
      const webResponse = await handler({ request, env: buildEnv() });
      await sendWebResponse(res, webResponse);
    } catch (error) {
      console.error("API handler error:", error);
      res.status(500).json({ success: false, error: "Erro interno do servidor." });
    }
  };
}

app.post("/api/pix", adaptHandler(pixPost));
app.get("/api/status", adaptHandler(statusGet));
app.post("/api/track", adaptHandler(trackPost));
app.post("/api/xspay-webhook", adaptHandler(xspayWebhookPost));
app.post("/api/pagveo-webhook", adaptHandler(pagveoWebhookPost));
app.get("/api/gateway", adaptHandler(gatewayGet));
app.post("/api/gateway", adaptHandler(gatewayPost));

function detectExtensionlessMime(relativePath: string): string {
  const cleanRel = relativePath.replace(/^\/+/, "");
  if (cleanRel.startsWith("photo-")) return "image/jpeg";
  if (cleanRel.startsWith("beacon.min.js/")) return "text/javascript; charset=utf-8";
  return "application/octet-stream";
}

app.use((req: ExpressRequest, res: ExpressResponse) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.status(405).type("text/plain; charset=utf-8").send("Method Not Allowed");
    return;
  }

  let pathname = "/";
  try {
    pathname = decodeURIComponent(req.path || "/");
  } catch {
    res.status(400).type("text/plain; charset=utf-8").send("Bad Request");
    return;
  }

  const relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const segments = relative.split("/").filter(Boolean);

  if (segments.some((seg) => seg.startsWith(".") || seg === "..") || (segments[0] && BLOCKED_TOP_LEVEL.has(segments[0]))) {
    res.status(404).type("text/plain; charset=utf-8").send("Arquivo não encontrado.");
    return;
  }

  let filePath = path.resolve(rootDir, relative);
  if (!filePath.startsWith(rootDir + path.sep) && filePath !== path.join(rootDir, "index.html")) {
    res.status(404).type("text/plain; charset=utf-8").send("Arquivo não encontrado.");
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  } else if (!fs.existsSync(filePath) && !path.extname(filePath) && fs.existsSync(`${filePath}.html`)) {
    filePath = `${filePath}.html`;
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.status(404).type("text/plain; charset=utf-8").send("Arquivo não encontrado.");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = ext ? (MIME_TYPES[ext] || "application/octet-stream") : detectExtensionlessMime(relative);

  res.setHeader("Content-Type", contentType);
  res.setHeader("Cache-Control", "no-store");
  res.sendFile(filePath);
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Server listening on http://0.0.0.0:${port}`);
});
