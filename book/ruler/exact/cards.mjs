// One card, from Foundry's document to its price: the damage of a use on one creature, whole and exact, and everything on the card that has no price.
// Nothing is dropped: a card ends with a price, with "not priced" and why, or with an error. Words the reader can't use need a note in notes.json,
// tied to their exact wording; without one the card counts as unread.
import { createHash } from "node:crypto";
import { dice as distOf, mean } from "./dist.mjs";
import { hit } from "./hit.mjs";
import { rollOdds, saveOdds } from "./roll.mjs";
import { heatDice, ruledDice, tierSubtype } from "./foundry.mjs";

const ATTRS = ["body", "mind", "appeal", "instinct"], CAP = s => s[0].toUpperCase() + s.slice(1);
const POOL = { B: "V", M: "R", V: "V", R: "R" };
/** The headline target (rebuild-plan.md, section 3) and the two beside it. */
export const TARGET = { dc: 13, save: 1 }, EASY = { dc: 11, save: -1 }, HARD = { dc: 15, save: 3 };

/* ------------------------------------------------------------------ damage */
const SUBS = "Ac|Bl|Co|El|Fi|Fo|Ho|Pi|Ps|Sl|Th|Un";
/** n[W] of a weapon's Tier: the flat part and the die, n times (Chapter 15); [D]: the die alone. null: nothing. */
const wText = (d, n) => [Number(d?.mod) ? String(d.mod * n) : "", dText(d, n)].filter(Boolean).join(" + ") || null;
const dText = (d, n) => (d?.die && Number(d.count) ? `${d.count * n}${d.die}!` : null);
const weaponTier = (weapon, tier) => { if (!weapon) throw new Error("it uses a weapon and none was given"); return weapon.system.damage[`t${tier}`]; };

/** Foundry's damage instances of one Tier as [{ pool, sub, dice }]. */
function instances(list, tier, c) {
  const out = [], wSub = c.weapon?.system?.subtype ?? "";
  const push = (i, dice, sub) => {
    if (dice === null) return;
    if (!POOL[i.pool || "B"]) throw new Error(`a damage with the pool "${i.pool}"`);
    if (!sub) throw new Error(`a damage with no subtype: ${dice}`);
    out.push({ pool: POOL[i.pool || "B"], sub, dice });
  };
  for (const i of list ?? []) {
    if (i.useW) push(i, wText(weaponTier(c.weapon, tier), Number(i.wCount) || 1), i.subtype || wSub);
    if (i.useD) push(i, dText(weaponTier(c.weapon, tier), Number(i.dCount) || 1), i.subtype || wSub);
    if (i.dice) push(i, c.rule && c.rule !== "heat" ? ruledDice(i.dice, c.rule, c.state) : i.dice, i.subtype || (c.isWeapon ? wSub : ""));
    if (i.useAt) push(i, String(c.mod), i.subtype || (c.isWeapon ? wSub : ""));
  }
  return out;
}

const TERM = new RegExp(String.raw`^(?:\[(V|R)\]\s*)?(?:(\d*)\[(W|D)\]|\[(Mod)\]|(\d*d(?:\d+|E)!?)|(\d+)|your (Arms|Power) Modifier)(?:\s+(${SUBS}))?$`);
/** The average of a list of damages, at Escalation 1. */
const avg = list => list.reduce((n, d) => n + mean(distOf(d.dice, { esc: 1 })), 0);
/** A damage written in words, with a weapon's Tier 3 where it names [W] or [D] ("[V] 1d4! Pi + [R] 1d4! Ps", "[V] 2 Fi") as [{ pool, sub, dice }]. A part it can't read is an error. */
export function readDamage(text, c) {
  const parts = []; let pool = "";
  for (const raw of String(text).split("+").map(x => x.trim())) {
    const m = TERM.exec(raw);
    if (!m) throw new Error(`can't read the damage "${text}" (the part "${raw}")`);
    pool = m[1] ?? pool;
    if (!pool) throw new Error(`the damage "${text}" names no pool`);
    const n = Number(m[2] || 1), dice = m[3] === "W" ? wText(weaponTier(c.weapon, 3), n) : m[3] === "D" ? dText(weaponTier(c.weapon, 3), n) : m[4] ? String(c.mod) : m[7] ? String(c[m[7].toLowerCase()]) : m[5] ?? m[6];
    parts.push({ pool, sub: m[8] ?? "", dice });
  }
  // a subtype written once stands for the parts of its pool before it; a [Weapon] Action's damage with none has the weapon's
  parts.forEach((p, i) => { p.sub ||= parts.slice(i).find(q => q.pool === p.pool && q.sub)?.sub ?? (c.isWeapon ? c.weapon?.system?.subtype ?? "" : ""); if (!p.sub) throw new Error(`the damage "${text}" names no subtype`); });
  return parts.filter(p => p.dice !== null);
}

/* ------------------------------------------------------------------ words */
const TAG = /@(\w+)\[((?:[^[\]]|\[[^[\]]*\])*)\](?:\{([^}]*)\})?/g;
export const bare = s => String(s ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
export const params = s => Object.fromEntries(s.split("|").slice(1).map(x => { const i = x.indexOf(":"); return i < 0 ? [x, true] : [x.slice(0, i), x.slice(i + 1)]; }));
const HT = new RegExp(String.raw`\[HT: ([^\]]+)\]: (\[[VR]\] [^.;[\]]*?(?:${SUBS}))\b`, "g");
const SMALL = new Set("a an and as at by for from in is it its it's no effect of on or that the then to until with you your target targets eot eoe fading round rounds".split(" "));

/** Every piece of a card's text: [{ at, text }]. The Overcast is told apart: it is an extra the caster pays for. */
function textsOf(s) {
  const out = [], put = (at, text) => { const t = bare(text); if (t && !out.some(o => o.text === t)) out.push({ at, text: t }); };
  const labels = (s.lines ?? []).map(l => [l.label, l.text]);
  for (const [k, t] of [["Setup", s.setup], ["Requirement", s.requirements], ["Trigger", s.reaction ? s.triggerText : ""], ...labels, ["Special", s.special]]) put(k, t);
  if (!labels.length && !s.special) put("Text", s.description);
  for (const [k, t] of Object.entries(s.stateLines ?? {})) put(CAP(k.replace("Before", "")), t);
  for (const v of s.versions ?? []) {
    for (const n of [1, 2, 3]) put(`Tier ${n}`, v[`x${n}`]);
    for (const [k, t] of [["Critical", v.critical], ["Effect", v.effects], ["Special", v.special], ["Requirement", v.requirements]]) put(k, t);
    for (const l of v.extraLines ?? []) put(l.label, l.text);
    for (const [k, t] of Object.entries(v.stateLines ?? {})) put(CAP(k), t);
  }
  return out;
}
/** The words of a text the reader has no use for ("" when its tags and its damage say it all). */
function leftover(text, at) {
  let s = text.replace(HT, " ").replace(TAG, " ").replace(/\([^)]*\)/g, " ");
  if (at === "Critical") s = s.replace(new RegExp(String.raw`^\[[VR]\][^;.]*`), " ");
  return s.split(/[^\p{L}\p{N}'[\]]+/u).filter(w => w && !SMALL.has(w.toLowerCase())).join(" ");
}
/** The words a note must answer for, and their print: a changed word asks for a new look. */
export function wordsOf(system) {
  const left = textsOf(system).filter(t => leftover(t.text, t.at)).map(t => `${t.at}: ${t.text}`);
  return { left, print: left.length ? createHash("sha1").update(left.join("\n")).digest("hex").slice(0, 10) : "" };
}

const DISTANCE = { speed: "your Speed", "floor(speed/2)": "half your Speed", "max(2,floor(speed/2))": "half your Speed, at least 2" };
const CONDITION = p => CAP(p[0]) + (p.value ? ` ${p.value}` : "") + (p.x ? ` (${p.x})` : "");
/** What a price would need (the packs of rebuild-plan.md that bring it). */
export const NEEDS = {
  condition: "what a Condition is worth (`cli.mjs conditions`)", blow: "the attack it protects from", turn: "the turn it changes: Boons, AP, other Actions",
  healing: "a whole fight: healing (pack 7)", fight: "a whole fight: how long it lasts, how often it goes off (packs 5 and 7)", map: "a map: movement, Cover, sight (pack 8)", none: "nothing: it has no use in a fight's damage"
};
const NEED_OF = { Condition: "condition", Move: "map", Guard: "blow", Rally: "healing", Bounce: "", Effect: "turn", Boon: "turn", Template: "map", Place: "map", Extend: "condition" };
/** The words of its sentence before a tag, with no tags in them. */
const before = (text, index) => text.slice(0, index).replace(TAG, " ").split(/[.](?=\s|$)/).pop();
/** A Condition the text asks about and doesn't give ("If the target is Prone or Immobilized, ..."). */
const asksAt = (text, index) => /\bif\b[^,:;]*$/i.test(before(text, index));
/** A damage some Tiers deal and others don't, written in the Effect ("On a Tier 2 or 3, ...", a Save the Effect asks for): not sure damage; its note prices it. */
const onSomeTier = (text, index) => /\bTier \d/.test(before(text, index));
/** What a text gives that has no price yet, from its tags: "Pushed 3", "Prone", "Guard 6". needs: a Set to fill. */
function ridersOf(text, c, needs) {
  const out = [];
  for (const { 1: tag, 2: body, 3: label, index } of text.matchAll(TAG)) {
    if (tag === "Condition" && asksAt(text, index)) continue;
    const p = { 0: body.split("|")[0], ...params(body) }, need = tag === "Condition" && p[0] === "lingering" ? "fight" : NEED_OF[tag];
    if (need) needs.add(need);
    if (tag === "Condition") out.push(p[0] === "lingering" ? `Lingering ${p.dmg} ${p.sub ?? ""}`.trim() : CONDITION(p));
    else if (tag === "Move") out.push(CAP(p[0]) + (p.distance ? ` ${DISTANCE[p.distance] ?? p.distance}` : ""));
    else if (tag === "Guard") out.push(`Guard ${p[0] === "rally" ? "(a Rally Point's healing)" : p[0].replace(/pow/g, c.power).replace(/^(\d+)\+(\d+)$/, (m, a, b) => Number(a) + Number(b))}`);
    else if (tag === "Rally") out.push(`Rally ${p[0]}`);
    else if (tag === "Bounce") out.push("a bounce");
    else if (["Effect", "Boon"].includes(tag) && label) out.push(label);
    else if (tag === "Template") out.push(p.htdamage ? `Hazardous Terrain ${p.htdamage}` : label ?? "terrain");
    else if (tag === "Place") out.push(label ?? "an object");
    else if (tag === "Extend") out.push("Extend");
  }
  return out;
}

/* ------------------------------------------------------------------ who uses it, with what */
const DEFAULT = { melee: "Longsword", projectile: "Hunting Bow" };
/** The weapon each class is priced with (its level 1 characters' own). */
export const CLASS_WEAPON = { Paladin: "Longsword", Archer: "Hunting Bow", Scoundrel: "Dirk", Weaponmaster: "Mattock" };
export const classOf = card => Object.keys(CLASS_WEAPON).concat("Sorcerer", "Witch", "Kineticist").find(k => (card.system.traits ?? []).includes(k.toLowerCase()) || String(card.owner).startsWith(k) || String(card.system.category ?? "").startsWith(k)) ?? "";
function weaponOf(card, live, note, asked) {
  const t = card.system.traits ?? [], byName = n => { const w = live.weapons.find(x => x.name.toLowerCase() === String(n).toLowerCase()); if (!w) throw new Error(`no weapon called "${n}"`); return w; };
  if (card.npc) return live.creatures[card.npc].items.find(w => w.id === card.weaponId) ?? null;   // a creature's damage is written whole
  const fits = w => (!t.includes("melee") || w.system.traits.includes("melee")) && (!t.includes("projectile") || w.system.traits.includes("projectile"));
  const own = live.weapons.find(w => w.techniques.includes(card.name));
  if (own) return own;
  if (asked && fits(byName(asked))) return byName(asked);
  if (note?.weapon) return byName(note.weapon);
  for (const n of [CLASS_WEAPON[classOf(card)], DEFAULT.melee, DEFAULT.projectile]) if (n && fits(byName(n))) return byName(n);
  throw new Error("no weapon fits it");
}
/** The user's Modifiers: a creature's own; a PC's from the class (level 1). either: the player chooses which is which, so +1 is as real as +2. */
export function modsOf(card, live) {
  if (card.npc) { const n = live.creatures[card.npc]; return { arms: n.arms, power: n.power, either: false }; }
  const k = live.classes[classOf(card)] ?? { high: 2 };
  return k.order === "power" ? { arms: k.low, power: k.high, either: false } : k.order === "weapon" ? { arms: k.high, power: k.low, either: false } : { arms: k.high, power: k.high, either: true };
}

/** How the card is resolved (a [Split] card by its mode: Weapon, Arms vs. Armor; Power, Power vs. Ward): { kind: "attack" | "attribute" | "save" | "", against, attr, uses: "arms" | "power" | "signature" | "attribute" }. */
export function rollOf(s, v = {}) {
  const t = new Set(v.modeTraits?.length ? [...(s.traits ?? []), ...v.modeTraits] : s.traits ?? []), vs = v.modeVs || s.vs || "";
  const split = t.has("split") ? { weapon: "arms", power: "power" }[v.mode] : "", uses = split ? split : t.has("signature") ? "signature" : t.has("arms") ? "arms" : t.has("power") ? "power" : ATTRS.some(a => t.has(a)) ? "attribute" : "";
  if (v.noTiers) return { kind: "", against: "", uses };
  if (t.has("save")) { if (!ATTRS.includes(vs)) throw new Error(`a [Save] Action against "${vs}"`); return { kind: "save", against: `${CAP(vs)} Save`, uses }; }
  if (ATTRS.includes(vs) || vs === "roll") return { kind: "attribute", against: vs === "roll" ? "an Attribute DC" : `${CAP(vs)} DC`, uses };
  if (vs === "armor" || vs === "ward" || (!vs && t.has("strike"))) return { kind: "attack", against: vs === "ward" || (!vs && uses === "power") ? "Ward" : "Armor", uses };
  return { kind: "", against: vs || "a fixed DC", uses };
}

/** The most creatures one use can reach (Infinity for an Area). */
export function reachOf(s, v = {}) {
  if (s.areaCfg?.size && !v.noArea) return Infinity;
  const m = /^(?:Up to )?(\w+)(?: different)? (?:creatures|enemies|allies)\b/i.exec(String(v.modeTargets || s.targets || "").replace(/^(?:all|each)\b.*/i, "")), n = { two: 2, three: 3 }[m?.[1].toLowerCase()];
  if (m && !n) throw new Error(`it reaches "${m[0]}" creatures, which the Ruler doesn't know`);
  return n ?? 1;
}

/** The states a card is priced in (rebuild-plan.md: lowest, starting, highest). */
const STATES = {
  smite: [["Escalation 1", { escalation: 1 }], ["Escalation 1, Profane", { escalation: 1, profane: true }], ["Escalation 4+", { escalation: 4 }], ["Escalation 4+, Profane", { escalation: 4, profane: true }]],
  profane: [["", {}], ["Profane", { profane: true }]],
  heat: [["no stack", { stacks: 0 }], ["1 stack", { stacks: 1 }], ["2 stacks", { stacks: 2 }], ["3 stacks", { stacks: 3 }]]
};

/** A card's name in notes.json: a creature's with its creature, a Talent or a Feature with its kind (Ricochet is a Talent and an Action). */
export const noteKey = c => (c.npc ? `${c.npc}: ` : "") + c.name + (c.type === "action" ? "" : ` (${CAP(c.type)})`);

/* ------------------------------------------------------------------ the price */
/** One Version in one state: the Tiers' damage lists for a user { mod, arms, power }. */
export function tiersOf(card, v, c) {
  const s = card.system, tiers = {}, roll = rollOf(s, v);
  // an old-format card's [Mod] is added on Tiers 2 and 3 of a [Weapon] Action (rollsource.mjs attrFromTier); a Structure card writes it
  const adds = !s.structure && !card.npc && c.isWeapon && roll.kind === "attack";
  for (const n of [1, 2, 3]) {
    const list = [...(v[`t${n}`] ?? [])];
    if (adds && n >= 2 && list.length && !list.some(i => i.useAt)) list.push({ pool: list[0].pool, useAt: true });
    if (v.diceRule === "heat") list.push(...heatDice(c.state.stacks, n, tierSubtype(v[`t${n}`])));
    tiers[`t${n}`] = instances(list, n, c);
  }
  tiers.crit = []; tiers.critUse = null;
  const row = bare(v.critical);
  if (/^\[[VR]\]/.test(row)) tiers.crit.push(...readDamage(row.split(/[;.]/)[0], c));
  for (const [, tag, body] of row.matchAll(TAG)) if (tag === "Use") tiers.critUse = { name: body.split("|")[0], ...params(body) };
  if (roll.kind === "attack" && c.isWeapon && !card.npc && (s.traits ?? []).includes("strike") && c.weapon?.system.traits.includes("vicious")) tiers.crit.push(...instances([{ pool: "B", useD: true, dCount: 1 }], 3, c));   // Vicious
  return tiers;
}

/** The odds of the card's roll against a target { dc, save }. An Attribute DC is 11 + the Attribute (Chapter 1). */
const oddsOf = (roll, mod, target, extra) => roll.kind === "save" ? saveOdds({ mod, save: target.save, own: extra }) : rollOdds({ mod, dc: roll.kind === "attribute" ? 11 + target.save : target.dc, ...extra });

/**
 * A card priced: { name, npc, owner, ..., rows, riders, why, unread, errors }.
 * Each row is a Version in a state: { ap, label, state, one (average raw damage to one creature), easy, hard, low (at Modifier 1 lower), max, half, ... }.
 * opts: { target, weapon, live, notes }. A row with no roll (Hazardous Terrain, Rebuke) has each: the damage each time it applies.
 */
export function priceCard(card, { live, notes = {}, weapon = "", target = TARGET, easy = EASY, hard = HARD, mod: asked = null } = {}) {
  const s = card.system, note = notes[noteKey(card)] ?? null, words = wordsOf(s), mods = modsOf(card, live);
  const out = { name: card.name, npc: card.npc, owner: card.owner, type: card.type, category: s.category ?? "", frequency: s.frequency ?? "", reaction: !!s.reaction, rows: [], riders: [], why: note?.why ?? "", needs: [], unread: "", errors: [], print: words.print, words: words.left };
  if (words.print && note?.print !== words.print) out.unread = note ? "its words changed since they were read" : "no one has read its words";
  const says = text => { if (!words.left.some(l => l.includes(text))) throw new Error(`its note prices "${text}", which the card doesn't say`); };
  const isWeapon = (s.traits ?? []).includes("weapon"), all = live.all ?? live.cards, find = n => all.find(x => x.type === "action" && x.name === n && (!x.npc || x.npc === card.npc));
  const linked = (name, { noMod = false, ...extra }, tgt, m) => {   // the Action another card tells you to use, priced with this card's weapon
    let c = find(name); if (card.npc && name === "Basic Attack") c = all.find(x => x.npc === card.npc && x.system.basicAttack && (x.system.traits ?? []).includes("melee"));   // Chapter 14: a creature uses one of its own Basic attacks
    if (!c) throw new Error(`it uses "${name}", which isn't a live card`);
    const w = c.npc ? "" : weaponName(card, live, note, weapon);
    return { ...priceRow(c, c.system.versions[0], noMod ? { noMod } : {}, tgt, extra, m, w), card: c };
  };
  const priceRow = (c, v, state, tgt, extra, m, wName) => {
    const roll = rollOf(c.system, v), md = { ...modsOf(c, live) }; if (m !== null) { md.arms += m; md.power += m; }
    const uses = asked !== null ? asked : roll.uses === "arms" ? md.arms : roll.uses === "power" ? md.power : roll.uses === "signature" ? Math.max(md.arms, md.power) : 2 + (m ?? 0);
    const weapons = (c.system.traits ?? []).includes("weapon") || ["t1", "t2", "t3"].some(k => (v[k] ?? []).some(i => i.useW || i.useD));
    const w = weapons ? weaponOf(c, live, notes[noteKey(c)], wName || weapon) : null;
    const ctx = { weapon: w, isWeapon: weapons, mod: uses, arms: md.arms, power: md.power, rule: v.diceRule, state };
    const tiers = tiersOf(c, v, ctx), more = Number(state.more) || 0;
    if (state.noMod) for (const k of ["t1", "t2", "t3"]) tiers[k] = instances((v[k] ?? []).filter(i => !i.useAt), Number(k[1]), ctx);   // @Use[Basic Attack|mod:no]: no [Mod] in its damage
    for (const k of ["t1", "t2", "t3", "crit"]) if (state.instead?.[k]) tiers[k] = readDamage(state.instead[k], ctx);
    if (more) for (const n of ["t1", "t2", "t3"]) if (tiers[n].length) tiers[n].push({ ...tiers[n][0], dice: String(more) });
    const paid = ["t1", "t2", "t3", "crit"].some(k => tiers[k].length) || tiers.critUse;
    if (!paid) return { paid: false };
    if (!roll.uses) throw new Error("it deals damage and names no Modifier for its roll");
    if (!roll.kind) throw new Error(`it deals damage and its roll can't be read (against "${roll.against}")`);
    const odds = oddsOf(roll, uses, tgt, extra), h = hit({ odds, tiers });
    let use = 0; if (tiers.critUse) use = odds.crit * linked(tiers.critUse.name, { boons: Number(tiers.critUse.boons) || 0, banes: Number(tiers.critUse.banes) || 0 }, tgt, m).mean;
    return { mean: h.mean + use, roll, ctx, paid: true, tiers, odds, hit: h };
  };
  for (const [vi, v] of (s.versions ?? []).entries()) {
    try {
      const label = v.mode ? `${CAP(v.mode)}` : "", reach = reachOf(s, v), extra = { boons: note?.boons ?? 0, banes: note?.banes ?? 0 };
      const states = [...(STATES[v.diceRule] ?? [["", {}]]), ...(note?.guarded ? [["the target has Guard", { more: note.guarded }]] : []), ...(note?.instead ? [[note.instead.when, { instead: note.instead }]] : [])];
      if (note?.instead) says(note.instead.text);
      if (v.diceRule && !STATES[v.diceRule]) throw new Error(`a dice rule the Ruler doesn't know: "${v.diceRule}"`);
      const base = { version: vi, ap: v.ap, label, max: reach };
      for (const [stateName, state] of states) {
        const at = (tgt, m = null) => priceRow(card, v, state, tgt, extra, m, "");
        const r = at(target);
        if (!r.paid) continue;
        // a second creature takes half of the damage dealt on some Tiers, rounded up (Chapter 1, Halving); each subtype apart
        const bounce = /@Bounce\[\d+\|half\|tier:(\d)\]/.exec(v.after ?? ""), half = bounce ? ["t2", "t3", "crit"].slice(Number(bounce[1]) - 2).reduce((n, k) => n + r.hit.byTier[k].p * halfOf(k === "crit" ? [...r.tiers.t3, ...r.tiers.crit] : r.tiers[k]), 0) : 0;
        out.rows.push({ ...base, kind: r.roll.kind, against: r.roll.against, uses: r.roll.uses, state: stateName, stateData: state, mod: r.ctx.mod, arms: r.ctx.arms, power: r.ctx.power, weapon: r.ctx.weapon?.name ?? "", tiers: r.tiers, odds: r.odds, boons: extra.boons, one: r.mean, half,
          easy: at(easy).mean, hard: at(hard).mean, low: mods.either ? at(target, -1).mean : null });
      }
      // damage with no roll of its own, and the Actions it tells you to use
      const c = { weapon: isWeapon ? weaponOf(card, live, note, weapon) : null, isWeapon, mod: mods.arms, arms: mods.arms, power: mods.power };
      const each = (dmg, when, state = "") => out.rows.push({ ...base, kind: "each", against: when, state, weapon: c.weapon?.name ?? "", tiers: { t1: [], t2: [], t3: [], crit: [] }, damages: dmg, one: avg(dmg) });
      for (const [k, t] of [["", v.effects], ["Tier 1", v.x1], ["Tier 2", v.x2], ["Tier 3", v.x3], ["Critical", v.critical]]) {
        const text = bare(t);
        for (const [, when, dmg] of text.replace(TAG, " ").matchAll(HT)) each(readDamage(dmg, c), `Hazardous Terrain: ${when}`);
        for (const { 1: tag, 2: body, 3: lab, index } of text.matchAll(TAG)) {
          const p = params(body);
          if (tag === "Damage" && onSomeTier(text, index)) { if (!out.unread && !note?.damage) throw new Error("only some Tiers deal the damage of its Effect, and its note doesn't price it"); continue; }
          if (tag === "Damage") each(readDamage(lab, c), "sure damage");
          if (tag === "Template" && p.htdamage) each(readDamage(p.htdamage, c), `Hazardous Terrain: ${CAP(p.ht)}`, k);
          if (tag === "Use" && k === "") uses({ name: body.split("|")[0], boons: Number(p.boons) || 0, banes: Number(p.banes) || 0, times: 1, noMod: p.mod === "no" }, base);
        }
      }
      for (const e of note?.each ?? []) {
        says(e.text);
        if (!e.tiers) { each(readDamage(e.dice, c), e.when); continue; }
        // only some Tiers deal it: of the Save the text asks for (against your Power DC), or of the card's own roll
        const own = out.rows.find(r => r.version === vi && r.odds), odds = e.save ? saveOdds({ mod: mods.power, save: target.save }) : own?.odds; if (!odds) throw new Error(`its note prices "${e.text}" by Tier, and the card has no roll`);
        const by = Object.entries(e.tiers).map(([k, t]) => [k, readDamage(t, c)]);
        out.rows.push({ ...base, max: e.save ? base.max : Infinity, kind: "each", against: e.when, state: "", weapon: c.weapon?.name ?? "", tiers: { t1: [], t2: [], t3: [], crit: [], ...Object.fromEntries(by) }, damages: [], one: by.reduce((n, [k, d]) => n + odds[k] * avg(d), 0) });
      }
      for (const u of note?.uses ?? []) uses(u, base);
    } catch (e) { out.errors.push(`${v.ap} AP${v.mode ? ` ${v.mode}` : ""}: ${e.message}`); }
  }
  function uses(u, base) {
    const at = (tgt, m = null) => linked(u.name, { boons: u.boons ?? 0, banes: u.banes ?? 0, noMod: !!u.noMod }, tgt, m), r = at(target), n = u.times ?? 1, k = x => x.mean * n;
    if (!r.paid) { if (note?.uses?.includes(u)) throw new Error(`its note prices "${u.name}", which deals no damage`); return; }   // an Action that deals none (Quick Study's Assess) adds none
    const extra = u.banes ? `, ${u.banes} Bane` : u.boons ? `, ${u.boons} Boon` : "";
    // several blows shared between the targets ("Make two Basic Attacks, each against any creature"): more creatures, the same damage in all
    out.rows.push({ ...base, max: n > 1 || s.areaCfg?.size ? 1 : base.max, kind: "uses", against: r.roll.against, state: `${n > 1 ? `${n} × ` : ""}${u.name}${extra}`, use: { ...u, times: n, name: r.card.name, npc: r.card.npc }, mod: r.ctx.mod, weapon: r.ctx.weapon?.name ?? "", tiers: r.tiers, odds: r.odds, one: k(r), easy: k(at(easy)), hard: k(at(hard)), low: mods.either ? k(at(target, -1)) : null });
  }
  if (card.type !== "action") for (const e of note?.each ?? []) {
    try {
      says(e.text);
      const c = { weapon: null, isWeapon: false, mod: mods.arms, arms: mods.arms, power: mods.power }, dmg = readDamage(e.dice, c);
      out.rows.push({ version: 0, ap: null, label: "", max: 1, kind: "each", against: e.when, state: "", weapon: "", tiers: { t1: [], t2: [], t3: [], crit: [] }, damages: dmg, one: avg(dmg) });
    } catch (e2) { out.errors.push(e2.message); }
  }
  
  const seen = new Set(), needs = new Set(note?.needs ?? []);
  for (const t of textsOf(s)) for (const r of ridersOf(t.text, mods, needs)) { const k = `${r}${/^Tier|Bloodied|Strained|Critical/.test(t.at) ? ` (${t.at})` : ""}`; if (!seen.has(k)) { seen.add(k); out.riders.push(k); } }
  if (s.overcast?.stretches?.length || s.overcast?.school?.length) out.riders.push("Overcast");
  // damage in the words that no row carries is a hole in the price, whatever the note says
  const spoken = words.left.filter(l => /\[(?:V|R|W|D)\]|\d+d(?:\d|E)|\bdamage\b/.test(l.replace(HT, "").replace(TAG, "")));
  if (spoken.length && !out.unread && !note?.damage) out.errors.push(`its words speak of damage and its note doesn't say what was done with it: "${spoken[0].slice(0, 120)}"`);
  if (card.type === "talent" && !words.left.length && find(card.name)) { out.why = "Grants the Action of the same name."; needs.add("none"); }
  for (const n of needs) if (!NEEDS[n]) out.errors.push(`its note names a need the Ruler doesn't know: "${n}"`);
  out.needs = [...needs];
  if (!out.rows.length && !needs.size && !out.unread && !out.errors.length) out.errors.push("no damage, and nothing says why it has no price");
  return out;
}
const halfOf = list => { const by = {}; for (const d of list) (by[d.sub] ??= []).push(d.dice); return Object.values(by).reduce((n, dl) => { let s = 0; for (const [x, p] of distOf(dl.join(" + "))) s += Math.ceil(x / 2) * p; return n + s; }, 0); };
const weaponName = (card, live, note, asked) => { try { return weaponOf(card, live, note, asked)?.name ?? ""; } catch { return ""; } };

/** Every card of live.cards, priced (live.all: the cards they can name, when live.cards is only some). */
export function priceAll(live, opts = {}) { return live.cards.map(card => priceCard(card, { live, ...opts })); }
/** A row's worth on n creatures: the same roll for all, so the average is the sum. */
export const onTargets = (row, n) => row.half ? row.one + (n > 1 ? row.half : 0) : row.one * Math.min(n, row.max);
