// Serves the repository (the live modules need http).
//   node serve.mjs   prints an address to open by hand; shoot.mjs imports serve().
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, "../../../..");
const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".hbs": "text/plain" };
export function serve(port = 0) {
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const p = path.join(REPO, u);
    if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(p).pipe(res);
  }).listen(port);
  return { server, base: `http://127.0.0.1:${server.address().port}/foundry/gallery/looks/rest` };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const { base } = serve(Number(process.argv[2]) || 0); console.log(`${base}/g1.html?look=classic&theme=dark   (g1 to g14; look=modern|classic; theme=dark|light)`); }
