// Serves the repository for the looks check's pages (the system's modules need http, not file://).
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const REPO = path.resolve(fileURLToPath(new URL("../../../", import.meta.url))), HERE = path.dirname(fileURLToPath(import.meta.url));
const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".hbs": "text/plain" };
export function serve() {
  const server = http.createServer((req, res) => {
    const p = path.join(REPO, decodeURIComponent(new URL(req.url, "http://x").pathname).replace("/foundry/mockups/icons/", "/foundry/twod12/icons/"));   // Chromium resolves a url() inside a custom property against the page, not the stylesheet: the Classic art is served from the system
    if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream" }); fs.createReadStream(p).pipe(res);
  }).listen(0);
  return { server, base: `http://127.0.0.1:${server.address().port}/foundry/mockups/combat-tab` };
}
