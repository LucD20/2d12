// A.png, B.png, me.png, player.png: the four views in Modern dark, from the folder served alone.  node shoot.mjs [name query ...] [--out DIR]
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), { chromium } = createRequire(path.join(ROOT, "../../twod12/"))("playwright");
const MIME = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", webm: "video/webm", webp: "image/webp", png: "image/png", svg: "image/svg+xml", ogg: "audio/ogg", woff2: "font/woff2" };
export const serve = () => new Promise(r => { const s = http.createServer((q, a) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname.replace(/\/$/, "/index.html"))); if (!f.startsWith(path.resolve(ROOT)) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); }
  const size = fs.statSync(f).size, h = { "Content-Type": MIME[f.split(".").pop()] ?? "text/plain", "Accept-Ranges": "bytes" }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? "");
  if (m) { const x = +m[1], y = m[2] ? +m[2] : size - 1; a.writeHead(206, { ...h, "Content-Range": `bytes ${x}-${y}/${size}`, "Content-Length": y - x + 1 }); return fs.createReadStream(f, { start: x, end: y }).pipe(a); }
  a.writeHead(200, { ...h, "Content-Length": size }); fs.createReadStream(f).pipe(a); }).listen(0, "127.0.0.1", () => r({ server: s, base: `http://127.0.0.1:${s.address().port}/` })); });
export { chromium, ROOT };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), i = args.indexOf("--out"), out = i < 0 ? ROOT : args.splice(i, 2)[1];
  const jobs = args.length ? args.map(a => { const [n, u = "", js = ""] = a.split("|"); return [n, u, js]; }) : [["A", "layout=A", ""], ["B", "layout=B", "FS.selB='damage'"], ["me", "step=me", ""], ["player", "who=player", "FS.meSel='turnOrder'"]];
  const { server, base } = await serve(), b = await chromium.launch();
  await Promise.all(jobs.map(async ([n, u, js]) => { const p = await b.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 }); p.on("console", m => m.type() === "error" && console.log(n, m.text())); p.on("pageerror", e => console.log(n, e.stack)); p.on("response", r => r.status() >= 400 && console.log(n, r.status(), r.url()));
    await p.goto(base + "?" + u); if (js) await p.evaluate(s => { new Function(s)(); document.dispatchEvent(new CustomEvent("fs-draw")); }, js); await p.waitForTimeout(3600); await p.screenshot({ path: path.join(out, `${n}.png`) }); await p.close(); }));
  await b.close(); server.close();
}
