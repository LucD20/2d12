// Builds the Classic tab pictures mockup: svg/ (the three sets' files), shots/ (the real sheet with each set), index.html (one file) and compare.png. Mockup only.
//   node build.mjs [--page]     (--page: keep the sheet pictures, rebuild the page only)
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE, REPO } from "./serve.mjs";
import { SETS, KEYS, NAMES, SUBJECT, svg } from "./sets.mjs";
import { tabSym } from "../../twod12/module/statsyms.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const pageOnly = process.argv.includes("--page"), GROUNDS = ["dark", "light"];
for (const s of SETS) { fs.mkdirSync(`${HERE}/svg/${s.id}`, { recursive: true }); for (const k of KEYS) fs.writeFileSync(`${HERE}/svg/${s.id}/${k}.svg`, svg(s.id, k)); }

// ---- the real sheet: name, query, what is drawn. The pointer is on Inventory (Aveline) or Loot (the Orc Warrior). ----
const JOBS = [["modern", "look=modern"], ["today", "look=classic&set=today"], ...SETS.map(s => [s.id, `look=classic&set=${s.id}`]),
  ["a-plate", "look=classic&set=a&btn=plate"], ["today-plate", "look=classic&set=today&btn=plate"], ["a-26", "look=classic&set=a&size=26"], ["b-26", "look=classic&set=b&size=26"]];
if (!pageOnly) {
  fs.mkdirSync(`${HERE}/shots`, { recursive: true });
  const { server, base } = serve(), browser = await chromium.launch(), seen = {};
  for (const [name, qs] of JOBS) await Promise.all(GROUNDS.flatMap(g => ["aveline", "orc"].map(async who => {
    const pg = await browser.newPage({ viewport: { width: 640, height: 1200 }, deviceScaleFactor: 2 });
    pg.on("pageerror", e => { console.log("PAGE ERROR", name, e.message); process.exitCode = 1; });
    pg.on("response", r => { if (r.status() >= 400) { console.log(r.status(), r.url()); process.exitCode = 1; } });
    await pg.goto(`${base}/sheet.html?${qs}&theme=${g}&who=${who}&open=none`);
    await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 });
    if (await pg.$(".mk-err")) throw new Error(`${name}: the sheet did not draw`);
    await pg.hover(`.ps-tabs .tabbtn[data-tab-target="${who === "orc" ? "loot" : "items"}"]`);
    const m = await pg.evaluate(() => { const t = document.querySelector(".ps-tabs"), r = t.getBoundingClientRect(), w = document.querySelector(".mk-win").getBoundingClientRect(), i = t.querySelector(".tabbtn:not(.active) i"), cs = getComputedStyle(t), b = t.querySelector(".tabbtn:not(.active):not(:hover)");
      return { x: w.left, y: w.top, w: w.width, tx: r.left, ty: r.top, tw: r.width, th: r.height, n: t.children.length, icon: i.getBoundingClientRect().width, tabH: b.getBoundingClientRect().height, tabW: b.getBoundingClientRect().width, panel: cs.backgroundColor, mute: getComputedStyle(b).color, gold: getComputedStyle(t).getPropertyValue("--ui-gold").trim(),
        fits: t.scrollWidth <= t.clientWidth && [...t.children].every(c => c.getBoundingClientRect().right <= r.right + 0.5), sheetH: t.closest(".window-content").scrollHeight }; });
    if (!m.fits) { console.log("THE TABS DO NOT FIT:", name, g, who); process.exitCode = 1; }
    seen[`${name}-${g}-${who}`] = m;
    if (who === "aveline") { if (["today", "a", "b", "c"].includes(name)) await pg.screenshot({ path: `${HERE}/shots/${name}-${g}.jpg`, type: "jpeg", quality: 88, clip: { x: m.x, y: m.y, width: m.w, height: m.ty + m.th - m.y + 141 } });
      await pg.screenshot({ path: `${HERE}/shots/${name}-${g}-bar.png`, clip: { x: m.tx, y: m.ty - 3, width: m.tw, height: m.th + 7 } }); }
    else await pg.screenshot({ path: `${HERE}/shots/${name}-${g}-npc.png`, clip: { x: m.tx, y: m.ty - 3, width: m.tw, height: m.th + 7 } });
    await pg.close();
  })));
  await browser.close(); server.close();
  // the layout must not move: every job's bar and sheet as tall as today's, every tab as wide (the 26 px option is left out: it is a change of size)
  for (const [name] of JOBS.slice(2).filter(j => !j[0].endsWith("-26"))) for (const g of GROUNDS) for (const who of ["aveline", "orc"]) { const a = seen[`today-${g}-${who}`], b = seen[`${name}-${g}-${who}`];
    if (a.th !== b.th || a.sheetH !== b.sheetH || a.tabW !== b.tabW || a.tabH !== b.tabH) { console.log("LAYOUT MOVED:", name, g, who, JSON.stringify([a.th, b.th, a.sheetH, b.sheetH, a.tabW, b.tabW])); process.exitCode = 1; } }
  const pick = (n, g) => { const m = seen[`${n}-${g}-aveline`]; return { icon: m.icon, panel: m.panel, mute: m.mute, gold: m.gold, tabW: Math.round(m.tabW), tabH: Math.round(m.tabH), bar: m.tw }; };
  fs.writeFileSync(`${HERE}/shots/measured.json`, JSON.stringify(Object.fromEntries(["modern", "today", "a-26"].map(n => [n, Object.fromEntries(GROUNDS.map(g => [g, pick(n, g)]))])), null, 1));
  console.log("sheets drawn:", Object.keys(seen).length, "| the layout is today's in every one:", !process.exitCode);
}
const M = JSON.parse(fs.readFileSync(`${HERE}/shots/measured.json`, "utf8")), BAR = M.today.dark.bar, REAL = M.today.dark.icon, MREAL = M.modern.dark.icon;

// ---- the page ----
const b64 = f => fs.readFileSync(f).toString("base64");
const FONT = `@font-face{font-family:"Source Sans 3";font-weight:200 900;src:url(data:font/woff2;base64,${b64(`${REPO}/foundry/twod12/fonts/source-sans-3.woff2`)}) format("woff2")}
@font-face{font-family:"Source Serif 4";font-weight:200 900;src:url(data:font/woff2;base64,${b64(`${REPO}/foundry/twod12/fonts/source-serif-4.woff2`)}) format("woff2")}`;
const ROWS = [{ id: "today", key: "", name: "Classic today" }, { id: "modern", key: "", name: "Modern (v0.0.955)" }, ...SETS];
const todaySvg = k => fs.readFileSync(`${REPO}/foundry/twod12/icons/classic/tab/${k}.svg`, "utf8");
// one class a picture, so each drawing is in the file once
const ART = ["today", ...SETS.map(s => s.id)].flatMap(s => KEYS.map(k => `.p-${s}-${k}{background-image:url("data:image/svg+xml;base64,${Buffer.from(s === "today" ? todaySvg(k) : svg(s.id ?? s, k)).toString("base64")}")}`)).join("\n");
const pic = (s, k) => (s === "modern" ? `<i class="pm">${tabSym(k)}</i>` : `<i class="pp p-${s}-${k}"></i>`);
const lab = (s, k, i) => `<b>${s.key ? `${s.key}${i + 1}` : ""}</b>${NAMES[k]}`;
const strip = (s, g) => `<div class="g ${g} ${s.id === "modern" ? "mod" : "cla"}"><div class="big">${KEYS.map((k, i) => `<span>${pic(s.id, k)}<small>${lab(s, k, i)}</small></span>`).join("")}</div><div class="rl">${KEYS.map(k => `<span>${pic(s.id, k)}</span>`).join("")}</div></div>`;
const compare = ROWS.map(s => `<div class="row"><span class="lab">${s.key ? `${s.key}. ${s.name}` : s.name}${s.say ? ` <em>${s.say}</em>` : ""}</span><div class="two">${GROUNDS.map(g => strip(s, g)).join("")}</div></div>`).join("");
const jpg = n => `data:image/jpeg;base64,${b64(`${HERE}/shots/${n}.jpg`)}`, png = n => `data:image/png;base64,${b64(`${HERE}/shots/${n}.png`)}`;
const bars = (n, kind, alt) => `<div class="two shots">${GROUNDS.map(g => `<img src="${png(`${n}-${g}-${kind}`)}" width="${BAR}" alt="${alt}, ${g}">`).join("")}</div>`;
const STATES = "Actions is selected, the pointer is on Inventory, the others are unselected.", NSTATES = "Actions is selected, the pointer is on Loot.";
const cell = (s, k, i) => `<div class="c"><div class="pic"><span class="dark cla sq">${pic(s.id, k)}</span><span class="real"><span class="dark cla">${pic(s.id, k)}</span><span class="light cla">${pic(s.id, k)}</span></span></div><b>${s.key}${i + 1} ${NAMES[k]}</b><span>${SUBJECT[k]}</span></div>`;
const section = s => `<h2 id="${s.id}">${s.key}. ${s.name}</h2><p>${s.say}</p>
<div class="sheet">${KEYS.map((k, i) => cell(s, k, i)).join("")}</div>
<h3>On Aveline's sheet</h3><p class="small">${STATES}</p><div class="two shots">${GROUNDS.map(g => `<img src="${jpg(`${s.id}-${g}`)}" width="540" alt="Set ${s.key} on Aveline's sheet, ${g}">`).join("")}</div>
<h3>The Orc Warrior's tabs</h3><p class="small">${NSTATES}</p>${bars(s.id, "npc", `Set ${s.key}: the Orc Warrior's tab bar`)}`;
const P = { dark: { bg: "#16110e", ink: "#efe6d5" }, light: { bg: "#e8ddc6", ink: "#24190f" } };
const gv = (n, g) => `--panel:${M[n][g].panel};--mute:${M[n][g].mute};--gold:${M[n][g].gold}`;
const CSS = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#16110e;color:#efe6d5;font:16px/1.5 "Source Sans 3","Segoe UI",system-ui,sans-serif}
main{max-width:1320px;margin:0 auto;padding:20px 16px 60px}h1,h2{font-family:"Source Serif 4",Georgia,serif;font-weight:600;line-height:1.2}h1{font-size:30px;margin:8px 0 10px}
h2{font-size:24px;margin:48px 0 6px;padding-top:14px;border-top:1px solid #56432c}h3{font-size:16px;margin:20px 0 4px;color:#d1ad62}p{max-width:80ch;margin:0 0 10px}a{color:#d1ad62}
nav{display:flex;flex-wrap:wrap;gap:6px 16px;margin:10px 0 18px}img{display:block;max-width:100%;height:auto}svg{display:block}i{display:block}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}.two.shots{justify-items:start}.shots img{border:1px solid #56432c}
.cla.dark{${gv("today", "dark")}}.cla.light{${gv("today", "light")}}.mod.dark{${gv("modern", "dark")}}.mod.light{${gv("modern", "light")}}
#cmp{background:#16110e;padding:12px}.row{margin:0 0 16px}.row:last-child{margin:0}.lab{display:block;font-size:17px;font-weight:700;margin:0 0 4px}.lab em{font-style:normal;font-weight:400;font-size:14.5px;color:#b8a589;margin-left:8px}
.g{border:1px solid #56432c;background:var(--panel);padding:10px 6px 8px;min-width:0;overflow:hidden}.g.light{border-color:#9c814c;color:#24190f}.g.dark{color:#efe6d5}
.big,.rl{display:flex;justify-content:space-between}.big span{display:flex;flex-direction:column;align-items:center;width:50px}.big small{font-size:10.5px;line-height:1.15;text-align:center;margin-top:5px;white-space:nowrap}.big small b{display:block;font-size:13px}
.big .pp,.big .pm svg{width:48px;height:48px}.rl{margin-top:8px;padding-top:7px;border-top:1px solid rgba(128,110,80,.45)}.rl span{display:flex;align-items:center;justify-content:center;width:50px;height:${M.today.dark.tabH}px}
.pp{background:50% 50%/100% 100% no-repeat;width:${REAL}px;height:${REAL}px}.pm{color:var(--mute)}.pm svg{width:${MREAL}px;height:${MREAL}px}.pm .sym-b{fill:var(--gold);color:var(--gold)}
.sheet{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-top:12px}
.c{display:flex;flex-direction:column;border:1px solid #56432c;background:#1f1813;padding:10px 10px 8px;font-size:14px;line-height:1.3}.c b{margin-top:8px}.c>span{color:#b8a589}
.pic{display:flex;align-items:center;gap:12px}.sq{display:flex;align-items:center;justify-content:center;width:60px;height:60px;background:var(--panel);border:1px solid #56432c}.sq .pp{width:48px;height:48px}
.real{display:flex;flex-direction:column;gap:5px}.real>span{display:flex;align-items:center;justify-content:center;width:${M.today.dark.tabW}px;height:${M.today.dark.tabH}px;background:var(--panel);border:1px solid #56432c}.real .light{border-color:#9c814c}
.small{font-size:14.5px;color:#b8a589}.opt{margin:0 0 14px}.opt>b{display:block;font-size:14.5px;margin:0 0 3px}
@media(max-width:1250px){.two{grid-template-columns:1fr}}@media(max-width:680px){.g{zoom:.8}}@media(max-width:560px){.g,.shots img{zoom:.62}}@media(max-width:430px){.g,.shots img{zoom:.52}}`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Classic tab pictures</title>
<meta name="claude:search" content="Three candidate sets of the twelve tab pictures for the Classic look of the 2d12 sheets, with the subjects Modern has since v0.0.955, beside today's Classic pictures and Modern's symbols.">
<style>${FONT}${CSS}
${ART}</style></head><body><main>
<h1>Classic tab pictures</h1>
<p>Modern's twelve tab symbols changed in v0.0.955. Classic still has its older pictures, so five tabs show another subject in each look: Actions, Spells, Build, Skills and Mastery, and on the NPC sheet Builder and Loot. The three sets below give Classic the subjects Modern has. Every picture has a number (A1 to C12), so a set can be taken whole or mixed.</p>
<nav>${SETS.map(s => `<a href="#${s.id}">${s.key} ${s.name}</a>`).join("")}<a href="#button">The button</a><a href="#size">A larger picture</a></nav>
<h2 id="compare" style="margin-top:0">Today, Modern and the three sets</h2>
<p class="small">Each picture at 48 px, then at the tab's size (Classic ${REAL} px, Modern ${MREAL} px) on the tab bar's own color, dark and light. The layout is today's: no size changes.</p>
<div id="cmp">${compare}</div>
<h3>Today on the sheet</h3><p class="small">${STATES} Classic first, then Modern.</p>
${bars("today", "bar", "Classic today: Aveline's tab bar")}<div style="height:8px"></div>${bars("modern", "bar", "Modern: Aveline's tab bar")}
${SETS.map(section).join("")}
<h2 id="button">The button around the picture</h2>
<p>Today an unselected Classic tab has no plate of its own, the pointer puts a flat grey block behind it, and the selected tab is a raised plate joined to the page. The three sets above keep this.</p>
<p>Option P: every unselected tab is a raised plate, and the pointer lights its top edge in bronze. It changes colors and shadows only, and works with any set.</p>
<div class="opt"><b>Today's button, set A</b>${bars("a", "bar", "Today's button with set A")}</div>
<div class="opt"><b>Option P, set A</b>${bars("a-plate", "bar", "Option P with set A")}</div>
<div class="opt"><b>Option P, today's pictures</b>${bars("today-plate", "bar", "Option P with today's pictures")}</div>
<div class="opt"><b>Option P on the Orc Warrior, set A</b>${bars("a-plate", "npc", "Option P with set A, the Orc Warrior")}</div>
<h2 id="size">Apart: a larger picture</h2>
<p>The Classic picture is ${REAL} px today. At 26 px the tab bar keeps its height and all ten tabs still fit; the selected tab is 4 px wider and each other tab about half a pixel narrower. This is a change of size, so it is an option only.</p>
<div class="opt"><b>Set A at 26 px</b>${bars("a-26", "bar", "Set A at 26 px")}</div>
<div class="opt"><b>Set B at 26 px</b>${bars("b-26", "bar", "Set B at 26 px")}</div>
</main></body></html>`;
if (/<iframe|<script|srcdoc|@import|url\((?!["']?(data:|#))|https?:\/\/(?!www\.w3\.org)/.test(html)) throw new Error("index.html has an outside reference");
fs.writeFileSync(`${HERE}/index.html`, html);
console.log("index.html", (html.length / 1048576).toFixed(2), "MB");

// ---- compare.png and the checks ----
{ const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: 1340, height: 900 }, deviceScaleFactor: 2 }); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
  await (await pg.$("#cmp")).screenshot({ path: `${HERE}/compare.png` });
  const cut = await pg.evaluate(() => [...document.querySelectorAll(".big small")].filter(e => e.scrollWidth > e.parentElement.clientWidth + 1).length);
  console.log("names wider than their picture's cell:", cut);
  for (const w of [390, 720, 1280]) { const p = await browser.newPage({ viewport: { width: w, height: 800 } }); await p.setContent(html); console.log(`scrolls sideways at ${w} px:`, await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)); await p.close(); }
  await browser.close(); console.log("compare.png", Math.round(fs.statSync(`${HERE}/compare.png`).size / 1024), "KB"); }
