// v0.0.292 (PACK ROLL-DIALOG, Lucas's design 2026-11-07, boards C2; brief: foundry/mockups/roll-dialog-brief.md): the roll dialog of an Action that
// rolls against a Defense. Pure: the model (what the dialog shows and what the roll gets) and its HTML; no Foundry here, so the tests load it.
// The window (rollwindow.mjs) keeps a state and redraws from inp + state on every click; actions.mjs builds inp and reads result().
//
// inp: {
//   name, flavor, reaction, freq ("round"), freqColor, versions: [{ ap, cost ("2 AP"), disabled, why, traits: [{ key, label, group, tip }],
//     meta: { escalation, targets, dist, vs, requirements, setup, trigger, triggerKind }, tiers: { 1: { parts: [{ pool, t, sub }], riders: [html] }, 2, 3 },
//     crit (html), effects (html), effectsFrom (2), noTiers }],
//   ap (the Version open first), roll: { mod, name ("Signature") }, multi, area: { label, placed } | null,
//   chips: [{ id, scope ("shared" | a creature's uuid), row, kind, label, n, bb ("field" | "pressure" | "support" | "item" | ""; v0.0.301, item v0.0.797), start ("on" | "off" | "na"), tip, why, rule: { uuid, label }, fx, bonusKey,
//     special ("nl" | "reload"), tiers: [1, 2, 3], tag ("+1d6 Ho"), pool ("B" | "M") }],
//   creatures: [{ uuid, name, size, def ("AD"), dc }], hideDef (the player view), designer, blocked: [reasons], rollMode, rollModes: [[key, label]], notices: [{ text, why }]
// }
// state: { ap, toggled: { id: bool }, manual: { scope: { boon, bane, plus, minus, emp, enf, fav, doom } }, fold: { "g:roll" | "g:each" | "g:dmg" | "g:def": bool },
//   more: { id: bool }, removed: [uuid], rollMode, forceTier }
import { picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { EMPOWERED_DIE } from "./roundrules.mjs";   // v0.0.407
import { esc, wash } from "./util.mjs";
import { subStyle } from "./chatcards.mjs";   // v0.0.588 (playtest 19: "Ps damage is showing as gold"): each damage type in its own color, as on the chat card
import { tierProbs, bbCount, bbResolve, bbKey, saveTurned, BB_NAMES, BB_LIMIT, nameLessCount } from "./calc.mjs";
import { applyCarryDistance, overcastState, spellEligibility } from "./magic.mjs";

/* ------------------------------------------------------------------ chips */
/** v0.0.478 (Lucas's checklist, attribute-dc: the dialog read "Body +2 vs Body"; book, Chapter 1, Attribute DCs): an Attribute is rolled against
 *  the target's DC of that Attribute: "Body" -> "Body DC"; "Body or Instinct" (the one rolled) -> "the same Attribute's DC". */
export const attrDcWords = v => { const t = String(v ?? "").trim(), A = "(?:Body|Mind|Appeal|Instinct)";
  if (new RegExp(`^${A}$`).test(t)) return `${t} DC`;
  if (new RegExp(`^${A}(?: or ${A})+$`).test(t)) return "the same Attribute's DC";
  return t; };

/** A chip's kind: a buff (green outline) or a debuff (red), and its pip. */
const BUFF = new Set(["boon", "fav", "plus", "emp", "pass"]);
// v0.0.465 (Lucas, checklist v0.0.464, save-nonlethal: "it shows as something beneficial; it needs to be red outlines because it is bad for the caster"):
// the Nonlethal switch is drawn as a cost, whatever it does to the targets' Saves
const isBuff = c => c.special !== "nl" && (BUFF.has(c.kind) || c.special === "reload");
/** Where a manual chip goes and how it reads. */
const MANUAL = {
  boon: { row: "boons", label: n => (n > 1 ? `Situational ×${n}` : "Situational") },
  bane: { row: "banes", label: n => (n > 1 ? `Situational ×${n}` : "Situational") },
  plus: { row: "flat", label: n => `Situational +${n}` },
  minus: { row: "flat", label: n => `Situational −${n}` },
  emp: { row: "damage", label: () => "Empowered" },   // v0.0.407: no value
  enf: { row: "damage", label: n => `Enfeebled ${n}` },   // (gone since v0.0.407: no button makes one)
  fav: { row: "boons", label: () => "Favored" },
  doom: { row: "banes", label: () => "Doomed" }
};
/** The quick buttons: one target has them all; several targets have no Favored / Doomed in the shared panel (they are added per creature). */
// v0.0.407 (book, Chapter 8): no Enfeebled button (it is gone); Empowered is on / off
export const quickKinds = multi => (multi ? ["boon", "bane", "plus", "minus", "emp"] : ["boon", "bane", "fav", "doom", "plus", "minus", "emp"]);
export const QUICK_LABEL = { boon: "Boon", bane: "Bane", fav: "Favored", doom: "Doomed", plus: "+1", minus: "−1", emp: "Empowered", enf: "Enfeebled" };

/**
 * v0.1.3: the window on the Version of this AP: the lines and the weapon columns that count with it (inp.byVersion, rollinput.mjs: "1 Boon with Actions
 * of 2 AP or more"). What the player switched stays (the state goes by a line's id).
 */
export function showVersion(inp, ap) {
  const x = inp.byVersion?.[ap];
  if (!x) return inp;
  const dual = inp.dual && x.dual ? { ...inp.dual, apart: x.dual.apart, weapons: inp.dual.weapons.map((w, i) => ({ ...w, mods: x.dual.mods[i] })) } : inp.dual;
  return { ...inp, chips: x.chips, ...(dual ? { dual } : {}) };
}
/** A new, empty state. */
export const newState = (inp, old = null) => ({ ap: old?.ap ?? inp.ap ?? inp.versions?.[0]?.ap, toggled: { ...(old?.toggled ?? {}) }, manual: JSON.parse(JSON.stringify(old?.manual ?? {})),
  fold: { ...(old?.fold ?? {}) }, more: { ...(old?.more ?? {}) }, removed: [...(old?.removed ?? [])], rollMode: old?.rollMode ?? inp.rollMode ?? "publicroll", forceTier: old?.forceTier ?? 0,
  weaponSub: old?.weaponSub ?? "", thr: { ...(old?.thr ?? {}) },   // v0.0.986: with two held weapons, the Thrown ones the player chose to throw
  overcast: { school: [...(old?.overcast?.school ?? [])], path: [...(old?.overcast?.path ?? [])] } });

/** v0.0.651 (option D, step 7; Lucas: a group's fold is remembered per user): only the ledger's group keys, as booleans; anything else is dropped. */
export const FOLD_KEYS = ["g:overcast", "g:roll", "g:each", "g:dmg", "g:def"];
export const savedFolds = f => Object.fromEntries(FOLD_KEYS.filter(k => f && typeof f[k] === "boolean").map(k => [k, f[k]]));

/** Toggle a spell Overcast stretch (school: carry/echo/safe, or path: stretch id). */
export function toggleOvercast(st, kind, id) {
  if (!st || (kind !== "school" && kind !== "path") || !id) return st;
  st.overcast ??= { school: [], path: [] };
  const list = st.overcast[kind] ?? [];
  st.overcast[kind] = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
  return st;
}

/** Live Overcast state for a spell roll dialog, or null for non-spells. */
export function spellOvercast(inp, st) {
  const sp = inp?.spell;
  if (!sp) return null;
  const elig = sp.elig ?? spellEligibility(sp.actorRanks, sp.parsed, { innate: sp.innate });
  return overcastState(sp.overcast, elig, {
    pickedSchool: st?.overcast?.school ?? [],
    pickedPath: st?.overcast?.path ?? [],
    surgeHave: Math.max(0, Math.trunc(Number(sp.surge)) || 0),
    baseSurge: Math.max(0, Math.trunc(Number(sp.baseSurge)) || 0), strained: !!sp.strained
  });
}

/** v0.0.857: the weapon damage subtype of this roll: the one chosen if the weapon has it (an @Use's subtype the weapon lacks is ignored), else its first. */
export const subChosen = (inp, st) => ((inp.weaponSubs ?? []).some(x => x.key === st.weaponSub) ? st.weaponSub : inp.weaponSubs?.[0]?.key || "");

/** A click on a quick button: one more step (Boon ×2, +2, Empowered 2); Favored and Doomed once only. */
export function addManual(st, scope, kind) {
  const m = (st.manual[scope] ??= {});
  if (kind === "fav" || kind === "doom" || kind === "emp") m[kind] = true;
  else m[kind] = (Number(m[kind]) || 0) + 1;
  delete st.toggled[`man:${scope}:${kind}`];   // a manual chip added again is on
  return st;
}
/** The × of a manual chip: one step less. */
export function stepManual(st, scope, kind) {
  const m = st.manual[scope];
  if (!m) return st;
  if (kind === "fav" || kind === "doom" || kind === "emp" || (Number(m[kind]) || 0) <= 1) delete m[kind];
  else m[kind] -= 1;
  return st;
}
/** v0.0.293 (Lucas): the × removes the chip whatever its number (a right-click is one step less: stepManual). */
export function removeManual(st, scope, kind) { const m = st.manual[scope]; if (m) delete m[kind]; return st; }
/** The manual chips of one scope. */
export function manualChips(st, scope) {
  const m = st.manual?.[scope] ?? {}, out = [];
  for (const kind of Object.keys(MANUAL)) {
    const v = m[kind];
    if (!v) continue;
    const n = v === true ? 1 : Number(v) || 0;
    out.push({ id: `man:${scope}:${kind}`, scope, row: MANUAL[kind].row, kind, n, label: MANUAL[kind].label(n), start: "on", manual: true,
      tip: "By hand" });
  }
  return out;
}
/** Every chip of a scope ("shared" or a creature's uuid): the automatic ones, then the manual ones. */
export const chipsOf = (inp, st, scope) => [...(inp.chips ?? []).filter(c => (c.scope ?? "shared") === scope), ...manualChips(st, scope)];
/** Is the chip on? n/a: only an Effect switched on by hand (c.force); otherwise the user's toggle, else how it started. */
// v0.0.652 (Lucas, checklist v0.0.651, rd-why-not: "allow manually toggling on/off"): an Effect that doesn't apply (its gate closed, or a target it
// doesn't match) can be switched on by hand; it then counts and is sent in fx (resolveModifiers counts an id whatever its gate). An n/a that can't be
// paid (no AP for the extra die) has no force and stays off.
export const chipOn = (c, st) => (c.start === "na" ? !!c.force && st.toggled?.[c.id] === true : (st.toggled?.[c.id] ?? c.start === "on"));
/** A chip's toggle: an n/a chip only when it can be forced. */
export function toggleChip(st, c) { if (c && (c.start !== "na" || c.force)) st.toggled[c.id] = !chipOn(c, st); return st; }

/**
 * v0.0.301 (PACK BB; Ch. 1): the Boons and Banes of a tally after the limits of their names (2 of each name and side): boons, banes, and
 * capped: [{ name ("Field"), side ("Boons"), raw, kept }] for the names past their limit.
 */
function bbFinish(t) {
  const n = bbCount([...t.boonSrc.map(x => ({ boons: x.n, bb: x.bb })), ...t.baneSrc.map(x => ({ banes: x.n, bb: x.bb }))]);
  t.boons = n.boons; t.banes = n.banes; t.rawBoons = n.rawBoons; t.rawBanes = n.rawBanes;
  t.capped = [];
  for (const [k, g] of Object.entries(n.groups)) {
    if (g.boons > BB_LIMIT) t.capped.push({ name: BB_NAMES[k], side: "Boons", raw: g.boons, kept: g.keptBoons });
    if (g.banes > BB_LIMIT) t.capped.push({ name: BB_NAMES[k], side: "Banes", raw: g.banes, kept: g.keptBanes });
  }
  return t;
}
/** The sum of the chips that are on: { boons, banes, flat, fav, doom, emp, enf, names } (Ch. 1: Boons and Banes cancel, named ones up to 2; Ch. 8: Empowered and Enfeebled, the highest of each). */
export function tally(chips, st) {
  const t = { boons: 0, banes: 0, flat: 0, fav: false, doom: false, emp: 0, enf: 0, boonSrc: [], baneSrc: [], flatSrc: [], favBy: [], doomBy: [], empSrc: [], enfSrc: [] };
  for (const c of chips) {
    if (!chipOn(c, st) || c.theirs) continue;   // v0.0.962: theirs: a Save Action's target's side, counted on its own Save
    if (c.special === "nl" && c.row === "damage") continue;   // v0.0.650: a Save Action's Nonlethal switch is a Boon on the targets' Saves, never the user's own (actions.mjs: cfg.nlSwitched)
    const n = Number(c.n) || 0, name = c.manual ? "Situational" : c.label;
    if (c.kind === "boon") t.boonSrc.push({ name, n, scope: c.scope ?? "shared", bb: c.bb ?? "" });
    else if (c.kind === "bane") t.baneSrc.push({ name, n, scope: c.scope ?? "shared", bb: c.bb ?? "" });
    else if (c.kind === "plus") { t.flat += n; t.flatSrc.push({ name, v: n }); }
    else if (c.kind === "minus") { t.flat -= n; t.flatSrc.push({ name: c.manual ? "Situational" : (c.srcName ?? c.label), v: -n }); }
    else if (c.kind === "emp") { if (c.inc) t.empInc = (t.empInc ?? 0) + n; else t.emp = Math.max(t.emp, n); t.empSrc.push({ name: c.srcName ?? c.label, n }); }   // v0.0.323: "Increase by" adds
    else if (c.kind === "enf") { if (c.inc) t.enfInc = (t.enfInc ?? 0) + n; else t.enf = Math.max(t.enf, n); t.enfSrc.push({ name: c.srcName ?? c.label, n }); }
    else if (c.kind === "fav") { t.fav = true; t.favBy.push(name === "Favored" ? "Situational" : name); }   // v0.0.588 (checklist ans-reload): a Reload Shot is Favored and 1[D] more (reloadTag), no longer Empowered
    else if (c.kind === "doom") { t.doom = true; t.doomBy.push(name === "Doomed" ? "Situational" : name); }
  }
  t.emp += t.empInc ?? 0; t.enf += t.enfInc ?? 0;
  return bbFinish(t);
}
/** Two tallies added (the shared panel and one creature's own). */
const plus = (a, b) => bbFinish({ boons: 0, banes: 0, flat: a.flat + b.flat, fav: a.fav || b.fav, doom: a.doom || b.doom, emp: Math.max(a.emp, b.emp), enf: Math.max(a.enf, b.enf),
  boonSrc: [...a.boonSrc, ...b.boonSrc], baneSrc: [...a.baneSrc, ...b.baneSrc], flatSrc: [...a.flatSrc, ...b.flatSrc], favBy: [...a.favBy, ...b.favBy], doomBy: [...a.doomBy, ...b.doomBy], empSrc: [...a.empSrc, ...b.empSrc], enfSrc: [...a.enfSrc, ...b.enfSrc] });

/** Favored and Doomed: either one is 3d12, both together a normal roll (Ch. 1). */
export const stateOf = (fav, doom) => (fav && doom ? "" : fav ? "favored" : doom ? "doomed" : "");
/**
 * Pure (P1b, C2): the scope of a modifier's id: "<actor uuid>|<effect>:<index>" and "syn:<kind>|<actor uuid>" are that creature's when it is in the
 * roll (else the one creature's, when single is given; else shared); an id with no owner is shared (yours). rollinput.mjs and the Check window use it.
 */
export function scopeOfId(id, creatures = [], single = null) {
  const s = String(id);
  if (!s.includes("|")) return "shared";
  const own = s.startsWith("syn:") ? s.split("|")[1] : s.split("|")[0];
  return (creatures ?? []).some(x => x.uuid === own) ? own : (single && own ? single : "shared");
}
/** The creatures still in the roll. */
export const liveCreatures = (inp, st) => (inp.creatures ?? []).filter(c => !(st.removed ?? []).includes(c.uuid))
  .map(c => (c.uuid === "none" && Number(st.noTargetDc) > 0 ? { ...c, dc: Math.trunc(Number(st.noTargetDc)) } : c));   // v0.0.340: the DC typed for "No target"
/** v0.0.301 (PACK BB): a tally's state and what its Boons and Banes add: 5 or more left make it Favored / Doomed instead (Ch. 1). */
export function bbState(t) {
  const r = bbResolve(t.boons, t.banes, !!t.fav, !!t.doom);   // the core rework A3: a Favored / Doomed source counts as 5
  return { state: r.state, five: r.five, add: r.add, cancel: r.cancel && !r.state };
}
/** One creature's numbers: its Defense, its Boons and Banes (shared + its own, named ones up to 2), its Flat, Favored / Doomed (and the five), the dice it keeps. */
export function creatureCalc(inp, st, uuid) {
  const cr = (inp.creatures ?? []).find(c => c.uuid === uuid) ?? { uuid, dc: 13 };
  const sh = tally(chipsOf(inp, st, "shared"), st), own = tally(chipsOf(inp, st, uuid), st), t = plus(sh, own);
  const b = bbState(t);
  return { ...t, uuid, name: cr.name, dc: Number(cr.dc) || 13, def: cr.def ?? "DC", state: b.state, five: b.five, bbAdd: b.add, cancel: b.cancel, mod: (Number(inp.roll?.mod) || 0) + t.flat, own, cap: Number(inp.tierCap) || 0 };
}
/** Several targets: any creature Favored or Doomed (not both) makes it 3d12 (Ch. 1, Several Targets). */
export const anyThree = (inp, st) => liveCreatures(inp, st).some(c => creatureCalc(inp, st, c.uuid).state !== "");
/** A creature's dice label on its line (several targets). */
export function creatureDice(calc, three) {
  if (calc.cancel) return "2d12, they cancel";
  if (calc.state === "favored") return "3d12, two highest";
  if (calc.state === "doomed") return "3d12, lowest 2";
  return three ? "first 2 d12" : "2d12";
}
/** The dice line's dice text. */
export function diceText(inp, st) {
  if (inp.multi) return anyThree(inp, st) ? { dice: "3d12", note: "3d12: a target is Favored or Doomed" } : { dice: "2d12", note: "" };
  const c = liveCreatures(inp, st)[0], calc = c ? creatureCalc(inp, st, c.uuid) : (() => { const t = tally(chipsOf(inp, st, "shared"), st); return { ...t, ...bbState(t) }; })();
  if (calc.cancel) return { dice: "2d12 (Favored and Doomed cancel)", note: "" };
  return { dice: calc.state === "favored" ? "3d12, two highest" : calc.state === "doomed" ? "3d12, lowest 2" : "2d12", note: "" };
}
/**
 * The dice line: "2d12 + 1 Signature, Flat ▲1 ▼1". One target: its own Boons and Banes count too; several: the shared ones.
 * v0.0.301 (PACK BB): ▲ / ▼ are the counts after the limits of their names; bbNotes: "3 Banes (Field), 2 count", "5 Boons left: 4 count".
 */
export function diceLine(inp, st) {
  const sh = tally(chipsOf(inp, st, "shared"), st), c = !inp.multi ? liveCreatures(inp, st)[0] : null;
  const t = c ? creatureCalc(inp, st, c.uuid) : { ...sh, ...bbState(sh) };
  const flat = inp.multi ? sh.flat : t.flat, mod = (Number(inp.roll?.mod) || 0) + flat;
  const names = [inp.roll?.name, flat || (inp.multi ? sh : t).flatSrc.length ? "Flat" : ""].filter(Boolean);
  return { ...diceText(inp, st), mod, names, boons: t.boons, banes: t.banes, state: t.state ?? "", bbNotes: bbNotes(t) };   // v0.0.645: state (the footer and the Save preview read it; it was never passed)
}
/** The notes for the names past their limit and the five: ["3 Banes (Field), 2 count", "5 Boons left: 4 count"] (v0.0.780, Lucas Q7: the name after the amount). */
// v0.0.536 (book, Chapter 1): no five any more: 5 or more left after cancelling count as 4
export const bbNotes = t => { const net = (t.boons ?? 0) - (t.banes ?? 0); return [...(t.capped ?? []).map(x => `${x.raw} ${x.side} (${x.name}), ${x.kept} count`), ...(Math.abs(net) > 4 ? [`${Math.abs(net)} ${net > 0 ? "Boons" : "Banes"} left: 4 count`] : [])]; };
/** Empowered (Ch. 8; v0.0.407: on / off, Enfeebled gone): net 1 when it is on. line: "" when it is off. */
export function stepNet(inp, st) {
  const t = tally(chipsOf(inp, st, "shared"), st);
  // v0.0.407 (book, Chapter 8): Empowered adds 1d6! to the first damage on each of your turns; Enfeebled is gone
  return { emp: t.emp, enf: 0, net: t.emp > 0 ? 1 : 0, line: t.emp > 0 ? "Empowered: +1d6! (the first damage on each of your turns)" : "" };
}

/* ------------------------------------------------------------------ the ladder, the odds */
/** A creature's ladder: totals against its Defense (Tier 2 from the DC, Tier 3 from DC + 7, a Critical from DC + 20; Ch. 1). */
export function ladder(dc, crit = false) {
  const d = Number(dc) || 13;
  if (!crit) return [{ k: "t1", label: `Tier 1 · ≤${d - 1}` }, { k: "t2", label: `Tier 2 · ${d}–${d + 6}` }, { k: "t3", label: `Tier 3 · ${d + 7}+` }];
  return [{ k: "t1", label: `Tier 1 · ≤${d - 1}` }, { k: "t2", label: `Tier 2 · ${d}–${d + 6}` }, { k: "t3", label: `Tier 3 · ${d + 7}–${d + 19}` }, { k: "crit", label: `Crit · ${d + 20}+` }];
}
/** A creature's odds (Designer mode): [T1, T2, T3, Crit] in percent; the Critical only for an Action with a Critical row. */
export function oddsOf(calc, crit = false) {
  // v0.0.301: the state already holds the five b/b; the Boons and Banes left are a flat number
  const add = calc.bbAdd ?? ((calc.boons ?? 0) - (calc.banes ?? 0)), m = calc.mod + add;
  const p = tierProbs(m, calc.dc, 0, 0, calc.state);
  const c = crit ? tierProbs(m, calc.dc, 0, 0, calc.state, true)[2] : 0;
  const pct = x => Math.round(x * 100);
  if (calc.cap === 2) return [pct(p[0]), pct(p[1] + p[2]), 0, ...(crit ? [0] : [])];   // v0.1.42: reaching up, a Tier 3 counts as a Tier 2
  return crit ? [pct(p[0]), pct(p[1]), pct(p[2] - c), pct(c)] : [pct(p[0]), pct(p[1]), pct(p[2])];
}
export const oddsLine = o => (o.length === 4 ? `T1 ${o[0]}% · T2 ${o[1]}% · T3 ${o[2]}% · Crit ${o[3]}%` : `T1 ${o[0]}% · T2 ${o[1]}% · T3 ${o[2]}%`);

/* ------------------------------------------------------------------ Versions, blocked Roll */
/** v0.0.870: the Action's Area for this Version: none for a Version that places no Area (noArea: rollinput.mjs area.off). */
export const areaOf = (inp, v) => (inp.area && !(inp.area.off ?? []).includes(Number(v?.ap)) ? inp.area : null);
export const versionOf = (inp, st) => (inp.versions ?? []).find(v => Number(v.ap) === Number(st.ap)) ?? inp.versions?.[0] ?? null;
/** Why Roll can't be pressed now ("" when it can). */
export function blockedReason(inp, st) {
  const v = versionOf(inp, st);
  // v0.0.399 (Lucas: "with creatures targeted, Word of Radiance asks to place a burst and doesn't allow me to roll"): Roll places the area now
  // (v0.0.397), so nothing blocks it; a caller that can't place it (noPlace unknown) keeps the old rule
  if (areaOf(inp, v) && !inp.area.placed && inp.area.noPlace !== false && !liveCreatures(inp, st).some(c => c.uuid === "none")) return "Place the area first";   // v0.0.340: or roll against a DC
  if (v && !v.noTiers && !liveCreatures(inp, st).length && !inp.self) return "No target: target a creature";
  return "";
}
/**
 * v0.0.293 (Lucas: "allow use of actions even if they aren't normally allowed ... with just a warning"): what isn't allowed but doesn't stop
 * the Roll: a Version that costs more AP than you have, a spent Frequency, a target out of range. Shown above the bottom bar.
 */
export function warnings(inp, st) {
  const v = versionOf(inp, st), out = [];
  if (v?.disabled) out.push(v.why || "Not enough AP for this Version");
  if (inp.freqWhy && !v?.noFrequency) out.push(inp.freqWhy);   // v0.0.872: a Version that doesn't count toward the Frequency (noFrequency) isn't warned
  if (inp.spell && !inp.spell.innate) {
    const elig = inp.spell.elig ?? spellEligibility(inp.spell.actorRanks, inp.spell.parsed, { innate: inp.spell.innate });
    if (!elig.ok && elig.missing?.length) out.push(`Missing Affinity: ${elig.missing.join(", ")}`);
  }
  out.push(...(inp.blocked ?? []));
  for (const c of liveCreatures(inp, st)) if (c.blocked) out.push(`${c.name}: ${c.blocked}`);
  return out;
}

/* ------------------------------------------------------------------ damage averages */
/** The average of one die with Empowered (+s) or Enfeebled (−s, each die at least 1; Ch. 8). */
export const dieAvg = (faces, s = 0) => { const m = Number(faces) || 0; if (!m) return 0; if (s >= 0) return (m + 1) / 2 + s; let t = 0; for (let k = 1; k <= m; k++) t += Math.max(1, k + s); return t / m; };
/** The average of "2d6 + 2" with a step on every die. */
export function exprAvg(expr, s = 0) {
  let total = 0;
  for (const term of String(expr ?? "").replace(/\s+/g, "").replace(/−/g, "-").match(/[+-]?[^+-]+/g) ?? []) {
    // v0.0.407: a die written with ! explodes (the book's way: every die gains 0.5 on average)
    const sign = term.startsWith("-") ? -1 : 1, body = term.replace(/^[+-]/, ""), d = /^(\d*)d(\d+)(!?)$/i.exec(body);
    if (d) total += sign * (Number(d[1] || 1) * (dieAvg(d[2], s) + (d[3] ? 0.5 : 0)));
    else if (/^\d+(\.\d+)?$/.test(body)) total += sign * Number(body);
  }
  return total;
}
/** One Tier's average damage: its parts, the Passives' tags that are on ("+1d6 Ho", "+2"), and Empowered (v0.0.407: its 1d6!, once, on a Tier that deals damage). */
export function tierAvg(tier, tags = [], net = 0) {
  let a = 0;
  for (const p of tier?.parts ?? []) a += exprAvg(p.t);
  for (const g of tags) a += exprAvg(String(g.tag ?? g).replace(/^\+/, "").split(" ")[0]);
  if (net > 0 && a > 0) a += exprAvg(`1d${EMPOWERED_DIE}!`);
  return Math.round(a * 10) / 10;
}

/* ------------------------------------------------------------------ the Tier table */
/** The Passives' tags of one Tier ("+1d6 Ho" on T1 to T3; Heavy Blows "+2" on T3), the chips that are on only. */
// v0.0.440 (Lucas, checklist: Smite's dice "need to grow"): a damage chip with a tag (Smite's Reaction Point die) adds to the Tiers too
/** v0.0.588 (checklist ans-reload: "the dialog preview doesn't automatically update the dice"): a Reload Shot's 1[D] on a Tier, the weapon's die
 *  that Tier rolls (a Tier with no die adds none; book, Chapter 15, Reload). */
export const reloadTag = (inp, st, tier) => {
  if (!chipsOf(inp, st, "shared").some(c => c.special === "reload" && chipOn(c, st))) return [];
  const m = (tier?.parts ?? []).map(p => String(p.t ?? "")).join(" ").match(/\d*d(\d+)/);
  return m ? [{ tag: `+1d${m[1]}`, label: "Reload Shot", special: "reload" }] : [];
};
export const tierTags = (inp, st, n) => chipsOf(inp, st, "shared").filter(c => (c.row === "passives" || c.special === "smite" || c.special === "steadyde") && c.tag && (c.tiers ?? [1, 2, 3]).includes(n) && chipOn(c, st));
/** One Tier's pool lines: [{ pool, text ("1d8 + 2 Sl"), tags: ["+2"] }]; a pool with no damage is left out (no "0" lines). */
export function poolLines(tier, tags = []) {
  const out = [];
  for (const p of tier?.parts ?? []) {
    const t = String(p.t ?? "").trim();
    if (!t || t === "0") continue;
    const pool = p.pool === "M" ? "M" : "B";
    let line = out.find(x => x.pool === pool);
    if (!line) out.push(line = { pool, segs: [], tags: [] });
    const seg = line.segs.find(s => s.sub === (p.sub ?? ""));
    if (seg) seg.t.push(t); else line.segs.push({ sub: p.sub ?? "", t: [t] });
  }
  for (const g of tags) {
    const pool = g.pool === "M" ? "M" : "B";
    let line = out.find(x => x.pool === pool);
    if (!line) out.push(line = { pool, segs: [], tags: [] });
    line.tags.push(g.tag);
  }
  return out.map(l => ({ pool: l.pool, segs: l.segs.map(s => ({ sub: s.sub, t: s.t.join(" + ") })), tags: l.tags }));
}

/* ------------------------------------------------------------------ what the roll gets */
/**
 * The dialog's answer for useAction (actions.mjs): the same fields as the old dialog (ap, fx, bonusOn, boons, banes, mod, favored, doomed, empowered,
 * enfeebled, switchNl, reloadshot, forceTier, removed, dc) and the new ones: perTarget (each creature's own Boons, Banes, Favored, Doomed, Flat),
 * rollMode and rd (the named sources for the chat card; chips that are off or n/a are not sent).
 */
export function result(inp, st) {
  const v = versionOf(inp, st), live = liveCreatures(inp, st);
  const shared = chipsOf(inp, st, "shared"), sh = tally(shared, st);
  const onIds = list => list.filter(c => chipOn(c, st));
  const multi = !!inp.multi;
  // one target: its own chips are this roll's (as before, every modifier id is applied); several: each creature's go to perTarget
  const single = !multi ? live[0] : null, ownSingle = single ? chipsOf(inp, st, single.uuid) : [];
  const all = [...shared, ...ownSingle];
  const fx = [...new Set([...onIds(all), ...(multi ? live.flatMap(c => onIds(chipsOf(inp, st, c.uuid))) : [])].filter(c => c.fx).map(c => c.fx))];
  const t = single ? tally(all, st) : sh;
  const man = list => list.filter(c => c.manual && chipOn(c, st));
  const manB = man(all).filter(c => c.kind === "boon").reduce((a, c) => a + c.n, 0), manN = man(all).filter(c => c.kind === "bane").reduce((a, c) => a + c.n, 0);
  const perTarget = {};
  for (const c of multi ? live : []) {
    const own = chipsOf(inp, st, c.uuid), ot = tally(own, st);
    perTarget[c.uuid] = { favored: ot.fav, doomed: ot.doom, boons: man(own).filter(x => x.kind === "boon").reduce((a, x) => a + x.n, 0), banes: man(own).filter(x => x.kind === "bane").reduce((a, x) => a + x.n, 0), flat: ot.flat };
  }
  const flatNames = [...new Set(t.flatSrc.map(f => f.name))].join(", ");   // the card prints the value, then these names ("−1 Exhausted 1")
  const rd = {
    v: 1, rollMode: st.rollMode,
    shared: { passives: onIds(shared).filter(c => c.row === "passives").map(c => ({ name: c.label, adds: c.tag ?? "", tiers: c.tiers ?? [] })),
      boons: sh.boonSrc, banes: sh.baneSrc, flat: sh.flatSrc, empowered: sh.emp, enfeebled: sh.enf, net: sh.emp - sh.enf, favored: sh.favBy, doomed: sh.doomBy,
      lethal: onIds(shared).some(c => c.special === "nl") ? (inp.nonlethalAction ? "lethal" : "nonlethal") : (inp.nonlethalAction ? "nonlethal" : "lethal") },
    creatures: live.map(c => { const k = creatureCalc(inp, st, c.uuid), three = multi && anyThree(inp, st); return { uuid: c.uuid, name: c.name, def: c.def, dc: k.dc,
      boons: k.own.boonSrc, banes: k.own.baneSrc, flat: k.own.flatSrc, favored: k.own.favBy, doomed: k.own.doomBy, state: k.state, dice: multi ? creatureDice(k, three) : diceText(inp, st).dice }; })
  };
  const empChip = onIds(all).some(c => c.special === "reload");
  const ov = spellOvercast(inp, st);
  const overcast = ov ? {
    school: [...(ov.chosenSchool ?? [])],
    path: (ov.chosenPath ?? []).map(p => ({ id: p.id, label: ov.rows.find(r => r.kind === "path" && r.id === p.id)?.name ?? "Path", cost: p.surge, text: p.text, tiers: p.tiers ?? [], gives: p.gives ?? "" })),
    extraSurge: ov.extraSurge, carry: ov.carry, echo: ov.echo, safe: ov.safe
  } : null;
  return {
    ap: String(v?.ap ?? st.ap ?? ""), fx, bonusOn: onIds(shared).filter(c => c.bonusKey).map(c => c.bonusKey),
    weaponSub: subChosen(inp, st),
    boons: manB, banes: manN, mod: t.flat, adjLabel: flatNames, adjDefault: t.flat,
    dc: single?.dc ?? 13, favored: (multi ? sh.fav : t.fav) ? "on" : undefined, doomed: (multi ? sh.doom : t.doom) ? "on" : undefined,
    reloadshot: empChip ? "on" : undefined,
    smiteMore: onIds(all).some(c => c.special === "smite") ? "on" : undefined,
    steadyDE: onIds(all).some(c => c.special === "steadyde") ? "on" : undefined,   // v0.0.510 (Steady Draw): 2dE for the Reaction Point on a Tier 2 or 3   // v0.0.409 (Smite): the Reaction Point spent for 1 more die
    empowered: t.emp, enfeebled: t.enf, switchNl: onIds(all).some(c => c.special === "nl") ? "on" : undefined,
    forceTier: st.forceTier ? String(st.forceTier) : "", removed: [...(st.removed ?? [])], perTarget, rollMode: st.rollMode, rd,
    ...(overcast ? { overcast } : {})
  };
}

/* ------------------------------------------------------------------ HTML */
const poolIcon = p => (p === "M" ? '<i class="dti dti-r rd-pr" aria-hidden="true"></i><span class="rd-sr">Resolve</span>' : '<i class="dti dti-v rd-pv" aria-hidden="true"></i><span class="rd-sr">Vigor</span>');
const sgn = n => (n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`);
/** v0.0.556 (Direction 3): distinct simple SVG modifier symbols (▲ Boon, ▼ Bane, ▲▲ Favored, ▼▼ Doomed, ✦ Empowered). */
const rdSvg = (cls, path) => `<svg class="rd-pip rd-sym ${cls}" viewBox="0 0 14 14" aria-hidden="true">${path}</svg>`;
const pip = c => {
  if (c.kind === "fav" || c.special === "reload") return rdSvg("fav", '<path d="M2 7.2L7 2.2L12 7.2L10.6 8.6L7 5L3.4 8.6Z"/><path d="M2 11.4L7 6.4L12 11.4L10.6 12.8L7 9.2L3.4 12.8Z"/>');
  if (c.kind === "doom") return rdSvg("doom", '<path d="M2 6.8L7 11.8L12 6.8L10.6 5.4L7 9L3.4 5.4Z"/><path d="M2 2.6L7 7.6L12 2.6L10.6 1.2L7 4.8L3.4 1.2Z"/>');
  if (c.kind === "boon") return rdSvg("boon", '<polygon points="7,2.2 12.2,11.4 1.8,11.4"/>');
  if (c.kind === "bane") return rdSvg("bane", '<polygon points="7,11.8 12.2,2.6 1.8,2.6"/>');
  if (c.kind === "emp" || c.row === "damage") return rdSvg("emp", '<path d="M7 1L8.7 5.3L13 7L8.7 8.7L7 13L5.3 8.7L1 7L5.3 5.3Z"/>');
  return `<span class="rd-pip sq ${isBuff(c) ? "plus" : "minus"}" aria-hidden="true">${isBuff(c) ? "+" : "−"}</span>`;
};
/** v0.0.294 (Lucas): the ladder carries the creature's chance of each Tier (when the setting shows them); the "≤" in a font that draws it well. */
// v0.0.397 (Lucas: "reduce the height of the tier ladder, putting the percentages next to the tier number"): one line ("Tier 1 · ≤13 · 28%")
// v0.0.399 (Lucas: "Need to reduce text size"): on the creature's line, smaller and "T1" for "Tier 1"
export const ladderHtml = (dc, crit, odds = null, short = false) => `<div class="rd-ladder one${short ? " short" : ""}${crit ? " crit" : ""}">${ladder(dc, crit).map((s, i) => `<span class="rd-lseg ${s.k}"><span>${esc(short ? s.label.replace(/^Tier /, "T").replace(" · ", " ") : s.label).replace("≤", '<span class="rd-le">≤</span>')}${odds ? `${short ? " " : " · "}<b class="rd-lpct">${odds[i]}%</b>` : ""}</span></span>`).join("")}</div>`;
/** A creature's chances for its ladder: null when the setting hides them (or the player view hides the Defenses: no ladder then anyway). */
const ladderOdds = (inp, st, c, crit) => (inp.showOdds && !inp.hideDef && !inp.save ? oddsOf(creatureCalc(inp, st, c.uuid), crit) : null);
const counts = (b, n) => `<span class="rd-cnt"><span class="up" aria-label="${b} Boons">▲${b}</span> <span class="down" aria-label="${n} Banes">▼${n}</span></span>`;

/** v0.0.293 (Lucas): the small line under each Tier: its average damage (with everything that is on) and each creature's chance of it. */
export function tierStats(inp, st, v) {
  const net = stepNet(inp, st).net, live = liveCreatures(inp, st), crit = !!v?.crit;
  const pct = inp.showOdds && !inp.hideDef && !inp.save && !v?.noTiers;
  const odds = pct ? live.map(c => ({ name: c.name, o: oddsOf(creatureCalc(inp, st, c.uuid), crit) })) : [];
  const out = {};
  for (const n of [1, 2, 3]) out[n] = { avg: inp.showAvg ? tierAvg(v?.tiers?.[n], [...tierTags(inp, st, n), ...reloadTag(inp, st, v?.tiers?.[n])], net) : 0, odds: odds.map(x => ({ name: x.name, p: x.o[n - 1] })) };
  out.crit = { avg: 0, odds: crit ? odds.map(x => ({ name: x.name, p: x.o[3] })) : [] };
  return out;
}


/**
 * v0.0.398 (Lucas: "Only update the targets if we click the Target button; the button needs to be there even if there are already targets, to change
 * or to remove them; if no token is targeted and you click it, it becomes without a target"): the dialog doesn't follow the map any more; Target reads
 * the creatures targeted now. Not for an area (its creatures come from the area) or a roll on yourself.
 */
export const rdChevSvg = '<svg class="rd-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L8 6L4 9.5Z"/></svg>';
const targetBtn = (inp, compact = false) => (inp.area || inp.self ? "" : `<button type="button" class="rd-tgtbtn${compact ? " icon" : ""}" data-act="targetmode" aria-label="Retarget selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i>${compact ? "" : " Target"}</button>`);
// v0.0.370 (Lucas): the target's token image before its name (none for "No target" and "Your roll")
export const cImg = c => (c.img ? picHtml(c.img, { cls: "rd-cimg" }) : "");
function creaturesHtml(inp, st, v) {
  const live = liveCreatures(inp, st).filter(c => !inp.save || (c.uuid !== "none" && c.uuid !== "self"));
  if (areaOf(inp, v) && !inp.area.placed) return `<button type="button" class="rd-placebig" data-act="place"><span aria-hidden="true">◇</span> Place ${esc(inp.area.labels?.[v?.ap] ?? inp.area.label ?? "the area")}</button>`;
  if (!live.length) return '<div class="rd-none">No target.</div>';
  if (!inp.multi && live.length > 1) return live.map(c => `<div class="rd-cbox one"><div class="rd-c1"><span class="rd-cname">${cImg(c)}<b>${esc(c.name)}</b>${c.size ? ` <small>${esc(c.size)}</small>` : ""}</span></div></div>`).join("");
  // v0.0.647 (option D, step 3): no creature lines: what counts against each target is the ledger's "Each target" ("Their Saves"), its sum the result box
  return "";
}

/**
 * v0.0.646 (the roll dialog, option D, step 2; Lucas, 2026-12-04): the result box's sum row for one creature, as data. Built from creatureCalc, so it
 * says what oddsOf and the roll count: the dice, the Modifier and its name, the Flat (its names; "by hand" for what was added by hand), one Boon term and
 * one Bane term (after the limits of their names) with their names, "4 count" past 4 left, the total, the Defense ("?" when the GM hides it).
 * { terms: [{ big, small, cls, give }], total, vs, dc, def }
 */
const byHand = n => (n === "Situational" ? "by hand" : n);
// v0.1.7 (Lucas: "it is still saying \"Vulnerable 2 2\""): a source whose name ends in its own count loses it before the sum is written (nameLessCount)
const srcNames = list => { const m = new Map(); for (const x of list) { const k = nameLessCount(byHand(x.name), x.n); m.set(k, (m.get(k) ?? 0) + (Number(x.n) || 0)); } return [...m].map(([k, n]) => (n > 1 ? `${k} ${n}` : k)).join(", "); };
export function sumTerms(inp, st, uuid) {
  const k = creatureCalc(inp, st, uuid), three = !!inp.multi && anyThree(inp, st), base = Number(inp.roll?.mod) || 0;
  const dice = k.cancel || !k.state ? (three && !k.cancel ? "First 2d12" : "2d12") : "3d12";
  const why = k.cancel ? "Favored, Doomed cancel" : k.state === "favored" ? "Favored: two highest" : k.state === "doomed" ? "Doomed: two lowest" : three ? "of the 3d12" : "";
  const terms = [{ big: dice, small: why }, { big: base < 0 ? `− ${-base}` : `+ ${base}`, small: inp.roll?.name ?? "" }];
  if (k.flat) terms.push({ big: k.flat < 0 ? `− ${-k.flat}` : `+ ${k.flat}`, small: [...new Set(k.flatSrc.map(f => byHand(f.name)))].join(", ") });
  if (k.boonSrc.length) terms.push({ big: `+ ${k.boons}`, small: srcNames(k.boonSrc), cls: "up", give: true });
  if (k.baneSrc.length) terms.push({ big: `− ${k.banes}`, small: srcNames(k.baneSrc), cls: "down", give: true });
  const net = k.boons - k.banes;
  if (Math.abs(net) > 4) terms.push({ big: "4 count", small: `of ${Math.abs(net)} ${net > 0 ? "Boons" : "Banes"} left`, give: true, wide: true });
  const total = k.mod + k.bbAdd;
  return { terms, total, dc: k.dc, def: k.def, vs: inp.hideDef ? `vs ? ${k.def}` : k.def === "DC" ? `vs DC ${k.dc}` : `vs ${k.dc} ${k.def}` };
}
/** One sum row. "No target" with a typed DC: the DC is a field in the "vs" term. */
function sumRowHtml(inp, st, c) {
  const s = sumTerms(inp, st, c.uuid);
  const term = t => `<span class="rd-term${t.give ? " give" : ""}${t.wide ? " wide" : ""}"><b${t.cls ? ` class="${t.cls}"` : ""}>${esc(t.big)}</b>${t.small ? `<small>${esc(t.small)}</small>` : ""}</span>`;
  const vs = c.uuid === "none" ? `<label class="rd-dcin">vs DC <input type="number" min="1" max="40" data-field="noTargetDc" value="${Number(c.dc) || 13}" aria-label="The DC to roll against"></label>` : `<b>${esc(s.vs)}</b>`;
  return `<div class="rd-sum">${s.terms.map(term).join("")}<span class="rd-term tot"><b>= ${s.total < 0 ? "−" : "+"}${Math.abs(s.total)}</b></span><span class="rd-term vs">${vs}</span></div>`;
}
/** The result box: never folded; a sum row and its Tier bar a creature (its name over it with several). Not for a Save Action or a roll with no Tiers. */
export function resultHtml(inp, st, v) {
  if (inp.save || v?.noTiers || (areaOf(inp, v) && !inp.area.placed)) return "";
  const live = liveCreatures(inp, st).filter(c => c.uuid !== "self" || !inp.multi), crit = !!v?.crit, hide = !!inp.hideDef;
  if (!live.length || (!inp.multi && live.length > 1)) return "";
  const many = inp.multi && live.length > 1;
  return `<div class="rd-res">${live.map(c => `<div class="rd-rline">${many ? `<div class="rd-who">${cImg(c)}<b>${esc(c.name)}</b><button type="button" class="rd-cx rm" data-act="untarget" data-uuid="${esc(c.uuid)}" aria-label="Remove ${esc(c.name)} from the roll">×</button></div>` : ""}${sumRowHtml(inp, st, c)}${hide ? "" : ladderHtml(c.dc, crit, ladderOdds(inp, st, c, crit))}</div>`).join("")}</div>`;
}

/**
 * v0.0.397 (Lucas, on the mockup foundry/mockups/rolldlg-card.html: "Go, build it"): the dialog's card part in the book's card format (the Action
 * card of the style plan's step 5): the name and its cost, the Flavor, the traits as words, the grid (Distance and the Area at the left, Target at the
 * right), then labeled lines: Attack (or Save), Requirements, Setup, Trigger, Tier 1 to 3, Critical, Effects. No Tier color on the lines (the ladder
 * and the chat's stamp keep it); the bonuses keep theirs, with their source. The GM still clicks a Tier's name to force it.
 */
const DEF_NAME = { AD: "Armor Defense", WD: "Ward Defense" };
/**
 * v0.0.444 (group 2; Lucas, 2026-11-19: "it shows buttons for each weapon to use"; "make sure to make all fill a single line"): two held weapons
 * that fit the Action: what the weapon changes, a column each (its Distance, its Tiers, its roll with its hand's Banes), each line on one line.
 * inp.dual = { current, weapons: [{ id, name, hand, dist, thrown, useOut (a Thrown weapon's two uses: { hand, throw }, why each can't be), out, banes: [{ n, text }], mods: [chip], tiers: { ap: outcomes } }], apart: [id] }
 */
/**
 * v0.0.986 (Lucas, 2026-12-25: "For fists and thrown, dont place a button at the button, it will certainly cause misclick"; the mockup
 * foundry/mockups/weapon-props, A): the ways one held weapon's Action can be made (in hand, thrown, the Fists) are the card's Weapon line: a click
 * changes the use, never rolls. inp.uses = { current, list: [{ key, label, say, dist, out }] }. Pure.
 */
const useBtns = (list, cur, act, id = "") => `<span class="rd-vers rd-wuse" role="group" aria-label="Weapon">${list.map(u => `<button type="button" data-act="${act}" data-t="${esc(u.key)}"${id ? ` data-id="${esc(id)}"` : ""} aria-pressed="${u.key === cur}"${u.out ? ' class="cant" disabled' : ""}>${esc(u.label)}</button>`).join("")}</span>`;
const useNow = inp => inp.uses?.list?.find(u => u.key === inp.uses.current) ?? null;
export function useLineHtml(inp) {
  const l = inp.uses?.list ?? [];
  if (l.length < 2) return "";
  const outs = l.filter(u => u.out), why = [...new Set(outs.map(u => u.out))];
  return `<div class="rdc-l rd-wline"><b>Weapon</b><span>${useBtns(l, inp.uses.current, "use")}${why.length ? `<i class="rd-wout">${esc(why.map(w => `${outs.filter(u => u.out === w).map(u => u.label).join(", ")}: ${w}`).join(" · "))}</i>` : ""}</span></div>`;
}
const HAND_BANES = ["syn:hand", "syn:onehand"];
/** Pure (v0.0.916): the columns' chips (rollinput.mjs modChips, a list each) compared: apart, the ids that don't count alike with every weapon, and
 *  own, each column's chips of those ids that are on. A several-target chip about one creature stays in its block. */
export function splitMods(lists) {
  const onIn = lists.map(l => new Map(l.filter(c => c.start === "on" && !HAND_BANES.includes(c.id) && ["boon", "bane", "fav", "doom"].includes(c.kind)).map(c => [c.id, c])));
  const like = (a, b) => !!a && !!b && a.kind === b.kind && a.n === b.n;
  const apart = [...new Set(onIn.flatMap(m => [...m.keys()]))].filter(id => !onIn.every(m => like(m.get(id), onIn[0].get(id))));
  return { apart, own: onIn.map(m => apart.map(id => m.get(id)).filter(Boolean)) };
}
/** What counts the same with every weapon: the dialog's chips without the columns' own (their hand Banes, and what splitMods set apart). */
export const alikeInp = inp => (inp.dual ? { ...inp, chips: (inp.chips ?? []).filter(c => !HAND_BANES.includes(c.id) && !(inp.dual.apart ?? []).includes(c.id)) } : inp);
/** One weapon's roll: what counts for all, and its column's own. */
const columnInp = (inp, w) => { const a = alikeInp(inp); return { ...a, chips: [...a.chips, ...(w.banes ?? []).map(b => ({ id: b.id, scope: "shared", row: "banes", kind: "bane", n: b.n, label: b.text, start: "on" })), ...(w.mods ?? [])] }; };
export function dualHtml(inp, st, v, can = false) {
  const ws = inp.dual?.weapons ?? [];
  const dmg = (tiers, n) => { const lines = poolLines(tiers?.[n], []); const riders = (tiers?.[n]?.riders ?? []).map(r => ` <span class="rd-rider">${r}</span>`).join(""); const d = lines.map(l => `<span class="rdc-pv ${l.pool === "M" ? "r" : "v"}">${poolIcon(l.pool)} ${l.segs.map(x => `${esc(x.t)}${x.sub ? ` <b class="rd-sub" style="${subStyle(x.sub)}">${esc(x.sub)}</b>` : ""}`).join(" + ")}</span>`).join(' <span class="rd-psep">+</span> '); return d || riders ? `${d}${riders}` : "&mdash;"; };
  const head = `<div class="rdd-r rdd-h"><b></b>${ws.map(w => `<span><b>${esc(w.name)}</b> <small>${esc(w.hand)}</small>${w.useOut ? useBtns([{ key: "hand", label: "In hand", out: w.useOut.hand }, { key: "throw", label: "Thrown", out: w.useOut.throw }], w.thrown ? "throw" : "hand", "thr", w.id) : ""}</span>`).join("")}</div>`;
  const dist = `<div class="rdd-r"><b>Distance</b>${ws.map(w => `<span>${esc(w.dist || "—")}</span>`).join("")}</div>`;
  const fa = n => (can ? ` data-force="${n}"` : "");
  const tiers = [1, 2, 3].map(n => `<div class="rdd-r t${n}${Number(st.forceTier) === n ? " forced" : ""}${can ? " rd-forcable" : ""}"${fa(n)}><b>${can ? `<button type="button" class="rd-tforce" data-act="force" data-t="${n}" aria-pressed="${Number(st.forceTier) === n}">Tier ${n}</button>` : `Tier ${n}`}</b>${ws.map(w => `<span>${dmg(w.tiers?.[v?.ap] ?? v?.tiers, n)}</span>`).join("")}</div>`).join("");
  // v0.0.449 (Lucas, g2-handmenu: "I mean in the roll dialog"): a weapon's hand Bane is a button: a click switches it off for this roll (the same
  // chip as a one-weapon dialog's: st.toggled by its id, so the other weapon's Roll keeps the choice), again on
  const on = b => st.toggled?.[b.id] !== false;
  // the roll: what counts for every weapon, plus each weapon's own (v0.0.916: counted as the roll counts it, the limits of the names and Favored too)
  const roll = `<div class="rdd-r rdd-roll"><b>Your roll</b>${ws.map(w => { const dl = diceLine(columnInp(inp, w), st); return `<span><span class="rdd-dice">${esc(dl.dice)} ${sgn(dl.mod)}</span> ${counts(dl.boons, dl.banes)}</span>`; }).join("")}</div>`;
  // each Bane and the out-of-range reason on a line of its own, never wrapped
  // v0.0.916 (Lucas, the mockup's option 1): a Boon or Bane that counts with this weapon only, in the same shape, a Boon in its own ink
  const btn = (id, words, off, boon) => `<button type="button" class="rdd-bane${boon ? " rdd-boon" : ""}${off ? " off" : ""}" data-act="dualbane" data-id="${esc(id ?? "")}" aria-pressed="${!off}">${words}</button>`;
  const own = c => { const l = lineOf(c, st); return btn(c.id, esc(`${l.amount}${["fav", "doom"].includes(c.kind) ? ":" : ""} ${l.name.replace(/ \((?:Doomed|Favored|\d+ Banes?)\)$/, "")}`), !on(c), ["boon", "fav"].includes(c.kind)); };
  const notes = ws.some(w => w.banes.length || w.mods?.length || w.out) ? `<div class="rdd-r rdd-notes"><b></b>${ws.map(w => `<span>${(w.mods ?? []).map(own).join("")}${w.banes.map(b => btn(b.id, `▼${b.n} ${esc(b.text)}`, !on(b), false)).join("")}${w.out ? `<i class="rdd-out">${esc(w.out)}</i>` : ""}</span>`).join("")}</div>` : "";
  return `<div class="rd-dual" style="--n:${ws.length}">${head}${dist}${tiers}${roll}${notes}</div>`;
}

export function cardHtml(inp, st, v, { versHtml = "" } = {}) {   // exported for the card gallery (pack CARD-ONE step 3)
  const m = v?.meta ?? {}, ov = spellOvercast(inp, st);
  const rankTxt = inp.spell?.ranks ?? "";
  const surge = Math.trunc(Number(inp.spell?.baseSurge)) || 0, surgeTxt = surge > 0 ? `${surge} Surge` : "";   // v0.0.969: the button's Surge is the spell's own cost: said here too
  const cost = [rankTxt, inp.freqLabel, v?.cost, surgeTxt].filter(Boolean).join(" · ");
  const rightHead = versHtml ? `${rankTxt || surgeTxt ? `<span class="rdc-ranks">${esc([rankTxt, surgeTxt].filter(Boolean).join(" · "))}</span>` : ""}${versHtml}` : (cost ? `<span class="rdc-cost rd-freq" style="--fq:${esc(inp.freqColor ?? "#5F5E5A")}">${esc(cost)}</span>` : "");
  const head = `<div class="rdc-head${wash(inp.freq)}"><h1 class="rd-name">${esc(inp.name)}</h1>${rightHead}</div>`;
  const flavor = inp.flavor ? `<div class="rdc-flavor rd-flavor">${esc(inp.flavor)}</div>` : "";
  const words = (v?.traits ?? []).map(t => `<span class="rd-trait tg-${esc(t.group)}">${esc(t.label)}</span>`);
  const traits = words.length ? `<div class="rdc-traits rd-traits">${words.join('<i aria-hidden="true">·</i>')}</div>` : "";
  const area = areaOf(inp, v) ? `<button type="button" class="rd-area" data-act="place" aria-label="${inp.area.placed ? "Place the area again" : "Place the area"}"><span aria-hidden="true">◇</span> ${esc(inp.area.labels?.[v?.ap] ?? inp.area.label)}</button>` : "";
  const baseDist = useNow(inp)?.dist || m.dist;   // v0.0.986: the chosen use's own
  const distShow = ov?.carry && baseDist ? applyCarryDistance(baseDist, ov.carry) : baseDist;
  const distHtml = distShow && !/^self$/i.test(distShow) && !inp.dual ? `<span><b>Distance:</b> ${ov?.carry && distShow !== baseDist ? `<span class="rd-ov-boost">${esc(distShow)}</span>` : esc(distShow)}</span>` : "";
  const left = [distHtml, area ? `<span><b>Area:</b> ${area}</span>` : ""].filter(Boolean).join("");
  const grid = left || m.targets ? `<div class="rdc-grid"><span class="rdc-gl">${left}</span>${m.targets ? `<span><b>Target:</b> ${esc(m.targets)}</span>` : ""}</div>` : "";
  const wline = useLineHtml(inp);
  const line = (label, html, cls = "") => `<div class="rdc-l${cls}"><b>${label}</b><span>${html}</span></div>`;
  const out = [];
  if (Number(m.escalation) > 0) out.push(line("Escalation", String(Number(m.escalation))));
  const C = v?.card;
  if (C) {
    const can = inp.canForce && !inp.save;
    if (C.heading && !/^\d+(R| AP)( ·|$)/.test(C.heading)) out.push(line("Mode", esc(C.heading)));
    for (const l of C.top) out.push(line(esc(l.label), l.html));
    if (m.vs && C.roll) {
      const save = /save$/i.test(m.vs);
      const vsTxt = save ? esc(m.vs) : `${esc(inp.roll?.name ?? "Modifier")} ${sgn(Number(inp.roll?.mod) || 0)} vs. ${esc(attrDcWords(String(m.vs)).replace(/\b(AD|WD)\b/g, d => DEF_NAME[d]))}`;
      out.push(line(C.roll?.label ?? (save ? "Save" : "Attack"), vsTxt));
    }
    for (const l of C.before) out.push(line(esc(l.label), l.html));
    const tierRows = [];
    if (v && !v.noTiers) {
      const stats = tierStats(inp, st, v);
      const name = (n, label) => (can ? `<button type="button" class="rd-tforce" data-act="force" data-t="${n}" aria-pressed="${Number(st.forceTier) === n}">${label}</button>` : label);
      // v0.0.613 (I9 C): a Version written as what it adds over another: the parts it adds on each Tier are underlined in the AP's ink
      const baseV = C.base && Object.keys(C.added ?? {}).length ? (inp.versions ?? []).find(o => Number(o.ap) === Number(C.base)) : null;
      const segKey = (l, s) => `${l.pool}|${s.t}|${s.sub ?? ""}`;
      const tierText = n => {
        const tags = [...tierTags(inp, st, n), ...reloadTag(inp, st, v.tiers?.[n]), ...(v.diceBy?.tiers?.includes(n) ? [{ tag: "d8", label: v.diceBy.name }] : [])];   // v0.0.648: the dice rule's tag
        const lines = poolLines(v.tiers?.[n], []);
        const had = baseV && C.added?.[n] ? new Set(poolLines(baseV.tiers?.[n], []).flatMap(l => l.segs.map(s => segKey(l, s)))) : null;
        const hadR = had ? new Set(baseV.tiers?.[n]?.riders ?? []) : null;
        const mark = (on, html) => (on ? `<span class="rd-add">${html}</span>` : html);
        const dmg = lines.map(l => `<span class="rdc-pv ${l.pool === "M" ? "r" : "v"}">${poolIcon(l.pool)} ${l.segs.map(s => mark(had && !had.has(segKey(l, s)), `${esc(s.t)}${s.sub ? ` <b class="rd-sub" style="${subStyle(s.sub)}">${esc(s.sub)}</b>` : ""}`)).join(" + ")}</span>`).join(' <span class="rd-psep">+</span> ');
        const bon = tags.map(c => ` <span class="rdc-chg">${esc(c.tag)} ${esc(c.label)}</span>`).join("");
        const riders = (v.tiers?.[n]?.riders ?? []).map(r => ` <span class="rd-rider">${mark(hadR && !hadR.has(r), r)}</span>`).join("")
          + (ov?.chosenPath ?? []).filter(p => p.givesHtml?.[n]).map(p => ` <span class="rd-rider rd-ov-boost">${p.givesHtml[n]}</span>`).join("");   // v0.0.945: what a chosen stretch adds to this Tier
        const avg = stats[n]?.avg ? `<span class="rdc-avg">avg ${stats[n].avg}</span>` : "";
        return (dmg || bon || riders ? `${dmg}${bon}${riders}` : "&mdash;") + avg;
      };
      const fa = n => (can ? ` data-force="${n}"` : "");
      if (inp.dual) out.push(dualHtml(inp, st, v, can));
      else for (const n of [1, 2, 3]) tierRows.push(`<div class="rdc-l rdc-tier t${n}${Number(st.forceTier) === n ? " forced" : ""}${can ? " rd-forcable" : ""}"${fa(n)}><b>${name(n, `Tier ${n}`)}</b><span>${tierText(n)}</span></div>`);
    }
    const EFF = ["Effect", "Tier 2 or 3", "Tier 1 or 2"];
    const afterOut = [];
    for (const l of C.after) {
      if (l.label === "Critical") tierRows.push(`<div class="rdc-l rdc-tier crit${Number(st.forceTier) === 4 ? " forced" : ""}${can ? " rd-forcable" : ""}"${can ? ' data-force="4"' : ""}><b>${can ? `<button type="button" class="rd-tforce" data-act="force" data-t="4" aria-pressed="${Number(st.forceTier) === 4}">Critical</button>` : "Critical"}</b><span>${v.crit || l.html}</span></div>`);
      else afterOut.push(line(esc(l.label), EFF.includes(l.label) && v.effects ? v.effects : l.html));
    }
    if (tierRows.length) out.push(`<div class="rdc-tiers">${tierRows.join("")}</div>`);
    out.push(...afterOut);
    if (C.special) out.push(line(esc(C.special.label), C.special.html));
    return `<div class="rd-card">${head}${flavor}${traits}${wline}${grid}${out.join("")}</div>`;
  }
  if (m.requirements) out.push(line("Requires", esc(m.requirements)));
  if (m.setup) out.push(line("Setup", m.setup));
  if (m.trigger) out.push(line(m.triggerKind === "interrupt" ? "Interrupt" : "Trigger", m.triggerHtml ?? esc(m.trigger)));
  if (m.vs) {
    const save = /save$/i.test(m.vs);
    const vsTxt = save ? esc(m.vs) : `${esc(inp.roll?.name ?? "Modifier")} ${sgn(Number(inp.roll?.mod) || 0)} vs. ${esc(attrDcWords(String(m.vs)).replace(/\b(AD|WD)\b/g, d => DEF_NAME[d]))}`;
    out.push(line(save ? "Save" : "Attack", vsTxt));
  }
  if (v && !v.noTiers) {
    const stats = tierStats(inp, st, v), can = inp.canForce && !inp.save;
    const name = (n, label) => (can ? `<button type="button" class="rd-tforce" data-act="force" data-t="${n}" aria-pressed="${Number(st.forceTier) === n}">${label}</button>` : label);
    const tierText = n => {
      const tags = [...tierTags(inp, st, n), ...reloadTag(inp, st, v.tiers?.[n]), ...(v.diceBy?.tiers?.includes(n) ? [{ tag: "d8", label: v.diceBy.name }] : [])];   // v0.0.648: the dice rule's tag
      const lines = poolLines(v.tiers?.[n], []);
      const dmg = lines.map(l => `<span class="rdc-pv ${l.pool === "M" ? "r" : "v"}">${poolIcon(l.pool)} ${l.segs.map(s => `${esc(s.t)}${s.sub ? ` <b class="rd-sub" style="${subStyle(s.sub)}">${esc(s.sub)}</b>` : ""}`).join(" + ")}</span>`).join(' <span class="rd-psep">+</span> ');
      const bon = tags.map(c => ` <span class="rdc-chg">${esc(c.tag)} ${esc(c.label)}</span>`).join("");
      const riders = (v.tiers?.[n]?.riders ?? []).map(r => ` <span class="rd-rider">${r}</span>`).join("");
      const avg = stats[n]?.avg ? `<span class="rdc-avg">avg ${stats[n].avg}</span>` : "";
      return (dmg || bon || riders ? `${dmg}${bon}${riders}` : "&mdash;") + avg;
    };
    const fa = n => (can ? ` data-force="${n}"` : "");
    const tierRows = [1, 2, 3].map(n => `<div class="rdc-l rdc-tier t${n}${Number(st.forceTier) === n ? " forced" : ""}${can ? " rd-forcable" : ""}"${fa(n)}><b>${name(n, `Tier ${n}`)}</b><span>${tierText(n)}</span></div>`);
    if (v.crit) tierRows.push(`<div class="rdc-l rdc-tier crit${Number(st.forceTier) === 4 ? " forced" : ""}${can ? " rd-forcable" : ""}"${fa(4)}><b>${name(4, "Critical")}</b><span>${v.crit}</span></div>`);
    out.push(`<div class="rdc-tiers">${tierRows.join("")}</div>`);
    if (v.effects) out.push(line((v.effectsFrom ?? 1) > 1 ? `Effects <small>(T${v.effectsFrom}+)</small>` : "Effects", v.effects));
  } else if (v?.effects) out.push(line("Effects", v.effects));
  return `<div class="rd-card">${head}${flavor}${traits}${wline}${grid}${out.join("")}</div>`;
}

/** Quiet live translation for Save Action caster modifiers in footer. */
// v0.0.645 (book, Chapter 1, Save Actions; it said "Targets are Doomed" for a Favored user and "Targets take N Banes" for Boons left): only the
// Banes left turn around, and a Doomed roll makes their Saves Favored (calc.mjs saveTurned, the one actions.mjs reads)
export const saveTranslation = dl => {
  const t = saveTurned(dl.boons ?? 0, dl.banes ?? 0, dl.state === "favored", dl.state === "doomed");
  const bits = [t.favored ? "are Favored" : "", t.boons ? `gain ${t.boons} Boon${t.boons === 1 ? "" : "s"}` : ""].filter(Boolean);
  return bits.length ? `→ Targets ${bits.join(" and ")}` : "";
};
/* ------------------------------------------------------------------ the ledger (v0.0.647, option D, step 3) */
/**
 * v0.0.650 (step 6): one target's Save as it will start: { attr, mod, boons, banes, favored, doomed, lines, sum }. Your side as actions.mjs puts it in
 * the Save card's cfg (calc.mjs saveTurned: the Banes you have left, your Doomed; the Nonlethal switch's Boon), then the target's own (rollinput.mjs,
 * from inline.mjs saveStartMods: its Effects on a Save, Vulnerable, Cover). The Boons and Banes after their names' limits (bbCount).
 */
export function theirSave(inp, st, uuid) {
  const T = inp.save?.targets?.[uuid] ?? { attr: String(inp.save?.label ?? "Save").replace(/\s*Save$/i, ""), mod: 0, mods: [] };
  const dl = inp.creatures?.some(c => c.uuid === uuid) ? creatureCalc(inp, st, uuid) : diceLine(inp, st), you = saveTurned(dl.boons ?? 0, dl.banes ?? 0, dl.state === "favored", dl.state === "doomed");
  const nl = chipsOf(inp, st, "shared").some(c => c.special === "nl" && chipOn(c, st));
  const name = inp.creatures?.find(c => c.uuid === uuid)?.name ?? "it";
  const src = [], lines = [{ id: `sv:${uuid}:attr`, state: "fixed", amount: `${T.mod < 0 ? "−" : "+"}${Math.abs(T.mod)}`, cls: "", name: T.attr, where: `${name}'s`, lasts: "", text: "" }];
  if (nl) { src.push({ boons: 1 }); lines.push({ id: `sv:${uuid}:nl`, state: "fixed", amount: "▲1", cls: "up", name: "Nonlethal", where: "", lasts: "", text: "" }); }
  if (you.boons) { src.push({ boons: you.boons }); lines.push({ id: `sv:${uuid}:ub`, state: "fixed", amount: `▲${you.boons}`, cls: "up", name: "Your Banes, turned around", where: "your side", lasts: "", text: "" }); }
  let fav = you.favored, doom = false;
  if (you.favored) lines.push({ id: `sv:${uuid}:ud`, state: "fixed", amount: "Favored", cls: "up", name: "Your roll would be Doomed", where: "your side", lasts: "", text: "" });
  for (const m of T.mods ?? []) {
    if (m.favored && !m.boons && !m.banes) fav = true;
    if (m.doomed && !m.boons && !m.banes) doom = true;
    if (m.boons || m.banes) src.push({ boons: m.boons, banes: m.banes, bb: m.bb });
    const amt = m.boons ? [`▲${m.boons}`, "up"] : m.banes ? [`▼${m.banes}`, "down"] : m.favored ? ["Favored", "up"] : ["Doomed", "down"];
    lines.push({ id: `sv:${uuid}:${m.id}`, state: "fixed", amount: amt[0], cls: amt[1], name: nameLessCount(m.name, m.boons || m.banes), where: `on ${name}`, lasts: "", text: m.text || m.why || "" });   // v0.0.756: "Vulnerable ▼2"
  }
  const n = bbCount(src), r = bbResolve(n.boons, n.banes, fav, doom);
  const sum = [`${T.attr} ${T.mod < 0 ? "−" : "+"}${Math.abs(T.mod)}`, n.boons || n.banes ? `${plural(n.boons, "Boon")} − ${plural(n.banes, "Bane")}` : "", r.cancel ? "Favored and Doomed cancel" : r.state === "favored" ? "Favored" : r.state === "doomed" ? "Doomed" : ""].filter(Boolean).join(", ");
  return { attr: T.attr, mod: T.mod, boons: n.boons, banes: n.banes, favored: fav, doomed: doom, state: r.state, add: r.add, lines, sum };
}
/**
 * Lucas, 2026-12-04 ("All default, go"): the chips, the "+N off" drawer and the creature lines are gone; the roll's sources are lines under groups
 * that fold (all folded at first), a line a rule: a tick, what it adds, its name, where it sits and how long it lasts, then its own sentence. Five
 * states: On, Off, Your choice (a price the player may pay), Doesn't apply (with the reason), Counted for less (a name past its limit, Favored and
 * Doomed together). Under each heading a fixed row of buttons for what is added by hand: the counts are on the buttons, so no click moves anything.
 */
const ROLL_KINDS = new Set(["boon", "bane", "fav", "doom", "plus", "minus"]);
const SPENDERS = new Set(["syn:smite", "syn:steadyde"]);
const inRoll = c => !c.manual && !SPENDERS.has(c.id) && ROLL_KINDS.has(c.kind) && c.special !== "reload" && c.row !== "damage";
const inDamage = c => !c.manual && !SPENDERS.has(c.id) && (c.row === "passives" || c.row === "damage" || c.special === "reload");
/**
 * What each source that is on was counted for, when less than it gives: { id: { kept, n, why } }. A named Boon or Bane past 2 of its name and
 * side (Chapter 1; the earlier ones keep theirs, as bbCount counts), Favored and Doomed together (they cancel). The kept Boons and Banes add up to
 * bbCount's.
 */
export function lessOf(chips, st) {
  const out = {}, used = {}, on = (chips ?? []).filter(c => chipOn(c, st));
  for (const c of on) {
    if (c.kind !== "boon" && c.kind !== "bane") continue;
    const k = bbKey(c.bb), n = Math.max(0, Number(c.n) || 0);
    if (!k) continue;
    const key = `${c.kind}|${k}`, have = used[key] ?? 0, kept = Math.max(0, Math.min(n, BB_LIMIT - have));
    used[key] = have + n;
    if (kept < n) out[c.id] = { kept, n, why: `${BB_NAMES[k]} ${c.kind === "boon" ? "Boons" : "Banes"} count 2 at most` };
  }
  if (on.some(c => c.kind === "fav") && on.some(c => c.kind === "doom")) for (const c of on) if (c.kind === "fav" || c.kind === "doom") out[c.id] = { kept: 0, n: 1, why: "Favored and Doomed cancel: a normal roll" };
  return out;
}
const AMOUNT = {
  boon: c => [`▲${c.n}`, "up"], bane: c => [`▼${c.n}`, "down"], fav: () => ["Favored", "up"], doom: () => ["Doomed", "down"],
  plus: c => [`+${c.n}`, "up"], minus: c => [`−${c.n}`, "down"], emp: () => [`+1${EMPOWERED_DIE}!`, "dmg"], pass: c => [c.tag ?? "", "dmg"]
};
/** One line's data; the HTML never decides a state. */
export function lineOf(c, st, less = {}, save = false, free = false) {   // free: an Action with no roll (its Lethal and Nonlethal switch costs nothing)
  const on = chipOn(c, st), na = c.start === "na" && !on;
  const state = na ? "na" : on ? (less[c.id] ? "less" : "on") : (c.pinned || c.special) ? "choice" : "off";
  let [amount, cls] = (AMOUNT[c.kind] ?? (() => ["", ""]))(c);
  if (c.special === "reload") [amount, cls] = ["Favored, +1[D]", "up"];
  if (c.special === "nl") [amount, cls] = free ? ["", ""] : save ? ["▲1 each Save", "up"] : ["▼1", "down"];
  const name0 = String(c.special === "nl" ? c.label.split(":")[0] : (c.srcName ?? c.label)).replace(/ ×\d+$/, "").replace(/ [−+]\d+$/, "");
  const name = c.kind === "boon" || c.kind === "bane" ? nameLessCount(name0, c.n) : name0;   // v0.0.748 (Lucas: "It shows 'Vulnerable 2 2'"): a valued condition's number is the amount (▼2), not repeated in its name
  const forced = on && c.start === "na", why = String(c.why || "not this time").replace(/[.]$/, "");
  const l = less[c.id], text = na ? `Doesn't apply: ${why}.` : [forced ? `On by hand; doesn't apply: ${why}.` : "", String(c.text || c.tip || "").replace(/([^.!?:])$/, "$1."), l ? (l.kept ? `Counted for ${l.kept} of ${l.n}: ${l.why}.` : `Counts for nothing: ${l.why}.`) : ""].filter(Boolean).join(" ");
  return { id: c.id, state, amount, cls, name, where: c.where ?? "", lasts: c.lasts ?? "", text, force: !!c.force && c.start === "na" };
}
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const tierWords = t => (t.length === 3 ? "Tiers 1, 2 and 3" : t.length === 2 ? `Tiers ${t[0]} and ${t[1]}` : `Tier ${t[0]}`);
/** A folded group's sum, as parts: "▲2 Boons ▼1 Bane = +1, Flat −1, Favored"; v0.0.802 (Lucas: "add the up/down arrow and the b/b colors";
 *  "remove 'no boons or banes'"): nothing to say is nothing shown. */
const bbParts = k => {
  const bb = [...(k.boons ? [{ t: `▲${plural(k.boons, "Boon")}`, cls: "up" }] : []), ...(k.banes ? [{ t: `▼${plural(k.banes, "Bane")}`, cls: "down" }] : []),
    ...(k.boons && k.banes ? [{ t: `= ${k.bbAdd < 0 ? "−" : "+"}${Math.abs(k.bbAdd)}`, cls: "" }] : [])];
  const rest = [k.flat ? { t: `Flat ${k.flat < 0 ? "−" : "+"}${Math.abs(k.flat)}`, cls: "" } : null,
    k.cancel ? { t: "Favored and Doomed cancel", cls: "" } : k.state === "favored" ? { t: "Favored", cls: "up" } : k.state === "doomed" ? { t: "Doomed", cls: "down" } : null].filter(Boolean);
  return [...(bb.length ? [bb] : []), ...rest.map(r => [r])];   // groups joined by ", ", parts in a group by " "
};
const bbJoin = (k, f) => bbParts(k).map(g => g.map(f).join(" ")).join(", ");
export const bbShort = k => bbJoin(k, p => p.t);
export const bbHtml = k => bbJoin(k, p => (p.cls ? `<span class="rd-amt ${p.cls}">${esc(p.t)}</span>` : esc(p.t)));
/** The fixed row's buttons for a scope: { k, label, n (a count), pressed (a switch), net (+1 / −1's sum) }. */
export const addRow = (st, scope, kinds) => { const m = st.manual?.[scope] ?? {};
  return { scope, buttons: kinds.map(k => (k === "boon" || k === "bane" ? { k, label: QUICK_LABEL[k], n: Number(m[k]) || 0 } : k === "plus" || k === "minus" ? { k, label: QUICK_LABEL[k], net: (Number(m.plus) || 0) - (Number(m.minus) || 0) } : { k, label: QUICK_LABEL[k], pressed: !!m[k] })) }; };
/**
 * The ledger: the groups in order, each { id, title, open, openText, foldText, right, add, lines, subs: [{ uuid, name, img, def, add, lines }] }.
 * A group is open when st.fold["g:<id>"] is set (folded at first; the state is kept across a restart as the rest of st).
 */
export function ledger(inp0, st) {
  const inp = alikeInp(inp0);   // two weapons: each column has its own hand Bane, and (v0.0.916) what counts with it alone
  const v = versionOf(inp, st), live = liveCreatures(inp, st), save = !!inp.save, multi = !!inp.multi;
  const opened = id => !!st.fold?.[`g:${id}`];
  const out = [];
  const ov = spellOvercast(inp, st);
  if (ov && ov.rows?.length) {
    const ovLines = ov.rows.map(r => ({
      id: `ov:${r.kind}:${r.id}`, act: "overcast", ovKind: r.kind, ovId: r.id,
      state: r.on ? "on" : r.disabled ? "na" : "choice",
      amount: `+${r.surge} Surge`, cls: "ov", name: r.name,
      where: r.on || !r.disabled ? "" : r.why, lasts: "", text: r.desc, html: r.html ?? ""
    }));
    const picked = ov.rows.filter(r => r.on).map(r => r.name);
    const haveSurge = Math.max(0, Math.trunc(Number(inp.spell?.surge)) || 0);
    out.push({ id: "overcast", title: "Overcast", openText: `${haveSurge} Surge available${inp.spell?.strained ? "; Strained: 1 more an Action" : ""}`, foldText: picked.length ? `${picked.join(", ")} (+${ov.extraSurge} Surge)` : "", right: ov.extraSurge ? `+${ov.extraSurge} Surge` : `${haveSurge} Surge`, lines: ovLines });
  }
  if (v?.noTiers) {
    // the audit, R1-013 (book, Chapter 4): an Action with no roll and no Save switches Lethal and Nonlethal at no cost, when you use it
    const nl = v.hurts && !save ? chipsOf(inp, st, "shared").filter(c => c.special === "nl").map(c => lineOf(c, st, {}, false, true)) : [];
    if (nl.length) out.push({ id: "dmg", title: "The damage", openText: "", foldText: nl.filter(l => l.state === "on").map(l => l.name).join(", "), lines: nl });
    for (const g of out) { g.open = opened(g.id); for (const l of g.lines) l.more = !!st.more?.[l.id]; }
    return out;
  }
  const shared = chipsOf(inp, st, "shared");
  const single = !multi && live.length === 1 && !save ? live[0] : null, own = single ? chipsOf(inp, st, single.uuid) : [];
  const all = [...shared, ...own], less = lessOf(all, st);
  const rollOk = c => inRoll(c) && (!save || (c.kind !== "plus" && c.kind !== "minus"));
  const notices = (inp.notices ?? []).map((n, i) => ({ id: `note:${i}`, state: n.active ? "fixed" : "na", amount: "", cls: "", name: n.text, where: "", lasts: "", text: n.active ? (n.why ?? "") : `Doesn't apply: ${n.why || "not this time"}` }));
  const rollLines = [...all.filter(rollOk).map(c => lineOf(c, st, less, save)), ...notices];
  const k = single ? creatureCalc(inp, st, single.uuid) : (() => { const t = tally(shared, st); return { ...t, ...bbState(t), bbAdd: bbState(t).add }; })();
  const dice = (multi && anyThree(inp, st)) || k.state ? "3d12" : "2d12";
  if (save) out.push({ id: "roll", title: "Your side", openText: "", foldText: saveTranslation(diceLine(inp, st)).replace(/^→ /, ""),   // v0.0.865 (Lucas): no "nothing for the targets"
    add: addRow(st, "shared", ["boon", "bane", "fav", "doom"]), lines: rollLines });
  else out.push({ id: "roll", title: "The roll", openText: `${dice} ${sgn(Number(inp.roll?.mod) || 0)} ${inp.roll?.name ?? ""}${multi ? ", on every target" : single && !["none", "self"].includes(single.uuid) ? `, against ${single.name}` : ""}`,
    foldText: `${multi && bbShort(k) ? "on every target: " : ""}${bbShort(k)}`, foldHtml: `${multi && bbShort(k) ? "on every target: " : ""}${bbHtml(k)}`, add: addRow(st, "shared", multi ? ["boon", "bane", "plus", "minus"] : ["boon", "bane", "fav", "doom", "plus", "minus"]), lines: rollLines });
  const named = live.filter(c => !["none", "self"].includes(c.uuid));
  if (multi && named.length && !save) {
    const subs = named.map(c => { const mine = chipsOf(inp, st, c.uuid), lc = lessOf([...shared, ...mine], st);
      return { uuid: c.uuid, name: c.name, img: c.img ?? "", def: save ? `${inp.save.label} ${inp.save.dc}` : inp.hideDef ? c.def : `${c.def} ${c.dc}`, add: addRow(st, c.uuid, ["boon", "bane", "fav", "doom"]), lines: mine.filter(rollOk).map(x => lineOf(x, st, lc, save)), fold: bbShort(creatureCalc(inp, st, c.uuid)) ? `${c.name}: ${bbShort(creatureCalc(inp, st, c.uuid))}` : "", foldHtml: bbHtml(creatureCalc(inp, st, c.uuid)) }; });
    out.push({ id: "each", title: save ? "Their Saves" : "Each target", openText: "", foldText: subs.map(s => s.fold).filter(Boolean).join(" · "),
      foldHtml: subs.filter(s => s.fold).map(s => `${esc(s.name)}: ${s.foldHtml}`).join(" · "), lines: [], subs });
  } else if (save && named.length) {
    // v0.0.650 (step 6): each target's Save before it rolls: its Attribute, what your side gives it, its own Effects, Vulnerable and Cover
    const subs = named.map(c => { const t = theirSave(inp, st, c.uuid);
      return { uuid: c.uuid, name: c.name, img: c.img ?? "", def: `${t.attr} ${t.mod < 0 ? "−" : "+"}${Math.abs(t.mod)} vs DC ${inp.save.dc}`, lines: t.lines, fold: `${c.name}: ${t.sum}` }; });
    out.push({ id: "each", title: "Their Saves", openText: "", foldText: subs.map(x => x.fold).join(" · "), lines: [], subs });
  }
  const dmg = all.filter(inDamage).map(c => lineOf(c, st, less, save)), emp = !!st.manual?.shared?.emp;
  // v0.0.648 (step 4): a dice rule that really changes the dice here (actions.mjs partsFor compares them): a fixed line, and a tag on its Tiers
  const by = v?.diceBy;
  if (by) dmg.unshift({ id: "dice:by", state: "fixed", amount: "d8 dice", cls: "dmg", name: by.name, where: `on ${by.target}`, lasts: "",
    text: `d6s are d8s (${tierWords(by.tiers)}).` });
  const dmgOn = dmg.filter(l => l.state === "on" || l.state === "fixed").map(l => (l.id === "dice:by" ? `${l.amount} (${l.name})` : `${l.amount ? `${l.amount} ` : ""}${l.name}`));
  out.push({ id: "dmg", title: "The damage", openText: "", foldText: [...dmgOn, ...(emp ? ["Empowered, by hand"] : [])].join(", "), add: addRow(st, "shared", ["emp"]), lines: dmg, empty: "Nothing changes the damage." });
  // v0.0.648 (step 4): the Defense's parts (defense.mjs computeDC), fixed lines; the Effects that change it apart, so the fold says which
  if (!save && named.length) {
    const partLines = c => [...(c.dcParts ?? []).map((t, i) => ({ id: `dc:${c.uuid}:${i}`, state: "fixed", amount: String(t).match(/^[+−-]?\s*\d+/)?.[0].replace(/\s+/g, "") ?? "", cls: "", name: String(t).replace(/^[+−-]?\s*\d+\s*/, "").replace(/^\((.*)\)$/, "$1") || "Base", where: "", lasts: "", text: "" })),
      ...(c.dcFx ?? []).map((f, i) => ({ id: `dcfx:${c.uuid}:${i}`, state: "fixed", amount: `${f.v < 0 ? "−" : "+"}${Math.abs(f.v)}`, cls: f.v < 0 ? "down" : "up", name: f.name, where: `on ${c.name}`, lasts: "", text: "" }))];
    const fxNames = c => (c.dcFx ?? []).map(f => `${f.v < 0 ? "−" : "+"}${Math.abs(f.v)} ${f.name}`).join(", ");
    const one = named.length === 1 ? named[0] : null, hide = !!inp.hideDef;
    out.push({ id: "def", title: one ? `${one.name}'s ${DEF_NAME[one.def] ?? one.def}` : "The targets' Defenses", openText: "",
      foldText: hide ? "hidden by the GM" : one ? fxNames(one) : named.map(c => fxNames(c) ? `${c.name}: ${fxNames(c)}` : "").filter(Boolean).join(" · "),
      right: hide ? "?" : one ? String(one.dc) : named.map(c => `${c.name} ${c.dc}`).join(" · "),
      lines: hide || !one ? [] : partLines(one), subs: hide || one ? [] : named.map(c => ({ uuid: c.uuid, name: c.name, img: c.img ?? "", def: `${c.def} ${c.dc}`, lines: partLines(c) })),
      empty: hide ? "Hidden by the GM." : `No Effect changes ${one ? "it" : "them"}.` });
  }
  for (const g of out) { g.open = opened(g.id); for (const l of [...g.lines, ...(g.subs ?? []).flatMap(x => x.lines)]) l.more = !!st.more?.[l.id]; }
  return out;
}
export const addRowHtml = a => (a ? `<div class="rd-addrow" role="group" aria-label="Add by hand">${a.buttons.map(b => {
  const at = `data-scope="${esc(a.scope)}" data-k="${b.k}"`;
  if ("n" in b) return `<span class="rd-step"><button type="button" class="rd-qb" data-act="quick" ${at} aria-label="Add 1 ${b.label} by hand (${b.n} added)">${pip({ kind: b.k })}${b.label}<span class="rd-n${b.n ? "" : " z"}">${b.n}</span></button><button type="button" class="rd-qb rd-mn" data-act="unq" ${at} aria-label="Take 1 ${b.label} away"${b.n ? "" : " disabled"}>−</button></span>`;
  if ("net" in b) return `<button type="button" class="rd-qb rd-qb-num" data-act="quick" ${at}>${b.label}</button>${b.k === "minus" ? `<span class="rd-n flat${b.net ? "" : " z"}" aria-label="Added by hand">${b.net < 0 ? "−" : "+"}${Math.abs(b.net)}</span>` : ""}`;
  return `<button type="button" class="rd-qb" data-act="qtog" ${at} aria-pressed="${b.pressed}">${pip({ kind: b.k })}${b.label}</button>`;
}).join("")}</div>` : "");
/** v0.0.654 (Lucas on v0.0.653: "allow clicking in the whole area"): what a click in a ledger line does. In a line that can be switched, its
 *  "more" / "less" word opens or folds its text and anywhere else switches it (its button); in another line, the text opens or folds as before. */
export function lineTarget(target) {
  const line = target?.closest?.(".rd-line"); if (!line || target.closest(".twod12-inline")) return null;   // v0.0.945: a button in the text is its own
  const live = line.classList.contains("live"), l2 = target.closest(".rd-l2.cut, .rd-l2.open");
  if (l2 && (!live || target.closest(".rd-more"))) return { more: l2.dataset.more };
  if (live && !target.closest("button")) return { btn: line.querySelector("button.rd-ltog") };
  return null;
}

export const lineHtml = l => {
  const live = ["on", "off", "choice", "less"].includes(l.state) || (l.state === "na" && l.force), tag = live ? "button" : "div", word = l.state === "choice" && l.act !== "overcast" && l.id !== "syn:nl" ? " · your choice" : "";   // v0.0.915 (Lucas): none on Nonlethal   // v0.0.654 (Lucas: "remove the 'off'"): the strike says it
  const where = [l.where, l.lasts].filter(Boolean).join(" · ");
  const actAttr = l.act === "overcast" ? `data-act="overcast" data-kind="${esc(l.ovKind)}" data-id="${esc(l.ovId)}"` : `data-act="chip" data-id="${esc(l.id)}"`;
  return `<div class="rd-line ${l.state}${live ? " live" : ""}"><${tag}${live ? ` type="button" ${actAttr} aria-pressed="${l.state === "on" || l.state === "less"}"` : ""} class="rd-ltog${l.force ? " force" : ""}"><span class="rd-box" aria-hidden="true"></span><span class="rd-amt ${l.cls}">${esc(l.amount)}</span><span class="rd-l1"><span class="rd-lname">${esc(l.name)}</span>${where || word ? ` <span class="rd-lsrc">${esc(where)}${word}</span>` : ""}</span></${tag}>${l.text ? `<span class="rd-l2${l.more ? " open" : ""}" data-more="${esc(l.id)}"><span class="rd-l2in">${l.html || esc(l.text)}</span><span class="rd-more" aria-hidden="true">${l.more ? "less" : "more"}</span></span>` : ""}</div>`;
};
export function ledgerHtml(inp, st) {
  return ledger(inp, st).map(g => {
    const head = `<button type="button" class="rd-gh" data-act="grp" data-key="g:${g.id}" aria-expanded="${g.open}">${rdChevSvg}<b>${esc(g.title)}</b><span class="rd-gd">${g.open ? esc(g.openText) : g.foldHtml ? `· ${g.foldHtml}` : g.foldText ? `· ${esc(g.foldText)}` : ""}</span>${g.right ? `<span class="rd-gr">${esc(g.right)}</span>` : ""}</button>`;
    if (!g.open) return `<div class="rd-grp">${head}</div>`;
    // v0.0.652 (Lucas, checklist v0.0.651, rd-multi: "allow collapsing targeted creatures too (expanded by default)"): a target's heading folds its block
    // (st.fold["t:<group>:<uuid>"], true = folded; for this dialog only); folded, it reads its sum
    const subs = (g.subs ?? []).map(s => { const k = `t:${g.id}:${s.uuid}`, shut = !!st.fold?.[k];
      const h = `<button type="button" class="rd-gsubh" data-act="grp" data-key="${esc(k)}" aria-expanded="${!shut}">${rdChevSvg}${cImg(s)}<b>${esc(s.name)}</b>${shut && s.fold ? `<span class="rd-gd">· ${s.foldHtml ?? esc(String(s.fold).replace(/^[^:]*: /, ""))}</span>` : ""}<span class="rd-gsd">${esc(s.def)}</span></button>`;
      return `<div class="rd-gsub${shut ? "" : " open"}">${h}${shut ? "" : `${addRowHtml(s.add)}${s.lines.map(lineHtml).join("")}`}</div>`; }).join("");
    const body = `${addRowHtml(g.add)}${g.lines.map(lineHtml).join("")}${subs}${!g.lines.length && !subs && g.empty ? `<div class="rd-lnone">${esc(g.empty)}</div>` : ""}`;
    return `<div class="rd-grp open">${head}${body}</div>`;
  }).join("");
}

/** The whole dialog's inner HTML: header (fixed), body (scrolls), Designer footer, bottom bar (fixed). */
export function dialogHtml(inp, st) {
  const v = versionOf(inp, st), dl = diceLine(inp, st), why = blockedReason(inp, st), noRoll = !!v?.noTiers;
  const ov = spellOvercast(inp, st), hasOvercast = !!(ov && ov.rows?.length);
  const totalSurge = ov ? ov.totalSurge : Math.trunc(Number(inp.spell?.baseSurge)) || 0;
  const vers = (inp.versions ?? []).length > 1 ? `<div class="rd-vers" role="group" aria-label="Version">${inp.versions.map(x => `<button type="button" data-act="ver" data-ap="${x.ap}" aria-pressed="${Number(x.ap) === Number(v?.ap)}"${x.disabled ? ` data-tooltip="${esc(x.why ?? "")}" class="cant"` : ""}>${esc(x.cost)}</button>`).join("")}</div>` : "";
  const live = liveCreatures(inp, st), named = live.filter(c => !["self", "none"].includes(c.uuid));
  const allShared = chipsOf(alikeInp(inp), st, "shared");
  const spenders = allShared.filter(c => c.id === "syn:smite" || c.id === "syn:steadyde");
  const spenderHtml = spenders.map(c => {
    const on = chipOn(c, st);
    return `<button type="button" class="rd-spend${on ? " on" : ""}" data-act="chip" data-id="${esc(c.id)}" aria-pressed="${on}">${pip(c)}<span>${esc(c.label)}</span></button>`;
  }).join("");
  const panel = noRoll ? `${hasOvercast ? `<section class="rd-roll rd-ledger">${ledgerHtml(inp, st)}</section>` : ""}${named.length ? `<div class="rd-tline">→ ${esc(named.map(c => c.name).join(", "))}</div>` : ""}`
    : `<section class="rd-roll rd-ledger">${ledgerHtml(inp, st)}<div class="rd-creatures">${creaturesHtml(inp, st, v)}</div></section>${resultHtml(inp, st, v)}`;
  const designer = inp.designer && v && !v.noTiers && !inp.save ? `<div class="rd-designer"><div>${inp.showOdds && !inp.hideDef ? "" : liveCreatures(inp, st).map(c => `<div>${cImg(c)}<b>${esc(c.name)}</b>: ${oddsLine(oddsOf(creatureCalc(inp, st, c.uuid), !!v.crit))}</div>`).join("")}</div><div class="rd-force" role="group" aria-label="Force a Tier">Force a Tier: ${[1, 2, 3].map(n => `<button type="button" data-act="force" data-t="${n}" aria-pressed="${Number(st.forceTier) === n}">T${n}</button>`).join("")}</div></div>` : "";
  const modes = (inp.rollModes ?? []).length ? `<select class="rd-mode" data-field="rollMode" aria-label="Roll mode">${inp.rollModes.map(([k, l]) => `<option value="${esc(k)}"${k === st.rollMode ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>` : "";
  const surgeSuffix = totalSurge > 0 ? ` \u00b7 ${totalSurge} Surge` : "";
  // v0.0.939 (book, Chapter 19): an Action that may roll against another Defense: its own Roll and one for each, for each weapon that fits
  const ag = noRoll || inp.save ? null : inp.against;
  const agBtns = ag ? (inp.dual?.weapons ?? [null]).flatMap(w => [{ key: "own", label: "" }, ...ag.list].map(x => `<button type="button" class="rd-go rd-gow${w?.out ? " out" : ""}" data-act="roll" data-against="${esc(x.key)}"${w ? ` data-weapon="${esc(w.id)}"` : ""}${why ? " disabled" : ""}>Roll${w ? ` \u00b7 ${esc(w.name)}${w.thrown ? " (thrown)" : ""}` : ""}${x.label ? ` \u00b7 vs. ${esc(x.label)}` : ""}</button>`)).join("") : "";
  const goBtns = ag ? agBtns : inp.dual && !noRoll && !inp.save ? inp.dual.weapons.map(w => `<button type="button" class="rd-go rd-gow${w.out ? " out" : ""}" data-act="roll" data-weapon="${esc(w.id)}"${why ? " disabled" : ""}>Roll \u00b7 ${esc(w.name)}${w.thrown ? " (thrown)" : ""}</button>`).join("")
    : inp.attrs?.list?.length > 1 && !noRoll ? inp.attrs.list.map(x => `<button type="button" class="rd-go rd-gow" data-act="roll" data-attr="${esc(x.key)}"${why ? " disabled" : ""}>${inp.save ? `Use \u00b7 ${esc(x.label)}` : `Roll \u00b7 ${esc(x.label)} ${x.mod >= 0 ? "+" : "\u2212"}${Math.abs(x.mod)}`}${surgeSuffix}</button>`).join("")
    : `<button type="button" class="rd-go" data-act="roll"${why ? " disabled" : ""}>${noRoll || inp.save ? "Use" : "Roll"}${(inp.versions ?? []).length > 1 && v?.cost ? ` \u00b7 ${esc(v.cost)}` : ""}${surgeSuffix}</button>`;   // v0.0.613 (I9): the button says the Version's cost
  // v0.0.646 (option D, step 2): the bar says what is rolled against whom; the total is written once, in the result box; the Target button is here
  const others = live.filter(c => c.uuid !== "none" && c.uuid !== "self");
  const liveText = noRoll ? "" : inp.save ? `${esc(inp.save.label)} · DC ${inp.save.dc}${saveTranslation(dl) ? ` <b class="rd-svtr">${esc(saveTranslation(dl))}</b>` : ""}`
    : inp.multi && others.length > 1 ? `${anyThree(inp, st) ? "3d12" : "2d12"}, one roll for ${others.length} targets`
    : "";   // v0.0.727 (Lucas, dual-weapon-dialog: "one roll against X ... doesnt really serve a purpose so it can be removed")
  const say = !liveText && !noRoll && !inp.save && (inp.uses?.list?.length ?? 0) > 1 ? useNow(inp)?.say ?? "" : "";   // v0.0.986: the chosen use, plain text beside the one Roll
  const liveFormula = say ? `<span class="rd-foot-live rd-wsay" role="status">${esc(say)}</span>` : liveText ? `<span class="rd-foot-live" role="status">${liveText}</span>` : "";
  const bar = `<footer class="rd-bar">${modes}${noRoll ? "" : targetBtn(inp)}${liveFormula}<span class="rd-bar-act${ag || (inp.attrs?.list?.length > 2 && !noRoll) ? " rd-many" : ""}">${spenderHtml}${goBtns}</span></footer>${why ? `<div class="rd-why" role="status">${esc(why)}</div>` : ""}${inp.hideDef ? '<div class="rd-pview">Enemy Defenses hidden by the GM</div>' : ""}`;
  const spellWarn = inp.spell && !inp.spell.innate ? (() => {
    const elig = inp.spell.elig ?? spellEligibility(inp.spell.actorRanks, inp.spell.parsed, { innate: inp.spell.innate });
    return !elig.ok && elig.missing?.length ? [`Missing Affinity: ${elig.missing.join(", ")}`] : [];
  })() : [];
  // v0.1.25 (Lucas): with one Version nothing is struck, so the window says that its AP are missing
  const noAp = (inp.versions ?? []).length === 1 && v?.disabled ? [v.why || "Not enough AP"] : [];
  const ws = [...noAp, ...(inp.freqWhy && !v?.noFrequency ? [inp.freqWhy] : []), ...spellWarn, ...(inp.blocked ?? []), ...liveCreatures(inp, st).filter(c => c.blocked).map(c => `${c.name}: ${c.blocked}`)];
  const warnHtml = ws.length ? `<div class="rd-warns" role="status">${ws.map(w => `<div class="rd-warn"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>${esc(w)}</div>`).join("")}</div>` : "";
  const setupNote = inp.setupPending && !noRoll ? '<div class="rd-setup-note" role="note"><i class="fa-solid fa-shoe-prints" aria-hidden="true"></i><span>Setup movement after the roll.</span></div>' : "";
  const subCur = subChosen(inp, st);
  const wsub = (inp.weaponSubs ?? []).length > 1 ? `<div class="rd-vers" role="group" aria-label="Damage subtype">${inp.weaponSubs.map(x => `<button type="button" data-act="wsub" data-sub="${esc(x.key)}" aria-pressed="${x.key === subCur}">${esc(x.label)}</button>`).join("")}</div>` : "";
  return `<div class="rd-body rd-cardbody">${cardHtml(inp, st, v, { versHtml: `${vers}${wsub}` })}${panel}</div>${designer}${setupNote}${warnHtml}${bar}`;
}
