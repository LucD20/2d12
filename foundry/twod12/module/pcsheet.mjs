// PACK SHEET (v0.0.289, Lucas's approved design: archive/mockups/sheet-prototype.html): the data of the character sheet's new layout.
// pcModel(sheet, ctx) reads the actor and the context the sheet already built (_sheetModel: granted tickets, conditions, effects, gear) and returns
// the template's `pc` object. The pure rules (sections, Defenses, Save DCs, Down state...) are in sheetmodel.mjs (tests t212).
import { healthHtml, healthOfSys } from "./healthshape.mjs";
import { EXHAUSTED_GRIT } from "./healthboxes.mjs";
import { escUsed } from "./escalation.mjs";
import { spendCant, spendLine, timeWord } from "./price.mjs";
import { assessLines } from "./assess.mjs";
import { skillsModel, skillsHtml, skillEditLock, pointsSpent, skillPoints } from "./skillstab.mjs";
const isFists = w => w?.getFlag?.("twod12", "basic") === "fists" || (w?.system?.traits?.has?.("barehanded") && String(w?.name ?? "").trim().toLowerCase() === "fists");
import { nbModel, nbFormHtml, nbAssessHtml, nbPreviewHtml } from "./npcbuildertab.mjs";   // v0.0.665: the NPC Builder remade   // v0.0.662 (the sheets pass, item 3): the Skills tab   // v0.0.655: the stat block's Assess and Common knowledge lines
import { inventoryHtml, lootHtml } from "./inventory.mjs";   // v0.0.455 (group 4)
import { buildOutline, buildTabHtml, byOrder } from "./outline.mjs";   // the Build tab's outline (the mockup foundry/mockups/build-choices)
import { statSym, tabSym } from "./statsyms.mjs";   // v0.0.454 (playtest 6, D3): the NPC sheet's stat symbols
import { TWOD12, SIZE_NAMES, effectiveFrequency, distanceText, distanceNote, areaText, vsText, isTalentAction, autoChip, stageOf, tagChoices } from "./config.mjs";
import { combatantOf, getAP, getRAP, rapMaxOf, slowedOf, apSlowedTaken, quickenedOf, baseAP } from "./combat.mjs";
import { defenseBonus } from "./defense.mjs";
import { atWillUses, strikesUsed, listHidden } from "./usage.mjs";
import { isEscPassive, passiveThreshold } from "./escblock.mjs";
import { escHooksOf } from "./states.mjs";
import { handSlots, oneHandedTwoHander, weaponWhere, weaponMove } from "./loadout.mjs";
import { magicKind, masteryRows, masteryValue, groupOf, weaponGroupOf, TECHNIQUE_AT } from "./mastery.mjs";
import { hoverOf, fxTipHtml, tipAttrs, esc, wash, vsKind, condPic } from "./util.mjs";
import { durationText } from "./sheet-common.mjs";
import { actOf } from "./effects.mjs";
import { weaponModel, propWord, propRef } from "./weaponprops.mjs";   // v0.0.991: the hand menu names the properties
import { firstTimeThisEncounter } from "./down.mjs";
import { hoursText } from "./sleep.mjs";
import {
  SHEET_FREQ, SECTION_ORDER, actionSection, actionGroup, groupRows, vsDefenses, saveDCs, strikesLine, costPill, costPillOf, vsShort, distanceShort, basicUnavailable, nextBanes,
  healthTags, toDown, downState, dominantPool, barRemainingSegments, apPips, escRungs, hooksLeft, slotless, nextLevels, plainEnrichers,
  rowLines, senseChips, strikePips, actionBar, escMarks, combatLists, basicAttackLine, dmgModLines
} from "./sheetmodel.mjs";
import { parseDmgMods, SUBS } from "./chatcards.mjs";
import { creatureDamageLines } from "./ccdamage.mjs";
import { damageBlockModel, damageBlockHtml } from "./dmglines.mjs";
import { damageLineName } from "./sheetmodel.mjs";
import { effectPolarity, effectWhat, hasCore, shadowed, rulesOfType } from "./rulequery.mjs";
/** The Senses the sheet writes: its own, with no Hearing while a rule says it can't hear (v0.1.7, Deafened). */
const sensesNow = a => ({ ...(a?.system?.senses ?? {}), ...(rulesOfType(a, "senses").some(x => x.rule.hearing === "cantHear") ? { hearing: 0 } : {}) });
import { allyToHelp, HELPS } from "./helpally.mjs";   // v0.0.999: Break Free on an ally; v0.1.0: Stand too
import { PATH_KEYS, SCHOOL_KEYS, actorMagicRanks, spellFloor, formatSpellRanks, circleTip, parseSpellRanksFull, spellEligibility, classMagicPlan, isSpellAction } from "./magic.mjs";

const designerOn = () => { try { return game.settings.get("twod12", "designerMode") === true; } catch (e) { return false; } };
/** Pure (v0.0.597): a Minion's ticks as boxes, the ones left first: [{ on }], one a tick (at least 1, at most 12). */
export const tickCells = (left, max) => { const m = Math.min(12, Math.max(1, Math.trunc(Number(max)) || 1)), l = Math.max(0, Math.min(m, Math.trunc(Number(left)) || 0)); return Array.from({ length: m }, (_, i) => ({ on: i < l })); };
const FREQ_WORD = { atwill: "At-will", turn: "Turn", round: "Round", encounter: "Encounter", daily: "Daily" };   // v0.0.418 (E2)
const F = "twod12";
const sg = v => (v >= 0 ? `+${v}` : `−${Math.abs(v)}`);
const clean = n => String(n ?? "").replace(/\s*\(.*\)\s*$/, "");
const HARM_OK = new Set(["quickened", "hidden", "invisible"]);
const TE = () => foundry.applications.ux.TextEditor.implementation;
const enrich = async (html, doc) => { try { return await TE().enrichHTML(String(html ?? ""), { relativeTo: doc }); } catch (e) { return esc(plainEnrichers(html)); } };

/** The conditions compendium's descriptions by name (a status toggled from the token HUD has none of its own): read once, then cached. */
let condTexts = null;
async function conditionTexts() {
  if (condTexts) return condTexts;
  condTexts = {};
  try {
    const pack = game.packs?.get?.("twod12.conditions");
    const idx = pack ? await pack.getIndex({ fields: ["system.description"] }) : [];
    for (const e of idx) condTexts[String(e.name).toLowerCase()] = e.system?.description ?? "";
  } catch (e) { console.warn("twod12 | the conditions' texts", e); }
  return condTexts;
}


/** The Escalation rung of a Passive: the class section it was picked in ("Escalation 2 Passive"), else its settings / text (escblock.mjs). */
export const passiveRung = (it, cls) => passiveThreshold(it, cls);

/** The model of the hands' tiles and what clicking one can do (Regrip, Release, Interact; the costs on each line). */
export function handTiles(weapons, inCombat) {
  const slots = handSlots(weapons), byId = id => weapons.find(w => w.id === id);
  return slots.map(sl => {
    const w = sl.id ? byId(sl.id) : null, warn = w ? oneHandedTwoHander(w) : false;
    const grip = sl.both ? "2H" : sl.hand === "main" ? "Main" : "Off";
    const name = w ? w.name : "Free (Fists)";
    return { hand: sl.hand, id: sl.id ?? "", group: w ? weaponGroupOf(w) : "", name, grip, wide: !!sl.both, free: !!sl.free, warn,
      tip: `${sl.both ? "Both hands" : sl.hand === "main" ? "Main hand" : "Off hand"}: ${name}${warn ? " (a Two-handed weapon in one hand: 3 Banes)" : ""}. Click: Regrip, Release, Draw or Stow${inCombat ? "" : " (free out of combat)"}.` };
  });
}
/** The menu of a hand tile: [{ key, label, cost }]. Out of combat every cost reads "free". */
export function handMenu(weapons, hand, inCombat) {
  const slots = handSlots(weapons), tile = slots.find(s => s.hand === hand), w = tile?.id ? weapons.find(x => x.id === tile.id) : null;
  const cost = n => (inCombat ? `${n} AP` : "free"), out = [];
  if (w) {
    const other = slots.find(s => s !== tile);
    if (tile.both) out.push({ key: `one:${w.id}`, label: `Hold ${w.name} with one hand (Release)`, cost: cost(0) });
    else if (other?.free) {
      out.push({ key: `two:${w.id}`, label: `Hold ${w.name} with both hands (Regrip)`, cost: cost(1) });
      out.push({ key: `move:${w.id}`, label: `Move ${w.name} to the ${other.hand} hand (Regrip)`, cost: cost(1) });
    } else if (other && !other.free) out.push({ key: "swap", label: "Swap hands (Regrip)", cost: cost(1) });
    out.push({ key: `stow:${w.id}`, label: `Stow ${w.name} (Interact)`, cost: cost(1) });
    out.push({ key: `drop:${w.id}`, label: `Drop ${w.name} (Release)`, cost: cost(0) });
  } else {
    for (const x of weapons.filter(v => !v.system?.traits?.has?.("barehanded") && !v.system?.wielded)) {
      const where = weaponWhere(x);
      if (where === "none") continue;
      out.push({ key: `draw:${x.id}:${hand}`, label: `${where === "dropped" ? "Pick up" : "Draw"} ${x.name} (Interact)`, cost: cost(1) });
    }
    if (!out.length) out.push({ key: "", label: "Nothing to draw: no weapon carried", cost: "" });
  }
  return out;
}

/**
 * v0.0.444 (group 2; Lucas, 2026-11-19: the HUD's hand tile opens a menu "above it, like a reversed dropdown"; the mockup foundry/mockups/group2;
 * his rules: holding a one-handed weapon with both hands does nothing (so the grip row is a Two-handed weapon's), changing to a Two-handed weapon
 * with the other hand full is "drop, then draw", stowing and swapping need no free hand). Pure: the menu of a hand tile.
 * weapons: the creature's; hand: "main" | "off" | "both"; o: { inCombat, ap }. Returns { title, sub, warn, groups: [[{ key, label, act, cost, off, why }]] }.
 */
export function handMenuModel(weapons, hand, { inCombat = false, ap = 99 } = {}) {
  const slots = handSlots(weapons), tile = slots.find(s => s.hand === hand) ?? slots.find(s => s.both), byId = id => weapons.find(x => x.id === id);
  const w = tile?.id ? byId(tile.id) : null, other = slots.find(s => s !== tile), ow = other && !other.free ? byId(other.id) : null;
  const has = (x, p) => !!x?.system?.traits?.has?.(p), two = x => has(x, "twohanded");
  const price = n => (inCombat ? `${n} AP` : "free"), lack = n => (inCombat && ap < n ? (ap > 0 ? `Needs ${n} AP (${ap} left)` : "No AP left") : "");
  const row = (key, label, act, n) => { const why = lack(n); return { key, label, act, cost: price(n), off: !!why, why }; };
  const handWord = h => (h === "main" ? "main hand" : h === "off" ? "off hand" : "both hands"), Hand = h => { const t = handWord(h); return t[0].toUpperCase() + t.slice(1); };   // v0.0.991 (Lucas: "write 'Both hands'")
  const carried = weapons.filter(x => !has(x, "barehanded") && !x.system?.wielded && weaponWhere(x) !== "none");
  const groups = [];
  if (w) {
    const grip = [];
    if (tile.both) grip.push(row(`one:${w.id}`, "Hold with one hand", "Release", 0));
    else {
      if (two(w)) {
        if (other?.free) grip.push(row(`two:${w.id}`, "Hold with both hands", "Regrip", 1));
        else if (ow) { grip.push({ key: "", label: "Hold with both hands", act: "Regrip", cost: price(1), off: true, why: `Your ${handWord(other.hand)} holds the ${ow.name}` }); grip.push(row(`rel2:${ow.id}:${w.id}`, `Drop the ${ow.name}, then hold with both hands`, "Release, Regrip", 1)); }
      }
      if (other?.free) grip.push(row(`move:${w.id}`, `Move to your ${handWord(other.hand)}`, "Regrip", 1));
      else if (ow) grip.push(row("swap", `Swap hands with the ${ow.name}`, "Regrip", 1));
    }
    groups.push(grip);
    groups.push(carried.map(y => (two(y) && ow && !tile.both ? row(`dropdraw:${ow.id}:${y.id}:${w.id}`, `Drop the ${ow.name}, then change to the ${y.name}`, "Release, Interact", 1) : row(`chg:${w.id}:${y.id}:${hand}`, `Change to the ${y.name}`, "Interact", 1))));
    groups.push([row(`stow:${w.id}`, "Stow", "Interact", 1), row(`drop:${w.id}`, "Drop", "Release", 0)]);
    return { title: w.name, sub: Hand(tile.both ? "both" : hand), props: weaponModel(w)?.props.map(p => ({ word: propWord(p, w.system), ref: propRef(p) })) ?? [], warn: two(w) && !tile.both ? "Two-handed, held in one hand: 3 Banes on its Strikes." : "", groups: groups.filter(g => g.length) };
  }
  // a free hand: what it can draw; and a Two-handed weapon in the other hand can be held with both
  groups.push(carried.map(y => (two(y) && ow ? row(`dropdraw:${ow.id}:${y.id}:`, `Drop the ${ow.name}, then draw the ${y.name}`, "Release, Interact", 1) : row(`draw:${y.id}:${hand}`, `${weaponWhere(y) === "dropped" ? "Pick up" : "Draw"} the ${y.name}`, "Interact", 1))));
  if (ow && two(ow)) groups.push([row(`two:${ow.id}`, `Hold the ${ow.name} with both hands`, "Regrip", 1)]);
  if (!groups.some(g => g.length)) groups.push([{ key: "", label: "Nothing to draw: no weapon carried", act: "", cost: "", off: true, why: "" }]);
  return { title: "Free hand", sub: Hand(hand), warn: "", groups: groups.filter(g => g.length) };
}

export async function pcModel(sheet, ctx) {
  const a = sheet.actor, s = a.system, d = s.damage ?? {}, npc = a.type === "npc";   // v0.0.291 (PACK NPC-SHEET): the NPC sheet uses this model too
  const role = npc ? (TWOD12.npcRoles[s.role] ?? TWOD12.npcRoles.standard) : null, elite = npc && !!s.useEscalation;   // the Bestiary's rebuild: the Elite ladder only when the GM turns Escalation on
  const basicAtk = npc ? (a.itemTypes.action.find(i => i.system?.basicAttack) ?? null) : null;
  const combat = game.combat, cbt = combatantOf(a, combat), inCombat = !!cbt;
  const statuses = a.statuses ?? new Set(), unconscious = statuses.has("unconscious");
  const cls = a.itemTypes.class[0] ?? null, sp = a.itemTypes.folk[0] ?? null;
  const weapons = sheet._weaponsInOrder();
  const favs = a.getFlag(F, "favorites") ?? [], order = a.getFlag(F, "order") ?? [];
  const idx = id => { const k = order.indexOf(id); return k < 0 ? 9999 : k; };
  const none = new Set();

  // ---- header
  const head = {
    npc, role: role?.label ?? "", roleKey: s.role ?? "", cv: npc ? (s.cv ?? role.cv[0]) : "", isGM: !!game.user?.isGM,
    folk: sp ? { id: sp.id, name: sp.name } : null, cls: cls ? { id: cls.id, name: cls.name } : null, size: SIZE_NAMES[s.size ?? 3] ?? "",
    senseWords: senseChips(sensesNow(a)).map(x => x.label).join(", "),   // v0.0.441: the Senses as words in the plate's line
    round: combat?.started ? `Round ${combat.round}` : "Not started",
    combat: !combat ? { mode: "none" } : (!cbt || cbt.initiative === null || cbt.initiative === undefined) ? { mode: "roll" } : { mode: "status", text: combat.started ? `In combat · Round ${combat.round}` : "In combat · not started" }
  };

  // ---- combat strip
  const ap = cbt ? getAP(cbt) : 0, rap = cbt ? getRAP(cbt) : 0, slowed = slowedOf(a);
  // v0.0.762: the struck pips are what Slowed took at the last regain (a card's Slowed is gone by then), not the live Slowed
  const took = cbt ? apSlowedTaken(cbt) : 0;
  const pips = apPips(ap, Math.max(0, baseAP(a) - took), took).map((p, k) => ({ ...p, n: k + 1 }));
  const escNow = Number(s.escalation) || 0;
  const passives = a.itemTypes.feature.filter(f => isEscPassive(f, cls));
  const rungNames = {};   // v0.0.407: by the Passive's own Escalation (2 / 4 / 6 on the book's ladder; 1 / 2 / 3 on a card from before)
  for (const p of passives) { const r = Number(passiveRung(p, cls)) || 0; if (r > 0) (rungNames[r] ??= []).push(p.name); }
  const apexAt = Math.max(0, ...a.itemTypes.action.map(i => Number(i.system?.escalation) || 0)), apex = apexAt > 0;
  const used = { crit: !!escUsed(a, "crit", combat), hook: !!escUsed(a, "hook", combat) };   // v0.1.8: once.mjs
  const hookNames = [...new Set(escHooksOf(a).map(h => h.source))];
  const strip = {
    inCombat,
    // v0.0.535 (the action economy, Lucas 2026-11-27): no Reaction Point: the AP are regained at the end of the turn and pay for the Reactions until the next turn
    ap: { pips, rap: !!rap, rapShow: cbt ? rapMaxOf(cbt) > 0 : false, text: `${ap} AP${rap ? " · Divine Reaction ready" : ""}`, slowedTip: `Slowed ${took}: ${took} fewer AP regained at the end of the turn`,
      tip: `${ap} AP: the ones regained at the end of the last turn (${baseAP(a)}${took ? ` − Slowed ${took}` : ""}${quickenedOf(a) ? `, + Quickened ${quickenedOf(a)} when the turn starts` : ""}), less what Reactions spent since. Click a pip to correct the AP (the chat says so).` },
    guard: { total: Number(s.guard) || 0,
      tip: `Guard ${Number(s.guard) || 0}. It takes damage before your Health, can't be healed and ends with the encounter. Click +1, right-click −1, Ctrl: 5.` },
    esc: { n: escNow, pips: Array.from({ length: Math.max(1, Number(TWOD12.escalation?.max) || 6) }, (_, k) => k < escNow), rungs: escRungs(escNow, rungNames, apex, apexAt), hooks: hooksLeft(hookNames, { crit: used.crit, hook: used.hook }).join(" · "),
      // v0.0.442 (Lucas on the fixes mockup, round 4): the hooks as a list (their own cell), the Escalation pips with the rungs ringed (the marks cell)
      hookList: hooksLeft(hookNames, { crit: used.crit, hook: used.hook }),
      marks: escMarks(escNow, Math.max(1, Number(TWOD12.escalation?.max) || 6), npc ? [] : escRungs(escNow, rungNames, apex, apexAt).map(r => Number(r.n))),
      momentum: Number(combat?.getFlag?.(F, "momentumStart")) || 0 },   // v0.0.407: the Momentum the encounter started with (0 to 4)
    strikes: strikesLine(strikesUsed(a)),
    // v0.0.291: the Senses cell (both sheets), the NPC's Strikes diamonds and next Bane, the Elite's ladder
    senses: senseChips(sensesNow(a)), strikePips: strikePips(strikesUsed(a)), strikesLeft: Math.max(0, 3 - strikesUsed(a)),
    nextBane: basicAtk && combat?.started ? nextBanes(atWillUses(a, basicAtk)).replace(/^next: /, "Basic attack: next ") : "",
    elite,   // the cleanup audit (2026-11-26): an NPC with Escalation on shows its level; the default ladder's rungs (eliteRungs) are gone
    // v0.0.443 (group 1): the combat line's two lists (hooks, the ladder with its shields); none for a Standard NPC
    lists: combatLists({ npc, elite, hookNames, used: { crit: used.crit, hook: used.hook },
      rungs: npc ? [] : escRungs(escNow, rungNames, apex, apexAt), bloodied: s.bloodied, strained: s.strained,
      info: (() => {   // v0.0.447: the cards a hook or a rung click shows
        const rungs = {};
        for (const p of passives) { const r = Number(passiveRung(p, cls)) || 0; if (r > 0) (rungs[r] ??= []).push(p.id); }
        for (const i of a.itemTypes.action) { const e = Number(i.system?.escalation) || 0; if (e > 0) (rungs[e] ??= []).push(i.id); }
        const hooks = Object.fromEntries(hookNames.map(n => { const it = a.items.find(i => i.name === n); return [n, it ? `item:${it.id}` : ""]; }));
        return { hooks, rungs: Object.fromEntries(Object.entries(rungs).map(([k, v]) => [k, `item:${v.join(",")}`])) };
      })() }),
    phases: `Phases: Bloodied +1 ${s.bloodied ? "\u2713" : "not yet"} \u00b7 Strained +1 ${s.strained ? "\u2713" : "not yet"}`
  };
  const hands = { tiles: handTiles(weapons, inCombat) };

  // ---- health
  const down = downState(s, statuses), tags = healthTags(s);
  if (down.down && npc) Object.assign(down, { kind: "", check: "", state: s.lethal > s.nonlethal ? "Dead" : s.nonlethal > s.lethal ? "Unconscious" : "Dead or Unconscious", note: s.zeroState || "" });
  if (down.down) {
    const kind = down.kind, choice = a.getFlag(F, "downChoice");
    down.title = down.state.toUpperCase();
    down.tableRolled = kind && !firstTimeThisEncounter(a.getFlag(F, "downTableCombat"), combat?.id ?? "none", kind) ? `${kind === "dying" ? "Dying" : "Shattered"} Table rolled` : "";
    down.collapseWord = kind === "shattered" ? "Give up" : "Collapse";
    down.keepOff = unconscious ? `Unconscious: you can't wake up while ${down.state}` : (choice === "fighting" ? "You are already fighting on" : "");
    down.collapseOff = unconscious ? "Already Unconscious" : "";
  }
  const dom = dominantPool(s.bodyDamage, s.mindDamage, s.dominant);
  const vLeft = s.vigorLeft ?? 0, rLeft = s.resolveLeft ?? 0;   // what is left, never under 0: past it the damage takes Grit (healthboxes.mjs)
  const boxTip = (name, left, max, l, n, note) => `<b>${name}</b> ${left} / ${max} \u00b7 ${note}${l + n ? `<br>${name} damage taken: ${l + n}${n ? ` (${n} Nonlethal)` : ""}` : ""}`;
  const had = healthOfSys(s), hadBp = Object.fromEntries(["v", "r"].map(k => [k, had[`b${k}`] ? " \u00b7 Breaking Point already happened this encounter" : ""]));
  const tips = [
    boxTip("Vigor", vLeft, s.bdt, d.bodyLethal, d.bodyNonlethal, `Bloodied at 0${hadBp.v}`), boxTip("Resolve", rLeft, s.mdt, d.mindLethal, d.mindNonlethal, `Strained at 0${hadBp.r}`),
    `<b>Grit</b> ${s.gritLeft ?? 0} / ${s.grit ?? 0} \u00b7 takes the damage once Vigor or Resolve is at 0${s.exhaustedNow ? ` \u00b7 Exhausted ${s.exhaustedNow}: \u2212${EXHAUSTED_GRIT * s.exhaustedNow}` : ""}${s.nonlethal ? `<br>Nonlethal damage: ${s.nonlethal}${s.grit ? ` of ${s.grit} (your full Grit)` : ""}` : ""}`,
    "Click Vigor or Resolve: +1 (heals Grit first); right-click: \u22121<br>With Shift: Nonlethal; with Ctrl: 5; click a number: type the damage"
  ];
  const health = {
    pool: s.pool, toDown: toDown(s.pool, s.totalDamage), damage: s.totalDamage, down, dominant: dom, shape: s.isMinion ? "" : healthHtml("sheet", healthOfSys(s), { key: a.uuid, edit: true, tip: tips.join("<br>") }), poolLabel: s.isMinion ? "Ticks" : "Health",   // v0.0.588 (checklist bp-log: a Minion's header read "Health 3 / 3")
    bars: [
      { name: "Vigor", pool: "body", value: vLeft, max: s.bdt, neg: vLeft < 0, tag: tags.bloodied ? "Bloodied" : "",
        seg: barRemainingSegments(d.bodyLethal, d.bodyNonlethal, s.bdt) },
      { name: "Resolve", pool: "mind", value: rLeft, max: s.mdt, neg: rLeft < 0, tag: tags.strained ? "Strained" : "",
        seg: barRemainingSegments(d.mindLethal, d.mindNonlethal, s.mdt) }
    ]
  };
  // the Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks): a Minion's one bar is its ticks (a click removes one, a right-click restores one)
  if (s.isMinion) {
    const lt = (d.bodyLethal ?? 0) + (d.mindLethal ?? 0), nt = (d.bodyNonlethal ?? 0) + (d.mindNonlethal ?? 0), mx = s.ticksMax ?? s.pool;
    health.bars = [{ name: "Ticks", pool: "body", value: s.ticksLeft ?? 0, max: mx, neg: false, tag: tags.bloodied && tags.strained ? "Bloodied · Strained" : tags.bloodied ? "Bloodied" : tags.strained ? "Strained" : "",
      seg: barRemainingSegments(lt, nt, mx), tip: `<b>Ticks</b> ${s.ticksLeft ?? 0} / ${mx} · a Minion (no Health): an Action removes its Tier's ticks once, damage with no Tier 1, a heal restores 1<br>Left click: −1 tick; Right click: +1 tick`, ticks: true,
      cells: tickCells(s.ticksLeft, mx) }];   // v0.0.597 (checklist bp-log FAIL: "It still looks like a single bar"): each tick its own box
  }
  const rally = { left: s.rallyLeft, max: s.rallyMax, heal: s.rallyHeal, pips: Array.from({ length: s.rallyMax }, (_, k) => k < s.rallyLeft) };

  // ---- Defenses, Attributes, Movement, Modifiers
  const { statBreakdowns } = await import("./statbreak.mjs");
  const sb = statBreakdowns(a);
  const adNow = sb.ad.total, wdNow = sb.wd.total;
  const vsB = Object.fromEntries(["body", "mind", "appeal", "instinct"].map(k => [k, defenseBonus(a, k, none).total]));
  const vs = vsDefenses(s.attributes, vsB);
  const defs = {
    main: [
      { label: "AD", sym: statSym("ad"), value: adNow, cls: sb.ad.cls, statKey: "ad", tip: `Armor Defense: ${(s.armorParts ?? []).join(" ")}${adNow !== s.armorDC ? ` and bonuses (${adNow})` : ""}. Click for breakdown.` },
      { label: "WD", sym: statSym("wd"), value: wdNow, cls: sb.wd.cls, statKey: "wd", tip: `Ward Defense: ${(s.wardParts ?? []).join(" ")}${wdNow !== s.wardDC ? ` and bonuses (${wdNow})` : ""}. Click for breakdown.` }
    ],
    vs: [["body", "Body DC"], ["mind", "Mind DC"], ["appeal", "Appeal DC"], ["instinct", "Inst. DC"]].map(([k, l]) => ({ label: l, value: vs[k], tip: `${TWOD12.attributes[k]} DC: 11 + your ${TWOD12.attributes[k]} (${sg(s.attributes?.[k] ?? 0)})${vsB[k] ? ` ${sg(vsB[k])} bonus` : ""}.` }))
  };
  const attrs = Object.entries(TWOD12.attributes).map(([key, label]) => ({ key, label, value: sg(s.attributes?.[key] ?? 0), vs: vs[key] }));   // v0.0.441: the tile's "Vs. N"
  const speedNow = sb.speed.total, speedRef = sb.speed.baseRef;
  const steady = sb.steady.total;
  const move = [
    { label: "Speed", sym: statSym("speed"), value: speedNow, cls: sb.speed.cls, statKey: "speed", tip: `Speed ${speedNow} (from your folk and class${speedNow !== speedRef ? `; base ${speedRef}` : ""}${s.exhausted ? `; Exhausted −${s.exhausted}` : ""}). Click for breakdown.` },
    { label: "Reach", sym: statSym("reach"), value: s.reach ?? 1, tip: "Reach: from your folk" },
    { label: "Size", sym: statSym("size"), value: `${SIZE_SHORT[s.size ?? 3] ?? ""} (${s.size ?? 3})`.trim() /* v0.0.456 (pack SHEETS-HUD's leftover): "Med. (3)" */, tip: `Size ${s.size ?? 3}: ${SIZE_NAMES[s.size ?? 3] ?? ""}` },
    { label: "Steady", sym: statSym("steady"), value: steady, cls: sb.steady.cls, statKey: "steady", tip: `Steadiness ${steady}: reduces Forced Movement and Reposition against you. Click for breakdown.` }
  ];
  const dcs = saveDCs({ weapon: s.weaponMod, power: s.powerMod, signature: s.signatureMod });
  const L = TWOD12.attributes;
  // v0.0.305 (pack MOD): the Modifiers are class values (a PC) or the role's (an NPC); a class copy from before keeps the Attribute it reads.
  const vals = s.modSource === "class" || s.modSource === "role" || s.modSource === "typed", whence = npc ? "its role" : "your class";
  const from = k => (vals ? (npc ? "Role" : "Class") : (L[k] ?? "—"));
  const fromTip = k => (vals ? `from ${whence}` : `from ${L[k] ?? "—"}`);
  const has = k => vals || !!k;
  const mods = npc ? [
    { key: "weapon", label: "Arms", attr: from(s.weaponAttribute), value: sg(s.weaponMod), dc: `DC ${dcs.weapon}`, tip: `Arms Modifier, ${fromTip(s.weaponAttribute)}. Save DC 11 + it (@weapon.dc)` },
    // v0.0.671 (Lucas on v0.0.670: "Why doesnt the NPCs have Power on the top, next to Arms?"): every NPC has a typed Power Modifier since v0.0.665, so
    // it is always shown (it was only for an NPC with a [Power] Action)
    { key: "power", label: "Power", attr: from(s.powerAttribute), value: sg(s.powerMod), dc: `DC ${dcs.power}`, tip: `Power Modifier, ${fromTip(s.powerAttribute)}. Save DC 11 + it (@power.dc)` }
  ] : [
    { key: "weapon", label: "Arms", attr: from(s.weaponAttribute), value: has(s.weaponAttribute) ? sg(s.weaponMod) : "—", dc: `DC ${dcs.weapon}`, tip: `Arms Modifier, ${fromTip(s.weaponAttribute)}. Save DC 11 + it (@weapon.dc)` },
    { key: "power", label: "Power", attr: from(s.powerAttribute), value: has(s.powerAttribute) ? sg(s.powerMod) : "—", dc: `DC ${dcs.power}`, tip: `Power Modifier, ${fromTip(s.powerAttribute)}. Save DC 11 + it (@power.dc)` },
    { key: "signature", label: "Signature", attr: s.signatureFrom === "power" ? "Power" : "Arms", value: has(s.signatureAttribute) ? sg(s.signatureMod) : "—", dc: `DC ${dcs.signature}`, tip: `Signature Modifier: the higher of your Weapon and Power Modifiers (${s.signatureFrom === "power" ? "Power" : "Weapon"}). Save DC 11 + it (@signature.dc)` }
  ];

  for (const m of mods) m.tile = m.label;   // v0.0.443 (group 1): an NPC's tiles named as a PC's ("Weapon"), in the PC's grid   // v0.0.441: the tile's label (a PC's three Modifiers have no room for "Mod.")
  // ---- Wounds (a named Wound is an effect with the flag twod12.wound: "body" or "mind")
  const namedW = k => [...a.effects].filter(e => e.getFlag?.(F, "wound") === k).map(e => ({ id: e.id, name: clean(e.name) }));
  const wounds = [
    { key: "body", label: "Body Wounds", count: s.bodyWounds ?? 0, named: namedW("body"), table: "dying", tableName: "Dying", check: "Body" },
    { key: "mind", label: "Mind Wounds", count: s.mindWounds ?? 0, named: namedW("mind"), table: "shattered", tableName: "Shattered", check: "Mind" }
  ];

  // ---- the conditions row
  const chips = [];
  if (down.down) chips.push({ label: down.state, cls: "downc", tab: "effects", tipAttrs: tipAttrs(fxTipHtml({ name: down.state, text: down.note })) });
  let slowDone = false;
  for (const e of a.effects) {
    if (e.disabled || e.getFlag?.(F, "wound")) continue;
    const isStatus = !!e.statuses?.size;
    if (e.statuses?.has?.("slowed")) {
      if (slowDone) continue;
      slowDone = true;
      const top = [...a.effects].filter(x => !x.disabled && x.statuses?.has?.("slowed")).sort((x, y) => (Number(y.getFlag(F, "value")) || 1) - (Number(x.getFlag(F, "value")) || 1))[0] ?? e;
      chips.push({ label: `Slowed ${slowed} · regain ${Math.max(0, baseAP(a) + quickenedOf(a) - slowed)} AP`, cls: "harm", effectId: top.id, tipAttrs: tipAttrs(fxTipHtml({ name: `Slowed ${slowed}`, dur: durationText(top), text: "When you regain AP at the start of your turn, you regain that many fewer (Down states add 1, to at most 3).", controls: "Click: open the effect" })) });
      continue;
    }
    if (["dying", "shattered", "desperate"].some(k => e.statuses?.has?.(k)) && down.down) continue;   // the Down chip says it
    const harm = isStatus ? ![...e.statuses].some(k => HARM_OK.has(k)) : !!e.getFlag?.(F, "harmful");
    const dur = durationText(e);
    const val = e.getFlag?.(F, "value");
    const label = isStatus && /exhausted/i.test(e.name) ? `Exhausted ${s.exhausted ?? val ?? 1}` : `${clean(e.name)}${dur ? ` · ${dur}` : ""}`;
    chips.push({ label, cls: harm ? "harm" : "good", effectId: e.id, tipAttrs: tipAttrs(fxTipHtml({ name: e.name, dur: dur || "until removed", text: plainEnrichers(hoverOf(e.getFlag?.(F, "hover"), e.getFlag?.(F, "description") ?? e.description)), controls: "Click: open the effect" })) });
  }
  for (const w of wounds) for (const n of w.named) chips.push({ label: `${n.name} (Wound)`, cls: "harm", effectId: n.id, tipAttrs: tipAttrs(fxTipHtml({ name: n.name, dur: `${w.check} Wound`, controls: "Click: open the effect" })) });

  // ---- Actions
  const atk = cbt && combat?.started;
  const rowOf = (i, extra = {}) => {
    const r = sheet._actionRow(i), it = i.system, reaction = !!it.reaction;
    const esc = Number(it.escalation) || 0, escLock = esc > 0 && escNow < esc;
    const handsOff = !!r.hands?.length && r.hands.every(h => h.off) && !(it.weaponUse === "fists" || i.getFlag(F, "basic") === "fists");
    const why = unconscious ? "Unconscious: you can't take Actions" : (r.unloaded ? "" : (r.fadedWhy || (escLock ? `Needs Escalation ${esc} (now ${escNow})` : "") || (r.strikeCap ? r.strikeWhy : "") || (handsOff ? "No hand holds a weapon this Action can use" : "")));
    const gripOf = h => (h === "both" ? "2H" : "1H"), handWord = h => (h === "both" ? "two hands" : h === "main" ? "main hand" : "off hand");
    let handBtns = r.hands?.map(h => ({ ...h, grip: gripOf(h.hand), tip: h.off ? h.tip : `Use with ${h.name} (${handWord(h.hand)})${h.warn ? ": a Two-handed weapon in one hand, 3 Banes" : ""}` })) ?? null;
    if (!handBtns && r.solo) handBtns = [{ id: r.solo.id, name: r.solo.name, hand: r.solo.hand, grip: gripOf(r.solo.hand), tip: `Use with ${r.solo.name}${r.solo.hand ? ` (${handWord(r.solo.hand)})` : ""}` }];
    const area = areaText(it), dist = distanceText(it, r.weapon);   // v0.0.771: a Reaction's Distance line is its own (the old moment's range left with stage 7b); was: its moment's range (Opportunity Attack: 1)
    const sec = extra.section ?? actionSection({ basic: !!i.getFlag(F, "basic"), basicKey: i.getFlag(F, "basic"), reaction, escalation: esc, frequency: effectiveFrequency(it), castingTime: it.castingTime });
    const fists = it.weaponUse === "fists" || i.getFlag(F, "basic") === "fists";
    const subs = [];
    // v0.0.443 (group 1; Lucas: "Remove '- high...' from basic attack, just put the basic attack plus tiers"; "+1 Boon on its first attack this round": "Remove it"): its own Tier 2 / Tier 3 damage
    if (npc && it.basicAttack) subs.push(basicAttackLine((it.versions ?? [])[0]));
    // v0.0.303 (Lucas): no "back once at Escalation 3" on the row (the Elite Escalation strip says it)
    if (area) subs.push(`Area: ${area}`);
    if (spendLine(it)) subs.push(`Spends ${spendLine(it)}`);   // v0.1.15: an Effect as a cost
    // v0.0.418 (Lucas, playtest 5, E2: a Reaction's row didn't show its Frequency): until the sheet's redesign, a row outside its Frequency's
    // section writes the Frequency word in its pill (v0.0.421: a Reaction only) ("Turn · 1R")
    const aps = (it.versions ?? []).map(v => v.ap), fq = effectiveFrequency(it), fqWord = reaction && FREQ_WORD[fq] ? FREQ_WORD[fq] : "";   // v0.0.421 (the audit): Reactions only (the Basic Actions' boxes and the granted rows read the same cost)
    const pillTxt = [fqWord, costPillOf(it)].filter(Boolean).join(" · ");
    const spRanks = isSpellAction(i) ? formatSpellRanks(it.ranks) : "";
    const spElig = spRanks && !npc ? spellEligibility(a, it.ranks, { innate: !!it.traits?.has?.("innate"), pathOnly: Boolean(classMagicPlan(cls)?.pathOnly) }) : null;
    return {
      id: i.id, name: i.name, sub: subs.join(" \u00b7 "), fav: favs.includes(i.id), section: sec, lines: rowLines({ frequency: effectiveFrequency(it), reaction, strike: !!it.traits?.has?.("strike") }),
      spellRanks: spRanks, circleTip: circleTip(it.ranks), spellUnmet: Boolean(spElig && !spElig.ok),
      aps,   // v0.1.24: each cost stamp opens the window at its own cost
      cost: pillTxt,   // v0.0.298: costPill already writes "AP" (an NPC's read "2 AP AP")
      fc: (SHEET_FREQ[reaction ? "reaction" : sec] ?? SHEET_FREQ[effectiveFrequency(it)] ?? SHEET_FREQ.atwill).color,   // v0.0.302: this line had been joined into the comment above (v0.0.298), so the pills had no color
      dist: area ? (String(it.areaDistance ?? "").trim() ? distanceShort(dist) : "—") : distanceShort(dist), distTip: distanceNote(it, r.weapon), vs: vsShort(vsText(it, { fists })), vsKind: vsKind(vsShort(vsText(it, { fists }))),   // v0.0.314: its color
      off: !!why, offWhy: why, weapon: r.isWeapon && !npc,   // v0.0.726 (Lucas): no "Not enough AP" reason on the row; its cost buttons still dim grip: handBtns?.[0]?.grip ?? "", unloaded: r.unloaded, reaction,
      grant: r.grant ? { tip: r.grant.tip } : null, handBtns: why || npc ? null : handBtns,   // v0.0.291: no Hands for NPCs (a plain Use)
      useTip: r.useTip || `Use ${i.name}`, open: r.open,   // v0.0.302: back out of the comment (lost in v0.0.291)
      // v0.0.302 (Lucas): a Reaction's row carries its Frequency line (Round, Encounter...), as the Basic Actions' buttons do
      basicAtk: !!(npc && it.basicAttack),
      auto: designerOn() ? autoChip(it.automation, it.automationNote) : "",   // v0.0.303 (Lucas): the automation diamond beside the name; v0.0.954: only in Designer mode
      // v0.0.370 (Lucas): every row carries its Frequency line (and a dim tint of it), also inside "Once per round"
      freqLine: rowLines({ frequency: effectiveFrequency(it), strike: !!it.traits?.has?.("strike") }),
      // v0.0.441 (pack SHEETS-HUD): the bar (the stamps are the Use buttons; "Distance · Vs."; the Frequency's square and word)
      bar: barOf(actionBar({ castingTime: it.castingTime, aps, reaction, frequency: fq, escalation: esc, dist: area ? (String(it.areaDistance ?? "").trim() ? distanceShort(dist) : "") : distanceShort(dist), vs: vsShort(vsText(it, { fists })), inCombat, ap, rap, cant: (it.versions ?? []).map(v => spendCant(a, v)) }), handBtns)
    };
  };
  // v0.0.441: with one fitting weapon in hand the stamps use it; v0.0.444 (group 2): with two, the roll dialog has a Roll button for each (the
  // bar's small hand buttons are gone)
  function barOf(b, hb) {
    const on = (hb ?? []).filter(h => !h.off);
    return { ...b, weaponId: on.length === 1 ? on[0].id : "", hands: null };
  }
  const actions = a.itemTypes.action.filter(i => !listHidden(a, i));   // v0.0.726: unequipped items' Actions are not listed
  const secRows = Object.fromEntries(SECTION_ORDER.map(k => [k, []]));
  for (const i of actions) {
    if (i.getFlag(F, "inlineOf")) continue;   // in the Granted section
    if (i.getFlag(F, "basic") && i.getFlag(F, "basic") !== "basicWeaponAttack") continue;
    if (!npc && isSpellAction(i) && !i.system?.reaction) continue;   // v0.0.946 (Lucas): a PC's spells are on the Spells tab only; a Reaction stays with the Reactions
    const row = rowOf(i);
    secRows[row.section]?.push(row);
  }
  for (const k of SECTION_ORDER) secRows[k].sort((x, y) => idx(x.id) - idx(y.id) || x.name.localeCompare(y.name));
  // Granted (in combat): the tickets of _sheetModel (grants.mjs and the inline Actions of effects).
  for (const g of ctx.granted ?? []) {
    const it = a.items.get(g.actionId);
    const base = it ? rowOf(it, { section: "granted" }) : { id: "", name: g.name, dist: "—", vs: "" };
    secRows.granted.push({ ...base, sub: `from ${g.source || "an effect"}${g.dur ? ` · ${g.dur}` : ""}${g.inline ? "" : ` · ${g.left} of ${g.count} left`}`,
      cost: g.inline ? String(g.cost ?? "").replace(/\s*AP$/, "") : (g.free ? "0" : String(g.cost).replace(/\s*AP$/, "")), outline: true,
      off: base.off && !/used|Round|turn/i.test(base.offWhy ?? "") ? base.off : false, handBtns: null,
      grant: { tip: g.tip, effectId: g.effectId ?? "", index: g.grantIndex ?? 0 },
      bar: { ...(base.bar ?? actionBar({})), stamps: [{ ap: 0, label: g.inline ? String(g.cost ?? "") || "Use" : (g.free ? "0 AP" : `${String(g.cost).replace(/\s*AP$/, "")} AP`), off: false, why: "" }], weaponId: "", hands: null } });
  }
  const SEC_META = {
    granted: { title: "Granted", cls: "granted" },
    apex: { title: `Escalation ${apexAt || TWOD12.escalation.max}`, cls: "escal" },
    round: { title: SHEET_FREQ.round.label }, turn: { title: SHEET_FREQ.turn.label },
    encounter: { title: SHEET_FREQ.encounter.label }, daily: { title: SHEET_FREQ.daily.label },
    atwill: { title: SHEET_FREQ.atwill.label }, reaction: { title: SHEET_FREQ.reaction.label }, outside: { title: "Outside an Encounter" }
  };
  if (npc) { const lv = Math.max(0, ...secRows.apex.map(r => Number(a.items.get(r.id)?.system?.escalation) || 0)); SEC_META.apex = { ...SEC_META.apex, title: `Escalation ${lv || 1}` }; }
  // v0.0.303 (Lucas: "I can't edit the Escalation things from NPCs"): an NPC's Escalation Actions are always listed (out of combat too, and on a non-Elite),
  // so they can be built and edited; a PC's stay in combat only (its Build tab lists them)
  // v0.0.336 (Lucas: "nothing showing the granted actions"): Granted shows out of combat too (v0.0.337: this comment had cut the line's .map off)
  // v0.0.642 (Lucas's pick, action-groups A): inside each Frequency the ungrouped rows, then "Spells", then "Weapon" (a quiet word line);
  // Granted, Escalation and the Reactions are not grouped
  const grpOf = r => { const i = a.items.get(r.id); return i ? actionGroup({ basicKey: i.getFlag(F, "basic") || "", category: i.system?.category, traits: i.system?.traits }) : ""; };
  const grouped = k => ["round", "turn", "encounter", "daily", "atwill"].includes(k) ? groupRows(secRows[k], grpOf) : secRows[k];
  const sections = SECTION_ORDER.filter(k => secRows[k].length && (inCombat || npc || k !== "apex")).map(k => ({ key: k, wash: wash(k), ...SEC_META[k], rows: grouped(k) }));
  // v0.0.442 (Lucas on v0.0.441): a bar writes its Frequency only where its section's heading doesn't (Reactions, Granted, Escalation; the Favorites)
  for (const k of ["reaction", "granted", "apex"]) for (const r of secRows[k] ?? []) r.showFq = true;

  // Basic Actions: the four columns (config basicGroups), each button with its reason when it can't be used.
  const held = weapons.filter(w => w.system?.wielded && !w.system?.traits?.has?.("barehanded"));
  const bctx = {
    freeHand: handSlots(weapons).some(x => x.free), reloadWeapon: held.some(w => w.system?.traits?.has?.("reload")), prone: hasCore(a, "lowPosture") || allyToHelp(a, HELPS.stand), immobilized: hasCore(a, "forcedMoveLock") || allyToHelp(a, HELPS.breakFree),
    speed: speedNow, reach: s.reach ?? 1, down: down.down || unconscious, rallyLeft: s.rallyLeft, npc,
    shield: held.some(w => w.system?.traits?.has?.("shield")), hidden: Object.values(a.getFlag(F, "hide") ?? {}).some(v => v === "hidden" || v === "unsensed")   // v0.0.726
  };
  const basics = actions.filter(i => i.getFlag(F, "basic") && i.getFlag(F, "basic") !== "basicWeaponAttack");
  const bRow = i => {
    const r = sheet._actionRow(i), key = i.getFlag(F, "basic"), f = effectiveFrequency(i.system);
    const why = basicUnavailable(key, bctx) || (unconscious ? "Unconscious" : "") || r.fadedWhy || (r.strikeCap ? "Three Strikes this turn" : "");   // v0.0.726 (Lucas): no "Not enough AP" reason
    const one = r.hands?.filter(h => !h.off) ?? [];
    const c = costPill((i.system.versions ?? []).map(v => v.ap)).replace(/\s*AP$/, "");   // v0.0.443 (option A): every number in that place is AP
    return { id: i.id, name: i.name, cost: c, fq: f === "round" ? "round" : "atwill", fc: f === "round" ? SHEET_FREQ.round.color : SHEET_FREQ.atwill.color, lines: rowLines({ frequency: f, strike: !!i.system?.traits?.has?.("strike"), off: !!why }),
      off: !!why || !!r.noAp, offWhy: why, next: key === "basicWeaponAttack" && atk ? nextBanes(atWillUses(a, i)) : "", open: r.open,
      weaponId: one.length === 1 ? one[0].id : (r.solo?.id ?? ""), tip: `${i.name}: ${r.useTip || "use it"}` };
  };
  const used2 = new Set();
  // v0.0.291: an NPC has no Weapon Attack, Fists, Reload, Regrip or Release (its Basic attack is its weapon); Charge alone under Attack
  // v0.0.460 (Lucas, checklist v0.0.459, npc-fists: "They have fists on the token hud but not in the sheet"): the Fists show, as on the HUD
  const NPC_HIDE = new Set(["basicWeaponAttack", "reload", "regrip", "release"]);
  if (npc) for (let k = basics.length - 1; k >= 0; k--) if (NPC_HIDE.has(basics[k].getFlag(F, "basic"))) basics.splice(k, 1);
  const basic = (TWOD12.hudBasicGroups ?? TWOD12.basicGroups).map(g => ({ key: g.key, label: g.label, rows: g.names.map(n => basics.find(i => i.name === n)).filter(Boolean).map(i => { used2.add(i.id); return bRow(i); }) })).filter(g => g.rows.length);
  const restB = basics.filter(i => !used2.has(i.id)).map(bRow);
  if (restB.length) basic.push({ key: "other", label: "Other", rows: restB });

  const favRows = favs.map(id => a.items.get(id)).filter(i => i?.type === "action").map(i => ({ ...rowOf(i), showFq: true }));

  // ---- Effects tab (strict 2-block Conditions / Effects layout; Pack 4: unified -/+ on all valued conditions, rule-driven tone & live text fallback)
  const conditions = [], ctexts = await conditionTexts(), offFx = shadowed(a);   // v0.0.779 (the new Stacking, Q6): an instance that doesn't apply is drawn off, with why
  const offNote = id => (offFx.has(id) ? ` <span class="ps-mut">Off: ${esc(offFx.get(id))}.</span>` : "");
  // v0.1.41 (Lucas: "so we also know its origin"): who and what gave it, on its line: two of the same condition are told apart
  const fromNote = e => { const by = !e?.origin ? "" : e.origin === a.uuid ? "yourself" : (fromUuidSync(e.origin)?.name ?? ""), act = e ? actOf(e) : ""; return by && (by !== "yourself" || act) ? ` <span class="ps-mut">From ${esc(by)}${act ? ` · ${esc(act)}` : ""}.</span>` : ""; };
  for (const c of ctx.conditions ?? []) {
    const e = c.id ? a.effects.get(c.id) : null;
    if (e?.getFlag?.(F, "wound")) continue;
    const base = String(c.name ?? "").replace(/\s+\d+$/, "").toLowerCase();
    const raw = e ? (e.getFlag?.(F, "description") || e.description || e.getFlag?.(F, "hover") || effectWhat(e) || ctexts[base] || "") : "";
    const text = e ? (await enrich(raw, a)) || esc(plainEnrichers(hoverOf(e.getFlag?.(F, "hover"), ""))) : esc(c.name === "Bloodied" ? "Your Vigor damage is at or past your Vigor. Your Steadiness is lowered by 1, and any creature can pass through your space (it is Difficult Terrain for them, and they can't end their movement there)." : c.name === "Strained" ? "Your Resolve damage is at or past your Resolve. Your Speed is lowered by 1 (to a minimum of 1)." : "");
    const tone = e ? (effectPolarity(e) === "buff" ? "good" : "harm") : "harm";
    conditions.push({ id: c.id ?? "", name: c.name, img: condPic(c.img), initial: c.name[0], text: text + fromNote(e) + offNote(c.id), off: offFx.has(c.id), pill: c.dur || "until removed", tone, counter: !!c.counter, valued: !!(c.valued || c.counter) });
  }
  for (const w of wounds) for (const n of w.named) {
    const e = a.effects.get(n.id);
    conditions.push({ id: n.id, name: n.name, img: condPic(e?.img), initial: "W", text: await enrich(e?.getFlag?.(F, "description") || e?.description || "", a), pill: `${w.check} Wound`, tone: "harm", valued: false });
  }
  const effects = [];
  for (const x of ctx.fx?.effects ?? []) {
    const e = a.effects.get(x.id);
    const tone = e ? (effectPolarity(e) === "debuff" ? "harm" : "good") : "good";
    const raw = e?.getFlag?.(F, "description") || e?.description || e?.getFlag?.(F, "hover") || (e ? effectWhat(e) : "") || "";
    const gl = Math.trunc(Number(e?.getFlag?.(F, "guardLeft")) || 0);
    const label = gl > 0 && !/\s\d+$/.test(String(x.name ?? "")) ? `${x.name} ${gl}` : x.name;
    effects.push({ id: x.id, name: label, img: condPic(x.img), off: x.off || offFx.has(x.id), source: x.source, pill: x.dur, tone, text: (await enrich(raw, a)) + offNote(x.id) });
  }

  // ---- Items tab
  const PROPS = ["light", "melee", "ranged", "thrown", "long", "reload", "twohanded", "nonthreatening", "projectile", "concealable", "tool", "shield", "shove", "trip", "relocate", "puncture", "vicious", "unassuming"];
  const weaponRows = (ctx.weaponRows ?? []).map(r => {
    const w = a.items.get(r.id), t = w.system.traits, where = r.where, mv = masteryValue(a, groupOf(w));
    const props = PROPS.filter(p => t.has(p)).map(p => p === "shield" && w.system.shieldValue ? `Shield ${w.system.shieldValue}` : p === "puncture" && w.system.puncture?.amount ? `Puncture ${w.system.puncture.amount} (${TWOD12.armorMaterials?.[w.system.puncture.material] ?? w.system.puncture.material})` : (TWOD12.weaponTraits?.[p] ?? p));
    const inHand = where === "1h" || where === "2h";
    const subTxt = (Array.isArray(w.system.subtypes) && w.system.subtypes.length ? w.system.subtypes : (w.system.subtype ? [w.system.subtype] : [])).map(k => TWOD12.subtypes[k] ?? k).join(" / ");
    return { ...r, sub: [w.system.masteryGroup, props.join(", "), subTxt, w.system.range ? `Range ${w.system.range}` : ""].filter(Boolean).join(" · "),
      mastery: `${mv} / ${TECHNIQUE_AT}`, techOn: mv >= TECHNIQUE_AT,
      seg: [{ v: "dropped", l: "Dropped", tip: "On the ground", on: where === "dropped" }, { v: "worn", l: "On you", tip: "On you, ready to draw", on: where === "worn" },
        { v: t.has("twohanded") ? "2h" : "1h", l: inHand ? `In hand ${where === "2h" ? "2H" : "1H"}` : "In hand", tip: "In hand (the Hands tiles change the grip)", on: inHand }] };
  });
  const armorRows = (ctx.armorRows ?? []).map(r => {
    const ar = a.items.get(r.id), bonus = Number(ar.system.bonus) || 0, ad = (Number(s.armorBase) || TWOD12.defenseBase) + bonus;
    return { ...r, value: ad - TWOD12.defenseBase, ad, ward: `+${Number(ar.system.ward) || 0}` };
  });

  // ---- Build tab
  const levels = cls?.system?.levels ?? [], lv = Math.max(1, Number(s.level) || 1);
  const secInfo = {};
  // a "groups" section holds what its groups give and the chosen items: no pick count to be over
  levels.forEach((l, k) => { if (k + 1 <= lv) for (const x of l.sections ?? []) secInfo[x.id] = { level: k + 1, title: x.title, pick: x.pick, kind: x.kind, granted: (x.kind === "items" && x.mode === "granted") || x.kind === "groups", order: (l.sections ?? []).indexOf(x) }; });
  const cardsList = [...a.itemTypes.action, ...a.itemTypes.feature, ...a.itemTypes.talent].map(i => ({ id: i.id, name: i.name, kind: i.type, flags: i.flags?.twod12 ?? {}, category: i.system?.category, createdTime: i._stats?.createdTime ?? 0, talentAction: isTalentAction(i) }));
  const bad = slotless(cardsList, secInfo, id => a.items.has(id));
  const badIds = new Set(bad.map(c => c.id));
  const brow = async (it, slot) => {
    const isA = it.type === "action", f = effectiveFrequency(it.system ?? {});
    return { id: it.id, slot, name: it.name, cost: isA ? costPillOf(it.system) : "", fc: (SHEET_FREQ[it.system?.reaction ? "reaction" : f] ?? SHEET_FREQ.atwill).color,
      freq: isA && f ? TWOD12.frequencies[f] : "—", open: !!sheet._open?.has(it.id) };   // v0.0.290 (Lucas): the row opens its card in place (no hover card)
  };
  // The outline (outline.mjs; the mockup foundry/mockups/build-choices): a row is the card's picture, its name and its Frequency (no cost); a card
  // with no Frequency shows nothing there, a Skill Talent its Skill
  const orow = it => {
    const isA = it.type === "action", f = isA ? effectiveFrequency(it.system ?? {}) : "";
    return { id: it.id, name: it.name, img: it.img, fqKey: f || "none", fq: isA && f && f !== "none" ? (TWOD12.frequencies[f] ?? "") : "", sub: it.type === "talent" && it.system?.group === "skill" ? (it.system?.theme ?? "") : "" };
  };
  const other = [], otherGroups = new Map();
  const toOther = (it, label, bad2 = false) => { other.push({ id: it.id, bad: bad2 }); (otherGroups.get(label) ?? otherGroups.set(label, []).get(label)).push({ ...orow(it), bad: bad2 }); };
  const ssys = sp?.system, hl = s.healthLine ?? {};
  const csys = cls?.system;
  const chosen = csys ? (csys.chosenAttrs?.length ? csys.chosenAttrs : [csys.chosenA, csys.chosenB]).filter(Boolean) : [];
  // Folk and Class: the Attributes beside the name, then one row of six columns (the two rows on the same grid)
  const folkAttrs = sp ? (ssys.pickTwo ? [...(ssys.chosen ?? [])].map(k => `${L[k]} +1`) : Object.entries(ssys.attributes ?? {}).filter(([, v]) => v).map(([k, v]) => `${L[k]} ${sg(v)}`)) : [];
  const folkNode = sp ? { name: sp.name, at: folkAttrs.join(", "), st: [["Vigor", sg(hl.bonusVigor ?? ssys.vigor ?? 0), "v"], ["Resolve", sg(hl.bonusResolve ?? ssys.resolve ?? 0), "r"],
    ["Speed", String(ssys.speed ?? "")], ["Reach", String(ssys.reach ?? "")], ["Size", SIZE_NAMES[ssys.size ?? s.size ?? 3] ?? ""], ["Steady", String(Number(ssys.steadiness) || 0)]] } : null;
  const clsNode = cls ? { name: cls.name, at: chosen.map(k => `${L[k]} +1`).join(", "), st: [["Vigor", String(hl.classVigor ?? 0), "v"], ["Resolve", String(hl.classResolve ?? 0), "r"],
    ["Arms", vals ? sg(s.weaponMod) : (L[s.weaponAttribute] ?? "—")], ["Power", vals ? sg(s.powerMod) : (L[s.powerAttribute] ?? "—")], ["Rally", String(csys.rallyMod ?? 0)]] } : null;
  const emptySlots = (ctx.talentSlots ?? []).filter(x => !x.talent);
  const fold = sheet._bfold ?? new Map();
  // v0.0.942 (Lucas, n919: "drag doesnt move it around"): the order a drag saves (featureOrder) is the rows' order in their own list
  const inOrder = byOrder(a.getFlag(F, "featureOrder"));
  const outline = buildOutline({ level: lv, levels, picks: cls?.getFlag?.(F, "classPicks") ?? {}, folk: folkNode, cls: clsNode, bad: badIds, emptySlots: emptySlots.map(x => x.key), fold: k => fold.get(k),
    items: inOrder(a.items.filter(i => ["action", "feature", "talent"].includes(i.type))).map(i => ({ id: i.id, type: i.type, flags: i.flags?.twod12 ?? {}, row: { ...orow(i), id: i.id } })) });
  for (const it of inOrder([...a.itemTypes.feature, ...a.itemTypes.talent, ...a.itemTypes.action.filter(isTalentAction)])) {
    if (outline.placed.has(it.id) || badIds.has(it.id)) continue;
    const fl = it.flags?.twod12 ?? {};
    if (fl.featureId || fl.talentId || fl.weaponId || fl.inlineOf || fl.basic) continue;
    if (fl.grantedBy === "class" && fl.classLevel) continue;
    toOther(it, it.type === "talent" && it.system?.group === "skill" ? "Skill Talent" : it.type === "talent" || isTalentAction(it) ? (fl.slot ? "Talent" : "Extra Talent") : fl.grantedBy === "folk" ? "Folk" : "Feature");
  }
  for (const c of bad) { const it = a.items.get(c.id); if (it) toOther(it, "No slot", true); }
  const stNext = TWOD12.stages.find(x => x.n === (Number(s.stage) || 0) + 1);   // v0.0.407: Stages 0 to 3
  const next = cls ? nextLevels(lv, levels, stNext ? { at: stNext.from, n: stNext.n, health: [csys[`stepHigh${stNext.n}`] ?? 0, csys[`stepLow${stNext.n}`] ?? 0], rally: TWOD12.rallyByStage[stNext.n] - TWOD12.rallyByStage[stNext.n - 1], modifiers: stNext.n === 1 ? "one" : (TWOD12.stageModStep[stNext.n] ?? 0) > 0 ? "both" : "" } : null) : [];
  const build = {
    banner: bad.length ? { count: bad.length, one: bad.length === 1, names: bad.map(c => c.name).join(" · ") } : null,
    other, next, emptySlots, empty: !sp && !cls,
    // the outline's HTML: a block a level (Folk, Class, the class's sections), then Escalation, Other and Next levels as bands
    outlineHtml: buildTabHtml({ ...outline, other: [...otherGroups].map(([label, rows]) => ({ label, rows })), next, fold: { esc: !!fold.get("esc"), other: !!fold.get("other"), next: !!fold.get("next") } }, { open: sheet._open ?? new Set() })
  };
  // v0.0.455 (Lucas, group 3, the mockup foundry/mockups/group3: "Stage A, Level B, Folk and Class A"): the Stage as the tab's title band with
  // the 15 levels' ladder (Level changed only through Change level and its window)
  build.stageBand = stageBandModel(lv);

  // ---- Mastery tab
  const mastery = (masteryRows(a) ?? []).map(m => {
    const owned = a.itemTypes.weapon.filter(w => !isFists(w) && groupOf(w).toLowerCase() === m.name.toLowerCase());
    // v0.0.412 (book, Mastery): the unlocks at 10 (the Technique), 20, 30, 45 and 60
    const marks = m.steps.map(x => [x.s, magicKind(m.key) ? x.text.replace(/^.*(?=Affinity )/, "") : x.s === TECHNIQUE_AT ? "Technique" : ""]).map(([v, t]) => ({ at: Math.round((v / 60) * 1000) / 10, l: `${v}${t ? ` ${t}` : ""}`, t: `${v}: ${t || "to be decided"}` }));
    const nextV = [TECHNIQUE_AT, 20, 30, 45, 60].find(v => v > m.value) ?? 60;
    const one = name => ({ name, value: m.value, next: nextV, pct: Math.min(100, Math.round((m.value / 60) * 1000) / 10), marks, muted: false });
    return { key: m.key, name: m.name, rows: owned.length ? owned.map(w => one(w.name)) : [{ ...one(m.name), muted: true }] };
  });

  // ---- Upkeep tab
  const last = a.getFlag(F, "lastSleep"), now = Number(game.time?.worldTime ?? 0), since = last == null ? null : now - last;
  const lockLeft = since === null ? 0 : Math.max(0, 16 * 3600 - since);
  const nlV = d.bodyNonlethal ?? 0, nlR = d.mindNonlethal ?? 0;
  const upkeep = {
    exhausted: s.exhausted ?? 0, lastSleep: since === null ? "not recorded" : `${hoursText(since)} ago`,
    cards: [
      { k: "sleep", name: "Sleep", time: "8 hours", text: "You remove all your Nonlethal damage, use your Daily Actions again and reduce Exhausted by 2. At most once every 16 hours.", button: "Sleep",   // v0.0.582: the Breather is deleted, a Sleep removes Nonlethal
        now: lockLeft ? `Available in ${Math.ceil(lockLeft / 3600)} h` : (nlV + nlR ? `Now: removes ${nlV + nlR} Nonlethal` : ""), nowCls: lockLeft ? "bad" : "", off: lockLeft && !game.user.isGM ? `Available in ${Math.ceil(lockLeft / 3600)} h (once every 16 hours; the GM can still confirm one)` : "" },
      { k: "rest", name: "Rest", time: "24 h, safe place", text: "You remove all your damage, regain all your Rally Points and roll a Body Check and a Mind Check for your Wounds. Includes a Sleep.", button: "Rest" }
    ]
  };

  // ---- Spells tab (v0.0.898: read-only Path & School ranks + filterable known Spells list)
  const magicRanks = actorMagicRanks(a);
  const spellFilter = String(sheet._spellFilter ?? "all");
  const allSpellRows = actions.filter(isSpellAction).map(i => ({ ...rowOf(i), _parsed: parseSpellRanksFull(i.system?.ranks) }));
  const fKeys = [];
  for (const r of allSpellRows) {
    for (const p of r._parsed.paths) if (!fKeys.some(x => x.key === `p:${p.key}`)) fKeys.push({ key: `p:${p.key}`, label: p.label });
    for (const sc of r._parsed.schools) if (!fKeys.some(x => x.key === `s:${sc.key}`)) fKeys.push({ key: `s:${sc.key}`, label: sc.label });
  }
  const activeFilter = fKeys.some(x => x.key === spellFilter) ? spellFilter : "all";
  const filteredSpells = activeFilter === "all" ? allSpellRows : allSpellRows.filter(r =>
    activeFilter.startsWith("p:") ? r._parsed.paths.some(p => `p:${p.key}` === activeFilter) : r._parsed.schools.some(sc => `s:${sc.key}` === activeFilter)
  );
  const powerTile = mods.find(m => /power/i.test(m.tile ?? "")) ?? null;
  // v0.0.946: the only list of the spells now, so in the Actions tab's sections (each Frequency its band) and in its order
  const spellSections = SECTION_ORDER.map(k => ({ key: k, wash: wash(k), ...SEC_META[k], rows: filteredSpells.filter(r => r.section === k).sort((x, y) => idx(x.id) - idx(y.id) || x.name.localeCompare(y.name)) })).filter(x => x.rows.length);
  for (const x of spellSections) if (["reaction", "apex"].includes(x.key)) for (const r of x.rows) r.showFq = true;
  // v0.0.979 (Lucas: "likely it needs a spell tab, just for that"): an NPC has the tab too, once it has a rank or a spell; its spells stay on its Actions tab as well
  const hasMagic = !npc || allSpellRows.length > 0 || [magicRanks.paths, magicRanks.schools].some(x => Object.values(x).some(Boolean));
  const spellsTab = !hasMagic ? null : {
    surge: Math.max(0, Math.trunc(Number(s.surge)) || 0),
    powerMod: powerTile?.value ?? sg(s.power ?? 0),
    powerDc: String(powerTile?.dc ?? 11 + (Number(s.power) || 0)).replace(/^DC\s*/i, ""),   // v0.0.942: its label says "Power DC"
    paths: PATH_KEYS.map(k => ({ key: k, label: TWOD12.paths[k], rank: magicRanks.paths[k], open: magicRanks.paths[k] > 0 })),
    schools: SCHOOL_KEYS.map(k => ({ key: k, label: TWOD12.schools[k], rank: magicRanks.schools[k], open: magicRanks.schools[k] > 0 })),
    filters: fKeys.length ? [{ key: "all", label: "All", on: activeFilter === "all" }, ...fKeys.map(f => ({ ...f, on: activeFilter === f.key }))] : [],
    sections: spellSections,
    all: allSpellRows,
  };

  // v0.0.914 (mockup sheet-tabs, A): a tab is its symbol; the selected one opens to symbol, name and count. v0.0.955 (Lucas): Effects stands before Notes
  const fx = ["effects", "Effects", conditions.length + effects.length];
  const tabs = [["favorites", "Favorites"], ...(npc ? [["actions", "Actions"], ...(hasMagic ? [["spells", "Spells"]] : []), ["builder", "Builder"], ["loot", "Loot"], fx, ["notes", "GM notes"]]
    : [["actions", "Actions"], ["spells", "Spells"], ["items", "Inventory"], ["build", "Build", bad.length], ["skills", "Skills"], ["mastery", "Mastery"], ["upkeep", "Upkeep"], fx, ["notes", "Notes"]])]
    .map(([k, l, n]) => ({ k, l, n: n || 0, sym: tabSym(k), open: k === "build", aria: n ? (k === "build" ? `${l}, ${n} to check` : `${l}, ${n}`) : l }));
  return {
    npc, builder: npc ? { ...(await npcBuilderTab(a, ctx?.notesEnriched?.commonKnowledge ?? "")), pv: !!sheet?._nbPrev } : null, loot: npc ? lootRows(a) : null,
    // v0.0.530 (Lucas on v0.0.519, bst-cornered: "I didnt see the Cornered features anywhere in the sheet"): an NPC has no Build tab, so its
    // Features (Cornered) are listed on its Actions tab, under its Actions, each opening its card like a Build row
    npcFeats: npc ? await Promise.all(a.itemTypes.feature.map(it => brow(it, "Feature"))) : [],
    // v0.0.455 (Lucas, group 4): the Inventory tab (was Items) and the NPC's Loot tab, one look (inventory.mjs); the open details are the sheet's
    skillsHtml: npc ? "" : await skillsTab(sheet, a),
    inventoryHtml: npc ? "" : inventoryHtml(a, { weapons, open: sheet._invOpen ?? new Set() }), lootHtml: npc ? lootHtml(a, { weapons, open: sheet._invOpen ?? new Set() }) : "",
    head, strip, hands, chips, health, rally, defs, attrs, move, mods, wounds, sections, basic, favRows, tabs, guardSym: statSym("guard"),   /* v0.0.460 (Lucas, checklist v0.0.459: "Icons should be in the PCs sheet as well") */   // v0.0.454: D3
    effects: { conditions, effects }, weapons: weaponRows, armor: armorRows, build, mastery, upkeep, down, spells: spellsTab,
    // v0.0.333 (PACK RWI): the Damage block under Defenses (Immune / Resist / Weak, every source; hidden with none, but a GM sees + Add)
    dmgHtml: (() => { try { return damageBlockHtml(damageBlockModel(creatureDamageLines(a), { gm: !!game.user?.isGM }), { line: true, syms: { Immunity: statSym("immune"), Resistance: statSym("resist"), Weakness: statSym("weak") } }); } catch (e) { console.warn("twod12 | Damage block", e); return ""; } })(),
    modConflict: s.modConflict ? `Both Modifiers wanted the same Attribute: the ${csys?.modPriority === "power" ? "Power" : "Weapon"} Modifier kept it.` : ""
  };
}

/** The hand tiles' menu applied: Regrip (1 AP), Release (0 AP), Interact (1 AP: draw, pick up, stow). Says it in the chat (sysLine). */
/** v0.0.662 (the sheets pass, item 3): the Skills tab (skillstab.mjs): the Skill Talents' cards (Talents of the group Skill) and the lock on Edit. */
async function skillsTab(sheet, a) {
  const unspent = pointsSpent(a.system) < skillPoints(a.system.level);
  const lock = skillEditLock({ gm: !!game.user?.isGM, hasClass: !!a.itemTypes.class?.length, unspent: unspent || !!sheet._skillsEdit });   // v0.0.902: an open Edit stays until Done, so the last point can be taken back
  if (lock) sheet._skillsEdit = false;
  // v0.0.673 (Lucas's checklist on v0.0.672: "The skill talent should be collapsed by default"): each Skill Talent a row (the Build tab's), its card
  // opened under it with a click (toggleCard; the sheet remembers it open)
  const talents = [];
  for (const t of a.itemTypes.talent.filter(i => i.system?.group === "skill")) {
    const open = !!sheet._open?.has(t.id);
    talents.push(`<div class="ar ps-brw${open ? " open" : ""}" data-item-id="${esc(t.id)}"><div class="ps-brow" data-action="toggleCard"><span class="ps-slot">Skill Talent</span><span class="ps-bname"><b class="ps-nm" role="button" tabindex="0">${esc(t.name)}</b><span class="ps-bctl"><a data-action="openItem" aria-label="Edit ${esc(t.name)}"><i class="fa-solid fa-pen-to-square"></i></a></span></span><span></span><span class="ps-bfreq">—</span></div><div class="ar-card"></div></div>`);
  }
  const arts = a.items.filter(i => /\bArt\b/.test(String(i.system?.category ?? ""))).map(i => ({ level: Number(i.getFlag?.("twod12", "classLevel") ?? i.system?.level) || 0, name: i.name }));
  return skillsHtml(skillsModel(a.system, { edit: !!sheet._skillsEdit, lock, talents, arts }));
}

export async function applyHandPick(actor, weapons, key, { spendAP, applyRegrip, applyRelease, sysLine }) {
  const [kind, id, hand] = String(key).split(":"), w = id ? actor.items.get(id) : null;
  const say = (icon, html) => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine(icon, html) });
  if (kind === "one" || kind === "drop") return applyRelease(actor, key);
  if (kind === "two" || kind === "move" || kind === "swap") {
    if (!(await spendAP(actor, 1, "Regrip"))) return false;
    const text = await applyRegrip(actor, weapons, key);
    if (text) await say("fa-hands", `<b>Regrip</b> (1 AP): ${esc(actor.name)} ${text}.`);
    return !!text;
  }
  // v0.0.444 (group 2): the hand menu's new rows. "rel2:other:w": drop the other weapon (Release), then hold w with both hands (Regrip, 1 AP)
  if (kind === "rel2") {
    const keep = actor.items.get(hand);
    if (!keep) return false;
    await applyRelease(actor, `drop:${id}`);
    if (!(await spendAP(actor, 1, "Regrip"))) return false;
    const text = await applyRegrip(actor, actor.itemTypes?.weapon ?? weapons, `two:${keep.id}`);
    if (text) await say("fa-hands", `<b>Regrip</b> (1 AP): ${esc(actor.name)} ${text}.`);
    return !!text;
  }
  // "chg:w:y:hand": stow w and draw y into that hand (Interact's swap, 1 AP; no free hand needed: Chapter 7, Handle)
  // "dropdraw:other:y:w": drop the other hand's weapon (Release), stow w if any, then draw the Two-handed y with both hands (Interact, 1 AP)
  if (kind === "chg" || kind === "dropdraw") {
    const [, a, b, c] = String(key).split(":");
    const cur = actor.items.get(kind === "chg" ? a : c), y = actor.items.get(b);
    if (!y) return false;
    if (kind === "dropdraw") await applyRelease(actor, `drop:${a}`);
    if (!(await spendAP(actor, 1, "Interact", { kind: "interact" }))) return false;
    if (cur) await cur.update(weaponMove("worn"));
    const free = handSlots(actor.itemTypes?.weapon ?? weapons).filter(x => x.free).length;
    const both = !!y.system?.traits?.has?.("twohanded") && free >= 2;
    await y.update(weaponMove(both ? "2h" : "1h", both ? "" : (kind === "chg" && c === "off" ? "off" : "main")));
    await say("fa-hand", `<b>Interact</b> (1 AP): ${esc(actor.name)} ${cur ? `stows <b>${esc(cur.name)}</b> and ` : ""}draws <b>${esc(y.name)}</b>${both ? " with both hands" : ""}.`);
    return true;
  }
  if ((kind === "stow" || kind === "draw") && w) {
    if (!(await spendAP(actor, 1, "Interact", { kind: "interact" }))) return false;
    if (kind === "stow") { await w.update(weaponMove("worn")); await say("fa-hand", `<b>Interact</b> (1 AP): ${esc(actor.name)} stows <b>${esc(w.name)}</b>.`); return true; }
    const two = w.system?.traits?.has?.("twohanded") && handSlots(weapons).every(x => x.free), was = weaponWhere(w);
    await w.update(weaponMove(two ? "2h" : "1h", two ? "" : (hand === "off" ? "off" : "main")));
    await say("fa-hand", `<b>Interact</b> (1 AP): ${esc(actor.name)} ${was === "dropped" ? "picks up" : "draws"} <b>${esc(w.name)}</b>${two ? " with both hands" : ""}.`);
    return true;
  }
  return false;
}

/* ---------------------------------------------------------------- the Builder tab (v0.0.665: npcbuildertab.mjs) and the Loot tab */

/**
 * v0.0.665 (the sheets pass, item 5: the NPC Builder remade; npcbuildertab.mjs): the Builder tab's three parts: the form, its Assess line and the stat
 * block (its Actions' cards: buildSoloCard). ck: Common knowledge, enriched.
 */
export async function npcBuilderTab(a, ck = "") {
  const s = a.system, { buildSoloCard } = await import("./actioncard.mjs");
  const rwLook = { colors: TWOD12.subtypeColors, inks: TWOD12.subtypeInk, icons: TWOD12.subtypeIcons }, parsed = parseDmgMods(s.dmgMods ?? "");
  const all = tagChoices(), have = new Set(s.tags ?? []);
  const list = [...(a.itemTypes?.action ?? []).filter(i => !i.getFlag?.("twod12", "basic")), ...(a.itemTypes?.feature ?? [])];
  const items = list.map(i => {
    const x = i.system ?? {}, ap = Math.max(0, ...[...(x.versions ?? [])].map(v => Number(v.ap) || 0)), f = i.type === "action" ? effectiveFrequency(x) : "";
    return { id: i.id, name: i.name, kind: i.type === "feature" ? "feature" : x.reaction ? "reaction" : x.basicAttack ? "basic" : "action", lastGasp: [...(x.traits ?? [])].includes("lastgasp"), frequency: f, freqLabel: f ? TWOD12.frequencies?.[f] ?? "" : "", ap, cost: i.type === "feature" ? "" : timeWord(x, ap, { short: true }) };
  });
  // v0.0.979: its Paths and Schools: what it has (floor: the rank its own spells write, which can't go lower), and what can be added
  const mr = actorMagicRanks(a), fl = spellFloor(a);
  const famOf = (k, keys, names) => ({ have: keys.filter(x => mr[k][x] > 0).map(x => ({ key: x, label: names[x], rank: mr[k][x], floor: fl[k][x] ?? 0 })), add: keys.filter(x => !mr[k][x]).map(x => ({ key: x, label: names[x] })) });
  const magic = { paths: famOf("paths", PATH_KEYS, TWOD12.paths), schools: famOf("schools", SCHOOL_KEYS, TWOD12.schools) };
  const m = nbModel(s, { name: a.name, magic, items, cards: await Promise.all(list.map(i => buildSoloCard(i, { actor: a }))), parsed,
    rw: dmgModLines(parsed, SUBS, rwLook), rwTypes: Object.entries(SUBS).map(([key, v]) => ({ key, label: v[0] })),
    tags: { have: [...have].map(k => ({ key: k, label: all[k] ?? k })), add: Object.entries(all).filter(([k]) => !have.has(k)).map(([key, label]) => ({ key, label })) } });
  return { form: nbFormHtml(m), assess: nbAssessHtml(m), preview: nbPreviewHtml(m, ck) };
}

/** The Loot tab: the NPC's items (flavor and loot). */
export function lootRows(a) {
  return [...(a.itemTypes.weapon ?? []), ...(a.itemTypes.armor ?? []), ...(a.itemTypes.gear ?? [])].filter(i => !isFists(i))
    .map(i => ({ id: i.id, name: i.name, qty: i.type === "gear" ? (Number(i.system.quantity) || 1) : 1, note: i.type === "gear" ? (i.system.cost ? `${i.system.cost} each` : "") : "flavor" }));
}

/** The "Post stat block" card (GM): name, role, CV, Stage, Health, Defenses, Speed, Senses, each Action in one line. */
export function statBlockHtml(a, sysCard) {
  const s = a.system, chips = senseChips(sensesNow(a)).map(c => c.label).join(", ");
  let dl = []; try { dl = creatureDamageLines(a); } catch (e) { dl = []; }   // v0.0.333: "Immune Psychic · Resist 3 Blunt · Weak 5 Fire"
  const acts = a.itemTypes.action.filter(i => !i.getFlag(F, "basic")).map(i => {
    const f = effectiveFrequency(i.system), cost = costPillOf(i.system);
    const line = plainEnrichers(hoverOf(i.system.hoverText ?? i.system.hover, i.system.description ?? i.system.versions?.[0]?.effects ?? "")).slice(0, 110);
    return `<b>${esc(i.name)}</b> (${esc(cost)}${f ? `, ${esc(TWOD12.frequencies[f])}` : ""})${line ? `: ${esc(line)}` : ""}`;
  });
  return sysCard({ title: a.name, lead: `${esc(s.roleLabel ?? "")} \u00b7 CV ${esc(s.cv ?? "")} \u00b7 Stage ${esc(s.stage ?? 0)}`,
    text: [`${s.isMinion ? `${s.ticksMax} ticks` : `Health ${s.pool} (Vigor ${s.bdt}, Resolve ${s.mdt}, Grit ${s.grit})`} \u00b7 AD ${s.armorDC} \u00b7 WD ${s.wardDC} \u00b7 Speed ${s.moveSpeed ?? s.speed}`, ...(dl.length ? [esc(dl.map(damageLineName).join(" \u00b7 "))] : []), `Senses: ${esc(chips)}`, ...assessLines(s), ...acts].join("<br>") });
}

/** Pure (v0.0.455, group 3): the Build tab's Stage band: the Stage, its levels, when the next one comes, the ladder of the 15 levels in their four
 *  Stages (passed, now, to come) for the level given. */
export function stageBandModel(level) {
  const lv = Math.max(1, Math.min(15, Math.trunc(Number(level)) || 1)), n = stageOf(lv), st = TWOD12.stages.find(x => x.n === n), nx = TWOD12.stages.find(x => x.n === n + 1);
  return { n, lv, levels: `Levels ${st.from} to ${st.to}`, next: nx ? `Stage ${nx.n} at level ${nx.from}` : "The last Stage",
    ladder: TWOD12.stages.map(g => ({ n: g.n, on: g.n === n, label: `Stage ${g.n}`, first: g.n === 0, cells: Array.from({ length: g.to - g.from + 1 }, (_, k) => { const x = g.from + k; return { n: x, cls: x < lv ? "past" : x === lv ? "now" : "" }; }) })) };
}

/** v0.0.455 (group 3, Change level's window): what going from one level to another does, as HTML: up, each new level's line of the tab's "Next
 *  levels" (sheetmodel.mjs nextLevels, with the Stage it reaches); down, what the levels above the new one gave (classwindow.mjs levelsDown's list). */
export function levelChangeText(a, from, to) {
  const esc0 = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const cls = a?.itemTypes?.class?.[0];
  if (!cls) return "No class on this sheet: only the number changes.";
  if (to < from) {
    const gone = (a.items ?? []).filter(i => (Number(i.getFlag?.(F, "classLevel")) || 0) > to).map(i => i.name);
    return gone.length ? `It removes what the levels above ${to} gave: <b>${esc0(gone.join(", "))}</b>.` : `Nothing that the levels above ${to} gave is on the sheet.`;
  }
  const levels = cls.system?.levels ?? [], out = [];
  for (let L2 = from + 1; L2 <= to; L2++) {
    const n = stageOf(L2), stNew = TWOD12.stages.find(x => x.n === n && x.from === L2);
    const rows = nextLevels(L2 - 1, levels, stNew ? { at: L2, n, health: [cls.system[`stepHigh${n}`] ?? 0, cls.system[`stepLow${n}`] ?? 0], rally: TWOD12.rallyByStage[n] - TWOD12.rallyByStage[n - 1], modifiers: n === 1 ? "one" : (TWOD12.stageModStep[n] ?? 0) > 0 ? "both" : "" } : null);
    const r = rows.find(x => x.level === L2);
    out.push(`<b>Level ${L2}:</b> ${esc0(r?.text ?? "\u2014")}`);
  }
  return `${out.join("<br>")}<br>The class window opens next, one level at a time, for its choices.`;
}

/** v0.0.456: a Size's short word for the sheet's stat line ("Size Med. (3)"). */
export const SIZE_SHORT = ["", "Tiny", "Small", "Med.", "Large", "Huge", "Garg.", "Titanic"];
