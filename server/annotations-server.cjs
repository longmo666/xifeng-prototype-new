#!/usr/bin/env node

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "..");
const STATIC_ROOT = path.resolve(process.env.STATIC_ROOT || path.join(ROOT, "dist"));
const DATA_FILE = path.resolve(process.env.ANNOTATION_DATA_FILE || path.join(__dirname, "data", "annotations.json"));
const CRM_FILE = path.join(path.dirname(DATA_FILE), "crm.sqlite");
const SOURCE_FILE = path.join(ROOT, "web", "src", "views", "figma_history", "figma-make-crm", "src", "app", "App.tsx");
const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT || 4173);
const MAX_BODY_BYTES = 1024 * 1024;

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function normalizeAnnotation(value, existingId) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("批注数据格式不正确");
  }
  const text = (field, max, required = false) => {
    const raw = value[field];
    if (raw === undefined || raw === null) {
      if (required) throw new Error(`${field} 不能为空`);
      return undefined;
    }
    if (typeof raw !== "string") throw new Error(`${field} 必须是字符串`);
    const result = raw.slice(0, max);
    if (required && !result.trim()) throw new Error(`${field} 不能为空`);
    return result;
  };
  const id = existingId || text("id", 120) || `A${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
  return {
    id,
    page: text("page", 200, true),
    ...(text("target", 200) ? { target: text("target", 200) } : {}),
    title: text("title", 300, true),
    content: text("content", 20000) || "",
  };
}

function extractDefaultAnnotations() {
  const source = fs.readFileSync(SOURCE_FILE, "utf8");
  const match = source.match(/const DEFAULT_ANNOTATIONS: PrototypeAnnotation\[\] = (\[[\s\S]*?\n\]);/);
  if (!match) throw new Error(`无法从 ${SOURCE_FILE} 读取默认批注`);
  const parsed = JSON.parse(match[1]);
  return parsed.map((item) => normalizeAnnotation(item, item.id));
}

function ensureDataFile() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    atomicWrite(extractDefaultAnnotations());
  }
}

function readAnnotations() {
  ensureDataFile();
  const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  if (!Array.isArray(parsed)) throw new Error("批注数据文件必须是数组");
  return parsed.map((item) => normalizeAnnotation(item, item.id));
}

function atomicWrite(annotations) {
  const temporary = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(annotations, null, 2)}\n`, "utf8");
  fs.renameSync(temporary, DATA_FILE);
}

function sendJson(response, status, body) {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
  });
  response.end(payload);
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
      if (Buffer.byteLength(body) > MAX_BODY_BYTES) {
        reject(new Error("请求内容过大"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("请求 JSON 格式不正确"));
      }
    });
    request.on("error", reject);
  });
}

let mutationQueue = Promise.resolve();
function mutate(action) {
  const next = mutationQueue.then(() => {
    const annotations = readAnnotations();
    const result = action(annotations);
    atomicWrite(annotations);
    return result;
  });
  mutationQueue = next.catch(() => {});
  return next;
}

async function handleApi(request, response, pathname) {
  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    response.end();
    return;
  }

  const match = pathname.match(/^\/api\/annotations(?:\/([^/]+))?$/);
  if (!match) return false;
  const id = match[1] ? decodeURIComponent(match[1]) : null;

  try {
    if (request.method === "GET" && !id) {
      sendJson(response, 200, { annotations: readAnnotations() });
      return true;
    }
    if (request.method === "GET" && id) {
      const item = readAnnotations().find((annotation) => annotation.id === id);
      sendJson(response, item ? 200 : 404, item ? { annotation: item } : { error: "批注不存在" });
      return true;
    }
    if (request.method === "POST" && !id) {
      const body = await readJson(request);
      const annotation = await mutate((annotations) => {
        const created = normalizeAnnotation(body);
        while (annotations.some((item) => item.id === created.id)) {
          created.id = `A${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
        }
        annotations.unshift(created);
        return created;
      });
      sendJson(response, 201, { annotation });
      return true;
    }
    if (request.method === "PUT" && id) {
      const body = await readJson(request);
      const annotation = await mutate((annotations) => {
        const index = annotations.findIndex((item) => item.id === id);
        if (index < 0) return null;
        annotations[index] = normalizeAnnotation({ ...annotations[index], ...body }, id);
        return annotations[index];
      });
      sendJson(response, annotation ? 200 : 404, annotation ? { annotation } : { error: "批注不存在" });
      return true;
    }
    if (request.method === "DELETE" && id) {
      const deleted = await mutate((annotations) => {
        const index = annotations.findIndex((item) => item.id === id);
        if (index < 0) return false;
        annotations.splice(index, 1);
        return true;
      });
      sendJson(response, deleted ? 200 : 404, deleted ? { deleted: true, id } : { error: "批注不存在" });
      return true;
    }
    sendJson(response, 405, { error: "不支持的请求方法" });
  } catch (error) {
    sendJson(response, 400, { error: error instanceof Error ? error.message : "请求失败" });
  }
  return true;
}

function serveStatic(response, pathname) {
  let relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  let filename = path.resolve(STATIC_ROOT, relative);
  if (!filename.startsWith(`${STATIC_ROOT}${path.sep}`) && filename !== STATIC_ROOT) {
    sendJson(response, 403, { error: "禁止访问" });
    return;
  }
  if (fs.existsSync(filename) && fs.statSync(filename).isDirectory()) filename = path.join(filename, "index.html");
  if (!fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
    sendJson(response, 404, { error: "文件不存在" });
    return;
  }
  const content = fs.readFileSync(filename);
  response.writeHead(200, {
    "Cache-Control": filename.endsWith(".html") ? "no-cache" : "public, max-age=3600",
    "Content-Type": MIME_TYPES[path.extname(filename).toLowerCase()] || "application/octet-stream",
    "Content-Length": content.length,
  });
  response.end(content);
}

ensureDataFile();
const server = http.createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
  if (url.pathname === "/favicon.ico") {
    response.writeHead(204);
    response.end();
    return;
  }
  if (url.pathname.startsWith("/api/")) {
    if (url.pathname === '/api/crm-workspace') {
      await require('./crm-workspace.cjs')(request, response, CRM_FILE);
      return;
    }
    const handled = await handleApi(request, response, url.pathname);
    if (!handled) sendJson(response, 404, { error: "接口不存在" });
    return;
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    sendJson(response, 405, { error: "不支持的请求方法" });
    return;
  }
  serveStatic(response, decodeURIComponent(url.pathname));
});

server.listen(PORT, HOST, () => {
  console.log(`Shared annotation portal: http://${HOST}:${PORT}`);
  console.log(`Annotation data: ${DATA_FILE}`);
});

