// Mockup: the weapon's properties on an attack's chat card (Lucas, 2026-12-25: "Mockup a chat card that shows the weapon properties on weapon
// attacks, so we know the properties in play. It can be inside a collapsed menu or something"). A MOCKUP: nothing in foundry/twod12 changes.
//   node foundry/mockups/weapon-props/build.mjs   ->  index.html (one file: the stylesheets, the fonts and the icons are inside it)
// The cards are drawn by the system's own chatcards.mjs (cardContent) with the live stylesheets, both looks. What the mockup adds: the model
// of a weapon's properties on one attack (propRows), its three drawings (blockA, blockB, blockC) and WP_CSS (cc-wp* classes, --ui-* tokens only).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href, SYSP = fileURLToPath(SYS);
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u", isGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(SYS + "module/chatcards.mjs"), CF = await import(SYS + "module/config.mjs"), RL = await import(SYS + "module/roll.mjs");
const T = CF.TWOD12, esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const EXTRA = { equals: ["0 0 448 512", "M48 128c-17.7 0-32 14.3-32 32s14.3 32 32 32h352c17.7 0 32-14.3 32-32s-14.3-32-32-32H48zm0 192c-17.7 0-32 14.3-32 32s14.3 32 32 32h352c17.7 0 32-14.3 32-32s-14.3-32-32-32H48z"] };
const ic = n => { const [vb, d] = ICONS[n] ?? EXTRA[n]; return `<svg class="ic" viewBox="${vb}" aria-hidden="true"><path d="${d}"/></svg>`; };
const FA = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => (ICONS[n] || EXTRA[n] ? `<i class="${rest.trim()}" data-ic="${n}"${attrs}>${ic(n)}</i>` : m));
const chev = '<svg class="cc-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L8 6L4 9.5Z"/></svg>';

/* ------------------------------------------------------------------ the weapons (book, Chapter 15, the weapon tables) */
const WEAPONS = {
  mattock: { name: "Mattock", props: ["melee", "puncture", "relocate", "tool", "twohanded", "vicious"], puncture: { amount: 3, material: "mail" }, die: { 2: "1d6!", 3: "1d6!" } },
  bow: { name: "Hunting Bow", props: ["projectile", "ranged", "strung"], die: { 2: "1d4!", 3: "1d4!" } }
};
const label = (w, p) => (p === "puncture" ? `Puncture ${w.puncture.amount} (${T.armorMaterials[w.puncture.material]})` : T.weaponTraits[p] ?? p);
/* Each property's rule in one short line (book, Chapter 15, Properties; the full text stays on the weapon's sheet). */
const RULE = {
  melee: () => "[Melee, Weapon] Actions need it.",
  ranged: () => "[Ranged, Weapon] Actions need it.",
  projectile: () => "Projectile Actions need it.",
  puncture: w => `Ignores ${w.puncture.amount} Guard of a target that wears ${T.armorMaterials[w.puncture.material]}.`,
  vicious: () => "On a Critical, adds 1[D] to the damage.",
  twohanded: () => "Held in one hand: 3 Banes.",
  strung: () => "3 Banes while your other hand holds something.",
  relocate: () => "Relocate needs no free hand.",
  tool: () => "Survival and Craft Checks that use it are Favored."
};
/**
 * What the code would gain (a pure function beside chatcards.mjs): each property of the weapon on THIS attack.
 * a: { weapon, grip: "2h" | "1h", otherHand: bool, targets: [{ name, material, crit, guard, ignored, applied }], dmg: { vicious: n } | null }
 * hidden: the viewer may not know the target's details (the setting "Hide target details", a player's view).
 * A row: { p, label, state: "on" | "maybe" | "off" | "never", did (html, what it did or why it did nothing), rule }.
 */
function propRows(a, hidden = false) {
  const w = a.weapon, mat = k => T.armorMaterials[k] ?? "no armor", many = a.targets.length > 1;
  const rows = w.props.map(p => {
    const r = { p, label: label(w, p), rule: RULE[p](w), state: "never", did: "", who: "" };
    if (p === "puncture") {
      const hit = a.targets.filter(t => t.material === w.puncture.material), n = w.puncture.amount;
      if (hidden) { r.state = "maybe"; r.did = "The GM hides target details."; r.short = `if ${mat(w.puncture.material)}`; }
      else if (hit.length) {
        r.state = "on";
        const one = t => (t.applied ? `ignored ${Math.min(n, t.guard)} of ${esc(t.name)}'s ${t.guard} Guard` : t.guard !== undefined ? `${esc(t.name)} wears ${mat(t.material)}: ignores ${Math.min(n, t.guard)} of its ${t.guard} Guard` : `${esc(t.name)} wears ${mat(t.material)}: ignores ${n} Guard`);
        const rest = a.targets.filter(t => !hit.includes(t));
        r.did = `${hit.map(one).join("; ").replace(/^./, c => c.toUpperCase())}.${rest.length ? ` Not ${rest.map(t => `${esc(t.name)} (${mat(t.material)})`).join(" or ")}.` : ""}`;
        if (many) r.who = hit.map(t => t.name).join(", ");
      } else { r.state = "off"; r.did = `${a.targets.map(t => `${esc(t.name)} wears ${mat(t.material)}`).join(", ")}.`; }
    } else if (p === "vicious") {
      const crit = a.targets.filter(t => t.crit);
      if (crit.length) { r.state = "on"; r.did = a.dmg?.vicious ? `Critical: added ${w.die[3]}, a ${a.dmg.vicious}.` : `Critical: adds 1[D], ${w.die[3]}.`; if (many) r.who = crit.map(t => t.name).join(", "); }
      else { r.state = "off"; r.did = "No Critical."; }
    } else if (p === "twohanded") {
      if (a.grip === "1h") { r.state = "on"; r.did = "Held in one hand: 3 Banes."; r.rule = ""; } else { r.state = "off"; r.did = "Held in both hands."; }
    } else if (p === "strung") {
      if (a.otherHand) { r.state = "on"; r.did = "Your other hand holds something: 3 Banes."; r.rule = ""; } else { r.state = "off"; r.did = "Your other hand is free."; }
    }
    return r;
  });
  const order = { on: 0, maybe: 1, off: 2, never: 3 };
  return rows.map((r, i) => ({ ...r, i })).sort((x, y) => order[x.state] - order[y.state] || x.i - y.i);
}
const inPlay = rows => rows.filter(r => r.state === "on" || r.state === "maybe");
/* The folded line's words: the properties in play, each a word; one the viewer can't tell is quiet and says its condition. */
const sumWords = rows => inPlay(rows).map(r => (r.state === "on" ? `<b class="cc-wp-on">${esc(r.label)}${r.who ? `<span class="cc-wp-who">: ${esc(r.who)}</span>` : ""}</b>` : `<span class="cc-wp-if">${esc(r.label.replace(/ \(.*\)$/, ""))} ${esc(r.short)}</span>`)).join('<span class="cc-wp-dot" aria-hidden="true"> · </span>');
/* The open list: a property a line, its name then what it did here; the rule after it, quieter. */
const listHtml = rows => `<div class="cc-wp-list">${rows.map(r => `<p class="cc-wp-row ${r.state}"><b>${esc(r.label)}</b> ${r.did ? `<span class="cc-wp-did">${r.did}</span> ` : ""}${r.rule && r.state !== "on" ? `<span class="cc-wp-rule">${esc(r.rule)}</span>` : ""}</p>`).join("")}</div>`;

/* A. A folded line of its own, above the card's foot (the card's existing fold: data-cc-toggle / data-cc-panel, no new code for the click). */
const blockA = (a, hidden) => { const rows = propRows(a, hidden), s = sumWords(rows);
  return `<div class="cc-wp"><button type="button" class="cc-wp-hd" data-cc-toggle="wp" aria-expanded="false" aria-label="${esc(a.weapon.name)}: its properties">${chev}<span class="cc-wp-n">${esc(a.weapon.name)}</span>${s ? `<span class="cc-wp-sum">${s}</span>` : ""}</button><div class="cc-break cc-wp-pan" data-cc-panel="wp">${listHtml(rows)}</div></div>`; };
/* B. Inside the roll's fold (the breakdown the result strip opens): the weapon's block after the roll's sum. */
const blockB = (a, hidden) => `<div class="cc-wp-in"><div class="cc-wp-inh">${esc(a.weapon.name)}</div>${listHtml(propRows(a, hidden))}</div>`;
/* C. A row always on the card, under the traits: every property a word, the ones in play in ink; a click on a word writes its line under the row. */
const blockC = (a, hidden) => { const rows = propRows(a, hidden).sort((x, y) => x.i - y.i);
  return `<div class="cc-wp-bar"><span class="cc-wp-n">${esc(a.weapon.name)}</span>${rows.map(r => `<button type="button" class="cc-wp-w ${r.state}" data-wp="${r.i}" aria-expanded="false" title="${esc(`${r.did.replace(/<[^>]+>/g, "")} ${r.state === "on" ? "" : r.rule}`.trim())}">${esc(r.label)}</button>`).join("")}${rows.map(r => `<p class="cc-wp-row cc-wp-tip ${r.state}" data-wp-tip="${r.i}" hidden><b>${esc(r.label)}</b> ${r.did ? `<span class="cc-wp-did">${r.did}</span> ` : ""}${r.rule && r.state !== "on" ? `<span class="cc-wp-rule">${esc(r.rule)}</span>` : ""}</p>`).join("")}</div>`; };

/* ------------------------------------------------------------------ the attacks (invented; the numbers follow the book) */
const D = f => ({ faces: f, total: CC.dieValue(f), first: f[0] });
const row = (name, d1, d2, mod, dc, extra = {}) => { const x = RL.keepDice([D(d1), D(d2)], "", mod, dc);
  return { name, uuid: name, total: x.total, dc, dcLabel: "AD", d1, d2, boonFaces: [], baneFaces: [], sources: [], mods: [{ v: mod, label: "Arms" }], tier: x.tier, base: x.base, crit: x.crit, doubles: x.doubles, ...extra }; };
const pl = (t, sub = "Pi", pool = "B") => ({ pool, t, sub });
const traits = l => CF.traitChevrons(new Set(l), { compact: true });
/* Basic Attack (book/cards/basic-actions.json): [V] 1d4! / 1[W] + [Mod] / 1[W] + 1[D] + [Mod]; Critical [V] 1d10!. Arms +2. */
const basic = (w, dist, tr) => ({ kind: "attack", name: "Basic Attack", freq: "atwill", cost: "1 AP", traitsHtml: traits(tr), hasDamage: true, critHtml: `${CC.poolIc("B")} 1d10!`,
  tline: { targets: "One creature", dist, names: [] },
  outcomes: w === "mattock" ? { 1: { parts: [pl("1d4!")] }, 2: { parts: [pl("6 + 1d6!")] }, 3: { parts: [pl("11 + 2d6!")] } } : { 1: { parts: [pl("1d4!")] }, 2: { parts: [pl("3 + 1d4!")] }, 3: { parts: [pl("4 + 2d4!")] } } });
const MEL = ["arms", "melee", "strike", "weapon"], RNG = ["arms", "projectile", "ranged", "strike", "weapon"];
const S1 = { who: "Thaugrim", m: { ...basic("mattock", "1", MEL), rows: [row("Soldier", [6], [7], 2, 14)] }, a: { weapon: WEAPONS.mattock, grip: "2h", targets: [{ name: "Soldier", material: "mail" }] } };
const S2 = { who: "Thaugrim", m: { ...basic("mattock", "1", MEL), rows: [row("Knight", [11], [11], 2, 16)] }, a: { weapon: WEAPONS.mattock, grip: "2h", targets: [{ name: "Knight", material: "plate", crit: true }] } };
const S3 = { who: "Sylwen", m: { ...basic("bow", "8 / 16 / 24", RNG), rows: [row("Goblin Sneak", [5], [8], 2, 13)] }, a: { weapon: WEAPONS.bow, otherHand: false, targets: [{ name: "Goblin Sneak", material: "leather" }] } };
for (const s of [S1, S2, S3]) { s.m.tline.names = s.m.rows.map(r => r.name); s.a.targets.forEach((t, i) => { t.crit = !!s.m.rows[i].crit; }); }
if (S1.m.rows[0].tier !== 2 || S1.m.rows[0].crit || !S2.m.rows[0].crit || S3.m.rows[0].tier !== 2) throw new Error("an example's roll is not the Tier its caption says");
/* State 1 after the damage (the book's own example, Chapter 15, Puncture: 9 damage, Guard 5 in a Hauberk: the Guard counts as 2, the soldier takes 7). */
const comps1 = [{ pool: "B", sub: "Pi", total: 7, formula: "4 + 1d6!", dice: [{ faces: 6, results: [3] }], src: "Mattock" }, { pool: "B", sub: "Pi", total: 2, kind: "A", dice: [], label: "Modifier" }];
const gmod = [{ kind: "guard", label: "Guard (3 of 5 ignored)", v: 2 }];
const dmg1 = applied => ({ kind: "dmg", name: "Basic Attack", nl: false, groups: [{ tier: 2, comps: comps1, riders: [], rows: [0] }], rows: [{ name: "Soldier", uuid: "Soldier", mods: gmod, choice: "", applied: applied ? { took: { B: 7, M: 0 }, state: "", factor: 1, mods: gmod } : null }] });
const S1D = ap => ({ who: "Thaugrim", m: { ...S1.m, dmg: dmg1(ap) }, a: { ...S1.a, targets: [{ name: "Soldier", material: "mail", guard: 5, applied: ap }] } });
/* Several targets: Final Verdict (book/cards/paladin.json; 2 AP, Encounter, a 1 Emanation, one roll against each AD) with the Mattock. */
const fv = [row("Soldier", [6], [7], 2, 14), row("Knight", [6], [7], 2, 16), row("Cultist", [6], [7], 2, 12)];
const SM = { who: "Thaugrim", m: { kind: "attack", name: "Final Verdict", freq: "encounter", cost: "2 AP", traitsHtml: traits(["area", "divine", "melee", "signature", "strike", "weapon"]), hasDamage: true,
  tline: { targets: "All enemies in the Area", dist: "", names: fv.map(r => r.name) }, shared: { d: [[6], [7]], mod: 2 },
  outcomes: { 1: { parts: [pl("1d8", "Ho", "M")] }, 2: { parts: [pl("6 + 1d6!"), pl("2d8", "Ho", "M")] }, 3: { parts: [pl("11 + 1d6!"), pl("3d8", "Ho", "M")] } },
  effectsHtml: "Each target you hit is Pushed 1 and sheds Bright light in a 1 Emanation for 1 round.", effectsFrom: 2, rows: fv },
  a: { weapon: WEAPONS.mattock, grip: "2h", targets: [{ name: "Soldier", material: "mail" }, { name: "Knight", material: "plate" }, { name: "Cultist", material: "cloth" }] } };

/* ------------------------------------------------------------------ a card with its block, as a chat message */
const GM = CC.viewOf({ gm: true }), PLAYER = CC.viewOf({ author: true, hideDef: true, hideTgt: true });
const top = who => `<div class="tw-top"><span class="tw-who"><b>${who}</b></span><span class="message-metadata"><time>2m ago</time></span></div>`;
function card(s, opt, { open = false, view = GM } = {}) {
  const hidden = view.hideTgt, a = s.a;
  let h = CC.cardContent(opt === "A" ? { ...s.m, extraHtml: blockA(a, hidden) } : s.m, view);
  if (opt === "B") { const at = h.indexOf('</div><div class="cc-outcome">') >= 0 ? '</div><div class="cc-outcome">' : '</div><div class="cc-dmgrow">'; if (!h.includes(at)) throw new Error("B: the roll's fold was not found"); h = h.replace(at, blockB(a, hidden) + at); }
  if (opt === "C") { if (!h.includes('<div class="cc-body">')) throw new Error("C: the card's body was not found"); h = h.replace('<div class="cc-body">', blockC(a, hidden) + '<div class="cc-body">'); }
  if (open && opt === "A") h = h.replace('data-cc-toggle="wp" aria-expanded="false"', 'data-cc-toggle="wp" aria-expanded="true"').replace('cc-break cc-wp-pan"', 'cc-break cc-wp-pan open"');
  if (open && opt === "B") h = h.replace('data-cc-toggle="r0" aria-expanded="false"', 'data-cc-toggle="r0" aria-expanded="true"').replace('cc-break cc-rb"', 'cc-break cc-rb open"');
  if (open && opt === "C") { const i = inPlay(propRows(a, hidden))[0]?.i ?? propRows(a, hidden)[0].i; h = h.replace(`data-wp="${i}" aria-expanded="false"`, `data-wp="${i}" aria-expanded="true"`).replace(`data-wp-tip="${i}" hidden`, `data-wp-tip="${i}"`); }
  if (open === "eq") h = h.replace('data-cc-more="0" aria-expanded="false"', 'data-cc-more="0" aria-expanded="true"').replace('cc-adjrow ondemand"', 'cc-adjrow ondemand open"');
  h = FA(h).replace(/(<div class="cc-card[^>]*>)/, `$1${top(s.who)}`);
  return `<ol id="chat-log" class="chat-log"><li class="chat-message message flexcol"><div class="message-content">${h}</div></li></ol>`;
}
const fig = (cap, html) => `<figure><figcaption>${cap}</figcaption>${html}</figure>`;
const pair = (s, opt, cap, words = ["folded", "open"]) => `<div class="pair"><h3>${cap}</h3><div class="two">${fig(words[0], card(s, opt))}${fig(words[1], card(s, opt, { open: true }))}</div></div>`;
const STATES = [[S1, "1. Mattock, Tier 2, the Soldier wears Mail"], [S2, "2. Mattock, a Critical, the Knight wears Plate"], [S3, "3. Hunting Bow, Tier 2, nothing in play"]];
const section = (id, title, text, body) => `<section id="${id}"><h2>${title}</h2><p>${text}</p>${body}</section>`;

/* ------------------------------------------------------------------ the styles */
/* THE PROPOSAL: what cards-chat.css would gain. Layout only, --ui-* tokens only; nothing here is for one look. */
const C = ".twod12-type .twod12.chat.cc .cc-card";
const WP_CSS = `/* The weapon's properties on an attack card (mockup weapon-props). No rule of its own: the foot's rule closes it (A), the head's opens it (C). */
${C} .cc-wp { margin: 2px 0 0; }
${C} .cc-wp-hd { display: flex; align-items: baseline; gap: 6px; width: 100%; min-height: 22px; padding: 2px 2px 2px 4px; border: 0; border-radius: 0; background: none; box-shadow: none; font: 400 12px/1.35 var(--ui-font-body); color: var(--ui-mute); text-align: left; cursor: pointer; }
${C} .cc-wp-hd .cc-chev { flex: none; align-self: center; width: 9px; height: 9px; margin: 0; fill: var(--ui-mute); }
${C} .cc-wp-hd:hover .cc-chev, ${C} .cc-wp-hd:focus-visible .cc-chev { fill: var(--ui-gold); }
${C} .cc-wp-n { flex: none; font-weight: 600; color: var(--ui-mute); }
${C} .cc-wp-sum { flex: 1; min-width: 0; text-align: right; }
${C} .cc-wp-on { font-weight: 600; color: var(--ui-ink); }
${C} .cc-wp-who { font-weight: 400; }
${C} .cc-wp-if { font-style: italic; color: var(--ui-mute); }
${C} .cc-wp-dot { color: var(--ui-faint); }
${C} .cc-break.cc-wp-pan { border-left-color: var(--ui-border); }
${C} .cc-wp-list { display: grid; gap: 3px; }
${C} .cc-wp-row { margin: 0; font: 400 12px/1.35 var(--ui-font-body); color: var(--ui-mute); text-align: left; }
${C} .cc-wp-row > b { font-weight: 600; margin-right: 2px; }
${C} .cc-wp-row.on, ${C} .cc-wp-row.on > b { color: var(--ui-ink); }
${C} .cc-wp-row.maybe .cc-wp-did { font-style: italic; }
${C} .cc-wp-row.never > b, ${C} .cc-wp-row.off > b { color: var(--ui-mute); }
${C} .cc-wp-rule { color: var(--ui-faint); }
/* B: inside the roll's fold, after its total */
${C} .cc-wp-in { margin: 6px 0 0; padding: 5px 0 0; border-top: 1px solid var(--ui-border); }
${C} .cc-wp-inh { margin: 0 0 3px; font: 600 12px/1.3 var(--ui-font-body); color: var(--ui-mute); }
/* C: the row of words under the traits */
${C} .cc-wp-bar { display: flex; flex-wrap: wrap; align-items: baseline; gap: 1px 9px; padding: 3px 2px 4px 4px; border-bottom: 1px solid var(--ui-border); font: 400 12px/1.4 var(--ui-font-body); color: var(--ui-mute); }
${C} .cc-wp-w { min-height: 0; width: auto; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; font: inherit; line-height: inherit; color: var(--ui-faint); cursor: pointer; text-decoration: underline dotted transparent; text-underline-offset: 3px; }
${C} .cc-wp-w.on { font-weight: 600; color: var(--ui-ink); }
${C} .cc-wp-w.maybe { font-style: italic; color: var(--ui-mute); }
${C} .cc-wp-w:hover, ${C} .cc-wp-w:focus-visible, ${C} .cc-wp-w[aria-expanded="true"] { text-decoration-color: currentColor; }
${C} .cc-wp-tip { flex: none; width: 100%; box-sizing: border-box; margin: 2px 0 0; padding: 0 0 0 7px; border-left: 2px solid var(--ui-border); }`;

const dataUri = f => { const ext = path.extname(f).slice(1), mime = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg" }[ext]; return mime && fs.existsSync(f) ? `data:${mime};base64,${fs.readFileSync(f).toString("base64")}` : null; };
const CSS_FILES = ["system", "theme", "tokens", "primitives", "cards-chat", "look-classic-tokens", "look-classic"];
let missing = 0;
const cssOf = f => fs.readFileSync(`${SYSP}styles/${f}.css`, "utf8").replace(/url\((["']?)(\.\.\/[^)"']+)\1\)/g, (m, q, rel) => { const u = dataUri(path.resolve(`${SYSP}styles`, rel.split(/[?#]/)[0])); if (!u) { missing++; return "url(\"data:,\")"; } return `url("${u}")`; });
/* Only the faces the cards use (the system also ships Cinzel 500 and Lilita One for other surfaces). */
const SYS_CSS = CSS_FILES.map(cssOf).join("\n");
const PAGE_CSS = `
  /* ---- the page (not proposed) ---- */
  html { background: var(--ui-bg); }
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; line-height: 1.45; background: var(--ui-bg); color: var(--ui-ink); }
  .bar { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 8px 16px; background: var(--ui-panel); border-bottom: 1px solid var(--ui-border); font-size: 13px; }
  .bar b { font-weight: 600; margin-right: auto; }
  .seg { display: inline-flex; border: 1px solid var(--ui-border); border-radius: 4px; overflow: hidden; }
  .seg button { margin: 0; padding: 4px 10px; min-height: 28px; border: 0; border-radius: 0; background: none; font: inherit; color: var(--ui-mute); cursor: pointer; }
  .seg button[aria-pressed="true"] { background: var(--ui-panel-2); color: var(--ui-ink); font-weight: 600; }
  main { padding: 6px 16px 40px; max-width: 1320px; margin: 0 auto; }
  h1 { font: 600 24px/1.2 "Source Serif 4", serif; margin: 14px 0 6px; }
  h2 { font: 600 18px/1.25 "Source Sans 3", sans-serif; margin: 0 0 4px; }
  h3 { font: 600 13.5px/1.3 "Source Sans 3", sans-serif; margin: 0 0 6px; color: var(--ui-ink); }
  main p, main li { max-width: 760px; color: var(--ui-mute); margin: 0 0 10px; } main p b, main li b { color: var(--ui-ink); font-weight: 600; }
  main ul { padding-left: 18px; margin: 0 0 10px; } main li { margin-bottom: 4px; }
  section { scroll-margin-top: 50px; padding: 18px 0 8px; border-top: 1px solid var(--ui-border); margin-top: 14px; }
  .grid { display: flex; flex-wrap: wrap; gap: 18px 30px; align-items: flex-start; }
  .two { display: flex; flex-wrap: wrap; gap: 12px 16px; align-items: flex-start; }
  .pair { margin: 0 0 8px; }
  figure { margin: 0; width: 300px; max-width: 100%; } figcaption { font-size: 12px; color: var(--ui-faint); margin: 0 0 4px; }
  figure.wide figcaption { min-height: 34px; color: var(--ui-mute); }
  ol.chat-log { list-style: none; margin: 0; padding: 0; } ol.chat-log > li { list-style: none; margin: 0; }
  .cc-card button { cursor: pointer; font-family: inherit; }
  svg.ic { width: 1em; height: 1em; fill: currentColor; flex: none; }
  i[data-ic] { display: inline-flex; font-style: normal; line-height: 1; }
  * { animation: none !important; }
  /* ---- THE PROPOSAL ---- */
${WP_CSS}`;

/* ------------------------------------------------------------------ the page */
const pick = "A";
const extra = `<div class="pair"><h3>After the damage is rolled</h3><div class="two">
${fig("Damage rolled, the line open: it now says how much Guard there was to ignore.", card(S1D(false), "A", { open: true })).replace("<figure>", '<figure class="wide">')}
${fig("Applied, folded. The damage ledger (the = button) already writes \u201cGuard (3 of 5 ignored)\u201d.", card(S1D(true), "A")).replace("<figure>", '<figure class="wide">')}
</div></div>
<div class="pair"><h3>Several targets: Final Verdict with the Mattock</h3><div class="two">
${fig("One line for the card. Puncture names the one target it counts for.", card(SM, "A")).replace("<figure>", '<figure class="wide">')}
${fig("Open: who it counts for, and who not.", card(SM, "A", { open: true })).replace("<figure>", '<figure class="wide">')}
</div></div>
<div class="pair"><h3>A player's view while the GM hides target details</h3><div class="two">
${fig("Puncture is quiet and says its condition. The card never tells what the Soldier wears.", card(S1, "A", { view: PLAYER })).replace("<figure>", '<figure class="wide">')}
${fig("Open. The GM's own view is the card of state 1.", card(S1, "A", { open: true, view: PLAYER })).replace("<figure>", '<figure class="wide">')}
</div></div>`;
const BODY = `<h1>Weapon properties on the attack card</h1>
<p>A mockup: nothing is built. Each card below is drawn by the system's own code and stylesheets; only the weapon's block is new. The attacks are invented, with the book's numbers. Every fold on this page opens with a click.</p>
<p><b>In play</b> means the property changed this attack. Puncture counts only when the target wears its material, Vicious only on a Critical, Two-handed only when the weapon is held in one hand, Strung only when the other hand holds something. Melee, Ranged and Projectile say which Actions the weapon can make. Tool and Relocate never count in an attack.</p>
<p><b>My pick: A.</b> It tells what is in play without a click, costs one line, and reads the same on a card with several targets. B adds no height but hides the answer behind a click. C grows to two lines on a weapon with six properties.</p>
${section("a", "A. A line of its own", "A folded line above the card's foot: the weapon, then the properties in play at the right. A click opens every property, the ones in play first.", `<div class="grid">${STATES.map(([s, cap]) => pair(s, "A", cap)).join("")}</div>${extra}`)}
${section("b", "B. Inside the roll's fold", "Nothing is added to the card. A click on the result line opens the roll's sum, as today, and the weapon's properties follow it.", `<div class="grid">${STATES.map(([s, cap]) => pair(s, "B", cap, ["folded: as today", "the roll opened"])).join("")}</div>`)}
${section("c", "C. A row of words", "Every property is on the card, under the traits, in the weapon table's order. The ones in play are in ink. A word shows its rule on hover and writes it under the row on a click.", `<div class="grid">${STATES.map(([s, cap]) => pair(s, "C", cap, ["as it stands", "a word clicked"])).join("")}</div>`)}`;
const JS = `(() => {
  const root = document.documentElement, st = { look: "modern", theme: "dark" };
  try { const q = new URLSearchParams(location.search); st.look = q.get("look") || st.look; st.theme = q.get("theme") || st.theme; } catch (e) {}
  const paint = () => {
    for (const el of [root, document.body]) { el.classList.toggle("theme-dark", st.theme === "dark"); el.classList.toggle("theme-light", st.theme === "light"); }
    root.classList.toggle("look-classic", st.look === "classic");
    for (const b of document.querySelectorAll("[data-set]")) b.setAttribute("aria-pressed", String(st[b.dataset.set] === b.dataset.v));
  };
  document.addEventListener("click", ev => {
    const s = ev.target.closest("[data-set]");
    if (s) { st[s.dataset.set] = s.dataset.v; return paint(); }
    // the system's own handler for a card's folds (module/twod12.mjs), copied
    const tg = ev.target.closest("[data-cc-toggle], [data-cc-more]");
    if (tg) {
      const card = tg.closest(".cc-card"), id = tg.dataset.ccToggle;
      const panel = id !== undefined ? card.querySelector('[data-cc-panel="' + id + '"]') : tg.closest(".cc-trow")?.querySelector(".cc-adjrow");
      const open = !panel?.classList.contains("open");
      panel?.classList.toggle("open", open); tg.setAttribute("aria-expanded", String(open));
      return;
    }
    // C: a word writes its line under the row (one at a time)
    const w = ev.target.closest("[data-wp]");
    if (w) {
      const bar = w.closest(".cc-wp-bar"), was = w.getAttribute("aria-expanded") === "true";
      for (const x of bar.querySelectorAll("[data-wp]")) x.setAttribute("aria-expanded", "false");
      for (const x of bar.querySelectorAll("[data-wp-tip]")) x.hidden = true;
      if (!was) { w.setAttribute("aria-expanded", "true"); bar.querySelector('[data-wp-tip="' + w.dataset.wp + '"]').hidden = false; }
    }
  });
  paint();
})();`;
const html = `<!doctype html>
<html lang="en" class="twod12-type theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: weapon properties on the attack card</title>
<meta name="claude:search" content="Mockup of a tabletop RPG attack chat card that shows the weapon's properties and which ones counted. Three options to compare, folded and open, with a switch for the Modern and Classic looks, dark and light.">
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
fs.writeFileSync(HERE + "weapon-props.css", WP_CSS + "\n");
console.log(`wrote index.html ${Math.round(html.length / 1024)} KB, weapon-props.css; urls not found: ${missing}`);
