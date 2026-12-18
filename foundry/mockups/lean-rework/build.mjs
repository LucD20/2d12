// The Lean rework mockups (Lucas, checklist v0.0.835: "clicking to lean stopped working. Lets rework it so it looks more intuitive and easy to click").
// node build.mjs   (in foundry/mockups/lean-rework/): writes index.html, a static page. Nothing under foundry/twod12 is read or changed.
// The scenes are SVG drawn here. Sizes follow lean.mjs (the dot 0.11 of a square, its hit circle 0.2, the peek 0.1 past the corner, the inside
// nudge 0.4) and loe.mjs (the dashed green and red lines with a dark casing). The bars copy .twod12-linebar (styles/overlays.css) with tokens.css's values.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));

const S = 64, W = 5 * S, H = 4 * S;
const HOME = { x: S, y: 2 * S }, C0 = { x: HOME.x + S / 2, y: HOME.y + S / 2 };
const CORNER = { tl: { x: S, y: 2 * S }, tr: { x: 2 * S, y: 2 * S }, br: { x: 2 * S, y: 3 * S }, bl: { x: S, y: 3 * S } };
const SIGN = { tl: [-1, -1], tr: [1, -1], br: [1, 1], bl: [-1, 1] };
// where the token's center goes: 0.1 of a square past the corner; top-right is against the wall, so the 0.4 nudge inside the square (lean.mjs pickPeek)
const PEEK = Object.fromEntries(Object.keys(CORNER).map(k => [k, k === "tr"
  ? { x: C0.x + 0.4 * S, y: C0.y - 0.4 * S }
  : { x: CORNER[k].x + SIGN[k][0] * 0.1 * S, y: CORNER[k].y + SIGN[k][1] * 0.1 * S }]));
const GOB = { x: 3 * S, y: 2 * S }, ORC = { x: 0, y: 0 };
const GREEN = "#34d399", RED = "#f0473a", CASE = "#111315", GOLD = "#e3b95a", PURPLE = "#b05aa0", PINK = "#f3c9ee";

const token = (cx, cy, letter, fill, ring, o = {}) => `<g${o.ghost ? ' opacity=".45"' : ""}><circle cx="${cx}" cy="${cy}" r="27" fill="${fill}" stroke="${ring}" stroke-width="3"${o.ghost ? ' stroke-dasharray="5 4"' : ""}/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#f4ecdc">${letter}</text></g>`;
const pc = (p, o) => token(p.x, p.y, "A", "#35506e", "#9ebee8", o);
const plate = (x, y, text, o = {}) => { const w = text.length * 5.6 + 12; return `<g><rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="17" rx="2" fill="#141210" fill-opacity=".92" stroke="${o.col ?? "#56432c"}"/><text x="${x}" y="${y + 3.5}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${o.ink ?? "#efe6d5"}">${text}</text></g>`; };
const dash = (a, b, col) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${CASE}" stroke-width="4.5" stroke-dasharray="9 6" opacity=".8"/><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${col}" stroke-width="2.2" stroke-dasharray="9 6"/><circle cx="${b.x}" cy="${b.y}" r="3.5" fill="${col}" stroke="${CASE}" stroke-width="1.5"/>`;
const gobCorners = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => ({ x: GOB.x + i * S, y: GOB.y + j * S }));
const lines = (from, col) => gobCorners.map(c => dash(from, c, col)).join("");
const cursor = (x, y, grab) => grab
  ? `<g transform="translate(${x},${y})"><circle r="8" fill="#fff" fill-opacity=".9" stroke="#111" stroke-width="1.5"/><circle r="2.5" fill="#111"/></g>`
  : `<path transform="translate(${x},${y})" d="M0 0 L0 17 L4.5 13 L7.5 20 L10.5 18.7 L7.6 12 L13 12 Z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/>`;
const homeBox = (o = "") => `<rect x="${HOME.x + 1.5}" y="${HOME.y + 1.5}" width="${S - 3}" height="${S - 3}" fill="none" stroke="#efe6d5" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="4 4" ${o}/>`;
// A's handle: an L at the corner, its arms along the square's edges
const bracket = (k, o = {}) => { const c = CORNER[k], [sx, sy] = SIGN[k], a = o.len ?? 20; return `<path d="M${c.x - sx * a} ${c.y} L${c.x} ${c.y} L${c.x} ${c.y - sy * a}" fill="none" stroke="${CASE}" stroke-width="${(o.w ?? 5) + 3}" stroke-linecap="round" stroke-linejoin="round" opacity="${o.op ?? 1}"/><path d="M${c.x - sx * a} ${c.y} L${c.x} ${c.y} L${c.x} ${c.y - sy * a}" fill="none" stroke="${o.col ?? GOLD}" stroke-width="${o.w ?? 5}" stroke-linecap="round" stroke-linejoin="round" opacity="${o.op ?? 1}"/>`; };
const hitBox = (k, half = 18) => `<rect x="${CORNER[k].x - half}" y="${CORNER[k].y - half}" width="${2 * half}" height="${2 * half}" fill="${GOLD}" fill-opacity=".16" stroke="${GOLD}" stroke-dasharray="3 3" stroke-width="1"/>`;
const back = (hot) => `<g><circle cx="${C0.x}" cy="${C0.y}" r="13" fill="#141210" fill-opacity="${hot ? .95 : .8}" stroke="${hot ? GOLD : "#efe6d5"}" stroke-width="${hot ? 2.5 : 1.5}"/><path d="M${C0.x + 5} ${C0.y + 4} h-7 a4.5 4.5 0 0 1 0 -9 h5 m-3 -3.5 l3.5 3.5 l-3.5 3.5" fill="none" stroke="${hot ? GOLD : "#efe6d5"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="rotate(180 ${C0.x} ${C0.y})"/></g>`;

/** One map scene. o: { at (the token's center), under (drawn under the token), over (drawn above it), gob (the plate over the Goblin) } */
function scene(o) {
  const grid = [];
  for (let i = 1; i < 5; i++) grid.push(`<line x1="${i * S}" y1="0" x2="${i * S}" y2="${H}"/>`);
  for (let j = 1; j < 4; j++) grid.push(`<line x1="0" y1="${j * S}" x2="${W}" y2="${j * S}"/>`);
  return `<svg class="map" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${o.alt}" font-family="Source Sans 3, sans-serif">
<rect width="${W}" height="${H}" fill="#3b3a36"/><rect x="${2 * S}" width="${3 * S}" height="${H}" fill="#44423c"/>
<g stroke="#000" stroke-opacity=".28" stroke-width="1">${grid.join("")}</g>
<line x1="${2 * S}" y1="0" x2="${2 * S}" y2="${3 * S}" stroke="#15130f" stroke-width="9" stroke-linecap="butt"/><line x1="${2 * S}" y1="0" x2="${2 * S}" y2="${3 * S}" stroke="#8d8676" stroke-width="3"/>
${token(ORC.x + 32, ORC.y + 32, "O", "#6e3531", "#e0968f")}${token(GOB.x + 32, GOB.y + 32, "G", "#6e3531", "#e0968f")}
${o.under ?? ""}${pc(o.at ?? C0)}${o.over ?? ""}
${o.gob ? plate(GOB.x + 32, GOB.y - 2 + (o.gobLow ? S + 12 : 0), o.gob, o.gobOk ? { col: GREEN, ink: "#b9f1dc" } : {}) : ""}
</svg>`;
}

/* ---- the bars (.twod12-linebar) ---- */
const eye = `<span class="lb-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg></span>`;
const bar = (head, text, btns) => `<div class="linebar">${eye}<span class="lb-text"><b class="lb-head">${head}</b>${text ? ` <span class="lb-note">${text}</span>` : ""}</span><span class="lb-side">${btns}</span></div>`;
const btn = (label, cls = "") => `<button type="button" class="${cls}" tabindex="-1">${label}</button>`;
const KEYS = { tl: "7", tr: "9", bl: "1", br: "3" };
const NAME = { tl: "Top-left", tr: "Top-right", bl: "Bottom-left", br: "Bottom-right" };
const GAIN = { tl: "No change", tr: "No change", bl: "No change", br: "Goblin: Total &rarr; none" };
const cornerBtn = (k, state) => `<button type="button" class="cb${state === k ? " on" : ""}${state === "hover-" + k ? " hov" : ""}" tabindex="-1"><span class="nm"><kbd>${KEYS[k]}</kbd> ${NAME[k]}</span><span class="gn${k === "br" ? " ok" : ""}">${GAIN[k]}</span></button>`;
const barB = (state) => `<div class="linebar col">${`<div class="lb-row">${eye}<span class="lb-text"><b class="lb-head">Lean</b> <span class="lb-note">Pick a corner of Aveline's square.</span></span></div>`}<div class="lb-grid">${["tl", "tr", "bl", "br"].map(k => cornerBtn(k, state)).join("")}</div><div class="lb-row end">${btn("Stop Leaning", state === "stop" ? "hov" : "")}</div></div>`;

const fig = (cap, svg, under = "", note = "") => `<figure class="state"><figcaption>${cap}</figcaption>${svg}${under}${note ? `<p class="fn">${note}</p>` : ""}</figure>`;

/* ================================================================ Today */
const dots = (picked, hit) => Object.keys(CORNER).map(k => `${hit ? `<circle cx="${CORNER[k].x}" cy="${CORNER[k].y}" r="${0.2 * S}" fill="${PURPLE}" fill-opacity=".18" stroke="${PINK}" stroke-dasharray="3 3"/>` : ""}<circle cx="${CORNER[k].x}" cy="${CORNER[k].y}" r="${0.11 * S}" fill="${picked === k ? PINK : PURPLE}" fill-opacity="${picked === k ? .95 : .75}" stroke="#fff" stroke-width="2"/>`).join("");
const today = [
  fig("1. Lean used", scene({ alt: "Four small dots on the corners of the token's square", over: dots() }), `<div class="toast">Leaning: click a corner of your square on the map to lean toward it.</div>`, "A Foundry notice, gone after a few seconds. The dots show only while the token is selected."),
  fig("2. What can be clicked", scene({ alt: "The dots with their hit circles drawn", over: dots(null, true) }), "", "The dashed circle is the hit area: its radius is 0.2 of a square, so each corner offers 13% of one square. Nothing changes on hover."),
  fig("3. Bottom-right clicked", scene({ alt: "The token moved past its bottom-right corner", at: PEEK.br, over: dots("br") }), "", "The token goes just past the corner and covers the dot. The lines and the cover show only with the Line of Effect tool on and the Goblin targeted. Back to the center: click the same dot again (nothing says so)."),
];

/* ================================================================ A: corner brackets on the square */
const brA = (hot, picked) => Object.keys(CORNER).map(k => bracket(k, k === hot || k === picked ? { w: 7, len: 24, col: "#ffd98a" } : picked ? { op: .55 } : k === "tr" ? { op: .55 } : {})).join("");
const A = [
  fig("1. Lean used", scene({ alt: "Gold brackets on the four corners of the token's square", over: brA(), gob: "Total cover" }), bar("Lean", "Click a corner of Aveline's square.", btn("Stop Leaning")), "The bar replaces the notice and stays while she is Leaning. Top-right is dimmer: the wall stops her from leaning past it."),
  fig("2. Hover a corner", scene({ alt: "The bottom-right bracket lit, a ghost of the token past the corner, four green lines to the Goblin", under: hitBox("br"), over: brA("br") + pc(PEEK.br, { ghost: true }) + lines(PEEK.br, GREEN) + cursor(CORNER.br.x - 8, CORNER.br.y - 9), gob: "Total &rarr; No cover", gobOk: true }), bar("Lean", "Bottom-right: Line of Effect to the Goblin.", btn("Stop Leaning")), "The shaded box is the hit area (not drawn in play): 0.56 of a square wide, 2.5 times today's. The ghost and the lines are the preview."),
  fig("3. Clicked: Leaning", scene({ alt: "The token past its bottom-right corner, its square outlined, a return mark at the square's center", at: PEEK.br, under: homeBox(), over: brA(null, "br") + back(false) + lines(PEEK.br, GREEN), gob: "No cover", gobOk: true }), bar("Leaning", "Bottom-right corner. Your cover is 1 level lower.", btn("Stop Leaning")), "The other three corners stay clickable (one click to change)."),
  fig("4. Back, or stop", scene({ alt: "The return mark lit, a ghost of the token at the center of its square", at: PEEK.br, under: homeBox(), over: brA(null, "br") + pc(C0, { ghost: true }) + back(true) + cursor(C0.x + 2, C0.y + 2), gob: "No cover &rarr; Total", gobLow: false }), bar("Leaning", "Back to the center of your square.", btn("Stop Leaning")), "The mark at the center returns her and she is still Leaning. Stop Leaning (or Escape) ends the condition."),
];

/* ================================================================ B: the bar picks, the map previews */
const tag = (k) => { const c = CORNER[k], [sx, sy] = SIGN[k]; return `<g><circle cx="${c.x + sx * 9}" cy="${c.y + sy * 9}" r="8.5" fill="#141210" stroke="${GOLD}" stroke-width="1.5"/><text x="${c.x + sx * 9}" y="${c.y + sy * 9 + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${GOLD}">${KEYS[k]}</text></g>`; };
const tags = Object.keys(CORNER).map(tag).join("");
const B = [
  fig("1. Lean used", scene({ alt: "Small numbered tags on the four corners", over: tags, gob: "Total cover" }), barB(""), "Each button says what the corner gives before anything is hovered. The tags on the map only name the corners."),
  fig("2. Hover a button", scene({ alt: "A ghost of the token past the bottom-right corner and four green lines", over: tags + pc(PEEK.br, { ghost: true }) + lines(PEEK.br, GREEN), gob: "Total &rarr; No cover", gobOk: true }), barB("hover-br"), "The mouse is on the bar, the preview is on the map."),
  fig("3. Clicked: Leaning", scene({ alt: "The token past its bottom-right corner", at: PEEK.br, under: homeBox(), over: lines(PEEK.br, GREEN), gob: "No cover", gobOk: true }), bar("Leaning", "Bottom-right corner.", btn("Change") + btn("Stop Leaning")), "The bar folds to one line. Change opens the four buttons again."),
  fig("4. Stop", scene({ alt: "The token back at the center of its square", gob: "Total cover" }), `<div class="gone">No bar: Leaning ended.</div>`, "Stop Leaning returns her and ends the condition. To lean from the center again she picks Change, then no corner: one more button, or left out."),
];

/* ================================================================ C: pull the token */
const snaps = (hot) => Object.keys(PEEK).map(k => `<circle cx="${PEEK[k].x}" cy="${PEEK[k].y}" r="${k === hot ? 11 : 8}" fill="${k === hot ? GOLD : "#141210"}" fill-opacity="${k === hot ? .35 : .5}" stroke="${GOLD}" stroke-width="${k === hot ? 2.5 : 1.5}" opacity="${k === "tr" ? .55 : 1}"/>`).join("");
const leash = `<circle cx="${C0.x}" cy="${C0.y}" r="${0.85 * S}" fill="none" stroke="#efe6d5" stroke-opacity=".5" stroke-dasharray="2 5" stroke-width="1.5"/>`;
const mid = { x: C0.x + 22, y: C0.y + 22 }, far = { x: C0.x + 10, y: C0.y + 64 };
const C = [
  fig("1. Press the token", scene({ alt: "A dotted circle around the token and four rings where it can lean", under: leash, over: snaps() + cursor(C0.x, C0.y, true), gob: "Total cover" }), bar("Lean", "Pull Aveline toward a corner.", btn("Stop Leaning")), "The rings and the circle appear on the press. No ring is clicked."),
  fig("2. Pull", scene({ alt: "The token dragged halfway toward the bottom-right ring, green lines from the ring to the Goblin", at: mid, under: leash + homeBox(), over: snaps("br") + lines(PEEK.br, GREEN) + cursor(mid.x, mid.y, true), gob: "Total &rarr; No cover", gobOk: true }), bar("Lean", "Bottom-right: Line of Effect to the Goblin.", btn("Stop Leaning")), "The nearest ring lights up from any direction: the pull needs no aim. The lines are drawn from that ring."),
  fig("3. Release: Leaning", scene({ alt: "The token past its bottom-right corner", at: PEEK.br, under: homeBox(), over: lines(PEEK.br, GREEN), gob: "No cover", gobOk: true }), bar("Leaning", "Bottom-right corner. Your cover is 1 level lower.", btn("Stop Leaning")), "Nothing is left on the map but her square's outline."),
  fig("4. Back, or a real move", scene({ alt: "The token dragged outside the dotted circle, a move line to the square below", at: far, under: leash + homeBox() + `<line x1="${C0.x}" y1="${C0.y}" x2="${C0.x}" y2="${C0.y + S}" stroke="#9ebee8" stroke-width="3"/><rect x="${HOME.x + 3}" y="${HOME.y + S + 3}" width="${S - 6}" height="${S - 6}" fill="#9ebee8" fill-opacity=".25" stroke="#9ebee8"/>`, over: cursor(far.x, far.y, true), gob: "Total cover" }), bar("Leaning", "Past the circle this is a move: Leaning ends.", btn("Stop Leaning")), "Released inside her square, near its center: back to the center. Pulled past the circle: the usual move, with its ruler."),
];

const row = figs => `<div class="row">${figs.join("")}</div>`;
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lean on the map · rework · mockup</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:wght@600&display=swap" rel="stylesheet">
<style>
@font-face { font-family: "Source Sans 3"; font-weight: 200 900; font-style: normal; src: url("../../../book/rules-assets/source-sans-3.woff2") format("woff2"); }
@font-face { font-family: "Source Serif 4"; font-weight: 200 900; font-style: normal; src: url("../../../book/rules-assets/source-serif-4.woff2") format("woff2"); }
/* the colors: styles/tokens.css (.theme-dark, .theme-light) */
:root { --ui-bg: #16110e; --ui-panel: #1f1813; --ui-panel-2: #282019; --ui-border: #56432c; --ui-hairline: rgba(168,133,64,.28); --ui-rule-gold: #a88540; --ui-ink: #efe6d5; --ui-mute: #b8a589; --ui-faint: #98866c; --ui-gold: #d1ad62; --ui-ok-ink: #8fd1a8;
  --ui-btn-primary-bg: #7d5b1f; --ui-btn-primary-ink: #f5ecd8; --ui-btn-secondary-bg: #32271e; --ui-btn-secondary-hover: #3f3126; --ui-btn-secondary-border: #665036; }
.light { --ui-bg: #e8ddc6; --ui-panel: #f4ebd8; --ui-panel-2: #e7d9ba; --ui-border: #9c814c; --ui-hairline: rgba(125,91,31,.28); --ui-rule-gold: #78571e; --ui-ink: #24190f; --ui-mute: #594631; --ui-faint: #715c44; --ui-gold: #735016; --ui-ok-ink: #1e5e44;
  --ui-btn-primary-bg: #7d5b1f; --ui-btn-primary-ink: #f7f0e0; --ui-btn-secondary-bg: #e7d9ba; --ui-btn-secondary-hover: #dacaa1; --ui-btn-secondary-border: #8c703c; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--ui-bg); color: var(--ui-ink); font: 400 15px/1.45 "Source Sans 3", system-ui, sans-serif; }
main { max-width: 1400px; margin: 0 auto; padding: 28px 18px 60px; }
h1 { font: 600 28px/1.2 "Source Serif 4", serif; margin: 0 0 6px; }
h2 { font: 700 19px/1.3 "Source Sans 3", sans-serif; margin: 40px 0 4px; padding-top: 10px; border-top: 1px solid var(--ui-border); }
p { margin: 0 0 8px; max-width: 86ch; } .mute { color: var(--ui-mute); }
table { border-collapse: collapse; margin: 14px 0 0; font-size: 14px; }
th, td { text-align: left; vertical-align: top; padding: 5px 14px 5px 0; border-bottom: 1px solid var(--ui-hairline); max-width: 34ch; }
th { color: var(--ui-mute); font-weight: 600; }
td:first-child { font-weight: 700; white-space: nowrap; }
.rec { border-left: 2px solid var(--ui-gold); padding: 2px 0 2px 12px; margin: 14px 0 0; } .rec p:last-child { margin: 0; }
.row { display: flex; flex-wrap: wrap; gap: 16px 20px; margin-top: 12px; }
.state { margin: 0; width: ${W}px; display: flex; flex-direction: column; }
.state figcaption { font-size: 13.5px; font-weight: 700; margin-bottom: 4px; }
.state .fn { font-size: 13px; line-height: 1.35; color: var(--ui-mute); margin: 6px 0 0; }
svg.map { display: block; border: 1px solid var(--ui-border); }
/* the bar: .twod12-linebar (styles/overlays.css), at the figure's width */
.linebar { margin-top: 6px; display: flex; align-items: center; gap: 8px; padding: 6px 10px; background: var(--ui-panel); color: var(--ui-ink); border: 1px solid var(--ui-border); border-top: 2px solid var(--ui-rule-gold); border-radius: 3px; font-size: 13px; }
.linebar.col { flex-direction: column; align-items: stretch; gap: 5px; }
.linebar .lb-row { display: flex; align-items: center; gap: 8px; } .linebar .lb-row.end { justify-content: flex-end; }
.linebar .lb-ic { color: var(--ui-gold); display: inline-flex; flex: none; }
.linebar .lb-text { flex: 1; min-width: 0; line-height: 1.25; }
.linebar .lb-head { font-size: 12px; font-weight: 700; }
.linebar .lb-note { font-size: 11px; color: var(--ui-mute); }
.linebar .lb-side { display: inline-flex; gap: 6px; flex: none; }
.linebar button { height: 25px; padding: 0 9px; margin: 0; font: 600 12px/23px "Source Sans 3", sans-serif; background: var(--ui-btn-secondary-bg); color: var(--ui-ink); border: 1px solid var(--ui-btn-secondary-border); border-radius: 2px; white-space: nowrap; }
.linebar button.hov { background: var(--ui-btn-secondary-hover); border-color: var(--ui-rule-gold); }
.linebar button.on { background: var(--ui-btn-primary-bg); color: var(--ui-btn-primary-ink); border-color: transparent; }
.linebar .lb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.linebar button.cb { height: 38px; padding: 2px 8px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; line-height: 1.2; text-align: left; }
.linebar button.cb .gn { font-size: 10.5px; font-weight: 400; color: var(--ui-faint); } .linebar button.cb .gn.ok { color: var(--ui-ok-ink); font-weight: 600; }
.linebar kbd { font: 600 10.5px/1 "Source Sans 3", sans-serif; padding: 1px 4px; border: 1px solid var(--ui-border); border-radius: 2px; background: var(--ui-bg); color: var(--ui-gold); }
.toast { margin-top: 6px; padding: 6px 10px; font-size: 12.5px; background: #20466b; color: #e8f1fb; border: 1px solid #4f86bd; border-radius: 3px; }
.gone { margin-top: 6px; padding: 6px 10px; font-size: 12.5px; color: var(--ui-faint); border: 1px dashed var(--ui-border); border-radius: 3px; }
.lightrow { background: var(--ui-bg); color: var(--ui-ink); padding: 12px; border: 1px solid var(--ui-border); display: flex; flex-wrap: wrap; gap: 16px 20px; align-items: flex-start; margin-top: 12px; }
.lightrow > div { width: ${W}px; }
</style>
</head>
<body>
<main>
<h1>Lean on the map</h1>
<p class="mute">Lucas, checklist v0.0.835: "clicking to lean stopped working. Lets rework it so it looks more intuitive and easy to click." Static mockup, nothing built. The broken click is fixed apart from this page.</p>
<p>One scene in every figure: Aveline (A) is Leaning behind a wall that ends at the bottom-right corner of her square. The Goblin (G) is on the other side: Total cover from her center, no cover from her bottom-right corner. The Orc (O) is in the open from every corner, so nothing is drawn for it.</p>

<table>
<tr><th></th><th>Clicks to lean</th><th>Back to center / stop</th><th>What it shows of Line of Effect</th><th>Hit area per corner</th></tr>
<tr><td>Today</td><td>1, on a dot</td><td>The same dot again. No button to stop.</td><td>Nothing, unless the Line of Effect tool is on and the creature targeted</td><td>13% of a square</td></tr>
<tr><td>A. Brackets</td><td>1, on a corner</td><td>A mark at the square's center / Stop Leaning on the bar, Escape</td><td>On hover: a ghost, the lines, the cover before and after</td><td>31% of a square</td></tr>
<tr><td>B. Bar</td><td>1, on a bar button, or a key</td><td>Change, then another corner / Stop Leaning</td><td>On every button before any hover, and the same preview on the map</td><td>A button 150 by 38 px</td></tr>
<tr><td>C. Pull</td><td>1 press, pull, release</td><td>Pull back to the center / Stop Leaning</td><td>While pulling: the lines from the nearest corner</td><td>The whole token</td></tr>
</table>

<div class="rec"><p><b>Recommended: A,</b> with B's keys (7 9 1 3 on the numpad) if keys are wanted. The click stays where the eye is, the target is 2.5 times larger, and a hover answers "what do I gain from this corner" before the click. C reads well but shares the drag with a move.</p></div>

<h2>Today (v0.0.835)</h2>
<p class="mute"><code>lean.mjs drawCorners</code>: four dots, drawn above the tokens, only for the token's owner and only while it is selected.</p>
${row(today)}

<h2>A. Brackets on the square</h2>
<p class="mute">The four corners of her square carry a bracket. The click area is a box around each corner; the token's middle stays free to select and drag her.</p>
${row(A)}

<h2>B. The bar picks, the map previews</h2>
<p class="mute">The house way for a choice on the map (<code>pickbar.mjs</code>): four buttons laid out as the corners are, each with what it gives. Keys 7, 9, 1, 3 pick without the mouse.</p>
${row(B)}

<h2>C. Pull the token</h2>
<p class="mute">While she is Leaning, a short drag is a lean: the token follows the mouse inside a circle and snaps to the nearest corner on release. Past the circle, the drag is a move as today.</p>
${row(C)}

<h2>Light theme</h2>
<p class="mute">Only the bar follows the theme; what is drawn on the map keeps its colors, as the Line of Effect lines do.</p>
<div class="lightrow light"><div>${bar("Lean", "Click a corner of Aveline's square.", btn("Stop Leaning"))}</div><div>${bar("Leaning", "Bottom-right corner. Your cover is 1 level lower.", btn("Stop Leaning"))}</div><div>${barB("hover-br")}</div></div>
</main>
</body>
</html>
`;
writeFileSync(join(HERE, "index.html"), html);
console.log("index.html", html.length, "chars");
