// Builds the Modern sheet icons mockup: pictures of the real sheet with each set (shots/), index.html (one file) and compare.png. Mockup only.
//   node build.mjs [--page]     (--page: keep the sheet pictures, rebuild the page only)
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE, REPO } from "./serve.mjs";
import { SETS, TABS, STATS, KEYS, NAMES, SUBJECT, svg, todayTab } from "./sets.mjs";
import { STAT_SYM } from "../../twod12/module/statsyms.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const pageOnly = process.argv.includes("--page"), GROUNDS = ["dark", "light"], PICK = "a";
const PC = ["favorites", "actions", "spells", "effects", "items", "build", "skills", "mastery", "upkeep", "notes"], NPC = ["favorites", "actions", "effects", "builder", "loot", "notes"];
let BAR = 528;   // the tab bar's width in the 540 px window (measured below)

if (!pageOnly) {
  fs.mkdirSync(`${HERE}/shots`, { recursive: true });
  const { server, base } = serve(), browser = await chromium.launch();
  await Promise.all(["today", ...SETS.map(s => s.id)].flatMap(set => GROUNDS.flatMap(g => ["aveline", "orc"].map(async who => {
    const pg = await browser.newPage({ viewport: { width: 640, height: 1200 }, deviceScaleFactor: 2 });
    pg.on("pageerror", e => { console.log("PAGE ERROR", set, e.message); process.exitCode = 1; });
    pg.on("response", r => { if (r.status() >= 400) console.log(r.status(), r.url()); });
    await pg.goto(`${base}/sheet.html?set=${set}&theme=${g}&who=${who}&open=none`);
    await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 });
    if (await pg.$(".mk-err")) throw new Error(`${set}: the sheet did not draw`);
    const m = await pg.evaluate(() => { const t = document.querySelector(".ps-tabs"), r = t.getBoundingClientRect(), w = document.querySelector(".mk-win").getBoundingClientRect();
      return { x: w.left, y: w.top, w: w.width, tx: r.left, ty: r.top, tw: r.width, th: r.height, fits: t.scrollWidth <= t.clientWidth && [...t.children].every(c => c.getBoundingClientRect().right <= r.right + 0.5), n: t.children.length }; });
    if (!m.fits) { console.log("THE TABS DO NOT FIT:", set, g, who); process.exitCode = 1; }
    if (who === "aveline") { console.log(set, g, "tabs:", m.n, "bar:", m.tw, "px, fits"); await pg.screenshot({ path: `${HERE}/shots/${set}-${g}.jpg`, type: "jpeg", quality: 86, clip: { x: m.x, y: m.y, width: m.w, height: m.ty + m.th - m.y + 141 } }); }
    else await pg.screenshot({ path: `${HERE}/shots/${set}-${g}-npc.png`, clip: { x: m.tx, y: m.ty, width: m.tw, height: m.th + 3 } });
    await pg.close();
  }))));
  await browser.close(); server.close();
}

// ---- the page ----
const b64 = f => fs.readFileSync(f).toString("base64");
const FONT = `@font-face{font-family:"Source Sans 3";font-weight:200 900;src:url(data:font/woff2;base64,${b64(`${REPO}/foundry/twod12/fonts/source-sans-3.woff2`)}) format("woff2")}
@font-face{font-family:"Source Serif 4";font-weight:200 900;src:url(data:font/woff2;base64,${b64(`${REPO}/foundry/twod12/fonts/source-serif-4.woff2`)}) format("woff2")}`;
const todayStat = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${STAT_SYM[k].replace(/class="f"/g, 'fill="currentColor" stroke="none"')}</svg>`;
const ic = (set, k) => (set === "today" ? (TABS.includes(k) ? todayTab(k) : todayStat(k)) : svg(set, k));
// a tab bar as actor-sheets.css draws it ("5. Tabs"): the sizes and colors are the sheet's; names: true puts each tab's name under its icon (part 3)
const bar = (set, tabs, { names = false } = {}) => `<div class="fit"><div class="bar s-${set}${names ? " named" : ""}" style="width:${BAR}px">${tabs.map(k => `<span class="tb${k === "actions" ? " on" : ""}"><i>${ic(set, k)}</i>${names || k === "actions" ? `<b>${NAMES[k]}</b>` : ""}</span>`).join("")}</div></div>`;
const ground = (g, inner, label = "") => `<div class="g ${g}">${label ? `<small>${label}</small>` : ""}${inner}</div>`;
const pair = f => `<div class="two">${GROUNDS.map(g => ground(g, f(g))).join("")}</div>`;
const ALL = [{ id: "today", key: "", name: "Today" }, ...SETS];
const compare = pair(g => ALL.map(s => `<div class="row"><span class="lab">${s.key ? `${s.key} ${s.name}` : s.name}</span>${bar(s.id, PC)}</div>`).join(""));
const cell = (s, k, i) => `<div class="c"><div class="pic"><span class="big dark">${ic(s.id, k)}</span><span class="real"><span class="dark ${TABS.includes(k) ? "t" : "st"}">${ic(s.id, k)}</span><span class="light ${TABS.includes(k) ? "t" : "st"}">${ic(s.id, k)}</span></span></div>
<b>${s.key}${i + 1} ${NAMES[k]}</b><span>${SUBJECT[s.id][k]}</span></div>`;
const SAY = {
  a: "One color, filled shapes, a few cuts. The same family as the damage symbols.",
  b: "Filled shapes with one part in the sheet's bronze. On the selected tab the ink turns to the text's color and the bronze stays.",
  c: "Lines 2 px thick and small filled dots, no fine detail.",
  d: "Each symbol is cut out of a filled tile. All tiles have one outline, so only the cut tells two icons apart."
};
const img = name => `data:image/jpeg;base64,${b64(`${HERE}/shots/${name}.jpg`)}`, png = name => `data:image/png;base64,${b64(`${HERE}/shots/${name}.png`)}`;
const section = s => `<h2 id="${s.id}">${s.key}. ${s.name}</h2><p>${SAY[s.id]}</p>
<h3>Tabs</h3><div class="sheet">${TABS.map((k, i) => cell(s, k, i)).join("")}</div>
<h3>Stats</h3><div class="sheet">${STATS.map((k, i) => cell(s, k, i + TABS.length)).join("")}</div>
<h3>On Aveline's sheet</h3><div class="two shots">${GROUNDS.map(g => `<img src="${img(`${s.id}-${g}`)}" width="540" alt="${s.name} on Aveline's sheet, ${g}">`).join("")}</div>
<h3>The Orc Warrior's tabs</h3><div class="two shots">${GROUNDS.map(g => `<img src="${png(`${s.id}-${g}-npc`)}" width="${BAR}" alt="${s.name}: the Orc Warrior's tab bar, ${g}">`).join("")}</div>`;
const P = { dark: { panel: "#1f1813", bg: "#16110e", ink: "#efe6d5", mute: "#b8a589", gold: "#d1ad62", rule: "#a88540" }, light: { panel: "#f4ebd8", bg: "#f4ebd8", ink: "#24190f", mute: "#594631", gold: "#735016", rule: "#78571e" } };
const vars = g => Object.entries(P[g]).map(([k, v]) => `--${k}:${v}`).join(";");
const CSS = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#16110e;color:#efe6d5;font:16px/1.5 "Source Sans 3","Segoe UI",system-ui,sans-serif}
main{max-width:1200px;margin:0 auto;padding:20px 16px 60px}h1,h2{font-family:"Source Serif 4",Georgia,serif;font-weight:600;line-height:1.2}h1{font-size:30px;margin:8px 0 10px}
h2{font-size:24px;margin:48px 0 6px;padding-top:14px;border-top:1px solid #56432c}h3{font-size:16px;margin:20px 0 8px;color:#d1ad62}p{max-width:78ch;margin:0 0 10px}a{color:#d1ad62}
nav{display:flex;flex-wrap:wrap;gap:6px 16px;margin:10px 0 18px}img{display:block;max-width:100%;height:auto}svg{display:block}
.dark{${vars("dark")}}.light{${vars("light")}}.dark,.light{--acc:var(--gold)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}.two.shots{justify-items:start}.shots img{border:1px solid #56432c}
.g{border:1px solid #56432c;background:var(--bg);color:var(--ink);padding:10px 12px 14px;min-width:0}.g.light{border-color:#9c814c;background:#e8ddc6}
.row{margin:0 0 12px}.row:last-child{margin:0}.lab{display:block;font-size:14px;font-weight:600;color:var(--mute);margin:0 0 3px}
.bar{display:flex;background:var(--panel);border-bottom:1px solid var(--rule);padding:4px 6px 0}
.tb{position:relative;display:flex;flex:1 1 0;align-items:center;justify-content:center;gap:7px;min-width:24px;height:34px;color:var(--mute);border:solid transparent;border-width:3px 1px 0}
.tb i{display:inline-flex}.tb svg{width:20px;height:20px}.s-today .tb svg{width:16px;height:16px}
.tb.on{flex:0 0 auto;height:35px;margin-bottom:-1px;padding:0 12px 0 10px;font:700 13.5px/1 "Source Sans 3",sans-serif;color:var(--ink);background:var(--bg);border-color:var(--gold) var(--rule) transparent}
.light .tb.on{background:var(--panel)}.tb.on i{color:var(--gold)}.s-b .tb.on i{color:var(--ink)}.tb b{font-weight:inherit}
.named .tb,.named .tb.on{flex:1 1 0;flex-direction:column;gap:3px;height:47px;padding:0;font:600 11px/1 "Source Sans 3",sans-serif}.named .tb.on{height:48px;font-weight:700}
.sheet{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.c{display:flex;flex-direction:column;border:1px solid #56432c;background:#1f1813;padding:10px 10px 8px;font-size:14px;line-height:1.3}.c b{margin-top:8px}.c>span{color:#b8a589}
.pic{display:flex;align-items:center;gap:12px}.big{color:var(--mute)}.big svg{width:48px;height:48px}
.real{display:flex;flex-direction:column;gap:5px}.real>span{display:flex;align-items:center;justify-content:center;width:34px;height:28px;background:var(--panel);color:var(--mute)}.real .light{border:1px solid #9c814c}.real .dark{border:1px solid #56432c}
.real .t svg{width:20px;height:20px}.real .st svg{width:14px;height:14px}.real .st{color:var(--ink)}.s0 .real .t svg{width:16px;height:16px}
.small{font-size:14.5px;color:#b8a589}
@media(max-width:1150px){.two{grid-template-columns:1fr}}
@media(max-width:590px){.fit{zoom:.9}}@media(max-width:540px){.fit{zoom:.8}}@media(max-width:480px){.fit{zoom:.7}}@media(max-width:430px){.fit{zoom:.62}}@media(max-width:380px){.fit{zoom:.52}}`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Modern sheet icons</title>
<meta name="claude:search" content="Four icon sets for the Modern look of the 2d12 character sheets, each with 12 tabs and 10 stat symbols, beside today's icons. Each icon has a number so one can be picked from any set.">
<style>${FONT}${CSS}</style></head><body><main>
<h1>Modern sheet icons</h1>
<p>Four sets for the Modern look, each with the 12 tabs and the 10 stat symbols. Every icon has a number (A1 to D22), so a set can be taken whole or mixed.</p>
<nav>${SETS.map(s => `<a href="#${s.id}">${s.key} ${s.name}</a>`).join("")}<a href="#names">Names under the icons</a></nav>
<h2 id="compare" style="margin-top:0">The tab bar, today and the four sets</h2>
<p class="small">At the sheet's size (on a screen narrower than 590 px the bars are drawn smaller). Today's icons are 16 px; the sets are drawn at 20 px, and all ten tabs still fit the 540 px window.</p>
<div id="cmp">${compare}</div>
<p class="small" style="margin-top:8px">Today's row uses the repository's stand-in line drawings for the Font Awesome Pro "regular" icons Foundry shows, at their line weight.</p>
${SETS.map(section).join("")}
<h2 id="names">Apart: names under the icons</h2>
<p>Set A with each tab's name under its icon, at 11 px. All ten fit the 540 px window. This is a change of layout, so Classic would get it too.</p>
<div id="nm">${pair(g => `<div class="row">${bar(PICK, PC, { names: true })}</div><div class="row"><span class="lab">The Orc Warrior</span>${bar(PICK, NPC, { names: true })}</div>`)}</div>
</main></body></html>`;
if (/<iframe|<script|srcdoc|@import|url\((?!["']?(data:|#))|https?:\/\/(?!www\.w3\.org)/.test(html)) throw new Error("index.html has an outside reference");
fs.writeFileSync(`${HERE}/index.html`, html);
console.log("index.html", (html.length / 1048576).toFixed(2), "MB");

// ---- compare.png and the checks ----
{ const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 }); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
  await (await pg.$("#cmp")).screenshot({ path: `${HERE}/compare.png` });
  // ten tabs inside every bar, no name cut
  const bad = await pg.evaluate(() => [...document.querySelectorAll(".bar")].filter(b => { const r = b.getBoundingClientRect(); return b.scrollWidth > b.clientWidth || [...b.querySelectorAll(".tb, .tb b")].some(t => t.getBoundingClientRect().right > r.right + 0.5 || t.scrollWidth > t.clientWidth + 1); }).length);
  console.log("bars whose tabs do not fit:", bad); if (bad) process.exitCode = 1;
  const named = await pg.evaluate(() => [...document.querySelectorAll(".named")].map(b => { const ts = [...b.querySelectorAll(".tb")]; return ts.map(t => Math.round(t.clientWidth - t.querySelector("b").getBoundingClientRect().width)).join(" "); }));
  console.log("names under icons, room left per tab (px):", named.join(" | "));
  // contrast of the unselected icon's color on the bar (WCAG)
  const lin = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }, lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
  const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + 0.05) / (y + 0.05)).toFixed(1); };
  for (const g of GROUNDS) console.log(`contrast on the ${g} bar: unselected icon ${cr(P[g].mute, P[g].panel)}:1, bronze part ${cr(P[g].gold, P[g].panel)}:1`);
  for (const w of [390, 720, 1280]) { const p = await browser.newPage({ viewport: { width: w, height: 800 } }); await p.setContent(html); console.log(`scrolls sideways at ${w} px:`, await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)); await p.close(); }
  await browser.close(); console.log("compare.png", Math.round(fs.statSync(`${HERE}/compare.png`).size / 1024), "KB"); }
