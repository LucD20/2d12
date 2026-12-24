// The mockup's pictures, from the live pages (sheet.html, hud.html, chat.html), each in both looks, dark and light, at twice the size:
//   node foundry/mockups/npc-hands-magic/shoot.mjs            writes shots/*.png and prints every new text under 4.5:1
//   node foundry/mockups/npc-hands-magic/shoot.mjs --serve    serves the pages and prints their address (to open them in a browser)
// The order in a picture, as the looks check's: Modern dark, Classic dark, Modern light, Classic light. Needs Playwright and its Chromium.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { serve } from "../../gallery/looks/serve.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), SHOTS = `${HERE}/shots`;
const { server, base: gbase } = serve(), base = gbase.replace("/gallery/looks", "/mockups/npc-hands-magic");
if (process.argv.includes("--serve")) { console.log(`${base}/index.html`); await new Promise(() => {}); }
const { chromium } = createRequire(import.meta.url)("playwright");
fs.mkdirSync(SHOTS, { recursive: true });
// the looks check's own contrast measure (foundry/gallery/looks/shoot.mjs: texts, measure), read from its file so the two never differ
const src = fs.readFileSync(`${HERE}/../../gallery/looks/shoot.mjs`, "utf8");
const texts = new Function(`${src.slice(src.indexOf("const texts = "), src.indexOf("// in the page: the WCAG"))}; return texts;`)();
const measure = new Function(`${src.slice(src.indexOf("const measure = "), src.indexOf("const HIDE = "))}; return measure;`)();
const NEW = ".mg-w, .mg-w *, .mg-chip *, .mg-add, .ps2-mg *, .ps2-mgt *, .inv-npc .inv-flagl, .inv-npc .inv-flagl *, .inv-npc .inv-give, .inv-npc .inv-where, .inv-npc .inv-c, .cc-know, .cc-know *, .h3-hbtn *";
const VAR = [["dark", "modern"], ["dark", "classic"], ["light", "modern"], ["light", "classic"]];
const browser = await chromium.launch(), low = [];

/** One page in one look: its picture (the box `sel`, 12 px around it). */
async function one(url, look, theme, { w, h, sel, ready = "1", pad = 12 }) {
  const pg = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }), key = `${url} ${theme} ${look}`;
  pg.on("pageerror", e => console.log("PAGE ERROR", key, e.message)); pg.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) console.log(r.status(), r.url()); });
  await pg.goto(`${base}/${url}${url.includes("?") ? "&" : "?"}look=${look}&theme=${theme}`); await pg.waitForFunction(v => document.body.dataset.ready === v, ready, { timeout: 30000 });
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(250);
  if (await pg.$(".mk-err")) console.log(key, "DID NOT DRAW:", (await pg.textContent(".mk-err")).slice(0, 400));
  const clip = await pg.evaluate(([s, p]) => { const r = document.querySelector(s).getBoundingClientRect(); return s === "body" ? { x: 0, y: 0, width: innerWidth, height: innerHeight } : { x: Math.max(0, r.left + scrollX - p), y: Math.max(0, r.top + scrollY - p), width: r.width + 2 * p, height: r.height + 2 * p }; }, [sel, pad]);
  const png = (await pg.screenshot({ clip, fullPage: sel !== "body" })).toString("base64");
  // contrast of what the mockup adds
  const list = await pg.evaluate(texts, NEW);
  if (list.length) { await pg.addStyleTag({ content: "body *, body *::before, body *::after { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; } svg, i.dti, img, .mg-sq { visibility: hidden !important; }" }); await pg.waitForTimeout(100);
    const flat = (await pg.screenshot({ fullPage: true })).toString("base64");
    for (const t of (await pg.evaluate(measure, { png: flat, list, dpr: 2 })).filter(t => !t.off && t.r < 4.5)) low.push(`${key} ${t.r} "${t.text}" ${t.el}`); }
  await pg.close();
  return { png, w: clip.width };
}
/** Pictures side by side (cols a row), captions over them when given, written at twice the size. */
async function sheetOf(name, tiles, cols, caps = null) {
  const gap = 8, W = cols * Math.max(...tiles.map(t => t.w)) + (cols - 1) * gap;
  const pg = await browser.newPage({ viewport: { width: Math.ceil(W), height: 400 }, deviceScaleFactor: 2 });
  await pg.setContent(`<body style="margin:0;background:#444"><div id="b" style="display:inline-grid;gap:${gap}px;grid-template-columns:repeat(${cols},auto);align-items:start;font:600 12px/1.6 sans-serif;color:#eee">${tiles.map((t, i) => `<div>${caps ? `<div style="padding:2px 6px">${caps[i] ?? ""}</div>` : ""}<img style="display:block;width:${t.w}px" src="data:image/png;base64,${t.png}"></div>`).join("")}</div>`);
  await pg.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await (await pg.$("#b")).screenshot({ path: `${SHOTS}/${name}.png` }); await pg.close(); console.log("shots/" + name + ".png");
}
const four = (url, o) => Promise.all(VAR.map(([t, l]) => one(url, l, t, o)));
const SH = h => ({ w: 610, h: 1800, sel: ".mk-win", ...(h ? {} : {}) }), HUD = { w: 1504, h: 330, sel: "#twod12-hud", pad: 10 }, CHAT = { w: 340, h: 420, sel: "#cards", ready: "2", pad: 8 };

// 1. Hands on the Loot tab (the Orc Warrior)
await sheetOf("1-loot", await four("sheet.html?who=orc&tab=loot&h=690", SH()), 4);
await sheetOf("1-loot-menu", await four("sheet.html?who=orc&tab=loot&h=690&menu=Handaxe", SH()), 4);
await sheetOf("1-loot-offhand", await four("sheet.html?who=orc&tab=loot&h=690&off=1", SH()), 4);
await sheetOf("1-loot-offhand-menu", await four("sheet.html?who=orc&tab=loot&h=690&off=1&menu=Spear", SH()), 4);
// 2. Hands on the HUD
await sheetOf("2-hud", await four("hud.html", HUD), 1);
await sheetOf("2-hud-offhand", await four("hud.html?off=1", HUD), 1);
await sheetOf("2-hud-today", [await one("hud.html?today=1", "modern", "dark", HUD)], 1);
// 3. Paths and Schools (the Ash Priest): the Builder, the stat block preview, the sheet in play (A, B), a creature with none
await sheetOf("3-builder", await four("sheet.html?who=priest&tab=builder", SH()), 4);
await sheetOf("3-preview", await four("sheet.html?who=priest&tab=builder&pv=1&h=790", SH()), 4);
await sheetOf("3-sheet-A", await four("sheet.html?who=priest&tab=actions&mag=a&h=680", SH()), 4);
await sheetOf("3-sheet-B", await four("sheet.html?who=priest&tab=actions&mag=b&h=680", SH()), 4);
await sheetOf("3-sheet-A-B", [await one("sheet.html?who=priest&tab=actions&mag=a&h=680", "modern", "dark", SH()), await one("sheet.html?who=priest&tab=actions&mag=b&h=680", "modern", "dark", SH())], 2, ["A: a line under Immunity, Resistance, Weakness", "B: on top of the Actions tab"]);
await sheetOf("3-sheet-none", [await one("sheet.html?who=orc&tab=actions&mag=a&h=560", "modern", "dark", SH()), await one("sheet.html?who=orc&tab=actions&mag=b&h=560", "modern", "dark", SH())], 2, ["A, a creature with no Path or School: no line", "B, the same creature: nothing on the tab"]);
// 4. Who knows the spell, under the chat card
await sheetOf("4-chat-A", [...await four("chat.html?opt=a", CHAT), ...await four("chat.html?opt=a&card=Crooked Step", CHAT)], 4);
await sheetOf("4-chat-B", [...await four("chat.html?opt=b", CHAT), ...await four("chat.html?opt=bopen", CHAT)], 4);
await sheetOf("4-chat-A-B", [await one("chat.html?opt=a", "modern", "dark", CHAT), await one("chat.html?opt=b", "modern", "dark", CHAT), await one("chat.html?opt=bopen", "modern", "dark", CHAT)], 3, ["A: one line of text", "B: a fold, closed", "B: the fold, open"]);
await sheetOf("4-chat-player", await four("chat.html?opt=player&card=Censer Smoke", CHAT), 4);
console.log("new text under 4.5:1:\n  " + (low.sort().join("\n  ") || "none"));
await browser.close(); server.close();
