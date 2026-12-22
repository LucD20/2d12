// Serves the repository (the live modules need http). This mockup's three stylesheets are also served from foundry/twod12/styles/, where they
// would ship: a picture's url("../icons/...") in a token is read from the file that uses it, so they must sit beside look-classic.css.
//   node serve.mjs   prints an address to open by hand; shoot.mjs imports serve().
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, "../../..");
const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".hbs": "text/plain" };
const MINE = ["classic-rest.css", "classic-rest-tokens.css", "sizes.css"];
export function serve(port = 0) {
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, "http://x").pathname), alias = MINE.find(f => u === `/foundry/twod12/styles/${f}`);
    const p = alias ? path.join(HERE, alias) : path.join(REPO, u);
    if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(p).pipe(res);
  }).listen(port);
  return { server, base: `http://127.0.0.1:${server.address().port}/foundry/mockups/classic-rest` };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const { base } = serve(Number(process.argv[2]) || 0); console.log(`${base}/g1.html?look=classic&theme=dark   (g1 to g5; look=modern|classic; theme=dark|light)`); }
