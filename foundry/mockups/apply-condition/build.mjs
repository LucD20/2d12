// Mockup: applying a condition from the Token HUD's palette (Lucas, 2026-12-25, with a screenshot of "Hindered: Sylwen": "Mockup a new 'apply
// effect' window. While it is good, i belive it can be better, faster and more intuitive"). A MOCKUP: nothing in foundry/twod12 changes.
//   node foundry/mockups/apply-condition/build.mjs   ->  index.html (one file: the stylesheets, the fonts and the pictures are inside it)
// Live: "Today" is conditions.mjs askApply() on the real Condition items (packs/_source/conditions), drawn by pickwindow.mjs pickWindowHtml; what
// each condition lets you choose is conditions.mjs condChoices; the palette's groups are statuspal.mjs STATUS_GROUPS; Staggered's types are
// fxrules.mjs chosenOptions; today's origin question is pickbar.mjs pickBarHtml; the stylesheets are the system's.
// The mockup's own: the picker (page.js: pick, winHtml, setRow), its CSS (apply-condition.css), the map's and the Token HUD's stand-ins, the page.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href, SYSP = fileURLToPath(SYS);
const deepClone = o => JSON.parse(JSON.stringify(o ?? null));
globalThis.foundry = { applications: { api: { ApplicationV2: class { render() {} }, DialogV2: {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } }, sheets: {}, handlebars: {} }, utils: { deepClone, escapeHTML: s => String(s), setProperty() {}, getProperty: (o, k) => k.split(".").reduce((a, b) => a?.[b], o), debounce: f => f, mergeObject: (a, b) => ({ ...a, ...b }), randomID: () => "id" }, abstract: {}, data: { fields: {} }, documents: {}, canvas: {} };
globalThis.CONFIG = { TextEditor: { enrichers: [] }, statusEffects: [], time: {}, Canvas: {} };
globalThis.game = { settings: { get: () => false, register() {} }, user: { isGM: true, id: "gm", targets: new Set(), getFlag: () => undefined }, users: [], combat: null, combats: [], items: [], actors: [], messages: { contents: [] }, packs: new Map(), i18n: { localize: k => k }, time: { worldTime: 0 }, socket: { emit() {} } };
globalThis.Hooks = { on() {}, once() {}, call() {}, callAll() {} };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.canvas = { tokens: { placeables: [], controlled: [] }, scene: null };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "Token", "TokenDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;
const PW = await import(SYS + "module/pickwindow.mjs"), PB = await import(SYS + "module/pickbar.mjs"), CN = await import(SYS + "module/conditions.mjs");
const CR = await import(SYS + "module/condrules.mjs"), SP = await import(SYS + "module/statuspal.mjs"), FR = await import(SYS + "module/fxrules.mjs");
const { TWOD12 } = await import(SYS + "module/config.mjs");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* Font Awesome is not in the repository: the older mockups' drawings stand in (npc-hud-icons.mjs). */
const EXTRA = { crosshairs: ["0 0 24 24", "M12 2v4M12 18v4M2 12h4M18 12h4M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 2.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"] };
const missingIc = new Set();
const FA = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => { const d = ICONS[n] ?? EXTRA[n]; if (!d) { missingIc.add(n); return m; }
  return `<i class="${rest.trim()} mk-fa"${attrs}><svg class="ic" viewBox="${d[0]}" aria-hidden="true"><path d="${d[1]}"/></svg></i>`; });

/* ------------------------------------------------------------------ the conditions: the real items, what each lets you choose (live) */
const SRC = `${SYSP}packs/_source/conditions/`;
const ITEMS = Object.fromEntries(fs.readdirSync(SRC).filter(f => f.endsWith(".json")).map(f => { const j = JSON.parse(fs.readFileSync(SRC + f, "utf8")); return [j.system.slug ?? f.split(".")[0], j]; }));
const title = id => id.replace(/(^|-)([a-z])/g, (m, a, b) => (a ? "-" : "") + b.toUpperCase());
const plain = h => String(h ?? "").replace(/<[^>]+>/g, "").trim();
const CONDS = {};
for (const id of SP.STATUS_GROUPS.flatMap(g => g.ids)) {
  const it = ITEMS[id];
  if (!it || id === "exhausted") { CONDS[id] = { name: it?.name ?? title(id), bare: true }; continue; }   // a PC's Exhausted is the Sleep counter (effects.mjs)
  const ch = CN.condChoices(it.system);
  CONDS[id] = { name: it.name, valued: ch.valued, optional: ch.optional, chosen: ch.chosen, own: ch.own || "until removed", origin: !!CR.needsOrigin(it.system), bleed: !!CR.hasBleed(it.system),
    prep: id === "daunted" ? "of" : "by", hover: it.system.hoverText || (plain(it.system.description).match(/^[^.]+\./)?.[0] ?? "") };
}
const TYPES = FR.chosenOptions(), TYPES_FIRST = ["reactions", "round", "encounter", "spell"];
const SUBS = Object.fromEntries(Object.entries(TWOD12.subtypes).filter(([k]) => k));

/* ------------------------------------------------------------------ the creatures (the system's own art) */
const ART = { sylwen: "pcs/sylwen.webp", durgan: "pcs/durgan.png", tobin: "pcs/tobin.png", goblin: "npcs/goblin-sneak.png", orc: "npcs/orc-warrior.png" };
const OTHERS = [{ k: "durgan", name: "Durgan", img: "durgan" }, { k: "tobin", name: "Tobin", img: "tobin" }, { k: "goblin", name: "Goblin Sneak", img: "goblin" }, { k: "orc", name: "Orc Warrior", img: "orc" }];
const img = (k, cls = "") => `<img${cls ? ` class="${cls}"` : ""} src="data:," data-img="${k}" alt="">`;

/* ------------------------------------------------------------------ a Foundry window's frame (Foundry's own, a stand-in) */
const win = (ttl, cls, inner, w) => `<div class="application twod12 ${cls} themed theme-dark" style="width:${w}px"><header class="window-header"><h1 class="window-title">${esc(ttl)}</h1><span class="header-control mk-x" aria-hidden="true">&times;</span></header><section class="window-content">${inner}</section></div>`;
const again = '<p class="demo-res" aria-live="polite"><span></span> <button type="button" data-again>Reset</button></p>';

/* ------------------------------------------------------------------ TODAY: the live windows, one a condition */
let cap = null; globalThis.__twod12Pick = o => { cap = o; return null; };
const TODAY = {};
for (const [id, c] of Object.entries(CONDS)) {
  if (c.bare) continue;
  cap = null; await CN.askApply(ITEMS[id], { name: "Sylwen" });
  if (!cap) throw new Error(`askApply opened no window for ${id}`);
  TODAY[id] = win(cap.title, `classwin pickwin${cap.compact ? " pw-compact" : ""}`, FA(`<div class="cw">${PW.pickWindowHtml(cap.model())}</div>`), cap.width ?? 420);
}
// today's second step for Daunted, Provoked and Grabbed: the pick bar (conditions.mjs askOrigin's own words)
const PICKBAR = `<div class="twod12-linebar twod12-pickbar mk-static">${FA(PB.pickBarHtml({ icon: "fa-crosshairs", text: "<b>__WHAT__</b> on Sylwen: caused by whom?", options: OTHERS.map((o, n) => ({ id: o.k, label: o.name, img: `IMG:${o.img}`, num: n + 1 })) }))}</div>`.replace(/src="IMG:([a-z]+)"/g, 'src="data:," data-img="$1"');

/* ------------------------------------------------------------------ the Token HUD and its palette (markup copied from statuspal.mjs groupPalette, which needs a DOM) */
const palRow = id => `<div class="twod12-sitem" data-status-row="${id}"><img class="effect-control" data-status-id="${id}" src="data:," data-img="c-${id}" alt=""><span class="twod12-sname">${esc(CONDS[id].name)}</span></div>`;
const palette = keys => `<div class="palette status-effects active twod12-statuspal" data-palette="effects">${SP.STATUS_GROUPS.filter(g => !keys || keys.includes(g.key)).map(g =>
  `<section class="twod12-sg ${g.key}"><h4>${esc(g.label)}</h4><div class="twod12-sg-list">${[...g.ids].sort((a, b) => CONDS[a].name.localeCompare(CONDS[b].name)).map(palRow).join("")}</div></section>`).join("")}</div>`;
const ctl = (icon, cls = "") => FA(`<button type="button" class="control-icon ${cls}" tabindex="-1" aria-hidden="true"><i class="fa-solid ${icon}"></i></button>`);
const tokenHud = () => `<form class="mk-thud placeable-hud" onsubmit="return false"><div class="col left">${ctl("fa-up-down-left-right")}${ctl("fa-gear")}${ctl("fa-eye-slash")}</div>
  <div class="col middle">${img("sylwen", "mk-token")}<span class="mk-name">Sylwen</span></div>
  <div class="col right">${ctl("fa-skull")}${ctl("fa-bolt", "active")}${ctl("fa-crosshairs")}${palette()}</div></form>`;
const groupOf = id => SP.STATUS_GROUPS.find(g => g.ids.includes(id)).key;

/* ------------------------------------------------------------------ the figures */
const attr = o => esc(JSON.stringify(o ?? {}));
const fig = (capt, html, cls = "") => `<figure class="${cls}"><figcaption>${capt}</figcaption>${html}</figure>`;
const after = '<div class="twod12-ac ac-after slot-after" tabindex="-1" hidden></div>';
/** One figure: kind "today" | "a" | "b" | "c", a condition, a preset ({ st: the picker's state, on: { id: state } conditions already on }). */
function demo(kind, id, pre) {
  const inner = kind === "today" || kind === "a" ? '<div class="slot-win"></div>'
    : kind === "b" || pre?.st?.edit ? `<div class="scroll"><form class="mk-thud mk-crop" onsubmit="return false">${palette([groupOf(id)])}</form></div>`
      : `<div class="mk-by">${img("sylwen", "mk-token")}${after}</div>`;
  return `<div class="demo fig" data-kind="${kind}" data-cond="${id}" data-preset="${attr(pre)}">${inner}${again}</div>`;
}
const tok = (o, x, y) => `<button type="button" class="mk-tok cand" style="left:${x}px;top:${y}px" data-cr="${o.k}" aria-label="${esc(o.name)}">${img(o.img)}<i class="ring" aria-hidden="true"></i><b class="pin" aria-hidden="true">${OTHERS.indexOf(o) + 1}</b><span>${esc(o.name)}</span></button>`;
const scene = () => `<div class="demo scene" data-mode="b"><div class="scroll"><div class="screen">
<div class="mk-map">${tok(OTHERS[0], 40, 300)}${tok(OTHERS[1], 200, 370)}${tok(OTHERS[2], 60, 520)}${tok(OTHERS[3], 230, 610)}</div>
<div class="mk-hud">${tokenHud()}</div>
<div class="slot-win"></div><div class="at-after">${after}</div><div class="slot-bar"></div>
</div></div>${again}</div>`;

/* ------------------------------------------------------------------ the styles */
const dataUri = f => { const ext = path.extname(f).slice(1), mime = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg" }[ext]; return mime && fs.existsSync(f) ? `data:${mime};base64,${fs.readFileSync(f).toString("base64")}` : null; };
const CSS_FILES = ["system", "theme", "tokens", "primitives", "items-dialogs", "hud", "chrome", "overlays", "look-classic-tokens", "look-classic"];
let missing = 0;
// the Token HUD is on the page several times, so its id is a class here; :is() keeps the id's weight
const thud = css => css.replace(/#token-hud\b/g, ":is(#token-hud, .mk-thud)");
const cssOf = f => thud(fs.readFileSync(`${SYSP}styles/${f}.css`, "utf8")).replace(/url\((["']?)(\.\.\/[^)"']+)\1\)/g, (m, q, rel) => { const u = dataUri(path.resolve(`${SYSP}styles`, rel.split(/[?#]/)[0])); if (!u) { missing++; return "url(\"data:,\")"; } return `url("${u}")`; });
const SYS_CSS = CSS_FILES.map(cssOf).join("\n");
const AC_CSS = fs.readFileSync(HERE + "apply-condition.css", "utf8");
if (/#[0-9a-fA-F]{3,8}\b/.test(AC_CSS.replace(/#token-hud/g, ""))) throw new Error("apply-condition.css has a hex color");
const PAGE_CSS = `
  /* ---- the page (not proposed) ---- */
  *, *::before, *::after { box-sizing: border-box; }
  html { background: var(--ui-bg); }
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; line-height: 1.45; background: var(--ui-bg); color: var(--ui-ink); }
  .bar { position: sticky; top: 0; z-index: 50; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 8px 16px; background: var(--ui-panel); border-bottom: 1px solid var(--ui-border); font-size: 13px; }
  .bar > b { font-weight: 600; margin-right: auto; }
  .seg { display: inline-flex; border: 1px solid var(--ui-border); border-radius: 4px; overflow: hidden; }
  .seg button { margin: 0; padding: 4px 10px; min-height: 28px; width: auto; border: 0; border-radius: 0; background: none; box-shadow: none; font: inherit; color: var(--ui-mute); cursor: pointer; }
  .seg button[aria-pressed="true"] { background: var(--ui-panel-2); color: var(--ui-ink); font-weight: 600; }
  main { padding: 6px 16px 40px; max-width: 1400px; margin: 0 auto; }
  main > h1 { font: 600 24px/1.2 "Source Serif 4", serif; margin: 14px 0 6px; border: 0; }
  main h2 { font: 600 18px/1.25 "Source Sans 3", sans-serif; margin: 0 0 4px; border: 0; }
  main h3 { font: 600 14px/1.3 "Source Sans 3", sans-serif; margin: 16px 0 6px; color: var(--ui-ink); border: 0; }
  main p, main li { max-width: 780px; color: var(--ui-mute); margin: 0 0 10px; } main p b, main li b { color: var(--ui-ink); font-weight: 600; }
  main ul { padding-left: 18px; margin: 0 0 10px; } main li { margin-bottom: 4px; }
  main > section { scroll-margin-top: 50px; padding: 18px 0 8px; border-top: 1px solid var(--ui-border); margin-top: 14px; }
  .figs { display: flex; flex-wrap: wrap; gap: 16px 26px; align-items: flex-start; margin: 0 0 10px; }
  figure { margin: 0; max-width: 100%; min-width: 0; } figcaption { font-size: 12.5px; color: var(--ui-mute); margin: 0 0 5px; max-width: 400px; } figcaption b { color: var(--ui-ink); font-weight: 600; }
  .demo { max-width: 100%; }
  .demo-res { display: none; margin: 8px 0 0; padding: 8px 10px; max-width: 420px; border-left: 2px solid var(--ui-rule-gold); color: var(--ui-ink); font-size: 13px; }
  .demo.scene > .demo-res { max-width: 780px; }
  .demo-res button { margin: 0 0 0 4px; padding: 0; width: auto; min-height: 0; border: 0; background: none; box-shadow: none; font: inherit; color: var(--ui-mute); text-decoration: underline; cursor: pointer; }
  .demo.said > .demo-res { display: block; }
  .demo.fig.done > :is(.slot-win, .mk-by) { display: none; }
  table.clicks { border-collapse: collapse; margin: 0 0 12px; font-size: 13.5px; background: none; border: 0; }
  table.clicks :is(th, td) { padding: 5px 14px 5px 0; border: 0; border-bottom: 1px solid var(--ui-hairline); text-align: left; vertical-align: top; color: var(--ui-ink); background: none; }
  table.clicks th { font-weight: 600; color: var(--ui-mute); } table.clicks td:not(:first-child), table.clicks th:not(:first-child) { text-align: right; padding-right: 22px; font-variant-numeric: tabular-nums; }
  table.clicks td.best { font-weight: 700; }
  .tscroll { overflow-x: auto; max-width: 100%; }
  /* Foundry's window frame (its own CSS, not shipped in the repository): a stand-in */
  .application { position: relative; display: flex; flex-direction: column; max-width: 100%; border: 1px solid #000; border-radius: 6px; background: var(--ui-bg); color: var(--ui-ink); overflow: hidden; box-shadow: 0 0 10px rgba(0,0,0,.5); font-family: "Source Sans 3", sans-serif; font-size: 14px; }
  .application > .window-header { display: flex; align-items: center; gap: 8px; flex: 0 0 34px; padding: 0 10px; background: rgba(0,0,0,.5); color: #f0f0e0; }
  .application > .window-header .window-title { flex: 1; min-width: 0; margin: 0; font: 400 14px/1.2 "Source Sans 3", sans-serif; border: 0; color: inherit; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .application > .window-header .mk-x { opacity: .8; font-size: 17px; line-height: 1; padding: 0 2px; }
  .application > .window-content { display: block; overflow: hidden auto; }
  .application button { cursor: pointer; font-family: inherit; }
  i.mk-fa { display: inline-flex; width: 1.1em; height: 1em; align-items: center; justify-content: center; font-style: normal; }
  i.mk-fa svg { width: 1em; height: 1em; fill: currentColor; }
  /* Foundry's Token HUD (its own CSS, a stand-in): three columns round the token, the palette right of them */
  .mk-thud { display: flex; gap: 8px; align-items: flex-start; width: max-content; margin: 0; position: relative; }
  .mk-thud .col { display: flex; flex-direction: column; gap: 6px; position: relative; }
  .mk-thud .col.middle { width: 100px; align-items: center; }
  .mk-thud .mk-token, .mk-by .mk-token { display: block; width: 100px; height: 100px; margin: 0; border: 2px solid #1b1b1b; border-radius: 50%; object-fit: cover; }
  .mk-thud .mk-name { font: 600 12px/1.3 "Source Sans 3", sans-serif; color: #fff; text-shadow: 0 0 3px #000, 0 0 3px #000; }
  .mk-thud .control-icon { width: 36px; height: 36px; margin: 0; display: flex; align-items: center; justify-content: center; padding: 0; cursor: default; }
  .mk-thud .col.right > .palette { position: absolute; left: calc(100% + 8px); top: 0; max-height: none !important; }
  .mk-thud.mk-crop { display: block; } .mk-thud.mk-crop > .palette { position: static; max-height: none !important; }
  .mk-thud .palette img.effect-control { border: 0; opacity: 1; }
  .mk-by { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; max-width: 100%; } .mk-by .mk-token { width: 64px; height: 64px; margin-left: 10px; }
  .scroll { overflow-x: auto; width: fit-content; max-width: 100%; }
  .scene > .scroll { border: 1px solid var(--ui-border); }
  .screen { position: relative; width: 1340px; height: 760px; overflow: hidden; }
  .mk-map { position: absolute; inset: 0; background-color: #4d5648; background-image: linear-gradient(rgba(0,0,0,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.22) 1px, transparent 1px); background-size: 70px 70px; }
  body.theme-light .mk-map { background-color: #8d9485; }
  .mk-hud { position: absolute; left: 372px; top: 20px; }
  .mk-tok { position: absolute; width: 70px; height: 70px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; box-shadow: none; cursor: default; overflow: visible; }
  .mk-tok img { display: block; width: 100%; height: 100%; margin: 0; border: 2px solid #1b1b1b; border-radius: 50%; object-fit: cover; }
  .mk-tok span { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); white-space: nowrap; font: 600 12px/1.3 "Source Sans 3", sans-serif; color: #fff; text-shadow: 0 0 3px #000, 0 0 3px #000; }
  .mk-tok .ring, .mk-tok .pin { display: none; }
  .scene.asking .mk-tok.cand { cursor: pointer; }
  .scene.asking .mk-tok.cand .ring { display: block; position: absolute; inset: -7px; border: 3px solid #c9a24a; border-radius: 50%; box-shadow: 0 0 0 5px rgba(201,162,74,.25); }
  .scene.asking .mk-tok.cand:is(:hover, .on, :focus-visible) .ring { border-color: #fff0b0; box-shadow: 0 0 0 7px rgba(255,240,176,.4); }
  .scene.asking .mk-tok.cand .pin { display: block; position: absolute; right: -9px; top: -9px; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 10px; background: #1b1b1b; border: 1px solid #c9a24a; color: #f0d68a; font: 700 12px/18px "Source Sans 3", sans-serif; text-align: center; }
  .screen .slot-win { position: absolute; z-index: 5; }
  .screen .slot-win.at-mid { left: 50%; top: 250px; transform: translateX(-50%); }
  .screen .at-after { position: absolute; left: 24px; top: 20px; z-index: 4; }
  .screen .slot-bar { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); z-index: 6; }
  .modes { margin: 0 0 8px; }
  * { animation: none !important; }
  @media (max-width: 600px) { main { padding: 6px 10px 30px; } }
  /* ---- THE PROPOSAL (apply-condition.css) ---- */
${thud(AC_CSS)}`;

/* ------------------------------------------------------------------ the page */
const section = (id, ttl, body) => `<section id="${id}"><h2>${ttl}</h2>${body}</section>`;
const figs = (...f) => `<div class="figs">${f.join("")}</div>`;
const CASES = [["prone", "Prone", {}], ["vulnerable", "Vulnerable, always a value", {}], ["staggered", "Staggered, a type", {}], ["provoked", "Provoked, a value and a source", {}], ["lingering", "Lingering", {}]];
const T = (rows, best) => `<div class="tscroll"><table class="clicks"><thead><tr><th>Case</th><th>Today</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i && best && i === best[rows.indexOf(r)] ? ' class="best"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const BODY = `<h1>Apply a condition</h1>
<p>A mockup: nothing is built. "Today" is drawn by the system's own code from the real Condition items. Everything can be clicked. The line under each picture says what the answer did and how many clicks it took.</p>
${section("hindered", "1. Hindered on Sylwen", `<p>Sylwen's Token HUD with its palette open. Click <b>Hindered</b> (or any other condition) in the palette. The switch changes what the click does.</p>
<div class="modes"><span class="seg" role="group" aria-label="What is shown"><button type="button" data-mode="today" aria-pressed="false">Today</button><button type="button" data-mode="a" aria-pressed="false">A</button><button type="button" data-mode="b" aria-pressed="true">B</button><button type="button" data-mode="c" aria-pressed="false">C</button></span></div>
${scene()}
<h3>The four, side by side, after the click on Hindered</h3>
${figs(fig("<b>Today.</b> A window in the middle of the screen. Two lists to open.", demo("today", "hindered")),
    fig("<b>A.</b> A window beside the palette. Every choice is a button. Apply or Enter.", demo("a", "hindered")),
    fig("<b>B.</b> No window. The row opens in the palette. A click in the Apply row puts it on.", demo("b", "hindered")),
    fig("<b>C.</b> It is on already, with no value, until removed. The strip under the token changes it.", demo("c", "hindered")))}
<ul><li><b>Today:</b> the name is written three times. The value and the end are two closed lists. The usual answer still needs a trip to Apply. Nothing says what Hindered 1 does. A source is asked in a second step.</li>
<li><b>In A, B and C</b> the last line says what the condition does to this creature, in the words of Chapter 8, and it follows the value.</li></ul>`)}
${section("a", "A. A compact window, every choice a button", `<p>The frame of the pick windows built in v0.0.987: the name in the bar, the bold sentence, Apply at the left, Cancel at the right end. The sentence is the rule, and it changes with the buttons. It opens beside the palette, at the height of the row.</p>
${figs(...CASES.map(([id, capt]) => fig(capt, demo("a", id))))}
<p><b>Weak at:</b> one more click than B for every case, since Apply is always the last one. It is still a window: it covers the map beside the palette.</p>`)}
${section("b", "B. The palette's row opens in place", `<p>The first click opens a strip under the row. Nothing is on yet. The Value row marks; a click in the <b>Apply</b> or <b>Rounds</b> row puts the condition on with that end. The filled button is the condition's own end: a second click on the row itself does the same, so the usual case is a double click.</p>
${figs(...CASES.map(([id, capt]) => (id === "lingering" ? fig("Lingering has five choices and no end to click: it opens A's window, beside the palette.", demo("a", id)) : fig(capt, demo("b", id)))))}
<h3>Several tokens, and a condition that is already on</h3>
${figs(fig("Three tokens selected: the strip names them, and the line stops quoting one creature's numbers.", demo("b", "vulnerable", { st: { who: ["Sylwen", "Durgan", "Tobin"] } })),
    fig("Already on: the row shows the value and the end. A click is +1 and a right-click is −1, as today. Shift+click opens this strip: each button changes the condition at once.", demo("c", "hindered", { on: { hindered: { valued: true, value: 2, dur: "eot" }, prone: {} }, st: { edit: true } })))}
<p><b>Weak at:</b> the rows under the strip move down while it is open. The buttons are small, 24 px high. Lingering still needs a window. With many tokens on the map the strip can't list every source: it lists the nearest few, and the map takes the rest.</p>`)}
${section("c", "C. Apply at once, correct after", `<p>The click puts the condition on with its defaults (value 1, or none for Hindered; its own end). A strip stays under the token for 8 seconds. Its buttons change the condition that is already on. Undo takes it off.</p>
${figs(fig("Prone: nothing to correct.", demo("c", "prone")), fig("Vulnerable: on as Vulnerable 1.", demo("c", "vulnerable")), fig("Staggered: on as Staggered (Reactions).", demo("c", "staggered")), fig("Provoked can't go on without its source: that question comes first.", demo("c", "provoked")))}
<p>Lingering can't go on before its damage is known: C opens A's window for it.</p>
<p><b>Weak at:</b> a wrong condition is in play for a moment, and some act the moment they go on: Dazed takes its AP right away, so raising Dazed 1 to 2 or undoing it has to repair the AP. The players see it change twice. A strip on a timer can close while the GM reads the card. Four conditions (the three with a source, and Lingering) ask first anyway, so C is not one rule.</p>`)}
${section("keys", "Keys", `<p>In all three, once the picker is open: a digit sets the value (0 is None, where the value is optional). Left and Right move the marked end. Enter applies what is marked. Escape leaves and changes nothing. In the picture at the top, the keys work right after the click on the palette.</p>`)}
${section("table", "Clicks", `<p>Counted from the click on the palette to the condition being on. A closed list is two clicks (open, pick). A number field is one.</p>
${T([["Prone", "2", "2", "2", "1"], ["Hindered, until removed", "2", "2", "2", "1"], ["Hindered 2 (EoT)", "7", "4", "3", "3"], ["Provoked 2 by the Goblin Sneak (1 round)", "6", "5", "4", "4"], ["Lingering 1d6 Fire (Bo/In)", "5, and typing 1d6", "4", "4", "4"]])}
<p>In A, Enter can stand in for the click on Apply. In B, the second click of the first two rows is on the same row as the first.</p>`)}
${section("pick", "My pick: B", `<p>B is the only one with one rule for every condition: open, choose, the last click puts it on. Nothing wrong is ever in play, so there is nothing to undo. The hand stays where it clicked. It ties C on every case that needs a choice, and loses one click to C on the two that don't.</p>
<p>From A, B takes the buttons and the line that says what the condition does. From C, B takes the strip for a condition that is already on (Shift+click).</p>
<p>If the usual case must be one click, C is the answer, with Dazed left out of it.</p>`)}
${section("open", "Open questions", `<ul><li>In B, a second click on the open row applies the marked end. Should it close the strip without applying?</li>
<li>Should the source default to the creature the GM has targeted? Provoked would lose a click.</li>
<li>Staggered shows Reactions, Round, Encounter and [Spell]; the other 57 are behind "Other trait". Which should be in the first row?</li></ul>`)}`;

const IMGS = { ...Object.fromEntries(Object.entries(ART).map(([k, f]) => [k, dataUri(`${SYSP}art/${f}`)])),
  ...Object.fromEntries(Object.keys(CONDS).map(id => [`c-${id}`, dataUri(`${SYSP}icons/conditions/painted/${id}.svg`) ?? dataUri(`${SYSP}icons/conditions/${id}.svg`)])) };
const noPic = Object.entries(IMGS).filter(([, v]) => !v).map(([k]) => k);
const DATA = { conds: CONDS, types: TYPES, typesFirst: TYPES_FIRST, subs: SUBS, others: OTHERS, speed: 6, today: TODAY, pickbar: PICKBAR, img: IMGS };
const JS = fs.readFileSync(HERE + "page.js", "utf8").replace("__DATA__", () => JSON.stringify(DATA).replace(/</g, "\\u003c"));
const html = `<!doctype html>
<html lang="en" class="twod12-type theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: apply a condition</title>
<meta name="claude:search" content="Mockup for a tabletop RPG system on Foundry VTT: three ways to put a condition on a token from the Token HUD's palette (a compact window of buttons, the palette's row opening in place, apply at once and correct after), beside today's window, with a click count for five cases. A switch shows the Modern and Classic looks, dark and light.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${SYS_CSS}
</style>
<style>${PAGE_CSS}
</style>
</head>
<body class="theme-dark">
<div class="bar"><b>2d12 mockup</b>
<span class="seg" role="group" aria-label="Look"><button type="button" data-set="look" data-v="modern" aria-pressed="true">Modern</button><button type="button" data-set="look" data-v="classic" aria-pressed="false">Classic</button></span>
<span class="seg" role="group" aria-label="Theme"><button type="button" data-set="theme" data-v="dark" aria-pressed="true">Dark</button><button type="button" data-set="theme" data-v="light" aria-pressed="false">Light</button></span></div>
<main>
${BODY}
</main>
<script>${JS}</script>
</body>
</html>
`;
if (/<link|src="(?!data:)|url\((?!["']?data:)/.test(html.replace(/<script>[\s\S]*<\/script>/, ""))) console.log("WARNING: the page still asks for a file outside itself");
fs.writeFileSync(HERE + "index.html", html);
console.log(`wrote index.html ${Math.round(html.length / 1024)} KB; urls not found: ${missing}; icons with no stand-in: ${[...missingIc].join(" ") || "none"}; pictures not found: ${noPic.join(" ") || "none"}`);
