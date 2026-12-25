// Mockup: the pick windows (Lucas, 2026-12-25, with a screenshot of Heckle's "Against which of its targets?": "Mockup also for these types of
// windows"). A MOCKUP: nothing in foundry/twod12 changes.
//   node foundry/mockups/pick-windows/build.mjs   ->  index.html (one file: the stylesheets, the fonts and the pictures are inside it), pick-windows.css
// "Today" is the live code: pickwindow.mjs pickOne / pickConfirm are called with each caller's own arguments (the test hook __twod12Pick hands
// back the model, pickWindowHtml draws it). Option A is the live HUD (hudview.mjs tokenBarHtml) with the live pick bar (pickbar.mjs pickBarHtml).
// What the mockup adds: the compact frame (askWin, the pw-ask classes in ASK_CSS), the map's stand-in and the page.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href, SYSP = fileURLToPath(SYS);
const deepClone = o => JSON.parse(JSON.stringify(o ?? null));
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, DialogV2: {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } }, sheets: {}, handlebars: {} }, utils: { deepClone, escapeHTML: s => String(s), setProperty() {}, getProperty: (o, k) => k.split(".").reduce((a, b) => a?.[b], o), debounce: f => f, mergeObject: (a, b) => ({ ...a, ...b }), randomID: () => "id" }, abstract: {}, data: { fields: {} }, documents: {}, canvas: {} };
globalThis.CONFIG = { TextEditor: { enrichers: [] }, statusEffects: [], time: {}, Canvas: {} };
globalThis.game = { settings: { get: () => false, register() {} }, user: { isGM: true, id: "gm", targets: new Set(), getFlag: () => undefined }, users: [], combat: null, combats: [], items: [], actors: [], messages: { contents: [] }, packs: new Map(), i18n: { localize: k => k }, time: { worldTime: 0 }, socket: { emit() {} } };
globalThis.Hooks = { on() {}, once() {}, call() {}, callAll() {} };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.canvas = { tokens: { placeables: [], controlled: [] }, scene: null };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "Token", "TokenDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;
const PW = await import(SYS + "module/pickwindow.mjs"), PB = await import(SYS + "module/pickbar.mjs"), HV = await import(SYS + "module/hudview.mjs");
const { FREQ_COLORS } = await import(SYS + "module/config.mjs");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* Font Awesome is not in the repository: the older mockups' drawings stand in (npc-hud-icons.mjs), and a few of this mockup's own. */
const EXTRA = { crosshairs: ["0 0 24 24", "M12 2v4M12 18v4M2 12h4M18 12h4M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 2.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"],
  bullseye: ["0 0 24 24", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2.4a6.6 6.6 0 1 1 0 13.2 6.6 6.6 0 0 1 0-13.2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],
  bolt: ["0 0 24 24", "M13.5 2L5 13.5h5.5L9.5 22 19 10h-6z"] };
const missingIc = new Set();
const FA = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => { const d = ICONS[n] ?? EXTRA[n]; if (!d) { missingIc.add(n); return m; }
  return `<i class="${rest.trim()} mk-fa"${attrs}><svg class="ic" viewBox="${d[0]}" aria-hidden="true"><path d="${d[1]}"/></svg></i>`; });

/* ------------------------------------------------------------------ the creatures (the system's own art) */
const ART = { tobin: "pcs/tobin.png", durgan: "pcs/durgan.png", kaela: "pcs/kaela.webp", ogre: "npcs/ogre-chieftain.png", goblin: "npcs/goblin-sneak.png", orc: "npcs/orc-warrior.png", sylwen: "pcs/sylwen.webp" };
const IMG = Object.fromEntries(Object.keys(ART).map(k => [k, `IMG:${k}`]));   // each picture is in the page once (the script sets every src)

/* ------------------------------------------------------------------ a Foundry window's frame (Foundry's own, a stand-in) */
const win = (title, cls, inner, w) => `<div class="application twod12 ${cls} themed theme-dark" style="width:${w}px"><header class="window-header"><h1 class="window-title">${esc(title)}</h1><span class="header-control mk-x" aria-hidden="true">&times;</span></header><section class="window-content">${inner}</section></div>`;
const again = '<p class="demo-res" aria-live="polite"><span></span> <button type="button" data-again>Ask again</button></p>';
const demo = (html, cls = "") => `<div class="demo ${cls}">${html}${again}</div>`;
const fig = (cap, html, cls = "") => `<figure class="${cls}"><figcaption>${cap}</figcaption>${html}</figure>`;

/* ------------------------------------------------------------------ TODAY: the live pick window, each caller's own arguments */
let cap = null; globalThis.__twod12Pick = o => { cap = o; return null; };
/** res: what each answer does, by its key (the page's result line). */
async function today(fn, o, res = {}) {
  cap = null; await PW[fn](o);
  const cls = `classwin pickwin${cap.compact ? " pw-compact" : ""}${cap.tone === "warn" ? " pw-warn" : ""}`;
  let h = `<div class="cw">${PW.pickWindowHtml(cap.model())}</div>`;
  h = h.replace(/data-k="([^"]*)"/g, (m, k) => `${m} data-res="${esc(res[k] ?? "")}"`).replace(/data-cancel/g, `data-cancel data-res="${esc(res.__cancel ?? "Cancelled: nothing changes.")}"`).replace(/data-confirm/g, `data-confirm data-res="${esc(res.__ok ?? "")}"`);
  return demo(win(cap.title, cls, FA(h), cap.width ?? (cap.compact ? 420 : 640)));
}

/* ------------------------------------------------------------------ THE PROPOSAL: the compact frame */
/**
 * What pickwindow.mjs would gain (pure). m = { title (the window's bar: the name, once), q (the line that says what the choice does), note (a
 * quiet second line), opts: [{ k, l, sub, tag, img, num, hideName, off, res }], cols (2: two columns), main: { label, res } (a confirmation's
 * button), tone ("warn": the main button breaks a rule), cancel (the way out's word; false: none), w }.
 * The order is the HUD frame's (sitframe.mjs askHtml): the sentence, the options, then one row with the main button at the left and the way out at
 * its right end.
 */
function askWinHtml(m) {
  const row = (o, n) => { const num = String(o.num ?? n + 1), name = o.hideName ? "" : o.l;
    return `<button type="button" class="pa-opt${o.img ? " pa-cr" : ""}" data-k="${esc(o.k)}" data-res="${esc(o.res ?? "")}"${o.img && !name ? ` aria-label="Creature ${esc(num)}"` : ""}${o.off ? " disabled" : ""}>`
      + (o.img ? `${PB.creatureRowHtml({ id: "", img: o.img, hideName: true }).match(/<img[^>]*>/)[0]}${o.num !== undefined || o.hideName ? `<b class="n">${esc(num)}</b>` : ""}` : "")
      + (name || o.sub ? `<span class="pa-tx">${name ? `<span class="pa-t">${esc(name)}</span>` : ""}${o.sub ? `<span class="pa-s">${esc(o.sub)}</span>` : ""}</span>` : "")
      + (o.tag ? `<span class="pw-otag${PW.costCls(o.tag)}">${esc(o.tag)}</span>` : "") + "</button>"; };
  const list = m.opts?.length ? `<div class="pa-list${m.cols === 2 ? " c2" : ""}${m.opts.every(o => o.hideName) ? " nonames" : ""}">${m.opts.map(row).join("")}</div>` : "";
  const go = m.main ? `<button type="button" class="cw-btn primary pa-go" data-confirm data-res="${esc(m.main.res ?? "")}">${esc(m.main.label)}</button>` : "";
  const give = m.cancel === false ? "" : `<button type="button" class="cw-btn pa-give" data-cancel data-res="${esc(m.cancelRes ?? "Cancelled: nothing changes.")}">${esc(m.cancel ?? "Cancel")}</button>`;
  return `<div class="cw"><div class="pa-body"><p class="pa-q">${m.q}</p>${m.note ? `<p class="pa-note">${m.note}</p>` : ""}${list}</div><footer class="pa-foot">${go}<span class="pa-sp"></span>${give}</footer></div>`;
}
const askWin = m => demo(win(m.title, `classwin pickwin pw-ask${m.tone === "warn" ? " pw-warn" : ""}`, askWinHtml(m), m.w ?? 320));

const P = ".twod12-type .application.pickwin.pw-ask";
const ASK_CSS = `/* The compact pick window (mockup pick-windows): what items-dialogs.css would gain. Layout and --ui-* tokens only; both looks share it.
   The window's bar carries the name; the body opens with the sentence. Rules: a row's own border-bottom, none on the last row (the foot's rule
   closes the list). The foot's buttons are the window's own .cw-btn, so both looks already paint them. */
${P} .window-content { padding: 0; }
${P} .cw { display: flex; flex-direction: column; }
${P} .pa-body { padding: 10px 12px 9px; }
${P} .pa-q { margin: 0; font: 600 13.5px/1.35 var(--ui-font-body); color: var(--ui-ink); }
${P} .pa-q b { font-weight: 700; }
${P} .pa-note { margin: 2px 0 0; font: 400 12px/1.35 var(--ui-font-body); color: var(--ui-mute); }
${P} .pa-list { display: grid; grid-template-columns: minmax(0, 1fr); column-gap: 10px; margin: 6px 0 0; }
${P} .pa-list.c2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
${P} .pa-list.c2.nonames { grid-template-columns: repeat(4, minmax(0, 1fr)); }
${P} button.pa-opt { display: flex; align-items: center; justify-content: flex-start; gap: 8px; box-sizing: border-box; width: 100%; height: auto; min-height: 32px; margin: 0; padding: 4px 6px; border: 0; border-bottom: 1px solid var(--ui-hairline); border-radius: 0; background: transparent; box-shadow: none; color: var(--ui-ink); font: 600 13px/1.25 var(--ui-font-body); text-align: left; white-space: normal; cursor: pointer; }
${P} .pa-list:not(.c2) > button.pa-opt:last-child, ${P} .pa-list.c2:not(.nonames) > button.pa-opt:is(:last-child, :nth-last-child(2):nth-child(odd)), ${P} .pa-list.nonames > button.pa-opt:nth-last-child(-n+4):nth-child(4n+1), ${P} .pa-list.nonames > button.pa-opt:nth-last-child(-n+4):nth-child(4n+1) ~ button.pa-opt { border-bottom-color: transparent; }
${P} button.pa-opt:is(:hover, :focus-visible, .hover):not(:disabled) { outline: 2px solid var(--ui-btn-primary-bg); outline-offset: -2px; background: var(--ui-hover); }
${P} button.pa-opt:disabled { color: var(--ui-faint); cursor: default; }
${P} button.pa-opt img { flex: none; display: block; width: 24px; height: 24px; margin: 0; box-sizing: border-box; object-fit: cover; border: 1px solid var(--ui-btn-secondary-border); }
${P} button.pa-opt .n { flex: none; min-width: 8px; font-weight: 700; color: var(--ui-gold); }
${P} .pa-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
${P} .pa-t { overflow-wrap: anywhere; }
${P} .pa-s { font: 400 11.5px/1.3 var(--ui-font-body); color: var(--ui-mute); }
${P} .pa-foot { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-top: 1px solid var(--ui-border); }
${P} .pa-sp { flex: 1; }
${P} .pa-foot .cw-btn { min-width: 0; min-height: 28px; margin: 0; padding: 3px 14px; font-size: 13px; }
${P} .pa-foot .cw-btn.pa-give { color: var(--ui-mute); font-weight: 400; }
/* Classic: paint only (look-classic.css). The rows stay flat lines, as the HUD's creature rows do there. */
html.look-classic ${P.replace(".twod12-type ", "")} button.pa-opt { background: transparent; border-radius: 0; box-shadow: none; color: var(--ui-ink); }
html.look-classic ${P.replace(".twod12-type ", "")} button.pa-opt:is(:hover, :focus-visible, .hover):not(:disabled) { outline-color: var(--cl-brz-hi); filter: none; }
html.look-classic ${P.replace(".twod12-type ", "")} button.pa-opt img { border-color: var(--cl-brz); border-radius: 50%; }`;

/* ------------------------------------------------------------------ the HUD (live), with Kaela selected */
const st = (ap, o = {}) => ({ ap, label: `${ap} AP`, ...o });
const ln = (name, freq, stamps, o = {}) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, freq, fqColor: FREQ_COLORS[freq], dist: "", pools: "", sub: "", stamps, ...o });
const act = [ln("Basic Attack", "atwill", [st(1)], { dist: "Reach 1", pools: "V" }), ln("Heckle", "round", [{ ap: 2, label: "2R" }], { dist: "5 sq." })];
const cols = HV.FREQ_ORDER.map(k => ({ key: k, label: HV.FREQ_LABEL[k], fq: FREQ_COLORS[k], lines: act.filter(l => l.freq === k) })).filter(c => c.lines.length);
const defs = [{ key: "ad", word: "AD", label: "AD", value: 13, tip: "" }, { key: "wd", word: "WD", label: "WD", value: 13, tip: "" },
  ...[["body", "Body", "Bo", "+1"], ["mind", "Mind", "Mi", "+1"], ["appeal", "Appeal", "Ap", "+3"], ["instinct", "Instinct", "In", "+2"]].map(([key, word, label, value]) => ({ word, label, value, hud: "attr", data: { key } }))];
const hudModel = () => ({ h3: true, basicGroups: [], npc: false, name: "Kaela", img: IMG.kaela, sub: "Elf Rogue 1", guard: 0,
  bars: [{ name: "Vigor", cls: "v", left: 20, max: 20, nl: 0 }, { name: "Resolve", cls: "r", left: 12, max: 16, nl: 0 }],
  surge: { value: 2, log: [] }, meta: { speed: 6, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 1 }, conds: [], defs,
  tabs: HV.HUD_TABS_PC.filter(([k]) => k !== "spell").map(([k, label]) => ({ k, label })), tab: "act", cols,
  right: { view: "sit", extras: [], tiles: [{ hand: "main", name: "Rapier", grip: "Main", group: "swords" }, { hand: "off", name: "Free (Fists)", grip: "Off", free: true }] } });
/** The HUD; with a question, as pickbar.mjs pickBar() places it and hud.mjs syncSide() marks the tab. o: pickBarHtml's argument; res: { id: text }. */
function hud(o, res = {}) {
  let h = HV.tokenBarHtml(hudModel());
  if (o) {
    const bar = PB.pickBarHtml(o).replace(/data-id="([^"]*)"/g, (m, id) => `${m} data-res="${esc(id === "__cancel" ? "Cancelled: nothing changes." : res[id] ?? "")}"`);
    if (!/<div class="([^"]*\b)?hb-ask\b[^"]*"><\/div>/.test(h)) throw new Error("the HUD's Situational slot (.hb-ask) was not found empty");
    h = h.replace(/(<div class="(?:[^"]*\b)?hb-ask\b[^"]*">)<\/div>/, `$1<div class="twod12-linebar twod12-pickbar in-hud in-side">${bar}</div></div>`);
    if (!/class="h3-side/.test(h)) throw new Error("the HUD's side (.h3-side) was not found");
    h = h.replace(/class="h3-side([^"]*)"/, 'class="h3-side$1 has-sit has-any has-urg" data-rtab="sit"').replace(/class="((?:[^"]*\s)?h3-sit)((?:\s[^"]*)?)"/, 'class="$1$2 on urg"');
  }
  return FA(`<div class="twod12-hud floating is-bar${o ? " asking-side" : ""}"><div class="hud-players"></div><div class="hud-main">${h}</div><div class="hud-ask"></div><div class="hud-hot"></div></div>`);
}
/** The Situational panel alone: the whole HUD is drawn and the frame shows its right end. */
const panel = (o, res) => demo(`<div class="crop">${hud(o, res)}</div>`, "demo-hud");

/* ------------------------------------------------------------------ kind 1: the two questions */
const HK = { T: { k: "0", l: "Tobin", img: IMG.tobin }, D: { k: "1", l: "Durgan", img: IMG.durgan } };
const hkRes = { 0: "Great Sweep is Doomed against Tobin. The Ogre Chieftain is Riled 1 (1 round).", 1: "Great Sweep is Doomed against Durgan. The Ogre Chieftain is Riled 1 (1 round)." };
const hkToday = () => today("pickOne", { title: "Heckle (Doomed)", name: "Heckle (Doomed)", icon: "fa-crosshairs", text: "Against which of its targets?", options: [HK.T, HK.D].map(t => ({ k: t.k, l: t.l })) }, hkRes);   // inline.mjs handleEffect
const hkBar = { icon: "fa-crosshairs", text: '<b>Heckle</b> <span class="lb-tag">Ogre Chieftain</span>: Great Sweep is Doomed against which target?', options: [HK.T, HK.D].map((t, n) => ({ id: t.k, label: t.l, img: t.img, num: n + 1 })) };
const hkWin = () => askWin({ title: "Heckle", q: "Ogre Chieftain's Great Sweep is Doomed against which target?", opts: [HK.T, HK.D].map(t => ({ ...t, res: hkRes[t.k] })) });
const FIVE = [["Orc Warrior", "orc"], ["Goblin Sneak 1", "goblin"], ["Goblin Sneak 2", "goblin"], ["Goblin Sneak 3", "goblin"], ["Goblin Sneak 4", "goblin"]].map(([l, a], n) => ({ k: String(n), l, img: IMG[a], num: n + 1 }));
const qsRes = hide => Object.fromEntries(FIVE.map(t => [t.k, `Quick Study is aimed at ${hide ? `creature ${t.num}` : t.l}: Kaela's next Action this turn rolls against its lowest Defense.`]));
const qsToday = hide => today("pickOne", { title: "Quick Study", name: "Quick Study", icon: "fa-crosshairs", text: "Against which target?", options: FIVE.map(t => ({ k: t.k, l: t.l })) }, qsRes(hide));   // automation.mjs
const qsBar = hide => ({ icon: "fa-crosshairs", text: "<b>Quick Study</b>: Lowest Defense of which creature?", options: FIVE.map(t => ({ id: t.k, label: t.l, img: t.img, num: t.num, hideName: hide })) });
const qsWin = hide => askWin({ title: "Quick Study", q: "Lowest Defense of which creature?", note: "Your next Action this turn rolls against it.", cols: 2, w: 360, opts: FIVE.map(t => ({ ...t, hideName: hide, res: qsRes(hide)[t.k] })) });
const trio = (cap, a, b, c, notes) => `<div class="cmp"><h3>${cap}</h3><div class="row">${fig("Today", a, "f-today")}${fig("A. In the HUD's Situational tab", b, "f-a")}${fig("B. A compact window", c, "f-b")}</div>${notes ? `<p class="after">${notes}</p>` : ""}</div>`;

/* the screen: a stand-in map (the tokens, the marks a pick draws on them), the HUD under it, the window where Foundry opens it */
const tok = (key, name, x, y, o = {}) => `<button type="button" class="mk-tok${o.big ? " big" : ""}${o.pick !== undefined ? " cand" : ""}" style="left:${x}px;top:${y}px"${o.pick !== undefined ? ` data-row="${o.pick}" data-res="${esc(hkRes[o.pick])}"` : " tabindex=\"-1\""} aria-label="${esc(name)}"><img src="${IMG[key]}" alt="">${o.pick !== undefined ? `<i class="ring" aria-hidden="true"></i><b class="pin" aria-hidden="true">${Number(o.pick) + 1}</b>` : ""}<span>${esc(name)}</span></button>`;
const scene = async () => `<div class="demo scene" data-mode="a"><div class="scroll"><div class="screen">
<div class="mk-map">${tok("ogre", "Ogre Chieftain", 560, 60, { big: true })}${tok("tobin", "Tobin", 490, 130, { pick: 0 })}${tok("durgan", "Durgan", 700, 130, { pick: 1 })}${tok("kaela", "Kaela", 280, 200)}</div>
<div class="at-today">${(await hkToday()).replace(/^<div class="demo ">|<p class="demo-res"[\s\S]*$/g, "")}</div>
<div class="at-b">${hkWin().replace(/^<div class="demo ">|<p class="demo-res"[\s\S]*$/g, "")}</div>
<div class="hud-asking">${hud(hkBar, hkRes)}</div><div class="hud-idle">${hud(null)}</div>
</div></div>${again}</div>`;

/* ------------------------------------------------------------------ kind 2: one thing from a list */
const reloadToday = () => today("pickOne", { title: "Reload", name: "Reload", sub: "Sylwen", icon: "fa-bullseye", text: "Which weapon do you reload?", options: [{ k: "0", l: "Hand Crossbow" }, { k: "1", l: "Durgan's Crossbow" }] },
  { 0: "Sylwen rolls Reload for the Hand Crossbow.", 1: "Sylwen rolls Reload for Durgan's Crossbow." });   // inline.mjs, the Reload button
const reloadWin = () => askWin({ title: "Reload: Sylwen", q: "Which weapon do you reload?", opts: [
  { k: "0", l: "Hand Crossbow", sub: "Yours, main hand", res: "Sylwen rolls Reload for the Hand Crossbow." },
  { k: "1", l: "Crossbow", sub: "Durgan's, within Reach", res: "Sylwen rolls Reload for Durgan's Crossbow." }] });
const weaponWin = () => askWin({ title: "Basic Attack: Durgan", q: "Which weapon makes the attack?", opts: [
  { k: "0", l: "Nadziak", sub: "Main hand", res: "Basic Attack opens its roll window with the Nadziak." },
  { k: "1", l: "Handaxe", sub: "Off hand", res: "Basic Attack opens its roll window with the Handaxe." }] });
const handWin = () => askWin({ title: "Hand Crossbow: no free hand", q: "Durgan needs a free hand for the Hand Crossbow. Free one first?", opts: [
  { k: "0", l: "Drop the Shield", sub: "Drops to the ground in your square", tag: "0 AP", res: "The Shield is on the ground in Durgan's square; the Hand Crossbow is in hand." },
  { k: "1", l: "Drop the Nadziak", sub: "Drops to the ground in your square", tag: "0 AP", res: "The Nadziak is on the ground in Durgan's square; the Hand Crossbow is in hand." }] });
const MAST = [["Dirk", "Weapon"], ["Fire", "Path"], ["Evocation", "School"], ["Earth", "Path"], ["Conjuration", "School"], ["Water", "Path"]];
const masteryWin = () => askWin({ title: "Mastery: Ragde", q: "What gains 1 Mastery?", note: "One thing Ragde used in the encounter.", cols: 2, w: 360,
  opts: MAST.map(([l, sub], n) => ({ k: String(n), l, sub, res: `${l} gains 1 Mastery for Ragde.` })) });

/* ------------------------------------------------------------------ kind 3: confirmations */
const apToday = () => today("pickConfirm", { title: "Not enough AP", name: "Not enough AP", sub: "Smite", icon: "fa-bolt", tone: "warn", confirm: "Use it anyway", text: "<b>Durgan</b> has 1 AP and Smite costs 2." },
  { __ok: "Smite is used with 1 AP left: the AP go to 0.", __cancel: "Cancelled: Smite is not used." });   // combat.mjs
const apWin = () => askWin({ title: "Smite: not enough AP", q: "<b>Durgan</b> has 1 AP. Smite costs 2.", tone: "warn", main: { label: "Use it anyway", res: "Smite is used with 1 AP left: the AP go to 0." }, cancelRes: "Cancelled: Smite is not used." });
const turnWin = () => askWin({ title: "Smite: not your turn", q: "It is not <b>Durgan</b>'s turn.", tone: "warn", main: { label: "Use it anyway", res: "Smite is used outside Durgan's turn." }, cancelRes: "Cancelled: Smite is not used." });
const strikeWin = () => askWin({ title: "Basic Attack: 3 Strikes made", q: "<b>Durgan</b> already made 3 Strikes this turn.", tone: "warn", main: { label: "Use it anyway", res: "Basic Attack is used as a fourth Strike." }, cancelRes: "Cancelled: Basic Attack is not used." });
const removeWin = () => askWin({ title: "Remove Nadziak", q: "Remove <b>Nadziak</b> from Durgan's sheet?", main: { label: "Remove", res: "The Nadziak is gone from Durgan's sheet." }, cancelRes: "Cancelled: the Nadziak stays." });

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
  .bar { position: sticky; top: 0; z-index: 50; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 8px 16px; background: var(--ui-panel); border-bottom: 1px solid var(--ui-border); font-size: 13px; }
  .bar > b { font-weight: 600; margin-right: auto; }
  .seg { display: inline-flex; border: 1px solid var(--ui-border); border-radius: 4px; overflow: hidden; }
  .seg button { margin: 0; padding: 4px 10px; min-height: 28px; width: auto; border: 0; border-radius: 0; background: none; box-shadow: none; font: inherit; color: var(--ui-mute); cursor: pointer; }
  .seg button[aria-pressed="true"] { background: var(--ui-panel-2); color: var(--ui-ink); font-weight: 600; }
  main { padding: 6px 16px 40px; max-width: 1400px; margin: 0 auto; }
  main > h1 { font: 600 24px/1.2 "Source Serif 4", serif; margin: 14px 0 6px; border: 0; }
  main h2 { font: 600 18px/1.25 "Source Sans 3", sans-serif; margin: 0 0 4px; border: 0; }
  main h3 { font: 600 14px/1.3 "Source Sans 3", sans-serif; margin: 0 0 6px; color: var(--ui-ink); border: 0; }
  main p, main li { max-width: 780px; color: var(--ui-mute); margin: 0 0 10px; } main p b, main li b { color: var(--ui-ink); font-weight: 600; }
  main ul { padding-left: 18px; margin: 0 0 10px; } main li { margin-bottom: 4px; }
  main > section { scroll-margin-top: 50px; padding: 18px 0 8px; border-top: 1px solid var(--ui-border); margin-top: 14px; }
  .cmp { margin: 18px 0 0; } .cmp .row { display: flex; flex-wrap: wrap; gap: 14px 26px; align-items: flex-start; }
  .cmp p.after { margin: 8px 0 0; }
  figure { margin: 0; max-width: 100%; } figcaption { font-size: 12.5px; color: var(--ui-mute); margin: 0 0 5px; }
  .demo { max-width: 100%; }
  .demo-res { display: none; margin: 0; padding: 8px 10px; max-width: 420px; border-left: 2px solid var(--ui-rule-gold); color: var(--ui-ink); font-size: 13px; }
  .demo-res button { margin: 0 0 0 4px; padding: 0; width: auto; min-height: 0; border: 0; background: none; box-shadow: none; font: inherit; color: var(--ui-mute); text-decoration: underline; cursor: pointer; }
  .demo.done > .demo-res { display: block; }
  .demo.done:not(.demo-hud):not(.scene) > .application { display: none; }
  .demo.demo-hud.done > .demo-res { margin-top: 8px; }
  /* Foundry's window frame (its own CSS, not shipped in the repository): a stand-in */
  .application { position: relative; display: flex; flex-direction: column; max-width: 100%; border: 1px solid #000; border-radius: 6px; background: var(--ui-bg); color: var(--ui-ink); overflow: hidden; box-shadow: 0 0 10px rgba(0,0,0,.5); font-family: "Source Sans 3", sans-serif; font-size: 14px; }
  .application > .window-header { display: flex; align-items: center; gap: 8px; flex: 0 0 34px; padding: 0 10px; background: rgba(0,0,0,.5); color: #f0f0e0; }
  .application > .window-header .window-title { flex: 1; min-width: 0; margin: 0; font: 400 14px/1.2 "Source Sans 3", sans-serif; border: 0; color: inherit; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .application > .window-header .mk-x { opacity: .8; font-size: 17px; line-height: 1; padding: 0 2px; }
  .application > .window-content { display: block; overflow: hidden auto; }
  .application button { cursor: pointer; font-family: inherit; }
  i.mk-fa { display: inline-flex; width: 1.1em; height: 1em; align-items: center; justify-content: center; font-style: normal; }
  i.mk-fa svg { width: 1em; height: 1em; fill: currentColor; }
  /* the HUD laid in the page; the panel alone is the HUD's right end */
  .twod12-hud.floating { position: relative !important; left: auto !important; right: auto !important; bottom: auto !important; top: auto !important; transform: none !important; transition: none; width: 1240px; flex: none; }
  .crop { display: flex; justify-content: flex-end; overflow: hidden; width: 300px; max-width: 100%; border: 1px solid var(--ui-border); }
  .scroll { overflow-x: auto; width: fit-content; max-width: 100%; border: 1px solid var(--ui-border); }
  .screen { position: relative; width: 1264px; height: 590px; }
  .mk-map { position: absolute; inset: 0; background-color: #4d5648; background-image: linear-gradient(rgba(0,0,0,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.22) 1px, transparent 1px); background-size: 70px 70px; }
  body.theme-light .mk-map { background-color: #8d9485; }
  .mk-tok { position: absolute; width: 70px; height: 70px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; box-shadow: none; cursor: default; overflow: visible; }
  .mk-tok.big { width: 140px; height: 140px; }
  .mk-tok img { display: block; width: 100%; height: 100%; margin: 0; border: 2px solid #1b1b1b; border-radius: 50%; object-fit: cover; }
  .mk-tok span { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); white-space: nowrap; font: 600 12px/1.3 "Source Sans 3", sans-serif; color: #fff; text-shadow: 0 0 3px #000, 0 0 3px #000; }
  .mk-tok .ring, .mk-tok .pin { display: none; }
  .scene[data-mode="a"]:not(.done) .mk-tok.cand { cursor: pointer; }
  .scene[data-mode="a"]:not(.done) .mk-tok.cand .ring { display: block; position: absolute; inset: -7px; border: 3px solid #c9a24a; border-radius: 50%; box-shadow: 0 0 0 5px rgba(201,162,74,.25); }
  .scene[data-mode="a"]:not(.done) .mk-tok.cand:is(:hover, .hot, :focus-visible) .ring { border-color: #fff0b0; box-shadow: 0 0 0 7px rgba(255,240,176,.4); }
  .scene[data-mode="a"]:not(.done) .mk-tok.cand .pin { display: block; position: absolute; right: -9px; top: -9px; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 10px; background: #1b1b1b; border: 1px solid #c9a24a; color: #f0d68a; font: 700 12px/18px "Source Sans 3", sans-serif; text-align: center; }
  .screen .twod12-hud.floating { position: absolute !important; left: 12px !important; bottom: 10px !important; }
  .screen .at-today, .screen .at-b { position: absolute; left: 50%; top: 96px; transform: translateX(-50%); z-index: 5; }
  .scene:not([data-mode="today"]) .at-today, .scene:not([data-mode="b"]) .at-b, .scene.done .at-today, .scene.done .at-b { display: none; }
  .scene[data-mode="a"]:not(.done) .hud-idle, .scene:not([data-mode="a"]) .hud-asking, .scene.done .hud-asking { display: none; }
  .scene > .demo-res { margin-top: 8px; }
  .modes { margin: 0 0 8px; }
  * { animation: none !important; }
  @media (max-width: 600px) { main { padding: 6px 10px 30px; } }
  /* ---- THE PROPOSAL ---- */
${ASK_CSS}`;

/* ------------------------------------------------------------------ the page */
const section = (id, title, body) => `<section id="${id}"><h2>${title}</h2>${body}</section>`;
const BODY = `<h1>Pick windows</h1>
<p>A mockup: nothing is built. Every "Today" on this page is drawn by the system's own code with the caller's own words. Each choice can be clicked: the line that replaces it says what the answer does.</p>
<p>The system opens a pick window from about 50 places. They are three kinds, and each kind gets one treatment.</p>
<p><b>My pick: A for a creature, the compact window for the other two.</b> A creature is on the map, so the question belongs where the map stays visible and the token itself can be clicked.</p>
${section("k1", "1. Pick a creature", `<p>Two callers: Heckle's "Against which of its targets?" (the screenshot) and "Against which target?" for an Effect aimed at one target of an Action. Every other question about a creature (Judge, Point Out, Tend, the Push) is already asked in the HUD's Situational tab.</p>
<ul><li><b>A.</b> The same place as the others: the Situational tab. The sentence names the Action and what the choice does. Each creature is a row with its token's picture and a number, and the same number is on its token. A click on the row or on the token answers.</li>
<li><b>B.</b> Still a window, 320 wide in the place of 640: the name once, the sentence, a row a creature with its picture.</li></ul>
<h3>On the screen: Kaela heckles the Ogre Chieftain's Great Sweep</h3>
<div class="modes"><span class="seg" role="group" aria-label="What is shown"><button type="button" data-mode="today" aria-pressed="false">Today</button><button type="button" data-mode="a" aria-pressed="true">A</button><button type="button" data-mode="b" aria-pressed="false">B</button></span></div>
${await scene()}
${trio("Two targets (Heckle)", await hkToday(), panel(hkBar, hkRes), hkWin())}
${trio("Five targets (Quick Study after an Action with five targets)", await qsToday(false), panel(qsBar(false), qsRes(false)), qsWin(false),
    "A's tab holds two rows of names before it scrolls: with five named creatures Cancel is one row down (Escape cancels too). Judge with five enemies does the same today.")}
${trio("Five targets, for a player who may not see the enemies' names", await qsToday(true), panel(qsBar(true), qsRes(true)), qsWin(true),
    "Today's window writes the names the GM hid: both callers pass the token's name as it is. A shows picture and number, and the token on the map wears that number. B can show the same rows, but a window draws nothing on the map, so four goblins with one picture can't be told apart.")}`)}
${section("k2", "2. Pick one thing from a list", `<p>A weapon, an Action, a mode, what gains Mastery: about 25 callers. The window stays, in one compact frame: the name once (the window's bar), the question, then a row a choice. A row's second line says what tells the choices apart (whose, which hand, a state); a cost stands at its right as the cost chip. One click answers. Cancel is alone at the right end of the last row.</p>
<div class="cmp"><h3>Reload, two weapons</h3><div class="row">${fig("Today", await reloadToday(), "f-today")}${fig("Compact", reloadWin())}</div></div>
<div class="cmp"><h3>The same frame for other callers</h3><div class="row">${fig("\"Which weapon?\" (today its title is the question and nothing names the Action)", weaponWin())}${fig("No free hand: a choice with a cost", handWin())}${fig("Mastery: six choices in two columns", masteryWin())}</div></div>`)}
${section("k3", "3. Confirm", `<p>About 20 callers. The same frame with no list: the bar names what was asked for and why it stopped, the body is the fact, the button that goes ahead is at the left and Cancel at the right end, as in the HUD's questions. A button that breaks a rule of the game is red. One that doesn't keeps the plain fill.</p>
<div class="cmp"><h3>Not enough AP</h3><div class="row">${fig("Today", await apToday(), "f-today")}${fig("Compact", apWin())}</div></div>
<div class="cmp"><h3>The same frame for other callers</h3><div class="row">${fig("Not your turn", turnWin())}${fig("3 Strikes made", strikeWin())}${fig("Remove an item (no rule broken)", removeWin())}</div></div>`)}`;
const JS = `(() => {
  const root = document.documentElement, st = { look: "modern", theme: "dark" };
  try { const q = new URLSearchParams(location.search); st.look = q.get("look") || st.look; st.theme = q.get("theme") || st.theme; const m = q.get("mode"); if (m) document.querySelector(".scene").dataset.mode = m; } catch (e) {}
  const IMG = __IMG__;
  for (const i of document.querySelectorAll("img[data-img]")) i.src = IMG[i.dataset.img];
  const paint = () => {
    for (const el of [root, document.body, ...document.querySelectorAll(".application")]) { el.classList.toggle("theme-dark", st.theme === "dark"); el.classList.toggle("theme-light", st.theme === "light"); }
    root.classList.toggle("look-classic", st.look === "classic");
    for (const b of document.querySelectorAll("[data-set]")) b.setAttribute("aria-pressed", String(st[b.dataset.set] === b.dataset.v));
    const mode = document.querySelector(".scene").dataset.mode;
    for (const b of document.querySelectorAll("[data-mode]:not(.scene)")) b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
  };
  const reset = d => { d.classList.remove("done"); for (const x of d.querySelectorAll(".lb-cr.on")) { x.classList.remove("on"); x.removeAttribute("aria-pressed"); } };
  document.addEventListener("click", ev => {
    const s = ev.target.closest("[data-set]");
    if (s) { st[s.dataset.set] = s.dataset.v; return paint(); }
    const m = ev.target.closest(".modes [data-mode]");
    if (m) { const sc = document.querySelector(".scene"); sc.dataset.mode = m.dataset.mode; reset(sc); return paint(); }
    const a = ev.target.closest("[data-again]");
    if (a) return reset(a.closest(".demo"));
    const r = ev.target.closest("[data-res]"), d = r?.closest(".demo");
    if (!r || !d || r.disabled || d.classList.contains("done") || !r.dataset.res) return;
    if (r.classList.contains("mk-tok") && d.dataset.mode !== "a") return;
    d.classList.add("done");
    if (r.classList.contains("lb-cr")) { r.classList.add("on"); r.setAttribute("aria-pressed", "true"); }   // the chosen one's gold frame (R7, P5 A)
    d.querySelector(":scope > .demo-res span").textContent = r.dataset.res;
  });
  // the token under the mouse outlines its row, and the row its token (pickbar.mjs does both on the map)
  const hot = (ev, on) => {
    const t = ev.target.closest?.(".mk-tok.cand, .scene .lb-cr"); if (!t) return;
    const sc = t.closest(".scene"), id = t.dataset.row ?? t.dataset.id;
    sc.querySelector('.hud-asking .lb-cr[data-id="' + id + '"]')?.classList.toggle("hover", on && t.classList.contains("mk-tok"));
    sc.querySelector('.mk-tok[data-row="' + id + '"]')?.classList.toggle("hot", on);
  };
  document.addEventListener("mouseover", ev => hot(ev, true)); document.addEventListener("mouseout", ev => hot(ev, false));
  const sc = document.querySelector(".scene .scroll"); sc.scrollLeft = sc.scrollWidth;
  paint();
})();`.replace("__IMG__", JSON.stringify(Object.fromEntries(Object.entries(ART).map(([k, f]) => [k, dataUri(`${SYSP}art/${f}`)]))));
const html = `<!doctype html>
<html lang="en" class="twod12-type theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: pick windows</title>
<meta name="claude:search" content="Mockup of the small choice windows of a tabletop RPG system for Foundry VTT. It compares today's windows with a question asked in the token HUD and with one compact window frame, for picking a creature, picking from a list and confirming. A switch shows the Modern and Classic looks, dark and light.">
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
`.replace(/src="IMG:([a-z]+)"/g, 'src="data:," data-img="$1"');
if (/<link|src="(?!data:)|url\((?!["']?data:)/.test(html.replace(/<script>[\s\S]*<\/script>/, ""))) console.log("WARNING: the page still asks for a file outside itself");
fs.writeFileSync(HERE + "index.html", html);
fs.writeFileSync(HERE + "pick-windows.css", ASK_CSS + "\n");
console.log(`wrote index.html ${Math.round(html.length / 1024)} KB, pick-windows.css; urls not found: ${missing}; icons with no stand-in: ${[...missingIc].join(" ") || "none"}`);
