// v0.0.710 (Lucas: "how to make sure this doesnt happen?" [the button badly formatted]; option C of foundry/mockups/df-button/): draws the attack card
// with the system's OWN code (chatcards.mjs attackCardHtml, extras from the model, no string swaps) and its own CSS, at the chat's width (290px)
// (292px, calibrated to Lucas's v0.0.710 screenshot: Foundry's own button min-height makes the card's buttons 32px; v0.0.711) and popped out
// (420px), dark and light, and checks each footer: a button past the card's inner edge, a label that wraps, the target name cut.
// Run (repo root or here): node foundry/twod12/tools/gallery/extras.mjs. Writes foundry/gallery/shots/extras-{dark,light}.png; exits 1 on a problem.
// (A card with no extra is byte-identical to before: test t466. The one CSS rule added matches only the extras' line.)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const SYS = new URL("../../", import.meta.url), OUT = fileURLToPath(new URL("../../../gallery/shots/", import.meta.url));
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u", isGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(new URL("module/chatcards.mjs", SYS).href);
const B = await import(new URL("module/bonus.mjs", SYS).href);
const V = CC.viewOf({ gm: false, author: true });
const row = (name, tier, total) => ({ uuid: "t-" + name, name, total, dc: 13, dcLabel: "AD", d1: [5], d2: [7], boonFaces: [9], baneFaces: [], sources: [], mods: [{ v: 3, label: "Arms" }], tier, base: tier, crit: false, doubles: false });
const outcomes = { 1: { parts: [{ pool: "B", t: "1d4! + [Mod]", sub: "Pi" }], riders: [] }, 2: { parts: [{ pool: "B", t: "1[W] + 1[D] + [Mod]", sub: "Pi" }], riders: [] }, 3: { parts: [{ pool: "B", t: "2[W] + [Mod]", sub: "Pi" }], riders: [] } };
const base = { kind: "attack", name: "Cheap Distraction", freq: "round", cost: "2 AP", traitsHtml: "", hasDamage: true, outcomes };
const held = (...names) => names.map((n, i) => ({ effect: n, once: `fx${i}~b0`, dmg: "1d4!" }));
const extras = names => B.extraChoices([{ held: held(...names) }]);
const single = (tgt, names) => CC.attackCardHtml({ ...base, extras: extras(names), tline: { targets: "One creature", dist: "Weapon", names: [tgt] }, rows: [row(tgt, 2, 17)] }, V);
const many = names => CC.attackCardHtml({ ...base, extras: extras(names), tline: { targets: "Two creatures", dist: "Weapon", names: ["Ogre Chieftain", "Goblin Sneak 2"] }, rows: [row("Ogre Chieftain", 2, 17), row("Goblin Sneak 2", 1, 11)], shared: { d: [[5], [7], [9]], mod: 3 } }, V);
const CASES = [["No extra", single("Ogre Chieftain", [])], ["Dirty Fighting", single("Ogre Chieftain", ["Dirty Fighting"])], ["A long name", single("Ogre Chieftain", ["Never the Same Way Twice"])],
  ["Two extras", single("Ogre Chieftain", ["Dirty Fighting", "Never the Same Way Twice"])], ["A long target name", single("Goblin Sneak Skirmisher 3", ["Dirty Fighting"])],
  ["Several targets", many(["Dirty Fighting"])], ["Several targets, two extras", many(["Dirty Fighting", "Never the Same Way Twice"])], ["Several targets, no extra", many([])]];
const css = ["system", "theme", "tokens", "primitives", "cards-chat"].map(n => `<link rel="stylesheet" href="${new URL(`styles/${n}.css`, SYS).href}">`).join("");
const page = theme => `<!doctype html><html class="twod12-type"><head><meta charset="utf-8">${css}<style>body{margin:0;background:#1b1916;font-family:"Source Sans 3",sans-serif;font-size:14px}
.opt{padding:12px 14px;background:var(--ui-bg);color:var(--ui-ink)} .pair{display:grid;grid-template-columns:292px 420px;gap:24px;align-items:start;margin-bottom:10px} .lbl{font:11px monospace;opacity:.6;margin-bottom:2px}
.twod12.chat.cc button{min-height:32px} /* Foundry's own button rule (measured, round 2) */ .fa-solid{display:inline-block;font-style:normal;text-align:center;line-height:1}.fa-dice::before{content:"\\2684"}.fa-dice{width:1.25em}.fa-crosshairs::before{content:"\\2316"}.fa-crosshairs{width:1em}</style></head>
<body><section class="opt theme-${theme} themed">${CASES.map(([l, h]) => `<div class="lbl">${l}</div><div class="pair"><div class="frame" style="width:292px"><div class="twod12 chat cc">${h}</div></div><div class="frame" style="width:420px"><div class="twod12 chat cc">${h}</div></div></div>`).join("")}</section></body></html>`;
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
let bad = 0;
for (const theme of ["dark", "light"]) {
  const file = path.join(OUT, `extras-${theme}.html`); fs.writeFileSync(file, page(theme));
  const p = await browser.newPage({ viewport: { width: 780, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file://" + file); await p.evaluate(() => document.fonts.ready);
  const res = await p.evaluate(() => [...document.querySelectorAll(".frame")].map(f => {
    const card = f.querySelector(".cc-card"), cr = card.getBoundingClientRect(), inner = cr.right - parseFloat(getComputedStyle(card).paddingRight);
    const over = [...card.querySelectorAll(".cc-foot, .cc-shared")].some(bar => [...bar.querySelectorAll("button, .cc-ftgt, .cc-shl")].some(e => e.getBoundingClientRect().right > inner + 0.5));
    const wrapped = [...card.querySelectorAll(".cc-foot .cc-btn, .cc-shared .cc-btn")].some(e => e.getBoundingClientRect().height > 34);
    const t = card.querySelector(".cc-foot .cc-ftgt"), cut = t ? t.scrollWidth > t.clientWidth + 0.5 : false;
    return { w: Math.round(f.getBoundingClientRect().width), c: f.previousElementSibling ? "" : f.parentElement.previousElementSibling.textContent, over, wrapped, cut };
  }));
  for (const r of res) { const flag = r.over || r.wrapped || r.cut; if (flag) bad++; console.log(`${theme} ${r.w}px ${r.c.padEnd(28)} overflow:${r.over ? "YES" : "no"} wrap:${r.wrapped ? "YES" : "no"} target cut:${r.cut ? "yes" : "no"}`); }
  await p.screenshot({ path: path.join(OUT, `extras-${theme}.png`), fullPage: true }); fs.unlinkSync(file);
}
await browser.close();
console.log(bad ? `${bad} problem(s)` : "ok: no overflow, no wrap, no target cut");
process.exit(bad ? 1 : 0);
