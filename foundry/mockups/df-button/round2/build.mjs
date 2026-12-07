// Mockup, round 2: the once-a-round extra damage button (Dirty Fighting) on the attack card, calibrated to Foundry (foundry-v0710.png).
// The cards are drawn by the system's own chatcards.mjs (attackCardHtml); "today" is v0.0.710's real markup (m.extras -> extrasRowHtml);
// each option swaps only the footer (one target) or the shared bar's right side (several targets).
// Usage (repo root): node foundry/mockups/df-button/round2/build.mjs && node foundry/mockups/df-button/round2/shoot.cjs
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../../twod12/", import.meta.url).href;
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u", isGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(SYS + "module/chatcards.mjs");
const V = CC.viewOf({ gm: true });
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const DMG = '<button type="button" class="cc-btn small primary" data-twod12="rollDamage"><i class="fa-solid fa-dice" aria-hidden="true"></i> Damage</button>';
const RE = '<button type="button" class="cc-icon" data-twod12="retargetAction" aria-label="Target the selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i></button>';

// the card of the screenshot: Tobin's Basic Attack, Tier 3, 26 vs AD 12, on the Grave Wisp
const row = (name, tier, total, dc = 13) => ({ uuid: "t-" + name, name, total, dc, dcLabel: "AD", d1: [5], d2: [7], boonFaces: [9], baneFaces: [], sources: [], mods: [{ v: 3, label: "Agility" }], tier, base: tier, crit: false, doubles: false });
const part = t => ({ parts: [{ pool: "B", t, sub: "Pi" }], riders: [] });
const outcomes = { 1: part("1d4!+4"), 2: part("1d4!+4"), 3: part("1d4!+4 + 1d4! + 2") };
const CF = await import(SYS + "module/config.mjs");
const traitsHtml = CF.traitChevrons(new Set(["arms", "melee", "weapon", "strike"]), { compact: true });
const base = { kind: "attack", name: "Basic Attack", freq: "atwill", cost: "1 AP", traitsHtml, hasDamage: true, outcomes, auto: CF.autoChip("gold") };
const extrasOf = ex => ex.map((e, i) => ({ once: "x" + i, effect: e, label: `+ ${e}` }));
const single = (tgt, ex = [], tier = 3, total = 26) => CC.attackCardHtml({ ...base, extras: extrasOf(ex), tline: { targets: "One creature", dist: "Weapon", names: [tgt] }, rows: [row(tgt, tier, total, 12)] }, V);
const many = (ex = []) => CC.attackCardHtml({ ...base, extras: extrasOf(ex), tline: { targets: "Two creatures", dist: "Weapon", names: ["Grave Wisp", "Goblin"] }, rows: [row("Grave Wisp", 3, 26, 12), row("Goblin", 2, 17)], shared: { d: [[5], [7], [9]], mod: 3 } }, V);
// Foundry's framed message (chatframe.mjs): the speaker's top line inside the card
const TOP = '<div class="tw-top"><span class="tw-who"><span class="mk-av" aria-hidden="true"></span><b>Tobin (level 1, Cheap Distraction)</b></span><span class="message-metadata"><time class="message-timestamp">16s ago</time><a aria-label="Delete"><i class="fa-solid fa-trash"></i></a></span></div>';
const framed = html => html.replace(/^(<div class="cc-card[^"]*">)/, `$1${TOP}`);

// the extra's button: data-twod12 / data-once as v0.0.710; cc-xbtn = the one new class (its quieter outline)
const xb = (e, i) => `<button type="button" class="cc-btn small cc-xbtn" data-twod12="rollDamageExtra" data-once="x${i}">+ ${esc(e)}</button>`;

const OPTIONS = {
  A: {
    title: "A. One row while it fits; else the buttons drop under the name as a pair, Damage keeps the right edge",
    css: `/* A: the foot wraps; the name keeps its width (so the buttons wrap rather than cut it); the buttons a right-aligned group, the extra left of Damage */
.twod12-type .twod12.chat.cc .cc-card .cc-foot.cc-xfoot { flex-wrap: wrap; row-gap: 4px; }
.twod12-type .twod12.chat.cc .cc-card .cc-foot.cc-xfoot .cc-ftgt { flex: 0 0 auto; max-width: calc(100% - 27px); }
.twod12-type .twod12.chat.cc .cc-card .cc-fbtns { flex: 0 1 auto; margin-left: auto; min-width: 0; display: flex; flex-wrap: wrap-reverse; justify-content: flex-end; gap: 4px 5px; }
/* the several-targets bar: the same, the dice keep the first line when the buttons don't fit beside them */
.twod12-type .twod12.chat.cc .cc-card .cc-shared.cc-xshared { flex-wrap: wrap; row-gap: 4px; }
.twod12-type .twod12.chat.cc .cc-card .cc-shared.cc-xshared .cc-shr { flex: 1 1 auto; min-width: 0; justify-content: flex-end; }
.twod12-type .twod12.chat.cc .cc-card .cc-shared.cc-xshared .cc-shr > * { margin-left: 0; }
.twod12-type .twod12.chat.cc .cc-card .cc-btn.cc-xbtn { background: transparent; }
.twod12-type .twod12.chat.cc .cc-card .cc-btn.cc-xbtn:hover { background: var(--ui-btn-secondary-hover); }`,
    foot: (names, ex) => `<div class="cc-foot cc-xfoot">${RE}<span class="cc-ftgt">${names}</span><span class="cc-fbtns">${ex.map(xb).join("")}${DMG}</span></div>`,
    xshared: true, shr: ex => `<span class="cc-fbtns">${ex.map(xb).join("")}${DMG}</span>`
  },
  B: {
    title: "B. Damage and the extra stacked: a right-aligned column of equal width",
    css: `/* B: the buttons a column, each as wide as the widest */
.twod12-type .twod12.chat.cc .cc-card .cc-fcol { flex: none; display: inline-grid; gap: 4px; }
.twod12-type .twod12.chat.cc .cc-card .cc-fcol .cc-btn { width: 100%; }
.twod12-type .twod12.chat.cc .cc-card .cc-btn.cc-xbtn { background: transparent; }
.twod12-type .twod12.chat.cc .cc-card .cc-btn.cc-xbtn:hover { background: var(--ui-btn-secondary-hover); }`,
    foot: (names, ex) => `<div class="cc-foot">${RE}<span class="cc-ftgt">${names}</span><span class="cc-fcol">${DMG}${ex.map(xb).join("")}</span></div>`,
    shr: ex => `<span class="cc-fcol">${DMG}${ex.map(xb).join("")}</span>`
  },
  C: {
    title: "C. The name on its line; under it a full-width row, Damage and each extra sharing the width",
    css: `/* C: the buttons' row under the name (or under the shared bar), the buttons share the width and wrap when a label needs it */
.twod12-type .twod12.chat.cc .cc-card .cc-foot.cc-xrow { flex-wrap: wrap; gap: 4px 5px; }
.twod12-type .twod12.chat.cc .cc-card .cc-foot.cc-xrow .cc-btn { flex: 1 1 0; white-space: nowrap; }
.twod12-type .twod12.chat.cc .cc-card .cc-shared + .cc-foot.cc-xrow { padding-bottom: 5px; border-bottom: 1px solid var(--ui-hairline); }
.twod12-type .twod12.chat.cc .cc-card .cc-btn.cc-xbtn { background: transparent; }
.twod12-type .twod12.chat.cc .cc-card .cc-btn.cc-xbtn:hover { background: var(--ui-btn-secondary-hover); }`,
    foot: (names, ex) => `<div class="cc-foot">${RE}<span class="cc-ftgt">${names}</span></div><div class="cc-foot cc-dfoot cc-xrow">${DMG}${ex.map(xb).join("")}</div>`,
    shr: () => "", after: ex => `<div class="cc-foot cc-dfoot cc-xrow">${DMG}${ex.map(xb).join("")}</div>`
  },
  D: {
    title: "D. One split button: the extra joined to Damage's left (A's wrapping)",
    css: `/* D: A's wrapping; Damage and its extras drawn as one control (the inner corners square, the extra's right border dropped) */
.twod12-type .twod12.chat.cc .cc-card .cc-foot.cc-xfoot { flex-wrap: wrap; row-gap: 4px; }
.twod12-type .twod12.chat.cc .cc-card .cc-foot.cc-xfoot .cc-ftgt { flex: 0 0 auto; max-width: calc(100% - 27px); }
.twod12-type .twod12.chat.cc .cc-card .cc-fsplit { flex: 0 1 auto; margin-left: auto; min-width: 0; display: flex; flex-wrap: wrap-reverse; justify-content: flex-end; row-gap: 4px; }
.twod12-type .twod12.chat.cc .cc-card .cc-shared.cc-xshared { flex-wrap: wrap; row-gap: 4px; }
.twod12-type .twod12.chat.cc .cc-card .cc-shared.cc-xshared .cc-shr { flex: 1 1 auto; min-width: 0; justify-content: flex-end; }
.twod12-type .twod12.chat.cc .cc-card .cc-shared.cc-xshared .cc-shr > * { margin-left: 0; }
.twod12-type .twod12.chat.cc .cc-card .cc-fsplit .cc-btn:not(:last-child) { border-top-right-radius: 0; border-bottom-right-radius: 0; border-right: 0; }
.twod12-type .twod12.chat.cc .cc-card .cc-fsplit .cc-btn:not(:first-child) { border-top-left-radius: 0; border-bottom-left-radius: 0; }
.twod12-type .twod12.chat.cc .cc-card .cc-btn.cc-xbtn { background: transparent; }
.twod12-type .twod12.chat.cc .cc-card .cc-btn.cc-xbtn:hover { background: var(--ui-btn-secondary-hover); }`,
    foot: (names, ex) => `<div class="cc-foot cc-xfoot">${RE}<span class="cc-ftgt">${names}</span><span class="cc-fsplit">${ex.map(xb).join("")}${DMG}</span></div>`,
    xshared: true, shr: ex => `<span class="cc-fsplit">${ex.map(xb).join("")}${DMG}</span>`
  }
};

const CASES = [
  { key: "none", label: "No extra (must be today's card)", ex: [], tgt: "Grave Wisp" },
  { key: "one", label: "One extra", ex: ["Dirty Fighting"], tgt: "Grave Wisp" },
  { key: "long", label: "A long name", ex: ["Never the Same Way Twice"], tgt: "Grave Wisp" },
  { key: "two", label: "Two extras", ex: ["Dirty Fighting", "Never the Same Way Twice"], tgt: "Grave Wisp" },
  { key: "longtgt", label: "Long target name, one extra", ex: ["Dirty Fighting"], tgt: "Goblin Sneak Skirmisher 3" },
  { key: "manynone", label: "Several targets, no extra (must be today's)", ex: [], many: true },
  { key: "many", label: "Several targets: the shared bar, one extra", ex: ["Dirty Fighting"], many: true },
  { key: "many2", label: "Several targets: the shared bar, two extras", ex: ["Dirty Fighting", "Never the Same Way Twice"], many: true }
];

const today = c => framed(c.many ? many(c.ex) : single(c.tgt, c.ex));
const render = (opt, c) => {
  let html = c.many ? many([]) : single(c.tgt, []);   // today's card without an extra, then the option's swap
  if (!c.ex.length) return framed(html);
  if (c.many) {
    const shr = /<span class="cc-shr">([\s\S]*?)<\/span><\/div>/;
    if (!shr.test(html) || !html.includes(DMG)) throw new Error("shared bar not found");
    if (opt.xshared) html = html.replace('<div class="cc-shared">', '<div class="cc-shared cc-xshared">');
    html = html.replace(shr, (m0, inner) => `<span class="cc-shr">${inner.replace(DMG, opt.shr(c.ex))}</span></div>${opt.after ? opt.after(c.ex) : ""}`);
  } else {
    const foot = /<div class="cc-foot">[\s\S]*?<span class="cc-ftgt">([\s\S]*?)<\/span>[\s\S]*?<\/div>/;
    if (!foot.test(html)) throw new Error("foot not found");
    html = html.replace(foot, (m0, names) => opt.foot(names, c.ex));
  }
  return framed(html);
};
for (const [k, opt] of Object.entries(OPTIONS)) {
  const same = CASES.filter(c => !c.ex.length).every(c => render(opt, c) === framed(c.many ? many([]) : single(c.tgt, [])) && render(opt, c) === today(c));
  console.log(`option ${k}: no extra identical to today's markup:`, same);
}

const wrap = h => `<div class="twod12 chat cc">${h}</div>`;
const SECS = [{ key: "T", title: "Today, v0.0.710 (built: option C of round 1)", r: c => today(c), css: "" }, ...Object.entries(OPTIONS).map(([key, o]) => ({ key, title: o.title, r: c => render(o, c), css: o.css }))];
const sections = [];
for (const theme of ["dark", "light"]) for (const s of SECS) {
  const rows = CASES.map(c => `<div class="case" data-case="${c.key}"><div class="lbl">${c.label}</div><div class="pair"><div class="frame w292" data-opt="${s.key}" data-case="${c.key}">${wrap(s.r(c))}</div><div class="frame w420" data-opt="${s.key}" data-case="${c.key}">${wrap(s.r(c))}</div></div></div>`).join("");
  sections.push(`<section class="opt theme-${theme} themed opt-${s.key}" id="${s.key}-${theme}"><h2>${s.title} <small>${theme}</small></h2>${s.css ? `<pre class="css">${esc(s.css)}</pre>` : ""}<div class="hdr"><span>292px (the chat sidebar, as the screenshot)</span><span>420px (popped out)</span></div>${rows}</section>`);
}
// each option's CSS scoped to its section here (one class more of specificity than it would have in cards-chat.css)
const scoped = Object.entries(OPTIONS).map(([k, o]) => o.css.replaceAll(".twod12-type .twod12.chat.cc", `.twod12-type .opt-${k} .twod12.chat.cc`)).join("\n");

const ref = `<section class="opt theme-dark themed ref" id="ref"><h2>Calibration: Lucas's screenshot (Foundry, v0.0.710) beside this page's "today" at the same scale</h2>
<div class="refpair"><figure><img src="../foundry-v0710.png" width="300" height="262" alt="v0.0.710 in Foundry"><figcaption>Foundry (the screenshot, 1:1)</figcaption></figure>
<figure><div class="frame w292" data-opt="ref" data-case="one">${wrap(today({ ex: ["Dirty Fighting"], tgt: "Grave Wisp" }))}</div><figcaption>this page, today's markup</figcaption></figure></div>
<p class="note">Two things make Foundry's card differ from round 1's page: the card is the whole message (chatframe.mjs: Foundry's box hidden, the speaker's line inside the card) about 292px wide in the sidebar, and Foundry's own <code>button { min-height }</code> (32px here) lifts every <code>.cc-btn</code> and <code>.cc-icon</code> from their 22px (cards-chat.css sets no <code>min-height: 0</code> on them). This page emulates the second with one page-only rule (<code>.fvtt button { min-height: 32px }</code>), measured from the screenshot.</p></section>`;

const page = `<!doctype html>
<html lang="en" class="twod12-type fvtt">
<head>
<meta charset="utf-8">
<title>Mockup, round 2: the extra damage button (Dirty Fighting)</title>
<link rel="stylesheet" href="../../../twod12/styles/system.css">
<link rel="stylesheet" href="../../../twod12/styles/theme.css">
<link rel="stylesheet" href="../../../twod12/styles/tokens.css">
<link rel="stylesheet" href="../../../twod12/styles/primitives.css">
<link rel="stylesheet" href="../../../twod12/styles/cards-chat.css">
<style>
  /* ---- the page only (not proposed) ---- */
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; background: #1b1916; }
  .opt { padding: 14px 16px 18px; background: var(--ui-bg, #2b2722); color: var(--ui-ink); }
  .opt h2 { font: 600 15px "Source Sans 3", sans-serif; margin: 0 0 8px; } .opt h2 small { font-weight: 400; opacity: .6; }
  pre.css { font: 10.5px/1.35 monospace; opacity: .7; margin: 0 0 10px; white-space: pre-wrap; max-width: 740px; }
  .hdr, .pair { display: grid; grid-template-columns: 292px 420px; gap: 24px; align-items: start; }
  .hdr { font: 11px monospace; opacity: .55; margin-bottom: 4px; }
  .case { margin-bottom: 12px; } .lbl { font: 11px monospace; opacity: .6; margin-bottom: 2px; }
  .frame.w292 { width: 292px; } .frame.w420 { width: 420px; }
  .refpair { display: flex; gap: 24px; align-items: flex-start; } figure { margin: 0; } figcaption { font: 11px monospace; opacity: .6; margin-top: 4px; }
  .note { max-width: 740px; font-size: 12.5px; opacity: .8; }
  /* Foundry's core button rule, as measured in foundry-v0710.png (the Damage button 32px tall) */
  .fvtt button { min-height: 32px; }
  /* Foundry's look-alikes: Font Awesome (stand-ins of the same width), the speaker's token image */
  .fa-solid { display: inline-block; font-style: normal; text-align: center; line-height: 1; }
  .fa-dice::before { content: "\\2684"; } .fa-dice { width: 1.25em; }
  .fa-crosshairs::before { content: "\\2316"; } .fa-crosshairs { width: 1em; font-size: 17px; }
  .fa-heart::before { content: "\\2665"; font-size: 1.25em; } .fa-diamond::before { content: "\\25C6"; }
  .fa-trash::before { content: "\\1F5D1"; font-size: 13px; filter: grayscale(1); }
  .mk-av { flex: none; width: 30px; height: 30px; border-radius: 50%; border: 1px solid var(--ui-rule-gold); background: var(--ui-btn-secondary-bg); }
  /* v0.0.710's shipped rule (cards-chat.css): the extras' line under the shared bar draws its rule */
  .twod12-type .twod12.chat.cc .cc-card .cc-shared + .cc-foot.cc-dfoot { padding-bottom: 5px; border-bottom: 1px solid var(--ui-hairline); }
  /* ---- the options' proposed CSS, each scoped to its own section here ---- */
${scoped}
</style>
</head>
<body>
${ref}
${sections.join("\n")}
</body>
</html>
`;
fs.writeFileSync(HERE + "index.html", page);
console.log("wrote", HERE + "index.html");
