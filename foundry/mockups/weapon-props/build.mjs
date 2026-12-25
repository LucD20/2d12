// Mockup, round 2: (1) the weapon's properties on an attack's chat card, inside the roll's fold, as names that open their rule (Lucas,
// 2026-12-25: "B but dont write their descriptions out, just do like a click on it opens the rules page, that we have been doing");
// (2) the roll dialog: one Roll button, the weapon's use (in hand, thrown, Fists) chosen away from it ("For fists and thrown, dont place a
// button at the bottom, it will certainly cause misclick. Mockup a toggle or another area to place it in the roll dialog").
// A MOCKUP: nothing in foundry/twod12 changes.
//   node foundry/mockups/weapon-props/build.mjs   ->  index.html (one file: the stylesheets, the fonts and the icons are inside it), weapon-props.css
// Drawn by the system's own code with the live stylesheets, both looks: the cards by chatcards.mjs cardContent, the dialogs by rolldlg.mjs
// dialogHtml, the rule's window by pickwindow.mjs pickWindowHtml. What the mockup adds is WP_CSS (cc-wp*, rd-w* classes, --ui-* tokens only),
// the block's HTML (wpLine) and the dialog's control (useCtl). Every state of a dialog is drawn here; the page only shows one at a time.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../npc-hud-icons.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url));
const SYS = new URL("../../twod12/", import.meta.url).href, SYSP = fileURLToPath(SYS);
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u", isGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(SYS + "module/chatcards.mjs"), CF = await import(SYS + "module/config.mjs"), RL = await import(SYS + "module/roll.mjs");
const RD = await import(SYS + "module/rolldlg.mjs"), PW = await import(SYS + "module/pickwindow.mjs");
const T = CF.TWOD12, esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const EXTRA = { equals: ["0 0 448 512", "M48 128c-17.7 0-32 14.3-32 32s14.3 32 32 32h352c17.7 0 32-14.3 32-32s-14.3-32-32-32H48zm0 192c-17.7 0-32 14.3-32 32s14.3 32 32 32h352c17.7 0 32-14.3 32-32s-14.3-32-32-32H48z"] };
const ic = n => { const [vb, d] = ICONS[n] ?? EXTRA[n]; return `<svg class="ic" viewBox="${vb}" aria-hidden="true"><path d="${d}"/></svg>`; };
const FA = html => html.replace(/<i class="fa-(?:solid|regular) fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => (ICONS[n] || EXTRA[n] ? `<i class="${rest.trim()}" data-ic="${n}"${attrs}>${ic(n)}</i>` : m));

/* ================================================================== PART 1: the chat card */
/* The weapons (book, Chapter 15, the weapon tables). */
const WEAPONS = {
  mattock: { name: "Mattock", props: ["melee", "puncture", "relocate", "tool", "twohanded", "vicious"], puncture: { amount: 3, material: "mail" } },
  bow: { name: "Hunting Bow", props: ["projectile", "ranged", "strung"] }
};
const label = (w, p) => (p === "puncture" ? `Puncture ${w.puncture.amount} (${T.armorMaterials[w.puncture.material]})` : T.weaponTraits[p] ?? p);
/* The heading each name opens (book/rules-src/15-gear.md): inline.mjs openBook({ ref, doc }). Melee and Ranged have no heading of their own:
   their one rule is the second paragraph of "Properties". Two-handed's rule is in "Hands". */
const DOC = "Chapter 15";
const REF = { melee: "Properties", ranged: "Properties", projectile: "Projectile", puncture: "Puncture", vicious: "Vicious", twohanded: "Hands", strung: "Strung", relocate: "Relocate (property)", tool: "Tool",
  light: "Light (property)", long: "Long", thrown: "Thrown", reload: "Reload (property)" };
/**
 * What the code would gain (pure, beside chatcards.mjs): the weapon's properties on this attack against ONE target, the ones in play first.
 * a: { weapon, grip: "2h" | "1h", otherHand: bool }; t: { material, crit }; hidden: the viewer may not know the target's details (the setting
 * "Hide target details", a player's view): what depends on the target is then never marked. A row: { p, label, ref, on }.
 */
function propRows(a, t, hidden = false) {
  const w = a.weapon;
  const on = p => (p === "puncture" ? !hidden && t.material === w.puncture.material : p === "vicious" ? !!t.crit : p === "twohanded" ? a.grip === "1h" : p === "strung" ? !!a.otherHand : false);
  return w.props.map((p, i) => ({ p, i, label: label(w, p), ref: REF[p], on: on(p) })).sort((x, y) => Number(y.on) - Number(x.on) || x.i - y.i);
}
/* The block: the weapon's name, then each property a name that opens its rule. No sentence. */
const wpLine = (a, t, hidden) => `<div class="cc-wp"><span class="cc-wp-n">${esc(a.weapon.name)}</span>${propRows(a, t, hidden).map(r => `<a class="cc-wp-l${r.on ? " on" : ""}" role="button" tabindex="0" data-book="${esc(r.ref)}">${esc(r.label)}</a>`).join("")}</div>`;
/* Put a block at the end of one roll's fold (breakdownHtml's panel: its sum ends with the Total row). */
function intoFold(h, id, block) {
  const p = h.indexOf(`data-cc-panel="${id}"`), t = p < 0 ? -1 : h.indexOf("cc-rb-totrow", p), e1 = t < 0 ? -1 : h.indexOf("</div>", t), e2 = e1 < 0 ? -1 : h.indexOf("</div>", e1 + 6);
  if (e2 < 0) throw new Error(`the roll's fold ${id} was not found`);
  return h.slice(0, e2 + 6) + block + h.slice(e2 + 6);
}

/* The attacks (invented; the numbers follow the book). */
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
const S1 = { who: "Thaugrim", m: { ...basic("mattock", "1", MEL), rows: [row("Soldier", [6], [7], 2, 14)] }, a: { weapon: WEAPONS.mattock, grip: "2h" }, targets: [{ material: "mail" }] };
const S2 = { who: "Thaugrim", m: { ...basic("mattock", "1", MEL), rows: [row("Knight", [11], [11], 2, 16)] }, a: { weapon: WEAPONS.mattock, grip: "2h" }, targets: [{ material: "plate" }] };
const S3 = { who: "Sylwen", m: { ...basic("bow", "8 / 16 / 24", RNG), rows: [row("Goblin Sneak", [5], [8], 2, 13)] }, a: { weapon: WEAPONS.bow, otherHand: false }, targets: [{ material: "leather" }] };
/* Several targets: Final Verdict (book/cards/paladin.json; 2 AP, Encounter, a 1 Emanation, one roll against each AD) with the Mattock. */
const fv = [row("Soldier", [6], [7], 2, 14), row("Knight", [6], [7], 2, 16), row("Cultist", [6], [7], 2, 12)];
const SM = { who: "Thaugrim", m: { kind: "attack", name: "Final Verdict", freq: "encounter", cost: "2 AP", traitsHtml: traits(["area", "divine", "melee", "signature", "strike", "weapon"]), hasDamage: true,
  tline: { targets: "All enemies in the Area", dist: "", names: fv.map(r => r.name) }, shared: { d: [[6], [7]], mod: 2 },
  outcomes: { 1: { parts: [pl("1d8", "Ho", "M")] }, 2: { parts: [pl("6 + 1d6!"), pl("2d8", "Ho", "M")] }, 3: { parts: [pl("11 + 1d6!"), pl("3d8", "Ho", "M")] } },
  effectsHtml: "Each target you hit is Pushed 1 and sheds Bright light in a 1 Emanation for 1 round.", effectsFrom: 2, rows: fv },
  a: { weapon: WEAPONS.mattock, grip: "2h" }, targets: [{ material: "mail" }, { material: "plate" }, { material: "cloth" }] };
for (const s of [S1, S2, S3, SM]) { s.m.tline.names = s.m.rows.map(r => r.name); s.targets.forEach((t, i) => { t.crit = !!s.m.rows[i].crit; }); }
if (S1.m.rows[0].tier !== 2 || S1.m.rows[0].crit || !S2.m.rows[0].crit || S3.m.rows[0].tier !== 2) throw new Error("an example's roll is not the Tier its caption says");

/* A card with its block, as a chat message. open: the folds drawn open ([0] for the first roll's). */
const GM = CC.viewOf({ gm: true }), PLAYER = CC.viewOf({ author: true, hideDef: true, hideTgt: true });
const top = who => `<div class="tw-top"><span class="tw-who"><b>${who}</b></span><span class="message-metadata"><time>2m ago</time></span></div>`;
function card(s, { open = [], view = GM } = {}) {
  let h = CC.cardContent(s.m, view);
  s.m.rows.forEach((r, k) => { h = intoFold(h, `r${k}`, wpLine(s.a, s.targets[k], view.hideTgt)); });
  for (const k of open) {
    const i = h.indexOf(`data-cc-panel="r${k}"`), c = h.lastIndexOf('class="cc-break cc-rb', i);
    h = h.slice(0, c) + h.slice(c, i).replace('cc-break cc-rb"', 'cc-break cc-rb open"') + h.slice(i);
    h = h.replace(`data-cc-toggle="r${k}" aria-expanded="false"`, `data-cc-toggle="r${k}" aria-expanded="true"`);
  }
  h = FA(h).replace(/(<div class="cc-card[^>]*>)/, `$1${top(s.who)}`);
  return `<ol class="chat-log"><li class="chat-message message flexcol"><div class="message-content">${h}</div></li></ol>`;
}
const fig = (cap, html, cls = "") => `<figure${cls ? ` class="${cls}"` : ""}><figcaption>${cap}</figcaption>${html}</figure>`;
const pair = (h3, figs) => `<div class="pair"><h3>${h3}</h3><div class="two">${figs.join("")}</div></div>`;

/* The rule's window, as inline.mjs openBook opens it while no Journal page has the heading's name (pickwindow.mjs pickConfirm's model). */
const win = (title, cls, inner, w) => `<div class="application ${cls} themed theme-dark" style="width:${w}px"><header class="window-header"><h1 class="window-title">${esc(title)}</h1><button type="button" class="header-control mk-x" data-close aria-label="Close">&times;</button></header><section class="window-content">${inner}</section></div>`;
const bookWin = ref => win(ref, "twod12 classwin pickwin pw-compact", `<div class="cw">${FA(PW.pickWindowHtml({ name: ref, sub: DOC, icon: "fa-book-open", stats: [], message: "", confirm: "Close",
  sections: [{ title: "", html: `<div class="cw-sub pw-text">${CF.highlightText(`<b>${esc(ref)}</b> is a rule of the book (${esc(DOC)}): read it there. When the book is imported into Foundry as a Journal, this link opens its page.`)}</div>` }] })).replace(/data-cancel/, "data-cancel data-close").replace(/data-confirm/, "data-confirm data-close")}</div>`, 420);
const REFS = [...new Set([...WEAPONS.mattock.props, ...WEAPONS.bow.props].map(p => REF[p]))];

/* ================================================================== PART 2: the roll dialog */
const trs = l => l.map(k => ({ key: k, label: T.traits[k] ?? k, group: CF.traitGroupOf(k) }));
const tiersOf = (a, sub) => ({ 1: { parts: [pl(a[0], sub)], riders: [] }, 2: { parts: [pl(a[1], sub)], riders: [] }, 3: { parts: [pl(a[2], sub)], riders: [] } });
/* A way to make the Basic Attack (Arms +2). Dirk: [V] 0 / 2 + 1d4! / 4 + 1d4!, Range 1, Thrown 4 / 8 / 12 (thrown: 1 less on Tiers 2 and 3).
   Fists: [V] 0 / 2 / 1d4!, Blunt, Range 1. Arming Sword: [V] 0 / 3 + 1d4! / 4 + 1d6!, Slash / Pierce. */
const USES = {
  hand: { l: "Dirk", say: "<b>Dirk</b> in hand", name: "Dirk", traits: MEL, dist: "1", max: 1, tiers: ["1d4!", "4 + 1d4!", "6 + 2d4!"], sub: "Pi", subs: [["Pi", "Pierce"], ["Sl", "Slash"]] },
  throw: { l: "Dirk, thrown", say: "<b>Dirk, thrown</b> · leaves your hand", name: "Dirk", thrown: true, traits: ["arms", "ranged", "strike", "weapon"], dist: "4 / 8 / 12", far: 4, max: 12, tiers: ["1d4!", "3 + 1d4!", "5 + 2d4!"], sub: "Pi", subs: [["Pi", "Pierce"], ["Sl", "Slash"]] },
  fists: { l: "Fists", say: "<b>Fists</b>", name: "Fists", traits: MEL, dist: "1", max: 1, tiers: ["1d4!", "4", "2 + 2d4!"], sub: "Bl", subs: [] },
  sword: { l: "Arming Sword", name: "Arming Sword", traits: MEL, dist: "1", max: 1, tiers: ["1d4!", "5 + 1d4!", "6 + 2d6!"], sub: "Sl", subs: [] }
};
const critHtml = '<span class="rdc-pv v"><i class="dti dti-v rd-pv" aria-hidden="true"></i> 1d10!</span>';
const version = u => ({ ap: 1, cost: "1 AP", traits: trs(u.traits), meta: { targets: "One creature", dist: u.thrown ? `Thrown ${u.dist}` : u.dist, vs: "AD" }, tiers: tiersOf(u.tiers, u.sub), crit: critHtml, effects: "", noTiers: false,
  card: { top: [], before: [], after: [{ label: "Critical", html: "" }], roll: { label: "Attack" } } });
const bane = (id, n, text) => ({ id, fx: id, scope: "shared", row: "banes", kind: "bane", n, label: text, start: "on" });
/* The Banes a use takes in a scene. sc: { squares, fistsBane (only the off hand is free), offhand: the use made with the off hand } */
const banesOf = (k, sc) => [...(k === "fists" && sc.fistsBane ? [bane("syn:hand", 1, "Fists, off hand only")] : []), ...(k === "throw" && sc.squares > USES.throw.far ? [bane("syn:range", sc.squares > 8 ? 2 : 1, sc.squares > 8 ? "Maximum range" : "Far range")] : [])];
const outOf = (k, sc) => (sc.squares > USES[k].max ? `out of range (${USES[k].dist})` : "");
const baseInp = (u, chips) => ({ name: "Basic Attack", flavor: "You strike with the weapon in your hands.", freq: "atwill", freqLabel: "At-will", freqColor: "", versions: [version(u)], ap: 1, roll: { name: "Arms", mod: 2 }, canForce: false, multi: false, showOdds: true,
  rollModes: [["publicroll", "Public Roll"], ["gmroll", "Private GM Roll"]], rollMode: "publicroll", weaponSubs: u.subs.map(([key, l]) => ({ key, label: l })), chips,
  creatures: [{ uuid: "g", name: "Goblin Sneak", def: "AD", dc: 13, dcParts: ["11", "+ 2 (Leather)"] }] });
const rdWin = inner => `<div class="scrollx">${win("Basic Attack: Sylwen", "twod12 rolldlg", `<div class="rd">${FA(inner)}</div>`, 580)}</div>`;
const draw = inp => RD.dialogHtml(inp, RD.newState(inp));
/* The control: the system's segmented buttons (.rd-vers). A choice out of range stays, struck (.cant), and can't be chosen. */
const useCtl = (keys, cur, sc, labels = {}) => `<div class="rd-vers rd-wuse" role="group" aria-label="Weapon">${keys.map(k => { const out = outOf(k, sc); return `<button type="button" data-go="${k}" aria-pressed="${k === cur}"${out ? ` class="cant" disabled title="${esc(out)}"` : ""}>${esc(labels[k] ?? USES[k].l)}</button>`; }).join("")}</div>`;
const outNote = (keys, sc) => { const o = keys.filter(k => outOf(k, sc)); return o.length ? `<i class="rd-wout">${esc(o.map(k => USES[k].l).join(", "))}: ${esc(sc.target ?? "Goblin Sneak")} ${esc(outOf(o[0], sc))}</i>` : ""; };
/* What the foot says beside its one Roll: plain text, never a button. */
const say = (h, k) => h.replace('<span class="rd-bar-act">', `<span class="rd-foot-live rd-wsay">${USES[k].say}</span><span class="rd-bar-act">`);
const one = (k, sc) => draw(baseInp(USES[k], banesOf(k, sc)));
/* Placement 1: in the card's head, beside the damage subtype. */
const place1 = (k, keys, sc) => say(one(k, sc).replace("</h1>", `</h1>${useCtl(keys, k, sc)}`), k);
/* Placement 2: a "Weapon" line of the card, over Distance. */
const place2 = (k, keys, sc) => say(one(k, sc).replace('<div class="rdc-grid">', `<div class="rdc-l rd-wline"><b>Weapon</b><span>${useCtl(keys, k, sc)}${outNote(keys, sc)}</span></div><div class="rdc-grid">`), k);
/* Today's columns (rolldlg.mjs dualHtml), as actions.mjs builds them for one Thrown weapon. */
const col = (k, sc, hand) => ({ id: k, name: USES[k].name, hand, mode: USES[k].thrown ? "ranged" : "melee", thrown: !!USES[k].thrown, dist: `${USES[k].thrown ? "thrown " : ""}${USES[k].dist}`, out: outOf(k, sc) ? `Goblin Sneak ${outOf(k, sc)}` : "", banes: banesOf(k, sc).map(b => ({ id: b.id, n: b.n, text: b.label })), mods: [], tiers: { 1: tiersOf(USES[k].tiers, USES[k].sub) } });
const dualInp = (cols, u = USES.hand) => ({ ...baseInp(u, []), dual: { current: cols[0].id, weapons: cols, apart: [] } });
const today = sc => draw(dualInp([col("hand", sc, "main hand"), col("throw", sc, "main hand")]));
/* Placement 3: today's columns, one for each use; a column's head is the choice; one Roll. */
const HANDS = { hand: "in hand", throw: "thrown", fists: "off hand" };
function place3(k, keys, sc) {
  let h = draw(dualInp(keys.map(x => col(x, sc, HANDS[x])), USES[k]));
  keys.forEach(x => { const out = outOf(x, sc); h = h.replace(`<span><b>${USES[x].name}</b> <small>${HANDS[x]}</small></span>`, `<span><button type="button" class="rd-wcol${out ? " cant" : ""}" data-go="${x}" aria-pressed="${x === k}"${out ? " disabled" : ""}><b>${USES[x].name}</b> <small>${HANDS[x]}</small></button></span>`); });
  h = h.replace('class="rd-dual"', `class="rd-dual rd-wpick pk${keys.indexOf(k) + 1}"`).replace(/<span class="rd-bar-act">[\s\S]*?<\/span><\/footer>/, '<span class="rd-bar-act"><button type="button" class="rd-go" data-act="roll">Roll</button></span></footer>');
  return say(h, k);
}
/* Two held weapons (Lucas, group2, v0.0.444: a Roll button a weapon): the columns and their two buttons stay; the Thrown weapon's use is a
   toggle in its column's head, and its button says "(thrown)" as it does today. */
function dual2(k, sc) {
  const off = bane("syn:hand", 1, "Off hand (Light)"), c = col(k, sc, "off hand");
  c.banes = [{ id: off.id, n: 1, text: off.label }, ...c.banes.filter(b => b.id !== "syn:hand")];
  const h = draw(dualInp([col("sword", sc, "main hand"), c], USES.sword));
  return h.replace("<span><b>Dirk</b> <small>off hand</small></span>", `<span><b>Dirk</b> <small>off hand</small>${useCtl(["hand", "throw"], k, sc, { hand: "In hand", throw: "Thrown" })}</span>`);
}
/* A dialog with its states: the page shows the chosen one. */
const dset = (states, cur) => `<div class="dset">${Object.entries(states).map(([k, h]) => `<div class="dst" data-k="${k}"${k === cur ? "" : " hidden"}>${rdWin(h)}</div>`).join("")}</div>`;
const each = (keys, f) => Object.fromEntries(keys.filter(k => !outOf(k, f.sc)).map(k => [k, f(k)]));
const ADJ = { squares: 1, fistsBane: true }, FAR = { squares: 6, fistsBane: true }, FULL = { squares: 1 };
const K3 = ["hand", "throw", "fists"], K2 = ["hand", "throw"];
const withSc = (sc, f) => Object.assign(f, { sc });

/* ================================================================== the styles */
/* THE PROPOSAL: what cards-chat.css (cc-wp*) and items-dialogs.css (rd-w*) would gain. Layout only, --ui-* tokens only; nothing for one look. */
const C = ".twod12-type .twod12.chat.cc .cc-card", R = ".twod12-type .twod12.rolldlg";
const WP_CSS = `/* 1. The weapon's properties in the roll's fold (mockup weapon-props). The one rule is the block's own line under the roll's Total. */
${C} .cc-wp { display: flex; flex-wrap: wrap; align-items: baseline; gap: 1px 10px; margin: 6px 0 0; padding: 5px 0 0; border-top: 1px solid var(--ui-border); font: 400 12px/1.5 var(--ui-font-body); color: var(--ui-mute); }
${C} .cc-wp-n { font-weight: 600; color: var(--ui-mute); }
${C} .cc-wp-l { color: var(--ui-mute); cursor: pointer; text-decoration: underline dotted var(--ui-faint); text-underline-offset: 3px; }
${C} .cc-wp-l.on { font-weight: 600; color: var(--ui-ink); }
${C} .cc-wp-l:hover, ${C} .cc-wp-l:focus-visible { color: var(--ui-gold); text-decoration-style: solid; text-decoration-color: currentColor; }
/* 2. The roll dialog: how the weapon is used. The control is the system's .rd-vers. */
${R} .rd-wline > span { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; vertical-align: middle; }
${R} .rd-wout { font-size: 12px; color: var(--ui-mute); }
${R} .rdc-head .rd-wuse { margin-left: auto; }
${R} .rd-bar .rd-foot-live.rd-wsay { display: block; text-align: right; padding-right: 4px; white-space: nowrap; }
${R} .rdd-h .rd-wuse { display: flex; margin: 3px 0 2px; }
/* placement 3: a column's head is a button; the columns not chosen are quiet */
${R} .rd-wcol { display: inline-flex; align-items: baseline; gap: 4px; width: auto; min-height: 0; margin: 0; padding: 2px 8px; border: 1px solid var(--ui-btn-secondary-border); border-radius: var(--ui-radius-sm); background: var(--ui-panel); box-shadow: none; font: inherit; color: var(--ui-ink); cursor: pointer; }
${R} .rd-wcol[aria-pressed="true"] { background: var(--ui-btn-primary-bg); border-color: var(--ui-rule-gold); }
${R} .rd-wcol[aria-pressed="true"] b, ${R} .rd-wcol[aria-pressed="true"] small { color: var(--ui-btn-primary-ink); }
${R} .rd-wcol.cant { border-style: dashed; text-decoration: line-through; cursor: default; }
${R} .rd-wcol.cant b, ${R} .rd-wcol.cant small { color: var(--ui-faint); }
${R} .rd-wpick.pk1 .rdd-r:not(.rdd-h) > span:not(:nth-child(2)), ${R} .rd-wpick.pk2 .rdd-r:not(.rdd-h) > span:not(:nth-child(3)), ${R} .rd-wpick.pk3 .rdd-r:not(.rdd-h) > span:not(:nth-child(4)) { opacity: .5; }`;

const dataUri = f => { const ext = path.extname(f).slice(1), mime = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg" }[ext]; return mime && fs.existsSync(f) ? `data:${mime};base64,${fs.readFileSync(f).toString("base64")}` : null; };
const CSS_FILES = ["system", "theme", "tokens", "primitives", "cards-chat", "items-dialogs", "look-classic-tokens", "look-classic"];
let missing = 0;
const cssOf = f => fs.readFileSync(`${SYSP}styles/${f}.css`, "utf8").replace(/url\((["']?)(\.\.\/[^)"']+)\1\)/g, (m, q, rel) => { const u = dataUri(path.resolve(`${SYSP}styles`, rel.split(/[?#]/)[0])); if (!u) { missing++; return "url(\"data:,\")"; } return `url("${u}")`; });
const SYS_CSS = CSS_FILES.map(cssOf).join("\n");
const PAGE_CSS = `
  /* ---- the page (not proposed) ---- */
  *, *::before, *::after { box-sizing: border-box; }   /* as Foundry's own stylesheet sets it */
  html { background: var(--ui-bg); }
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; line-height: 1.45; background: var(--ui-bg); color: var(--ui-ink); }
  .bar { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 8px 16px; background: var(--ui-panel); border-bottom: 1px solid var(--ui-border); font-size: 13px; }
  .bar b { font-weight: 600; margin-right: auto; }
  .seg { display: inline-flex; border: 1px solid var(--ui-border); border-radius: 4px; overflow: hidden; }
  .seg button { margin: 0; padding: 4px 10px; min-height: 28px; border: 0; border-radius: 0; background: none; font: inherit; color: var(--ui-mute); cursor: pointer; }
  .seg button[aria-pressed="true"] { background: var(--ui-panel-2); color: var(--ui-ink); font-weight: 600; }
  main { padding: 6px 16px 40px; max-width: 1320px; margin: 0 auto; }
  main > h1 { font: 600 24px/1.2 "Source Serif 4", serif; margin: 14px 0 6px; }
  main h2 { font: 600 18px/1.25 "Source Sans 3", sans-serif; margin: 0 0 4px; color: var(--ui-ink); border: 0; }
  main h3 { font: 600 13.5px/1.3 "Source Sans 3", sans-serif; margin: 0 0 6px; color: var(--ui-ink); border: 0; }
  main > p, main > section > p, main li { max-width: 760px; color: var(--ui-mute); margin: 0 0 10px; } main p b, main li b { color: var(--ui-ink); font-weight: 600; }
  main ul { padding-left: 18px; margin: 0 0 10px; } main li { margin-bottom: 4px; }
  main > section { scroll-margin-top: 50px; padding: 18px 0 8px; border-top: 1px solid var(--ui-border); margin-top: 14px; }
  .grid { display: flex; flex-wrap: wrap; gap: 18px 30px; align-items: flex-start; }
  .two { display: flex; flex-wrap: wrap; gap: 12px 16px; align-items: flex-start; }
  .pair { margin: 0 0 14px; max-width: 100%; min-width: 0; } figure.bw .application { max-width: 100%; }
  figure { margin: 0; width: 300px; max-width: 100%; } figcaption { font-size: 12.5px; color: var(--ui-mute); margin: 0 0 5px; }
  figure.dlg { width: 590px; } figure.bw { width: 430px; }
  .scrollx { max-width: 100%; overflow-x: auto; padding: 4px; box-sizing: border-box; } figure.bw { padding: 4px; }
  ol.chat-log { list-style: none; margin: 0; padding: 0; } ol.chat-log > li { list-style: none; margin: 0; }
  .cc-card button, .rd button:not(:disabled) { cursor: pointer; } .cc-card button, .rd button, .cw button { font-family: inherit; }
  svg.ic { width: 1em; height: 1em; fill: currentColor; flex: none; }
  i[data-ic] { display: inline-flex; font-style: normal; line-height: 1; }
  * { animation: none !important; }
  /* a Foundry window's frame, standing in for Foundry's own stylesheet (as gallery/looks/rest/page.css) */
  .application { position: relative; display: flex; flex-direction: column; box-sizing: border-box; border: 1px solid var(--ui-border); border-radius: 6px; background: var(--ui-bg); color: var(--ui-ink); overflow: hidden; font-family: "Source Sans 3", sans-serif; font-size: 14px; }
  .application > .window-header { display: flex; align-items: center; gap: 8px; flex: 0 0 34px; padding: 0 10px; background: rgba(0, 0, 0, .55); color: rgb(240, 240, 224); font-size: 14px; }
  .application > .window-header .window-title { flex: 1; margin: 0; font: 400 14px/1 "Source Sans 3", sans-serif; border: 0; color: inherit; }
  .application > .window-header .mk-x { all: unset; opacity: .8; font-size: 16px; padding: 0 4px; cursor: pointer; }
  .application > .window-content { flex: 1; overflow: hidden auto; padding: 16px; display: flex; flex-direction: column; }
  #bookwin { position: fixed; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; padding: 12px; background: rgba(0, 0, 0, .45); }
  #bookwin[hidden] { display: none; } #bookwin .application { max-width: calc(100vw - 24px); box-shadow: 0 6px 30px rgba(0, 0, 0, .6); }
  /* ---- THE PROPOSAL ---- */
${WP_CSS}`;

/* ================================================================== the page */
const dfig = (cap, html) => fig(cap, html, "dlg");
const BODY = `<h1>Weapon properties on the attack card, and the weapon's use in the roll dialog</h1>
<p>A mockup: nothing is built. The cards, the dialogs and the rule's window are drawn by the system's own code and stylesheets; the page adds the weapon's line in the roll's fold and the control that chooses how the weapon is used. The attacks are invented, with the book's numbers. The folds, the property names and the dialogs' choices work on this page.</p>
<section id="chat"><h2>1. The chat card: the properties in the roll's fold</h2>
<p>Lucas chose B: nothing is added to the card. A click on the result line opens the roll's sum, as today; after the total comes the weapon's name and its properties, as names only. The ones that changed this attack are first and in ink. A click on a name opens its rule.</p>
<div class="grid">
${pair("Mattock, Tier 2, the Soldier wears Mail", [fig("Folded: the card as it is today.", card(S1)), fig("The roll opened. Puncture is in play.", card(S1, { open: [0] }))])}
${pair("Mattock, a Critical, the Knight wears Plate", [fig("Folded.", card(S2)), fig("Vicious is in play, Puncture is not.", card(S2, { open: [0] }))])}
${pair("Hunting Bow, Tier 2", [fig("Folded.", card(S3)), fig("Nothing is in play: three quiet names.", card(S3, { open: [0] }))])}
${pair("Several targets: Final Verdict with the Mattock", [fig("Folded. Each target has its own fold, as today.", card(SM)), fig("The line is in each target's fold and speaks for that target: Puncture is in ink for the Soldier, quiet for the Cultist.", card(SM, { open: [0, 2] }))])}
${pair("A player's view while the GM hides target details", [fig("Puncture depends on what the target wears, so it is never marked here. Vicious, Two-handed and Strung depend on the roll and the attacker, and would be.", card(S1, { open: [0], view: PLAYER })), fig("The window a name opens today. The book is not in Foundry as a Journal yet, so openBook shows this note; once a Journal page is named Puncture, the same click opens that page.", bookWin("Puncture"), "bw")])}
</div>
<p>What each name opens (a heading of Chapter 15): Puncture, Vicious, Strung, Projectile, Tool, Relocate (property). <b>Two-handed</b> opens Hands, where its rule is. <b>Melee</b> and <b>Ranged</b> have no heading of their own: they open Properties, whose second paragraph is their rule.</p>
</section>
<section id="dlg-today"><h2>2. The roll dialog today</h2>
<p>Sylwen holds a Dirk in her main hand, her other hand is free, and the Goblin Sneak is adjacent. Today a Thrown weapon gives two columns and two buttons in the foot, side by side: Roll · Dirk and Roll · Dirk (thrown). The Fists are not offered, though the book counts them as a wielded weapon while a hand is free.</p>
${dfig("Today (rolldlg.mjs dualHtml, the columns actions.mjs builds).", rdWin(today(ADJ)))}
</section>
<section id="dlg-2"><h2>3. Placement A: a Weapon line in the card (my pick)</h2>
<p>The foot has one Roll. The choice is the card's first line, over the Distance it changes. Choosing changes the traits, the Distance, the Tiers, the roll's Banes and the sum in place, without rolling. The foot says the chosen way in plain text beside Roll. Try the three choices.</p>
<p><b>Why this one:</b> the choice sits at the top of the card on the line it changes, as far from Roll as the window allows, and the same control fits a weapon's column when two weapons are held.</p>
${dfig("Dirk in the main hand, the other hand free, an adjacent target. It starts on the weapon in hand. The Fists take 1 Bane: only the off hand is free.", dset(each(K3, withSc(ADJ, k => place2(k, K3, ADJ))), "hand"))}
<div class="pair"><h3>The same placement in three other scenes</h3><div class="grid">
${dfig("The target is 6 squares away. It starts on thrown, as today's code does by itself. The Dirk in hand and the Fists stay, struck, with the reason. Thrown takes 1 Bane for the far range.", dset(each(K3, withSc(FAR, k => place2(k, K3, FAR))), "throw"))}
${dfig("Both hands full (the Dirk and a torch): the Fists are not a choice.", dset(each(K2, withSc(FULL, k => place2(k, K2, FULL))), "hand"))}
${dfig("Two held weapons, an Arming Sword and a Dirk in the off hand. The two Roll buttons Lucas approved stay. The Dirk's use is a toggle in its column's head; thrown, its button says so, as today.", dset({ hand: dual2("hand", FULL), throw: dual2("throw", FULL) }, "hand"))}
</div></div>
</section>
<section id="dlg-1"><h2>4. Placement B: a toggle in the head</h2>
<p>The same three choices in the card's head, in the look of the AP versions. With a weapon of two damage subtypes the head then carries two toggles side by side, and a spell's head already has its ranks and versions there.</p>
${dfig("Dirk in the main hand, the other hand free, an adjacent target.", dset(each(K3, withSc(ADJ, k => place1(k, K3, ADJ))), "hand"))}
</section>
<section id="dlg-3"><h2>5. Placement C: pick a column</h2>
<p>Today's columns stay, one for each way, and a column's head is the choice. Everything is compared at a glance and nothing changes place, but the card is denser, the traits and the result box can't follow the choice, and three columns are tight.</p>
${dfig("Dirk in the main hand, the other hand free, an adjacent target.", dset(each(K3, withSc(ADJ, k => place3(k, K3, ADJ))), "hand"))}
</section>
<div id="bookwin" hidden>${REFS.map(r => `<div data-ref="${esc(r)}" hidden>${bookWin(r)}</div>`).join("")}</div>`;
const JS = `(() => {
  const root = document.documentElement, st = { look: "modern", theme: "dark" }, bw = document.getElementById("bookwin");
  try { const q = new URLSearchParams(location.search); st.look = q.get("look") || st.look; st.theme = q.get("theme") || st.theme; } catch (e) {}
  const paint = () => {
    for (const el of [root, document.body, ...document.querySelectorAll(".themed")]) { el.classList.toggle("theme-dark", st.theme === "dark"); el.classList.toggle("theme-light", st.theme === "light"); }
    root.classList.toggle("look-classic", st.look === "classic");
    for (const b of document.querySelectorAll("[data-set]")) b.setAttribute("aria-pressed", String(st[b.dataset.set] === b.dataset.v));
  };
  const book = ref => { for (const x of bw.children) x.hidden = x.dataset.ref !== ref; bw.hidden = false; };
  document.addEventListener("click", ev => {
    const s = ev.target.closest("[data-set]");
    if (s) { st[s.dataset.set] = s.dataset.v; return paint(); }
    if (ev.target === bw || ev.target.closest("#bookwin [data-close]")) { bw.hidden = true; return; }
    const l = ev.target.closest("[data-book]");
    if (l) return book(l.dataset.book);
    // a dialog's choice: show that state of the dialog
    const go = ev.target.closest("[data-go]");
    if (go && !go.disabled) { for (const x of go.closest(".dset").children) x.hidden = x.dataset.k !== go.dataset.go; return; }
    // the system's own handler for a card's folds (module/twod12.mjs), copied
    const tg = ev.target.closest("[data-cc-toggle], [data-cc-more]");
    if (tg) {
      const card = tg.closest(".cc-card"), id = tg.dataset.ccToggle;
      const panel = id !== undefined ? card.querySelector('[data-cc-panel="' + id + '"]') : tg.closest(".cc-trow")?.querySelector(".cc-adjrow");
      const open = !panel?.classList.contains("open");
      panel?.classList.toggle("open", open); tg.setAttribute("aria-expanded", String(open));
    }
  });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") bw.hidden = true; else if (ev.key === "Enter" && ev.target.matches?.("[data-book]")) book(ev.target.dataset.book); });
  paint();
})();`;
const html = `<!doctype html>
<html lang="en" class="twod12-type theme-dark">
<head>
<meta charset="utf-8">
<title>Mockup: weapon properties on the card, the weapon's use in the roll dialog</title>
<meta name="claude:search" content="Mockup for a tabletop RPG's virtual tabletop. An attack chat card lists the weapon's properties inside the roll's fold, each name a link to its rule. A roll dialog with one Roll button, where in hand, thrown or Fists is chosen on a Weapon line; three placements to compare. Switch for the Modern and Classic looks, dark and light.">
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
