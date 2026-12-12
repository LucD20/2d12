// Mockup, round 2 (Lucas, 2026-12-12, on round 1: "B is the best but still not great, it is still giving quite a bit of verticality [...] lets keep names short").
//   node foundry/mockups/card-buttons/round2/build.mjs && node foundry/mockups/card-buttons/round2/shots.cjs
// Three ways of round 1's B. The cards are drawn by the system's own chatcards.mjs with its real stylesheets; each way adds the CSS in DIRS (only --ui-* tokens).
// B1 is CSS only; B2 and B3 change the foot's markup in their "fix" (see notes.md).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { ICONS } from "../../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../../twod12/", import.meta.url).href;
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
const top = (who, img, ago) => `<div class="tw-top"><span class="tw-who"><img src="../../../twod12/art/pcs/${img}" alt=""><b>${who}</b></span><span class="message-metadata"><time>${ago}</time><a aria-label="Delete">${ic("trash")}</a></span></div>`;
const framed = (html, t) => FA(html).replace(/^(<div class="cc-card[^"]*">)/, `$1${t}`);
const extras = l => l.map((e, i) => ({ once: "x" + i, effect: e, label: `+ ${e}` }));


const atk = (who, img, ago, tgt, d1, d2, dc, dmg, xs, tr = ["arms", "melee", "weapon", "strike"]) => framed(CC.attackCardHtml({ kind: "attack", name: "Basic Attack", freq: "atwill", cost: "1 AP", traitsHtml: traits(tr), hasDamage: true, outcomes: all(part(dmg)),
  extras: xs, tline: { targets: "One creature", dist: "Weapon", names: [tgt] }, rows: [row(tgt, d1, d2, 3, dc, "Agility")] }, V), top(who, img, ago));
const RNG = ["arms", "projectile", "ranged", "weapon", "strike"];
// Sylwen's Basic Attack as v0.0.755 labels it (the reference row), and with the short name Lucas asked for (round 2)
const sylLong = atk("Sylwen", "sylwen.webp", "16s ago", "Orc Warrior", 3, 3, 13, "1d4!+1 + 2", [{ once: "steady:Steady Draw", effect: "Steady Draw", label: "+ Steady Draw (1 AP: 2dE)" }], RNG);
const sylwen = atk("Sylwen", "sylwen.webp", "16s ago", "Orc Warrior", 3, 3, 13, "1d4!+1 + 2", extras(["Steady Draw"]), RNG);
const smite = framed(CC.attackCardHtml({ kind: "attack", name: "Smite", freq: "round", cost: "2 AP", traitsHtml: traits(["arms", "melee", "weapon", "strike"]), hasDamage: true, outcomes: all(part("2d6 + 2", "Sl")),
  tline: { targets: "One creature", dist: "Weapon", names: ["Orc Warrior"] }, rows: [row("Orc Warrior", 4, 9, 2, 13, "Might")] }, V), top("Aveline", "aveline.png", "2m ago"));
const tobin = atk("Tobin", "tobin.png", "4m ago", "Goblin Sneak", 5, 11, 12, "1d4!+4", extras(["Dirty Fighting", "Never the Same Way Twice"]));
// four extras, one long, a longer target name (stand-ins: only Dirty Fighting and Steady Draw are the game's)
const four = atk("Tobin", "tobin.png", "5m ago", "Ogre Chieftain", 6, 8, 14, "1d4!+4", extras(["Dirty Fighting", "Never the Same Way Twice", "Steady Draw", "Low Blow"]));
const save = framed(CC.saveCardHtml({ kind: "save", name: "Rebuke", freq: "turn", cost: "1R", tline: { targets: "The triggering creature", dist: "5 sq.", names: ["Ogre Chieftain"], retargetKind: "retargetSave" }, saveName: "Appeal Save", dc: 13,
  tiers: { 1: { parts: [{ pool: "M", t: "1d8", sub: "Ho" }], riders: ["Pushed 2"] }, 2: { parts: [{ pool: "M", t: "1d6", sub: "Ho" }], riders: ["Pushed 1"] }, 3: { parts: [], riders: [] } },
  target: { uuid: "ogre", name: "Ogre Chieftain" }, result: null }, V), top("Aveline", "aveline.png", "6m ago"));

const CASES = [
  { key: "steady", label: "Sylwen's Basic Attack: one extra", html: sylwen },
  { key: "only", label: "Smite: only Damage", html: smite },
  { key: "two", label: "Tobin's Basic Attack: two extras", html: tobin },
  { key: "four", label: "Four extras, one long (stand-ins)", html: four },
  { key: "save", label: "A Save card: Roll", html: save }
];
const REF = CASES.map(c => (c.key === "steady" ? { ...c, label: "Sylwen's Basic Attack: one extra (today's label)", html: sylLong } : c));

const P = ".twod12-type .twod12.chat.cc .cc-card";
const BASE = `${P} .cc-btn { min-height: 0; height: 24px; padding: 0 9px; font-size: 12px; font-weight: 600; line-height: 1; white-space: nowrap; }
${P} .cc-icon { min-height: 0; }
${P} .cc-btn.primary { padding: 0 10px 0 8px; gap: 5px; }
${P} .cc-btn.primary i { font-size: 11px; opacity: .8; }`;
const TEXT = `border: 0; border-radius: 0; background: transparent; color: var(--ui-gold)`;
const HOVER = `background: transparent; color: var(--ui-ink); text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--ui-rule-gold)`;
// the cost's own words, for B3's list (only Steady Draw has a real one: actions.mjs steadyOffer)
const COST = { "Steady Draw": "1 AP: 2dE" };
const xbtnRe = /<button[^>]*cc-xbtn[^>]*>[^<]*<\/button>/g;
const DIRS = {
  R1B: {
    name: "Round 1's B", sub: "for the comparison", ref: true,
    css: `${BASE}
${P} .cc-btn.cc-xbtn { height: 20px; padding: 0 1px; ${TEXT}; }
${P} .cc-btn.cc-xbtn:hover { ${HOVER}; }
${P} .cc-fbtns { align-items: center; gap: 2px 12px; }`
  },
  B1: {
    name: "B1. One running line", sub: "the foot is one line of text: the target, then the extras; Damage keeps the top right corner and the text wraps round it. CSS only",
    css: `/* B1: the foot stops being a row of boxes and reads as a line: target, then each extra as bronze text; a long list wraps like a sentence (20px a line).
   Damage is pinned to the target's row on every card (the ::before holds its place so the text wraps round it). No element added or moved. */
${BASE}
${P} .cc-foot.cc-xfoot { display: block; position: relative; min-height: 24px; line-height: 20px; }
${P} .cc-foot.cc-xfoot::before { content: ""; float: right; width: 84px; height: 20px; }
${P} .cc-foot.cc-xfoot > .cc-icon { display: inline-flex; vertical-align: middle; margin-right: 5px; }
${P} .cc-foot.cc-xfoot .cc-ftgt { display: inline; max-width: none; overflow: visible; vertical-align: middle; margin-right: 12px; }
${P} .cc-foot.cc-xfoot .cc-fbtns { display: contents; }
${P} .cc-foot.cc-xfoot .cc-btn.cc-xbtn { display: inline; height: auto; padding: 0; margin-right: 12px; line-height: 20px; vertical-align: middle; ${TEXT}; }
${P} .cc-foot.cc-xfoot .cc-btn.cc-xbtn:nth-last-child(2) { margin-right: 0; }
${P} .cc-foot.cc-xfoot .cc-btn.cc-xbtn:hover { ${HOVER}; }
${P} .cc-foot.cc-xfoot .cc-btn.primary { position: absolute; top: 5px; right: 0; width: 78px; }`
  },
  B2: {
    name: "B2. On the damage line", sub: "the extras leave the foot and continue the damage line they add to; the foot is the same on every card. Moves the extras (markup)",
    css: `/* B2: the extras are written after the card's damage ("1d4!+4 Pi  + Dirty Fighting"), in the line that is already there; they wrap under it (18px a line).
   The foot is target + Damage whatever the card offers. MOVES the extra buttons from .cc-fbtns to .cc-dmgline (chatcards.mjs). */
${BASE}
${P} .cc-dmgline:has(.cc-xbtn) { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 12px; }
${P} .cc-dmgline .cc-btn.cc-xbtn { height: auto; padding: 0; line-height: inherit; ${TEXT}; }
${P} .cc-dmgline .cc-btn.cc-xbtn:hover { ${HOVER}; }
${P} .cc-foot.cc-xfoot { flex-wrap: nowrap; }
${P} .cc-foot.cc-xfoot .cc-ftgt { flex: 1 1 auto; max-width: none; }`,
    fix: h => { const xs = h.match(xbtnRe); return xs ? h.replace(xbtnRe, "").replace(/(<div class="cc-outcome"><div class="cc-dmgline">.*?)(<\/div><\/div>)/, `$1${xs.join("")}$2`) : h; }
  },
  B3: {
    name: "B3. One word that opens a list", sub: "one extra shows its name; two or more fold into \"+ 4\", which opens a list under the foot (name left, cost right). Adds a toggle and a list (markup)",
    css: `/* B3: closed, any number of extras is one bronze text beside Damage, so the card is as tall as one with only Damage. Open, the list is the card's own
   fold (the roll breakdown's left line), a row an extra, its cost in muted type at the right. ADDS the toggle and the list (chatcards.mjs). */
${BASE}
${P} .cc-fbtns { flex: none; flex-wrap: nowrap; align-items: center; gap: 0 12px; }
${P} .cc-btn.cc-xbtn { height: 20px; padding: 0 1px; ${TEXT}; }
${P} .cc-btn.cc-xbtn:hover { ${HOVER}; }
${P} .cc-xmore::after { content: ""; margin-left: 5px; border: 4px solid transparent; border-top-color: currentColor; border-bottom-width: 0; }
${P} .cc-xmore[aria-expanded="true"]::after { transform: rotate(180deg); }
${P} .cc-xlist { display: none; margin: 4px 0 0 10px; padding-left: 8px; border-left: 1px solid var(--ui-border); }
${P} .cc-xlist.open { display: block; }
${P} .cc-xlist .cc-btn.cc-xbtn { display: flex; width: 100%; justify-content: space-between; gap: 10px; }
${P} .cc-xlist .cc-xcost { font-weight: 400; color: var(--ui-mute); }`,
    fix: (h, open) => {
      const xs = h.match(xbtnRe); if (!xs || xs.length < 2) return h;
      const rows = xs.map(b => b.replace(/>\+ ([^<]*)</, (m, n) => `>+ ${n}${COST[n] ? `<span class="cc-xcost">${COST[n]}</span>` : ""}<`)).join("");
      return h.replace(xbtnRe, "").replace('<span class="cc-fbtns">', `<span class="cc-fbtns"><button type="button" class="cc-btn small cc-xbtn cc-xmore" data-x-toggle aria-expanded="${open ? "true" : "false"}">+ ${xs.length}</button>`)
        .replace(/<\/div>$/, `<div class="cc-xlist${open ? " open" : ""}">${rows}</div></div>`);
    }
  }
};
const VARS = ["B1", "B2", "B3"];

const card = (c, d, open) => `<figure class="case" data-case="${c.key}${open ? "-open" : ""}"><figcaption>${c.label}${open ? ", the list open" : ""}</figcaption><div class="frame"><div class="twod12 chat cc">${d?.fix ? d.fix(c.html, open) : c.html}</div></div><p class="hpx"></p></figure>`;
const pre = d => `<details><summary>The CSS (${d.css.split("\n").filter(l => l.startsWith(P)).length} rules)</summary><pre>${esc(d.css)}</pre></details>`;
const sec = (k, cases, extra = "") => { const d = DIRS[k]; return `<section class="dir theme-dark themed dir-${k}" id="${k.toLowerCase()}"><h2>${d.name} <small>${d.sub}</small></h2>${d.ref ? "" : pre(d)}<div class="cases">${cases.map(c => card(c, d)).join("")}${extra}</div></section>`; };
const scoped = Object.entries(DIRS).map(([k, d]) => d.css.replaceAll(".twod12-type .twod12.chat.cc", `.twod12-type .dir-${k} .twod12.chat.cc`)).join("\n");
const lightRow = VARS.map(k => `<div class="dir-${k} lcol"><h3>${DIRS[k].name}</h3>${card(CASES[0], DIRS[k])}${card(CASES[3], DIRS[k])}${k === "B3" ? card(CASES[3], DIRS[k], true) : ""}</div>`).join("");
const CSSL = ["system", "theme", "tokens", "primitives", "cards-chat"].map(f => `<link rel="stylesheet" href="../../../twod12/styles/${f}.css">`).join("\n");

const page = `<!doctype html>
<html lang="en" class="twod12-type fvtt">
<head>
<meta charset="utf-8">
<title>Mockup: the chat card's buttons, round 2 (three ways of B)</title>
<meta name="viewport" content="width=1640">
${CSSL}
<style>
  /* ---- the page only (not proposed) ---- */
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; }
  .intro { padding: 16px 20px 6px; background: var(--ui-bg); color: var(--ui-ink); }
  .intro h1 { font: 600 20px "Source Serif 4", serif; margin: 0 0 6px; } .intro p { margin: 0 0 8px; max-width: 980px; color: var(--ui-mute); }
  .dir { padding: 14px 20px 20px; background: var(--ui-bg); color: var(--ui-ink); border-top: 1px solid var(--ui-border); }
  .dir h2 { font: 600 16px "Source Sans 3", sans-serif; margin: 0 0 10px; } .dir h2 small { font-weight: 400; color: var(--ui-mute); margin-left: 6px; }
  .dir h3 { font: 600 13px "Source Sans 3", sans-serif; margin: 0 0 6px; }
  .cases { display: flex; gap: 18px; align-items: flex-start; } .lrow { display: flex; gap: 18px; align-items: flex-start; } .lcol { display: grid; gap: 4px; align-content: start; }
  .case { margin: 0; } .case figcaption { font-size: 11.5px; color: var(--ui-faint); margin-bottom: 4px; width: 292px; min-height: 16px; }
  .lcol .case figcaption { display: none; } .lcol .case { margin-bottom: 4px; }
  .hpx { margin: 4px 0 0; font-size: 11.5px; color: var(--ui-mute); } .hpx b { color: var(--ui-ink); font-weight: 600; }
  .frame { width: 292px; }
  details { margin: -4px 0 10px; font-size: 12px; color: var(--ui-mute); } details pre { font: 10.5px/1.4 monospace; white-space: pre-wrap; margin: 6px 0 0; }
  /* Foundry's own button rule (measured in df-button/foundry-v0710.png: a card's button 32px tall); cards-chat.css sets no min-height on .cc-btn */
  .fvtt button { min-height: 32px; }
  svg.ic { width: 1em; height: 1em; fill: currentColor; flex: none; }
  i[data-ic] { display: inline-flex; font-style: normal; line-height: 1; }
  .fa-solid { display: inline-block; font-style: normal; line-height: 1; }
  /* ---- the proposed CSS, each scoped to its own section here ---- */
${scoped}
</style>
</head>
<body>
<div class="intro theme-dark themed"><h1>The chat card's buttons, round 2: three ways of B</h1>
<p>A mockup, nothing is built. Lucas on round 1: "B is the best but still not great, it is still giving quite a bit of verticality, and maybe there will be more of those at once in a single card [...] lets keep names short." So: Damage is still the only box, an extra is its name in bronze ("+ Steady Draw", no cost), and each way is judged on the height it adds with one, two and four extras. The number under a card is its height at the chat sidebar's width (292px).</p></div>
${VARS.map(k => sec(k, CASES, k === "B3" ? card(CASES[3], DIRS.B3, true) : "")).join("\n")}
<section class="dir theme-light themed" id="light"><h2>Light <small>one extra and four extras in B1, B2, B3 (B3 closed and open)</small></h2><div class="lrow">${lightRow}</div></section>
<section class="dir theme-dark themed" id="ref"><h2>For the comparison <small>the same cards today (v0.0.755) and in round 1's B, with today's label on Sylwen's card</small></h2>
<h3>Today</h3><div class="cases" id="today">${REF.map(c => card(c)).join("")}</div><h3 style="margin-top:14px">Round 1's B</h3><div class="cases dir-R1B" id="r1b">${REF.map(c => card(c, DIRS.R1B)).join("")}</div></section>
<script>
  document.fonts.ready.then(() => { for (const f of document.querySelectorAll(".case")) f.querySelector(".hpx").innerHTML = "<b>" + Math.round(f.querySelector(".cc-card").getBoundingClientRect().height) + "px</b>"; });
  document.addEventListener("click", e => { const t = e.target.closest("[data-x-toggle]"); if (!t) return; const l = t.closest(".cc-card").querySelector(".cc-xlist"); t.setAttribute("aria-expanded", String(l.classList.toggle("open"))); });
</script>
</body>
</html>
`;
fs.writeFileSync(HERE + "index.html", page);
for (const k of VARS) console.log(k, "CSS:", DIRS[k].css.split("\n").filter(l => l.startsWith(P)).length, "rules");
console.log("wrote index.html", Math.round(page.length / 1024), "KB");
