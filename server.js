import { createReadStream, existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = resolve(__dirname, "public");

loadEnvFile(resolve(__dirname, ".env"));

const config = {
  port: readPort(process.env.PORT, 34176),
  resourcePath: normalizePath(process.env.RESOURCE_PATH || "pig-home"),
  siteName: process.env.SITE_NAME || "猪娘免费短剧",
  announcement: process.env.ANNOUNCEMENT || "余额请联系管理员获取"
};

const indexTemplate = readFileSync(join(publicDir, "index.html"), "utf8");

const mimeTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".ttf", "font/ttf"],
  [".otf", "font/otf"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
  [".ico", "image/x-icon"]
]);

const server = createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);
  const pagePath = `/${config.resourcePath}`;

  setBaseHeaders(res);

  if (pathname === "/healthz") {
    sendText(res, 200, "ok\n");
    return;
  }

  if (pathname === "/" || pathname === pagePath || pathname === `${pagePath}/`) {
    const html = renderIndex(indexTemplate, config);
    sendHtml(res, 200, html);
    return;
  }

  if (pathname.startsWith("/assets/")) {
    serveAsset(pathname, res);
    return;
  }

  sendText(
    res,
    404,
    `Not found. Configure NEWAPI to embed /${config.resourcePath}\n`
  );
});

server.listen(config.port, "0.0.0.0", () => {
  console.log(`NEWAPI pig homepage listening on http://0.0.0.0:${config.port}/${config.resourcePath}`);
});

function loadEnvFile(path) {
  if (!existsSync(path)) {
    return;
  }

  const raw = readFileSync(path, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const equalsIndex = trimmed.indexOf("=");
    if (equalsIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, equalsIndex).trim();
    const value = unquote(trimmed.slice(equalsIndex + 1).trim());
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function unquote(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }

  return value;
}

function readPort(value, fallback) {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isInteger(parsed) && parsed > 0 && parsed < 65536 ? parsed : fallback;
}

function normalizePath(value) {
  const normalized = value
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9._~/-]/g, "-")
    .replace(/\/{2,}/g, "/");

  return normalized || "pig-home";
}

function renderIndex(template, values) {
  return template
    .replaceAll("{{SITE_NAME}}", escapeHtml(values.siteName))
    .replaceAll("{{ANNOUNCEMENT}}", escapeHtml(values.announcement))
    .replaceAll("{{RESOURCE_PATH}}", escapeHtml(values.resourcePath));
}

function setBaseHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer-when-downgrade");
  res.setHeader("Content-Security-Policy", "default-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors *;");
}

function sendHtml(res, status, body) {
  res.writeHead(status, { "Content-Type": "text/html; charset=utf-8" });
  res.end(body);
}

function sendText(res, status, body) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(body);
}

function serveAsset(pathname, res) {
  const filePath = resolve(publicDir, `.${pathname}`);
  if (!filePath.startsWith(publicDir) || !existsSync(filePath)) {
    sendText(res, 404, "asset not found\n");
    return;
  }

  const type = mimeTypes.get(extname(filePath).toLowerCase()) || "application/octet-stream";
  res.writeHead(200, { "Content-Type": type });
  createReadStream(filePath).pipe(res);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
