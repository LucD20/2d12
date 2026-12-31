// Foundry's own interface in both looks (v0.1.60): node ../gallery/looks/shoot-core.mjs   (from foundry/twod12; about 30 s). Run it for a change of core.css or of
// Classic's section 37, and LOOK at shots/core-*.jpg. It says: every text under 4.5:1; every box of Foundry's that changes size or place (there must be
// none); and every element of OUR windows, HUD and cards that core.css changes (there must be none). A stand-in, not Foundry: Lucas's screen is the truth.
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE } from "./serve.mjs";
if (!fs.existsSync(`${HERE}/../data.json`)) { console.log("no gallery/data.json: run node tools/gallery/data.mjs first"); process.exit(1); }
const { chromium } = createRequire(import.meta.url)("playwright"), { server, base } = serve(), browser = await chromium.launch();
fs.mkdirSync(`${HERE}/shots`, { recursive: true });
const open = async (url, view = { width: 1600, height: 900 }) => { const pg = await browser.newPage({ viewport: view }); let fail; const broke = new Promise((_, no) => { fail = no; }); broke.catch(() => {}); pg.on("pageerror", e => fail(new Error(`${url}: ${e.message}`))); pg.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) console.log(r.status(), r.url()); });
  await pg.goto(`${base}/${url}`); await Promise.race([broke, pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 })]); return pg; };
const boxes = () => [...document.querySelectorAll("#interface *, .application, .application *, #context-menu *, #tooltip")].filter(e => !e.closest(".twod12, svg") && !e.querySelector(".twod12") && e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return [`${e.tagName.toLowerCase()}#${e.id}.${e.getAttribute("class") ?? ""}`, Math.round(r.height)]; });
const contrast = () => { const lin = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }, lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true }), px = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])), out = [];
  for (const e of document.querySelectorAll("#interface *, .application *, #context-menu *, #tooltip")) { if (e.closest(".twod12, svg, .scene-player, .notification") || !e.getClientRects().length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const layers = []; let pic = false; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x), c = px(s.backgroundColor); if (s.backgroundImage !== "none" && x !== document.body) { pic = true; break; } if (c[3]) layers.push(c); if (c[3] === 1) break; }
    if (pic) continue;   // over a picture (Classic's leather): looked at, not measured
    let g = [75, 72, 65]; for (const c of layers.reverse()) g = over(c, g); const f = over(px(getComputedStyle(e).color), g), a = lum(f), b = lum(g), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (r < 4.5) out.push(`${r.toFixed(2)} "${e.textContent.trim().slice(0, 25)}" ${e.tagName.toLowerCase()}.${e.getAttribute("class") ?? ""}`); }
  return [...new Set(out)]; };
const shots = {}, low = [], moved = [], leaks = [], off = [], jobs = [];
for (const s of ["play", "lists"]) for (const theme of ["dark", "light"]) for (const look of ["off", "modern", "classic"]) jobs.push(async () => { const key = `${s}-${theme}-${look}`, pg = await open(`core.html?s=${s}&look=${look}&theme=${theme}`);
  await pg.waitForTimeout(200); shots[key] = { png: (await pg.screenshot()).toString("base64"), boxes: await pg.evaluate(boxes) }; 
  if (s === "play") { const b = await pg.evaluate(() => ["#chat .chat-message", ".twod12-timebar", ".twod12-dock"].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.right]; })); if (b.some(x => Math.abs(x[0] - b[0][0]) > 0.5 || Math.abs(x[1] - b[0][1]) > 0.5)) off.push(`${key} messages ${b[0]} | clock ${b[1]} | dock ${b[2]}`); }
  if (look !== "off") low.push(...(await pg.evaluate(contrast)).map(x => `${key} ${x}`)); await pg.close(); });
jobs.push(async () => { const pg = await open("core.html?s=play&look=modern&theme=dark&win=light"); low.push(...(await pg.evaluate(contrast)).map(x => `dark table, light windows ${x}`)); shots.mixed = { png: (await pg.screenshot()).toString("base64") }; await pg.close(); });
// ours: the live pages of looks/ and looks/rest/, with core.css put first and Foundry's stand-in under it, the class off, then on
const PROPS = ["color", "backgroundColor", "backgroundImage", "borderTopColor", "borderTopWidth", "borderRadius", "boxShadow", "fontFamily", "fontSize", "width", "height", "accentColor", "outlineColor"];
const ours = [["sheet.html?who=aveline"], ["sheet.html?who=orc"], ["hud.html?s=ask"], ["hud.html?s=order"], ["tracker.html?s=gm"], ["tracker.html?s=gm&in=sidebar"], ["tracker.html?s=prep&in=sidebar"], ...Array.from({ length: 14 }, (_, i) => [`rest/g${i + 1}.html?x=1`])];
for (const [url] of ours) for (const look of ["modern", "classic"]) jobs.push(async () => { const pg = await open(`${url}&look=${look}&theme=dark`, { width: 1300, height: 1200 });
  const r = await pg.evaluate(async ({ base, props }) => { const st = document.createElement("style"); st.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; }"; document.head.append(st);
    if (location.search.includes("in=sidebar")) { let w = document.body; for (const id of ["interface", "sidebar", "sidebar-content"]) { const d = document.createElement("div"); d.id = id; d.append(...w.childNodes); w.append(d); w = d; } }   // our tab where Foundry puts it
    const add = f => new Promise((ok, no) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = f; l.onload = ok; l.onerror = no; document.head.prepend(l); }); await add(base.replace("gallery/looks", "twod12/styles/core.css")); await add(`${base}/core-foundry.css`);
    const els = [...document.querySelectorAll(".twod12, .twod12 *, .twod12-hud, .twod12-hud *, .twod12-ctw, .twod12-ctw *")].filter(e => !e.matches(".foundry, .foundry *")), read = () => els.map(e => { const c = getComputedStyle(e); return props.map(p => c[p]); });
    const h = document.documentElement; h.classList.remove("twod12-core"); const a = read(); h.classList.add("twod12-core"); const b = read(), out = [];
    // not a leak: words that took their font or ink from Foundry and now inherit ours (a border or outline in the words' own color, a box as wide as its words)
    const F = props.indexOf("fontFamily"), C = props.indexOf("color"), own = document.createElement("i"); document.body.append(own); const val = v => { own.style.color = `var(${v})`; return getComputedStyle(own).color; }, inks = ["--ui-ink", "--ui-gold", "--ui-mute", "--ui-faint", "--ui-rule-gold"].map(val);
    const fine = (i, p, j) => (p === "fontFamily" && /^"Source S/.test(b[i][j])) || (["color", "borderTopColor", "outlineColor", "accentColor"].includes(p) && (inks.includes(b[i][j]) || b[i][j] === b[i][C])) || (["width", "height"].includes(p) && a[i][F] !== b[i][F]);
    els.forEach((e, i) => props.forEach((p, j) => { if (a[i][j] !== b[i][j] && !fine(i, p, j)) out.push(`${e.tagName.toLowerCase()}.${(e.getAttribute("class") ?? "").split(/\s+/).slice(0, 4).join(".")} ${p}: ${a[i][j].slice(0, 45)} -> ${b[i][j].slice(0, 45)}`); })); return { n: els.length, out: [...new Set(out)] }; }, { base, props: PROPS });
  seen += r.n; leaks.push(...r.out.map(x => `${url} ${look} | ${x}`)); await pg.close(); });
let seen = 0; await Promise.all(Array.from({ length: 5 }, async () => { for (let j; (j = jobs.shift());) await j(); }));
for (const s of ["play", "lists"]) for (const t of ["dark", "light"]) { for (const l of ["modern", "classic"]) { const a = shots[`${s}-${t}-off`].boxes, b = shots[`${s}-${t}-${l}`].boxes; b.forEach((x, i) => { if (Math.abs(x[1] - a[i][1]) > 3) moved.push(`${s} ${t} ${l} ${x[0].slice(0, 60)} ${a[i][1]} -> ${x[1]}`); }); }
  for (const l of ["off", "modern", "classic"]) { const pg = await browser.newPage(); await pg.setContent(`<body style="margin:0"><img src="data:image/png;base64,${shots[`${s}-${t}-${l}`].png}">`); await (await pg.$("img")).screenshot({ path: `${HERE}/shots/core-${s}-${t}-${l}.jpg`, type: "jpeg", quality: 86 }); await pg.close(); } }
{ const pg = await browser.newPage(); await pg.setContent(`<body style="margin:0"><img src="data:image/png;base64,${shots.mixed.png}">`); await (await pg.$("img")).screenshot({ path: `${HERE}/shots/core-mixed.jpg`, type: "jpeg", quality: 86 }); await pg.close(); }
const say = (t, l) => console.log(`${t}: ${l.length}${l.length ? `\n  ${l.sort().slice(0, Number(process.env.MAX) || 40).join("\n  ")}` : ""}`);
say("text under 4.5:1", low); say("the clock or the Turn dock off the messages' edges", off); say("boxes of Foundry's that grew or shrank (over 3 px)", moved); say(`elements of ours that core.css changes (of ${seen})`, leaks);
await browser.close(); server.close(); if (leaks.length || moved.length) process.exitCode = 1;
