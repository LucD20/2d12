// Mockup: a glance at the turn order above the HUD's right pane (Lucas, 2026-12-25, with a screenshot: "the in the hud initiative is cool but
// the situational tab is very important, so we should add a small area above it"; then: "Order should stay there, this is jus a quick glance,
// with current turn, next turn maybe some more turns, but it is a condesned version on purpose"). A MOCKUP: nothing in foundry/twod12 changes.
//   node foundry/mockups/hud-order-area/build.mjs   ->  index.html (one file: stylesheets, fonts and pictures inside it), hud-order-area.css
// The HUD is the live code: hudview.mjs tokenBarHtml / rightHtml / partyStripHtml / marksHtml, hudhotbar.mjs hotbarHtml, the system's stylesheets.
// What the mockup adds: the glance (glanceHtml and GL_CSS below), the map, the sidebar, the Reaction stack, the Turn dock, the callout and the
// Effects tray (stand-ins drawn here), and the page.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href, SYSP = fileURLToPath(SYS);
const deepClone = o => JSON.parse(JSON.stringify(o ?? null));
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, DialogV2: {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } }, sheets: {}, handlebars: {} }, utils: { deepClone, escapeHTML: s => String(s), setProperty() {}, getProperty: (o, k) => k.split(".").reduce((a, b) => a?.[b], o), debounce: f => f, mergeObject: (a, b) => ({ ...a, ...b }), randomID: () => "id" }, abstract: {}, data: { fields: {} }, documents: {}, canvas: {} };
globalThis.CONFIG = { TextEditor: { enrichers: [] }, statusEffects: [], time: {}, Canvas: {} };
globalThis.game = { settings: { get: () => false, register() {} }, user: { isGM: true, id: "gm", targets: new Set(), getFlag: () => undefined }, users: [], combat: null, combats: [], items: [], actors: [], messages: { contents: [] }, packs: new Map(), i18n: { localize: k => k }, time: { worldTime: 0 }, socket: { emit() {} }, macros: { get: () => null } };
globalThis.Hooks = { on() {}, once() {}, call() {}, callAll() {} };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.canvas = { tokens: { placeables: [], controlled: [] }, scene: null };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "Token", "TokenDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;
const HV = await import(SYS + "module/hudview.mjs"), HB = await import(SYS + "module/hudhotbar.mjs");
const { FREQ_COLORS } = await import(SYS + "module/config.mjs");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* Font Awesome is not in the repository: the older mockups' drawings stand in (npc-hud-icons.mjs), and a few of this mockup's own. */
const EXTRA = { crosshairs: ["0 0 24 24", "M12 2v4M12 18v4M2 12h4M18 12h4M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 2.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"],
  "backward-step": ["0 0 24 24", "M6 4h2.5v16H6zM19 4v16L9.5 12z"], "forward-step": ["0 0 24 24", "M15.5 4H18v16h-2.5zM5 4v16l9.5-8z"],
  "rotate-left": ["0 0 24 24", "M12 5V1.5L6.5 6 12 10.5V7.3a5.2 5.2 0 1 1-5.2 5.2H4.5A7.5 7.5 0 1 0 12 5z"],
  "power-off": ["0 0 24 24", "M11 2h2v10h-2zM7.3 5.6l1.3 1.6a6 6 0 1 0 6.8 0l1.3-1.6a8 8 0 1 1-9.4 0z"],
  "right-left": ["0 0 24 24", "M16 3l5 4.5-5 4.5V9H4V6h12zM8 12v3h12v3H8v3l-5-4.5z"],
  "eye-slash": ["0 0 24 24", "M3 4.3L4.3 3 21 19.7 19.7 21l-3-3A10.6 10.6 0 0 1 12 19C6 19 2.5 12 2.5 12a17 17 0 0 1 4-4.7zM12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-2.6 3.5L9.6 6.2A9 9 0 0 1 12 5z"],
  "person-running": ["0 0 24 24", "M14 2.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM8 8l4-1 3 2 1 3h3v2h-4.5l-1-2.5-1.5 3 3 3V22h-2v-3.5l-3.5-3L8 19H3v-2h4l2-6-2 .6V14H5v-4z"],
  "dice-d20": ["0 0 24 24", "M12 2l8.5 5v10L12 22l-8.5-5V7zM12 5L6 8.5l6 3 6-3zM5.5 10v6l5 3v-6.3zM18.5 10l-5 2.7V19l5-3z"],
  play: ["0 0 24 24", "M6 3.5v17l14-8.5z"] };
const missingIc = new Set();
const FA = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => { const d = ICONS[n] ?? EXTRA[n]; if (!d) { missingIc.add(n); return m; }
  return `<i class="${rest.trim()} mk-fa"${attrs}><svg class="ic" viewBox="${d[0]}" aria-hidden="true"><path d="${d[1]}"/></svg></i>`; });

/* ------------------------------------------------------------------ the creatures (the system's own art) */
const ART = { aveline: "pcs/aveline.png", durgan: "pcs/durgan.png", kaela: "pcs/kaela.webp", sylwen: "pcs/sylwen.webp", tobin: "pcs/tobin.png", orc: "npcs/orc-warrior.png", ogre: "npcs/ogre-chieftain.png", goblin: "npcs/goblin-sneak.png" };
const IMG = Object.fromEntries(Object.keys(ART).map(k => [k, `IMG:${k}`]));   // each picture is in the page once (the script sets every src)
const C = {
  k: { name: "Kaela", img: IMG.kaela, init: 20, side: 1 }, a: { name: "Aveline", img: IMG.aveline, init: 19, side: 1 },
  o: { name: "Orc Warrior", img: IMG.orc, init: 17, side: -1 }, d: { name: "Durgan", img: IMG.durgan, init: 15, side: 1 },
  g: { name: "Ogre Chieftain", img: IMG.ogre, init: 14, side: -1 }, s: { name: "Sylwen", img: IMG.sylwen, init: 11, side: 1 },
  t: { name: "Tobin", img: IMG.tobin, init: 10, side: 1 },
  g1: { name: "Goblin Sneak 1", img: IMG.goblin, init: 9, side: -1, sq: 1, max: 3 }, g2: { name: "Goblin Sneak 2", img: IMG.goblin, init: 9, side: -1, sq: 1, max: 3 },
  g3: { name: "Goblin Sneak 3", img: IMG.goblin, init: 9, side: -1, sq: 1, max: 3 }, g4: { name: "Goblin Sneak 4", img: IMG.goblin, init: 9, side: -1, sq: 1, max: 3 }
};
/** The Order tab's model, as carousel.mjs orderModel() fills it. ids: in initiative order; acting: an id; o: { round, gm, ap, flags: { id: {...} } } */
function mkOrder(ids, acting, o = {}) {
  const at = ids.indexOf(acting);
  const rows = ids.map((id, i) => { const c = C[id], act = id === acting, f = o.flags?.[id] ?? {};
    const sqd = c.sq ? ids.filter(x => C[x].sq) : [], si = sqd.indexOf(id);
    const ap = act ? (o.ap ?? 3) : i < at ? (f.ap ?? 1) : (c.max ?? 4);
    return { id, name: c.name, img: c.img, init: c.init, side: c.side, acting: act, acted: i < at, marksKind: act ? "turn" : "react", ap, apMax: c.max ?? 4,
      marks: HV.marksHtml({ ap, max: c.max ?? 4, slowed: 0, rap: 0, rapMax: 0, strikes: act ? 1 : 0, showStrikes: true }),
      move: act ? { n: 3, evade: false } : null, squadPos: sqd.length > 1 ? (si === 0 ? "sq-start" : si === sqd.length - 1 ? "sq-end" : "sq-mid") : "", ...f }; });
  return { started: true, round: o.round ?? 2, gm: !!o.gm, canAct: !!o.gm || !!o.canAct, swapping: false, swapWhy: "", unrolled: 0, hasSnap: true, rows };
}

/* ------------------------------------------------------------------ THE PROPOSAL: the glance */
/**
 * What hudview.mjs would gain (pure). o: the Order tab's model (carousel.mjs orderModel(); a row may carry noName: its name is hidden from this
 * user); design: "a" | "b" | "c"; w: the pane's width (hud.mjs measures it), which says how many pictures fit.
 * The acting creature, then the turns that follow in order. A squad is one turn: one picture with its count. Where the round ends, a mark with
 * the new round's number, then the creatures that open it. What does not fit is a count ("+3"). No button of the Order tab is here.
 */
function glanceHtml(o, design = "a", { w = 298 } = {}) {
  const rows = (o?.rows ?? []).filter(r => !r.defeated), turns = [];
  for (const r of rows) { const last = turns[turns.length - 1]; if (last && r.squadPos && r.squadPos !== "sq-start" && last.sq) { last.n++; last.acting ||= r.acting; last.rxw ||= r.rxw; } else turns.push({ ...r, n: 1, sq: !!r.squadPos }); }
  const at = Math.max(0, turns.findIndex(t => t.acting)), now = turns[at];
  if (!now) return "";
  const queue = [...turns.slice(at + 1).map(t => ({ t })), { round: (o.round ?? 1) + 1 }, ...turns.slice(0, at).map(t => ({ t }))];
  const inner = w - 20;
  const slots = Math.max(1, Math.floor(design === "a" ? (inner - 30) / 27 : design === "b" ? (inner - 150) / 24 : (inner - 62) / 25));
  const lead = design === "b" ? queue.shift() : null;   // B writes the next turn with its name
  let shown = queue, more = 0;
  if (queue.length > slots) { shown = queue.slice(0, slots - 1); more = queue.slice(slots - 1).filter(q => q.t).length; if (shown.length && shown[shown.length - 1].round) shown.pop(); }
  const side = t => (t.side < 0 ? "dm1" : t.side === 0 ? "d0" : "d1"), nameOf = t => (t.noName ? HV.sideWord(t.side) : t.sq && t.n > 1 ? t.name.replace(/\s+\d+$/, "") : t.name);
  const pic = (t, cls = "") => `<button type="button" class="gl-p ${side(t)}${t.acting ? " act" : ""}${t.hidden ? " gmhid" : ""}${cls}" data-hud="orderpick" data-id="${esc(t.id)}" aria-label="${esc(nameOf(t))}${t.n > 1 ? `, ${t.n} creatures` : ""}${t.rxw ? ", a Reaction waits" : ""}">`
    + `<img src="${t.img}" alt="">${t.n > 1 ? `<b class="gl-n">${t.n}</b>` : ""}${t.rxw ? '<i class="gl-rx">R?</i>' : ""}</button>`;
  const mark = n => `<span class="gl-rm"><small>Round</small><b>${n}</b></span>`;
  const item = q => (q.round ? mark(q.round) : pic(q.t));
  const moreHtml = more ? `<span class="gl-more">+${more}</span>` : "";
  const round = `<span class="gl-round"><small>Round</small> <b>${o.round ?? 1}</b></span>`;
  const ap = `<span class="tp-marks turn">${HV.marksHtml({ ap: now.ap ?? 0, max: now.apMax ?? 4, slowed: 0, rap: 0, rapMax: 0, strikes: 0, showStrikes: false })}</span>`;
  const open = (inner, cls) => `<button type="button" class="gl-open ${cls}" data-hud="rtab" data-rtab="init" aria-label="Open the Order tab">${inner}</button>`;
  const name = (t, cls = "") => `<span class="gl-name${t.noName ? " quiet" : ""}${cls}">${esc(nameOf(t))}</span>`;
  let body;
  if (design === "a") body = `<div class="gl-r1">${pic(now)}${open(`${name(now)}${ap}${round}`, "gl-now")}</div><div class="gl-r2"><small class="gl-lbl">Next</small>${shown.map(item).join("")}${moreHtml}</div>`;
  else if (design === "b") body = `<div class="gl-r1"><small class="gl-lbl">Now</small>${pic(now)}${open(`${name(now)}${ap}${round}`, "gl-now")}</div>`
    + `<div class="gl-r2"><small class="gl-lbl">Next</small>${lead?.t ? `${pic(lead.t)}${name(lead.t, " nx")}` : lead ? mark(lead.round) : ""}<span class="gl-then">${shown.map(item).join("")}${moreHtml}</span></div>`;
  else body = `<div class="gl-r1">${open(mark(o.round ?? 1), "gl-rd")}${pic(now)}${shown.map(item).join("")}${moreHtml}</div>`;
  return `<div class="h3-glance gl-${design}" role="group" aria-label="Turn order">${body}</div>`;
}

const G = ".twod12-hud .h3-glance";
const GL_CSS = `/* The glance at the turn order (mockup hud-order-area): what hud.css would gain, after section 3b. Layout and --ui-* tokens only; both
   looks share it. It stands on the HUD's gold top rule, over the right pane's column: no bottom border of its own, so one line there.
   It is outside the HUD's own box (.twod12-hud keeps its 172 px), so what is placed above the HUD asks hud.mjs for the top at its own place. */
.twod12-hud .h3-wrap { position: relative; }
${G} { position: absolute; grid-column: 3 / 4; left: 0; right: 0; bottom: calc(100% + 2px); box-sizing: border-box; padding: 4px 9px 3px; display: flex; flex-direction: column; gap: 2px; border: 1px solid var(--ui-border); border-bottom: 0; border-radius: var(--ui-radius-md) var(--ui-radius-md) 0 0; background: color-mix(in srgb, var(--ui-panel) 82%, transparent); backdrop-filter: blur(8px); color: var(--ui-ink); font-family: var(--ui-font-body); overflow: hidden; }
/* the party strip (no token selected): over the Order pane at the right of the cards */
.twod12-hud.is-strip > .h3-glance { grid-column: auto; left: auto; right: 0; width: 298px; bottom: 100%; }
.twod12-hud.is-strip.with-hot:not(.hot-in-bar) > .h3-glance { right: 76px; }
${G} :is(.gl-r1, .gl-r2) { display: flex; align-items: center; gap: 4px; min-width: 0; }
${G} .gl-r1 { height: 24px; } ${G} .gl-r2 { height: 26px; }
${G} button { all: unset; box-sizing: border-box; cursor: pointer; }
/* a creature: its picture, the ring in its side's color (the Order tab's), gold while it acts */
${G} .gl-p { position: relative; flex: none; width: 23px; height: 23px; border-radius: 50%; }
${G} .gl-p img { display: block; width: 100%; height: 100%; margin: 0; box-sizing: border-box; object-fit: cover; border-radius: 50%; background: var(--ui-bg); border: 1.5px solid var(--ui-border); }
${G} .gl-p.d1 img { border-color: var(--ui-ok-ink); }
${G} .gl-p.dm1 img { border-color: var(--ui-vig); }
${G} .gl-p.act img { border-color: var(--ui-rule-gold); box-shadow: 0 0 0 1px var(--ui-bg), 0 0 8px color-mix(in srgb, var(--ui-rule-gold) 55%, transparent); }
${G} .gl-p.gmhid img { opacity: 0.55; }
${G} .gl-p:is(:hover, :focus-visible, .sel) { outline: 2px solid var(--ui-gold); outline-offset: 0; }
/* a squad's count and a waiting Reaction, on the picture's corners */
${G} .gl-n, ${G} .gl-rx { position: absolute; right: -4px; min-width: 11px; height: 11px; padding: 0 2px; box-sizing: border-box; border-radius: var(--ui-radius-sm); font: 800 9px/11px var(--ui-font-body); font-style: normal; text-align: center; }
${G} .gl-n { bottom: -3px; background: var(--ui-bg); color: var(--ui-ink); box-shadow: 0 0 0 1px var(--ui-border); }
${G} .gl-rx { top: -4px; background: var(--ui-btn-rx-bg); color: var(--ui-btn-ink-light); box-shadow: 0 0 0 1px var(--ui-bg); }
/* the acting creature's line opens the Order tab */
${G} .gl-open { display: flex; align-items: center; gap: 6px; min-width: 0; height: 100%; border-radius: var(--ui-radius-sm); }
${G} .gl-now { flex: 1; padding: 0 2px; }
${G} .gl-open:is(:hover, :focus-visible) { background: var(--ui-hover); }
${G} .gl-name { flex: 0 1 auto; min-width: 0; font: 700 13px/18px var(--ui-font-body); color: var(--ui-gold); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${G} .gl-name.nx { flex: 0 1 auto; padding-left: 2px; font-weight: 600; font-size: 12px; color: var(--ui-ink); }
${G} .gl-name.quiet { font-weight: 600; color: var(--ui-mute); }
${G} .tp-marks { flex: none; display: inline-flex; align-items: center; }
${G} .tp-marks .hm-ap { gap: 1px; }
${G} .tp-marks .hm-ap i { width: var(--look-mark-row); height: var(--look-mark-row); }
${G} .gl-round { flex: none; margin-left: auto; font: 700 11px/18px var(--ui-font-body); color: var(--ui-mute); white-space: nowrap; }
${G} .gl-round b { font: 700 14px/18px var(--ui-font-display); color: var(--ui-gold); }
${G} .gl-lbl { flex: none; width: 27px; font: 700 10.5px/14px var(--ui-font-body); color: var(--ui-mute); }
/* where the round ends: a gold rule, the word and the new round's number */
${G} .gl-rm { flex: none; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; height: 23px; padding: 0 1px 0 4px; border-left: 2px solid var(--ui-rule-gold); }
${G} .gl-rm small { font: 700 8.5px/9px var(--ui-font-body); color: var(--ui-mute); }
${G} .gl-rm b { font: 700 12px/12px var(--ui-font-display); color: var(--ui-gold); }
${G} .gl-more { flex: none; padding-left: 1px; font: 700 11px/14px var(--ui-font-body); color: var(--ui-mute); }
/* B: two lines with a name each; the later turns at the right end of the second */
${G}.gl-b :is(.gl-r1, .gl-r2) { height: 24px; }
${G}.gl-b .gl-p { width: 21px; height: 21px; }
${G}.gl-b .gl-then { flex: none; display: inline-flex; align-items: center; gap: 3px; margin-left: auto; padding-left: 4px; }
/* C: one line of pictures; the round at its left opens the Order tab; the acting one is larger */
${G}.gl-c { padding: 4px 9px; }
${G}.gl-c .gl-r1 { height: 27px; gap: 3px; }
${G}.gl-c .gl-rd { flex: none; padding-right: 3px; }
${G}.gl-c .gl-rd .gl-rm { border-left: 0; padding-left: 0; }
${G}.gl-c .gl-p { width: 22px; height: 22px; }
${G}.gl-c .gl-p.act { width: 27px; height: 27px; margin-right: 2px; }`;
const CLASSIC_CSS = `/* Classic: paint only (look-classic.css, after section 26). */
html.look-classic ${G} { border-color: var(--cl-brz); border-radius: 0; }
html.look-classic ${G} .gl-p::before { content: ""; position: absolute; inset: 0; pointer-events: none; border-radius: 50%; box-shadow: var(--clr-enamel); }
html.look-classic ${G} .gl-p.act img { border-color: var(--cl-brz-hi); box-shadow: 0 0 8px rgba(232,181,58,.55); }
html.look-classic ${G} .gl-rm { border-left-color: var(--cl-brz-hi); }
html.look-classic ${G} .gl-rx { background: var(--cl-lit), var(--cl-rx); border-radius: 1px; color: var(--cl-btn-ink); }
html.look-classic ${G} .gl-n { border-radius: 1px; }`;

/* ------------------------------------------------------------------ the HUD (live), Aveline selected */
const st = (ap, o = {}) => ({ ap, label: `${ap} AP`, ...o });
const ln = (name, freq, stamps, o = {}) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, freq, fqColor: FREQ_COLORS[freq], dist: "", pools: "", sub: "", stamps, ...o });
const act = [ln("Judge", "atwill", [st(0), st(1)]), ln("Binding Light", "round", [st(2), st(3)]), ln("Drawing Light", "round", [st(1)]), ln("Thwart Cut", "round", [st(1)]), ln("Smite", "encounter", [st(2)])];
const cols = HV.FREQ_ORDER.map(k => ({ key: k, label: HV.FREQ_LABEL[k], fq: FREQ_COLORS[k], lines: act.filter(l => l.freq === k) })).filter(c => c.lines.length);
const defs = [{ key: "ad", word: "AD", label: "AD", value: 15, tip: "" }, { key: "wd", word: "WD", label: "WD", value: 12, tip: "" },
  ...[["body", "Body", "Bo", "+3"], ["mind", "Mind", "Mi", "0"], ["appeal", "Appeal", "Ap", "+2"], ["instinct", "Instinct", "In", "+1"]].map(([key, word, label, value]) => ({ word, label, value, hud: "attr", data: { key } }))];
const RX = { name: "Shield of Faith", itemUuid: "x", msg: "m1", row: 0, cost: "1R", lead: "Orc Warrior would damage Durgan with a [Strike] Action", srcName: "Orc Warrior", src: "t-orc" };
const TARGET = { name: "Orc Warrior", uuid: "t-orc", img: IMG.orc, sub: "Standard \u00b7 Medium", dist: "4 sq", pills: [{ text: "Judged", cls: "bane" }, { text: "Bloodied", cls: "bane" }], cover: "" };
const hudModel = right => ({ h3: true, basicGroups: [], npc: false, name: "Aveline", img: IMG.aveline, sub: "Human Paladin 1", guard: 4,
  bars: [{ name: "Vigor", cls: "v", left: 17, max: 26, nl: 0 }, { name: "Resolve", cls: "r", left: 12, max: 18, nl: 0 }],
  surge: { value: 2, log: [] }, meta: { speed: 5, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 2 }, conds: [{ id: "c2", name: "Shield of Faith", pol: "buff" }], defs,
  tabs: HV.HUD_TABS_PC.filter(([k]) => k !== "spell").map(([k, label]) => ({ k, label })), tab: "act", cols,
  right: { ...right, tiles: [{ hand: "main", name: "Longsword", grip: "Main", group: "swords" }, { hand: "off", name: "Free (Fists)", grip: "Off", free: true }] } });
const HOT = `<div class="twod12-hotbar">${HB.hotbarHtml(HB.hotbarModel([{ slot: 1, macro: { id: "m1", name: "Rest", img: "" } }], 1))}</div>`;
/**
 * The HUD. o: { order (null: no combat), view ("sit" | "tgt" | "init"), rx (a Reaction waits), target, design (null: today; "a" | "b" | "c"),
 * hot (the macro bar), w (the HUD's width), paneW (the right pane's, for the glance's count) }.
 */
function hud(o = {}) {
  const right = { view: o.view ?? "sit", extras: [], order: o.order ?? undefined, ...(o.rx ? { rxs: [RX] } : {}), ...(o.target === false ? {} : { target: TARGET, targetCount: 1 }) };
  let h = HV.tokenBarHtml(hudModel(right));
  if (!/<div class="h3-side/.test(h)) throw new Error("the HUD's side (.h3-side) was not found");
  if (o.design && o.order) h = h.replace(/<div class="h3-side/, m => glanceHtml(o.order, o.design, { w: o.paneW ?? 298 }) + m);
  if (o.hot !== false) { if (!/<div class="h3-hot"><\/div>/.test(h)) throw new Error("the HUD's macro slot (.h3-hot) was not found"); h = h.replace(/<div class="h3-hot"><\/div>/, `<div class="h3-hot">${HOT}</div>`); }
  return FA(`<div class="twod12-hud floating is-bar${o.hot !== false ? " with-hot hot-in-bar" : ""}"${o.w ? ` style="width:${o.w}px"` : ""}><div class="hud-players"></div><div class="hud-main">${h}</div><div class="hud-ask"></div><div class="hud-hot"></div></div>`);
}
/** The party strip (no token selected), with the Order pane at the right of the cards (I8 A). The live strip ends 55 px before the HUD's right
 *  edge at this width, so the mockup sets the glance's right by hand; the build would measure the pane. */
function strip(order, design) {
  const marks = ap => HV.marksHtml({ ap, max: 4, slowed: 0, rap: 0, rapMax: 0, strikes: 0, showStrikes: false });
  const pc = (key, name, sub, ad, wd, v, vm, r, rm, ap, o = {}) => ({ key, name, img: IMG[key], sub, ad, wd, speed: 5, rally: "2/2", marks: marks(ap), esc: HV.escHtml(2, 6), guard: o.guard ?? 0, bars: [{ name: "Vigor", cls: "v", left: v, max: vm }, { name: "Resolve", cls: "r", left: r, max: rm }], cond: o.cond ?? "" });
  const h = HV.partyStripHtml({ momentum: "2", cards: [pc("aveline", "Aveline", "Human Paladin 1", 15, 12, 17, 26, 12, 18, 4, { guard: 4, cond: "Shield of Faith" }), pc("durgan", "Durgan", "Dwarf Fighter 1", 16, 10, 9, 30, 14, 14, 4), pc("kaela", "Kaela", "Elf Rogue 1", 13, 13, 20, 20, 8, 16, 1), pc("sylwen", "Sylwen", "Elf Archer 1", 12, 14, 18, 18, 16, 20, 4)],
    side: HV.rightHtml({ order, view: "init", strip: true }) });
  return FA(`<div class="twod12-hud floating is-strip"><div class="hud-players"></div><div class="hud-main">${h}</div>${design ? glanceHtml(order, design).replace('<div class="h3-glance', '<div style="right:55px" class="h3-glance') : ""}<div class="hud-ask"></div><div class="hud-hot"></div></div>`);
}

/* ------------------------------------------------------------------ the figures */
const res = '<p class="demo-res" aria-live="polite"></p>';
const fig = (cap, html, cls = "") => `<figure class="${cls}"><figcaption>${cap}</figcaption>${html}</figure>`;
/** The HUD's right end alone: the whole HUD is drawn and the frame shows the pane and what stands on it. */
const panel = (o, cw = 300) => `<div class="demo"><div class="crop" style="width:${cw}px">${hud({ hot: false, w: 1240, ...o })}</div>${res}</div>`;
const D = [["a", "A. Name, then pictures"], ["b", "B. Now and Next"], ["c", "C. One line"]];
const trio = (title, mk, note = "") => `<div class="cmp"><h3>${title}</h3><div class="row">${D.map(([d, cap]) => fig(cap, panel(mk(d)))).join("")}</div>${note ? `<p class="after">${note}</p>` : ""}</div>`;

// the moment of every first picture: round 2, the Orc Warrior acts and strikes Durgan; Aveline (selected) has Shield of Faith to answer
const ALL = ["k", "a", "o", "d", "g", "s", "t", "g1", "g2", "g3", "g4"], NINE = ["k", "a", "o", "d", "g", "s", "g1", "g2", "g3"], FOUR = ["a", "o", "d", "g"];
const moment = (o = {}) => mkOrder(NINE, "o", { flags: { a: { rxw: true } }, ...o });

const tok = (id, x, y, o = {}) => `<span class="mk-tok${o.big ? " big" : ""}${C[id].side < 0 ? " foe" : ""}" data-tok="${id}" style="left:${x}px;top:${y}px"><img src="${C[id].img}" alt=""><span>${esc(C[id].name)}</span></span>`;
const MAP = `<div class="mk-map">${tok("g", 610, 170, { big: true })}${tok("o", 820, 380)}${tok("d", 890, 380)}${tok("a", 610, 450)}${tok("k", 960, 310)}${tok("s", 400, 520)}${tok("g1", 1030, 170)}${tok("g2", 1100, 240)}${tok("g3", 1100, 100)}</div>`;
const SIDEBAR = `<div class="mk-sb" aria-hidden="true"><div class="mk-sbt">Chat</div><div class="mk-msg"></div><div class="mk-msg s"></div><div class="mk-msg"></div><div class="mk-in"></div></div>`;
/* the first screen: the same moment today and with each glance */
const scene1 = () => `<div class="demo scene" data-mode="a"><div class="scroll"><div class="screen">${MAP}${SIDEBAR}
<div class="mk-at at-today">${hud({ order: moment(), view: "sit", rx: true })}</div>
${D.map(([d]) => `<div class="mk-at at-${d}">${hud({ order: moment(), view: "sit", rx: true, design: d })}</div>`).join("")}
</div></div>${res}</div>`;
/* the second screen: what stands above the HUD's right end, before and after */
const STACK = `<div class="mk-stack"><div class="mk-h"><b>Reactions</b><span>Orc Warrior: Cleaver</span></div><div class="mk-l"><b>Aveline</b><span>Shield of Faith · 1R</span><i>waiting</i></div><div class="mk-l"><b>Durgan</b><span>Raised Shield · 1R</span><i>passed</i></div></div>`;
const DOCK = `<div class="mk-dock"><div class="mk-h"><b>Orc Warrior's turn</b><span>Round 2</span></div><div class="mk-l"><span>3 AP left · 1 Strike made · Move 3 sq</span></div></div>`;
const CALL = `<div class="mk-call"><b>Judged</b><span>Orc Warrior's Strike is Doomed against Durgan</span></div>`;
const TRAY = `<div class="mk-tray" aria-label="Effects tray">${[["Shield of Faith", "S"], ["Guard 4", "G"], ["Judged", "J"]].map(([n, l]) => `<span aria-label="${n}">${l}</span>`).join("")}</div>`;
const scene2 = () => `<div class="demo scene2" data-move="today" data-chat="open"><div class="scroll"><div class="screen">${MAP}${SIDEBAR}${TRAY}
<div class="mk-at at-today">${hud({ order: moment(), view: "sit", rx: true })}</div>
<div class="mk-at at-a">${hud({ order: moment(), view: "sit", rx: true, design: "a" })}</div>
${STACK}${DOCK}${CALL}
</div></div></div>`;

/* ------------------------------------------------------------------ the styles */
const dataUri = f => { const ext = path.extname(f).slice(1), mime = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg" }[ext]; return mime && fs.existsSync(f) ? `data:${mime};base64,${fs.readFileSync(f).toString("base64")}` : null; };
const CSS_FILES = ["system", "theme", "tokens", "primitives", "items-dialogs", "hud", "overlays", "look-classic-tokens", "look-classic"];
let missing = 0;
const cssOf = f => fs.readFileSync(`${SYSP}styles/${f}.css`, "utf8").replace(/url\((["']?)(\.\.\/[^)"']+)\1\)/g, (m, q, rel) => { const u = dataUri(path.resolve(`${SYSP}styles`, rel.split(/[?#]/)[0])); if (!u) { missing++; return "url(\"data:,\")"; } return `url("${u}")`; });
const SYS_CSS = CSS_FILES.map(cssOf).join("\n");
const PAGE_CSS = `
  /* ---- the page (not proposed) ---- */
  *, *::before, *::after { box-sizing: border-box; }
  html { background: var(--ui-bg); }
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; line-height: 1.45; background: var(--ui-bg); color: var(--ui-ink); }
  .bar { position: sticky; top: 0; z-index: 200; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 8px 16px; background: var(--ui-panel); border-bottom: 1px solid var(--ui-border); font-size: 13px; }
  .bar > b { font-weight: 600; margin-right: auto; }
  .seg { display: inline-flex; flex-wrap: wrap; border: 1px solid var(--ui-border); border-radius: 4px; overflow: hidden; }
  .seg button { margin: 0; padding: 4px 10px; min-height: 28px; width: auto; border: 0; border-radius: 0; background: none; box-shadow: none; font: inherit; color: var(--ui-mute); cursor: pointer; }
  .seg button[aria-pressed="true"] { background: var(--ui-panel-2); color: var(--ui-ink); font-weight: 600; }
  main { padding: 6px 16px 40px; max-width: 1640px; margin: 0 auto; }
  main > h1 { font: 600 24px/1.2 "Source Serif 4", serif; margin: 14px 0 6px; border: 0; }
  main h2 { font: 600 18px/1.25 "Source Sans 3", sans-serif; margin: 0 0 4px; border: 0; }
  main h3 { font: 600 14px/1.3 "Source Sans 3", sans-serif; margin: 0 0 6px; color: var(--ui-ink); border: 0; }
  main p, main li { max-width: 780px; color: var(--ui-mute); margin: 0 0 10px; } main p b, main li b { color: var(--ui-ink); font-weight: 600; }
  main ul { padding-left: 18px; margin: 0 0 10px; } main li { margin-bottom: 4px; }
  main > section { scroll-margin-top: 50px; padding: 18px 0 8px; border-top: 1px solid var(--ui-border); margin-top: 14px; }
  main code { font-size: 12.5px; color: var(--ui-ink); }
  .cmp { margin: 18px 0 0; } .cmp .row { display: flex; flex-wrap: wrap; gap: 14px 26px; align-items: flex-end; }
  .cmp p.after { margin: 8px 0 0; }
  figure { margin: 0; max-width: 100%; } figcaption { font-size: 12.5px; color: var(--ui-mute); margin: 0 0 5px; }
  .demo { max-width: 100%; }
  .demo-res { min-height: 21px; margin: 6px 0 0; font-size: 13px; color: var(--ui-ink); }
  .tblw { overflow-x: auto; max-width: 100%; }
  table.t { border-collapse: collapse; font-size: 13px; min-width: 720px; max-width: 1100px; }
  table.t :is(th, td) { text-align: left; vertical-align: top; padding: 5px 10px 5px 0; border-bottom: 1px solid var(--ui-hairline); color: var(--ui-mute); }
  table.t th { color: var(--ui-ink); font-weight: 600; } table.t td:first-child { color: var(--ui-ink); font-weight: 600; white-space: nowrap; }
  i.mk-fa { display: inline-flex; width: 1.1em; height: 1em; align-items: center; justify-content: center; font-style: normal; }
  i.mk-fa svg { width: 1em; height: 1em; fill: currentColor; }
  /* the HUD laid in the page; a crop shows its right end and the room above it */
  .twod12-hud.floating { position: relative !important; left: auto !important; right: auto !important; bottom: auto !important; top: auto !important; transform: none !important; transition: none; width: 1240px; flex: none; }
  .crop { display: flex; justify-content: flex-end; overflow: hidden; max-width: 100%; padding-top: 70px; background-color: #4d5648; background-image: linear-gradient(rgba(0,0,0,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.22) 1px, transparent 1px); background-size: 70px 70px; }
  body.theme-light .crop { background-color: #8d9485; }
  .scroll { overflow-x: auto; width: fit-content; max-width: 100%; border: 1px solid var(--ui-border); }
  .screen { position: relative; width: 1600px; height: 900px; overflow: hidden; }
  .mk-map { position: absolute; inset: 0; background-color: #4d5648; background-image: linear-gradient(rgba(0,0,0,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.22) 1px, transparent 1px); background-size: 70px 70px; }
  body.theme-light .mk-map { background-color: #8d9485; }
  .mk-tok { position: absolute; width: 70px; height: 70px; border-radius: 50%; }
  .mk-tok.big { width: 140px; height: 140px; }
  .mk-tok img { display: block; width: 100%; height: 100%; margin: 0; border: 2px solid #1b1b1b; border-radius: 50%; object-fit: cover; }
  .mk-tok > span { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); white-space: nowrap; font: 600 12px/1.3 "Source Sans 3", sans-serif; color: #fff; text-shadow: 0 0 3px #000, 0 0 3px #000; }
  .mk-tok.sel img { border-color: #ffd76a; box-shadow: 0 0 0 4px rgba(255,215,106,.45); }
  .mk-sb { position: absolute; right: 0; top: 0; bottom: 0; width: 300px; padding: 10px; background: var(--ui-panel); border-left: 1px solid var(--ui-border); display: flex; flex-direction: column; gap: 8px; }
  .mk-sbt { font: 600 13px/1.3 "Source Sans 3", sans-serif; color: var(--ui-mute); }
  .mk-msg { height: 96px; border: 1px solid var(--ui-hairline); border-radius: 4px; background: var(--ui-panel-2); } .mk-msg.s { height: 60px; }
  .mk-in { margin-top: auto; height: 70px; border: 1px solid var(--ui-border); border-radius: 4px; }
  .screen .mk-at { position: absolute; left: 120px; right: 320px; bottom: 6px; }
  .screen .twod12-hud.floating { width: 100%; }
  .scene:not([data-mode="today"]) .at-today, .scene:not([data-mode="a"]) .at-a, .scene:not([data-mode="b"]) .at-b, .scene:not([data-mode="c"]) .at-c { display: none; }
  .scene2[data-move="today"] .at-a, .scene2:not([data-move="today"]) .at-today { display: none; }
  /* stand-ins for what the system places above the HUD (their real markup is not drawn) */
  .mk-stack, .mk-dock, .mk-call { position: absolute; z-index: 65; background: var(--ui-panel); border: 1px solid var(--ui-border); border-radius: 4px; box-shadow: 0 4px 14px rgba(0,0,0,.45); font: 400 12.5px/1.35 "Source Sans 3", sans-serif; color: var(--ui-ink); transition: bottom 160ms ease; }
  .mk-h { display: flex; justify-content: space-between; gap: 8px; padding: 5px 9px; border-bottom: 1px solid var(--ui-hairline); } .mk-h span { color: var(--ui-mute); }
  .mk-l { display: flex; gap: 8px; padding: 4px 9px; } .mk-l span { flex: 1; color: var(--ui-mute); } .mk-l i { font-style: normal; color: var(--ui-mute); }
  .mk-stack { right: 308px; width: 340px; bottom: calc(186px + var(--up, 0px) + var(--dock, 0px)); border-top: 2px solid var(--ui-rule-gold); }
  .mk-dock { left: 1022px; width: 270px; bottom: calc(186px + var(--up, 0px)); }
  .mk-call { right: 399px; bottom: calc(186px + var(--up, 0px)); max-width: 250px; padding: 5px 9px; display: flex; flex-direction: column; } .mk-call span { color: var(--ui-mute); }
  .scene2:not([data-chat="closed"]) .mk-dock, .scene2:not([data-chat="call"]) .mk-call, .scene2[data-chat="call"] .mk-stack { display: none; }
  .scene2[data-chat="closed"] { --dock: 66px; }
  .scene2[data-chat="closed"] .mk-sb > :not(.mk-sbt) { visibility: hidden; }
  .scene2[data-move="up"] { --up: var(--gh, 60px); }
  .mk-tray { position: absolute; right: 308px; top: 8px; display: flex; flex-direction: column; gap: 4px; }
  .mk-tray span { width: 34px; height: 34px; display: grid; place-items: center; border: 1px solid var(--ui-border); border-radius: 4px; background: var(--ui-panel); color: var(--ui-mute); font-weight: 700; }
  .modes { display: flex; flex-wrap: wrap; gap: 6px 12px; margin: 0 0 8px; }
  * { animation: none !important; }
  @media (max-width: 600px) { main { padding: 6px 10px 30px; } }
  /* ---- THE PROPOSAL ---- */
${GL_CSS}
${CLASSIC_CSS}`;

/* ------------------------------------------------------------------ the page */
const section = (id, title, body) => `<section id="${id}"><h2>${title}</h2>${body}</section>`;
const seg = (attr, label, opts, on) => `<span class="seg" role="group" aria-label="${label}">${opts.map(([v, l]) => `<button type="button" data-${attr}="${v}" aria-pressed="${v === on}">${l}</button>`).join("")}</span>`;
const MOVES = [
  ["Reaction stack", "<code>stackpanel.mjs</code> placeHost (259), defaultStackAnchor", "<code>.twod12-hud</code>'s box: its top, 8 px above. The lower of that and the floating Turn dock's top.", "Yes: 340 px wide from the sidebar's edge, it crosses the pane's column.", "Moves up."],
  ["Turn dock, floating (chat closed)", "<code>turndock.mjs</code> floatDock (294), floatBox", "<code>.twod12-hud</code>'s box: its top, 8 px above.", "Yes: 270 px wide from the sidebar's edge.", "Moves up. The stack follows it."],
  ["Callouts (Trigger effects)", "<code>triggerfx.mjs</code> (116 to 127)", "<code>.h3-wrap</code>'s top, 8 px above; its right edge on <code>.h3-sit</code>'s.", "Yes: it is exactly the glance's place.", "Moves up."],
  ["Zone tooltip", "<code>zonetip.mjs</code> (89 to 91)", "<code>#twod12-hud</code>'s box: the tooltip follows the mouse and flips up before the top.", "Only when the mouse is above the pane.", "Flips before the glance there; unchanged elsewhere."],
  ["Roll tally", "<code>rollanim.mjs</code> computeAnchorBottom (349)", "The highest top of <code>.twod12-hud</code> and <code>#hotbar</code>, 22 px above.", "Depends on where the tally stands across the screen. Not measured here.", "Asks for the top at its own place."],
  ["Toolbox", "<code>toolbox.mjs</code> positionPanel (102)", "<code>.twod12-hud</code>'s box: the panel's bottom stays 8 px above its top.", "No: it opens beside the scene controls, at the left.", "Stays."],
  ["Action card from the HUD", "<code>hud.mjs</code> showCardNow (895)", "The clicked line's own top, 8 px above.", "From the middle deck: no. From a Reaction's name in the pane: it opens over the glance.", "Stays: a card is open for a moment and closes."],
  ["HUD popovers (hands, conditions, Surge, More)", "<code>hud.mjs</code> (823, 883, 930 to 1012)", "Their own button's top, inside <code>.twod12-hud</code>.", "No: they open from the left column and the deck.", "Stay."],
  ["Order tab: the GM's AP buttons", "<code>carousel.mjs</code> showApButtons, floatPlace (380)", "Beside the hovered row, at its right.", "No: they open over the macro bar's column.", "Stay. The glance's pictures don't open them."],
  ["Pick bar, Lean bar with no HUD", "<code>pickbar.mjs</code>, <code>leanbar.mjs</code> place (130); <code>overlays.css</code> 387", "With a HUD they are inside the pane. With none: fixed at 86 px from the bottom.", "No HUD means no glance.", "Stay."],
  ["Effects tray and its tips", "<code>effects.mjs</code> positionPanel (1017), the tip (1077)", "The sidebar's left edge and top. Never the HUD.", "No.", "Stay."],
  ["Time bar", "<code>overlays.css</code> 208", "In the page's flow at the top. Never the HUD.", "No.", "Stays."],
  ["Players list", "<code>hud.css</code> 50 (<code>.hud-players</code>)", "Inside the HUD: 6 px above its left end.", "No: left end.", "Stays."]
];
const BODY = `<h1>A glance at the turn order, above the HUD</h1>
<p>A mockup: nothing is built. The HUD on this page is drawn by the system's own code. The glance, the map and the panels above the HUD are drawn for the mockup.</p>
<p><b>The problem.</b> With "Turn order: In the HUD" the order is the pane's third tab. While Situational is open (a Reaction to answer, a question), nobody sees whose turn it is.</p>
<p><b>The idea.</b> A small area on top of the pane, only during a fight: who acts, who is next, then the turns after. The Order tab stays as it is, with the list and every button. The glance has no button of its own.</p>
<p><b>My pick: A.</b> It names who acts, shows that creature's AP and the round, and nine turns fit. It is 60 px tall.</p>
${section("now", "1. The same moment: today and three glances", `<p>Round 2. The Orc Warrior strikes Durgan. Aveline is selected and has Shield of Faith to answer, so Situational opened by itself.</p>
<div class="modes">${seg("mode", "What is shown", [["today", "Today"], ...D.map(([d, l]) => [d, l.slice(0, 1)])], "a")}</div>
${scene1()}
<div class="cmp"><div class="row">${fig("Today: the order is behind the Order tab", panel({ order: moment(), view: "sit", rx: true }))}${D.map(([d, cap]) => fig(cap, panel({ order: moment(), view: "sit", rx: true, design: d }))).join("")}</div></div>
<ul><li><b>A. Name, then pictures</b> (60 px). First line: the acting creature's picture, name, AP, and the round. Second line: the turns that follow, as pictures.</li>
<li><b>B. Now and Next</b> (58 px). Two lines with a name each. The later turns are pictures at the right end.</li>
<li><b>C. One line</b> (36 px). Pictures only. The acting creature is larger, with the gold ring.</li></ul>
<p><b>What is on it, in all three:</b> the ring's color is the side (green ally, red foe, gold acting), as in the Order tab. <b>R?</b> on a picture: that creature has a Reaction waiting. A number on a picture: a squad, one turn. The gold rule with "Round 3": the round ends there. "+2": turns that did not fit.</p>
<p><b>What is left to the Order tab:</b> initiative numbers, Strikes, movement left, the other creatures' AP, hidden and targeted marks, Swap, Next, and all the GM's buttons.</p>
<p><b>Clicks.</b> A picture selects that creature and moves the view to it, as its row in the Order tab does. The acting creature's line (in C: the round) opens the Order tab. Try both: the tabs work too. Nothing in the glance changes size or place on a click.</p>`)}
${section("states", "2. Each glance in other moments", `
${trio("4 creatures, Aveline acts", d => ({ order: mkOrder(FOUR, "a", { ap: 2, canAct: true }), view: "tgt", design: d }))}
${trio("11 creatures: a squad of 4 Goblin Sneaks, Kaela acts first in the round", d => ({ order: mkOrder(ALL, "k", { ap: 4 }), view: "tgt", design: d }), "The squad is one picture with a 4. A and C show the whole round. B shows two turns after Next and counts the rest.")}
${trio("The round's last turn: the squad acts, round 3 comes next", d => ({ order: mkOrder(NINE, "g1", { ap: 3 }), view: "tgt", design: d }), "The round mark comes first, then the creatures that open round 3.")}
${trio("A creature whose name this player may not see (the Ogre Chieftain acts)", d => ({ order: mkOrder(NINE, "g", { ap: 2, flags: { g: { noName: true }, o: { noName: true } } }), view: "tgt", design: d }), "A and B write the side's word in the name's place. C never writes a name. Today the Order tab writes every name: see the open questions.")}
<div class="cmp"><h3>The GM, with a hidden Goblin Sneak (A)</h3><div class="row">${fig("The GM sees the squad of 3; the hidden one is in it", panel({ order: mkOrder(NINE, "o", { gm: true, flags: { g2: { hidden: true }, a: { rxw: true } } }), view: "init", rx: false, design: "a" }))}${fig("A player: the squad counts 2", panel({ order: mkOrder(NINE.filter(x => x !== "g2"), "o", { flags: { a: { rxw: true } } }), view: "init", design: "a" }))}</div>
<p class="after">The glance is the same for the GM and the players, less what a player may not see. The GM's Prev, Reset and End stay in the Order tab, open here.</p></div>
<div class="cmp"><h3>While the Order tab is open</h3><p>The glance stays (the two pictures above). It repeats the list's first rows, and in return nothing above the HUD moves when a tab is clicked. Hiding it then would save no room: the panels above would have to come down and go up again.</p></div>
<div class="cmp"><h3>No token selected: the party strip</h3><div class="row">${fig("Today (I8 A): the Order list is already at the right of the cards", `<div class="demo"><div class="crop" style="width:640px">${strip(moment(), null)}</div>${res}</div>`)}${fig("With the glance on top (A)", `<div class="demo"><div class="crop" style="width:640px">${strip(moment(), "a")}</div>${res}</div>`)}</div>
<p class="after">Here the pane has one tab, Order, always open. The glance only repeats it. <b>My pick: no glance on the party strip.</b></p></div>
<div class="cmp"><h3>A narrow pane (200 px)</h3><div class="row">${D.map(([d, cap]) => fig(cap, `<div class="demo"><div class="crop" style="width:200px">${hud({ hot: false, w: 418, order: moment(), view: "sit", rx: true, design: d, paneW: 200 })}</div>${res}</div>`)).join("")}</div>
<p class="after">The pane is 298 px on any screen 1000 px wide or more. Under that it shrinks to 200 px and the glance shows fewer pictures. B loses the later turns.</p></div>
<div class="cmp"><h3>When there is no glance</h3><ul><li>Out of combat: no area, nothing above the HUD moves.</li><li>"Turn order: At the top of the screen": the strip shows the order, so no glance.</li><li>Before Begin (Prep): no glance. Nobody acts yet, and the Order tab opens by itself when the other two are empty.</li><li>The HUD folded to its 44 px line: no glance.</li></ul></div>`)}
${section("up", "3. What stands above the HUD and has to move up", `<p>The Reaction stack, the floating Turn dock and the callouts all sit 8 px above the HUD's top, at its right end. That is the glance's place. The picture uses glance A.</p>
<div class="modes">${seg("move", "The glance and what is above", [["today", "Today"], ["over", "Glance, nothing moved"], ["up", "Glance, moved up"]], "today")}${seg("chat", "What is above the HUD", [["open", "Reaction stack"], ["call", "Callout"], ["closed", "Dock and stack"]], "open")}</div>
${scene2()}
<p>With the chat open the Turn dock is on the chat's input, so only the stack or a callout is above the HUD. With the chat closed ("Dock and stack") the dock floats there and the stack sits on it.</p>
<p><b>How they find the top today.</b> Most read the box of <code>.twod12-hud</code>. Two ways to build the glance:</p>
<ul><li><b>Inside that box</b> (the HUD becomes 60 px taller): every reader moves up by itself, across the whole width. The toolbox, the zone tooltip and the roll tally lose 60 px at the left and the middle too, where nothing is in the way. The HUD's fixed 172 px and its popovers' math would need a second look.</li>
<li><b>Outside the box, standing on it (my pick, as drawn):</b> the HUD's box does not change. <code>hud.mjs</code> gains one function, "the top of the HUD between these two x", which answers the glance's top over the pane and the HUD's top elsewhere. The readers below call it. Only what is really above the pane moves.</li></ul>
<div class="tblw"><table class="t"><thead><tr><th>Element</th><th>Where</th><th>How it finds the top today</th><th>In the glance's way?</th><th>With the glance</th></tr></thead><tbody>${MOVES.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`)}
${section("pick", "4. My pick, and what each is bad at", `
<ul><li><b>A (pick).</b> Bad at: the next creature has no name, only its picture, so four Goblin Sneaks outside a squad look the same. It is the tallest, 60 px: the stack and the callouts lose that much map.</li>
<li><b>B.</b> Bad at: room. Two names leave place for three or four later turns, and at 200 px for none. It is as tall as A and shows less.</li>
<li><b>C.</b> Bad at: names. A player has to know every picture. The acting creature's AP are not shown. It is the smallest, 36 px, and fits the most turns.</li></ul>
<p>If the height matters more than the name, C is the one. I would not build B.</p>
<h3>Decisions (answer "G1: A, G2: A ...")</h3>
<ul><li><b>G1. The design.</b> A, B or C. Pick: A.</li>
<li><b>G2. While the Order tab is open.</b> A the glance stays; B it hides. Pick: A.</li>
<li><b>G3. The party strip.</b> A no glance; B the glance on top of the Order pane. Pick: A.</li>
<li><b>G4. A click on a picture.</b> A select and move the view (the Order row's click); B only light the token on the map. Pick: A.</li>
<li><b>G5. The acting creature's AP.</b> A shown; B left to the Order tab. Pick: A.</li>
<li><b>G6. How the panels above move.</b> A only those above the pane (one new function); B the whole HUD box grows. Pick: A.</li></ul>`)}`;
const JS = `(() => {
  const root = document.documentElement, st = { look: "modern", theme: "dark" };
  const q = new URLSearchParams(location.search); st.look = q.get("look") || st.look; st.theme = q.get("theme") || st.theme;
  const IMG = __IMG__, NAMES = __NAMES__;
  for (const i of document.querySelectorAll("img[data-img]")) i.src = IMG[i.dataset.img];
  const s1 = document.querySelector(".scene"), s2 = document.querySelector(".scene2");
  if (q.get("mode")) s1.dataset.mode = q.get("mode"); if (q.get("move")) s2.dataset.move = q.get("move"); if (q.get("chat")) s2.dataset.chat = q.get("chat");
  const paint = () => {
    for (const el of [root, document.body]) { el.classList.toggle("theme-dark", st.theme === "dark"); el.classList.toggle("theme-light", st.theme === "light"); }
    root.classList.toggle("look-classic", st.look === "classic");
    for (const b of document.querySelectorAll("[data-set]")) b.setAttribute("aria-pressed", String(st[b.dataset.set] === b.dataset.v));
    for (const b of document.querySelectorAll(".modes [data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === s1.dataset.mode));
    for (const b of document.querySelectorAll(".modes [data-move]")) b.setAttribute("aria-pressed", String(b.dataset.move === s2.dataset.move));
    for (const b of document.querySelectorAll(".modes [data-chat]")) b.setAttribute("aria-pressed", String(b.dataset.chat === s2.dataset.chat));
    const g = s2.querySelector(".at-a .h3-glance"); if (g && g.offsetHeight) s2.style.setProperty("--gh", g.offsetHeight + "px");
  };
  const openTab = (side, k) => { if (!side || !side.querySelector('.h3-rt[data-rtab="' + k + '"]')) return; side.dataset.rtab = k; side.querySelectorAll(".h3-rt").forEach(b => b.setAttribute("aria-selected", String(b.dataset.rtab === k))); };
  const say = (el, t) => { const r = el.closest(".demo")?.querySelector(":scope > .demo-res"); if (r) r.textContent = t; };
  document.addEventListener("click", ev => {
    const s = ev.target.closest("[data-set]");
    if (s) { st[s.dataset.set] = s.dataset.v; return paint(); }
    const m = ev.target.closest(".modes button");
    if (m) { if (m.dataset.mode) s1.dataset.mode = m.dataset.mode; if (m.dataset.move) s2.dataset.move = m.dataset.move; if (m.dataset.chat) s2.dataset.chat = m.dataset.chat; return paint(); }
    const p = ev.target.closest(".h3-glance .gl-p");
    if (p) { const hud = p.closest(".twod12-hud"), sc = p.closest(".screen");
      hud.querySelectorAll(".gl-p.sel").forEach(x => x.classList.remove("sel")); p.classList.add("sel");
      if (sc) { sc.querySelectorAll(".mk-tok.sel").forEach(x => x.classList.remove("sel")); sc.querySelector('.mk-tok[data-tok="' + p.dataset.id + '"]')?.classList.add("sel"); }
      return say(p, "Selects " + (p.getAttribute("aria-label") || "").split(",")[0] + " and moves the view to it."); }
    const o = ev.target.closest(".h3-glance .gl-open");
    if (o) { const hud = o.closest(".twod12-hud"); openTab(hud.querySelector(".h3-side"), "init"); return say(o, "The Order tab is open."); }
    const t = ev.target.closest(".h3-rt");
    if (t) return openTab(t.closest(".h3-side"), t.dataset.rtab);
  });
  for (const sc of document.querySelectorAll(".scroll")) sc.scrollLeft = Math.max(0, 1300 - sc.clientWidth);   // the HUD's right end in sight
  paint();
})();`.replace("__IMG__", JSON.stringify(Object.fromEntries(Object.entries(ART).map(([k, f]) => [k, dataUri(`${SYSP}art/${f}`)])))).replace("__NAMES__", JSON.stringify(Object.fromEntries(Object.entries(C).map(([k, c]) => [k, c.name]))));
const html = `<!doctype html>
<html lang="en" class="twod12-type theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: a glance at the turn order above the HUD</title>
<meta name="claude:search" content="Mockup for a tabletop RPG system on Foundry VTT: a small glance at the turn order standing on the token HUD's right pane, in three condensed designs, with the panels that must move up. A switch shows the Modern and Classic looks, dark and light.">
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
`.replace(/src="IMG:([a-z0-9]+)"/g, 'data-img="$1"');
if (/IMG:[a-z]/.test(html)) throw new Error("a picture's placeholder was left in the page");
fs.writeFileSync(path.join(HERE, "index.html"), html);
fs.writeFileSync(path.join(HERE, "hud-order-area.css"), `${GL_CSS}\n\n${CLASSIC_CSS}\n`);
if (/#[0-9a-f]{3,8}\b/i.test(GL_CSS)) throw new Error("a hex color in the proposed CSS");
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB | missing icons: ${[...missingIc].join(", ") || "none"} | missing css urls: ${missing}`);
