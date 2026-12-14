// Mockup: the damage roll window (Lucas, 2026-12-14: "do you think we should do a damage dialog [...] each instance of damage and what each thing
// is adding to the roll, you can add extra damage rolls etc."). A MOCKUP: nothing in foundry/twod12 changes.
//   node foundry/mockups/damage-window/build.mjs && node foundry/mockups/damage-window/shots.cjs
// The chat cards are drawn by the system's own chatcards.mjs. The window is drawn here by hand in the roll window's own markup (rolldlg.mjs: rd-card,
// rd-grp, rd-line, rd-res, rd-bar) with the system's real stylesheets; what it adds is DW_CSS below (dw-* classes, only --ui-* tokens).
// The numbers are examples: only the names and the rules' words are the game's (the stand-ins are named in notes.md).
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
const CC = await import(SYS + "module/chatcards.mjs"), RL = await import(SYS + "module/roll.mjs"), CF = await import(SYS + "module/config.mjs"), RD = await import(SYS + "module/rolldlg.mjs");
const V = CC.viewOf({ gm: true });
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const ic = n => { const [vb, d] = ICONS[n]; return `<svg class="ic" viewBox="${vb}" aria-hidden="true"><path d="${d}"/></svg>`; };
const FA = html => html.replace(/<i class="fa-solid fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => (ICONS[n] ? `<i class="${rest.trim()}" data-ic="${n}"${attrs}>${ic(n)}</i>` : m));
const ART = { Sylwen: "pcs/sylwen.webp", Tobin: "pcs/tobin.png", Kaela: "pcs/kaela.webp", Aveline: "pcs/aveline.png", "Orc Warrior": "npcs/orc-warrior.png", "Goblin Sneak": "npcs/goblin-sneak.png" };
const img = (n, cls = "rd-cimg") => `<img class="${cls}" src="../../twod12/art/${ART[n]}" alt="">`;

/* ------------------------------------------------------------------ the chat cards (the system's own function; no extras: only Damage) */
const D = f => ({ faces: f, total: CC.dieValue(f), first: f[0] });
const row = (name, d1, d2, mod, dc, label) => ({ name, uuid: "t-" + name, total: d1 + d2 + mod, dc, dcLabel: "AD", d1: [d1], d2: [d2], boonFaces: [], baneFaces: [], sources: [], mods: [{ v: mod, label }], ...(() => { const x = RL.keepDice([D([d1]), D([d2])], "", mod, dc); return { tier: x.tier, base: x.base, crit: x.crit, doubles: x.doubles }; })() });
const traits = l => CF.traitChevrons(new Set(l), { compact: true });
const top = (who, ago) => `<div class="tw-top"><span class="tw-who"><img src="../../twod12/art/${ART[who]}" alt=""><b>${who}</b></span><span class="message-metadata"><time>${ago}</time><a aria-label="Delete">${ic("trash")}</a></span></div>`;
const framed = (html, t) => FA(html).replace(/^(<div class="cc-card[^"]*">)/, `$1${t}`);
const P1 = (t, sub, pool = "B") => ({ parts: [{ pool, t, sub }], riders: [] });
const card = (who, ago, m) => framed(CC.attackCardHtml({ kind: "attack", hasDamage: true, ...m, traitsHtml: traits(m.tr) }, V), top(who, ago));
const RNG = ["arms", "projectile", "ranged", "weapon", "strike"], MEL = ["arms", "melee", "weapon", "strike"];
const cardSylwen = card("Sylwen", "16s ago", { name: "Basic Attack", freq: "atwill", cost: "1 AP", tr: RNG, outcomes: { 1: P1("1d4!", "Pi"), 2: P1("1d4!+1 + 2", "Pi"), 3: P1("2d4!+1 + 2", "Pi") },
  tline: { targets: "One creature", dist: "Weapon", names: ["Orc Warrior"] }, rows: [row("Orc Warrior", 6, 7, 3, 13, "Arms")] });
const cardTobin = card("Tobin", "1m ago", { name: "Basic Attack", freq: "atwill", cost: "1 AP", tr: MEL, outcomes: { 1: P1("1d4!", "Pi"), 2: P1("1d4! + 2", "Pi"), 3: P1("1d4!+2 + 2", "Pi") },
  tline: { targets: "One creature", dist: "Weapon", names: ["Goblin Sneak"] }, rows: [row("Goblin Sneak", 9, 10, 2, 12, "Arms")] });
const cardKaela = card("Kaela", "2m ago", { name: "Fire Bolt", freq: "atwill", cost: "1 AP", tr: ["power", "ranged", "strike", "fire", "spell"], outcomes: { 1: P1("1d4!", "Fi"), 2: P1("1d8!", "Fi"), 3: P1("2d6!", "Fi") },
  tline: { targets: "One creature", dist: "6 / 12 / 18 sq.", names: ["Orc Warrior", "Goblin Sneak"] }, rows: [row("Orc Warrior", 10, 8, 3, 13, "Power"), row("Goblin Sneak", 10, 8, 3, 15, "Power")] });
const cardSmite = card("Aveline", "3m ago", { name: "Smite", freq: "encounter", cost: "2 AP", tr: ["signature", "weapon", "strike", "divine"],
  outcomes: { 1: { parts: [{ pool: "M", t: "2d6!", sub: "Ho" }], riders: [] }, 2: { parts: [{ pool: "B", t: "1d8 + 2", sub: "Sl" }, { pool: "M", t: "2d6!", sub: "Ho" }], riders: [] }, 3: { parts: [{ pool: "B", t: "1d8 + 2", sub: "Sl" }, { pool: "M", t: "3d6!", sub: "Ho" }], riders: [] } },
  tline: { targets: "One creature", dist: "Weapon", names: ["Orc Warrior"] }, rows: [row("Orc Warrior", 8, 10, 2, 13, "Signature")] });

/* ------------------------------------------------------------------ the window's pieces (rolldlg.mjs's markup) */
const SUBNAME = { Pi: "Pierce", Sl: "Slash", Ps: "Psychic", Ho: "Holy", Fi: "Fire" };
const sub = s => (s ? ` <b class="rd-sub" style="${CC.subStyle(s)}">${s}</b>` : "");
const pool = p => (p === "M" ? `<i class="rd-pr" aria-hidden="true">${ic("brain")}</i><span class="rd-sr">Resolve</span>` : `<i class="rd-pv" aria-hidden="true">${ic("heart")}</i><span class="rd-sr">Vigor</span>`);
const pv = (p, t, s) => `<span class="rdc-pv ${p === "M" ? "r" : "v"}">${pool(p)} ${esc(t)}${sub(s)}</span>`;
/** A ledger line, as rolldlg.mjs lineHtml draws it. l: { state: on | choice | fixed | na | note, amt (html), name, src, cost, text, extra (html after the name) } */
const line = l => {
  const live = ["on", "choice"].includes(l.state), tag = live ? "button" : "div";
  const word = l.state === "choice" ? " · your choice" : "";
  return `<div class="rd-line ${l.state}${live ? " live" : ""}"><${tag}${live ? ` type="button" aria-pressed="${l.state === "on"}"` : ""} class="rd-ltog"><span class="rd-box" aria-hidden="true"></span><span class="rd-amt dmg">${l.amt ?? ""}</span><span class="rd-l1"><span class="rd-lname">${esc(l.name)}</span>${l.src || word ? ` <span class="rd-lsrc">${esc(l.src ?? "")}${l.src && word ? word : word.replace(/^ · /, "")}</span>` : ""}${l.cost ? `<span class="dw-cost">${l.cost}</span>` : ""}</span></${tag}>${l.text ? `<span class="rd-l2"><span class="rd-l2in">${l.text}</span></span>` : ""}${l.extra ?? ""}</div>`;
};
const amt = (p, t, s) => `${pool(p)} ${esc(t)}${sub(s)}`;
const grp = (title, desc, body, right = "") => `<div class="rd-grp open"><button type="button" class="rd-gh" aria-expanded="true">${RD.rdChevSvg}<b>${esc(title)}</b><span class="rd-gd">${desc}</span>${right ? `<span class="rd-gr">${right}</span>` : ""}</button>${body}</div>`;
const gsub = (name, def, body) => `<div class="rd-gsub open"><button type="button" class="rd-gsubh" aria-expanded="true">${RD.rdChevSvg}${img(name)}<b>${esc(name)}</b><span class="rd-gsd">${def}</span></button>${body}</div>`;
const star = '<svg class="rd-pip rd-sym" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1l1.6 4.4L13 7l-4.4 1.6L7 13l-1.6-4.4L1 7l4.4-1.6z" fill="currentColor"/></svg>';
/** The fixed row of a group (rolldlg.mjs addRowHtml): Empowered by hand, and the new "+ Extra damage". */
const addRow = ({ emp = false } = {}) => `<div class="rd-addrow" role="group" aria-label="Add by hand"><button type="button" class="rd-qb" aria-pressed="${emp}">${star}Empowered</button><button type="button" class="rd-qb dw-add">+ Extra damage</button></div>`;
const seg = (label, opts) => `<span class="dw-pick"><span class="dw-pickl">${label}</span><span class="rd-vers" role="group" aria-label="${esc(label)}">${opts.map(([l, on]) => `<button type="button" aria-pressed="${!!on}">${l}</button>`).join("")}</span></span>`;
/** An extra damage typed by hand: its dice, its pool, its type, a name; the cross takes it away. */
const handLine = (dice, p, s, name) => `<div class="rd-line on dw-hand"><div class="rd-ltog"><span class="rd-box" aria-hidden="true"></span><span class="rd-amt dmg"><input type="text" value="${esc(dice)}" aria-label="Dice"></span><span class="rd-l1"><span class="rd-vers" role="group" aria-label="Pool"><button type="button" aria-pressed="${p !== "M"}">${pool("B")} Vigor</button><button type="button" aria-pressed="${p === "M"}">${pool("M")} Resolve</button></span><select class="rd-mode" aria-label="Damage type">${Object.entries(SUBNAME).map(([k, n]) => `<option${k === s ? " selected" : ""}>${n}</option>`).join("")}</select><input type="text" class="dw-name" value="${esc(name)}" aria-label="Its name on the card"><button type="button" class="dw-x" aria-label="Take this extra damage away">${ic("xmark")}</button></span></div></div>`;
const term = (b, small, cls = "") => `<span class="rd-term${cls ? ` ${cls}` : ""}"><b>${b}</b>${small ? `<small>${esc(small)}</small>` : ""}</span>`;
/** One instance of the damage in the result box: whose, the pool, its terms (each named), its sum. */
const inst = ({ who = "", p, s, terms, tot, after = "" }) => `<div class="rd-rline"><div class="rd-who">${who ? `${img(who)}${esc(who)} <span class="dw-wsep">·</span> ` : ""}<span class="dw-inst ${p === "M" ? "r" : "v"}">${pool(p)} ${p === "M" ? "Resolve" : "Vigor"}</span> <span class="dw-wsub">${SUBNAME[s] ?? ""}</span></div><div class="rd-sum">${terms.map(t => term(t[0], t[1])).join("")}${term(`= ${esc(tot)}${sub(s)}`, after, "tot")}</div></div>`;
const tierLine = (n, html) => `<div class="rdc-l rdc-tier t${n}"><b>Tier ${n}</b><span>${html}</span></div>`;
const head = (name, by, lines) => `<div class="rd-card"><div class="rdc-head"><h1 class="rd-name">${esc(name)}</h1><span class="rdc-cost">${img(by, "dw-by")}${esc(by)}</span></div><div class="rdc-tiers">${lines}</div></div>`;
const bar = (live, go, why = "") => `<footer class="rd-bar"><span class="rd-foot-live" role="status">${live}</span><span class="rd-bar-act"><button type="button" class="rd-go">${go}</button></span></footer>${why ? `<div class="rd-why" role="status">${why}</div>` : ""}`;
const win = (title, theme, inner, w = 580) => `<div class="mk-win" style="width:${w}px"><div class="application twod12 rolldlg dmgwin themed theme-${theme}"><header class="window-header"><h1 class="window-title">${esc(title)}</h1><button type="button" class="header-control" aria-label="Close">${ic("xmark")}</button></header><section class="window-content"><div class="rd">${inner}</div></section></div></div>`;
const body = (h, groups, res) => `<div class="rd-body rd-cardbody">${h}<section class="rd-roll rd-ledger">${groups}</section><div class="rd-res">${res}</div></div>`;

/* ------------------------------------------------------------------ the screens */
// 1 (and 5, 6). Sylwen's Basic Attack, Hunting Bow, Tier 2 against the Orc Warrior
const sylwen = ({ theme = "dark", noAp = false } = {}) => win("Damage · Basic Attack", theme, body(
  head("Basic Attack", "Sylwen", tierLine(2, `${img("Orc Warrior")}<span class="dw-tn">Orc Warrior</span> ${pv("B", "1d4!+1 + 2", "Pi")}`)),
  grp("The damage", "what Tier 2 deals", [
    line({ state: "fixed", amt: amt("B", "1d4!+1", "Pi"), name: "Hunting Bow", src: "the weapon's damage on Tier 2" }),
    line({ state: "fixed", amt: amt("B", "+2", "Pi"), name: "Modifier", src: "Arms, on Tiers 2 and 3" })
  ].join("")) + grp("Extras", "what you can add to this damage", [
    addRow(),
    noAp ? line({ state: "na", amt: amt("B", "+2d6", "Pi"), name: "Steady Draw", cost: "<b>1 AP</b>", text: "Can't be added: you have no AP left (it costs 1 AP)." })
      : line({ state: "choice", amt: amt("B", "+2d6", "Pi"), name: "Steady Draw", cost: "<b>1 AP</b> · once an encounter", text: "2dE more, as the weapon's damage. The Escalation die is a d6 now." })
  ].join("")),
  inst({ p: "B", s: "Pi", terms: [["1d4!+1", "Hunting Bow"], ["+ 2", "Modifier"]], tot: "1d4! + 3" })
) + bar(`Sylwen has <b>${noAp ? "no AP" : "2 AP"}</b> left`, "Roll damage"));

// 2. Tobin's Basic Attack, Dirk, Tier 3 against the Goblin Sneak: two extras ticked, one typed by hand
const tobin = win("Damage · Basic Attack", "dark", body(
  head("Basic Attack", "Tobin", tierLine(3, `${img("Goblin Sneak")}<span class="dw-tn">Goblin Sneak</span> ${pv("B", "1d4!+2 + 2", "Pi")}`)),
  grp("The damage", "what Tier 3 deals", [
    line({ state: "fixed", amt: amt("B", "1d4!+2", "Pi"), name: "Dirk", src: "the weapon's damage on Tier 3" }),
    line({ state: "fixed", amt: amt("B", "+2", "Pi"), name: "Modifier", src: "Arms, on Tiers 2 and 3" }),
    line({ state: "on", amt: amt("B", "+1d6", "Pi"), name: "Open Season", src: "on Goblin Sneak · 1 round", text: "[Strike] Actions the Archer's allies make against it deal 1d6 Pierce more." })
  ].join("")) + grp("Extras", "what you can add to this damage", [
    addRow(),
    line({ state: "on", amt: amt("M", "+2d4!", "Ps"), name: "Dirty Fighting", cost: "once a round", text: "1d4! Psychic for each Boon that counts on this roll: 2 (Flanking, Gang Up)." }),
    line({ state: "on", amt: amt("B", "+1d6", "Pi"), name: "Twist the Knife", src: "a stand-in", cost: "once a round", text: "A second once-a-round extra (not in the game yet), to show two ticked at once." }),
    handLine("1d6", "B", "Fi", "Lamp oil")
  ].join("")),
  inst({ p: "B", s: "Pi", terms: [["1d4!+2", "Dirk"], ["+ 2", "Modifier"], ["+ 1d6", "Open Season"], ["+ 1d6", "Twist the Knife"]], tot: "1d4! + 2d6 + 4" })
  + inst({ p: "B", s: "Fi", terms: [["1d6", "Lamp oil, by hand"]], tot: "1d6" })
  + inst({ p: "M", s: "Ps", terms: [["2d4!", "Dirty Fighting"]], tot: "2d4!" })
) + bar("Uses <b>Dirty Fighting</b> and <b>Twist the Knife</b> for this round", "Roll damage"));
// 2b. the same group later in the round: Dirty Fighting's second use (Low Blow), and when there is none
const lowBlow = win("Damage · Basic Attack", "dark", `<div class="rd-body rd-cardbody"><section class="rd-roll rd-ledger">${grp("Extras", "what you can add to this damage", [
  addRow(),
  line({ state: "choice", amt: amt("M", "+1d4!", "Ps"), name: "Dirty Fighting", src: "second use (Low Blow)", cost: "once a round", text: "Used on Goblin Sneak this round. Low Blow gives a second use against another creature: Orc Warrior is Bloodied." }),
  line({ state: "na", amt: amt("B", "+1d6", "Pi"), name: "Twist the Knife", src: "a stand-in", cost: "once a round", text: "Can't be added: used once this round already." })
].join(""))}</section></div>`);

// 3. Kaela's Fire Bolt with its Overcast (Carry): one roll, two targets, a Tier each
const kaela = win("Damage · Fire Bolt", "dark", body(
  head("Fire Bolt", "Kaela", tierLine(3, `${img("Orc Warrior")}<span class="dw-tn">Orc Warrior</span> ${pv("B", "2d6!", "Fi")}`) + tierLine(2, `${img("Goblin Sneak")}<span class="dw-tn">Goblin Sneak</span> ${pv("B", "1d8!", "Fi")}`)),
  grp("The damage", "on every target", `<div class="rd-lnone">Nothing adds to both. Each target's own lines are below.</div>`)
  + grp("Each target", "its Tier, and what only counts against it", [
    gsub("Orc Warrior", "Tier 3", [
      line({ state: "fixed", amt: amt("B", "2d6!", "Fi"), name: "Fire Bolt", src: "Tier 3" }),
      line({ state: "fixed", amt: amt("B", "+2d8!", "Fi"), name: "Stoke", src: "2 Fireblood stacks released", text: "To one target, chosen before the roll: Orc Warrior." }),
      line({ state: "on", amt: amt("B", "+1d6!", "Fi"), name: "Empowered", src: "by hand", text: "Rolled once, for one creature.", extra: seg("It goes to", [["Orc Warrior", 1], ["Goblin Sneak", 0]]) }),
      line({ state: "note", amt: `<span class="dw-rw">−3</span>`, name: "Resistance Fire 3", src: "a stand-in", text: "Not rolled: taken off when the damage is applied." })
    ].join("")),
    gsub("Goblin Sneak", "Tier 2", [
      line({ state: "fixed", amt: amt("B", "1d8!", "Fi"), name: "Fire Bolt", src: "Tier 2" }),
      line({ state: "note", amt: `<span class="dw-rw">+2</span>`, name: "Weakness Fire 2", src: "a stand-in", text: "Not rolled: added when the damage is applied." })
    ].join(""))
  ].join("")) + grp("Extras", "what you can add to this damage", addRow({ emp: true }) + `<div class="rd-lnone">No extra to choose on this roll.</div>`),
  inst({ who: "Orc Warrior", p: "B", s: "Fi", terms: [["2d6!", "Fire Bolt"], ["+ 2d8!", "Stoke"], ["+ 1d6!", "Empowered"]], tot: "3d6! + 2d8!", after: "then −3 Resistance" })
  + inst({ who: "Goblin Sneak", p: "B", s: "Fi", terms: [["1d8!", "Fire Bolt"]], tot: "1d8!", after: "then +2 Weakness" })
) + bar("One click rolls both targets, each <b>its own dice</b>", "Roll damage"));

// 4. Aveline's Smite (2 AP), Tier 3 against the Orc Warrior: Slash to Vigor and Holy to Resolve
const smite = win("Damage · Smite", "dark", body(
  head("Smite", "Aveline", tierLine(3, `${img("Orc Warrior")}<span class="dw-tn">Orc Warrior</span> ${pv("B", "1d8 + 2", "Sl")} <span class="rd-psep">+</span> ${pv("M", "3d6!", "Ho")}`)),
  grp("The damage", "what Tier 3 deals", [
    line({ state: "fixed", amt: amt("B", "1d8", "Sl"), name: "Longsword", src: "1[W], the weapon's die" }),
    line({ state: "fixed", amt: amt("B", "+2", "Sl"), name: "Modifier", src: "Signature, on Tiers 2 and 3" }),
    line({ state: "fixed", amt: amt("M", "2d6!", "Ho"), name: "Smite dice", src: "1 for each Escalation: 2" }),
    line({ state: "fixed", amt: amt("M", "+1d6!", "Ho"), name: "1 more Smite die", src: "Tier 3" }),
    line({ state: "na", amt: amt("M", "d8!s", "Ho"), name: "Smite dice as d8s", src: "against a Profane creature", text: "Doesn't apply: Orc Warrior isn't Profane (you haven't Judged it)." }),
    line({ state: "on", amt: `${star} +1d6!`, name: "Empowered", src: "Kindled Wrath · the first damage of your turn", text: "1d6! more of one of this Action's damages.", extra: seg("It joins", [[`${pool("B")} Slash`, 0], [`${pool("M")} Holy`, 1]]) })
  ].join("")) + grp("Extras", "what you can add to this damage", addRow() + `<div class="rd-lnone">No extra to choose on this roll.</div>`),
  inst({ p: "B", s: "Sl", terms: [["1d8", "Longsword"], ["+ 2", "Modifier"]], tot: "1d8 + 2" })
  + inst({ p: "M", s: "Ho", terms: [["2d6!", "Smite dice"], ["+ 1d6!", "Tier 3"], ["+ 1d6!", "Empowered"]], tot: "4d6!" })
) + bar("Two damages: <b>Vigor</b> and <b>Resolve</b>", "Roll damage"));

/* ------------------------------------------------------------------ what the window adds to items-dialogs.css (only tokens) */
const W = ".twod12-type .twod12.rolldlg.dmgwin";
const DW_CSS = `/* The damage window is the roll window's sibling: every rule of .twod12.rolldlg applies. These are the only new rules. */
${W} .rd-ltog { grid-template-columns: 16px 108px minmax(0, 1fr); }
${W} .rd-amt.dmg { display: inline-flex; align-items: center; gap: 4px; color: var(--ui-ink); overflow: visible; }
${W} .rd-amt .ic { width: 11px; height: 11px; }
${W} .rd-amt .rd-sym { width: 11px; height: 11px; color: var(--ui-gold); }
${W} .rd-line.choice .rd-amt, ${W} .rd-line.na .rd-amt { color: var(--ui-mute); }
${W} .rd-line.na .rd-amt { text-decoration: line-through; }
${W} .rd-line.choice .rd-amt .rd-sub, ${W} .rd-line.na .rd-amt .rd-sub, ${W} .rd-line.choice .rd-amt i, ${W} .rd-line.na .rd-amt i { opacity: 0.55; }
${W} .rd-l1 { display: flex; align-items: baseline; gap: 5px; min-width: 0; }
${W} .rd-lname { font-weight: 600; white-space: nowrap; }
${W} .rd-lsrc { color: var(--ui-mute); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
/* a line's cost, at the right of its first line (the AP in ink, as on a card) */
${W} .dw-cost { margin-left: auto; padding-left: 10px; flex: none; font-size: 12px; color: var(--ui-mute); white-space: nowrap; }
${W} .dw-cost b { color: var(--ui-ink); font-weight: 700; }
${W} .rd-l2 { margin-left: 140px; }
${W} .rd-line.na .rd-l2 { color: var(--ui-bane); }
/* Resistance and Weakness: not part of the roll, so no box and a muted number */
${W} .rd-line.note .rd-box { border: 0; }
${W} .rd-line.note .rd-amt { color: var(--ui-mute); padding-left: 15px; }
/* a pick inside a line (which creature, which damage): the roll window's Version buttons */
${W} .dw-pick { display: flex; align-items: center; gap: 8px; padding: 3px 0 1px 140px; font-size: 12px; color: var(--ui-mute); }
${W} .dw-pick .rd-vers { margin: 0; }
${W} .dw-pick .rd-vers button { height: 22px; min-height: 0; padding: 0 8px; font-size: 12px; display: inline-flex; align-items: center; gap: 4px; }
${W} .dw-pick .ic { width: 10px; height: 10px; }
/* an extra damage typed by hand */
${W} .dw-hand .rd-ltog { align-items: center; }
${W} .dw-hand .rd-l1 { align-items: center; gap: 6px; }
${W} .dw-hand input, ${W} .dw-hand select { height: 24px; min-height: 0; padding: 0 6px; background: var(--ui-bg); color: var(--ui-ink); border: 1px solid var(--ui-border); border-radius: var(--ui-radius-sm); font: inherit; font-size: 12.5px; }
${W} .dw-hand .rd-amt input { width: 72px; font-weight: 700; }
${W} .dw-hand .rd-vers { margin: 0; flex: none; }
${W} .dw-hand .rd-vers button { height: 24px; min-height: 0; padding: 0 7px; font-size: 12px; display: inline-flex; align-items: center; gap: 4px; }
${W} .dw-hand .rd-vers .ic { width: 10px; height: 10px; }
${W} .dw-hand select { width: 76px; flex: none; }
${W} .dw-hand .dw-name { flex: 1 1 0; min-width: 0; width: 0; }
${W} .dw-x { all: unset; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; flex: none; color: var(--ui-mute); cursor: pointer; font-size: 12px; }
${W} .dw-x:hover { color: var(--ui-ink); }
/* the head: who rolls, and the Tier each target got (the card's own Tier line) */
${W} .rdc-cost { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; color: var(--ui-ink); }
${W} .dw-by { width: 20px; height: 20px; object-fit: cover; border-radius: 50%; border: 1px solid var(--ui-border); }
${W} .rdc-tier > span { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
${W} .rdc-tier .rd-cimg { width: 18px; height: 18px; }
${W} .dw-tn { font-weight: 600; margin-right: 8px; }
/* the result: one line an instance of damage (a pool and a type), each term under its source's name */
${W} .rd-who { font-weight: 600; }
${W} .dw-inst { display: inline-flex; align-items: center; gap: 4px; }
${W} .dw-inst.v { color: var(--ui-vig-ink); } ${W} .dw-inst.r { color: var(--ui-res-ink); }
${W} .dw-inst .ic { width: 11px; height: 11px; }
${W} .dw-wsub, ${W} .dw-wsep { font-weight: 400; color: var(--ui-mute); }
${W} .rd-term.tot small { text-align: right; }
${W} .rd-gsd { margin-left: auto; font-size: 12px; font-weight: 600; color: var(--ui-mute); }`;

/* ------------------------------------------------------------------ the page */
const fig = (cap, html, cls = "") => `<figure class="${cls}"><figcaption>${cap}</figcaption>${html}</figure>`;
const chat = html => `<div class="frame"><div class="twod12 chat cc">${html}</div></div>`;
const SCREENS = [
  { id: 1, theme: "dark", title: "1. One extra to choose", sub: "Sylwen's Basic Attack (Hunting Bow), Tier 2 against the Orc Warrior",
    text: "The card has one button. Damage opens the window: what the Tier deals line by line, then the extras she can add. Steady Draw is offered and not ticked: its cost is at the right of its line. The box at the bottom is what will be rolled.",
    card: cardSylwen, win: sylwen() },
  { id: 2, theme: "dark", title: "2. Two extras ticked, and one typed by hand", sub: "Tobin's Basic Attack (Dirk), Tier 3 against the Goblin Sneak",
    text: "Dirty Fighting and a second once-a-round extra are both ticked, so both are rolled and both are spent (the footer says so). \"+ Extra damage\" added a line typed by hand: its dice, its pool, its type and a name. The result has three instances: Pierce and Fire to Vigor, Psychic to Resolve. On the right, the same group later in the round: Dirty Fighting's second use by Low Blow, and an extra already used, off with its reason.",
    card: cardTobin, win: tobin, more: fig("Later in the round (the Extras group only)", lowBlow, "f-win") },
  { id: 3, theme: "dark", title: "3. Several targets", sub: "Kaela's Fire Bolt with Carry: one roll, Tier 3 on the Orc Warrior and Tier 2 on the Goblin Sneak",
    text: "Each target has its own block: its Tier's dice and what only counts against it (Stoke's dice go to one target; the Empowered die is rolled once, for the creature picked). Resistance and Weakness are written but not rolled: they are counted when the damage is applied, as today. The result has one line a target.",
    card: cardKaela, win: kaela },
  { id: 4, theme: "dark", title: "4. Two damages in one Action", sub: "Aveline's Smite (2 AP), Tier 3 against the Orc Warrior: Slash to Vigor, Holy to Resolve",
    text: "Each line says which damage it joins by its pool's mark and its type. A rule that changes the dice and doesn't apply is written with its reason. The Empowered die joins one of the two damages: the pick is in its line. The result has one line an instance.",
    card: cardSmite, win: smite },
  { id: 5, theme: "dark", title: "5. An extra that can't be paid", sub: "Sylwen again, with no AP left",
    text: "Steady Draw is still listed, off, with the reason written under it (no hover). Roll damage rolls the rest.",
    card: cardSylwen, win: sylwen({ noAp: true }) },
  { id: 6, theme: "light", title: "6. Light", sub: "screen 1 when Foundry's color scheme is Light",
    text: "The same rules with the light tokens.", card: cardSylwen, win: sylwen({ theme: "light" }) }
];
const section = s => `<section class="scr theme-${s.theme} themed" id="screen-${s.id}"><h2>${s.title} <small>${s.sub}</small></h2><p>${s.text}</p><div class="stage">${fig("The chat card: only Damage", chat(s.card), "f-card")}<span class="arrow" aria-hidden="true">Damage →</span>${fig("The damage window", s.win, "f-win")}${s.more ?? ""}</div></section>`;
const CSSL = ["system", "theme", "tokens", "primitives", "cards-chat", "items-dialogs"].map(f => `<link rel="stylesheet" href="../../twod12/styles/${f}.css">`).join("\n");
const page = `<!doctype html>
<html lang="en" class="twod12-type fvtt">
<head>
<meta charset="utf-8">
<title>Mockup: the damage roll window</title>
<meta name="viewport" content="width=1640">
${CSSL}
<style>
  /* ---- the page and Foundry's window frame (not proposed) ---- */
  body { margin: 0; font-family: "Source Sans 3", sans-serif; font-size: 14px; }
  .intro, .scr { padding: 16px 24px 22px; background: var(--ui-bg); color: var(--ui-ink); }
  .scr { border-top: 1px solid var(--ui-border); }
  .intro h1 { font: 600 22px "Source Serif 4", serif; margin: 0 0 6px; } .intro p, .scr > p { margin: 0 0 12px; max-width: 1000px; color: var(--ui-mute); }
  .scr h2 { font: 600 17px "Source Sans 3", sans-serif; margin: 0 0 4px; } .scr h2 small { font-weight: 400; color: var(--ui-mute); margin-left: 6px; font-size: 14px; }
  .stage { display: flex; gap: 20px; align-items: flex-start; }
  figure { margin: 0; } figcaption { font-size: 11.5px; color: var(--ui-faint); margin-bottom: 5px; }
  .frame { width: 292px; }
  .arrow { margin-top: 150px; font-size: 12px; font-weight: 600; color: var(--ui-gold); white-space: nowrap; }
  .fvtt .cc-card button { min-height: 32px; }
  svg.ic { width: 1em; height: 1em; fill: currentColor; flex: none; }
  i[data-ic], .rd-pv, .rd-pr { display: inline-flex; font-style: normal; line-height: 1; }
  .mk-win .application { position: static; display: flex; flex-direction: column; overflow: hidden; background: var(--ui-bg); color: var(--ui-ink); border: 1px solid var(--ui-border); border-radius: var(--ui-radius-lg); box-shadow: 0 3px 12px color-mix(in srgb, #000 45%, transparent); }
  .mk-win .window-header { flex: none; display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 6px 0 12px; }
  .mk-win .window-title { flex: 1; margin: 0; border: 0; font: 600 14px "Source Sans 3", sans-serif; }
  .mk-win .header-control { all: unset; width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; color: var(--ui-mute); }
  .mk-win .window-content { display: flex; flex-direction: column; padding: 0; margin: 0; }
  .mk-win button { cursor: pointer; }
  /* ---- THE PROPOSAL: what the damage window adds to items-dialogs.css ---- */
${DW_CSS}
</style>
</head>
<body>
<div class="intro theme-dark themed"><h1>The damage roll window</h1>
<p>A mockup, nothing is built. Lucas: "You click, opens a dialog with each instance of damage and what each thing is adding to the roll, you can add extra damage rolls etc." The chat card keeps one button, Damage. It opens this window, the roll window's sibling: the same frame, the same lines with a box to tick, the same result box, the same footer. The cards are drawn by the system's own code; the window is drawn by hand in the roll window's markup, with the system's stylesheets. The numbers are examples.</p></div>
${SCREENS.map(section).join("\n")}
</body>
</html>
`;
fs.writeFileSync(HERE + "index.html", page);
fs.writeFileSync(HERE + "damage-window.css", DW_CSS + "\n");
console.log("wrote index.html", Math.round(page.length / 1024), "KB;", DW_CSS.split("\n").filter(l => l.startsWith(W)).length, "new rules");
