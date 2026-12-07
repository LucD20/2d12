// Mockup: the once-a-round extra damage button (Dirty Fighting) on the attack card's footer.
// Draws the attack card with the system's own chatcards.mjs (attackCardHtml), then swaps only the Damage button for each option.
// Usage (repo root): node foundry/mockups/df-button/build.mjs && node foundry/mockups/df-button/shoot.cjs
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href;
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u", isGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(SYS + "module/chatcards.mjs");
const V = CC.viewOf({ gm: true });

const DMG = '<button type="button" class="cc-btn small primary" data-twod12="rollDamage"><i class="fa-solid fa-dice" aria-hidden="true"></i> Damage</button>';
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const row = (name, tier, total) => ({ uuid: "t-" + name, name, total, dc: 13, dcLabel: "AD", d1: [5], d2: [7], boonFaces: [9], baneFaces: [], sources: [], mods: [{ v: 3, label: "Agility" }], tier, base: tier, crit: false, doubles: false });
const outcomes = { 1: { parts: [{ pool: "B", t: "1[W] + [Mod]", sub: "Pi" }], riders: [] }, 2: { parts: [{ pool: "B", t: "1[W] + [Mod]", sub: "Pi" }], riders: [] }, 3: { parts: [{ pool: "B", t: "2[W] + [Mod]", sub: "Pi" }], riders: [] } };
const base = { kind: "attack", name: "Basic Attack", freq: "none", cost: "1 AP", traitsHtml: "", hasDamage: true, outcomes };
const single = tgt => CC.attackCardHtml({ ...base, tline: { targets: "One creature", dist: "Weapon", names: [tgt] }, rows: [row(tgt, 2, 17)] }, V);
const many = () => CC.attackCardHtml({ ...base, tline: { targets: "Two creatures", dist: "Weapon", names: ["Orc Warrior", "Goblin"] }, rows: [row("Orc Warrior", 2, 17), row("Goblin", 1, 11)], shared: { d: [[5], [7], [9]], mod: 3 } }, V);

// the extras' buttons, built from data: "+ " + the rule's source feature name
const extraBtn = (name, i) => `<button type="button" class="cc-btn small" data-twod12="rollDamage" data-extra="${i}">+ ${esc(name)}</button>`;
const OPTIONS = {
  A: { title: "A. A second outlined button after Damage", swap: (ex) => DMG + ex.map(extraBtn).join("") },
  B: { title: "B. The primary rolls with the extra; a plain outlined Damage beside it", swap: (ex) => {
    if (!ex.length) return DMG;
    const all = ex.join(" + ");
    return `<button type="button" class="cc-btn small" data-twod12="rollDamage"><i class="fa-solid fa-dice" aria-hidden="true"></i> Damage</button><button type="button" class="cc-btn small primary" data-twod12="rollDamage" data-extra="all"><i class="fa-solid fa-dice" aria-hidden="true"></i> Damage + ${esc(all)}</button>`;
  } },
  C: { title: "C. Damage stays alone; each extra is a button on a line under it (a second cc-foot cc-dfoot, no new class)", row: true, swap: () => DMG }
};
// C: the extras' line, the system's own damage-row footer (.cc-foot.cc-dfoot: no rule above, 4px top padding), right-aligned by an empty .cc-ftgt
const cRow = ex => ex.length ? `<div class="cc-foot cc-dfoot"><span class="cc-ftgt"></span>${ex.map(extraBtn).join("")}</div>` : "";

const CASES = [
  { key: "none", label: "No extra (today's markup)", ex: [], tgt: "Orc Warrior" },
  { key: "one", label: "One extra", ex: ["Dirty Fighting"], tgt: "Orc Warrior" },
  { key: "long", label: "A long name", ex: ["Never the Same Way Twice"], tgt: "Orc Warrior" },
  { key: "two", label: "Two extras", ex: ["Dirty Fighting", "Never the Same Way Twice"], tgt: "Orc Warrior" },
  { key: "longtgt", label: "Long target name, one extra", ex: ["Dirty Fighting"], tgt: "Goblin Sneak Skirmisher 3" },
  { key: "many", label: "Several targets: the shared bar, one extra", ex: ["Dirty Fighting"], many: true },
  { key: "many2", label: "Several targets: the shared bar, two extras", ex: ["Dirty Fighting", "Never the Same Way Twice"], many: true }
];

const render = (opt, c) => {
  let html = c.many ? many() : single(c.tgt);
  if (!html.includes(DMG)) throw new Error("Damage button not found");
  html = html.replace(DMG, opt.swap(c.ex));
  if (opt.row) {
    const r = cRow(c.ex);
    if (c.many) html = html.replace(/(<div class="cc-shared">[\s\S]*?<span class="cc-shr">[\s\S]*?<\/span><\/div>)/, `$1${r}`);
    else html = html.replace(/(<div class="cc-foot">[\s\S]*?<\/div>)/, `$1${r}`);
  }
  return `<div class="twod12 chat cc">${html}</div>`;
};
// today's card, untouched, to prove "no extra" is identical
const todaySingle = `<div class="twod12 chat cc">${single("Orc Warrior")}</div>`, todayMany = `<div class="twod12 chat cc">${many()}</div>`;
for (const k of Object.keys(OPTIONS)) {
  const same = render(OPTIONS[k], CASES[0]) === todaySingle && render(OPTIONS[k], { ...CASES[0], many: true }) === todayMany;
  console.log(`option ${k}: no extra identical to today's markup:`, same);
}

const sections = [];
for (const theme of ["dark", "light"]) for (const [k, opt] of Object.entries(OPTIONS)) {
  const rows = CASES.map(c => `<div class="case" data-case="${c.key}"><div class="lbl">${c.label}</div><div class="pair"><div class="frame w290" data-opt="${k}" data-case="${c.key}">${render(opt, c)}</div><div class="frame w420">${render(opt, c)}</div></div></div>`).join("");
  sections.push(`<section class="opt theme-${theme} themed" id="${k}-${theme}"><h2>${opt.title} <small>${theme}</small></h2><div class="hdr"><span>290px (chat sidebar)</span><span>420px (popped out)</span></div>${rows}</section>`);
}

const page = `<!doctype html>
<html lang="en" class="twod12-type">
<head>
<meta charset="utf-8">
<title>Mockup: the extra damage button (Dirty Fighting)</title>
<!-- the system's own CSS, in Foundry's order (as foundry/gallery/gallery.html) -->
<link rel="stylesheet" href="../../twod12/styles/system.css">
<link rel="stylesheet" href="../../twod12/styles/theme.css">
<link rel="stylesheet" href="../../twod12/styles/tokens.css">
<link rel="stylesheet" href="../../twod12/styles/primitives.css">
<link rel="stylesheet" href="../../twod12/styles/cards-chat.css">
<style>
  /* the page only (not proposed CSS) */
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; background: #1b1916; }
  .opt { padding: 14px 16px 18px; background: var(--ui-bg, #2b2722); color: var(--ui-ink); }
  .opt h2 { font: 600 15px "Source Sans 3", sans-serif; margin: 0 0 8px; } .opt h2 small { font-weight: 400; opacity: .6; }
  .hdr, .pair { display: grid; grid-template-columns: 290px 420px; gap: 24px; align-items: start; }
  .hdr { font: 11px monospace; opacity: .55; margin-bottom: 4px; }
  .case { margin-bottom: 12px; } .lbl { font: 11px monospace; opacity: .6; margin-bottom: 2px; }
  .frame.w290 { width: 290px; } .frame.w420 { width: 420px; }
  /* Font Awesome isn't on this page (Foundry ships it): a stand-in of the same width so the buttons keep their real size */
  .fa-solid { display: inline-block; font-style: normal; text-align: center; line-height: 1; }
  .fa-dice::before { content: "\\2684"; } .fa-dice { width: 1.25em; }
  /* PROPOSED (option C, the several-targets card only): the shared bar loses its rule when a .cc-foot follows it (cards-chat.css "> :has(+ .cc-foot)"),
     so the extras' line under it draws that rule itself */
  .twod12-type .twod12.chat.cc .cc-card .cc-shared + .cc-foot.cc-dfoot { padding-bottom: 5px; border-bottom: 1px solid var(--ui-hairline); }
  .fa-crosshairs::before { content: "\\2316"; } .fa-crosshairs { width: 1em; }
</style>
</head>
<body>
${sections.join("\n")}
</body>
</html>
`;
fs.writeFileSync(HERE + "index.html", page);
console.log("wrote", HERE + "index.html");
