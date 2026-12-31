// Writes cell.html (one group of controls, over the real styles) and index.html (the sheet), then shoots sheet.png and context.png and prints the contrasts.
// Run: node foundry/mockups/toggled-controls/build.mjs
import fs from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
import { serve } from "../../gallery/looks/serve.mjs";
const DIR = fileURLToPath(new URL(".", import.meta.url));
const ST = "../../twod12/styles/", SHEETS = ["system", "theme", "tokens", "primitives", "cards-chat", "stack", "items-dialogs", "actor-sheets", "hud", "chrome", "overlays", "look-classic-tokens", "look-classic"];
const ic = n => `<svg class="ic" viewBox="${ICONS[n][0]}" aria-hidden="true"><path d="${ICONS[n][1]}"/></svg>`;
const ctl = (i, on, cls) => `<li><button type="button" class="control ui-control icon ${cls}" aria-pressed="${on}">${ic(i)}</button></li>`;
// his screenshot, its first five rows (the last three layers are all off). Missing icons: layer-group for cubes, table-list for the wall, skull for the ghost, up-down-left-right for the compass
const LAYERS = ["user", "layer-group", "pencil", "table-list", "lightbulb"], TOOLS = ["expand", "bullseye", "ruler-combined", "skull", "up-down-left-right"];
fs.writeFileSync(`${DIR}cell.html`, `<!doctype html>
<html lang="en" class="twod12-type twod12-core">
<head><meta charset="utf-8"><title>One group of controls</title>
<!-- cell.html?opt=a|b|c|d&look=classic&theme=light&fade=1&s=hover -->
<style>
@layer foundry, system;
@import url("../../gallery/looks/core-foundry.css") layer(foundry);
@import url("${ST}core.css") layer(system);
${SHEETS.map(s => `@import url("${ST}${s}.css") layer(system);`).join("\n")}
@import url("options.css") layer(system);
</style>
<style>
html { zoom: 1.5; }
body { margin: 0; overflow: hidden; background: rgb(143 143 143); background-image: linear-gradient(rgb(0 0 0 / .22) 1px, transparent 1px), linear-gradient(90deg, rgb(0 0 0 / .22) 1px, transparent 1px); background-size: 50px 50px; background-position: 8px 34px; }
html body #ui-left { left: 0; right: 0; top: 12px; bottom: auto; } html body #scene-controls { justify-content: center; }
html.fade #scene-controls { opacity: .5; }
html.hover #scene-controls menu { flex-direction: row; }
.ui-control.hov { background: var(--control-hover-bg-color); border-color: var(--control-hover-border-color); color: var(--control-hover-icon-color); }
</style></head>
<body>
<section id="ui-left"><aside id="scene-controls"></aside></section>
<script>
const q = new URLSearchParams(location.search), h = document.documentElement;
if (q.get("opt")) h.classList.add("opt-" + q.get("opt")); if (q.get("look") === "classic") h.classList.add("look-classic");
if (q.get("fade")) h.classList.add("fade"); if (q.get("s")) h.classList.add(q.get("s"));
document.body.classList.add(q.get("theme") === "light" ? "theme-light" : "theme-dark");
document.querySelector("#scene-controls").innerHTML = q.get("s") === "hover" ? ${JSON.stringify(`<menu>${ctl("ruler-combined", false, "tool")}${ctl("ruler-combined", false, "tool hov")}${ctl("ruler-combined", true, "tool")}</menu>`)} : ${JSON.stringify(`<menu id="scene-controls-layers">${LAYERS.map((i, k) => ctl(i, !k, "layer")).join("")}</menu><menu id="scene-controls-tools">${TOOLS.map((i, k) => ctl(i, !k || i === "skull", i === "skull" ? "toggle" : "tool")).join("")}</menu>`)};
</script>
</body></html>
`);
const COLS = [["", "Now"], ["a", "A: double gold edge"], ["b", "B: solid bronze"], ["c", "C: gold bar below"], ["d", "D: solid gold"]];
const ROWS = [["Dark", "under the mouse", ""], ["Dark", "faded", "&fade=1"], ["Light", "under the mouse", "&theme=light"], ["Light", "faded", "&theme=light&fade=1"], ["Dark", "off, hovered, on", "&s=hover"], ["Light", "off, hovered, on", "&theme=light&s=hover"]];
const cell = (p, cls = "") => `<iframe class="${cls}" src="cell.html?${p}" title="controls"></iframe>`;
fs.writeFileSync(`${DIR}index.html`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Controls that are on: four options</title>
<style>
@font-face { font-family: "SS3"; font-weight: 200 900; src: url("../../twod12/fonts/FONTFILE") format("woff2"); }
body { margin: 0; width: 1300px; box-sizing: border-box; padding: 18px 20px 20px; background: #f3f1ec; color: #26221c; font: 15px/1.25 "SS3", "Source Sans 3", sans-serif; }
.g { display: grid; grid-template-columns: 108px repeat(5, 1fr); gap: 8px; align-items: center; }
.c { font-weight: 600; font-size: 17px; } .r b { display: block; font-size: 16px; }
iframe { border: 0; width: 100%; height: 332px; display: block; } iframe.low { height: 84px; }
.cl { margin-top: 18px; padding-top: 14px; border-top: 1px solid #b9b2a4; } .n { grid-column: 4 / -1; align-self: end; color: #5b5447; }
</style></head><body>
<div class="g"><span></span>${COLS.map(([, t]) => `<span class="c">${t}</span>`).join("")}
${ROWS.map(([t, s, p]) => `<span class="r"><b>${t}</b>${s}</span>${COLS.map(([o]) => cell(`opt=${o}${p}`, p.includes("hover") ? "low" : "")).join("")}`).join("\n")}</div>
<div class="g cl"><span class="r"><b>Classic today</b>dark, then faded</span>${cell("look=classic")}${cell("look=classic&fade=1")}<span class="n">On in every group: the first layer, the first tool and the toggle in the fourth row (a skull in the place of the ghost). Off: all the others. The three layers below the light bulb are left out.</span></div>
</body></html>
`.replace("FONTFILE", fs.readdirSync(`${DIR}../../twod12/fonts`, { recursive: true }).map(String).find(f => /source-?sans.*\.woff2$/i.test(f) && !/italic|ext/i.test(f)) ?? ""));
const { chromium } = createRequire(import.meta.url)("playwright"), { server, base } = serve(), here = base.replace("gallery/looks", "mockups/toggled-controls"), browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 1300, height: 900 }, deviceScaleFactor: 2 });
pg.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) console.log(r.status(), r.url()); });
await pg.goto(`${here}/index.html`, { waitUntil: "networkidle" }); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
await pg.screenshot({ path: `${DIR}sheet.png`, fullPage: true });
// the contrasts, from the computed colors; faded = half over the map's grey
const measure = () => { const cx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const px = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const lin = x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }, lum = c => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
  const cr = (a, b) => ((Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05)).toFixed(2), half = c => c.map(x => (x + 143) / 2);
  const g = e => { const s = getComputedStyle(e); return { bg: px(s.backgroundColor), ink: px(s.color), bd: px(s.borderTopColor), w: e.getBoundingClientRect().width, raw: `${s.backgroundColor} ${s.boxShadow}` }; };
  const b = [...document.querySelectorAll(".ui-control")], on = g(b[0]), off = g(b[1]), tog = g(document.querySelector(".toggle"));
  return { icon: cr(on.ink, on.bg), iconFaded: cr(half(on.ink), half(on.bg)), fill: cr(on.bg, off.bg), fillFaded: cr(half(on.bg), half(off.bg)), edge: cr(on.bd, off.bd), edgeFaded: cr(half(on.bd), half(off.bd)), offIcon: cr(off.ink, off.bg), sameToggle: on.raw === tog.raw, w: [on.w, off.w].join() }; };
for (const t of ["dark", "light"]) for (const [o, n] of COLS) { await pg.goto(`${here}/cell.html?opt=${o}&theme=${t}`); console.log(t, n, JSON.stringify(await pg.evaluate(measure))); }
{ await pg.goto(`${here}/cell.html?look=classic`); console.log("classic dark", JSON.stringify(await pg.evaluate(measure))); }
// where else the class stands: the sidebar's tabs and the chat's buttons, in the looks check's own page
const css = fs.readFileSync(`${DIR}options.css`, "utf8"), parts = [];
for (const t of ["dark", "light"]) for (const [o] of COLS) { await pg.setViewportSize({ width: 1600, height: 900 }); await pg.goto(`${base}/core.html?s=play&look=modern&theme=${t}`); await pg.waitForFunction(() => document.body.dataset.ready === "1");
  await pg.evaluate(({ css, o }) => { const s = document.createElement("style"); s.textContent = `@layer system { ${css} }`; document.head.append(s); if (o) document.documentElement.classList.add(`opt-${o}`); }, { css, o }); await pg.waitForTimeout(250);
  const box = q => pg.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.x - 6, y: r.y - 4, width: r.width + 12, height: r.height + 8 }; }, q);
  const a = await box("#sidebar-tabs"), c = await box(".chat-controls"), n = await box("#scene-navigation"); a.height = Math.min(a.height, 200);
  parts.push([t, o]); for (const b of [a, c, n]) parts.at(-1).push((await pg.screenshot({ clip: b })).toString("base64")); }
await pg.setViewportSize({ width: 1300, height: 900 });
await pg.setContent(`<body style="margin:14px;font:600 15px sans-serif;background:#f3f1ec"><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;align-items:start">${COLS.map(c => `<span>${c[1]}</span>`).join("")}${parts.map(p => `<div>${p.slice(2).map((x, i) => `<img style="zoom:.5;max-width:480px;display:block;margin-bottom:10px" src="data:image/png;base64,${x}">`).join("")}</div>`).join("")}</div>`);
await (await pg.$("body")).screenshot({ path: `${DIR}context.png` });
await browser.close(); server.close();
