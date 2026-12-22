// Builds the Modern symbols mockup: icons/<s|w|l>-<dark|light>/<code>.svg, css/<s|w|l>.css (the 14 picture addresses, per theme), pictures of the real
// sheet with each (shots/), index.html (one file) and compare.jpg. Mockup only; nothing here is loaded by the system.
//   node build.mjs [--page] [--check DIR]     (--page: skip the sheet pictures; --check: also 1x and 2x pictures of the page's parts into DIR)
import fs from "node:fs";
import { createRequire } from "node:module";
import { serve, HERE, REPO } from "./serve.mjs";
import { CODES, NAMES, SUBJECT, TREATS, DARK, LIGHT, svg, uri } from "./sets.mjs";
import { INTRO, TEXT, PICK, NOTES } from "./text.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const pageOnly = process.argv.includes("--page"), checkDir = process.argv.includes("--check") ? process.argv[process.argv.indexOf("--check") + 1] : null;
const GROUNDS = ["dark", "light"];

for (const t of TREATS) { let css = `/* Mockup only: the ${t.name} symbols in the place of the painted ones. Written by build.mjs. */\n`;
  for (const g of GROUNDS) { fs.mkdirSync(`${HERE}/icons/${t.id}-${g}`, { recursive: true });
    for (const c of CODES) { fs.writeFileSync(`${HERE}/icons/${t.id}-${g}/${c}.svg`, svg(c, t.key, g, 96) + "\n"); css += `.theme-${g} i.dti.dti.dti.dti-${c} { background-image: url("../icons/${t.id}-${g}/${c}.svg"); }\n`; } }
  fs.mkdirSync(`${HERE}/css`, { recursive: true }); fs.writeFileSync(`${HERE}/css/${t.id}.css`, css); }

const SHOTS = [...TREATS.flatMap(t => GROUNDS.map(g => [t.id, g])), ["today", "dark"], ["today", "light"]];
if (!pageOnly) {
  fs.mkdirSync(`${HERE}/shots`, { recursive: true });
  const { server, base } = serve(), browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  await Promise.all(SHOTS.flatMap(([v, g]) => (checkDir ? [2, 1] : [2]).map(async dpr => {
    const pg = await browser.newPage({ viewport: { width: 640, height: 1500 }, deviceScaleFactor: dpr });
    pg.on("pageerror", e => { console.log("PAGE ERROR", v, e.message); process.exitCode = 1; });
    pg.on("response", r => { if (r.status() >= 400) console.log(r.status(), r.url()); });
    await pg.goto(`${base}/sheet.html?v=${v}&theme=${g}`);
    await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 30000 });
    if (await pg.$(".mk-err")) throw new Error(`${v}: the sheet did not draw`);
    const clip = await pg.evaluate(() => { const w = document.querySelector(".mk-win").getBoundingClientRect(), a = document.querySelector(".ps2-combat, .ps-main").getBoundingClientRect(), c = document.querySelector(".ar.open").getBoundingClientRect();
      const top = document.querySelector(".ps2-hp, .ps2-stats, .ps2-head")?.getBoundingClientRect().bottom ?? w.top; return { x: w.left, y: w.top + scrollY, width: w.width, height: c.bottom - w.top + 14, a: a.top, top }; });
    const path = dpr === 2 ? `${HERE}/shots/${v}-${g}.jpg` : `${checkDir}/sheet-${v}-${g}-1x.png`;
    await pg.screenshot({ path, type: dpr === 2 ? "jpeg" : "png", ...(dpr === 2 ? { quality: 84 } : {}), clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height }, fullPage: true });
    await pg.close();
  })));
  await browser.close(); server.close();
}

// ---- the page ----
const b64 = f => fs.readFileSync(f).toString("base64");
const FONT = `@font-face{font-family:"Source Sans 3";font-weight:200 900;src:url(data:font/woff2;base64,${b64(`${REPO}/foundry/twod12/fonts/source-sans-3.woff2`)}) format("woff2")}
@font-face{font-family:"Source Serif 4";font-weight:200 900;src:url(data:font/woff2;base64,${b64(`${REPO}/foundry/twod12/fonts/source-serif-4.woff2`)}) format("woff2")}`;
const classic = c => uri(fs.readFileSync(`${REPO}/foundry/twod12/icons/damage/${c}.svg`, "utf8"));
// one class per picture, so each is in the file once
const ICSS = CODES.map(c => `.i-c-dark-${c},.i-c-light-${c}{background-image:url(${classic(c)})}`).join("") +
  TREATS.flatMap(t => GROUNDS.flatMap(g => CODES.map(c => `.i-${t.id}-${g}-${c}{background-image:url(${uri(svg(c, t.key, g))})}`))).join("");
const ic = (set, g, c, cls = "") => `<i class="ic i-${set}-${g}-${c}${cls ? " " + cls : ""}" role="img" aria-label="${NAMES[c]}"></i>`;
const TYPES = CODES.slice(0, 12), ink = g => (g === "dark" ? DARK : LIGHT);
const CSS = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#16110e;color:#efe6d5;font:16px/1.5 "Source Sans 3","Segoe UI",system-ui,sans-serif}
main{max-width:1180px;margin:0 auto;padding:20px 16px 60px}h1,h2{font-family:"Source Serif 4",Georgia,serif;font-weight:600;line-height:1.2}h1{font-size:30px;margin:8px 0 12px}
h2{font-size:24px;margin:44px 0 6px;padding-top:14px;border-top:1px solid #56432c}h3{font-size:16px;margin:22px 0 6px;color:#d1ad62}p,li{max-width:80ch}p{margin:0 0 10px}ul{margin:0 0 10px;padding-left:20px}a{color:#d1ad62}
nav{display:flex;flex-wrap:wrap;gap:6px 16px;margin:12px 0 0}code{font:13px ui-monospace,Menlo,Consolas,monospace;color:#d1ad62}img{display:block;max-width:100%;height:auto}
.ic{display:inline-block;flex:none;width:18px;height:18px;background:center/contain no-repeat}.ic.big{width:56px;height:56px}
.g{border:1px solid #56432c;background:#1f1813;color:#efe6d5;padding:10px 14px 12px;margin:0 0 10px;overflow-x:auto}.g.light{background:#f4ebd8;border-color:#9c814c;color:#2a241d}
.g>small{display:block;color:#b8a589;margin:0 0 6px}.g.light>small{color:#5d5446}
.sh{display:grid;grid-template-columns:78px repeat(14,minmax(60px,1fr));min-width:930px;align-items:center;justify-items:center;row-gap:4px}
.sh .lab{justify-self:start;font-weight:600}.sh .nm{font-size:13.5px;line-height:1.2;text-align:center}.sh .no{font-size:12.5px;color:#b8a589}.light .sh .no{color:#5d5446}
.sh .rule{grid-column:1/-1;justify-self:stretch;border-top:1px solid #56432c;margin:6px 0}.light .sh .rule{border-color:#cdb88a}
.use{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}.use img{border:1px solid #56432c}
.ln{font-size:16px;line-height:1.9;margin:0}.ln i.ic,.chips i.ic{width:max(18px,1.35em);height:max(18px,1.35em);vertical-align:-0.36em}.ln b{font-weight:600}.ln .t{color:#b8a589;font-variant:small-caps;letter-spacing:.04em;display:inline-block;width:64px}.light .ln .t{color:#5d5446}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}.chips span{border:1px solid #56432c;padding:1px 8px 1px 5px;font-weight:600;font-size:15px;white-space:nowrap}.light .chips span{border-color:#9c814c}
.small{font-size:14.5px;color:#b8a589}table{border-collapse:collapse;font-size:14.5px}td,th{border-bottom:1px solid #56432c;padding:4px 14px 4px 0;text-align:left}
@media(max-width:760px){.use{grid-template-columns:1fr}}`;
const head = () => `<span></span>${CODES.map(c => `<span class="nm">${NAMES[c]}</span>`).join("")}`;
const row = (set, g, label, num) => `<span class="lab">${label}</span>${CODES.map(c => ic(set, g, c, "big")).join("")}<span class="small">18 px</span>${CODES.map(c => ic(set, g, c)).join("")}${num ? `<span></span>${CODES.map((c, k) => `<span class="no">${num}${k + 1}</span>`).join("")}` : ""}`;
const sheet = (t, g) => `<div class="g ${g}"><small>On the ${g} ground</small><div class="sh">${head()}${row(t.id, g, t.name, t.key)}<span class="rule"></span>${row("c", g, "Classic", "")}</div></div>`;
const lines = (t, g) => { const I = (c) => ic(t.id, g, c), W = c => `${I(c)} <b style="color:${ink(g)[c]}">${NAMES[c]}</b>`, A = (c, a) => `<b style="color:${ink(g)[c]}">${a}</b>`;
  return `<div class="g ${g}"><small>Damage lines and the 12 type chips, ${g}</small>
<p class="ln"><span class="t">Tier 1</span>${I("v")} ${A("v", "1[W] + [Mod]")} ${W("sl")}</p>
<p class="ln"><span class="t">Tier 2</span>${I("v")} ${A("v", "2d6")} ${W("fi")} + ${I("r")} ${A("r", "1d6")} ${W("ps")}</p>
<p class="ln"><span class="t">Tier 3</span>${I("v")} ${A("v", "2d8")} ${W("th")} + ${I("v")} ${A("v", "1d8")} ${W("el")}, and the target is Dazed</p>
<p class="ln"><span class="t">Zone</span>${I("v")} ${A("v", "1d4")} ${W("ac")} or ${W("co")} at the start of its turn; ${I("r")} ${A("r", "1d4")} ${W("un")} if it stays</p>
<div class="chips">${TYPES.map((c, k) => `<span>${I(c)} <b style="color:${ink(g)[c]};font-weight:600">${NAMES[c]}</b> ${k % 3 + 1}</span>`).join("")}</div></div>`; };
const img = name => `data:image/jpeg;base64,${b64(`${HERE}/shots/${name}.jpg`)}`;
const section = t => `<h2 id="${t.id}">${t.name}</h2><p>${TEXT[t.key].say} ${TEXT[t.key].weak}</p>
${GROUNDS.map(g => sheet(t, g)).join("")}
<h3>${t.name} in use</h3><div class="use">${GROUNDS.map(g => `<img src="${img(`${t.id}-${g}`)}" alt="${t.name} on the ${g} sheet, Smite open">`).join("")}</div>
<div class="use" style="margin-top:10px">${GROUNDS.map(g => lines(t, g)).join("")}</div>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>2d12: Modern damage symbols, three treatments</title><style>${FONT}${CSS}${ICSS}</style></head><body><main>
<h1>Modern damage symbols, three treatments</h1>
<p>${INTRO}</p>
<p>${PICK}</p>
<nav>${TREATS.map(t => `<a href="#${t.id}">${t.name}</a>`).join("")}<a href="#classic">Classic in use</a><a href="#what">What each shows</a></nav>
${TREATS.map(section).join("")}
<h2 id="classic">Classic in use</h2><p>The built painted icons on the same sheet, for comparison.</p>
<div class="use">${GROUNDS.map(g => `<img src="${img(`today-${g}`)}" alt="Classic on the ${g} sheet">`).join("")}</div>
<h2 id="what">What each shows</h2>
<table>${CODES.map((c, k) => `<tr><td>${k + 1}</td><td><b>${NAMES[c]}</b></td><td>${SUBJECT[c]}</td></tr>`).join("")}</table>
<h3>Notes</h3><ul>${NOTES.map(n => `<li>${n}</li>`).join("")}</ul>
</main></body></html>`;
if (/<iframe|srcdoc|@import|url\((?!["']?data:)|https?:\/\/(?!www\.w3\.org)/.test(html)) throw new Error("index.html has an outside reference");
fs.writeFileSync(`${HERE}/index.html`, html);
console.log("index.html", (html.length / 1048576).toFixed(2), "MB");

// ---- compare.jpg: the four sets on both grounds, and the page's checks ----
const cmp = `<!doctype html><meta charset="utf-8"><style>${FONT}body{margin:0;background:#16110e;display:flex;gap:14px;padding:14px;font:15px "Source Sans 3",sans-serif}
.p{flex:1;border:1px solid #56432c;background:#1f1813;color:#efe6d5;padding:10px 16px 14px}.p.light{background:#f4ebd8;border-color:#9c814c;color:#2a241d}.p small{display:block;text-align:right;letter-spacing:.08em;opacity:.7}
.t{display:grid;grid-template-columns:96px repeat(14,1fr);justify-items:center;align-items:center;row-gap:5px}.t .lab{justify-self:start;font-weight:700;font-size:18px;grid-row:span 3}
.t .rule{grid-column:1/-1;justify-self:stretch;border-top:1px solid #56432c;margin:5px 0}.light .rule{border-color:#cdb88a}.nm{font-size:14px}.no{font-size:12.5px;opacity:.7}
.ic{display:inline-block;width:18px;height:18px;background:center/contain no-repeat}.ic.big{width:44px;height:44px}${ICSS}</style>
${GROUNDS.map(g => `<div class="p ${g}"><small>${g.toUpperCase()}</small><div class="t"><span></span>${CODES.map(c => `<span class="nm">${NAMES[c].length > 7 ? NAMES[c].slice(0, 5) + "." : NAMES[c]}</span>`).join("")}
${[["c", "Classic", "C"], ...TREATS.map(t => [t.id, t.name, t.key])].map(([id, name, key]) => `<span class="rule"></span><span class="lab">${name}</span>${CODES.map(c => ic(id, g, c, "big")).join("")}${CODES.map(c => ic(id, g, c)).join("")}${CODES.map((c, k) => `<span class="no">${key}${k + 1}</span>`).join("")}`).join("")}</div></div>`).join("")}`;
{ const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 2420, height: 100 }, deviceScaleFactor: 1 });
  await pg.setContent(cmp); await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `${HERE}/compare.jpg`, type: "jpeg", quality: 88, fullPage: true });
  const jobs = [];
  const p2 = await browser.newPage({ viewport: { width: 390, height: 800 } }); await p2.setContent(html); console.log("scrolls sideways at 390 px:", await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
  if (checkDir) for (const dpr of [1, 2]) jobs.push((async () => { const p = await browser.newPage({ viewport: { width: 1220, height: 900 }, deviceScaleFactor: dpr }); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    const parts = await p.$$("main > .g, main > .use"); let k = 0; for (const e of parts) { k++; if (dpr === 2 && k % 4 !== 1 && k % 4 !== 2) continue; await e.screenshot({ path: `${checkDir}/part-${String(k).padStart(2, "0")}-${dpr}x.png` }); } })());
  await Promise.all(jobs); await browser.close(); console.log("compare.jpg", Math.round(fs.statSync(`${HERE}/compare.jpg`).size / 1024), "KB"); }
