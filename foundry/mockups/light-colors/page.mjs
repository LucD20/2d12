// The mockup's page (index.html) and the sheet for compare.jpg. build.mjs calls both.
import { TODAY } from "./variations.mjs";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tok = (v, k) => v.tokens?.[k] ?? TODAY[k];
const SW = [["--ui-sheet-bg", "Page"], ["--ui-panel-2", "Boxes"], ["--ui-ink", "Ink"], ["--ui-rule-gold", "Lines"], ["--ui-btn-primary-bg", "Stamp"]];
const WHERE = { "span.dtype.dt-ho": "the word Holy in the open card", "span.dtamt.dcode": "the word Holy in the open card", "div.ps2-l1": "the line under the name", "span.ps2-dv": "a used row's distance", "a.ps-nm": "a used row's name" };
const where = x => (/ps2-l1/.test(x.el + " " + x.in) ? "the line under the name" : /ps2-dv/.test(x.el + " " + x.in) ? "a used row's distance" : WHERE[x.el] ?? `"${x.text}"`);
const under = c => { const m = new Map(); for (const x of c.under) { const w = where(x); if (!m.has(w)) m.set(w, x.r); }
  return m.size ? `under 4.5: ${[...m].map(([w, r]) => `${w} (${r.toFixed(2)})`).join(", ")}.` : `nothing under 4.5. Lowest: ${c.lowest.r.toFixed(2)}, "${esc(c.lowest.text)}".`; };
const low = c => `${c.lowest.r.toFixed(2)}:1, ${where(c.lowest)}`;

const CSS = `
:root { color-scheme: dark; }
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: #29292b; color: #e9e6e0; font: 15px/1.45 "Source Sans 3", "Segoe UI", system-ui, sans-serif; }
header.top { padding: 20px 20px 6px; max-width: 980px; }
h1 { font: 600 26px/1.2 "Source Serif 4", Georgia, serif; margin: 0 0 6px; }
h2 { font: 600 19px/1.25 "Source Serif 4", Georgia, serif; margin: 0; }
p { margin: 0 0 8px; } .q { color: #b9b5ad; }
ol.why { margin: 4px 0 10px; padding-left: 20px; color: #cfcbc3; } ol.why li { margin: 1px 0; }
.bar { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; padding: 8px 20px; background: #1d1d1f; border-bottom: 1px solid #47464a; }
.grp { display: flex; align-items: center; gap: 4px; } .grp > span { color: #b9b5ad; font-size: 13px; margin-right: 4px; }
.bar button { font: 600 14px/1 "Source Sans 3", "Segoe UI", system-ui, sans-serif; min-width: 34px; height: 32px; padding: 0 10px; color: #e9e6e0; background: #333336; border: 1px solid #5a595e; border-radius: 3px; cursor: pointer; }
.bar button:hover { background: #404044; } .bar button[aria-pressed="true"] { color: #1d1d1f; background: #e9e6e0; border-color: #e9e6e0; }
.bar button:focus-visible, .shot:focus-visible { outline: 2px solid #9ec1ff; outline-offset: 2px; }
main { padding: 16px 20px 30px; }
.grid { display: grid; grid-template-columns: repeat(6, minmax(250px, 1fr)); grid-template-rows: auto auto auto; gap: 0 18px; overflow-x: auto; padding-bottom: 12px; scroll-snap-type: x proximity; }
.var { min-width: 0; scroll-snap-align: start; display: grid; grid-template-rows: subgrid; grid-row: span 3; }
main { scroll-margin-top: 60px; }
.var h2 b { display: inline-block; min-width: 26px; margin-right: 8px; padding: 1px 6px; font: 700 15px/1.3 "Source Sans 3", sans-serif; text-align: center; color: #1d1d1f; background: #e9e6e0; border-radius: 2px; vertical-align: 2px; }
.idea { margin: 4px 0 10px; color: #dedad3; }
.shot { display: block; width: 100%; padding: 0; background: none; border: 0; cursor: zoom-in; }
.shot img { display: block; width: 100%; height: auto; border-radius: 4px; }
body[data-state="ap"] img.zero, body[data-state="zero"] img.ap { display: none; }
.sw { display: flex; flex-wrap: wrap; gap: 6px 10px; margin: 10px 0 8px; padding: 0; list-style: none; font-size: 12.5px; color: #cfcbc3; }
.sw li { display: flex; align-items: center; gap: 5px; } .sw i { width: 14px; height: 14px; border: 1px solid #77767b; border-radius: 2px; } .sw code { font: 12px/1 ui-monospace, Menlo, Consolas, monospace; color: #b9b5ad; }
dl { margin: 0; font-size: 14px; } dt { margin-top: 8px; font-weight: 700; color: #b9b5ad; font-size: 12.5px; } dd { margin: 1px 0 0; }
body[data-view="one"] .grid { display: block; overflow: visible; }
body[data-view="one"] .var { display: none; }
body[data-view="one"] .var.on { display: grid; grid-template-columns: minmax(0, 540px) minmax(240px, 420px); grid-template-rows: auto auto 1fr; gap: 6px 28px; align-items: start; }
body[data-view="one"] .var.on > .head { grid-column: 2; grid-row: 1; } body[data-view="one"] .var.on > .shot { grid-column: 1; grid-row: 1 / span 3; cursor: default; }
body[data-view="one"] .var.on > .info { grid-column: 2; grid-row: 2; }
footer { max-width: 980px; padding: 0 20px 40px; color: #b9b5ad; font-size: 14px; } footer ul { margin: 0 0 8px; padding-left: 20px; } footer h3 { font: 700 13px/1.3 "Source Sans 3", sans-serif; margin: 16px 0 4px; color: #cfcbc3; }
@media (max-width: 760px) {
  header.top, main, footer { padding-left: 12px; padding-right: 12px; } .bar { padding: 8px 12px; } h1 { font-size: 22px; }
  .grid { grid-template-columns: repeat(6, 78vw); gap: 0 12px; }
  main { scroll-margin-top: 100px; }
  body[data-view="one"] .var.on { display: block; } body[data-view="one"] .var.on > .shot { margin: 8px 0; }
}`;

const JS = `
const B = document.body, vars = [...document.querySelectorAll(".var")];
const set = () => { for (const b of document.querySelectorAll("[data-state-btn]")) b.setAttribute("aria-pressed", String(b.dataset.stateBtn === B.dataset.state));
  for (const b of document.querySelectorAll("[data-view-btn]")) b.setAttribute("aria-pressed", String(B.dataset.view === "all" ? b.dataset.viewBtn === "all" : b.dataset.viewBtn === B.dataset.key));
  for (const v of vars) v.classList.toggle("on", v.dataset.key === B.dataset.key); };
const show = k => { if (k === "all") B.dataset.view = "all"; else { B.dataset.view = "one"; B.dataset.key = k; } set(); if (k !== "all") document.querySelector("main").scrollIntoView({ block: "start" }); };
for (const b of document.querySelectorAll("[data-state-btn]")) b.addEventListener("click", () => { B.dataset.state = b.dataset.stateBtn; set(); });
for (const b of document.querySelectorAll("[data-view-btn]")) b.addEventListener("click", () => show(b.dataset.viewBtn));
for (const v of vars) v.querySelector(".shot").addEventListener("click", () => { if (B.dataset.view === "all") show(v.dataset.key); });
document.addEventListener("keydown", e => { if (B.dataset.view !== "one" || !["ArrowLeft", "ArrowRight"].includes(e.key)) return; const i = vars.findIndex(v => v.dataset.key === B.dataset.key); show(vars[(i + (e.key === "ArrowRight" ? 1 : vars.length - 1)) % vars.length].dataset.key); });
set();`;

export function pageHtml({ VARIATIONS, STATES, contrast, img }) {
  const card = v => `<section class="var" data-key="${v.key}">
<div class="head"><h2><b>${v.letter}</b>${esc(v.name)}</h2><p class="idea">${esc(v.idea)}</p></div>
<button type="button" class="shot" aria-label="${esc(v.name)}: view large">${STATES.map(([s, l]) => `<img class="${s}" alt="${esc(v.name)}, ${esc(l)}" src="${img(v.key, s)}">`).join("")}</button>
<div class="info"><ul class="sw">${SW.map(([k, l]) => `<li><i style="background:${tok(v, k)}"></i>${l} <code>${tok(v, k)}</code></li>`).join("")}</ul>
<dl><dt>Changes from today</dt><dd>${esc(v.changes)}</dd>${v.cost ? `<dt>Cost</dt><dd>${esc(v.cost)}</dd>` : ""}<dt>Lowest contrast</dt><dd>${esc(low(contrast[v.key]))}</dd></dl></div>
</section>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Light sheet colors (mockup)</title>
<meta name="claude:search" content="Mockup of a tabletop RPG character sheet in light mode: today's sheet beside five color variations, each in two states.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:wght@600&display=swap">
<style>${CSS}</style>
</head>
<body data-state="ap" data-view="all" data-key="a">
<header class="top">
<h1>Light sheet colors</h1>
<p>The PC sheet in light mode, drawn from the system's own template and CSS (v0.0.914), six times. The first is today's. Layout and content are the same in all six. Mockup: nothing is applied.</p>
<p class="q">What is wrong today:</p>
<ol class="why">
<li>The page under the tabs is a darker tan than the top, and its boxes are almost that tan.</li>
<li>The Frequency washes start from a cream brighter than the page, so they come out pastel.</li>
<li>Titles, lines, borders, symbols and stamps are all bronze on tan.</li>
<li>At 0 AP the blue diamonds empty and every cost is both dashed and struck.</li>
<li>The scrollbar is Foundry's dark red.</li>
</ol>
<p><b>Fable's pick: B.</b> It fixes the five and keeps the washes chosen on 2026-12-22, and it changes no surface but the sheet. If the tan itself is what looks tired, look at D.</p>
</header>
<div class="bar">
<div class="grp"><span>State</span>${STATES.map(([s, l]) => `<button type="button" data-state-btn="${s}">${esc(l)}</button>`).join("")}</div>
<div class="grp"><span>View</span><button type="button" data-view-btn="all">All</button>${VARIATIONS.map(v => `<button type="button" data-view-btn="${v.key}" aria-label="${esc(v.name)}">${v.letter}</button>`).join("")}</div>
</div>
<main><div class="grid">
${VARIATIONS.map(card).join("\n")}
</div></main>
<footer>
<h3>Contrast</h3>
<p>Computed on the drawn sheet, both states: each text's color, with its opacity, against the ground behind it. The target is 4.5:1.</p>
<ul>${VARIATIONS.map(v => `<li><b>${v.letter}:</b> ${under(contrast[v.key])}</li>`).join("")}</ul>
<p>The word Holy takes its color from the damage types' table, which no variation changes.</p>
<h3>Meaning colors</h3>
<p>Vigor, Resolve, AP, Reactions, the Frequencies and the Tiers keep today's colors in every variation, except At will in E.</p>
<h3>What this page cannot show</h3>
<p>The tabs' symbols are stand-ins for Font Awesome's. The window's frame and Foundry's scrollbar red are approximations. Only the Actions tab is drawn. C, D and E change colors that the HUD, the chat cards and the windows also read; those are not drawn here.</p>
</footer>
<script>${JS}</script>
</body>
</html>
`;
}

export function compareHtml({ VARIATIONS, STATES, img }) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body { margin: 20px; background: #29292b; color: #e9e6e0; font: 600 22px/1.2 "Source Sans 3", "DejaVu Sans", sans-serif; }
.r { display: flex; gap: 20px; align-items: flex-start; margin-bottom: 26px; } .c { width: 540px; } .c p { margin: 0 0 8px; } img { display: block; width: 540px; border-radius: 4px; }</style></head><body>
${STATES.map(([s, l]) => `<div class="r">${VARIATIONS.map(v => `<div class="c"><p>${v.letter}. ${esc(v.name)} <span style="font-weight:400;color:#b9b5ad">· ${esc(l)}</span></p><img src="${img(v.key, s)}"></div>`).join("")}</div>`).join("")}
</body></html>`;
}
