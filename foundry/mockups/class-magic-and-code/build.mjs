// Builds the mockup: node build.mjs. Serves the repository, draws the windows with the live modules (draw.mjs), writes index.html (it links the
// system's stylesheets) and standalone/index.html (stylesheets, fonts and pictures inside).
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { SCHEMA } from "./schema.mjs"; import { HIDDEN, KEPT, OLD } from "./keys.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, "../../.."), SYS = path.join(REPO, "foundry/twod12");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {}; globalThis.game = { settings: { get: () => true } };
const { TWOD12 } = await import(`${SYS}/module/config.mjs`), CONTENT = await import(`${SYS}/tools/content.mjs`);
const plain = v => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Set ? [...x] : x)));
const DATA = JSON.stringify({ cards: CONTENT.docs.filter(d => ["action", "feature", "folk", "class"].includes(d.type)).map(d => ({ id: CONTENT.idOf("Item", d.name), name: d.name, type: d.type, img: d.img, flags: plain(d.flags ?? {}), system: plain(d.system) })),
  names: Object.fromEntries(CONTENT.docs.map(d => [CONTENT.uuidOf(d.pack, d.name), { name: d.name, type: d.type, pack: d.pack, img: d.img, system: plain(d.system) }])) });
const words = Object.fromEntries(Object.entries(HIDDEN).map(([t, h]) => [t, Object.fromEntries(Object.entries(h).map(([k, x]) => [k, x[0]]))]));
const skip = Object.fromEntries(Object.keys(SCHEMA).map(t => [t, [...Object.keys(KEPT[t] ?? {}), ...Object.keys(OLD[t] ?? {})].filter(k => !k.endsWith("[].id"))]));
const MOCK = `// Written by build.mjs: the labels, the schema (module/data.mjs) and the words of the keys (keys.mjs).\nglobalThis.MOCK = ${JSON.stringify({ paths: TWOD12.paths, schools: TWOD12.schools, schema: SCHEMA, words, skip })};\n`;
fs.writeFileSync(`${HERE}/mock-data.js`, MOCK);
const CSS = ["system", "theme", "tokens", "primitives", "cards-chat", "stack", "items-dialogs", "actor-sheets", "hud", "chrome", "overlays", "look-classic-tokens", "look-classic"].map(n => `../../twod12/styles/${n}.css`).concat("mock.css", "page.css");
const links = CSS.map(h => `<link rel="stylesheet" href="${h}">`).join("\n");
const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".hbs": "text/plain" };
const server = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, "http://x").pathname), p = path.join(REPO, u);
  if (u === "/foundry/data.json") { r.writeHead(200, { "content-type": "application/json" }); return r.end(DATA); }
  if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "application/octet-stream" }); r.end(p.endsWith("draw.html") ? fs.readFileSync(p, "utf8").replace("<!--CSS-->", links) : fs.readFileSync(p)); }).listen(0);
const { chromium } = createRequire(import.meta.url)(process.env.PW ?? "playwright"), browser = await chromium.launch(), page = await browser.newPage();
page.on("console", m => { if (m.type() === "error") console.log("draw:", m.text()); }); page.on("pageerror", e => console.log("draw:", e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/foundry/mockups/class-magic-and-code/draw.html`);
await page.waitForSelector("body[data-ready]", { timeout: 60000, state: "attached" });
const body = await page.evaluate(() => PAGE); console.log("icons with no stand-in:", await page.evaluate(() => document.body.dataset.missing) || "none");
await browser.close(); server.close();
const sw = (k, l) => `<span class="pg-sw" data-sw="${k}">${l.map(([v, w]) => `<a role="button" tabindex="0" data-v="${v}">${w}</a>`).join("")}</span>`;
const js = `const q = new URLSearchParams(location.search), st = { look: q.get("look") || "modern", theme: q.get("theme") || "dark" };
function paint() { document.documentElement.classList.toggle("look-classic", st.look === "classic");
  for (const e of [document.body, ...document.querySelectorAll(".application")]) { e.classList.toggle("theme-dark", st.theme !== "light"); e.classList.toggle("theme-light", st.theme === "light"); }
  document.querySelectorAll(".pg-sw a").forEach(a => a.classList.toggle("on", st[a.parentNode.dataset.sw] === a.dataset.v)); }
document.querySelectorAll(".pg-sw a").forEach(a => a.addEventListener("click", () => { st[a.parentNode.dataset.sw] = a.dataset.v; paint(); }));
paint(); MK.wire(); scrollTo(0, 0);`;
const html = (css, data, mock) => `<!doctype html>
<html lang="en" class="twod12-type"><head><meta charset="utf-8"><title>Magic on the class sheet, and { }</title>
${css}
</head><body class="theme-dark"><div class="pg"><div class="pg-top"><h1>Magic on the class sheet, and { }</h1>${sw("look", [["modern", "Modern"], ["classic", "Classic"]])}${sw("theme", [["dark", "Dark"], ["light", "Light"]])}</div>
${body}
</div>${data}${mock}<script>${js}</script></body></html>\n`;
fs.writeFileSync(`${HERE}/index.html`, html(links, '<script src="mock-data.js"></script>', '<script src="mock.js"></script>'));
/* the standalone copy: every file a stylesheet or the page names, written inside */
const uri = p => `data:${TYPES[path.extname(p)] ?? "application/octet-stream"};base64,${fs.readFileSync(p).toString("base64")}`, lost = new Set();
const inCss = f => { const dir = path.dirname(f); return fs.readFileSync(f, "utf8").replace(/url\(\s*(["']?)(?!data:|#)([^"')]+)\1\s*\)/g, (m, q, u) => { const p = path.resolve(dir, u.split(/[?#]/)[0]); if (!fs.existsSync(p)) { lost.add(u); return "none"; } return `url("${uri(p)}")`; }); };
const flat = html(CSS.map(h => `<style>\n${inCss(path.resolve(HERE, h))}\n</style>`).join("\n"), `<script>${MOCK}</script>`, `<script>${fs.readFileSync(`${HERE}/mock.js`, "utf8")}</script>`).replace(/src="(\.\.\/\.\.\/twod12\/[^"]+)"/g, (m, u) => { const p = path.resolve(HERE, u); if (!fs.existsSync(p)) { lost.add(u); return m; } return `src="${uri(p)}"`; });
fs.mkdirSync(`${HERE}/standalone`, { recursive: true }); fs.writeFileSync(`${HERE}/standalone/index.html`, flat);
console.log(`index.html ${(fs.statSync(`${HERE}/index.html`).size / 1024) | 0} KB, standalone ${(flat.length / 1048576).toFixed(1)} MB${lost.size ? `, not found: ${[...lost].join(" ")}` : ""}`);
