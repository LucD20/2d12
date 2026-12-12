// Mockup (Lucas, 2026-12-12: "a few mockups (3) on the chat card, buttons only. The buttons dont really look that good."). Nothing in the system changes.
//   node foundry/mockups/card-buttons/build.mjs && node foundry/mockups/card-buttons/shots.cjs
// The cards are drawn by the system's own chatcards.mjs with its real stylesheets; each direction adds only the CSS in DIRS (only --ui-* tokens).
// Direction C also wraps the extra's cost "(1 AP: 2dE)" in one span (the one markup change on this page; see notes.md).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href;
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u", isGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(SYS + "module/chatcards.mjs"), RL = await import(SYS + "module/roll.mjs"), CF = await import(SYS + "module/config.mjs");
const V = CC.viewOf({ gm: true });
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const ic = n => { const [vb, d] = ICONS[n]; return `<svg class="ic" viewBox="${vb}" aria-hidden="true"><path d="${d}"/></svg>`; };
const FA = html => html.replace(/<i class="fa-solid fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => (ICONS[n] ? `<i class="${rest.trim()}" data-ic="${n}"${attrs}>${ic(n)}</i>` : m));

const D = f => ({ faces: f, total: CC.dieValue(f), first: f[0] });
const row = (name, d1, d2, mod, dc, label) => ({ name, uuid: "t-" + name, total: d1 + d2 + mod, dc, dcLabel: "AD", d1: [d1], d2: [d2], boonFaces: [], baneFaces: [], sources: [], mods: [{ v: mod, label }], ...(() => { const x = RL.keepDice([D([d1]), D([d2])], "", mod, dc); return { tier: x.tier, base: x.base, crit: x.crit, doubles: x.doubles }; })() });
const part = (t, sub = "Pi") => ({ parts: [{ pool: "B", t, sub }], riders: [] });
const all = p => ({ 1: p, 2: p, 3: p });
const traits = l => CF.traitChevrons(new Set(l), { compact: true });
const top = (who, img, ago) => `<div class="tw-top"><span class="tw-who"><img src="../../twod12/art/pcs/${img}" alt=""><b>${who}</b></span><span class="message-metadata"><time>${ago}</time><a aria-label="Delete">${ic("trash")}</a></span></div>`;
const framed = (html, t) => FA(html).replace(/^(<div class="cc-card[^"]*">)/, `$1${t}`);
const extras = l => l.map((e, i) => ({ once: "x" + i, effect: e, label: `+ ${e}` }));

// 1. the screenshot: Sylwen's Basic Attack, Tier 2, 9 vs AD 13, Doubles; the extra's label as actions.mjs steadyOffer writes it
const sylwen = framed(CC.attackCardHtml({ kind: "attack", name: "Basic Attack", freq: "atwill", cost: "1 AP", traitsHtml: traits(["arms", "projectile", "ranged", "weapon", "strike"]), hasDamage: true, outcomes: all(part("1d4!+1 + 2")),
  extras: [{ once: "steady:Steady Draw", effect: "Steady Draw", label: "+ Steady Draw (1 AP: 2dE)" }], tline: { targets: "One creature", dist: "Weapon", names: ["Orc Warrior"] }, rows: [row("Orc Warrior", 3, 3, 3, 13, "Agility")] }, V), top("Sylwen", "sylwen.webp", "16s ago"));
// 2. only Damage
const smite = framed(CC.attackCardHtml({ kind: "attack", name: "Smite", freq: "round", cost: "2 AP", traitsHtml: traits(["arms", "melee", "weapon", "strike"]), hasDamage: true, outcomes: all(part("2d6 + 2", "Sl")),
  tline: { targets: "One creature", dist: "Weapon", names: ["Orc Warrior"] }, rows: [row("Orc Warrior", 4, 9, 2, 13, "Might")] }, V), top("Aveline", "aveline.png", "2m ago"));
// 3. two extras + Damage
const tobin = framed(CC.attackCardHtml({ kind: "attack", name: "Basic Attack", freq: "atwill", cost: "1 AP", traitsHtml: traits(["arms", "melee", "weapon", "strike"]), hasDamage: true, outcomes: all(part("1d4!+4")),
  extras: extras(["Dirty Fighting", "Never the Same Way Twice"]), tline: { targets: "One creature", dist: "Weapon", names: ["Goblin Sneak"] }, rows: [row("Goblin Sneak", 5, 11, 3, 12, "Agility")] }, V), top("Tobin", "tobin.png", "4m ago"));
// 4. a Save card before its roll (Roll)
const save = framed(CC.saveCardHtml({ kind: "save", name: "Rebuke", freq: "turn", cost: "1R", tline: { targets: "The triggering creature", dist: "5 sq.", names: ["Ogre Chieftain"], retargetKind: "retargetSave" }, saveName: "Appeal Save", dc: 13,
  tiers: { 1: { parts: [{ pool: "M", t: "1d8", sub: "Ho" }], riders: ["Pushed 2"] }, 2: { parts: [{ pool: "M", t: "1d6", sub: "Ho" }], riders: ["Pushed 1"] }, 3: { parts: [], riders: [] } },
  target: { uuid: "ogre", name: "Ogre Chieftain" }, result: null }, V), top("Aveline", "aveline.png", "6m ago"));
// 5. the damage message (Apply, Apply all, the breakdown's "=")
const dmg = framed(CC.damageCardHtml({ kind: "dmg", name: "Smite", nl: false, groups: [{ tier: 2, comps: [{ pool: "B", sub: "Sl", total: 9, formula: "2d6", dice: [{ faces: 6, results: [4, 5] }], src: "Greatsword" }, { pool: "B", sub: "Sl", total: 2, dice: [], label: "Might" }], riders: [], rows: [0, 1] }],
  rows: [{ name: "Orc Warrior", mods: [], choice: "", applied: null }, { name: "Goblin Sneak", mods: [], choice: "", applied: null }] }, V), top("Aveline", "aveline.png", "2m ago"));

const CASES = [
  { key: "steady", label: "Sylwen's Basic Attack: one extra with a cost + Damage (the screenshot)", html: sylwen },
  { key: "only", label: "Only Damage", html: smite },
  { key: "two", label: "Two extras + Damage", html: tobin },
  { key: "save", label: "A Save card: Roll", html: save },
  { key: "dmg", label: "The damage message: Apply all, Apply", html: dmg }
];

const P = ".twod12-type .twod12.chat.cc .cc-card";
const DIRS = {
  A: {
    name: "A. Slim pair", sub: "the same two kinds of button, one height, one weight",
    css: `/* A: every card button 24px whatever Foundry's own button rule says; one type size; the extra a thin quiet outline, Damage the one fill */
${P} .cc-btn { min-height: 0; height: 24px; padding: 0 9px; font-size: 12px; font-weight: 600; line-height: 1; white-space: nowrap; }
${P} .cc-icon { min-height: 0; }
${P} .cc-btn.primary { padding: 0 10px 0 8px; gap: 5px; }
${P} .cc-btn.primary i { font-size: 11px; opacity: .8; }
${P} .cc-btn.cc-xbtn { padding: 0 8px; border-color: var(--ui-border); color: var(--ui-mute); }
${P} .cc-btn.cc-xbtn:hover { border-color: var(--ui-rule-gold); background: var(--ui-hover); color: var(--ui-ink); }
${P} .cc-fbtns { gap: 4px 6px; }`
  },
  B: {
    name: "B. One box", sub: "Damage is the only button drawn as a box; an extra is a line of text to click",
    css: `/* B: the same 24px; an extra loses its box and reads as a bronze text action (underlined on hover), so the foot holds one box */
${P} .cc-btn { min-height: 0; height: 24px; padding: 0 9px; font-size: 12px; font-weight: 600; line-height: 1; white-space: nowrap; }
${P} .cc-icon { min-height: 0; }
${P} .cc-btn.primary { padding: 0 10px 0 8px; gap: 5px; }
${P} .cc-btn.primary i { font-size: 11px; opacity: .8; }
${P} .cc-btn.cc-xbtn { height: 20px; padding: 0 1px; border: 0; border-radius: 0; background: transparent; color: var(--ui-gold); }
${P} .cc-btn.cc-xbtn:hover { background: transparent; color: var(--ui-ink); text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--ui-rule-gold); }
${P} .cc-fbtns { align-items: center; gap: 2px 12px; }`
  },
  C: {
    name: "C. Ledger bar", sub: "the buttons' own full row: each extra a flat bar with its cost at the right, Damage closing the row",
    css: `/* C: the group always takes the row under the target; the extras stack in the first column, Damage sits at the bottom right */
${P} .cc-btn { min-height: 0; height: 26px; padding: 0 9px; font-size: 12px; font-weight: 600; line-height: 1; white-space: nowrap; }
${P} .cc-icon { min-height: 0; }
${P} .cc-btn.primary { padding: 0 11px 0 9px; gap: 5px; }
${P} .cc-btn.primary i { font-size: 11px; opacity: .8; }
${P} .cc-foot.cc-xfoot .cc-fbtns { flex: 1 1 100%; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0 4px; }
${P} .cc-fbtns .cc-btn.cc-xbtn { grid-column: 1; justify-content: flex-start; min-width: 0; border-color: transparent; background: var(--ui-band); overflow: hidden; text-overflow: ellipsis; }
${P} .cc-fbtns .cc-btn.cc-xbtn + .cc-xbtn { margin-top: 4px; }
${P} .cc-fbtns .cc-btn.cc-xbtn:hover { background: var(--ui-btn-secondary-hover); }
${P} .cc-fbtns .cc-btn.primary { grid-column: 2; grid-row: 1 / span 6; align-self: end; }
${P} .cc-xbtn .cc-xcost { margin-left: auto; padding-left: 10px; font-weight: 400; color: var(--ui-mute); }`,
    fix: h => h.replace(/(<button[^>]*cc-xbtn[^>]*>)([^<(]*?)\s*(\([^<)]*\))<\/button>/g, (m, open, name, cost) => `${open}${name}<span class="cc-xcost">${cost.slice(1, -1)}</span></button>`)
  }
};

const card = (c, d) => `<figure class="case" data-case="${c.key}"><figcaption>${c.label}</figcaption><div class="frame"><div class="twod12 chat cc">${d?.fix ? d.fix(c.html) : c.html}</div></div></figure>`;
const sec = (id, theme, title, sub, cases, d, pre = "") => `<section class="dir theme-${theme} themed${d ? ` dir-${id[0].toUpperCase()}` : ""}" id="${id}"><h2>${title} <small>${sub}</small></h2>${pre}<div class="cases">${cases.map(c => card(c, d)).join("")}</div></section>`;
const pre = d => `<details><summary>The CSS (${d.css.split("\n").length - 1} rules)</summary><pre>${esc(d.css)}</pre></details>`;
const scoped = Object.entries(DIRS).map(([k, d]) => d.css.replaceAll(".twod12-type .twod12.chat.cc", `.twod12-type .dir-${k} .twod12.chat.cc`)).join("\n");
const lightRow = Object.entries(DIRS).map(([k, d]) => `<div class="dir-${k} lcol"><h3>${d.name}</h3>${card(CASES[0], d)}${card(CASES[2], d)}</div>`).join("");

const page = `<!doctype html>
<html lang="en" class="twod12-type fvtt">
<head>
<meta charset="utf-8">
<title>Mockup: the chat card's buttons, three directions</title>
<meta name="viewport" content="width=1640">
<link rel="stylesheet" href="../../twod12/styles/system.css">
<link rel="stylesheet" href="../../twod12/styles/theme.css">
<link rel="stylesheet" href="../../twod12/styles/tokens.css">
<link rel="stylesheet" href="../../twod12/styles/primitives.css">
<link rel="stylesheet" href="../../twod12/styles/cards-chat.css">
<style>
  /* ---- the page only (not proposed) ---- */
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; }
  .intro { padding: 16px 20px 6px; background: var(--ui-bg); color: var(--ui-ink); }
  .intro h1 { font: 600 20px "Source Serif 4", serif; margin: 0 0 6px; } .intro p { margin: 0 0 8px; max-width: 900px; color: var(--ui-mute); }
  .dir { padding: 14px 20px 20px; background: var(--ui-bg); color: var(--ui-ink); border-top: 1px solid var(--ui-border); }
  .dir h2 { font: 600 16px "Source Sans 3", sans-serif; margin: 0 0 10px; } .dir h2 small { font-weight: 400; color: var(--ui-mute); margin-left: 6px; }
  .dir h3 { font: 600 13px "Source Sans 3", sans-serif; margin: 0 0 6px; }
  .cases { display: flex; gap: 18px; align-items: flex-start; } .lrow { display: flex; gap: 18px; align-items: flex-start; } .lcol { display: grid; gap: 4px; }
  .case { margin: 0; } .case figcaption { font-size: 11.5px; color: var(--ui-faint); margin-bottom: 4px; width: 292px; min-height: 30px; }
  .lcol .case figcaption { display: none; } .lcol .case { margin-bottom: 8px; }
  .frame { width: 292px; }
  details { margin: -4px 0 10px; font-size: 12px; color: var(--ui-mute); } details pre { font: 10.5px/1.4 monospace; white-space: pre-wrap; margin: 6px 0 0; }
  /* Foundry's own button rule (measured in df-button/foundry-v0710.png: a card's button 32px tall); cards-chat.css sets no min-height on .cc-btn */
  .fvtt button { min-height: 32px; }
  /* Font Awesome stand-ins (Foundry ships it; inlined svg here) */
  svg.ic { width: 1em; height: 1em; fill: currentColor; flex: none; }
  i[data-ic] { display: inline-flex; font-style: normal; line-height: 1; }
  .fa-solid { display: inline-block; font-style: normal; line-height: 1; } .fa-equals::before { content: "="; font-weight: 700; }
  /* ---- the directions' proposed CSS, each scoped to its own section here ---- */
${scoped}
</style>
</head>
<body>
<div class="intro theme-dark themed"><h1>The chat card's buttons: three directions</h1>
<p>A mockup, nothing is built. Only the buttons change; every card is the system's own markup and stylesheets at the chat sidebar's width (292px). The same five cards in every row. Part of what reads as heavy today is not ours: Foundry's own button rule lifts each card button from the 22px the system asks for to 32px. All three directions fix that first.</p></div>
${sec("today", "dark", "Today", "v0.0.755 as Foundry draws it", CASES, null)}
${Object.entries(DIRS).map(([k, d]) => sec(k.toLowerCase(), "dark", d.name, d.sub, CASES, d, pre(d))).join("\n")}
<section class="dir theme-light themed" id="light"><h2>Light <small>the three directions when Foundry's color scheme is Light</small></h2><div class="lrow">${lightRow}</div></section>
</body>
</html>
`;
fs.writeFileSync(HERE + "index.html", page);
for (const [k, d] of Object.entries(DIRS)) console.log(k, "CSS:", d.css.length, "bytes,", d.css.split("\n").length - 1, "rules");
console.log("wrote index.html", Math.round(page.length / 1024), "KB");
