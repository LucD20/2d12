import { giveFx, holdCreate, dropHeld } from "./byhand.mjs";   // v0.1.52
import { conditionsAuto } from "./autolevel.mjs";
import { tokenPic, picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { triggerNotices } from "./triggers.mjs";
import { cleanLabel } from "./cardview.mjs";
import { actionSlugOf } from "./facts.mjs";   // v0.0.771 (P1, C8 + C9): the name rules know an Action by
import { techniqueLock, TECHNIQUE_AT, masteryAfterRoll, masteryAfterCast, techniqueState } from "./mastery.mjs";
import { actorMagicRanks, areaStretches, heightenedRanks, heightenLabel, isHeighten, stretchCount, stretchCut, stretchMarks, targetsNamed, withStretches } from "./magic.mjs";
import { plainEnrichers } from "./sheetmodel.mjs";
import { climbDoom } from "./move.mjs";
import { setQuarry, markWords, markedWord, clearMarkNudge } from "./mark.mjs";
import { ignoredBy, rangeBanesLeft, coverLoweredOn, markOnce, markSpent, coverIgnored, adjustCover, onceTargets, onceBlocked, againAllowed, stateMet, momentRules } from "./automation.mjs";
import { onceOk, stampOnce, writeOnce, onceNow, onceUsed, onceOf } from "./once.mjs";   // v0.1.8
import { splitModes, splitView, SPLIT_LABEL, artModes, modeView, noAreaView, changedView, changeChoice, distanceNums, viaView, noModView, noModVersion, heightenView } from "./split.mjs";
import { ruledDice, isProfaneFor, isJudgedBy } from "./judge.mjs";   // v0.0.409 (pack F2): Smite's dice, Profane
import { rollAgainstW, eotWord } from "./fxrules.mjs";   // v0.0.939
import { actionLineRules, lineState, spendDeCount, effectiveAp, rollChoicesFor, rollAgainstFor, rollsLowest, againstKey, rollSourceFor, useOptionFor, apLessOf, actionChangesFor } from "./hooks.mjs";   // Pack 3: canonical rules queries
import { sysLine } from "./sysmsg.mjs";
import { canPayEscalation, raiseEscalation, hasSurge } from "./escalation.mjs";
import { spendCant, paySpend, priceTail, timeWord, spendMatters, spendWords, chooseX, xValue } from "./price.mjs";   // v0.1.15: an Effect as a cost
import { weaponUse, weaponRanges, rangeEnds, npcBasics } from "./weaponrange.mjs";
import { rollTraits, saveDcOf, listedDefenses, signatureChoiceKey, spellMarks } from "./rollsource.mjs";
import { perceptionOf, perceive, youGain } from "./senses.mjs";
import { senseModsVs, allyOf } from "./sensemods.mjs";
import { HELPS, helpedAlly, endCore, easeAfterUse } from "./helpally.mjs";
import { parseArea, actsOnUser, costsR, TWOD12, poolTag, expandAsText, areaButton, areaConfigOf, autoChip } from "./config.mjs";
import { weaponsFor, hasProp, heldFirst } from "./fists.mjs";
import { weaponModel, targetFacts } from "./weaponprops.mjs";   // v0.0.986: the weapon's properties on the attack card
import { handOf, HAND_LABEL, handBanes, weaponWhere, weaponMove, mainHandFirst } from "./loadout.mjs";
import { isFists, lostProps, gainedProps } from "./fists.mjs";   // v0.0.412: the hands' Banes
import { isEngaged, engagedWith, engagedWithOther, areEnemies } from "./engaged.mjs";
import { flankingMod } from "./flanking.mjs";
import { offerWake } from "./down.mjs";
import { performCheck, capTier, performMultiCheck, multiCheckHtml, collapseNames, uniqueLabels, checkHtml, esc, sgn, rollModeData } from "./roll.mjs";
import { buildRollAnim, buildSharedRollAnim } from "./rollanim.mjs";
import { fxTipHtml, hoverOf, tipAttrs, unset, deleteEffects } from "./util.mjs";   // v0.0.253: the effects' hover cards
import { effectWhat, itemEnds } from "./rulequery.mjs";
import { durationText } from "./effects.mjs";
import { cardVars, cardHead, flavorHtml, apIcon, costBadge, traitChevrons, categoryText, highlightText, metaRowHtml, effectiveFrequency, distanceText, distanceNote, areaText, cardColorFor, vsText, targetsRowHtml, targetEntries, requirementProblem, requirementTargetCondition, doomStatus } from "./config.mjs";
import { collectBonuses, collectLessDamage, useTheirs, extraChoices, lowerDamage, expireOnUse, endArmed, countedBoons, splitOnce, withChosen, chosenTo } from "./bonus.mjs";
import { notesFor, useOnceModifiers, resolveModifiers, saveUserSide, savesAgainst, originInfo, echoRounds, safeOnly, damageSteps, modifierList } from "./effects.mjs";
import { spendAP, combatantOf, getAP } from "./combat.mjs";
import { computeDC } from "./defense.mjs";
import { markUsed, activeGrants, atWillUses, demoralizedTarget, markDemoralized } from "./usage.mjs";   // (markAtWill: imported where used)
import { tierProbs, topStep, bbCount } from "./calc.mjs";
import { ENGAGED_RANGED_DOOMED, ENGAGED_RANGED_BANES, THROWN_LESS, escalationDie, atWillRepeat, surgeSpend } from "./roundrules.mjs";
import { bloodOnUse, bloodSpend, bloodPreview, bloodStacks, releaseDice, heatDice, bloodTiers, tierSubtype } from "./blood.mjs";   // v0.0.604 (the Sorcerer: Fire Bloodline): Fireblood stacks, Stoke, Heartfire's heat dice   // v0.0.407: the Doomed shot while Engaged; v0.0.510: escalationDie (Steady Draw's dE)
import { turnAt } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
/**
 * Pure (v0.0.703): the `atMoment` rules of the target that raise the Escalation at this roll, not yet used this combat. v0.0.771 (stage 7b): the
 * moment actionRoll, each rule's `when` over the roll's facts (Swing and a Miss: an enemy's [Strike] gets a Tier 1 against it). roll: { user (the
 * Action's user), side, distance (the user seen from the target: states.mjs seenBy), tier, crit, use (the Action: rulequery.mjs useFactsOf's) }.
 */
export function escalationAtRoll(targetActor, combat, { user = null, side = null, distance = null, tier = 0, crit, use = {} } = {}) {
  if (!targetActor) return [];
  const mf = momentFacts("actionRoll", { self: targetActor, user: user ? { actor: user, side, distance } : null, targets: [{ actor: targetActor, tier: Number(tier) || null, crit }], action: use, weapon: use.weapon });
  return momentRules(targetActor, "actionRoll", "raisesEscalation", mf).map(x => ({ ...x, key: `missEsc:${x.effect?.id ?? x.rule?.id ?? "hook"}` })).filter(x => onceOk(x.rule, targetActor, x.key, { combat }));
}
import { weaponDiceFormula, weaponDieOnlyFormula, bookRoll, diceOfRoll, empoweredNow, markEmpoweredUsed, empoweredComponent, chooseEmpowered } from "./explode.mjs";   // v0.0.407: exploding dice, the Empowered die; core rework batch 3: [D]
import { areaWords } from "./linearea.mjs";
import { squaresBetween, rangeBand } from "./distance.mjs";
import { setupFor } from "./setup.mjs";
import { coverBetween, coverWhy } from "./cover.mjs";
import { whoKnows } from "./spellknow.mjs";   // v0.0.979: who knows the spell (the GM's fold on its card)
import { reactionsOffWhy, useBlockedWhy } from "./condrules.mjs";   // v0.0.314 (pack AU): Staggered
import { seenBy } from "./states.mjs";
import { hasCore, overcastRanks, rulesOfType, shortName, useFactsOf, ruleHolds, momentFacts, itemIdMarks, weaponMarks, asksSave, fxNow, fxGift } from "./rulequery.mjs";
import { consumeGrant, attachGrantCard, withGrantLine } from "./freeuse.mjs";
import { zoneOf, withOvercast } from "./zone.mjs";   // v0.0.261 (Consecrated Ground): the zone a Version's effects describe goes on the placed area
import { updateOdds, applyTalentMods, tierLines, liveAvg } from "./preview.mjs";
const { DialogV2 } = foundry.applications.api;
import { ensureFreeHand } from "./hands.mjs";
import * as CC from "./chatcards.mjs";   // v0.0.283 (pack chat-cards)
import { attrFromTier } from "./rollsource.mjs";
import { counters } from "./counter.mjs";
import { alliesNear, pickTrait, splitReach, traitChoiceOf } from "./traitreach.mjs";   // v0.1.7
import { autoMoveChain } from "./setup.mjs";
export { autoMoveChain };

/** v0.0.181 (P1, Smite): a Weapon Action adds the Modifier it rolls to its damage on Tier 2 or 3: a Weapon roll, or a [Signature, Weapon] Action's Signature roll. */
const modOnWeapon = (src, traits) => src?.kind === "weapon" || (src?.kind === "signature" && !!traits?.has?.("weapon"));

/** Pure (v0.0.494, Playtest 8 Pass 1; book, Chapter 3 Cover): Cover Banes / High Cover Doomed apply to [Strike] and [Area] Actions only (Line of Effect still applies to every Action). */
export function coverBanesApply(item, useTraits = new Set()) {
  const has = t => !!(useTraits?.has?.(t) || (Array.isArray(useTraits) && useTraits.includes(t)) || item?.system?.traits?.has?.(t) || (Array.isArray(item?.system?.traits) && item.system.traits.includes(t)));
  return has("strike") || has("area");
}

/** Pure (v0.0.498, Pass 3): when an Attack Action's Effects line grants you an Evade (`You @Move[evade|...]`, e.g. Quick Shots, Darting Blade, Volley), return the tag payload to start it automatically right after the roll. */
export function autoEffectEvadeTag(version) {
  if (!version || version.noTiers) return "";
  const m = String(version.effects ?? "").match(/(?:^|[.;,]\s*)You\s+@Move\[(evade\|[^\]]*)\]/i);
  return m ? m[1] : "";
}
/** Pure (v0.1.24; the wolf's Hit and Run: "After the wolf uses Bite, they can Evade 1"): the Evade of a Version's "After the damage" chain when the roll dealt none
 *  (ccdamage.mjs runs that chain only once damage has landed). */
export const missedAfterEvadeTag = (version, hasDamage) => (hasDamage !== false || version?.noTiers ? "" : /(?:^|\s)@Move\[(evade\|[^\]]*)\]/i.exec(String(version?.after ?? ""))?.[1] ?? "");

/** Text form of a damage instance, e.g. "[V] 1[W] + 1d4 H" (v0.0.234: the pool B / M written [V] / [R]). */
export function instanceText(i) {
  const parts = [];
  if (i.useW) parts.push(`${i.wCount}[W]${i.subtype && !i.dice && !i.useAt ? ` ${i.subtype}` : ""}`);   // pack TALENTS-PT: a [W] with its own type (Rime Strike: "1[W] Co")
  if (i.useD) parts.push(`${i.dCount}[D]${i.subtype && !i.dice && !i.useAt ? ` ${i.subtype}` : ""}`);   // core rework batch 3: [D]
  const rest = [];
  if (i.dice) rest.push(i.dice);
  if (i.useAt) rest.push("[Mod]");
  if (rest.length) parts.push(rest.join(" + ") + (i.subtype ? ` ${i.subtype}` : ""));
  let t = parts.join(" + ");
  if (t && i.pool) t = `[${poolTag(i.pool)}] ${t}`;
  return t;
}

export const enrich = async (txt, doc = null) => highlightText(await foundry.applications.ux.TextEditor.implementation.enrichHTML(txt ?? "", doc ? { relativeTo: doc } : {}));

export function versionRow(v) {
  return { ap: v.ap, effects: v.effects, tiers: ["t1", "t2", "t3"].map((k, i) => [...v[k].map(instanceText), v[`x${i + 1}`]].filter(Boolean).join(" & ") || "-") };
}
export const targetLine = ts => `<div class="tline">${ts.length ? `<i class="fa-solid fa-crosshairs"></i> ${esc(ts.map(t => t.name).join(", "))}` : ""}</div>`;
const traitsHtml = t => traitChevrons(t, { compact: true });   // v0.0.180: the chat card shows tight chips (D0, option E)

// v0.0.407 (Stage 0 in Foundry; book, Chapter 15): a weapon's die explodes (explode.mjs: written with !); 2[W] is two instances, the flat part twice
const weaponFormula = (d, n) => weaponDiceFormula(d, n);

/** The step of a stored flag: Empowered N (positive) or Enfeebled N (negative). Older cards stored true for Empowered. */
export const stepOf = v => (v === true ? 1 : Math.trunc(Number(v)) || 0);

// v0.0.407 (Stage 0 in Foundry): a die written with ! explodes (explode.mjs); Empowered no longer adds to every die (the step is ignored here: rollDamage adds its 1d6!)
async function evalFormula(formula, rolls) {
  if (!formula) return { total: 0, dice: [], shown: "0" };
  const r = await bookRoll(formula).evaluate();
  rolls.push(r);
  return { total: r.total, dice: diceOfRoll(r), emp: 0, shown: formula };
}

export async function resolveInstance(inst, ctx) {
  const comps = [];
  const wSub = ctx.weaponSub || ctx.weapon?.system?.subtype || "";
  if (inst.useW && ctx.weapon) {
    const d0 = ctx.weapon.system.damage[`t${ctx.tier}`];
    const d = d0 && ctx.thrown && ctx.tier >= 2 ? { ...d0, mod: (Number(d0.mod) || 0) - THROWN_LESS } : d0;   // v0.0.407: a Thrown weapon thrown, 1 less a [W]
    const f = d ? weaponFormula(d, inst.wCount) : null;
    const res = await evalFormula(f, ctx.rolls, ctx.empowered);
    comps.push({ kind: "W", formula: f ? res.shown : "0", total: res.total, dice: res.dice, emp: res.emp ?? 0, src: ctx.weapon.name, sub: wSub, term: `${Number(inst.wCount) || 1}[W]` });   // I4 (playtest 24): the term the card writes, for the breakdown's line
  }
  if (inst.useD && ctx.weapon) {
    const d0 = ctx.weapon.system.damage[`t${ctx.tier}`];
    const f = d0 ? weaponDieOnlyFormula(d0, inst.dCount) : null;
    const res = await evalFormula(f, ctx.rolls, ctx.empowered);
    comps.push({ kind: "D", formula: f ? res.shown : "0", total: res.total, dice: res.dice, emp: res.emp ?? 0, src: ctx.weapon.name, sub: wSub, term: `${Number(inst.dCount) || 1}[D]`, own: true });
  }
  if (inst.dice || inst.useAt) {
    // v0.0.409 (pack F2): a Version's dice rule (Smite's dice by Escalation, d8s against a Profane creature: judge.mjs ruledDice); not a bonus's dice
    const dice = ctx.diceRule && inst.dice && !inst.source ? ruledDice(inst.dice, ctx.diceRule, ctx.ruleCtx ?? {}) : inst.dice;
    const f = [dice, inst.useAt ? String(ctx.attrVal) : ""].filter(Boolean).join(" + ");
    const res = await evalFormula(f, ctx.rolls, ctx.empowered);
    // v0.0.321 (Lucas: Smite's "[W] + 2 Sl" didn't count as Slash): a written [Mod] (or untyped Vigor dice on a Weapon Action like Basic Attack T1) takes the weapon's subtype
    const bareWeaponDie = !inst.subtype && !inst.useW && !inst.useD && !inst.useAt && (inst.pool || "B") !== "M";
    comps.push({ kind: "D", formula: res.shown, total: res.total, dice: res.dice, emp: res.emp ?? 0, sub: inst.subtype || (inst.useW || inst.useD || (inst.useAt && !inst.dice) ? wSub : bareWeaponDie ? wSub : ""), ...(bareWeaponDie && ctx.weapon ? { src: ctx.weapon.name } : {}), ...(!inst.dice && inst.useAt ? { label: "Modifier" } : {}), ...(inst.dice ? { term: String(dice), own: true } : {}), ...(inst.dice && inst.useAt ? { at: Number(ctx.attrVal) || 0 } : {}) });   // v0.0.326: a written [Mod] is named on the card; I4: the dice's term, and a [Mod] written with them (at) is its own line
  }
  return { inst, comps };
}

/** Is it another creature's turn in a combat that has started? */
export function isOutOfTurn(actor) {
  const combat = game.combat;
  if (!combat?.started) return false;
  const me = combatantOf(actor);
  return !!me && combat.combatant?.id !== me.id;
}

/** The `changesAction` rules (what: actionText) that change this Action right now: their now terms (outside their own turn) and its name. */
export function talentModsFor(actor, item) {
  let f = null;
  return rulesOfType(actor, "changesAction")
    .filter(({ rule: r, effect: e }) => r.what === "actionText" && (r.when ?? []).length && ruleHolds(r, f ??= useFactsOf(actor, item), e, ["roll", "target"]))
    .map(({ rule: r, effect: e }) => ({ when: (r.when ?? []).some(t => t?.not === "self:own-turn") ? "outOfTurn" : "always", critical: r.criticalText || "", effects: r.effectsText || "", talent: e.name }));
}

/** v0.0.532 (playtest 11, Judge's card): pure: do the creatures targeted now differ from the ones the roll dialog opened on (by token id)? */
export const targetsChanged = (before, now) => { const ids = l => new Set((l ?? []).map(t => t?.id ?? t?.document?.id ?? "").filter(Boolean)); const a = ids(before), b = ids(now); return a.size !== b.size || [...a].some(x => !b.has(x)); };
async function pickWeapon(actor, item, candidates = null, chosenId = "") {
  const linked = item.getFlag("twod12", "weaponId");
  if (linked) return actor.items.get(linked) ?? null;
  // v0.0.208 (W): a hand button of the sheet chose the weapon; a held weapon comes before the Fists (the Fists Action uses them).
  const wielded = heldFirst(candidates ?? weaponsFor(actor, item));
  const chosen = chosenId ? (candidates ?? weaponsFor(actor, item)).find(w => w.id === chosenId) : null;   // v0.0.986: the Fists too, chosen beside a held weapon
  if (chosen) return chosen;
  if (wielded.length === 1) return wielded[0];
  if (!wielded.length) { ui.notifications.warn("No wielded weapon: [W] damage will be 0."); return null; }
  const all = actor.itemTypes?.weapon ?? [];
  // v0.0.415 (pack CL): the pick window (was a DialogV2)
  const { pickOne } = await import("./pickwindow.mjs");
  const id = await pickOne({ title: `${item?.name ?? "Attack"}: ${actor.name}`, text: "Which weapon makes the attack?",
    options: wielded.map(w => ({ k: w.id, l: w.name, sub: HAND_LABEL[handOf(all, w.id)] ?? "" })) });
  return id ? actor.items.get(id) : null;
}

const showOdds = () => { try { return game.settings.get("twod12", "designerMode") === true; } catch (e) { return false; } };   // v0.0.283: the odds only in Designer mode
/** For testing: the chances of each tier for the roll that was just made (with its boons, banes and Favored / Doomed). */
const oddsText = chk => {
  // v0.0.301 (PACK BB): the roll's own count (after the limits and the five) and its state
  const p = tierProbs(chk.mod + chk.adj + (chk.bo ?? 0) - (chk.ba ?? 0), chk.dc, 0, 0, chk.state ?? "");
  const pct = x => `${Math.round(x * 100)}%`;
  return { p, text: `T1 ${pct(p[0])} \u00b7 T2 ${pct(p[1])} \u00b7 T3 ${pct(p[2])}`, html: `T1 ${pct(p[0])} &middot; T2 ${pct(p[1])} &middot; <b>T3 ${pct(p[2])}</b>` };
};
const oddsRow = chk => `<div class="oddsrow">Odds: ${oddsText(chk).html}</div>`;
/**
 * v0.0.195: the @Move inside a movement-only Action's text (Advance, Evade, Crawl): a version with no roll and no effect to apply, one @Move of
 * the creature's own movement (advance or evade) and no other button, on a [Move] Action or Evade. null for anything else (Charge, Vanish...).
 */
export function pureMove(it, version, basicKey = "") {
  if (!version?.noTiers || (version.fx?.all ?? []).length) return null;
  const txt = String(version.effects ?? ""), moves = [...txt.matchAll(/@Move\[([^\]]+)\]/g)];
  if (moves.length !== 1 || /@(?!Move\[|Book\[)\w+\[/.test(txt)) return null;   // v0.0.520: a book link is no button (Advance: "see Advance")
  if (!["advance", "walk", "move", "evade"].includes(moves[0][1].split("|")[0].trim().toLowerCase())) return null;
  // v0.0.508 (Lucas on v0.0.507: "Tumble didnt send the message to the chat, just asked to move the token, so no check happened"): a movement that
  // passes enemies (Tumble) needs its Check first, so it posts its card (the Check buttons, then the Move button) like any other Action
  if (/\|\s*pass\s*:/.test(moves[0][1])) return null;
  const traits = it?.traits;
  if (!(traits?.has?.("move") || (Array.isArray(traits) && traits.includes("move")) || basicKey === "safeMovement")) return null;
  return moves[0][1];
}
/**
 * Pure (v0.0.788; Lucas, "Approve all"; the fact action:moved-user, Heat Shimmer's "an Action that doesn't move it"): does this use move its user?
 * A [Move] trait (but not Stand or Break Free; or Evade, the Basic safeMovement), or a Move chip of the Version's text or Tier lines that its user makes: Advance (walk, move),
 * Evade, Charge, Crawl, Shift, Climb, Jump or one written |who:self (Pushed, Pulled, Slid and Reposition move others). The movements an Action
 * starts by itself (pureMove, autoMoveChain, a Charge, a Trail, an auto-Evade) are such chips. A chip on its card counts, clicked or not.
 */
const SELF_MOVES = new Set(["advance", "walk", "move", "evade", "charge", "crawl", "shift", "climb", "jump"]);
export function movesUser(traits, version, basicKey = "") {
  const has = k => (traits instanceof Set ? traits.has(k) : Array.isArray(traits) && traits.includes(k));
  if (["stand", "breakFree"].includes(basicKey)) return false;   // v0.1.36: [Move] Basic Actions that never leave the square
  if (has("move") || basicKey === "safeMovement") return true;
  const txt = ["effects", "x1", "x2", "x3"].map(k => String(version?.[k] ?? "")).join(" ");
  return [...txt.matchAll(/@Move\[([^\]]+)\]/g)].some(m => { const segs = m[1].split("|").map(x => x.trim().toLowerCase()); return SELF_MOVES.has(segs[0].split(/\s+/)[0]) || segs.includes("who:self"); });
}
/** v0.0.189: the name of what a bonus comes from, as a link that opens it (Foundry's content links); plain text when it has no item. */
export const srcLink = (name, uuid) => (uuid ? `<a class="content-link" draggable="true" data-link data-uuid="${esc(uuid)}">${esc(name)}</a>` : esc(name));
/** Does this tier need a Damage button? attrFrom: the lowest Tier on which the Attribute is added (0: never; true: Weapon, from Tier 2).
 *  Lucas's checklist on v0.0.835 ("The Reload action has a damage button"): the Modifier is added to a Tier's damage (preview.mjs
 *  rawTierLine, the book), never damage alone, so a [Weapon] Action whose Tier deals none (Reload) has no button. Pure. */
export const needsDamage = (attrFrom, tier, insts, fx) => { const from = attrFrom === true ? 2 : Number(attrFrom) || 0, dmg = insts.some(i => i.useW || i.useD || i.dice || i.useAt); return tier > 0 && (dmg || (from > 0 && tier >= from && insts.length > 0) || fx.length > 0); };

/* ---- v0.0.283 (pack chat-cards): the pieces of the new attack card's model (chatcards.mjs draws it) ---- */
/** The modifiers kept for a retarget (the same for every target): the dialog's own effects, the Engaged banes on you, a granted use's. */
// v0.0.426 (the audit: a retarget dropped them): the hands' Banes, the At-will Bane, a two-handed weapon in one hand and the Strike hooks' Boons are yours too
const CC_GENERAL = id => !id.includes("|") && (!id.startsWith("syn:") || ["syn:engaged", "syn:granted", "syn:nlswitch", "syn:hand", "syn:atwill", "syn:onehand"].includes(id) || id.startsWith("syn:hook:"));
/** A distance on the card: a number of squares has "sq." (brief 4.1). */
export const sqText = d => (/^\d+$/.test(String(d ?? "").trim()) ? `${String(d).trim()} sq.` : String(d ?? "").replace(/(\d+)\s*(?:squares?|sq\.?)?$/i, (m, n) => `${n} sq.`));
/**
 * v0.0.533: the sources that made a roll Favored or Doomed, as entries of its sources list ({ name, fav: true } / { doom: true }, no Boon or Bane:
 * bbCount leaves them out); the chat card's written sum counts each as 5 (chatcards.mjs rollSumModel). The same name once (its "(…)" aside).
 */
export function stateSources(fav = [], doom = []) {
  const one = list => { const seen = new Set(); return list.map(n => String(n ?? "").trim()).filter(n => { const k = n.replace(/\s*\([^)]*\)\s*$/, "").toLowerCase(); if (!n || seen.has(k)) return false; seen.add(k); return true; }); };
  return [...one(fav).map(name => ({ name, boons: 0, banes: 0, bb: "", fav: true })), ...one(doom).map(name => ({ name, boons: 0, banes: 0, bb: "", doom: true }))];
}
/** One creature's row of the card from a check. */
export function ccRowOf(c, name, uuid, chip = "") {
  return {
    name, uuid, total: c.total, dc: c.dc, dcLabel: c.dcLabel ?? "DC", tier: c.tier, base: c.base ?? c.tier, crit: !!c.crit, doubles: !!c.doubles, state: c.state ?? "", forced: !!c.forced, ...(c.capped ? { capped: c.capped } : {}), triple: !!c.triple, five: c.five ?? "",
    d1: c.d1, d2: c.d2, dropped: c.dropped ?? null, boonFaces: c.boonFaces ?? [], baneFaces: c.baneFaces ?? [], sources: (c.sources ?? []).map(x => ({ name: x.name, boons: x.boons ?? 0, banes: x.banes ?? 0, bb: x.bb ?? "", ...(x.fav ? { fav: true } : {}), ...(x.doom ? { doom: true } : {}) })),   // v0.0.533: a Favored / Doomed source by name
    boons: (c.boonFaces ?? []).length, banes: (c.baneFaces ?? []).length,
    mods: [{ v: Number(c.mod) || 0, label: String(chip ?? "").replace(/\s*Modifier$/i, "") || "Modifier" }, { v: Number(c.adj) || 0, label: c.adjLabel || "Situational" }]
  };
}
/** The outcome lines of each Tier, the effect text, the target line's distance and area. */
/** v0.0.986: a weapon as it deals damage on this Tier when thrown: 1 less a [W] on Tiers 2 and 3 (resolveInstance's rule), so the text says what is rolled. */
const thrownView = (w, n, thrown) => { const d = w?.system?.damage?.[`t${n}`]; return thrown && n >= 2 && d ? { system: { ...w.system, damage: { ...w.system.damage, [`t${n}`]: { ...d, mod: (Number(d.mod) || 0) - THROWN_LESS } } } } : w; };
export async function attackModelParts({ it, item, version, weapon, cardCtx, fxn, fxNames, areaSize, chip, ruleCtx = null, extraT3 = [], extraTiers = {}, thrown = false }) {   // extraTiers (playtest 24, heartfire-heat): { 2: [instance], 3: [...] }, the heat dice
  const { weaponText, weaponDieText } = await import("./preview.mjs");
  const wsub = weapon?.system?.subtype ?? "";
  const outcomeFor = (n, bon = []) => {
    const insts = [...(version[`t${n}`] ?? []), ...(n === 3 ? (extraT3 ?? []) : []), ...(extraTiers?.[n] ?? [])], parts = [];
    for (const i of insts) {
      if (i.useW) parts.push({ pool: i.pool || "B", t: weapon ? weaponText(thrownView(weapon, n, thrown), n, i.wCount) : `${i.wCount}[W]`, sub: wsub, _w: true });
      if (i.useD) parts.push({ pool: i.pool || "B", t: weapon ? weaponDieText(weapon, n, i.dCount) : `${i.dCount}[D]`, sub: wsub, _w: true });
      // v0.0.440 (Lucas, checklist: Smite's roll dialog "only shows 1d6 / 2d6"): the dice under the Version's dice rule, as the roll will make them
      if (i.dice) parts.push({ pool: i.pool || "B", t: ruleCtx && version.diceRule && !i.source ? ruledDice(i.dice, version.diceRule, ruleCtx) : i.dice, sub: i.subtype || (weapon && (i.pool || "B") !== "M" ? wsub : "") });
      if (i.useAt) parts.push({ pool: i.pool || "B", t: String(cardCtx.attrVal), sub: i.subtype || (weapon && (i.pool || "B") !== "M" ? wsub : "") });
    }
    // [Mod] on the Tiers that add it (a Weapon Action from Tier 2), with the weapon's damage and subtype (Ch. 1)
    if (n >= attrFromTier(cardCtx) && insts.length && !insts.some(i => i.useAt)) {
      const w = insts.find(i => i.useW || i.useD) ?? insts[0], wp = w.pool || "B";
      const lastW = parts.reduce((acc, p, idx) => (p._w && p.pool === wp ? idx + 1 : acc), 0);
      const at = lastW || (parts.findIndex(p => p.pool === wp) + 1);
      parts.splice(at > 0 ? at : parts.length, 0, { pool: wp, t: String(cardCtx.attrVal), sub: w.useW || w.useD ? wsub : (w.subtype ?? "") });
    }
    for (const p of parts) delete p._w;
    for (const b of bon) if (b.dmg) parts.push({ pool: b.pool || "B", t: b.dmg, sub: b.sub === "W" ? wsub : (b.sub ?? "") });   // v0.0.345: "W" = the weapon's subtype (Marked Quarry)
    const riders = [];
    const x = expandAsText(version[`x${n}`], item.system.versions, version, n);
    if (String(x ?? "").trim()) riders.push(String(x).trim());
    for (const b of bon) if (b.text) riders.push(esc(b.text));
    if (fxn[`t${n}`]?.length) riders.push(fxNames(fxn[`t${n}`]));
    return { parts, riders };
  };
  const outcomes = {};
  for (const n of [1, 2, 3]) {
    const o = outcomeFor(n);
    o.riders = await Promise.all(o.riders.map(async r => (/^<span class="fxname/.test(r) ? r : await enrich(r, item))));
    outcomes[n] = o;
  }
  const effectsHtml = [version.effects ? await enrich(version.effects, item) : "", fxn.all?.length ? fxNames(fxn.all) : ""].filter(Boolean).join(" ");
  let areaHtml = "";
  const ab = areaButton(it);
  if (ab) areaHtml = await enrich(ab.replace(/distance:\d+/, `distance:${Number(areaSize) || parseArea(areaText(it))?.size || 1}`).replace(/\|label:[^|\]]*/, ""), item);   // a used Version: its own size only ("3 Burst")
  return {
    outcomes, effectsHtml, areaHtml, dist: sqText(distanceText(it, weapon)),
    outcomeFor: (n, bon) => { const o = outcomeFor(n, bon); return { parts: o.parts, riders: [...(outcomes[n]?.riders ?? []), ...bon.filter(b => b.text).map(b => esc(b.text))] }; }
  };
}

/** Roll dialog: optional AP buttons, DC, boons, banes (pre-filled from effects), and the Notes of matching effects on the right. */
/**
 * The dialog's modifier choices that apply to one target: everything that applies to all (your own effects), and that target's own
 * ("<actor uuid>|<effect>:<index>" for effects on it, "syn:<kind>|<actor uuid>" for cover, perception and range against it).
 */
export const modifiersForTarget = (ids, actorUuid) => (ids ?? []).filter(id => {
  const s = String(id);
  const owner = s.startsWith("syn:") ? (s.split("|")[1] ?? null) : (s.includes("|") ? s.split("|")[0] : null);
  return owner == null || owner === actorUuid;
});

/** The dots over a target tile: a green dot for each boon and a red dot for each bane (at most 5 of each). */
export const tileDots = (boons, banes) => `${'<i class="dot g"></i>'.repeat(Math.min(5, Math.max(0, boons)))}${'<i class="dot r"></i>'.repeat(Math.min(5, Math.max(0, banes)))}`;
/** The caption under the tiles for the selected creature: { name, detail }. */
export const tileCaption = (name, dc, boons, banes) => ({ name, detail: [`DC ${dc}`, boons ? `${boons} Boon${boons > 1 ? "s" : ""}` : "", banes ? `${banes} Bane${banes > 1 ? "s" : ""}` : ""].filter(Boolean).join(" \u00b7 ") });
/** The number a duplicate name ends with ("Skeleton Captain 2" → "2"). */
export const tileNumber = name => (/(\d+)\s*$/.exec(String(name ?? "")) ?? [])[1] ?? "";

/** The Modifier's name for the card: "Exhausted 2" when it still has the value Exhausted put there. */
export const adjLabelOf = data => (data?.adjLabel && Number(data.mod) === Number(data.adjDefault) ? data.adjLabel : "");

export async function askRoll(actor, { title, attrKey, traits = new Set(), from = null, versions = null, defaults = {}, preview = null, dcNote = "", targetActors = [], targetTiles = [], extraMods = [], withDamage = false, withReload = false, notices = [], bonusChips = [], tiers = null, heading = "", vs = null, retarget = null, noRollMode = false, noFail = false }) {
  // the core rework A5: Exhausted is N Banes on all Rolls, a modifier of its own (effects.mjs derivedMods "syn:exh"), no longer a penalty in the Modifier
  const notes = attrKey ? notesFor(actor, attrKey) : [];
  // Notices for one creature (a trigger on that target) go in its tile when several are targeted; the others stay in the Use row.
  const perCreature = targetTiles.length > 1;
  const infoMods = notices.filter(n => n.for && perCreature).map((n, k) => ({ id: `syn:info|${n.for}|${k}`, info: true, ...n }));
  const generalNotices = notices.filter(n => !(n.for && perCreature));
  const ckWin = typeof document !== "undefined" && !versions && !targetTiles.length && !preview && !withDamage && !withReload && globalThis.foundry?.applications?.api?.ApplicationV2?.prototype?.render;
  // v0.0.653 (the Check window in option D's look): it lists the rules that don't apply too, with why (a click counts one anyway, as the roll dialog)
  const mods = [...modifierList(actor, traits, targetActors, from, ckWin ? { withDropped: true } : {}), ...extraMods, ...infoMods];
  if (ckWin) {
    const { openCheckRoll } = await import("./checkwindow.mjs");
    const { rollModes } = await import("./rollinput.mjs"), rm = noRollMode ? { list: [], cur: "" } : rollModes();
    return openCheckRoll({
      title, heading: heading || String(title ?? "").split(":")[0], noFail, rollModes: rm.list, rollMode: rm.cur, vs, canTarget: !!retarget, retarget, baseDc: Number(defaults.dc) || 13,
      actorName: actor?.name ?? "",
      actorImg: actor?.img ?? "",
      attrKey,
      baseMod: Number(actor?.system?.attributes?.[attrKey]) || 0,
      dc: Number(defaults.dc) || 13,
      adj: Number(defaults.mod) || 0,
      adjLabel: defaults.adjLabel ?? "",
      adjDefault: defaults.adjDefault ?? 0,
      dcNote,
      boons: Number(defaults.boons) || 0,
      banes: Number(defaults.banes) || 0,
      favored: !!defaults.favored,
      favoredLabel: defaults.favoredLabel ?? "", favoredWhy: defaults.favoredWhy ?? "",
      doomed: !!defaults.doomed,
      doomedLabel: defaults.doomedLabel ?? "", doomedWhy: defaults.doomedWhy ?? "", bbSource: defaults.bbSource ?? "",
      mods,
      notices: generalNotices,
      notes,
      tiers,
      allowRoutine: !!defaults.allowRoutine,
      isSkillTalent: !!defaults.isSkillTalent
    });
  }
  const notesHtml = notes.length ? `<aside class="usenotes"><div class="unhead">Effects</div><ul>${notes.map(n => `<li><b>${esc(n.title)}</b>${n.title !== n.name ? ` <small>(${esc(n.name)})</small>` : ""}${n.text ? `<div>${esc(n.text)}</div>` : ""}</li>`).join("")}</ul></aside>` : "";
  const ap = versions ? `<div class="apbtns">${versions.map((v, i) => `<label class="apbtn"><input type="radio" name="ap" value="${v.ap}" ${i === 0 ? "checked" : ""}><span>${apIcon(v.ap, defaults.reaction)}</span></label>`).join("")}</div>` : "";
  const chipOf = m => m.info ? `<span class="rnotice" data-tooltip="${esc(m.why ?? "")}"><i class="fa-solid ${esc(m.icon ?? "fa-circle-info")}"></i> ${esc(m.text)}</span>` :
    `<label class="fxchip ${m.banes && !m.boons ? "bane" : "boon"}"><input type="checkbox" name="fx" value="${m.id}" data-b="${m.boons ?? 0}" data-n="${m.banes ?? 0}" ${m.match ? "checked" : ""}><i class="fa-solid fa-chevron-${m.banes && !m.boons ? "down" : "up"}"></i><span>${esc(m.name)}</span><small${m.full ? " hidden" : ""}>${m.boons ? `+${m.boons}` : ""}${m.boons && m.banes ? "/" : ""}${m.banes ? `\u2212${m.banes}` : ""}</small></label>`;
  const chips = mods.map(chipOf).join("");
  // Several targets: a tile for each creature; clicking one shows the modifiers that affect that creature (the first tile: yours, for all).
  const ownerOf = id => { const t = String(id); return t.startsWith("syn:") ? (t.split("|")[1] ?? null) : (t.includes("|") ? t.split("|")[0] : null); };
  let effectsRows;
  if (targetTiles.length > 1) {
    const shared = mods.filter(m => !ownerOf(m.id)), own = u => mods.filter(m => ownerOf(m.id) === u);
    const first = shared.length ? "all" : (targetTiles.find(t => own(t.uuid).length)?.uuid ?? "all");
    const group = (id, list) => `<div class="fxgroup${id === first ? "" : " off"}" data-for="${esc(id)}">${list.length ? list.map(chipOf).join("") : '<span class="hint">Nothing changes this roll for this creature.</span>'}</div>`;
    effectsRows = `<div class="rf-row tilesrow"><span class="rf-label">Targets</span><div class="ttiles${targetTiles.length >= 10 ? " compact" : ""}"><button type="button" class="ttile${first === "all" ? " on" : ""}" data-tg="all" data-name="Yours" aria-label="Your own effects, for every target"><span class="tdots"></span><i class="fa-solid fa-user"></i></button>${targetTiles.map((t, k) => `<button type="button" class="ttile${first === t.uuid ? " on" : ""}" data-tg="${esc(t.uuid)}" data-name="${esc(t.name)}" data-dc="${t.dc}" aria-label="${esc(t.name)}: DC ${t.dc}. Right-click to remove it from the targets"><span class="tdots"></span>${targetTiles.length >= 10 ? `<b class="tabnum">${k + 1}</b>` : `${picHtml(t.img, { framed: true })}${tileNumber(t.name) ? `<span class="tnum">${tileNumber(t.name)}</span>` : ""}`}<span class="ttx" data-rm="${esc(t.uuid)}" aria-label="Remove ${esc(t.name)} from the targets"><i class="fa-solid fa-xmark"></i></span></button>`).join("")}</div></div><div class="tremoved"></div><div class="tcap"></div><div class="fxgroups">${group("all", shared)}${targetTiles.map(t => group(t.uuid, own(t.uuid))).join("")}</div>`;
  } else effectsRows = chips ? `<div class="rf-row"><span class="rf-label">Effects</span>${chips}</div>` : "";
  // Notices: how the roll is made, shown as labels (a Thrown weapon thrown, for example).
  if (generalNotices.length) effectsRows = `<div class="rf-row"><span class="rf-label">Use</span>${generalNotices.map(n => `<span class="rnotice" data-tooltip="${esc(n.why ?? "")}"><i class="fa-solid ${esc(n.icon ?? "fa-circle-info")}"></i> ${esc(n.text)}</span>`).join("")}</div>` + effectsRows;
  const bb = (kind, label, icon, n) =>
    `<button type="button" class="bbchip ${kind === "boons" ? "boon" : "bane"} ${n ? "on" : ""}" data-bb="${kind}"><i class="fa-solid fa-chevron-${icon}"></i><span>${label}</span><b>${n}</b></button><input type="hidden" name="${kind}" value="${n}">`;
  const state = (name, label, cls, icon) =>
    `<label class="fxchip ${cls}"><input type="checkbox" name="${name}" ${(name === "doomed" && defaults.doomed) || (name === "favored" && defaults.favored) ? "checked" : ""}><i class="fa-solid fa-chevron-${icon}"></i><span>${label}</span></label>`;
  const stepChip = (name, label, icon, cls, n) =>
    `<button type="button" class="bbchip ${cls} ${n ? "on" : ""}" data-bb="${name}"><i class="fa-solid fa-chevron-${icon}"></i><span>${label}</span><b>${n}</b></button><input type="hidden" name="${name}" value="${n}">`;
  // v0.0.187: Bonus Damage from effects and passives (Killer's Focus) is a chip: unticked, it isn't added and its effect isn't used up.
  const bonusRow = bonusChips.length ? `<div class="rf-row"><span class="rf-label">Bonus</span>${bonusChips.map(b => `<label class="fxchip boon"><input type="checkbox" name="bonusOn" value="${esc(b.key)}"${b.once ? "" : " checked"}><i class="fa-solid fa-sparkles"></i><span>${esc(b.text)}</span></label>`).join("")}</div>` : "";
  const special = [
    withReload
      ? `<label class="fxchip boon"><input type="checkbox" name="reloadshot"><i class="fa-solid fa-bullseye"></i><span>Reload shot</span></label>`
      : "",
    withDamage
      ? `<span class="bbgroup">${stepChip("empowered", "Empowered", "up", "boon", defaults.empowerN ? 1 : 0)}</span>`
      : "",
    // v0.0.283 (pack chat-cards; book Ch. 4): switching a Lethal Action to Nonlethal (or back) costs a Bane on the roll; the damage message shows the tag
    // v0.0.458 (Lucas, 2026-11-19; book Ch. 4): a Save Action doesn't roll, so its switch gives every creature 1 Boon on its Save instead
    withDamage && defaults.nlKnown
      ? `<label class="fxchip ${defaults.nlSave ? "boon" : "bane"}"><input type="checkbox" name="switchNl"><i class="fa-solid fa-hand-fist"></i><span>${defaults.nonlethal ? "Lethal" : "Nonlethal"} (${defaults.nlSave ? "+1 Boon on each Save" : "1 Bane"})</span></label>`
      : ""
  ]
    .filter(Boolean)
    .join("");
  const chipRow =
    `<div class="rf-row"><span class="rf-label">Roll</span>${state("favored", defaults.favored && defaults.favoredLabel ? defaults.favoredLabel : "Favored", "boon", "up")}${state("doomed", defaults.doomed && defaults.doomedLabel ? defaults.doomedLabel : "Doomed", "bane", "down")}<span class="bbgroup">${bb("boons", "Boons", "up", defaults.boons ?? 0)}${bb("banes", "Banes", "down", defaults.banes ?? 0)}</span></div>` +
    effectsRows + bonusRow +
    (special ? `<div class="rf-row special"><span class="rf-label">Damage</span>${special}</div>` : "") +
    `<input type="hidden" name="forceTier" value="">${withDamage && game.user?.isGM ? `<p class="hint forcehint">For testing (GM): click a Tier to force it.</p>` : ""}`;   // v0.0.760: the GM only, as the roll window's canForce
  return DialogV2.prompt({
    window: { title },
    position: { width: notes.length || preview ? 580 : 380 },
    content: `<div class="twod12 usedlg">${ap}<div class="usepreview"></div><div class="usewrap"><div class="useleft">
      <div class="rollfields"><div class="rf-row"><label class="mini">DC <input class="num" type="number" name="dc" value="${defaults.dc ?? 13}"></label><label class="mini">Modifier <input class="num" type="number" name="mod" value="${defaults.mod ?? 0}">${defaults.adjLabel ? `<input type="hidden" name="adjLabel" value="${esc(defaults.adjLabel)}"><input type="hidden" name="adjDefault" value="${defaults.adjDefault}">` : ""}</label>${dcNote ? `<span class="dcnote">${esc(dcNote)}</span>` : ""}</div>
      ${chipRow}</div></div>${notesHtml}</div></div>`,
    render: (event, dialog) => {
      const root = dialog.element,
        pv = root.querySelector(".usepreview");
      // The target tiles: click one to see (and change) the modifiers that affect that creature.
      const boxesOf = u => [...(root.querySelector(`.fxgroup[data-for="${CSS.escape(u)}"]`)?.querySelectorAll("[name=fx]") ?? [])];
      const sum = list => list.reduce((t, c) => (c.checked ? [t[0] + (Number(c.dataset.b) || 0), t[1] + (Number(c.dataset.n) || 0)] : t), [0, 0]);
      const refreshTiles = () => {
        const [sb, sn] = sum(boxesOf("all"));
        root.querySelectorAll(".ttile").forEach(t => {
          const own = t.dataset.tg === "all" ? [0, 0] : sum(boxesOf(t.dataset.tg));
          t._eff = [sb + own[0], sn + own[1]];
          const d = t.querySelector(".tdots");
          if (d) d.innerHTML = tileDots(...t._eff);
        });
        const on = root.querySelector(".ttile.on"),
          cap = root.querySelector(".tcap");
        if (on && cap) {
          const c =
            on.dataset.tg === "all"
              ? { name: "Yours", detail: "your effects, for every target" }
              : tileCaption(on.dataset.name, on.dataset.dc, ...(on._eff ?? [0, 0]));
          const b = document.createElement("b"),
            sp = document.createElement("span");
          b.textContent = c.name;
          sp.textContent = ` \u00b7 ${c.detail}`;
          cap.replaceChildren(b, sp);
        }
      };
      // v0.0.215 (Lucas, playtest 2): a target can be removed here (the x on its tile): it is not rolled against and is untargeted.
      // v0.0.217 (Lucas: the x still did nothing): one listener on the dialog, in the capture phase, for the x and for a right-click on a tile.
      const removeTile = tile => {
        if (!tile || tile.dataset.tg === "all" || tile.classList.contains("gone")) return;
        const u0 = tile.dataset.tg;
          const left = root.querySelectorAll('.ttile:not([data-tg="all"]):not(.gone)').length;
          if (left <= 1) return ui.notifications.warn("At least one target stays: cancel the Action to use it on nobody.");
          // v0.0.216 (Lucas: "the X does nothing"): the tile's own display beat the hidden attribute; it is now display:none, with an undo chip.
          tile.classList.add("gone"); tile.style.display = "none";
          const box = root.querySelector(".tremoved"), u = u0, group = root.querySelector(`.fxgroup[data-for="${CSS.escape(u)}"]`);
          const chip = document.createElement("span"); chip.className = "trm-chip"; chip.setAttribute("aria-label", "Removed from the targets: click to put it back");
          chip.innerHTML = `<input type="hidden" name="removed" value="${esc(u)}"><i class="fa-solid fa-rotate-left"></i> ${esc(tile.dataset.name ?? "")}`;
          const was = [...(group?.querySelectorAll("[name=fx]") ?? [])].map(c => c.checked);
          group?.querySelectorAll("[name=fx]").forEach(c => { c.checked = false; c.disabled = true; });
          chip.addEventListener("click", e2 => {
            e2.preventDefault(); chip.remove(); tile.classList.remove("gone"); tile.style.display = "";
            group?.querySelectorAll("[name=fx]").forEach((c, k) => { c.disabled = false; c.checked = was[k]; });
            refreshTiles(); root.dispatchEvent(new Event("change", { bubbles: true }));
          });
          if (box) { if (!box.querySelector(".trm-h")) box.insertAdjacentHTML("afterbegin", '<span class="trm-h">Removed:</span>'); box.append(chip); }
          if (tile.classList.contains("on")) root.querySelector('.ttile[data-tg="all"]')?.click();
          refreshTiles(); root.dispatchEvent(new Event("change", { bubbles: true }));
      };
      root.addEventListener("click", ev => { const x = ev.target.closest?.(".ttx"); if (!x) return; ev.preventDefault(); ev.stopPropagation(); removeTile(x.closest(".ttile")); }, true);
      root.addEventListener("contextmenu", ev => { const t = ev.target.closest?.(".ttile"); if (!t || t.dataset.tg === "all") return; ev.preventDefault(); ev.stopPropagation(); removeTile(t); }, true);
      root.querySelectorAll(".ttile").forEach(t =>
        t.addEventListener("click", ev => {
          ev.preventDefault();
          root.querySelectorAll(".ttile").forEach(x => x.classList.toggle("on", x === t));
          root.querySelectorAll(".fxgroup").forEach(g => g.classList.toggle("off", g.dataset.for !== t.dataset.tg));
          refreshTiles();
        })
      );
      root.addEventListener("change", refreshTiles);
      refreshTiles();
      const refresh = () => {
        if (!preview || !pv) return;
        const apNow = root.querySelector("[name=ap]:checked")?.value;
        const html = preview.byAp?.[apNow] ?? preview.byAp?.[Object.keys(preview.byAp ?? {})[0]] ?? "";
        if (pv.dataset.ap !== String(apNow)) {
          pv.innerHTML = html;
          pv.dataset.ap = String(apNow);
        }
        const rf = root.querySelector(".rollfields");
        if (rf) rf.style.display = preview.noTiers?.[apNow] ? "none" : "";
        let boons = Number(root.querySelector("[name=boons]").value) || 0,
          banes = Number(root.querySelector("[name=banes]").value) || 0;
        root.querySelectorAll("[name=fx]:checked").forEach(c => {
          const m = (preview.mods ?? {})[c.value];
          if (m) {
            boons += m.boons;
            banes += m.banes;
          }
        });
        // v0.0.194: each Tier's Avg follows the Bonus chips ticked and the Empowered / Enfeebled chips.
        const on = new Set([...root.querySelectorAll("[name=bonusOn]:checked")].map(c => c.value));
        const step = (Number(root.querySelector("[name=empowered]")?.value) || 0) - (Number(root.querySelector("[name=enfeebled]")?.value) || 0);
        pv.querySelectorAll(".calc[data-avg]").forEach(el => {
          let d = null;
          try { d = JSON.parse(el.dataset.avg); } catch (e) { return; }
          const r = liveAvg(d, on, step);
          el.innerHTML = `Avg ${Math.round(r.avg * 10) / 10}${r.why.length ? ` <small>(with ${esc(r.why.join(", "))})</small>` : ""}`;
        });
        const forced = root.querySelector("[name=forceTier]")?.value ?? "";
        pv.querySelectorAll("tr[data-t]").forEach(tr => tr.classList.toggle("forced", tr.dataset.t === forced));
        const fav = root.querySelector("[name=favored]")?.checked || root.querySelector("[name=reloadshot]")?.checked,
          doo = root.querySelector("[name=doomed]")?.checked;
        if (!preview?.noOdds) updateOdds(
          pv,
          (preview.mod ?? 0) + (Number(root.querySelector("[name=mod]").value) || 0),
          Number(root.querySelector("[name=dc]").value) || 13,
          boons,
          banes,
          fav && doo ? "" : fav ? "favored" : doo ? "doomed" : ""
        );
      };
      if (preview) {
        preview.mods = Object.fromEntries(mods.map(m => [m.id, { boons: m.boons, banes: m.banes }]));
        root.addEventListener("input", refresh);
        root.addEventListener("click", () => setTimeout(refresh, 0));
        root.addEventListener("contextmenu", () => setTimeout(refresh, 0));
        refresh();
      }
      dialog.element.addEventListener("click", ev => {
        const tr = ev.target.closest(".usepreview tr[data-t]");
        const inp = dialog.element.querySelector("[name=forceTier]");
        if (!tr || !inp || !game.user?.isGM) return;
        inp.value = inp.value === tr.dataset.t ? "" : tr.dataset.t;
        dialog.element.querySelectorAll(".usepreview tr[data-t]").forEach(r => r.classList.toggle("forced", r.dataset.t === inp.value));
      });
      dialog.element.querySelectorAll("[data-bb]").forEach(btn => {
        const input = dialog.element.querySelector(`[name=${btn.dataset.bb}]`);
        const set = n => {
          input.value = Math.max(0, n);
          btn.querySelector("b").textContent = input.value;
          btn.classList.toggle("on", Number(input.value) > 0);
        };
        btn.addEventListener("click", ev => {
          ev.preventDefault();
          set(Number(input.value) + 1);
        });
        btn.addEventListener("contextmenu", ev => {
          ev.preventDefault();
          set(Number(input.value) - 1);
        });
      });
    },
    ok: {
      label: "Roll",
      callback: (ev, btn) => {
        const fd = new FormData(btn.form);
        return { ...Object.fromEntries(fd), fx: fd.getAll("fx"), bonusOn: fd.getAll("bonusOn"), removed: fd.getAll("removed") };
      }
    },
    rejectClose: false
  });
}

/** Ask for AP / DC / boons / banes, roll the check and post the action card (damage is rolled from a button). */
const linkedWeaponId = item => item?.getFlag?.("twod12", "weaponId") ?? item?.flags?.twod12?.weaponId ?? "";
export async function useAction(actor, item, opts = {}) {
  // v0.0.748 (Lucas on v0.0.747, no-narration: "I see no way to make a Thrown attack"; book, Chapter 15, Thrown: "can be used in hand or thrown"):
  // the roll dialog's "Dirk, thrown" (its Weapon line, v0.0.986) runs the Action again with the weapon's id and ":throw"; the throw is the player's choice
  if (typeof opts.weaponId === "string") { const th = opts.weaponId.endsWith(":throw"); opts = { ...opts, weaponId: th ? opts.weaponId.slice(0, -6) : opts.weaponId, throwIt: th }; }
  // A Weapon Technique stays locked until 3 Mastery with its weapon (mastery.mjs).
  const lock = techniqueLock(actor, item);
  // v0.0.293 (Lucas: "allow use of actions even if they aren't normally allowed"): from a faded row of the sheet (opts.override) a rule
  // that would refuse the Action is only a warning; true = stop here
  // v0.0.727 (Lucas, sneak-gate: "it is giving me two warnings"): a sheet button already warned ("X: why. Used anyway."), so no second one
  const refuse = msg => { if (!opts.offWarned) ui.notifications.warn(opts.override ? `${msg} Used anyway.` : msg); return !opts.override; };
  // v0.0.440 (Lucas, checklist: Wounding Shot "only warning, never prevent these unless very necessary"): a Requirement, a Frequency-like rule or a
  // locked Technique warns and the Action goes on; only what can't happen at all (a movement while Immobilized or Prone, a Technique without its
  // weapon in hand) still stops it
  // v0.0.460 (Lucas, checklist v0.0.459, warn-only: "remember we are adding them to the Roll Dialog now"): written in the roll dialog's
  // warnings (dlgWarns), not a Foundry notification; a use that skips the dialog still gets the notification (below)
  const earlyWarns = opts._earlyWarns ?? [];
  const warnOnly = msg => { earlyWarns.push(`${msg} Used anyway.`); return false; };
  // v0.1.59 (book, Chapter 10, Magic Outside an Encounter; Lucas: "As proposed"): an Action with a casting time isn't used in an encounter, and a [Spell] with none isn't cast outside one
  if (!opts._earlyWarns && !opts.byItself) {
    const fighting = (await import("./escalation.mjs")).inEncounter(actor);
    if (item.system?.castingTime && fighting) warnOnly(`${item.name} takes ${item.system?.castingTime}: it can't be used during an encounter.`);
    else if (!item.system?.castingTime && !fighting && item.system?.traits?.has?.("spell")) warnOnly(`${item.name} isn't an Out-of-Combat Spell: it can't be cast outside an encounter.`);
  }
  // v0.0.412 (book, Wounding Shot): "You haven't left your square this turn": its Requirement, checked on its turn in a combat (hooks.mjs leftThisTurn)
  const H0 = await import("./hooks.mjs");
  if (H0.needsStayed(item.system?.requirements)) { const H = H0; if ((await H.leftThisTurn(actor)) === true && warnOnly(`${item.name}: ${actor.name} has left their square this turn (its Requirement).`)) return; }
  // the Bestiary's rebuild (2026-11-25; Knife in the Back: "Requirement: the goblin flanks the target"): a setting on the Action (reqFlank), checked
  // against the targeted creature with the flanking rules (flanking.mjs flankingFor); a Requirement only warns
  if (item.system?.reqFlank) {
    try {
      const self = actor.getActiveTokens?.()[0], tgt = [...(game.user?.targets ?? [])][0];
      const F0 = await import("./flanking.mjs");
      if (self && tgt && !(F0.flankingFor(self, tgt, undefined, null, it.traits).flankers ?? []).length && warnOnly(`${item.name}: ${actor.name} doesn't flank ${tgt.name} (its Requirement).`)) return;
    } catch (e) { console.warn("twod12 | flanking requirement", e); }
  }
  if (lock.locked && warnOnly(`${item.name} is locked: ${TECHNIQUE_AT} ${lock.group} Mastery unlocks it (${actor.name} has ${lock.value}).`)) return;
  // v0.0.213 (Lucas): a Weapon Technique is used only with its own weapon, in hand (a Favorite or a macro can still call it).
  if (techniqueState(actor, item) === "unwielded" && refuse(`${item.name} is ${actor.items.get(item.getFlag("twod12", "weaponId"))?.name ?? "its weapon"}'s Weapon Technique: wield it first.`)) return;
  // A Split Action has two modes: choose one (Weapon needs a weapon, Power doesn't), then it is used as an Action of that mode (split.mjs).
  if (item.system.traits?.has?.("split") && !opts.splitMode) {
    const modes = splitModes(item);
    if (modes.length) {
      let mode = modes.includes(opts.mode) ? opts.mode : modes[0];
      if (modes.length > 1 && !modes.includes(opts.mode)) {
        const { pickTwo } = await import("./pickwindow.mjs");   // v0.0.415 (pack CL): was a DialogV2
        const pick = await pickTwo({ title: `${item.name}: ${actor.name}`, text: "Which mode of this Split Action do you use?",
          yes: "Weapon mode", yesTip: "Needs a weapon and rolls your Arms Modifier", no: "Power mode", noTip: "Needs no weapon and rolls your Power Modifier" });
        if (pick !== true && pick !== false) return;
        mode = pick ? "weapon" : "power";
      }
      return useAction(actor, splitView(item, mode), { ...opts, splitMode: mode, _earlyWarns: earlyWarns });
    }
  }
  // v0.0.409 (pack F2; book, Reading an Action): an Art has three Modes: the player picks one each time (the pick window), then it is used as that Mode
  if (!opts.splitMode) {
    const modes = artModes(item);
    if (modes.length) {
      let mode = modes.includes(opts.mode) ? opts.mode : null;
      if (!mode) {
        // v0.0.454 (Lucas, playtest 6, D4): the Art's card opens by what was clicked (artcard.mjs); a Mode's Use button uses it (was a pick window)
        const { openArtCard } = await import("./artcard.mjs");
        // v0.0.885 (Lucas, Ash Cult playtest: Channel Elements at the start of the encounter wasn't "complete"): with waitPick (the start-of-
        // the-encounter list), the answer waits for the Mode picked on the card (its use's result), or nothing once the card closes unused
        let picked = false, done = () => {};
        const answer = opts.waitPick ? new Promise(ok => { done = ok; }) : null;
        const div = await openArtCard(actor, item, (m, ap, o = {}) => { if (!modes.includes(m)) return; picked = true; done(useAction(actor, item, { ...opts, waitPick: false, mode: m, skipDialog: rollsAtOnce(o.shift) })); }, undefined, { freeAp: opts.free ? (Number(opts.ap) || 0) : null });   // v0.0.903 (Lucas: "Open on click"; it was straight to the chat since v0.0.460): the roll window, as from any other stamp
        if (!answer) return;
        if (!div) return undefined;
        const seen = new MutationObserver(() => { if (div.isConnected) return; seen.disconnect(); if (!picked) done(undefined); });
        seen.observe(document.body, { childList: true });
        return await answer;
      }
      return useAction(actor, modeView(item, mode), { ...opts, splitMode: mode, _earlyWarns: earlyWarns });
    }
  }
  // v0.0.870 (Lucas, 2026-12-19: "Add it"): a chosen Version that places no Area (noArea) is used as that Version alone, on its user
  if (item.noAreaAp === undefined && (opts.rdState?.ap ?? opts.quickAp) != null) { const nv = noAreaView(item, opts.rdState?.ap ?? opts.quickAp); if (nv) return useAction(actor, nv, opts); }
  // v0.0.875 (E7, Reach Spell, Weapon Infusion): the Action as its `changesAction` distance and traits rules change it while it is used (its card, the
  // dialog, an Area's placement range, its traits for every rule)
  if (opts.via && !item.viaAction) return useAction(actor, viaView(item, opts.via), opts);   // v0.0.877 (E11): used from another Action's card (action:via)
  if (opts.noMod && !item.noModView) return useAction(actor, noModView(item), opts);   // v0.1.36: @Use[...|mod:no]
  if (!item.changedView) {
    const ch = actionChangesFor(actor, item, { newAction: !(opts.grant || opts.free || (!opts.noGrant && activeGrants(actor, item).length)) }), two = changeChoice(item, ch);
    if (two && opts.otherDistance === undefined) {   // v0.1.22 (the audit, C1-011): the user chooses which Distance this use has (v0.1.36: and its traits)
      const { pickOne } = await import("./pickwindow.mjs"), sq = d => `${String(d).replace(/\s*sq\.?$/i, "").replace(/\s*\/\s*/g, " / ")} sq.`;
      const tr = l => l.map(t => `[${TWOD12.actionTraits[t] ?? t}]`).join(" "), said = [two.gains.length ? `gains ${tr(two.gains)}` : "", two.loses.length ? `loses ${tr(two.loses)}` : ""].filter(Boolean).join(", ");
      const same = two.own === two.other, k = await pickOne(same ? { title: `${item.name}: its traits`, text: `Does ${item.name} change its traits?`, options: [{ k: "other", l: "Change them", sub: `It ${said}` }, { k: "own", l: "Keep its own" }] } : { title: `${item.name}: its Distance`, text: `Which Distance does ${item.name} have?`, options: [{ k: "other", l: sq(two.other), ...(said ? { sub: `It ${said}` } : {}) }, { k: "own", l: sq(two.own), sub: "Its own" }] });
      if (!k) return;
      opts = { ...opts, otherDistance: k === "other" };
    }
    const cv = changedView(item, ch && { ...ch, optional: opts.otherDistance === true }); if (cv) return useAction(actor, cv, opts);
  }
  // v0.1.39 (book, Chapter 10, Heighten): the casting's numbers, from the Heightens chosen in the roll window; a Reaction that Counters opens with those it needs
  if (opts.held && !opts.rdState && counters(item.system?.trigger)) { const { counterPicks } = await import("./counter.mjs"), school = counterPicks(actor, item, opts.held.circle); if (school.length) opts = { ...opts, rdState: { overcast: { school, path: [] } } }; }
  { const picked = (opts.rdState?.overcast?.school ?? []).filter(isHeighten), plain = item.printedRanks ?? item.system?.ranks ?? "";
    const ranks = picked.length ? heightenedRanks(plain, overcastRanks(actor, item, actorMagicRanks(actor)), picked) : plain;
    if (ranks !== (item.system?.ranks ?? "")) return useAction(actor, heightenView(item.unchanged ?? item, ranks, plain), opts); }
  const s = actor.system, it = item.system;
  // v0.0.189 asked for the targets on the map (targeting.mjs) here; v0.0.392 (Lucas) opens the roll dialog instead (its Target button and its DC).
  // v0.0.392 (Lucas: "Remove the target | no target: DC prompt. If you dont have a target, simply open the roll dialog"): the dialog shows
  // "No target" with its DC and a Target button; it is live, so targeting creatures on the map fills it (the chat card keeps its retarget button)
  // An Action that marks the target needs it (targeted).
  // v0.0.393 (Lucas: "can't use them without targets"): no refusal; with nothing targeted the Action marks nobody (the dialog's Target button marks one)
  // A Save Action (the Save trait): you don't roll; each target rolls the Save named on its Vs. line against 11 + your Modifier (Save Actions in the rules).
  const saveAct = !!it.traits?.has?.("save");
  // A Weapon Action needs its weapon before anything else happens (no area to place first, then refused). The same checks run again below.
  if (it.traits?.has?.("weapon") && !item.getFlag("twod12", "weaponId")) {
    const need = ["melee", "ranged"].find(p => it.traits.has(p));
    const ws = weaponsFor(actor, item).filter(w => (!need || hasProp(w, need) || (need === "ranged" && hasProp(w, "thrown"))) && (!it.traits.has("projectile") || hasProp(w, "projectile")));
    if (need && !ws.length) return ui.notifications.warn(it.traits.has("projectile") ? `${item.name} is a Projectile Action: it needs a wielded Projectile weapon (a bow or a crossbow).` : `${item.name} needs a wielded ${need === "melee" ? "Melee" : "Ranged"} weapon.`);
  }
  // v0.0.520 (the cleanup audit, B2-020; book, Gear, Fists): the Basic Attack is never made with the Fists: no weapon in hand, the Fists Basic Action
  if (item.getFlag?.("twod12", "basic") === "basicWeaponAttack" && !item.getFlag("twod12", "weaponId") && !weaponsFor(actor, item).length) return ui.notifications.warn(`${actor.name} holds no weapon: the Basic Attack isn't made with the Fists (use the Fists Basic Action).`);
  let versions = [...it.versions].sort((a, b) => a.ap - b.ap).map(v => fxNow(actor, item, v));   // v0.1.61: the Effects it gives now
  if (!versions.length) return ui.notifications.warn(`${item.name} has no versions yet.`);
  // v0.0.871 (the book, Chapter 2, Toggle): one Version whose Toggle its user has on: it is switched off, at no cost and at any time (no AP, no question)
  if (versions.length === 1 && !opts.free) { try { if (await (await import("./effects.mjs")).toggleOff(actor, versions[0])) return; } catch (e) { console.warn("twod12 | Toggle", e); } }
  // What the Action rolls (Signature, Weapon, Power or an Attribute) and what its damage adds: rollsource.mjs.
  // v0.0.874 (E13, Combat Hallmark's Daily: "When you use your Combat Hallmark, before rolling, choose one"): a useOption rule not used since the last
  // Rest asks once (a pick window; "Not now" keeps it); the choice rides on opts through the restarts and is stamped once the use is paid
  if (!opts.restart && !opts.free && opts.useOption === undefined) {
    const uo = useOptionFor(actor, item);
    const offers = (uo?.options ?? []).filter(o => o !== "apLess" || versions.some(v => apLessOf(v.ap, !!it.reaction) !== (Number(v.ap) || 0)));
    if (offers.length) {
      const { pickOne } = await import("./pickwindow.mjs");
      const k = await pickOne({ title: `${uo.name}: ${item.name}`, text: `What does this use of ${item.name} gain?`, note: "Once a day, before rolling.",
        options: [...offers.map(o => ({ k: o, l: o === "unfailing" ? "It gains Unfailing" : "It costs 1 AP less" })), { k: "none", l: "Not now", sub: "Keep it for later" }] });
      if (!k) return;
      opts = { ...opts, useOption: k === "none" ? "" : k, useOptionKey: uo.key };
    }
  }
  // v0.0.873 (E12, Brutish Grip): a rule lets it roll the Signature Modifier instead (the dialog's Roll buttons; a choice key "signature:body")
  let rollChoices = [];
  try { rollChoices = rollChoicesFor(actor, item); } catch (e) { console.warn("twod12 | roll choices", e); }
  const aimedNow = [...(game.user?.targets ?? [])].map(t => t.actor).filter(Boolean);   // v0.0.939: a choice of another Defense asks the creatures aimed at
  const src = rollSourceFor(actor, item, opts.attrKey ?? "", aimedNow);   // v0.0.874: and an always rule (Combat Hallmark: its rolls and DCs)   // v0.0.520 (B2-046): the Attribute chosen with the roll dialog's other Roll button
  if (item.noModView) src.attrMode = "none";   // v0.1.36: no [Mod] on its damage
  const preAttr = src.attrKey;
  // A granted use (from an Effect such as Double Shot) is free and does not count. v0.0.182: it is used without asking (the roll dialog says so
  // at the top); a normal use with one waiting: Shift-click the use button (opts.noGrant).
  if (!opts.free && !opts.noGrant) {
    // v0.0.269 (Lucas): a ticket or a card's button names its own grant (opts.grantKey); the Action's plain use button takes the first waiting
    const all = activeGrants(actor, item), g = opts.grantKey ? (all.find(x => x.effect.id === opts.grantKey.effectId && x.index === Number(opts.grantKey.index)) ?? all[0]) : all[0];
    if (g) { const { grantOpts } = await import("./freeuse.mjs"), go = grantOpts(g); opts = { ...opts, ...go, ...(go.rdState ? { rdState: { ...(opts.rdState ?? {}), ...go.rdState } } : {}) }; }   // v0.0.294: one pure source (tested)
  }
  // v0.0.938 (book, Chapter 2, A Turn With 0 AP): a creature that started this turn with 0 AP takes no Action, but a 0R Last Gasp. v0.0.951: asked
  // before anything else happens (it came after the Setup: Circling Shot gave its Evade, then was refused)
  const zeroTurn = async () => {
    if (!game.combat?.started || opts.free) return false;
    try { const C = await import("./combat.mjs"); if (!C.zeroApTurn(C.combatantOf(actor), game.combat)) return false; } catch (e) { return false; /* headless */ }
    ui.notifications.warn(`${actor.name} started this turn with 0 AP and can't take an Action.`);
    return true;
  };
  if (!(it.traits.has("lastgasp") && versions.some(v => !(Number(v.ap) > 0))) && (await zeroTurn())) return;
  // An Action that needs a free hand (Handle, "free hand" in its Requirements, such as Reload): with both hands full, offer Release first (v0.0.138).
  if (!opts.noHandle && !(await ensureFreeHand(actor, item))) return;
  const basicKey = item.getFlag?.("twod12", "basic");
  if (!it.reaction && !opts.free && !opts.restart && isOutOfTurn(actor)) {
    const { pickConfirm } = await import("./pickwindow.mjs");   // v0.0.415 (pack CL): was a DialogV2
    const ok = await pickConfirm({ title: `${item.name}: not your turn`, tone: "warn", confirm: "Use it anyway", text: `It is not <b>${esc(actor.name)}</b>'s turn.` });
    if (!ok) return;
  }
  const reqTarget = [...game.user.targets][0] ?? null, reqUser = actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null;
  const reqOpts = { skipHands: true };   // hands: checked above
  // v0.0.772 (P2, C5): the Speed for this use (a rule or a switch that names the Action: "Bulky doesn't apply when they Charge")
  { const { speedFor } = await import("./speedmods.mjs"); reqOpts.speed = speedFor(actor, useFactsOf(actor, item, { basicKey })); }
  if (reqTarget && reqUser) reqOpts.distance = squaresBetween(reqUser, reqTarget);   // Haul: "at least 2 squares away"
  if (reqTarget?.actor) { const { sizeRankAgainst } = await import("./rulequery.mjs"); reqOpts.targetSize = sizeRankAgainst(reqTarget.actor, actor, [...(it.traits ?? [])], { basicKey: basicKey ?? "", item }); }   // v0.0.793 (P4): Foot Combat Harness
  const reqProblem = requirementProblem(it, actor, reqTarget?.actor ?? null, reqOpts);
  if ((reqProblem) && warnOnly(`${actor.name} can't use ${item.name}: it ${reqProblem}.`)) return;
  // v0.0.857 (the Picks, Raven's Beak): "The target is <Condition>": asked of the targeted creature through the facts (target:condition:<id>); only warns
  { const cn = requirementTargetCondition(it), st = cn && reqTarget?.actor ? (CONFIG.statusEffects ?? []).find(s => String(s.id) === cn.toLowerCase().replace(/\s+/g, "-") || String(game.i18n?.localize?.(s.name ?? "") ?? s.name ?? "").toLowerCase() === cn.toLowerCase()) : null;
    if (st) { const { targetMeets } = await import("./rulequery.mjs"); if (!targetMeets(actor, reqTarget.actor, [...(it.traits ?? [])], [`target:condition:${st.id}`]) && warnOnly(`${actor.name} can't use ${item.name}: ${reqTarget.name} isn't ${cn} (its Requirement).`)) return; } }
  // An Action that needs several different creatures (Double Shot: "Two creatures") can't be made against fewer: its Linked Actions would be disrupted.
  // v0.0.393 (Lucas: "Actions are still asking for Targets, and can't use them without targets"): no refusal; the roll dialog shows the creatures
  // targeted (or "No target" with its DC and a Target button)
  // v0.0.224: Break Free is the one Move Action an Immobilized creature can use (and only then).
  const isImmob = hasCore(actor, "forcedMoveLock");
  // v0.0.999 (book, Break Free on an ally): one targeted Immobilized ally within Reach is the one freed; else the user
  // v0.1.0 (Lucas: helping an ally up is Stand's): the same for Stand and a Prone ally
  const helpNeeds = HELPS[basicKey], freed = helpNeeds ? helpedAlly(reqUser, game.user.targets, helpNeeds)?.actor ?? actor : null;
  if ((basicKey === "breakFree" && freed === actor && !isImmob) && refuse(`${actor.name} is not Immobilized. To free an ally, target them within your Reach.`)) return;
  // v0.0.726 (Lucas, checklist v0.0.725): Raise Shield needs a shield in hand; Sneak needs Hide to be holding against someone (its Requirements)
  if (basicKey === "raiseShield" && !(actor.itemTypes?.weapon ?? []).some(w => w.system?.wielded && hasProp(w, "shield")) && refuse(`${actor.name} has no shield in hand.`)) return;
  if (basicKey === "sneak" && !(await import("./hide.mjs")).hidesFromAny(actor.getFlag?.("twod12", "hide")) && refuse(`${actor.name} is not Hidden from any creature: Hide first.`)) return;
  if (((it.traits.has("move") || basicKey === "safeMovement") && basicKey !== "breakFree" && isImmob) && refuse(`${actor.name} is Immobilized and can't move: Break Free (1 AP) first.`)) return;
  // v0.0.532 (Lucas, playtest 11: "Charge [...] should only be Melee"; book, Charge): its Basic Attack is made with a Melee weapon (an NPC: one of
  // its Melee Basic attacks); with none, it can't Charge (refused before its AP are paid)
  if (basicKey === "charge") {
    const { chargeAttacks, chargeNpcAttacks, chargeRefusal } = await import("./weaponrange.mjs");
    const ba = { getFlag: (sc, k) => (k === "basic" ? "basicWeaponAttack" : undefined), system: {} };
    const why = chargeRefusal(actor, chargeAttacks({ weapons: weaponsFor(actor, ba), npcAttacks: chargeNpcAttacks(actor), reach: s.reach ?? 1 }));
    if (why && refuse(why)) return;
  }
  // v0.0.750: Prone's "only Crawl, Stand and Break Free" is its `limits` rule (useBlockedWhy below); cantUseConsumables (a later "can't eat or drink")
  for (const { rule: r, effect: fx } of rulesOfType(actor, "limits")) {
    if (r.cantUseConsumables && it.traits.has("consumable") && refuse(`${actor.name} can't use Consumables (${shortName(fx.name)}).`)) return;
  }
  // v0.0.747 (final-spec 4.6 row 12): a block sees the use's traits, the weapon's mode too (its linked or first held weapon, as the card shows it)
  const blockTraits = (() => { if (!it.traits.has("weapon")) return it.traits; const w = (linkedWeaponId(item) && actor.items.get(linkedWeaponId(item))) || heldFirst(weaponsFor(actor, item)).find(x => x.system?.wielded) || null; const u = w ? weaponUse(w, it.traits, s.reach ?? 1, null) : null; return u?.mode ? new Set([...it.traits, u.mode]) : it.traits; })();
  // v0.0.314 (book, Ch. 8, Staggered (Reactions)): a block about Reactions only warns (v0.0.460); v0.0.525 (B3-022): a use made as a Reaction
  // (opts.asReaction: Judge's 0R) too. v0.1.3 (M9): it is asked of this Reaction ("[Melee] Reactions"), and the block that refuses isn't told it is one
  const blockUse = { item, traits: blockTraits, basicKey }, asRx = !!(it.reaction || opts.asReaction);
  { const why = asRx ? reactionsOffWhy(actor, blockUse) : "";   // v0.0.749 (stage 4): "Staggered: they can't use a Reaction"
    if (why && warnOnly(`${actor.name} can't use ${item.name}. ${why}.`)) return; }
  const blockedNow = version => useBlockedWhy(actor, { ...blockUse, version, reaction: asRx ? null : false });   // E1; v0.0.936: by a spell's Path or School too
  const blockSaid = blockedNow(null);
  if (blockSaid && refuse(`${actor.name} can't use ${item.name}. ${blockSaid}.`)) return;   // v0.0.749 (stage 4): "Immobilized: they can't use [Move] Actions or Evade"
  if ((basicKey === "rally" && (s.atZero || actor.statuses?.has?.("unconscious"))) && refuse(`${actor.name} can't use Steel Yourself while Down or Unconscious.`)) return;
  if (basicKey === "interact") await offerWake(actor, [...game.user.targets]);   // v0.0.176: waking an Unconscious creature (not one that is Down)
  // Setup: what happens before the dice are rolled. Its movement is made first, so the range, cover and Engaged of the roll come from where the creature ends.
  // v0.0.440 (Lucas, checklist: "Setup for Smite triggered before the roll dialog, it needs to be as soon as the message is sent"): with the roll
  // dialog, the Setup runs when Roll is pressed (before the dice); the Action then runs again from where the creature stands, with the dialog's
  // choices and without the dialog (its range, cover and Engaged come from there). Without the dialog (Skip roll dialog, a shortcut) it runs first.
  let setupDone = !!opts.setupDone, stanceRan = !!opts.stanceRan;
  const runSetups = async () => {
    if (String(it.setup ?? "").includes("@Move")) {
      const { runSetup } = await import("./setup.mjs");
      const st = await runSetup(actor, item, actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null);
      return { ok: st.ok, done: st.done, stance: false, disrupted: !!st.disrupted };
    }
    return { ok: true, done: false, stance: false };
  };
  const dialogWillShow = opts.quickAp == null && !(opts.skipDialog && !opts.restart) && !opts.rollAfterPlace
    && (typeof globalThis.__twod12RollDialog === "function" || typeof foundry.applications?.api?.ApplicationV2?.prototype?.render === "function");
  const hasSetupMove = String(it.setup ?? "").includes("@Move");
  const setupLater = !opts.noSetup && !opts.setupRan && dialogWillShow;
  let disrupted = false;   // the audit, X1-001: a Setup it must make was disrupted: the Action is paid for and nothing of it happens
  if (!opts.noSetup && !opts.setupRan && !setupLater) {
    const st = await runSetups();
    if (!st.ok && !st.disrupted) return;
    setupDone = st.done; stanceRan = st.stance; disrupted = !!st.disrupted;
  }
  // v0.0.582 (Lucas, 2026-11-29: the Self trait removed everywhere; book, Chapter 1: "A card with no Target affects only you"): an Action on its user is
  // one whose Distance field is Self, with no Targets and no Area (the book's cards with no Target and no Area get that Distance: cardgen.mjs distanceKey)
  const isSelf = actsOnUser(it) || basicKey in HELPS;   // v0.0.999: Break Free rolls against what holds the creature, never against a target; v0.1.0: Stand rolls nothing   // v0.0.728: Target You (config.mjs actsOnUser)
  const selfToken = actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null;
  // An Action with an Area and a roll: the area is placed first, so the roll is made once for the creatures in it.
  let areaOutcome = null, areaBase = 0;   // areaBase: its Distance with no Carry
  const areaSet = !disrupted && String(it.area ?? "").trim() ? areaConfigOf(it) : null;
  // v0.0.215: versions with their own Area size (Word of Radiance: 2 / 3 Emanation): the version is chosen before the area is placed, and the roll keeps it.
  // v0.0.251 (Lucas): the area is shown and placed for an Action with no roll too (Hallowed Dawn), and the version is picked on a bar
  // v0.0.261 (Consecrated Ground): the rounds of a kept area can be the version's too (3 rounds at 2 AP, 5 at 3 AP)
  // v0.0.397 (Lucas: "When using an area action, only ask to place the area after the action has been confirmed in the roll dialog"; the roll dialog
  // brief of 2026-11-07: the Version buttons and the Place Area button are the dialog's): the dialog opens first, its Version buttons choose the
  // size; Roll places the area, then rolls with the dialog's choices (rollwindow.mjs). The HUD's "Skip roll dialog" and a shortcut keep the old order.
  // v0.0.460 (Lucas, checklist v0.0.459: "Clicking on word of radiance on the token hud places it, then opens the roll dialog"): the HUD passes its
  // Version as rdState ({ ap }), which turned this off; only a run again after the dialog (restart: the area placed) skips it now
  const again = !!opts.again; opts = { ...opts, again: false };   // v0.1.39: read again with a new Heighten, the area still to place
  const deferArea = !!areaSet && (!opts.restart || again) && !opts.skipDialog && opts.quickAp == null && typeof globalThis.__twod12RollDialog !== "function"
    && typeof foundry.applications?.api?.ApplicationV2?.prototype?.render === "function";
  if (!deferArea && areaSet && canvas.ready && canvas.grid?.isSquare && new Set(versions.map(v => `${v.areaSize || areaSet.distance}|${v.areaRounds || areaSet.rounds}`)).size > 1) {
    const { pickBar } = await import("./pickbar.mjs");
    const keep = versions.find(v => v.ap === Number(opts.rdState?.ap));   // v0.0.292: the roll dialog's Place Area keeps its Version
    if (keep) { versions = [keep]; areaSet.distance = keep.areaSize || areaSet.distance; areaSet.rounds = keep.areaRounds || areaSet.rounds; } else {
    const roundsOf = v => (v.areaRounds || areaSet.rounds ? ` · ${v.areaRounds || areaSet.rounds} round${(v.areaRounds || areaSet.rounds) === 1 ? "" : "s"}` : "");
    const pickAp = await pickBar({ icon: "fa-vector-square", text: `<b>${esc(item.name)}</b>: which version?`, options: versions.map(v => ({ id: String(v.ap), label: `${v.ap} AP: ${areaWords(areaSet.shape, v.areaSize || areaSet.distance)}${roundsOf(v)}` })) });
    if (pickAp == null) return;
    versions = versions.filter(v => v.ap === Number(pickAp));
    areaSet.distance = versions[0].areaSize || areaSet.distance;
    areaSet.rounds = versions[0].areaRounds || areaSet.rounds;
    }
  }
  // v0.0.261 (Consecrated Ground): the Zone settings of the Version's effects go on the placed area (its region); those effects are not applied to creatures
  let zoneSkip = new Set();
  if (areaSet) { const zn = await zoneOf(versions); if (zn) { areaSet.zone = { ...zn.zone, area: String(it.area ?? "").trim() }; areaSet.keep = true; zoneSkip = zn.uuids;
    // v0.0.327 (PACK ZONE): the Version's own rounds win; else the Zone's Ends: Time
    const t = zn.zone.ends?.duration; if (!areaSet.rounds && t?.until === "rounds") areaSet.rounds = t.rounds; } }
  const ovPre = opts.rdState?.overcast?.school ?? [];
  if (areaSet && Number(areaSet.rounds) > 0) areaSet.rounds = Number(areaSet.rounds) + stretchCount(ovPre, "echo");
  // a stretch that gives something and names no Tier gives it to every creature the area's Hazardous Terrain affects (Burning Ground's Lingering)
  if (areaSet?.zone) areaSet.zone = withOvercast(areaSet.zone, { echo: stretchCount(ovPre, "echo"), safe: ovPre.includes("safe"), gives: areaStretches(item, opts.rdState?.overcast?.path) });
  if (!deferArea && areaSet && canvas.ready && canvas.grid?.isSquare) {   // no square grid: no placing, rolled as before
    const { startTemplate } = await import("./template.mjs");
    const outcome = {}; areaOutcome = outcome;
    // "within your weapon's maximum range": the range of the weapon it will be used with (v0.0.159).
    let within = Number(areaSet.within ?? it.areaCfg?.within) || 0;
    if (areaSet.withinRange) {
      const w = weaponsFor(actor, item).find(x => hasProp(x, "ranged") && (!it.traits.has("projectile") || hasProp(x, "projectile"))) ?? weaponsFor(actor, item)[0];
      const nums = String(weaponRanges(w, s.reach ?? 1).ranged || "").split("/").map(Number).filter(n => n > 0);
      within = (areaSet.withinRange === "normal" ? nums[0] : areaSet.withinRange === "far" ? nums[1] ?? nums.at(-1) : nums.at(-1)) || within;
    }
    areaBase = within; if (within > 0) within += 2 * stretchCount(ovPre, "carry");
    // v0.0.216 (Lucas): a damaging Action doesn't tick "Affect the creature it is around" by default (Ground Slam); the window still asks.
    const damaging = versions.some(v => ["t1", "t2", "t3"].some(t => (v[t] ?? []).length));
    // v0.0.744 (Burning Ground's 3 AP Difficult Terrain): the Version's AP goes on the placed Zone's context (no card yet); a choice still open: none
    const placeAp = versions.length === 1 ? versions[0].ap : versions.find(v => v.ap === Number(opts.rdState?.ap))?.ap ?? null;
    await startTemplate({ ...areaSet, self: areaSet.self && !damaging, quick: true, within, htSave: saveAct }, { token: selfToken, outcome, act: item.name, actUuid: item.uuid, ranks: it.ranks ?? "", traits: [...it.traits, ...(opts.gainsTrait ? [opts.gainsTrait] : []), ...spellMarks(it.ranks)], ap: placeAp, byItself: !!opts.byItself,
      bane: versions.some(v => (placeAp === null || v.ap === placeAp) && !v.noTiers) });   // v0.0.593 (G4): the bar's title; v0.0.961: does it roll (or ask a Save), to take the Bane of over heads, under feet and empty air
    // v0.0.399 (Lucas: "Placing a burst is unselecting the token"): back on the token layer with the creature's token selected (the HUD follows it)
    try { if (selfToken && !selfToken.controlled && !opts.byItself) { if (canvas.tokens && canvas.tokens.active === false) canvas.tokens.activate?.(); selfToken.control?.({ releaseOthers: true }); } } catch (e) { console.warn("twod12 | reselect", e); }
    if (!outcome.ok) return;
    if (!outcome.count) ui.notifications.info("No creature is in the area.");
  }
  // v0.1.49: the area this use has placed, off the map again, and the earlier Zone it ended back: the use is dropped, stopped, or read again (its area is placed anew)
  const takeAreaBack = async () => {
    const placed = areaOutcome; if (!placed?.region && !placed?.earlier?.length) return;
    areaOutcome = null;
    try {
      const AF = await import("./areafx.mjs");
      if (placed.region && !(await AF.endZoneRegion(placed.region))) return ui.notifications.warn(`${item.name}: its area is still on the map: only the GM can remove it (ask the GM).`);
      await AF.putZonesBack(placed.earlier);
    } catch (e) { console.warn("twod12 | the Area of a use that stopped", e); }
  };
  const drop = async (out = undefined) => { await takeAreaBack(); return out; };   // the use stops before it is paid
  const rollsAtOthers = !isSelf || !!String(it.area ?? "").trim();
  // v0.0.513 (the Hide package) / v0.0.514 (Lucas on v0.0.513: "Targeting through walls is not great, likely make it auto-target all qualifying targets";
  // the crash: the Version isn't chosen yet here): Seek targets by itself the creatures Hidden or Unsensed to you from Hide within 5 (1 AP) or 10
  // squares (2 AP: the HUD's Version, else a question); Hide targets by itself each creature that can't see you or against which you have High Cover
  if ((basicKey === "seek" || basicKey === "hide") && selfToken) {
    const H = await import("./hide.mjs");
    let found = [];
    if (basicKey === "seek") {
      let ap = Number(opts.rdState?.ap) || 0;
      if (!ap && versions.length > 1) {
        const { pickBar } = await import("./pickbar.mjs");
        // Lucas's checklist on v0.0.835 (n811-ask-panel): a hovered option shows its squares on the map (pickbar.mjs, an option's area)
        const TM = await import("./template.mjs"), mine = TM.tokenCells(selfToken);
        const pick = await pickBar({ icon: "fa-eye", text: `<b>${esc(item.name)}</b>: how far?`, options: versions.map(v => ({ id: String(v.ap), label: `${v.ap} AP: ${Number(v.ap) >= 2 ? 10 : 5} squares`, area: TM.emanationCells(mine, Number(v.ap) >= 2 ? 10 : 5) })), cancel: "Cancel" });
        if (pick == null || pick === "") return;
        ap = Number(pick);
      }
      ap ||= Number(versions[0]?.ap) || 1;
      opts.rdState = { ...(opts.rdState ?? {}), ap };
      versions = versions.filter(v => Number(v.ap) === ap);   // its range is chosen: the dialog keeps that Version
      const sq = ap >= 2 ? 10 : 5;
      found = H.seekCandidates(selfToken, sq);
      if (!found.length) return ui.notifications.warn(`No creature is Hidden or Unsensed to ${actor.name} from Hide within ${sq} squares.`);
    } else {
      found = await H.hideCandidates(selfToken);
      if (!found.length) return ui.notifications.warn(`${actor.name} can't Hide: every creature sees ${actor.name} without High Cover.`);
    }
    for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false, groupSelection: true });
    for (const t of found) t.setTarget(true, { releaseOthers: false, groupSelection: true });
  }
  // v0.0.513: a card whose Target line says "(no Line of Effect needed)" (Hide, Seek) reaches creatures behind Total Cover; v0.0.514 (Lucas: "Targeting
  // through wall makes it Doomed because of LoE. Hide has to ignore it"): Hide's and Seek's rolls ignore Senses (their DC is the creature's Instinct DC)
  const noLoENeeded = /\(no Line of Effect needed\)/i.test(String(it.targets ?? "")), senseFree = basicKey === "seek" || basicKey === "hide";
  // v0.1.7 (book, Demoralize and Point Out: "choose how you do it"): the trait this use gains, asked before its roll; it rides on opts through the restarts
  const howTo = rollsAtOthers ? traitChoiceOf(it) : null;
  if (howTo && opts.gainsTrait === undefined) {
    const t = await pickTrait(item, selfToken, howTo.forAllies ? alliesNear(selfToken, 10) : [...game.user.targets], howTo);
    if (!t) return;
    opts = { ...opts, gainsTrait: t === "none" ? "" : t };
    if (t === "none") { if (howTo.forAllies) earlyWarns.push("No ally within 10 squares can see or hear you"); else if (refuse(`${item.name}: ${[...game.user.targets].map(x => x.name).join(", ")} can neither see nor hear ${actor.name}.`)) return; }
  }
  // v0.1.7 (book, Chapter 7, Auditory and Visual; Lucas: "Ok"): a target that can't see ([Visual]) or hear ([Auditory]) the user is left out, an Area's
  // too; with nobody left the Action isn't used. A trait that counts for the allies (Point Out) asks nothing of the target
  let aimed = rollsAtOthers ? [...game.user.targets] : [];
  if (aimed.length && !deferArea && !howTo?.forAllies && !(setupLater && hasSetupMove)) {   // a Setup that moves its user: asked after it
    const asked = [...it.traits, ...(opts.gainsTrait ? [opts.gainsTrait] : [])], rch = await splitReach(asked, selfToken, aimed);
    if (rch.missed.length && !(opts.override && !areaOutcome)) {
      if (!rch.ok.length && !areaOutcome) return void refuse(`${item.name}: ${rch.why.join("; ")}.`);
      for (const t of rch.missed) t.setTarget?.(false, { releaseOthers: false, groupSelection: true });
      aimed = rch.ok;
      ui.notifications.warn(`Not affected: ${rch.why.join("; ")}.`);
    }
  }
  let targetToken = rollsAtOthers ? (aimed[0] ?? null) : selfToken;   // v0.1.34: let: a Reaction may take the target's place (takesTarget)
  const srcAt = a => (rollsAtOthers && !saveAct && rollsLowest(actor, item, a) ? { ...src, lowest: true } : src);   // v0.0.976 (Quick Study): this creature's lowest Defense
  // v0.1.37 (Eclipse: "Power vs. Action DC"): a Reaction's roll is against the DC of the Action it answers (moment.mjs rowState held), whoever is aimed at; 13 when it answers none
  const dcOver = it.vs !== "action" || basicKey === "breakFree" ? null : opts.held?.dc ? { dc: opts.held.dc, note: `Action DC of ${opts.held.name || "the Action"}: ${opts.held.dc}` } : { note: "It answers no Action: DC 13" };
  const dcAt = a => ({ ...computeDC(item, a, preAttr, srcAt(a), actor), ...dcOver });
  let dcInfo = dcAt(rollsAtOthers ? (targetToken?.actor ?? null) : actor);
  // the core rework B11 (book, Chapter 6, Break Free): its Check rolls against the Action DC of what holds the creature (the highest; 13 with none)
  if (basicKey === "breakFree") { const { breakFreeCheck } = await import("./move.mjs"); const bf = breakFreeCheck(actor, freed ?? actor); dcInfo = { dc: bf.dc, vs: "", defense: "", note: `Action DC of what holds ${freed && freed !== actor ? freed.name : "you"}: ${bf.dc}` }; }
  // v0.0.655 (the sheets pass; book, Chapter 6, Assess): a skill Check with Mind or Instinct against the creature's Assess DC (13; 16 rare), adding
  // the user's best points among the skills on its Assess line (assess.mjs assessCheck); no target: DC 13 and a plain Check
  let assessChk = null;
  if (basicKey === "assess") {
    const { assessCheck } = await import("./assess.mjs");
    assessChk = assessCheck(s, targetToken?.actor?.system ?? null, src.attrKey);
    Object.assign(src, { mod: assessChk.mod, label: assessChk.label, chip: assessChk.skill ? `${TWOD12.skills[assessChk.skill].label} ${TWOD12.attributes[assessChk.attr]}` : TWOD12.attributes[assessChk.attr] });
    dcInfo = { dc: assessChk.dc, vs: "", defense: "", note: `Assess DC${targetToken?.actor ? ` (${targetToken.actor.name})` : ""}: ${assessChk.dc}${assessChk.rare ? " (rare)" : ""}` };
  }
  const previewMod = src.mod;
  // Several targets: one roll for all of them, each calculated on its own (see "Several Targets" in the rules).
  const multi = aimed.length > 1 && previewMod !== null;
  const linkedW = item.getFlag("twod12", "weaponId");
  // A Weapon Action with the Melee or Ranged trait needs a weapon with that property.
  const needProp = it.traits.has("weapon") ? ["melee", "ranged"].find(p => it.traits.has(p)) : null;
  const fitting = weaponsFor(actor, item).filter(w => !needProp || hasProp(w, needProp) || (needProp === "ranged" && hasProp(w, "thrown")));   // a Thrown weapon can be thrown for a [Ranged] Action
  // v0.0.444 (Lucas, group 2): the card's own requirement (Darting Blade: a Light weapon). v0.0.453 (Lucas, playtest 6: "dont prevent it. Shows a
  // warning on the Roll dialog"): with no such weapon in hand, the weapons that fit otherwise stay, and the dialog warns
  let needsOk = fitting.filter(w => !it.weaponNeeds || !it.traits.has("weapon") || hasProp(w, it.weaponNeeds));
  // v0.0.460 (Lucas, checklist v0.0.459, g2-darting: "makes the attack with fists"; Darting Blade, Setup: "You draw a Light weapon"): with none
  // in hand, a fitting one carried on you is the Strike's weapon, drawn when Roll is pressed (setupDraw, below)
  let setupDraw = null;
  if (it.weaponNeeds && it.traits.has("weapon") && !linkedW && !needsOk.length) {
    setupDraw = (actor.itemTypes?.weapon ?? []).find(w => weaponWhere(w) === "worn" && hasProp(w, it.weaponNeeds) && (!needProp || hasProp(w, needProp) || (needProp === "ranged" && hasProp(w, "thrown")))) ?? null;
    if (setupDraw) needsOk = [setupDraw];
  }
  const short = []; let reachUp = false;   // v0.1.42 (book, Chapter 10, Counter): a spell 1 Circle above this one: Doomed, and a Tier 3 counts as a Tier 2
  if (opts.held && counters(it.trigger)) { const { counterShort, counterGap, reachesUp } = await import("./counter.mjs"), w = counterShort(actor, item, opts.held.circle); if (w) short.push(w); reachUp = counterGap(item, opts.held.circle) === 1 && reachesUp(item); }   // v0.1.37
  const dlgWarns = [...earlyWarns, ...short];   // v0.0.460: the Requirement, Staggered and locked-Technique warnings too
  if (it.weaponNeeds && it.traits.has("weapon") && !linkedW && !needsOk.length && fitting.length) dlgWarns.push(`${item.name} needs ${(TWOD12.weaponNeeds?.[it.weaponNeeds] ?? it.weaponNeeds).toLowerCase()} in hand`);
  const candidates = needsOk.length ? needsOk : fitting;
  if (needProp && !linkedW && !candidates.length) return ui.notifications.warn(`${item.name} needs a wielded ${needProp === "melee" ? "Melee" : "Ranged"} weapon.`);
  // A Projectile Action needs a Projectile weapon (a bow, a crossbow).
  if (it.traits.has("projectile") && it.traits.has("weapon")) { const shooters = candidates.filter(w => hasProp(w, "projectile")); if (!linkedW && !shooters.length) return ui.notifications.warn(`${item.name} is a Projectile Action: it needs a wielded Projectile weapon (a bow or a crossbow).`); candidates.splice(0, candidates.length, ...shooters); }
  // v0.0.208 (D2): a Firearm Action needs a Firearm (a pistol, a musket); a Firearm is not a Projectile weapon.
  if (it.traits.has("firearm") && it.traits.has("weapon")) { const guns = candidates.filter(w => hasProp(w, "firearm")); if (!linkedW && !guns.length) return ui.notifications.warn(`${item.name} is a Firearm Action: it needs a wielded Firearm (a pistol or a musket).`); candidates.splice(0, candidates.length, ...guns); }
  // v0.0.426 (the audit: from the HUD, with a Dagger and a bow held, the dialog's hands' Banes and range were the Dagger's, then the roll used the
  // bow): the weapon is settled before the dialog: a Projectile Action only from a Projectile weapon, a Firearm Action from a Firearm; asked first when several fit
  // v0.1.25 (Lucas): the sheet's stamp names the one weapon in hand (opts.oneWeapon): settled here the same way, so its window offers the Fists too
  if (!linkedW && (!opts.weaponId || opts.oneWeapon) && it.traits.has("weapon")) {
    delete opts.oneWeapon;   // once: a click on the Weapon line runs the Action again with the use picked
    const fit = it.traits.has("projectile") ? candidates.filter(w => hasProp(w, "projectile")) : it.traits.has("firearm") ? candidates.filter(w => hasProp(w, "firearm")) : candidates;
    const held = heldFirst(fit).filter(w => w.system?.wielded);
    // v0.0.986 (Lucas): the Fists are a choice beside the held weapon while a hand is free (the dialog's Weapon line); the held weapon stays the default
    if (held.length === 1) { opts.weaponId = held[0].id; opts.fistsToo = fit.some(w => isFists(w)); }
    // v0.0.444 (Lucas, group 2: "instead of click -> choose weapon -> roll, it becomes click -> roll"): no "Which weapon?" window; the dialog
    // opens on the main hand's weapon and shows a Roll button for each held weapon that fits (opts.dual; rolldlg.mjs dualHtml)
    else if (held.length > 1) { const ord = mainHandFirst(actor.itemTypes?.weapon ?? [], held); opts.weaponId = ord[0].id; opts.dual = ord.map(w => w.id); }   // v0.0.944: loadout.mjs mainHandFirst
  }
  const previewWeapon = linkedW ? actor.items.get(linkedW) : (candidates.find(w => w.id === opts.weaponId) ?? heldFirst(candidates)[0] ?? null);   // v0.0.208: the hand button's weapon
  // A Weapon Action takes Melee or Ranged from its weapon and how it is used (a Thrown weapon thrown is Ranged), and the weapon's Range
  // for that use, with Reach above 1 added to a melee Range (weaponrange.mjs). Prone, Precise Aim and other effects use the trait.
  const wpnSquares = selfToken && targetToken && targetToken !== selfToken ? squaresBetween(selfToken, targetToken) : null;
  const isAreaAction = !!(String(it.area ?? "").trim() || Number(it.areaCfg?.size) > 0);   // an Area decides who is affected: no weapon Range check
  // v0.0.748: a Thrown weapon the player chose to throw is used as a Ranged weapon (its thrown Range, 1 less [W] on Tiers 2 and 3, it leaves the hand)
  // v0.0.986: a Thrown weapon's use is the player's where the Action's traits name neither; with two held weapons it is the column's toggle (rdState.thr)
  const canThrow = w => hasProp(w, "thrown") && !hasProp(w, "ranged") && !it.traits.has("melee") && !it.traits.has("ranged"), thrownCol = w => (opts.dual ?? []).length > 1 && !!opts.rdState?.thr?.[w?.id] && canThrow(w);
  const throwIt = (!!opts.throwIt || thrownCol(previewWeapon)) && !!previewWeapon && hasProp(previewWeapon, "thrown") && !hasProp(previewWeapon, "ranged") && !it.traits.has("melee");
  const wUse = it.traits.has("weapon") && previewWeapon ? weaponUse(previewWeapon, throwIt ? new Set([...it.traits, "ranged"]) : it.traits, s.reach ?? 1, wpnSquares) : null;
  // v0.0.894 (Lucas, Fight 2: "shouldnt this be -2 because of cover + distance?"; book, Chapter 3, Weapon Range): a Distance written as bands
  // ("4 / 8 / 12": Elemental Blast's Fire Gate, Weapon Infusion (Thrown)) gives the far and maximum bands' Banes with no weapon too; beyond the
  // longest it stays the warning of v0.0.875, never a block
  const bandNums = !wUse && (it.traits.has("power") || it.traits.has("spell")) ? distanceNums(it.distance) : null;
  const bandRange = bandNums && bandNums.length > 1 ? bandNums.join("/") : "", bandsAt = carry => bandNums.map(n => n + 2 * carry).join("/");   // v0.1.42: with that many Carry
  const wKey = previewWeapon ? `${previewWeapon.id}${wUse?.thrown && hasProp(previewWeapon, "thrown") && !hasProp(previewWeapon, "ranged") ? ":throw" : ""}` : undefined;   // a far target is thrown at by itself
  // v0.0.916: the traits of this use, by weapon (w, its weaponUse u), so the roll window's columns read each weapon as the roll itself does
  const useTraitsOf = (w, u) => new Set([...it.traits, ...(opts.gainsTrait ? [opts.gainsTrait] : []), ...(opts.useOption === "unfailing" ? ["unfailing"] : []), ...(u?.mode ? [u.mode] : []), ...(u?.mode === "ranged" && !u.thrown && hasProp(w, "projectile") ? ["projectile"] : []), ...(u?.mode === "ranged" && !u.thrown && hasProp(w, "firearm") ? ["firearm"] : [])]);   // v0.0.208: with a Firearm weapon, a [Firearm] Action   // a Weapon Action with a Projectile weapon is a [Projectile] Action (v0.0.594: trait keys projectile, firearm; the same words as the weapon properties)
  const useTraits = useTraitsOf(previewWeapon, wUse), keptTraits = [...useTraits, ...spellMarks(it.ranks)];   // v0.1.3 (C2): what the card, its damage and its Effects keep of them: the spell's Path and School too
  // v0.0.188: a Weapon Action with a Two-handed weapon also matches "Two-handed weapon" in settings (Heavy Blows); not shown as a trait.
  // v0.0.320 (pack AU part 2): "Attack" in settings = an Action that rolls against another creature (the Elite ladder's 1 Boon on its first attack each round)
  // v0.0.410 (pack F2; book, Setup): with a Setup (its own, or Hallowed Stance's), the Distance and the targets are checked after it: out of range now is a note
  const handMods = [];   // v0.0.412: the hands' Banes (before extraMods is made)
  // v0.0.426 (the audit: any Setup skipped the range check, even after its movement ran or with no movement at all: Darting Blade stabbed 8 squares
  // away): the Distance waits only for a Setup movement still to come (one not run before the dialog, or Hallowed Stance's Advance)
  const withSetup = String(it.setup ?? "").includes("@Move") && !setupDone, setupNotices = [];
  // v0.0.412 (pack F3 part 2; book, Hands, Strung): the Banes of the hand the weapon is in (loadout.mjs handBanes); v0.0.721: Boss Punch skips off-hand Bane
  if (useTraits.has("strike") && it.traits.has("weapon") && previewWeapon && !it.noOffhandBane) {
    try { const hb = handBanes(actor.itemTypes?.weapon ?? [], previewWeapon, isFists(previewWeapon)); if (hb.banes) handMods.push({ id: "syn:hand", name: hb.banes === 3 ? "Strung, the other hand full" : hb.banes === 2 ? "Off hand" : hb.why.startsWith("Fists") ? "Fists, off hand" : "Off hand (Light)", boons: 0, banes: hb.banes, match: true, predicate: hb.why }); } catch (e) { console.warn("twod12 | hands", e); }
  }
  const rollUseOf = (w, tr) => new Set([...tr, ...itemIdMarks(item), ...stretchMarks(opts.rdState?.overcast?.path), ...(it.traits.has("weapon") ? weaponMarks(w) : []), ...(rollsAtOthers && src.kind ? ["__attack"] : [])]);
  const rollUse = rollUseOf(previewWeapon, useTraits);
  const rollSetOf = (w, tr) => rollTraits(rollUseOf(w, tr), src, actionSlugOf(item)), rollSet = rollSetOf(previewWeapon, useTraits);   // v0.1.3 (R10): what a rule about this roll reads (its marks: the name, the Path, the weapon)
  // A ranged weapon: the distance to the target decides the banes (far range 1, maximum range 2).
  let extraMods = [...handMods];
  // v0.0.961 (book, Chapter 3, Over heads and under feet; In empty air): 1 Bane, once, with no name (it adds to Field Banes); on a Save Action it turns around like any Bane of yours
  if (areaOutcome?.bane) extraMods.push({ id: "syn:areaplace", name: areaOutcome.bane, boons: 0, banes: 1, match: true, predicate: "An area over creatures' heads, under their feet or in empty air" });
  const coverNotices = [];   // v0.0.267 (Lucas): a cover level the Action ignores is a notice (the small chip), not a chip to untick
  const rw = previewWeapon?.system;
  const usesReload = it.traits.has("weapon") && rw?.traits?.has?.("reload") && basicKey !== "reload";   // Reload itself is what loads it (v0.0.221)
  // v0.0.453 (Lucas, playtest 6: "dont prevent it. Shows a warning on the Roll dialog"; the warning audit, R3): a rule broken is a warning there
  if (usesReload && rw.unloaded) dlgWarns.push(`${previewWeapon.name} is unloaded: Reload it before using it again`);
  // At-will: each use after the first in a turn has 1 more bane (uses from another Action don't count).
  const atWill = opts.free && !opts.countAtWill ? 0 : atWillUses(actor, item);   // v0.0.224: a Charge's Weapon Attack counts; v0.0.494: At-will [Strike] Actions share one count
  // v0.0.535 (the action economy, Lucas 2026-11-27; book, Chapter 7, Strike): a repeated At-will [Strike] is Doomed (5 Banes, so Boons still meet it:
  // Chapter 1, Five Boons or Banes); another At-will Action keeps 1 Bane a use (roundrules.mjs atWillRepeat)
  const rep = atWillRepeat(atWill, it.traits.has("strike"));
  // v0.0.938 (book, Chapter 3, Climbing): while you climb your Actions are Doomed, but the Climb Action; not for a creature native to it (the Climb Feature)
  if (basicKey !== "climb" && climbDoom(actor)) extraMods.push({ id: "syn:climbing", name: "Climbing (Doomed)", boons: 0, banes: 0, doomed: true, match: true, predicate: "Your Actions are Doomed while you climb, except the Climb Action" });
  if (basicKey === "breakFree") { const n = (await import("./move.mjs")).holderBanes(freed ?? actor); if (n) extraMods.push({ id: "syn:holders", name: `Held by ${n / 2 + 1} creatures`, boons: 0, banes: n, match: true, predicate: "2 Banes for each holder beyond the first" }); }   // v0.1.45
  const tierCap = reachUp ? 2 : 0;   // v0.1.49: the highest Tier this roll can get (0: any)
  if (reachUp) extraMods.push({ id: "syn:reachup", name: "A Circle above yours (Doomed)", boons: 0, banes: 0, doomed: true, match: true, predicate: "The spell's Circle is 1 higher than yours: the roll is Doomed, and a Tier 3 counts as a Tier 2" });
  if (rep.doomed) extraMods.push({ id: "syn:atwill", name: `${atWill + 1}x At-will Strike (Doomed)`, boons: 0, banes: 0, doomed: true, match: true, predicate: "An At-will [Strike] Action used again in the same turn is Doomed (At-will [Strike] Actions share one count)" });
  else if (rep.banes > 0) extraMods.push({ id: "syn:atwill", name: `${atWill + 1}x At-will use`, boons: 0, banes: rep.banes, match: true, predicate: "Each use of an At-will Action after the first in a turn adds 1 bane" });
  // Helper: Roll Dialog notices for Cover-changing effects on attacker (coverLower, buff) and target (coverHigher, debuff) — active when Cover changes, muted/explained when it can't (e.g., no Cover to raise/lower).
  const pushCoverChanges = (cov0, cov, covLow, covHi, tkName = "", forUuid = "") => {
    const tag = tkName ? ` (${tkName})` : "", extra = forUuid ? { for: forUuid, showInDialog: true } : {};
    if (covLow.length) {
      const who = covLow.join(", ");
      if (cov0?.banes && cov.banes < cov0.banes) coverNotices.push({ text: `${who}: ${cov0.label} \u2192 ${cov.label}${tag}`, icon: "fa-shield-halved", active: true, tone: "boon", why: `${who}: ${tkName ? `${tkName}'s ` : ""}Cover counts one level lower`, ...extra });
      else if (cov0?.banes && covHi.length) coverNotices.push({ text: `${who}: \u22121 Cover level${tag}`, icon: "fa-shield-halved", active: true, tone: "boon", why: `${who} lowers Cover by 1 level (offset by ${covHi.join(", ")})`, ...extra });
      else if (!cov0?.banes) coverNotices.push({ text: `${who}: no Cover to lower${tag}`, icon: "fa-shield-halved", active: false, tone: "boon", why: `${who} lowers each target's Cover by 1 level, but ${tkName || "the target"} has no Cover`, ...extra });
    }
    if (covHi.length) {
      const who = covHi.join(", ");
      if (cov0?.banes && cov.banes > cov0.banes) coverNotices.push({ text: `${who}${tag}: ${cov0.label} \u2192 ${cov.label}`, icon: "fa-shield-halved", active: true, tone: "bane", why: `${who}: ${tkName || "the target"}'s Cover counts one level higher, up to High`, ...extra });
      else if (cov0?.banes && cov0.banes < 3 && covLow.length) coverNotices.push({ text: `${who}${tag}: +1 Cover level`, icon: "fa-shield-halved", active: true, tone: "bane", why: `${who} raises ${tkName || "the target"}'s Cover by 1 level (offset by ${covLow.join(", ")})`, ...extra });
      else if (!cov0?.banes) coverNotices.push({ text: `${who}${tag}: no Cover to raise`, icon: "fa-shield-halved", active: false, tone: "bane", why: `${who} raises ${tkName || "the target"}'s Cover by 1 level only when ${tkName || "it"} already has Cover`, ...extra });
      else if (cov0?.banes >= 3) coverNotices.push({ text: `${who}${tag}: already High cover`, icon: "fa-shield-halved", active: false, tone: "bane", why: `${who} raises Cover up to High`, ...extra });
    }
  };
  // v0.0.493 (Lucas playtest): Demoralize and pure sensory/social Actions ("can see or hear you", no Strike/Weapon/Area/Ranged/Melee/Handle) do not take Cover Banes.
  const covBanesOn = coverBanesApply(item, useTraits);
  // v0.0.980 (book, Chapter 1, Save Actions): a [Save] Action has no roll to be Doomed, so a target Hidden to you is a modifier of your side, turned
  // around (its Save is Favored); you Hidden to it can only cancel that, as your other Favored
  const saveSense = (lv, name, why, uuid = "") => ({ id: `syn:hidden${uuid ? `|${uuid}` : ""}`, name: `${lv === "unsensed" ? "Unsensed" : "Hidden"}${uuid ? ` (${name})` : ""}`, boons: 0, banes: 0, doomed: true, match: true, predicate: `You perceive ${name} as ${lv === "unsensed" ? "Unsensed" : "Hidden"}: ${why}` });
  const saveSenseYou = (lv, name, why, uuid = "") => ({ id: `syn:hidden-you${uuid ? `|${uuid}` : ""}`, name: `${lv === "hidden" ? "Hidden" : "Unsensed"} to it${uuid ? ` (${name})` : ""}`, boons: 0, banes: 0, favored: true, match: true, predicate: `${name} perceives you as ${lv === "hidden" ? "Hidden" : "Unsensed"}: ${why}` });
  // Several targets: for each creature, its DC, its cover, how you perceive it and it perceives you, and the range to it.
  // v0.1.47: Cover against one creature, with what lowers, raises or ignores it, and the Banes it leaves; read again when a cancelled stretch no longer ignores it
  const coverOn = (tk, many) => {
    const ta = tk.actor, cov0 = areaOutcome?.cover?.[tk.id] ?? (selfToken && String(it.targets ?? "").trim() ? coverBetween(selfToken, tk) : null);   // an area: cover from its Point of Origin
    const covLow = [...ignoredBy(actor, "coverLower", rollSet, ta), ...coverLoweredOn(ta, actor, rollSet)], covHi = ta ? ignoredBy(ta, "coverHigher", new Set()) : [];   // v0.0.863 (E3): and the target's own
    const cov = covBanesOn ? adjustCover(cov0, { lower: covLow.length, higher: covHi.length }) : { ...(cov0 ?? {}), banes: 0 };
    const covIgn = cov?.banes ? coverIgnored(actor, ["", "low", "medium", "high"][cov.banes] ?? "", rollSet, opts.grant?.effect?.id ?? null, actionSlugOf(item), ta) : [];   // v0.0.266 (Aim): a cover level the Action ignores; v0.0.270: a grant's own use only
    // v0.0.301 (PACK BB; Ch. 3 Cover): Low 1 and Medium 2 Field Banes; High cover makes the roll Doomed (and gives no Field Banes): with several targets, on that creature's row
    const high = !covIgn.length && cov?.banes >= 3, up = covHi.length && cov?.banes > (cov0?.banes ?? 0) ? ` (${covHi.join(", ")})` : "";
    const mod = !cov?.banes || covIgn.length || (high && many) ? null
      : high ? { id: "syn:cover", name: "High cover (Doomed)", boons: 0, banes: 0, doomed: true, bb: "field", match: true, predicate: `${coverWhy(cov)}${up}: High cover makes the roll Doomed (and gives no Field Banes)` }
        : { id: many ? `syn:cover|${ta.uuid}` : "syn:cover", name: `${cov.label}${many ? ` (${tk.name})` : ""}`, boons: 0, banes: cov.banes, bb: "field", match: true, predicate: `${many ? `Against ${tk.name}: ` : ""}${coverWhy(cov)}${up}` };
    return { cov0, cov, covLow, covHi, covIgn, high, mod };
  };
  /** v0.1.49: the Range Banes against one creature, with what lowers them: { band, mod }. from: what the Distance belongs to ("Longbow: Range 8 / 16"). */
  const rangeOn = (tk, bands, from, many, less = ignoredBy(actor, "rangeBane", rollSet, tk.actor)) => {
    const band = rangeBand(squaresBetween(selfToken, tk), bands), rb = rangeBanesLeft(band, less);
    return { band, mod: rb ? { id: many ? `syn:range|${tk.actor.uuid}` : "syn:range", name: `${band.label}${many ? ` (${tk.name})` : ""}${rb < band.banes ? `, ${less[0]}` : ""}`, boons: 0, banes: rb, match: true, predicate: from } : null };
  };
  const distanceFrom = bands => `${item.name ?? "This Action"}: Distance ${String(bands).split("/").join(" / ")} sq.`;
  const perT = [];
  if (multi) {
    const skipped = [];
    for (const tk of aimed) {
      const a = tk.actor;
      if (!a || tk.id === selfToken?.id && !areaSet?.self && !areaOutcome?.took) continue;   // v0.1.24: a placed area took its creatures (its "You too", a Burst over the user): the user is one of them
      const row = { token: tk, uuid: tk.document?.uuid ?? tk.uuid, name: tk.name, actor: a, actorUuid: a.uuid, dcInfo: dcAt(a), favored: false, doomed: false, note: [] };
      const { cov0, cov, covLow, covHi, covIgn, high, mod: covMod } = coverOn(tk, true);
      if (cov0?.noLoE && !noLoENeeded) { skipped.push(`${tk.name}: no Line of Effect`); continue; }
      // v0.0.186, the "Ignore a Bane" rules of the creature's effects and passives (Long Draw, Steady Nerves, Sharpshooter): the names of what ignores each rule; v0.1.3 (R10): against this creature
      const lessRange = ignoredBy(actor, "rangeBane", rollSet, a), noEngagedTarget = ignoredBy(actor, "engagedTarget", rollSet, a);
      if (covBanesOn) pushCoverChanges(cov0, cov, covLow, covHi, tk.name, a.uuid);
      if (cov?.banes && covIgn.length) coverNotices.push({ text: `${cov.label} ignored`, icon: "fa-shield-halved", active: true, tone: "boon", why: `${covIgn.join(", ")}: ${cov.label} gives no Bane against ${tk.name}`, for: a.uuid, showInDialog: true });
      else if (high) { row.doomed = true; row.note.push({ text: "High cover", cls: "bane" }); }
      else if (covMod) extraMods.push(covMod);
      if (it.area && selfToken) {   // v0.0.292 (PACK ROLL-DIALOG): an Area ignores Senses (Ch. 7): Hidden and Obscured show as n/a
        const pv = perceive(selfToken, tk, { loe: !cov?.noLoE }), lv = pv.level === "clear" ? "" : pv.level;
        if (lv === "hidden" || lv === "unsensed") extraMods.push({ id: `syn:hidden-na|${a.uuid}`, name: lv === "hidden" ? "Hidden" : "Unsensed", boons: 0, banes: 1, match: false, naWhy: "an Area ignores Senses", predicate: `You perceive ${tk.name} as ${lv === "hidden" ? "Hidden" : "Unsensed"}` });
        else if (lv === "obscured") extraMods.push({ id: `syn:obscured-na|${a.uuid}`, name: "Obscured", boons: 0, banes: 1, bb: "field", match: false, naWhy: "an Area ignores Senses", predicate: `You perceive ${tk.name} as Obscured` });
      }
      if (!it.area && !senseFree && selfToken) {
        const pv = perceive(selfToken, tk, { loe: !cov?.noLoE }), seenT = pv.level === "clear" ? "" : pv.level;
        if (seenT === "unsensed") { skipped.push(`${tk.name}: Unsensed`); continue; }
        if (seenT === "obscured") extraMods.push({ id: `syn:obscured|${a.uuid}`, name: `Obscured (${tk.name})`, boons: 0, banes: 1, bb: "field", match: true, predicate: `You perceive ${tk.name} as Obscured: ${pv.why}` });
        if (seenT === "hidden") { row.doomed = true; row.note.push({ text: "Hidden", cls: "bane" }); if (saveAct) extraMods.push(saveSense("hidden", tk.name, pv.why, a.uuid)); }
        const pm = perceive(tk, selfToken, { loe: !coverBetween(tk, selfToken)?.noLoE }), mineT = pm.level === "clear" ? "" : pm.level;
        const gain = youGain(seenT, mineT, allyOf(actor, a));   // v0.0.410 (book, Senses): only when it perceives you worse than you perceive it
        if (gain === "boon") extraMods.push({ id: `syn:obscured-you|${a.uuid}`, name: `Obscured by ${tk.name}`, boons: 1, banes: 0, bb: "field", match: true, predicate: `${tk.name} perceives you as Obscured: ${pm.why}` });
        if (gain === "favored") { row.favored = true; row.note.push({ text: `${mineT === "hidden" ? "Hidden" : "Unsensed"} to it`, cls: "boon" }); if (saveAct) extraMods.push(saveSenseYou(mineT, tk.name, pm.why, a.uuid)); }
      }
      if (bandRange && selfToken && !isAreaAction) {   // v0.0.894: a banded Distance with no weapon (out of range: the warning, not a skip)
        const bands = bandsAt(stretchCount(ovPre, "carry")), { mod } = rangeOn(tk, bands, distanceFrom(bands), true, lessRange);
        if (mod) extraMods.push(mod);
      }
      if (wUse?.range && selfToken && !isAreaAction) {
        const { band, mod } = rangeOn(tk, wUse.range, `${previewWeapon.name}: Range ${wUse.range}`, true, lessRange);   // "Ignore a Bane: one range Bane less" (Long Draw): far range 0, maximum range 1
        if (band?.out && !withSetup) { skipped.push(`${tk.name}: out of range (${band.squares} squares, maximum ${band.max})`); continue; }
        if (mod) extraMods.push(mod);
        if (wUse.long && band?.squares <= 1) extraMods.push({ id: `syn:long|${a.uuid}`, name: `Long weapon, adjacent (${tk.name})`, boons: 0, banes: 1, bb: "field", match: true, predicate: `${previewWeapon.name} is Long: 1 Bane (Field) against adjacent creatures` });
      }
      if (useTraits.has("melee") && selfToken) { const fm = flankingMod(selfToken, tk, { tag: a.uuid, na: true, drawn: setupDraw, traits: rollSet }); if (fm) extraMods.push(fm); }   // v0.0.302: no Flanking shows why (n/a)
      if (useTraits.has("ranged") && !isAreaAction && !noEngagedTarget.length && engagedWithOther(tk, selfToken))   // v0.0.584 (Lucas): an Area Action takes no Bane for a target Engaged with another
        extraMods.push({
          id: `syn:engaged-target|${a.uuid}`,
          name: `Engaged with ${engagedWith(tk).filter(t => (t.document?.id ?? t.id) !== (selfToken.document?.id ?? selfToken.id)).map(t => t.name).join(", ") || "another"} (${tk.name})`,
          boons: 0,
          banes: 1,
          bb: "field",
          match: true,
          predicate: `${tk.name} is Engaged with a creature other than you: shooting at them is harder`
        });
      perT.push(row);
    }
    const labels = uniqueLabels(perT.map(p => p.name));
    perT.forEach((p, n) => { p.label = labels[n]; });
    // v0.0.726 (Lucas, Take the Opening against two Orcs out of Reach: "why ... an error?"): one notice, not two
    if (!perT.length) return ui.notifications.warn(`${item.name} has no creature it can affect${skipped.length ? `: ${skipped.join("; ")}` : ""}.`);
    if (skipped.length) ui.notifications.warn(`Not affected: ${skipped.join("; ")}.`);
  }
  // Line of Effect and Cover: lines from the center of your square to the four corners of the target's space.
  let seen = "", seenWhy = "", outOfRange = "";   // how you perceive the target (the GM's Obscured / Hidden / Unsensed statuses); [Area] Actions ignore Senses
  if (!multi && rollsAtOthers && targetToken && selfToken && String(it.targets ?? "").trim()) {
    const { cov0, cov, covLow, covHi, covIgn, mod: covMod } = coverOn(targetToken, false);
    if (cov?.noLoE && !noLoENeeded) {
      dlgWarns.push(`No Line of Effect to ${targetToken.name}: all four corners are blocked`);   // v0.0.453 (R3): a warning in the dialog (it was a stop, or the GM's window)
    } else if (covBanesOn) {
      pushCoverChanges(cov0, cov, covLow, covHi, targetToken.name);
      if (cov?.banes) {
        if (covIgn.length) coverNotices.push({ text: `${cov.label} ignored`, icon: "fa-shield-halved", active: true, tone: "boon", why: `${covIgn.join(", ")}: ${cov.label} gives no Bane` });
        else extraMods.push(covMod);
      }
    }
    if (!it.area && !senseFree) { const pv = perceive(selfToken, targetToken, { loe: !cov?.noLoE }); seen = pv.level === "clear" ? "" : pv.level; seenWhy = pv.why; }
    else { const pv = perceive(selfToken, targetToken, { loe: !cov?.noLoE }), lv = pv.level === "clear" ? "" : pv.level;   // v0.0.292: an Area ignores Senses (n/a)
      if (lv && lv !== "clear") extraMods.push({ id: `syn:${lv === "obscured" ? "obscured" : "hidden"}-na`, name: lv === "hidden" ? "Hidden" : lv === "unsensed" ? "Unsensed" : "Obscured", boons: 0, banes: 1, ...(lv === "obscured" ? { bb: "field" } : {}), match: false, naWhy: senseFree ? `${basicKey === "hide" ? "Hide" : "Seek"} ignores Senses` : "an Area ignores Senses", predicate: `You perceive ${targetToken.name} as ${lv}` }); }
    if (seen === "unsensed") dlgWarns.push(`${targetToken.name} is Unsensed: they can't be targeted (${saveAct ? "their Save is Favored" : "the roll is Doomed"})`);   // v0.0.453 (R3)
    if (seen === "obscured") extraMods.push({ id: "syn:obscured", name: "Target is Obscured", full: true, boons: 0, banes: 1, bb: "field", match: true, predicate: `You perceive the target as Obscured: ${seenWhy}` });
    if (aimed.length > 1 && !noLoENeeded) {
      for (const tk of aimed.slice(1)) {
        const c2 = areaOutcome?.cover?.[tk.id] ?? coverBetween(selfToken, tk);
        if (c2?.noLoE) dlgWarns.push(`No Line of Effect to ${tk.name}: all four corners are blocked`);
      }
    }
  }
  // How your target perceives you: Obscured gives 1 boon; Hidden or Unsensed make the Action Empowered.
  let mine = "", mineWhy = "";
  if (!multi && rollsAtOthers && !it.area && !senseFree && targetToken) {
    if (selfToken) { const pv = perceive(targetToken, selfToken, { loe: !coverBetween(targetToken, selfToken)?.noLoE }); mine = pv.level === "clear" ? "" : pv.level; mineWhy = pv.why; }
    else mine = perceptionOf(actor);
  }
  // the audit, R2-016 (book, Chapter 2, Against a creature): the ally a Break Free frees is a target like any other, though the roll has a set DC
  const helped = freed && freed !== actor ? freed : null, soloVs = rollsAtOthers && targetToken?.actor ? [targetToken.actor] : helped ? [helped] : [];
  if (helped) extraMods.push(...senseModsVs(actor, helped));
  const gainYou = youGain(seen, mine, !!targetToken?.actor && allyOf(actor, targetToken.actor));   // the audit, R2-016: never against a willing ally
  if (gainYou === "boon") extraMods.push({ id: "syn:obscured-you", name: "Obscured", full: true, boons: 1, banes: 0, bb: "field", match: true, predicate: `Your target perceives you as Obscured: ${mineWhy || "status"}` });
  const unseenYou = gainYou === "favored";   // v0.0.410 (book, Senses): only when it perceives you worse than you perceive it, never against a creature Hidden to you
  if (saveAct && !multi && (seen === "hidden" || seen === "unsensed")) extraMods.push(saveSense(seen, targetToken.name, seenWhy));
  if (saveAct && unseenYou) extraMods.push(saveSenseYou(mine, targetToken?.name ?? "Your target", mineWhy || "status"));
  // v0.0.875 (Lucas, 2026-12-19: "Build with the warning"): a Power or [Spell] Action (no weapon) with a Distance in squares: a target beyond its
  // longest is a warning (the dialog's and a notification), never a block
  if (!wUse && selfToken && targetToken && targetToken !== selfToken && !multi && rollsAtOthers && !isAreaAction && (it.traits.has("power") || it.traits.has("spell"))) {
    const dn0 = distanceNums(it.distance), carryAdd = 2 * stretchCount(ovPre, "carry"), dn = dn0 ? dn0.map(n => n + carryAdd) : null, sq = squaresBetween(selfToken, targetToken);
    if (dn && Number.isFinite(sq) && sq > Math.max(...dn)) { const w = `${targetToken.name} is out of range: ${sq} squares away, the Distance is ${dn.join(" / ")} sq.`; dlgWarns.push(w); if (opts.skipDialog) ui.notifications.warn(w); }
  }
  if (bandRange && selfToken && targetToken && targetToken !== selfToken && !multi && rollsAtOthers && !isAreaAction) {   // v0.0.894: a banded Distance with no weapon
    const effBand = bandsAt(stretchCount(ovPre, "carry")), { mod } = rangeOn(targetToken, effBand, distanceFrom(effBand), false);
    if (mod) extraMods.push(mod);
  }
  if (wUse?.range && selfToken && targetToken && !multi && rollsAtOthers && !isAreaAction) {
    const band = rangeBand(squaresBetween(selfToken, targetToken), wUse.range);
    if (band?.out && withSetup) setupNotices.push({ text: `Out of range now: the Setup first`, icon: "fa-person-walking-arrow-right", why: `${targetToken.name} is ${band.squares} squares away (the maximum is ${band.max}). The Distance is checked after the Setup: if no valid target is in range then, the rest of the Action doesn't happen and its cost is still paid.` });
    else if (band?.out) { outOfRange = `out of range (${band.squares} sq., the maximum is ${band.max}${wUse.thrown ? ", thrown" : ""})`; ui.notifications.warn(`${targetToken.name} is out of range: ${band.squares} squares away, the maximum is ${band.max}${wUse.thrown ? " (thrown)" : ""}.`); }
  }
  // v0.0.916 (Lucas, 2026-12-22: "if i get a bonus with dirk but not shield, how would it show up?"): what the map gives one weapon's use against one
  // target (its Range, Long, Flanking, Engaged), asked for the roll's weapon here and for each column of the roll window
  const fieldModsOf = (w, u, tr) => {
    const out = [], one = !multi && rollsAtOthers && !!selfToken && !!targetToken;
    const set = rollSetOf(w, tr), against = multi ? perT.map(p => p.actor) : targetToken?.actor ?? null;   // v0.1.3 (R10): whom an "ignore" rule is asked about
    if (u?.range && one && !isAreaAction) {
      const { band, mod } = rangeOn(targetToken, u.range, `${w.name}: Range ${u.range}`, false, ignoredBy(actor, "rangeBane", set, against));
      if (mod && !band.out) out.push(mod);
      if (u.long && band && band.squares <= 1) out.push({ id: "syn:long", name: "Long weapon, adjacent", boons: 0, banes: 1, bb: "field", match: true, predicate: `${w.name} is Long: 1 Bane (Field) against adjacent creatures` });
    }
    // Ranged Combat While Engaged: a [Ranged] Action (a ranged Weapon Action, or any Action with the Ranged trait) while you are Engaged has 2 banes; against an Engaged creature, 1 bane (v0.0.169).
    // v0.0.407 (Stage 0 in Foundry; book, Chapter 3): while you are Engaged it is Doomed (roundrules.mjs ENGAGED_RANGED_DOOMED); "Ignore a Bane" (the Engaged Banes) still takes it away.
    // Flanking: [Melee] Actions gain a Field Boon for each other ally that flanks the target (the cancels first, then up to 2).
    if (tr.has("melee") && !multi && rollsAtOthers && selfToken && targetToken) { const fm = flankingMod(selfToken, targetToken, { na: true, drawn: w === setupDraw ? setupDraw : null, traits: set }); if (fm) out.push(fm); }   // v0.0.302: no Flanking shows why (n/a)
    if (tr.has("ranged") && selfToken) {
      // v0.0.428: an Interrupt on "would enter a square adjacent to you" (Snap Shot) is rolled before the mover enters: it doesn't Engage you
      const engagedNow = opts.notEngagedBy ? engagedWith(selfToken).some(t => (t.document?.uuid ?? t.uuid) !== opts.notEngagedBy) : isEngaged(selfToken);
      // v0.0.520 (the cleanup audit, B3-025): a card that says it isn't Doomed for being Engaged (the setting engagedOk: Drawing Light)
      if (engagedNow && !it.engagedOk && !ignoredBy(actor, "engagedSelf", set, against).length) out.push(ENGAGED_RANGED_DOOMED
        ? { id: "syn:engaged", name: "You are Engaged (Doomed)", boons: 0, banes: 0, doomed: true, match: true, predicate: "A [Ranged] Action while you are Engaged is Doomed" }
        : { id: "syn:engaged", name: `You are Engaged (${ENGAGED_RANGED_BANES} Banes)`, boons: 0, banes: ENGAGED_RANGED_BANES, match: true, predicate: "Using a [Ranged] Action while you are Engaged is hard" });
      if (!multi && rollsAtOthers && targetToken && !isAreaAction && !ignoredBy(actor, "engagedTarget", set, against).length && engagedWithOther(targetToken, selfToken))   // "Ignore a Bane" (Sharpshooter: [Projectile] Actions); v0.0.584: not for an Area Action
        out.push({
          id: "syn:engaged-target",
          // v0.0.478 (Lucas's checklist, doomed-counts-five: it read as a second "Engaged" beside "You are Engaged"): it names whom the target is Engaged with
          name: `Engaged with ${engagedWith(targetToken).filter(t => (t.document?.id ?? t.id) !== (selfToken.document?.id ?? selfToken.id)).map(t => t.name).join(", ") || "another"}`,
          boons: 0,
          banes: 1,
          bb: "field",
          match: true,
          predicate: `${targetToken.name} is Engaged with a creature other than you: shooting at them is harder`
        });
    }
    return out;
  };
  extraMods.push(...fieldModsOf(previewWeapon, wUse, useTraits));
  if (opts.boons || opts.banes) extraMods.push({ id: "syn:granted", name: opts.label ?? "Granted use", boons: opts.boons ?? 0, banes: opts.banes ?? 0, match: true, predicate: "From the Action that allowed this use" });
  if (opts.excludeTargets?.length && targetToken && opts.excludeTargets.includes(targetToken.document?.uuid)) dlgWarns.push(`${targetToken.name} was already a target: the card asks for a different creature`);   // v0.0.453 (R3)
  // v0.0.494 (Playtest 8 Pass 1): Demoralize makes the target immune to your Demoralize until the end of the encounter (EoE).
  if (basicKey === "demoralize") {
    for (const tk of aimed) {
      const tu = tk?.document?.uuid ?? tk?.uuid ?? "";
      if (tu && demoralizedTarget(actor, tu)) dlgWarns.push(`${tk.name} is already immune to your Demoralize this encounter (EoE)`);
    }
  }
  // What makes the roll Doomed or Empowered, shown on the option itself ("Target is Hidden (Doomed)") (the tests' old dialog)
  const doomReason = doomStatus(actor) || (seen === "hidden" ? "Target is Hidden" : seen === "unsensed" ? "Target is Unsensed" : "");
  // Empowered and Enfeebled: what gives them, and the one value that counts (the highest of each; the Enfeebled value is taken from the Empowered one).
  const newAction = !(opts.grant || opts.free);   // v0.0.951: endArmed ends the last Action's Effects once this use is paid: the window leaves them out
  const rolledNow = () => (rollsAtOthers ? aimed.map(t => t.actor).filter(Boolean) : []);   // v0.1.3 (C13): for a rule that asks who the Action targets (action:targets)
  const stepsAt = ap => {   // v0.0.186: the target, for "only against my marked target"; v0.1.3: the AP, for "Actions of 2 AP or more"
    const x = damageSteps(actor, rollTraits(rollUse, src, actionSlugOf(item)), rollsAtOthers ? (aimed[0]?.actor ?? null) : null, { newAction, targets: rolledNow(), ap });
    if (opts.empowered) x.empowered.push({ name: opts.label ?? "this Action", n: stepOf(opts.empowered) });
    return x;
  };
  let steps = stepsAt(versions.length === 1 ? versions[0].ap : null);
  const stepSources = [...steps.empowered.map(x => `${x.name}: Empowered ${x.n}`), ...steps.enfeebled.map(x => `${x.name}: Enfeebled ${x.n}`)];
  // What will add to this roll's damage or trigger when it lands, shown in the dialog so the player knows: effects with bonus damage ("Divine Surge: +1d8 Holy") and abilities that trigger ("Profane Judgment").
  // core rework batch 3: class lines on Basic Attack (Sworn Blade, Steady Draw)
  const basicLineHooks = actionLineRules(actor, item, previewWeapon ?? null);   // v0.0.763: any Action's card lines
  // v0.0.678 (E8, Low Blow): a basicLine rule's againOf: that Feature's once-a-round damage again on this Basic Action, on another target that was
  // Bloodied or Strained before the roll (its state now: the damage isn't dealt yet)
  const againNames = new Set(basicLineHooks.map(h => String(h.rule.secondUseOf ?? "").toLowerCase()).filter(Boolean));
  // v0.0.686 (the audit, A4): the target's state each rule asks (its gate's target state: Low Blow's "Bloodied or Strained before"), not a fixed one
  const againState = new Map(basicLineHooks.filter(h => h.rule.secondUseOf).map(h => [String(h.rule.secondUseOf).toLowerCase(), lineState(h.rule)]));
  const againFor = ta => (againNames.size && ta ? (once, name) => againAllowed({ againNames, name, targetUuid: ta.uuid, targetHurt: stateMet(againState.get(String(name ?? "").toLowerCase()), ta.system ?? {}), firstTargets: onceTargets(actor, once), secondUsed: onceBlocked(actor, `${once}#2`) }) : null);
  const dlgTraits = rollTraits(rollUse, src, actionSlugOf(item));
  // the extra damage a Version of this AP may deal: { key: { b, tiers } }
  const bonusSeenAt = ap => {
    const seenB = new Map();
    for (const t of [1, 2, 3]) for (const b of collectBonuses(actor, dlgTraits, t, { target: rollsAtOthers ? (aimed[0]?.actor ?? null) : null, targets: rolledNow(), mod: src.mod, newAction, ap, again: againFor(rollsAtOthers ? aimed[0]?.actor : null) })) { const bk = `${b.effect}|${b.dmgKey ?? b.dmg}|${b.sub}|${b.text}`; if (!seenB.has(bk)) seenB.set(bk, { b, tiers: [] }); seenB.get(bk).tiers.push(t); }
    return seenB;
  };
  const dmgSubs = new Set();
  for (const v of versions) for (const tk of ["t1", "t2", "t3"]) for (const inst of v[tk] ?? []) { if ((inst.useW || inst.useD) && previewWeapon?.system?.subtype) dmgSubs.add(previewWeapon.system.subtype); if (inst.subtype) dmgSubs.add(inst.subtype); }
  for (const v of versions) for (const { b } of bonusSeenAt(v.ap).values()) if (b.sub && b.sub !== "W") dmgSubs.add(b.sub);
  const bonusChipsAt = ap => [...bonusSeenAt(ap).entries()].filter(([, { b }]) => !b.once).map(   // v0.0.710: a once-a-round extra is chosen after the roll, on the card
    ([key, { b, tiers }]) => ({ key, text: `${b.effect}: ${b.dmg ? `+${b.dmg}${b.sub ? ` ${TWOD12.subtypes[b.sub === "W" ? previewWeapon?.system?.subtype ?? "" : b.sub] ?? ""}` : ""}` : b.text}${tiers.length < 3 ? ` (Tier ${tiers.join(", ")})` : ""}`, why: `${b.hover || "This effect adds to the damage of this roll."} Untick it to leave it out (its effect isn't used up).`, once: !!b.once }));   // v0.0.679: a once-a-round one starts unticked
  const aimedStrained = aimed.some(t => t.actor?.system?.strained);
  // playtest 24 (heartfire-heat): the stacks' heat dice this Action will take (blood.mjs bloodOnUse runs after the card), for the Tier lines
  let bloodPv = { release: 0, heat: 0 };
  try { bloodPv = bloodPreview(actor, item); } catch (e) { console.warn("twod12 | blood preview", e); }
  const steadyPreview = aimedStrained ? basicLineHooks.filter(h => Number(h.rule?.extraDice) > 0 && lineState(h.rule) === "strainedBefore").map(h => ({ pool: "B", useW: false, wCount: 1, useD: true, dCount: Math.max(1, Number(h.rule.extraDice) || 1), dice: "", useAt: false, subtype: "", source: h.item?.name || "1[D] more" })) : [];
  for (const h of basicLineHooks) {
    if (Number(h.rule.extraDice) > 0 && lineState(h.rule) === "strainedBefore" && aimedStrained) {
      setupNotices.push({ text: `${h.item.name}: +${Math.max(1, Number(h.rule.extraDice) || 1)}[D] on a Tier ${Number(h.rule.extraDiceTier) || 3} (target is Strained)`, icon: "fa-bullseye", active: true, tone: "boon", why: "Against a target already Strained when you roll, your Basic Attack deals extra [D] on a Tier 3." });
    }
    if (lineState(h.rule) === "strained" && h.rule.line && !h.rule.spendForDice) {
      const clean = String(h.rule.line).replace(/@[A-Za-z]+\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/@[A-Za-z]+\[([^\]]*)\]/g, "$1").replace(/\.+$/, "").trim();
      setupNotices.push({ text: `${h.item.name}: Strained — ${clean || "extra effect"}`, icon: "fa-arrows-left-right", active: aimedStrained, tone: "boon", why: `When your Basic Attack damages a Strained target: ${clean || h.rule.line}.` });
    }
  }
  const extraNotices = [...versions.filter(v => spendMatters(actor, v)).map(v => ({ text: `${spendWords(v)} spent first`, active: true, why: "It is paid with the AP, before the roll: what it gives counts only what is left." })), ...setupNotices,
    ...triggerNotices(actor, multi ? perT.map(p => p.actor) : rollsAtOthers && targetToken?.actor ? [targetToken.actor] : [], dmgSubs, dlgTraits),
    ...coverNotices
  ];
  // v0.0.196: a shortcut (the Evade key) uses a no-roll version at once, without the dialog.
  // v0.0.654 (Lucas on v0.0.653, Shake Off: "Too many clicks, make it just open the roll dialog directly"): an Action whose one Version makes no
  // roll and runs a roll of its own on use (a chip written with onuse) is used at once: its card is posted and that roll's window opens
  const rollsOnUse = v => !!v?.noTiers && /@\w+\[[^\]]*\|\s*onuse\s*(?:\||\])/i.test(String(v.effects ?? ""));
  if (opts.quickAp == null && !opts.restart && versions.length === 1 && rollsOnUse(versions[0])) opts = { ...opts, quickAp: versions[0].ap };
  const quick = opts.quickAp != null && versions.find(v => v.ap === Number(opts.quickAp))?.noTiers;
  // v0.0.292 (PACK ROLL-DIALOG; brief foundry/mockups/roll-dialog-brief.md): an Action that rolls against a Defense opens the new roll dialog
  // (rollwindow.mjs); a Save Action and an Action with no roll keep the old one (known gap: Checks, Saves, Linked Actions).
  // v0.0.293 (Lucas: Reactions and Opportunity Attack still had the old window): every Action used here opens it, Save Actions and Versions with no roll too
  const rdUse = !quick
    && (typeof globalThis.__twod12RollDialog === "function" || typeof foundry.applications?.api?.ApplicationV2?.prototype?.render === "function");   // (the tests answer it through __twod12RollDialog)
  let rdData = null;
  // v0.0.460: with no dialog to show them (a quick 0-cost use, the HUD's Skip roll dialog), the warnings are Foundry's notifications as before
  if ((!rdUse || (!!opts.skipDialog && !opts.restart)) && dlgWarns.length && !opts.restart) for (const w of dlgWarns) ui.notifications.warn(w);
  if (rdUse) {
    const { rollDialogInput, modChips, markTheirs } = await import("./rollinput.mjs"), { askAction } = await import("./rollwindow.mjs"), { splitMods, showVersion } = await import("./rolldlg.mjs");
    const partsFor = async (v, pw = previewWeapon, thrown = !!wUse?.thrown) => {   // v0.0.444: pw, a weapon of the dual columns
      const fxNameOf = async k => Promise.all((v.fx?.[k] ?? []).map(async x => ({ name: (await fromUuid(x.uuid))?.name ?? "?" })));
      const fxn = { all: await fxNameOf("all"), t1: await fxNameOf("t1"), t2: await fxNameOf("t2"), t3: await fxNameOf("t3") };
      const fxNames = list => list.map(x => `<span class="fxname">${esc(x.name)}</span>`).join(", ");
      const cardCtx = { item, weapon: pw, isWeapon: modOnWeapon(src, useTraits), attrMode: src.attrMode, attrVal: src.kind ? (Number(src.mod) || 0) : 0 };
      const ruleCtx = v.diceRule ? { escalation: Number(actor.system?.escalation) || 0, profane: !!(rollsAtOthers && targetToken && isProfaneFor(actor, targetToken)), more: false } : null;   // v0.0.440
      const mk = await attackModelParts({ it, item, version: v, weapon: pw, cardCtx, fxn, fxNames, areaSize: v.areaSize || areaSet?.distance, chip: src.chip, ruleCtx, extraT3: steadyPreview, extraTiers: bloodTiers(bloodPv, v), thrown });   // playtest 24 (heartfire-heat): the heat dice on the Tier lines
      // v0.0.648 (the roll dialog, option D, step 4): when a dice rule really changes the dice here (Judged / Profane: d6s become d8s), which Tiers
      // it changes: the same parts without it, compared Tier by Tier; the dialog draws a line under "The damage" and a tag on those Tiers
      let diceBy = null;
      if (ruleCtx?.profane) {
        const mk0 = await attackModelParts({ it, item, version: v, weapon: pw, cardCtx, fxn, fxNames, areaSize: v.areaSize || areaSet?.distance, chip: src.chip, ruleCtx: { ...ruleCtx, profane: false }, extraT3: steadyPreview, extraTiers: bloodTiers(bloodPv, v), thrown });
        const changed = [1, 2, 3].filter(n => JSON.stringify(mk.outcomes?.[n] ?? null) !== JSON.stringify(mk0.outcomes?.[n] ?? null));
        if (changed.length) diceBy = { name: isJudgedBy(actor, targetToken) ? "Judged" : "Profane", target: targetToken.name, tiers: changed };
      }
      return { tiers: mk.outcomes, crit: v.critical ? await enrich(v.critical, item) : "", effects: mk.effectsHtml, diceBy, setup: it.setup ? await enrich(setupFor(it.setup, setupDone), item) : "" };
    };
    const { effectiveSurge: preEffSurge } = await import("./hooks.mjs");
    const preSurge = preEffSurge(actor, item, versions[0], { basicKey: basicKey ?? "" }).cost;
    let inp = await rollDialogInput({ actor, item, versions, src, useTraits, dlgTraits, previewWeapon, multi, perT, aimed, targetToken, helped, rollsAtOthers, isSelf, areaSet, areaOutcome, extraMods, forVersion: ap => ({ steps: stepsAt(ap), bonusSeen: bonusSeenAt(ap) }), newAction, usesReload,
      saveAct, setupPending: setupLater && hasSetupMove, notices: [...extraNotices], warns: dlgWarns, opts, dcInfo, seen, seenWhy, mine, unseenYou, outOfRange, talentMods: talentModsFor(actor, item), partsFor, surgeCost: preSurge });
    if (tierCap) inp.tierCap = tierCap;
    // v0.0.444 (group 2; Lucas: "it shows buttons for each weapon to use"): two held weapons fit: a column for each (its Distance, its Tiers, its
    // hand's Banes) and a Roll button for each; the dialog is the main hand's, the other's Roll runs the Action again with that weapon at once
    // v0.0.520 (the cleanup audit, B2-046; book, Chapter 1: an Action with more than one Attribute trait: you choose which to roll): a Roll button for each
    // v0.0.812 (book, Chapter 1, Save Actions: "with two Attribute traits, the one you choose"): a [Save] Action offers the pick too; it sets the DC
    if (src.kind === "attribute" || src.choice) {
      const keys = ["body", "mind", "appeal", "instinct"].filter(k => it.traits.has(k)), cur = src.choice ?? src.attrKey;
      // v0.0.873 (E12): with a rollChoice rule, one Roll button more for each Defense the Action lists ("Signature vs. Body")
      const list = [...(src.always ? [] : keys).map(k => ({ key: k, label: TWOD12.attributes[k] ?? k, mod: Number(s.attributes?.[k]) || 0 })),
        ...(rollChoices.includes("signature") ? listedDefenses(it).map(k => ({ key: signatureChoiceKey(k), label: `Signature${k ? ` vs. ${TWOD12.attributes[k] ?? k}` : ""}`, mod: Number(s.signatureMod) || 0 })) : [])];
      if (list.length > 1) inp.attrs = { current: cur, list: [...list.filter(x => x.key === cur), ...list.filter(x => x.key !== cur)] };
    }
    // v0.0.939 (book, Chapter 19): "Roll · vs. Instinct DC" beside the Action's own Roll (one for each weapon that fits), while its rule holds for every target
    const others = saveAct ? [] : rollAgainstFor(actor, item, aimed.map(t => t.actor));
    if (others.length) inp.against = { current: src.against ? againstKey(src.against) : "", list: others.map(d => ({ key: againstKey(d), label: rollAgainstW(d) })) };
    // v0.0.916 (Lucas: "Build C and 1"): each column's own Boons and Banes: what counts with some of the weapons and not with all of them sits under
    // its weapon and leaves the ledger (rolldlg.mjs dualHtml, splitMods); with several targets, a creature's own stay in its block
    const splitColumns = (cols, ap) => {
      const tActors = !multi && rollsAtOthers && targetToken?.actor ? [targetToken.actor] : [];
      const lists = cols.map(({ w, u }) => { const tr = useTraitsOf(w, u); return modChips([...modifierList(actor, rollTraits(rollUseOf(w, tr), src, actionSlugOf(item)), tActors, null, { withDropped: true, newAction, ap }), ...fieldModsOf(w, u, tr)], inp.creatures, !!multi); });
      if (saveAct) for (const l of lists) markTheirs(actor, l);
      const { apart, own } = splitMods(lists);
      return { apart, mods: own };
    };
    // why a use can't reach the target, or ""
    const outOfUse = u => { const max = u.range ? rangeEnds(String(u.range)).max : 0; return Number.isFinite(wpnSquares) && rollsAtOthers && !isAreaAction && max && wpnSquares > max ? `${targetToken?.name ?? "the target"} out of range (${String(u.range).split("/").join(" / ")})` : ""; };
    if ((opts.dual ?? []).length > 1 && it.traits.has("weapon") && !linkedW) {
      try {
        const all = actor.itemTypes?.weapon ?? [], ws = opts.dual.map(id => actor.items.get(id)).filter(Boolean);
        const strike = useTraits.has("strike") || it.traits.has("strike");
        const cols = [], uses = [];
        for (const w of ws) {
          const as = p => weaponUse(w, p ? new Set([...it.traits, p]) : it.traits, s.reach ?? 1, wpnSquares), u = as(thrownCol(w) ? "ranged" : ""), max = u.range ? rangeEnds(String(u.range)).max : 0;
          const useOut = canThrow(w) && as("ranged").mode ? { hand: outOfUse(as("melee")), throw: outOfUse(as("ranged")) } : null;
          const out = !u.mode ? `${w.name} can't make this Action` : Number.isFinite(wpnSquares) && rollsAtOthers && !isAreaAction && max && wpnSquares > max ? `${targetToken?.name ?? "The target"} out of range (${u.range})` : "";
          const banes = [];
          if (strike) {
            const hb = handBanes(all, w, isFists(w));
            if (hb.banes) banes.push({ id: "syn:hand", n: hb.banes, text: hb.banes === 3 ? "Strung, the other hand full" : hb.banes === 2 ? "Off hand" : "Off hand (Light)" });
            if (hasProp(w, "twohanded") && (Number(w.system?.hands) || 1) < 2) banes.push({ id: "syn:onehand", n: 3, text: "Two-handed weapon in one hand" });
          }
          const tiers = {};
          for (const v of versions) if (!v.noTiers) tiers[v.ap] = (await partsFor(v, w, !!u.thrown)).tiers;
          cols.push({ id: w.id, name: w.name, hand: (HAND_LABEL[handOf(all, w.id)] ?? "").toLowerCase(), mode: u.mode, thrown: !!u.thrown, dist: u.range ? `${u.thrown ? "thrown " : ""}${u.range}` : "", ...(useOut ? { useOut } : {}), out, banes, tiers });
          uses.push({ w, u, col: cols.at(-1) });
        }
        if (cols.length > 1) {
          inp.dual = { current: previewWeapon?.id ?? cols[0].id, weapons: cols };
          for (const [ap, x] of Object.entries(inp.byVersion)) x.dual = splitColumns(uses, Number(ap));
          inp = showVersion(inp, inp.ap);
        }
      } catch (e) { console.warn("twod12 | the dual columns", e); }
    }
    // v0.0.986 (Lucas, 2026-12-25; book, Chapter 15, Thrown and Fists): one held weapon: its use in hand, thrown (a Thrown weapon that isn't Ranged),
    // and the Fists while a hand is free are the dialog's Weapon line (rolldlg.mjs useLineHtml), each only where the Action's traits allow it. A
    // click runs the Action again with that use; one Roll rolls it. It replaces v0.0.748's two columns with a Roll button each
    if (!inp.dual && it.traits.has("weapon") && !linkedW && previewWeapon) {
      const fists = opts.fistsToo ? candidates.find(w => isFists(w)) : null, main = isFists(previewWeapon) ? (opts.fistsToo ? heldFirst(candidates).find(w => w.system?.wielded && !isFists(w)) : null) : previewWeapon;
      if (main) {
        const r = weaponRanges(main, s.reach ?? 1), two = canThrow(main), list = [];
        const add = (w, key, tr, label, say) => {
          const u = weaponUse(w, tr, s.reach ?? 1, wpnSquares);
          if (u.mode) list.push({ key, label, say, dist: u.range ? `${u.thrown ? "Thrown " : ""}${String(u.range).split("/").join(" / ")}` : "", out: outOfUse(u) });
        };
        add(main, wUse?.thrown && !two && main === previewWeapon ? wKey : main.id, two ? new Set([...it.traits, "melee"]) : it.traits, main.name, main.name);
        if (two && r.ranged) add(main, `${main.id}:throw`, new Set([...it.traits, "ranged"]), `${main.name}, thrown`, `${main.name}, thrown \u00b7 leaves your hand`);
        if (fists) add(fists, fists.id, it.traits, fists.name, fists.name);
        if (list.length > 1) inp.uses = { current: wKey, list };
      }
    }
    // v0.0.398 (Lucas): live: false: the targets change only with the dialog's Target button
    rdData = await askAction({ inp, state: opts.rdState ?? null, live: false, card: () => item.sheet?.render(true), skip: (!!opts.skipDialog && !opts.restart) || !!opts.rollAfterPlace });   // v0.0.376: the HUD's Skip roll dialog; v0.0.397: Roll placed the area: roll at once
    if (!rdData || rdData.restart) await takeAreaBack();
    if (!rdData) return;
    // v0.0.870: the dialog chose a Version that places no Area: run again as it (noAreaView), with the dialog's choices, rolled at once
    if (areaSet && item.noAreaAp === undefined && noAreaView(item, rdData.ap ?? rdData.state?.ap)) { await takeAreaBack(); return useAction(actor, item, { ...opts, rdState: { ...(rdData.state ?? {}), ap: Number(rdData.ap ?? rdData.state?.ap) }, restart: true, noHandle: true, weaponId: rdData.weaponId ?? wKey ?? opts.weaponId, attrKey: rdData.attrKey ?? opts.attrKey, rollAfterPlace: true }); }
    // v0.0.532 (Lucas, playtest 11, Judge: "if I just target while the dialog is opened, without clicking on 'Target' on the roll dialog, it targets
    // correctly but the chat card still says Grave Wisp"): the dialog keeps the creatures it opened on (v0.0.398, live: false), but the Action is
    // resolved on the creatures targeted when Roll is pressed (Judge's mark went there): targets changed on the map run it again on them, at once,
    // with the same choices, so the card names the creature the Action was resolved against
    if (!disrupted && !rdData.restart && rollsAtOthers && !isAreaAction && !senseFree && targetsChanged(aimed, [...(game.user?.targets ?? [])])) return useAction(actor, item, { ...opts, rdState: rdData.state, restart: true, noSetup: opts.noSetup || opts.setupRan, setupRan: !!opts.setupRan, noHandle: true, weaponId: rdData.weaponId ?? wKey ?? opts.weaponId, attrKey: rdData.attrKey ?? opts.attrKey, rollAfterPlace: true });
    // v0.0.440: Roll was pressed (or Roll placing the area): the Setup now; after its movement the Action runs again from the new square
    if (setupLater && (!rdData.restart || rdData.rollAfter)) {
      const st = await runSetups();
      if (!st.ok && !st.disrupted) return drop();
      disrupted = !!st.disrupted;
      if (st.done && !disrupted) { await takeAreaBack(); return useAction(actor, item, { ...opts, rdState: rdData.state, restart: true, noSetup: true, setupRan: true, setupDone: true, stanceRan: st.stance, noHandle: true, weaponId: rdData.weaponId ?? wKey ?? opts.weaponId, attrKey: rdData.attrKey ?? opts.attrKey, rollAfterPlace: true }); }
    }
    // the targets changed on the map, or the area is placed again: the Action runs again with the same choices (no hands or turn question again;
    // v0.0.440: a Setup not made yet still comes when Roll is pressed)
    if (rdData.restart && !disrupted) return useAction(actor, item, { ...opts, rdState: rdData.state, restart: true, again: !!rdData.again, noSetup: opts.noSetup || opts.setupRan, setupRan: !!opts.setupRan || (setupLater && !!rdData.rollAfter), noHandle: true, weaponId: rdData.weaponId ?? wKey ?? opts.weaponId, attrKey: rdData.attrKey ?? opts.attrKey, rollAfterPlace: !!rdData.rollAfter });
  }
  const data = quick ? { ap: String(opts.quickAp), fx: [], bonusOn: [], boons: 0, banes: 0, mod: 0, dc: 13, empowered: 0, enfeebled: 0 } : rdData ? rdData : await askRoll(actor, {   // v0.0.439: only the tests reach this (no ApplicationV2.render): the old dialog, now without its preview
    title: item.name,
    attrKey: preAttr,
    traits: rollTraits(rollUse, src, actionSlugOf(item)),
    versions,
    defaults: {
      doomedLabel: doomReason ? `${doomReason} (Doomed)` : undefined,
      empowerN: topStep(steps.empowered),
      enfeebleN: topStep(steps.enfeebled),
      dc: opts.noTargetDc ?? dcInfo.dc,
      reaction: it.reaction,
      nlKnown: true, nlSave: saveAct, nonlethal: it.traits.has("nonlethal"),   // v0.0.458: a Save Action has the switch too
      favored: unseenYou,
      favoredLabel: unseenYou ? `${mine === "hidden" ? "Hidden" : "Unsensed"} (Favored)` : undefined,
      empowerWhy: stepSources.join(", "),
      doomed: seen === "hidden" || seen === "unsensed" || !!doomStatus(actor),
      doomedWhy: doomStatus(actor)
        ? `${doomStatus(actor)}: all your Rolls are Doomed`
        : seen === "hidden"
            ? `Hidden: you only perceive the target by ${seenWhy}`
            : seen === "unsensed"
              ? "Unsensed: you don't perceive the target"
              : undefined
    },
    dcNote: multi ? perT.map(p => `${p.name} DC ${p.dcInfo.dc}`).join(" \u00b7 ") : dcInfo.note,
    targetActors: multi ? perT.map(p => p.actor) : soloVs,
    targetTiles: multi ? perT.map(p => ({ uuid: p.actorUuid, name: p.label, img: tokenPic(p.token) || (p.actor.img ?? ""), dc: p.dcInfo.dc })) : [],
    extraMods,
    notices: [...(opts.grant ? [{ text: `Granted use: ${String(opts.grant.effect?.name ?? opts.label ?? "").replace(/\s*\(.*\)\s*$/, "")}, ${opts.grant.grant?.ap ? `${opts.grant.grant.ap} AP` : "free"}${opts.grant.grant?.boons ? `, ${opts.grant.grant.boons} Boon${opts.grant.grant.boons === 1 ? "" : "s"}` : ""}${opts.grant.grant?.banes ? `, ${opts.grant.grant.banes} Bane${opts.grant.grant.banes === 1 ? "" : "s"}` : ""} (${Math.max(0, (opts.grant.grant?.left ?? 1) - 1)} left after this)`, icon: "fa-gift", why: "A use another Action gave you: it doesn't count toward this Action's Frequency or the 3 Strikes of your turn. For a normal use, close this and Shift-click the use button." }] : []), ...extraNotices, ...(opts.splitMode ? [SPLIT_LABEL[opts.splitMode] ? { text: `Split: ${SPLIT_LABEL[opts.splitMode]}`, icon: "fa-code-branch", why: "A Split Action is used as an Action of the mode you chose (Weapon or Power)." } : { text: `Mode: ${opts.splitMode}`, icon: "fa-shapes", why: "An Art is used in the Mode you chose." }] : []), ...(wUse?.thrown && wUse.mode === "ranged" ? [{ text: `Thrown: Ranged, Range ${wUse.range.split("/").join(" / ")}`, icon: "fa-person-rifle", why: `${previewWeapon?.name} is thrown: a Ranged Action with its Thrown Range (the target is beyond its melee Range, or the Action is Ranged). It leaves your hand.` }] : [])],
    withDamage: true,
    withReload: usesReload,
    bonusChips: bonusChipsAt(versions.length === 1 ? versions[0].ap : null)
  });
  const bonusKey = b => `${b.effect}|${b.dmgKey ?? b.dmg}|${b.sub}|${b.text}`;   // v0.0.678 (E3): a [Boons] damage keyed by its written dice
  if (!data) return drop();
  if (disrupted) data.ap ??= data.state?.ap;
  steps = stepsAt(Number(data.ap));   // v0.1.3: what the Version chosen gives
  const bonusOff = new Set(bonusChipsAt(Number(data.ap)).map(c => c.key).filter(k => !(data.bonusOn ?? []).includes(k)));
  // v0.0.215: targets removed in the dialog are left out (and untargeted).
  if (multi && data.removed?.length) {
    const gone = new Set(data.removed);
    for (const p of perT.filter(x => gone.has(x.actorUuid))) { try { p.token.setTarget(false, { releaseOthers: false, groupSelection: true }); } catch (e) { /* gone */ } }
    perT.splice(0, perT.length, ...perT.filter(x => !gone.has(x.actorUuid)));
    aimed = aimed.filter(t => !gone.has(t.actor?.uuid));   // v0.1.49: a cancelled stretch asks who is left out of those still aimed at
    if (!perT.length) return drop(ui.notifications.warn(`${item.name} has no target left.`));
  }
  // The step the damage uses: the two chips (Empowered and Enfeebled; the player can change them, they start at the highest value that effects and conditions give).
  const reloadShot = data.reloadshot === "on";
  // v0.0.407 (book, Chapter 8; Lucas, 2026-11-13): Empowered has no value (on: 1) and Enfeebled is gone (its old values are ignored)
  const damageStep = (Math.trunc(Number(data.empowered)) || 0) > 0 ? 1 : 0;   // v0.0.582: a Reload Shot adds 1[D] in the damage (reloadExtraD), not Empowered's die
  const talentMods = talentModsFor(actor, item);
  let version = applyTalentMods(versions.find(v => v.ap === Number(data.ap)), talentMods), plain = version;   // plain: with no stretch
  let stretches = (data.overcast?.path ?? []).map(p => ({ tiers: p.tiers ?? [], gives: p.gives ?? "" })).filter(p => p.gives && p.tiers.length);   // v0.0.945: what a chosen stretch gives is written on its Tiers
  version = withStretches(version, stretches);
  // v0.0.264 (Lucas): a Grant's "On [a result], the card says [line]" goes on the granted use's card rows (freeuse.mjs withGrantLine)
  if (opts.grant?.grant) { version = withGrantLine(version, opts.grant.grant); plain = withGrantLine(plain, opts.grant.grant); }
  if (basicKey === "crawl" && version.ap >= 2 && (await import("./speedmods.mjs")).basicSpeed(actor, "crawl") < 5) ui.notifications.warn(`${actor.name}'s Speed is under 5: Crawl moves 3 squares only with Speed 5 or higher (use the 1 AP version).`);
  // v0.1.3 (C5): a block by the AP ("They can't use Actions of 3 AP or more") knows it once the Version is chosen
  if (!blockSaid) { const why = blockedNow(version) || (basicKey === "safeMovement" ? await (await import("./move.mjs")).evadeTooShort(actor, item, version.effects) : ""); if (why && refuse(`${actor.name} can't use ${item.name}. ${why}.`)) return drop(); }
  const apCost = opts.free ? (opts.ap ?? 0) : opts.useOption === "apLess" ? apLessOf(effectiveAp(actor, item, version), !!(it.reaction || opts.asReaction)) : effectiveAp(actor, item, version);   // v0.0.874: Combat Hallmark's 1 AP less   // Pack 3: canonical modact apCost rule
  // An Escalation Action (the Apex): its Escalation is a requirement, checked before the AP is spent; nothing is spent (pack R, v0.0.243).
  const escCost = opts.free ? 0 : Math.max(0, Number(it.escalation) || 0);
  if (escCost) { const pay = canPayEscalation(actor, escCost); if (!pay.ok) return drop(ui.notifications.warn(pay.why)); }
  // v0.0.197: a movement-only Action in combat says its AP in its own chat line (the movement tag's), not in an AP line.
  const moveQuiet = !!pureMove(it, version, basicKey) && !!game.combat?.started && !!canvas?.ready;
  // v0.0.225 (Lucas): a fourth Strike in a turn asks first, as too few AP does (Linked uses don't count).
  if (it.traits.has("strike") && !opts.free && game.combat?.started) {
    const { strikesUsed } = await import("./usage.mjs");
    if (strikesUsed(actor) >= 3) {
      const { pickConfirm } = await import("./pickwindow.mjs");   // v0.0.415 (pack CL): was a DialogV2
      const ok = await pickConfirm({ title: `${item.name}: 3 Strikes made`, tone: "warn", confirm: "Use it anyway", text: `<b>${esc(actor.name)}</b> already made 3 Strikes this turn.` });
      if (!ok) return drop();
    }
  }
  if (item.system?.bloodRelease && game.combat?.started && !(bloodStacks(actor) > 0)) {
    return drop(ui.notifications.warn(`${actor.name} has no stacks to release.`));
  }
  if (it.traits.has("lastgasp") && Number(version?.ap) > 0 && (await zeroTurn())) return drop();   // the Version picked in the window isn't its 0R one
  // v0.0.772 (P2, X3): the cost after the `changesAction` surgeCost rules (Heavy armor's Draining: the first spell on each of the caster's own turns,
  // +1; a refused use spends no "first"); the once-a-turn rules are stamped (once.mjs) once it is paid
  const { effectiveSurge } = await import("./hooks.mjs");
  let ovData = data.overcast ?? null;
  const wasOvercast = !!((ovData?.school ?? []).length || (ovData?.path ?? []).length);   // v0.1.42: it was, even once a Reaction cancelled its stretches (their Surge is spent)
  const ovSurge = Math.max(0, Math.trunc(Number(ovData?.extraSurge)) || 0);
  // v0.1.37 (Veiled Cast: "Choose X (at least 1) and spend that much Surge"): X is asked before anything is paid; it is the value of what the Version gives
  version = await chooseX(actor, item, version, { ask: !disrupted && !opts.byItself, surgeLeft: hasSurge(actor) ? (Number(actor.system?.surge) || 0) - effectiveSurge(actor, item, version, { basicKey: basicKey ?? "" }).cost - ovSurge : null });
  if (!version) return drop();
  const sc = effectiveSurge(actor, item, version, { basicKey: basicKey ?? "" });
  let ownCut = stretchCut(item, (ovData?.path ?? []).map(p => p.id));   // v0.1.34 (Stone Aegis: "by 8 instead of 5")
  const surgeCost = sc.cost + ovSurge, surgeWhy = [...sc.changes.map(x => `${x.n < 0 ? "\u2212" : "+"}${Math.abs(x.n)} ${x.name}`), ...(ovSurge > 0 ? [`+${ovSurge} Overcast`] : [])].join(", ");
  const paysSurge = surgeCost > 0 && hasSurge(actor);   // v0.0.937: outside an encounter too (its Surge is the party's Momentum)
  const leftSurge = paysSurge ? surgeSpend(actor.system?.surge, surgeCost) : 0;
  if (leftSurge === null) return drop(ui.notifications.warn(`${actor.name} needs ${surgeCost} Surge${surgeWhy ? ` (${surgeWhy})` : ""} (has ${Number(actor.system?.surge) || 0}).`));
  { const why = spendCant(actor, version); if (why) return drop(ui.notifications.warn(`${actor.name} can't use ${item.name}. ${why}.`)); }   // v0.1.15: the Effect it spends
  // v0.1.15: every part of the cost is checked first, then the AP is paid (its question can still say no), then the Surge and the Effect
  if (apCost > 0 && !(await spendAP(actor, apCost, item.name, { quiet: moveQuiet, reaction: !!(it.reaction || opts.asReaction), force: !!rdData, kind: basicKey ?? "" }))) return drop();   // v0.0.293: the roll dialog already warned about the AP
  if (paysSurge) {
    const once = Object.keys(sc.stamps).length ? { "flags.twod12.once": { ...onceOf(actor), ...sc.stamps } } : {};
    await actor.update({ "system.surge": leftSurge, ...once });
  }
  if (!(await paySpend(actor, version))) return drop(ui.notifications.warn(`${actor.name} can't use ${item.name}. ${spendCant(actor, version)}.`));
  // v0.0.874 (E13): the daily choice is spent with the use (once.mjs, until the next Rest)
  if (opts.useOption && opts.useOptionKey) { try { await writeOnce(actor, { [opts.useOptionKey]: { at: onceNow("day", game.combat, actor) } }); } catch (e) { console.warn("twod12 | daily choice", e); } }
  // v0.0.736 (Lucas, Never the Same Way Twice: an Action is over once its user starts another): a new Action (not a use its card grants) ends the
  // Effects that lasted through the last one (bonus.mjs endArmed), before the would-use Reactions see it
  if (newAction) { try { await endArmed(actor); } catch (e) { console.warn("twod12 | end an armed Effect", e); } }
  // book, Chapter 2, Disrupting Actions: its AP, its other costs and its use (a granted one too) are spent, and nothing of it happens
  const endDisrupted = async (why, lead = `${esc(actor.name)}'s ${esc(item.name)} is disrupted`) => {
    if (!opts.free) await markUsed(actor, item);
    else if (opts.countAtWill) await (await import("./usage.mjs")).markAtWill(actor, item);
    if (opts.grant) await consumeGrant(actor, opts.grant, "");
    const { postCard } = await import("./move.mjs");
    await postCard(item.name, lead, `${why} What was spent on it stays spent.`.trim());
    return "disrupted";   // not true: nothing of it happened
  };
  if (disrupted) {
    await takeAreaBack();
    return endDisrupted("The movement it must make first was stopped.");
  }
  // v0.0.684 (E7, the Scoundrel's Heckle; book, Chapter 2, Interrupts: "The target would use a Round or Encounter Action"): in a started combat, an
  // Action that isn't a Reaction is held here, its AP paid, before its roll: the "would use an Action" Interrupts (moment.mjs wouldUse) answer it,
  // and the effects they put on its user for this roll (Heckle's Doomed against one of its targets) join the roll's modifiers
  const taken = new Set();   // who took a target's place (Interpose: whatever its Distance)
  let heldEnd = "", cancelled = "";   // v0.1.42: what the Reactions did to it (moment.mjs heldDoes: "disrupt", "cancelStretches"), or "never": its user went Down
  let heldLess = [];   // v0.1.34: the damage cuts of who took a target's place, kept on the card (moment.mjs lessOnCard)
  if (game.combat?.started && !it.reaction && !opts.asReaction && !opts.noHold) {
    try {
      const M = await import("./moment.mjs");
      const heldToks = (multi ? perT.map(p => p.token) : aimed).filter(t => t && (t.actor?.uuid ?? "") !== actor.uuid);
      const by = (actor.token ?? actor.getActiveTokens?.()[0]?.document)?.uuid ?? actor.uuid;   // v0.0.987: what is held and whose, for the question of a vs:held Effect
      const heldTargets = heldToks.map(t => ({ uuid: t.document?.uuid ?? t.uuid, actorUuid: t.actor?.uuid ?? "", name: t.name, action: item.name, user: by }));
      let tActors = heldToks.map(t => t.actor).filter(Boolean); const mtraits = rollTraits(rollUse, src, actionSlugOf(item));
      const idsNow = () => new Set(modifierList(actor, mtraits, tActors, null, { ap: version.ap }).filter(m => m.match).map(m => String(m.id)));
      const before = idsNow();
      const heldBy = await M.useMoment(actor, item, { heldTargets, use: { version, traits: mtraits, ap: version.ap, paid: apCost, moved: movesUser(useTraits, version, basicKey), overcast: wasOvercast, released: Number(bloodPv?.release) > 0, weapon: it.traits.has("weapon") ? previewWeapon : null, dc: saveDcOf(src, s.attributes), circle: useFactsOf(actor, item, { version, traits: mtraits }).get("action")?.circle ?? null } });   // v0.1.3 (C8): what this use is
      heldEnd = heldBy.never ? "never" : M.heldDoes(heldBy);
      // v0.1.34 (Interpose: "The Action targets you instead of them, whatever its Distance and Line of Effect"): the roll is against their Defense, with
      // their own rules; what the map gave the roll against the first target (Cover, Range, Flanking, Senses) stays, and nothing is asked again
      for (const t of ["never", "disrupt"].includes(heldEnd) || isAreaAction || it.area || !rollsAtOthers ? [] : await M.takersOf(heldBy)) {
        const old = aimed.findIndex(x => (x.document?.uuid ?? x.uuid) === t.from), was = aimed[old]?.actor;
        if (old < 0 || !was || (multi ? perT.map(p => p.token) : aimed).some(x => x?.actor?.uuid === t.actor.uuid)) continue;
        const info = dcAt(t.actor), uuid = t.token.document?.uuid ?? t.token.uuid;
        // Favored and Doomed: the old target's own rules no longer count; what the map or a hand gave does
        const rdC = (data.rd?.creatures ?? []).find(c => c.uuid === was.uuid) ?? null, ownNames = new Set(modifierList(actor, mtraits, [was], null, { ap: version.ap }).filter(m => m.match && String(m.id).startsWith(`${was.uuid}|`)).map(m => m.name));
        const names = k => (rdC?.[k] ?? []).filter(n => !ownNames.has(typeof n === "string" ? n : n?.name));
        if (rdC) Object.assign(rdC, { uuid: t.actor.uuid, name: t.token.name, dc: info.dc, favored: names("favored"), doomed: names("doomed") });
        for (const m of extraMods) if (String(m.id).endsWith(`|${was.uuid}`)) m.id = String(m.id).slice(0, -was.uuid.length) + t.actor.uuid;
        data.fx = (data.fx ?? []).filter(id => !String(id).startsWith(`${was.uuid}|`)).map(id => (/^syn:/.test(String(id)) && String(id).endsWith(`|${was.uuid}`) ? String(id).slice(0, -was.uuid.length) + t.actor.uuid : id));
        if (multi) {
          const p = perT.find(x => x.actorUuid === was.uuid);
          if (p) Object.assign(p, { token: t.token, uuid, name: t.token.name, label: t.token.name, actor: t.actor, actorUuid: t.actor.uuid, dcInfo: info });
          const pt = data.perTarget?.[was.uuid];
          if (pt) { data.perTarget = { ...data.perTarget, [t.actor.uuid]: { ...pt, ...(rdC ? { favored: rdC.favored.length > 0, doomed: rdC.doomed.length > 0 } : {}) } }; delete data.perTarget[was.uuid]; }
        } else {
          if (Number(data.dc) === Number(dcInfo.dc)) data.dc = info.dc;   // a DC typed in the window stays
          dcInfo = info; targetToken = t.token;
          if (soloVs[0]?.uuid === was.uuid) soloVs[0] = t.actor;
          const sh = data.rd?.shared;
          if (rdC && sh) for (const k of ["favored", "doomed"]) if (data[k] === "on" && !(sh[k] ?? []).length && !rdC[k].length) data[k] = undefined;
        }
        try { aimed[old].setTarget?.(false, { user: game.user, releaseOthers: false, groupSelection: true }); t.token.setTarget?.(true, { user: game.user, releaseOthers: false, groupSelection: true }); } catch (e) { /* no map */ }
        aimed = aimed.filter((x, k) => k === old || x.actor?.uuid !== t.actor.uuid).map(x => (x.actor?.uuid === was.uuid ? t.token : x));
        taken.add(t.actor.uuid);
        if (t.n > 0) heldLess.push({ uuid, actorUuid: t.actor.uuid, name: t.name, n: t.n });
        steps = stepsAt(Number(data.ap));
        tActors = tActors.map(x => (x.uuid === was.uuid ? t.actor : x));
        const now = idsNow();
        data.fx = data.fx.filter(id => !before.has(String(id)) || now.has(String(id)));   // yours that held for the old target alone
      }
      const gained = [...idsNow()].filter(id => !before.has(id) && !(data.fx ?? []).includes(id));
      if (gained.length) data.fx = [...(data.fx ?? []), ...gained];
    } catch (e) { console.warn("twod12 | the would-use moment", e); }
  }
  // v0.1.42 (Eclipse: "Cancel all Overcast stretches on the spell (their Surge is still spent; if cancelling Carry puts a target outside the spell's base
  // Distance, the spell is disrupted)"): from here on it is the spell as its card writes it
  let endWhy = "";
  if (heldEnd === "cancelStretches" && wasOvercast) {
    // v0.1.44 (Stonebind: "Target a second creature..."): one of the spell's own stretches is cancelled and it is used on more creatures than its Target line names: its user says who is left out
    const most = !isAreaAction && !it.area && rollsAtOthers && (ovData.path ?? []).length ? targetsNamed(it.targets) : 0;
    while (most > 0 && aimed.length > most) {
      const { pickBar } = await import("./pickbar.mjs");
      const id = await pickBar({ icon: "fa-crosshairs", text: `<b>${esc(item.name)}</b>: its stretches were cancelled. Who is no longer a target?`, options: [...aimed.map((t, k) => ({ id: String(k), label: t.name, token: t })), { id: "all", label: "Keep them all" }], cancel: false });   // all: something else let it have them
      const out = aimed[Number(id ?? NaN)]; if (!out) break;
      try { out.setTarget?.(false, { user: game.user, releaseOthers: false, groupSelection: true }); } catch (e) { /* no map */ }
      aimed = aimed.filter(t => t !== out);
      const k = perT.findIndex(p => p.token === out); if (k >= 0) perT.splice(k, 1);
      if (targetToken === out) targetToken = aimed[0];
    }
    // v0.1.47: the rules that asked for a stretch no longer hold: their Boons and Banes go, and Cover is read again
    const marks = [...rollUse].filter(k => String(k).startsWith("__stretch:"));
    if (marks.length) {
      const rdRow = uuid => (data.rd?.creatures ?? []).find(c => c.uuid === uuid) ?? null;
      const vs = (multi ? perT.map(p => p.actor) : rollsAtOthers ? [targetToken?.actor] : []).filter(Boolean);
      const mine = () => new Map(modifierList(actor, rollTraits(rollUse, src, actionSlugOf(item)), vs, null, { ap: version.ap }).filter(m => m.match).map(m => [String(m.id), m]));
      const before = mine(); for (const k of marks) { rollUse.delete(k); rollSet.delete(k); }
      const now = mine(), had = new Set((data.fx ?? []).map(String)), sh = data.rd?.shared;
      data.fx = [...[...had].filter(id => !before.has(id) || now.has(id)), ...[...now.keys()].filter(id => !before.has(id) && !had.has(id))];
      // the roll window's record (data.rd) keeps names: each rule that is gone takes one entry of its own name out of the list it is in
      const said = n => String(typeof n === "string" ? n : n?.name ?? "").replace(/ ×\d+$/, "");
      for (const [id, m] of before) {
        if (now.has(id) || !had.has(id) || !data.rd) continue;
        const own = id.includes("|") ? rdRow(id.split("|")[0]) : null, rec = own ?? sh, name = cleanLabel(m.name, own?.name ?? "");
        for (const k of ["boons", "banes", "favored", "doomed"]) { const at = (rec?.[k] ?? []).findIndex(n => said(n) === name); if (at >= 0) rec[k] = rec[k].filter((_, x) => x !== at); }
      }
      if (data.rd) for (const k of ["favored", "doomed"]) {
        if (multi) { for (const c of data.rd.creatures ?? []) if (data.perTarget?.[c.uuid]?.[k] && !(c[k] ?? []).length) data.perTarget = { ...data.perTarget, [c.uuid]: { ...data.perTarget[c.uuid], [k]: false } }; }
        if (data[k] === "on" && !(sh?.[k] ?? []).length && (multi || !(data.rd.creatures?.[0]?.[k] ?? []).length)) data[k] = undefined;
      }
      for (const t of rollsAtOthers && (multi || String(it.targets ?? "").trim()) ? (multi ? perT.map(p => p.token) : [targetToken]) : []) {
        if (!t?.actor || t === selfToken || taken.has(t.actor.uuid)) continue;
        const c = coverOn(t, multi), id = multi ? `syn:cover|${t.actor.uuid}` : "syn:cover", k = extraMods.findIndex(m => m.id === id), on = k < 0 || data.fx.includes(id);
        if (k >= 0) extraMods.splice(k, 1);
        if (c.mod) extraMods.push(c.mod);
        data.fx = [...data.fx.filter(x => x !== id), ...(c.mod && on ? [id] : [])];
        const row = c.high && on ? rdRow(t.actor.uuid) : null;   // High cover is Doomed: the sum names it
        if (row && !(row.doomed ?? []).some(n => /^High cover/.test(said(n)))) row.doomed = [...(row.doomed ?? []), "High cover"];
        const p = c.high && multi ? perT.find(x => x.token === t) : null;
        if (p && !p.doomed) { p.doomed = true; p.note.push({ text: "High cover", cls: "bane" }); if (data.perTarget?.[p.actorUuid]) data.perTarget = { ...data.perTarget, [p.actorUuid]: { ...data.perTarget[p.actorUuid], doomed: true } }; }
      }
      steps = stepsAt(Number(data.ap));
    }
    const carry = stretchCount(ovData.school ?? [], "carry"), at = isAreaAction ? [] : (multi ? perT.map(p => p.token) : rollsAtOthers ? aimed : []).filter(t => t && selfToken && t !== selfToken && !taken.has(t.actor?.uuid));
    if (carry && !wUse) {
      const nums = distanceNums(it.distance), far = nums ? Math.max(...nums) : null;
      const out = far === null ? [] : at.filter(t => { const sq = squaresBetween(selfToken, t); return Number.isFinite(sq) && sq > far; });
      if (out.length || (isAreaAction && areaBase > 0 && areaOutcome?.inDistance && !areaOutcome.inDistance(areaBase))) {
        heldEnd = "disrupt";
        endWhy = `Its stretches were cancelled, and without Carry ${out.length ? out.map(t => esc(t.name)).join(", ") : "its Area"} ${out.length > 1 ? "are" : "is"} out of its Distance.`;
      } else if (bandRange) for (const t of at) {   // its Range Banes, read again
        const id = multi ? `syn:range|${t.actor?.uuid}` : "syn:range", k = extraMods.findIndex(m => m.id === id), on = k < 0 || (data.fx ?? []).includes(id);
        if (k >= 0) extraMods.splice(k, 1);
        const { mod } = rangeOn(t, bandRange, distanceFrom(bandRange), multi);
        if (mod) extraMods.push(mod);
        data.fx = [...(data.fx ?? []).filter(x => x !== id), ...(mod && on ? [id] : [])];
      }
    }
    if (heldEnd !== "disrupt") {
      cancelled = [...new Set((ovData.school ?? []).map(x => (isHeighten(x) ? heightenLabel(x, it.ranks) : `${x.charAt(0).toUpperCase()}${x.slice(1)}`))), ...(ovData.path ?? []).map(p => p.label)].join(", ");
      const echo = Number(ovData.echo) || 0;
      ovData = null; stretches = []; ownCut = stretchCut(item, []);
      version = { ...version, x1: plain.x1, x2: plain.x2, x3: plain.x3 };
      if (item.unheighten) { item.unheighten(); src.ranks = it.ranks; keptTraits.splice(0, keptTraits.length, ...useTraits, ...spellMarks(it.ranks)); }
      if (areaOutcome?.region) { try { await (await import("./zone.mjs")).unstretchRegion(areaOutcome.region, echo); } catch (e) { console.warn("twod12 | the placed Area's stretches", e); } }
    }
  }
  if (["never", "disrupt"].includes(heldEnd)) {
    await takeAreaBack();
    // what waited for this use ends with it (Veiled Cast's Effect): it was used
    try { await expireOnUse(actor, rollTraits(rollUse, src, actionSlugOf(item)), new Set(), { rolled: false, targetUuids: (aimed ?? []).map(t => t.actor?.uuid).filter(Boolean), use: true, item, version, paid: apCost, overcast: wasOvercast }); } catch (e) { console.warn("twod12 | what ends with a disrupted Action", e); }
    return heldEnd === "never" ? endDisrupted(`${esc(actor.name)} went Down first.`, `${esc(item.name)} doesn't happen`) : endDisrupted(endWhy || "A Reaction stopped it.");
  }
  // v0.0.409 (pack F2; book, Smite): the Reaction Point spent for 1 more Smite die (the roll dialog's chip); without one, no extra die
  let smiteMore = false;
  if (data.smiteMore === "on") {
    // v0.0.535 (the action economy, Lucas 2026-11-27; book, Smite): the extra die costs 1 AP (the Reaction Point is gone)
    try { const C = await import("./combat.mjs"); const cb = C.combatantOf(actor); if (!cb || !game.combat?.started) smiteMore = true; else if (C.getAP(cb) > 0) { await C.setAP(cb, C.getAP(cb) - 1, `${item.name}: 1 more die`); smiteMore = true; } else ui.notifications.warn(`${actor.name} has no AP left: no extra Smite die.`); } catch (e) { console.warn("twod12 | Smite", e); }
  }
  const isWeapon = it.traits.has("weapon");

  let attrKey = null, mod = null, weapon = null, title = "", chip = "", drawnWeaponId = "";
  if (isWeapon) weapon = await pickWeapon(actor, item, candidates, opts.weaponId);
  // v0.0.460: the Setup's draw (Darting Blade): the carried Light weapon goes to a free hand; a two-handed grip shifts to one hand to free it
  if (isWeapon && setupDraw && weapon?.id === setupDraw.id && !setupDraw.system.wielded) {
    try {
      const held = (actor.itemTypes?.weapon ?? []).filter(w => w.system.wielded && !isFists(w) && w.id !== setupDraw.id);
      const used = held.reduce((n, w) => n + ((Number(w.system.hands) || 1) >= 2 ? 2 : 1), 0);
      const both = held.find(w => (Number(w.system.hands) || 1) >= 2);
      if (used >= 2 && both) await both.update(weaponMove("1h", "main"));
      if (used < 2 || both) {
        const mainTaken = held.some(w => (w.system.hand || "main") === "main");
        await setupDraw.update(weaponMove("1h", mainTaken || both ? "off" : "main"));
        drawnWeaponId = setupDraw.id;
        // v0.0.732 (Lucas: "Keep 'Skips' only"): no narration line
      }
    } catch (e) { console.warn("twod12 | Setup draw", e); }
  }
  if (src.kind) {
    attrKey = src.attrKey; mod = src.mod; title = src.label; chip = `${src.chip} ${sgn(mod)}`;
    if (!attrKey && src.kind !== "attribute" && !["class", "role", "typed"].includes(actor.system?.modSource)) ui.notifications.warn(`No ${src.chip}: add a Class to this character.`);
  }

  if (title && !multi && dcInfo.lowest) title += ` vs. ${rollAgainstW(dcInfo.vs || dcInfo.defense)}`;   // v0.0.976: the lowest one, named
  else if (title && src.against) title += ` vs. ${rollAgainstW(src.against)}`;   // v0.0.939
  else if (title && it.vs) title += ` vs. ${it.vs === "roll" ? (TWOD12.attributes[src.vsKey || attrKey] ?? "") : it.vs === "armor" ? "AD" : it.vs === "ward" ? "WD" : TWOD12.attributes[it.vs]}`;
  // v0.0.283: Lethal switched to Nonlethal (or back) in the dialog: a Bane on the roll, and the damage follows the choice
  const nlSwitched = data.switchNl === "on", dealsNl = it.traits.has("nonlethal") !== nlSwitched;
  if (nlSwitched && !saveAct && !version.noTiers) { extraMods.push({ id: "syn:nlswitch", name: dealsNl ? "Nonlethal instead" : "Lethal instead", boons: 0, banes: 1, match: true, predicate: "Book, Chapter 4: changing Lethal and Nonlethal costs a Bane" }); data.fx = [...(data.fx ?? []), "syn:nlswitch"]; }
  let chk = null;
  // v0.0.750 (stage 5): Shifting Aim's Field Boon and Cornered's Boon are effects.mjs modifierList's chips (their `when`), no hooks.mjs chips
  const fxm = resolveModifiers(actor, data.fx, extraMods);
  const manB = Number(data.boons) || 0, manN = Number(data.banes) || 0;
  // v0.0.962 (book, Chapter 1, Save Actions): what your side gives the Saves, without the targets' side (their Cover, the effects on them: each is on
  // its own Save). Read here, before what ends on this use is gone
  const saveSide = saveAct ? saveUserSide(actor, data.fx, extraMods, (multi ? perT.map(p => p.token) : rollsAtOthers ? aimed : []).map(t => ({ uuid: t.document?.uuid ?? t.uuid, actorUuid: t.actor?.uuid })), { boons: manB, banes: manN, favored: data.favored === "on", doomed: data.doomed === "on" }) : null;
  const userGives = saveAct || asksSave(item.system, version) ? savesAgainst(actor, rollTraits(rollUse, src, actionSlugOf(item)), { ap: version.ap, targets: (aimed ?? []).map(t => t.actor).filter(Boolean) }) : [];   // v0.1.37: read here for the same reason
  // v0.0.292 (brief section 7): the Boons and Banes added by hand are named "Situational" on the chat card's breakdown
  const situational = (b, n) => (data.rd && (b || n) ? [{ name: "Situational", boons: b, banes: n }] : []);
  // v0.0.533 (the roll card's written sum, foundry/mockups/roll-breakdown): the sources that made the roll Favored or Doomed, by name, stored with the
  // roll: the roll dialog's names (its shared ones and the creature's own; "Situational" for one ticked by hand), else the effects' (fxm.favBy)
  const stateSrc = (fx, own, on) => stateSources(on.fav ? [...(data.rd?.shared?.favored ?? []), ...(own?.favored ?? []), ...(data.rd ? [] : fx.favBy ?? [])] : [], on.doom ? [...(data.rd?.shared?.doomed ?? []), ...(own?.doomed ?? []), ...(data.rd ? [] : fx.doomBy ?? [])] : []);
  const rdOwn = uuid => (data.rd?.creatures ?? []).find(c => c.uuid === uuid) ?? null;
  let multiRoll = null, mres = null;
  if (mod !== null && !version.noTiers && !saveAct && multi) {
    // One roll: the DC, boons, banes, Favored and Doomed are each target's own; the dice are shared.
    // v0.0.283 (brief section 6, Ch. 1 Several Targets): the dialog's one DC never overrides each target's own Defense
    const dcOverride = null;
    const globalFavored = data.favored === "on" || data.reloadshot === "on",
      globalDoomed = data.doomed === "on";
    const specs = perT.map(p => {
      const fxm = resolveModifiers(actor, modifiersForTarget(data.fx, p.actorUuid), extraMods);
      // v0.0.292: the roll dialog decides each creature's own Favored / Doomed (auto or by hand), Boons, Banes and Flat (perTarget)
      const pt = data.perTarget?.[p.actorUuid] ?? null, ownB = Number(pt?.boons) || 0, ownN = Number(pt?.banes) || 0, ownFlat = Number(pt?.flat) || 0;
      return {
        key: p.uuid,
        mod,
        adj: (Number(data.mod) || 0) + ownFlat,
        adjLabel: adjLabelOf(data),
        dc: dcOverride ?? p.dcInfo.dc,
        boons: fxm.boons + manB + ownB,
        banes: fxm.banes + manN + ownN,
        favored: globalFavored || (pt ? !!pt.favored : p.favored) || fxm.favored,   // v0.0.301: a source that makes the roll Favored / Doomed (High cover)
        doomed: globalDoomed || (pt ? !!pt.doomed : p.doomed) || fxm.doomed,
        sources: [...fxm.sources, ...situational(manB + ownB, manN + ownN), ...stateSrc(fxm, rdOwn(p.actorUuid), { fav: globalFavored || (pt ? !!pt.favored : p.favored) || fxm.favored, doom: globalDoomed || (pt ? !!pt.doomed : p.doomed) || fxm.doomed })],
        manualBoons: manB + ownB,
        manualBanes: manN + ownN,
        tierCap
      };
    });
    multiRoll = await performMultiCheck(specs);
    mres = multiRoll.results.map((r, i) => ({
      ...perT[i],
      chk: r.chk,
      chips: [...perT[i].note, ...r.chk.sources.filter(x => !x.fav && !x.doom).map(x => ({ text: x.name.replace(/\s*\((?!\d+\))[^)]*\)\s*$/, ""), cls: x.boons ? "boon" : "bane" }))]
    }));
  } else if (mod !== null && !version.noTiers && !saveAct)
    chk = await performCheck({
      mod,
      boons: fxm.boons + manB,
      banes: fxm.banes + manN,
      dc: Number(data.dc) || 13,
      adj: Number(data.mod) || 0,
      adjLabel: adjLabelOf(data),
      favored: data.favored === "on" || data.reloadshot === "on" || fxm.favored,
      doomed: data.doomed === "on" || fxm.doomed,   // v0.0.301 (PACK BB): High cover (an old-dialog chip; the roll dialog sends it as Doomed)
      sources: [...fxm.sources, ...situational(manB, manN), ...stateSrc(fxm, (data.rd?.creatures ?? [])[0] ?? null, { fav: data.favored === "on" || data.reloadshot === "on" || fxm.favored, doom: data.doomed === "on" || fxm.doomed })],
      manualBoons: manB,
      manualBanes: manN,
      tierCap
    });
  // For testing: a Tier picked in the dialog replaces the result of the roll.
  const forcedTier = Number(data.forceTier) || 0;
  // v0.0.334: 4 = a Critical (Tier 3 and its Critical line)
  const ft = forcedTier === 4 ? 3 : forcedTier, fcrit = forcedTier === 4;
  if (chk && ft >= 1 && ft <= 3) { chk.base = ft; chk.tier = ft; chk.doubles = fcrit; chk.crit = fcrit; chk.forced = true; }
  if (mres && ft >= 1 && ft <= 3) for (const r of mres) { r.chk.base = ft; r.chk.tier = ft; r.chk.doubles = fcrit; r.chk.crit = fcrit; r.chk.forced = true; }
  if (tierCap && ft > tierCap) for (const k of [chk, ...(mres ?? []).map(r => r.chk)].filter(Boolean)) Object.assign(k, capTier(k, tierCap));   // v0.1.42: a forced one too
  // The shield shows the Defense it rolled against: "AD 13", "WD 12" (v0.0.164) or a Vs. Attribute in two letters, "Bo 14" (Bo, Mi, Ap, In; v0.0.165);
  // "DC" when there is no target or the DC was typed in the dialog.
  const VS2 = { body: "Bo", mind: "Mi", appeal: "Ap", instinct: "In" };
  const dcWord = (info, typed) => (typed ? "DC" : info?.defense === "armor" ? "AD" : info?.defense === "ward" ? "WD" : info?.defense === "vs" && VS2[info.vs] ? VS2[info.vs] : "DC");
  if (chk) chk.dcLabel = dcWord(dcInfo, Number(data.dc) !== Number(dcInfo?.dc) || !rollsAtOthers || !targetToken);
  if (mres) for (const r of mres) r.chk.dcLabel = dcWord(r.dcInfo, false);
  const tier = chk?.tier ?? (mres ? Math.max(...mres.map(r => r.chk.tier)) : 0);
  // Effects waiting for this kind of action (bonus damage, added text); then the ones that end when it is used.
  // v0.0.186: effects' and passives' Bonus Damage, each with its own target (only against my marked target) and the Action's Modifier ([Mod]).
  // A "once per round" bonus (Killer's Focus, Radiant Zeal) only lands on a Tier that deals damage, and is then used for this turn-cycle.
  const rt = rollTraits(rollUse, src, actionSlugOf(item));
  // v0.0.678 (Lucas, S12a; book, Chapter 2, "More damage": an extra damage is dealt on every Tier unless it names its Tiers, a Tier with no damage of
  // its own included): a once-a-round bonus lands on any landed Tier (was: only a Tier that deals damage)
  // v0.0.710 (Lucas, 2026-12-07, "After the roll, proceed"; book, Dirty Fighting, record S14): a once-a-round bonus is chosen after the roll, before
  // its damage: the roll holds it apart (held, on the card's flags) instead of adding it, and the card offers it as a button (bonus.mjs splitOnce,
  // extraChoices); its use is spent when that button rolls the damage (rollDamage). It lands on any landed Tier (v0.0.678, S12a).
  const keepNow = list => splitOnce(list).now.filter(b => !bonusOff.has(bonusKey(b)));   // v0.0.187: and not unticked in the dialog
  const keepHeld = (list, t) => (t > 0 && !version.noTiers ? splitOnce(list).held : []);
  const rolledAt = mres ? mres.map(r => r.token?.actor).filter(Boolean) : rolledNow();   // v0.1.3 (C13): what the roll is against
  if (mres) for (const r of mres) { const all = collectBonuses(actor, rt, r.chk.tier, { target: r.token?.actor ?? null, mod: src.mod, crit: !!r.chk.crit, weapon: it.traits.has("weapon") ? previewWeapon : null, boons: countedBoons(r.chk), again: againFor(r.token?.actor), keepUsed: true, version, targets: rolledAt }); r.bonuses = keepNow(all); r.held = keepHeld(all, r.chk.tier); }   // v0.0.678 (E3): each target's own Boons
  const allOne = !mres && tier && !version.noTiers ? collectBonuses(actor, rt, tier, { target: rollsAtOthers ? (aimed[0]?.actor ?? null) : null, mod: src.mod, crit: !!chk?.crit, weapon: it.traits.has("weapon") ? previewWeapon : null, boons: countedBoons(chk), again: againFor(rollsAtOthers ? aimed[0]?.actor : null), keepUsed: true, version, targets: rolledAt }) : [];
  const bonuses = mres ? [...new Map(mres.flatMap(r => r.bonuses).map(b => [`${b.effect}|${b.dmg}|${b.text}`, b])).values()] : keepNow(allOne);
  const held = mres ? [] : keepHeld(allOne, tier);
  // v0.0.678 (E8): each use keeps the creatures it was against (Low Blow's "a target that isn't the creature you used it on first")
  { const used = bonuses.filter(b => b.once).map(b => b.once), vs = {};
    for (const [list, ta] of mres ? mres.map(r => [r.bonuses ?? [], r.token?.actor]) : [[bonuses, rollsAtOthers ? aimed[0]?.actor : null]]) for (const b of list) if (b.once && ta?.uuid) (vs[b.once] ??= []).push(ta.uuid);
    if (used.length && (chk || mres)) await markOnce(actor, used, vs); }
  // v0.0.323 (PACK EFFECT-SHEET, "Next one only"): the bonus damage and the Empowered / Enfeebled it used are spent
  if (chk || mres) { const sp = [...bonuses.filter(b => b.spend && !b.against).map(b => b.spend), ...[...steps.empowered, ...steps.enfeebled].filter(x => x.spend).map(x => x.spend)]; if (sp.length) { try { await markSpent(actor, sp); } catch (e) { console.warn("twod12 | spent", e); } } }
  // v0.1.3 (C14): and what each target's own rules added ("the next Roll against them: an extra 1d6"), on that target
  if (chk || mres) { try { for (const [list, ta] of mres ? mres.map(r => [r.bonuses, r.token?.actor]) : [[bonuses, aimed[0]?.actor]]) await useTheirs(ta, list); } catch (e) { console.warn("twod12 | a target's bonus used", e); } }
  // The "once per round" Boons and Banes that were in the roll (Elusive on the target) are used too.
  if (chk || mres) { try { await useOnceModifiers(actor, rt, multi ? perT.map(p => p.actor) : soloVs, null, data.fx); } catch (e) { console.warn("twod12 | once per round", e); } }
  const targetObjs = multi ? perT.map(p => p.token) : (!rollsAtOthers ? (selfToken ? [selfToken] : []) : aimed);
  const targetActorUuids = targetObjs.map(t => t?.actor?.uuid ?? t?.document?.actor?.uuid ?? "").filter(Boolean);
  // An effect whose Bonus Damage was unticked stays (it wasn't used).
  { const kept = new Set(); for (const t of [1, 2, 3]) for (const b of collectBonuses(actor, rt, t, { target: rollsAtOthers ? (aimed[0]?.actor ?? null) : null, targets: rolledAt, mod: src.mod })) if (bonusOff.has(bonusKey(b))) kept.add(b.effectId);
    const rolled = !!(chk || mres), used = { item, version, paid: apCost, reaction: !!(it.reaction || opts.asReaction), overcast: wasOvercast, released: Number(bloodPv?.release) > 0, moved: movesUser(useTraits, version, basicKey), weapon: it.traits.has("weapon") ? previewWeapon : null, ...(rolled ? { tier, crit: mres ? mres.some(r => r.chk.crit) : !!chk.crit } : {}) };   // v0.1.3 (H10): what this use is, for "when they use an Action of 2 AP or more"
    await expireOnUse(actor, rollTraits(rollUse, src, actionSlugOf(item)), kept, { rolled, targetUuids: targetActorUuids, use: true, ...used }); }
  const targets = targetObjs.map(t => ({ uuid: t.document?.uuid ?? t.uuid, name: t.name, disposition: t.document?.disposition ?? t.disposition }));   // v0.0.250: the side, for the Apply buttons
  // v0.0.731 (Lucas on v0.0.729: "I dont think 'target: you' actions should have a target", "Tumble is always targeting the user instead of the
  // target"): a card on its user names no target (its user isn't listed as one, no Retarget)
  const shownTargets = isSelf && !String(it.area ?? "").trim() ? [] : targets;
  const preStrained = targetObjs.filter(t => { if (t?.actor?.system?.strained) return true; try { const d = fromUuidSync(t.document?.uuid ?? t.uuid); return !!(d?.actor ?? d)?.system?.strained; } catch (e) { return false; } }).map(t => t.document?.uuid ?? t.uuid);   // core rework batch 3 (Steady Draw): targets already Strained when rolled
  // v0.0.243 (pack R; book, Chapter 1): once an encounter, a Critical on one of the creature's Actions raises its Escalation by 1 (at 3: nothing, not used up).
  if (game.combat?.started && (chk?.crit || mres?.some(r => r.chk?.crit))) { try { await raiseEscalation(actor, "crit"); } catch (e) { console.warn("twod12 | Escalation on a Critical", e); } }

  const dcSet = mres ? new Set(mres.map(r => r.chk.dc)) : null;
  const dc = mres ? (dcSet.size === 1 ? [...dcSet][0] : undefined) : chk?.dc;
  const ranges = dc ? [`\u2264 ${dc - 1}`, `${dc}\u2013${dc + 6}`, `\u2265 ${dc + 7}`] : ["", "", ""];
  // The tier rolled is green ("Rolled"); a better tier reached with Doubles is blue ("Doubles") and the rolled tier keeps its green.
  const dbl = !!chk?.doubles && !chk?.crit;
  const rolledTier = chk ? (chk.forced ? tier : chk.base) : 0;
  // v0.0.253 (Lucas): each effect's name on the card carries its hover card (the description, the duration, how it is applied)
  const fxName = async k => Promise.all((version.fx?.[k] ?? []).map(async x => { const it = await fromUuid(x.uuid); const d = x.duration?.until ? x.duration : itemEnds(it?.system).duration; return { name: it?.name ?? "?", what: it ? effectWhat(it) : "", tip: it ? fxTipHtml({ name: it.name, dur: eotWord(d?.until) ? eotWord(d.until) : d?.until ? durationText(d) : "until removed", text: hoverOf(it.system?.hoverText, it.system?.description), what: effectWhat(it), controls: x.mode === "auto" ? "Applied with the damage." : "Applied with the Effects button." }) : "" }; }));
  const fxn = { all: await fxName("all"), t1: await fxName("t1"), t2: await fxName("t2"), t3: await fxName("t3") };
  // v0.0.769 (Lucas on v0.0.767: "the chat just says 'afterglow' after the dice number, I dont know what is supposed to say"): the Effect's name, then
  // what it does (its rules in words, as its hover card writes them): "Afterglow: Sheds Bright light … Is Vulnerable 1. Lasts 1 round."
  const fxNames = list => list.map(x => `<span class="fxname"${x.tip ? ` ${tipAttrs(x.tip)}` : ""}>${esc(x.name)}</span>${x.what ? `: ${esc(x.what)}.` : ""}`).join(list.some(x => x.what) ? " " : ", ");
  const cardCtx = { item, weapon: weapon ?? previewWeapon ?? null, isWeapon: modOnWeapon(src, useTraits) && !saveAct, attrMode: saveAct ? "none" : src.attrMode, attrVal: src.kind ? (Number(src.mod) || 0) : 0,
    attrLabel: src.kind === "attribute" ? (TWOD12.attributes[src.attrKey] ?? "") : (src.chip ?? "") };
  const rowParts = [];
  for (const [i, k] of (version.noTiers ? [] : ["t1", "t2", "t3"]).entries()) {
    const n = i + 1;
    const isUp = dbl && n === tier && tier !== rolledTier, isRolled = !!chk && n === rolledTier;
    const movedUp = dbl && tier !== rolledTier;   // Doubles moved the result up: the rolled row keeps a dashed line and a small "Rolled"
    let cls = (isUp ? "up" : (isRolled ? (movedUp ? "hit base" : (n === 1 ? "hit fail" : "hit")) : "")) + (chk?.forced && n === tier ? " forced" : "");
    let tag =
      chk?.forced && n === tier
        ? `<span class="rtag forced">Forced</span>`
        : isUp
          ? `<span class="rtag dbl">Tier ${n}</span>`
          : isRolled
            ? movedUp
              ? `<span class="rtag rolled small">Rolled</span>`
              : `<span class="rtag rolled${n === 1 ? " fail" : ""}">Tier ${n}</span>`
            : "";
    if (mres) {
      const landed = mres.filter(r => r.chk.tier === n);
      cls = landed.length ? (n === 1 ? "hit fail" : "hit") : "";
      tag = landed.length ? `<span class="rtag rolled${n === 1 ? " fail" : ""}">${esc(collapseNames(landed.map(r => r.name)))}</span>` : "";
    }
    // The weapon's real dice and the Modifier, like the roll dialog's preview (the sheet keeps the book's 1[W]).
    const lines = await tierLines(version[k], n, cardCtx, expandAsText(version[`x${n}`], item.system.versions, version, n));   // "As 1 AP" written out
    const txt = lines.length ? lines.join("<br>") : "&mdash;";
    rowParts.push(`<tr class="${cls}"><th>${ranges[i] || `Tier ${n}`}</th><td><div class="tcell"><div class="ttxt">${txt}${fxn[k].length ? `<div class="fxrow">&#10022; ${fxNames(fxn[k])}</div>` : ""}</div>${tag}</div></td></tr>`);
  }
  // Critical: a row under Tier 3, gold when it happened (Doubles on a Tier 3, or 20 above the DC), dimmed otherwise.
  if (!version.noTiers && version.critical) {
    const critNames = mres ? mres.filter(r => r.chk.crit).map(r => r.name) : [];
    const happened = mres ? critNames.length > 0 : !!chk?.crit;
    const why = mres ? (critNames.length ? "Critical" : "") : (chk?.crit ? (chk.doubles && chk.base === 3 ? "Doubles" : "20 above") : "");
    const tagText = mres ? esc(collapseNames(critNames)) : "Critical";
    rowParts.push(
      `<tr class="crit${happened ? " up" : ""}"><th>Critical</th><td><div class="tcell"><div class="ttxt">${await enrich(version.critical, item)}</div>${why ? `<span class="rtag critt">${tagText}</span>` : ""}</div></td></tr>`
    );
  }
  const rows = rowParts.join("");
  const critHtml = "";
  // v0.0.453 (playtest 6, Darting Blade: the book's Effect Timing): an Effect line happens whatever the roll (it waited for a Tier 2 or 3)
  const effectsOff = false;
  const effLabel = "Effects";
  const effectsHtml = version.effects ? `<div class="effects${effectsOff ? " off" : ""}${rowParts.length || bonuses.length ? " sep" : ""}"><div class="eh">${effLabel}</div><div class="et">${await enrich(version.effects, item)}</div></div>` : "";
  // v0.0.189: the name opens the item it comes from (a Talent, a Feature, an Effect), for everyone who reads the card.
  const bonusRows = bonuses.map(b => `<div class="bonusrow"><i class="fa-solid fa-sparkle"></i> <b>${srcLink(b.effect, b.srcUuid)}</b>: ${b.dmg ? `+${esc(b.dmg)}${b.sub ? ` ${esc(TWOD12.subtypes[b.sub === "W" ? previewWeapon?.system?.subtype ?? "" : b.sub] ?? "")}` : ""}` : ""}${b.text ? ` ${esc(b.text)}` : ""}</div>`).join("");
  const dmgNeeded = (t, bon) =>
    needsDamage(
      src.attrMode !== "none" ? (src.attrMode === "all" ? 1 : 2) : 0,
      t,
      [...(t ? version[`t${t}`] : []), ...bon.filter(b => b.dmg).map(b => ({ dice: b.dmg }))],
      t
        ? [
            ...(t >= 2 ? (version.fx?.all ?? []) : []),
            ...(version.fx?.[`t${t}`] ?? []),
            ...bon.filter(b => b.fxUuid).map(b => ({ uuid: b.fxUuid, mode: "auto" }))
          ].filter(x => x.mode !== "auto")   // automatic effects are applied when the Action is used (below)
        : []
    );
  const btn = (mres ? mres.some(r => dmgNeeded(r.chk.tier, [...r.bonuses, ...(r.held ?? [])])) : dmgNeeded(tier, [...bonuses, ...held]))
    ? `<div class="dmgbtn"><button type="button" data-twod12="rollDamage"><i class="fa-solid fa-dice"></i> Roll Damage${mres ? " (per Tier)" : ""}</button></div>` : "";
  const color = cardColorFor(it);
  const trow = metaRowHtml({ escalation: it.escalation ?? 0, frequency: effectiveFrequency(it), targetText: it.targets, distance: distanceText(it, weapon), distanceTip: distanceNote(it, weapon), area: areaText(it), vs: vsText(it, { src, fists: item.getFlag?.("twod12", "basic") === "fists", rolls: !version.noTiers }), requirements: it.requirements, trigger: it.triggerText, reactionKind: it.reactionKind, self: isSelf });
  const areaRow = areaButton(it) ? `<div class="trow arearow">${await enrich(areaButton(it), item)}</div>` : "";   // v0.0.249 (Lucas): on the chat card even once placed, to place it again and retarget
  const setupText = it.setup || "";
  const setupInner = setupText ? await enrich(setupFor(setupText, setupDone), item) : "";
  const setupRow = setupText ? `<div class="trow setuprow"><b>Setup:</b> ${setupInner}</div>` : "";
  // Pack CARD-ONE step 3: the card's lines of this Version (cardlines.mjs, from the card model), for the chat cards: in the card's order
  let cardLines = null;
  try { const { versionCardLines } = await import("./cardlines.mjs"); cardLines = await versionCardLines(item, version, { actor, weapon: weapon ?? previewWeapon ?? null, setupHtml: setupInner || null, enrich: (t, d) => enrich(t, d), plainEffect: saveAct && !version.noTiers && !["t1", "t2", "t3"].some(t => (version[t] ?? []).length) && !!String(version.after ?? "").trim() });   /* v0.0.429: its chain ran on use */ } catch (e) { console.warn("twod12 | the card's lines", e); }
  // v0.0.283 (pack chat-cards): an Action that rolls gets the new card (chatcards.mjs); the rest (no roll, Save Actions) keep the card below.
  let ccModel = null, ccRoll = null;
  if ((chk || mres) && !version.noTiers && !saveAct) {
    const steadyCardExtra = preStrained.length ? basicLineHooks.filter(h => Number(h.rule?.extraDice) > 0 && lineState(h.rule) === "strainedBefore").map(h => ({ pool: "B", useW: false, wCount: 1, useD: true, dCount: Math.max(1, Number(h.rule.extraDice) || 1), dice: "", useAt: false, subtype: "", source: h.item?.name || "1[D] more" })) : [];
    const mk = await attackModelParts({ it, item, version, weapon: weapon ?? previewWeapon ?? null, cardCtx, fxn, fxNames, bonuses, mres, areaSize: areaSet?.distance, chip: src.chip, ruleCtx: version.diceRule ? { escalation: Number(actor.system?.escalation) || 0, profane: !!(rollsAtOthers && targetToken && isProfaneFor(actor, targetToken)), more: smiteMore } : null, extraT3: steadyCardExtra, extraTiers: bloodTiers(bloodPv, version), thrown: !!wUse?.thrown });   // v0.0.440; playtest 24 (heartfire-heat): the heat dice on the card's damage line before Damage is clicked
    // v0.0.986: the weapon and its properties, in the roll's fold (weaponprops.mjs): what of each target decides whether one is at work
    const wNow = it.traits.has("weapon") ? weapon ?? previewWeapon ?? null : null, wFacts = new Map(), kept = id => rdData?.state?.toggled?.[id] !== false;   // kept: the Bane wasn't switched off in the dialog
    if (wNow && rollsAtOthers) for (const t of targets) { const tok = canvas?.tokens?.placeables?.find(x => x.document?.uuid === t.uuid || x.actor?.uuid === t.uuid); if (tok) wFacts.set(t.uuid, await targetFacts(tok.actor, selfToken ? squaresBetween(selfToken, tok) : null)); }
    const stateOfUuid = u => { if (!u) return null; try { const d = fromUuidSync(u), a = d?.actor ?? d; return a?.system ? { preB: !!a.system.bloodied, preS: !!a.system.strained } : null; } catch (e) { return null; } };
    const rowOf = (c, name, uuid) => ({ ...ccRowOf(c, name, uuid, src.chip), ...(stateOfUuid(uuid) ?? {}), ...(wFacts.get(uuid) ?? {}) });
    const rowsM = mres ? mres.map(r => rowOf(r.chk, r.label ?? r.name, r.uuid)) : [rowOf(chk, targets[0]?.name ?? (isSelf ? actor.name : ""), targets[0]?.uuid ?? "")];
    if (mres) for (const r of mres) mk.outcomes[r.chk.tier] = mk.outcomeFor(r.chk.tier, r.bonuses ?? []);
    else if (tier) mk.outcomes[tier] = mk.outcomeFor(tier, bonuses);
    const steadyApplied = rowsM.some(r => r.tier === 3 && preStrained.includes(r.uuid)) ? basicLineHooks.filter(h => Number(h.rule?.extraDice) > 0 && lineState(h.rule) === "strainedBefore").map(h => ({ name: h.item.name, uuid: h.item.uuid ?? "" })) : [];
    // v0.0.748: Steady Draw's dE are chosen after the roll; v0.0.764: in the damage window (steadyOffer), paid when Roll damage rolls them
    ccModel = {
      v: 1, kind: "attack", name: item.name, auto: autoChip(it.automation, it.automationNote), freq: effectiveFrequency(it), cost: `${timeWord(opts.asReaction ? { reaction: true } : it, version.ap)}${priceTail(version)}`,   /* v0.0.525: asReaction */ traitsHtml: useTraits.size ? traitsHtml(useTraits) : "",
      tline: { targets: it.targets ?? "", dist: mk.dist, area: mk.areaHtml, names: shownTargets.map(t => t.name) },
      rows: rowsM, outcomes: mk.outcomes, effectsHtml: mk.effectsHtml, effectsFrom: 1, critHtml: version.critical ? await enrich(version.critical, item) : "", flavor: it.flavor ?? "",
      setupHtml: setupRow, hasDamage: !!btn, card: cardLines,   // v0.0.764: no extra buttons on the card: the damage window offers them (Dirty Fighting, Steady Draw)
      shared: mres ? { d: multiRoll.dice.d.map(x => x.faces), mod: mod + (Number(data.mod) || 0) } : null,
      designer: { odds: (mres ? mres.map(r => ({ name: r.label ?? r.name, text: oddsText(r.chk).text })) : [{ name: "", text: oddsText(chk).text }]), mithril: it.automation ? `${TWOD12.automationRanks[it.automation] ?? it.automation}${it.automationNote ? ` (by hand: ${it.automationNote})` : ""}` : "" },
      sources: bonuses.map(b => `${b.effect}: ${b.dmg ? `+${b.dmg}${b.sub ? ` ${b.sub}` : ""}` : ""}${b.text ? ` ${b.text}` : ""}`),
      ...(wNow ? { weapon: weaponModel(wNow, { strike: useTraits.has("strike"), long: !!wUse?.long, thrown: !!wUse?.thrown, reload: data.reloadshot === "on", banes: kept("syn:hand") && handMods.some(h => h.id === "syn:hand"), oneHand: kept("syn:onehand") && useTraits.has("strike") && !isFists(wNow) && (Number(wNow.system?.hands) || 1) < 2, gained: gainedProps(actor, wNow), lost: lostProps(actor, wNow) }) } : {}),
      // v0.0.347 (Lucas, playtest 4: "Killer's Focus applied but there is no way of seeing it"): what this roll's damage takes from effects, by name and link
      applied: [...new Map([...bonuses.map(b => [b.effect, { name: b.effect, uuid: b.srcUuid ?? "" }]), ...steadyApplied.map(x => [x.name, x])]).values()]
    };
    // What the retarget needs to check the Tiers again with the same dice (brief 4.2)
    const dice = mres ? multiRoll.dice : { d: [{ faces: chk.d1 }, { faces: chk.d2 }, ...(chk.dropped ? [{ faces: chk.dropped }] : [])].map(x => ({ faces: x.faces, total: CC.dieValue(x.faces), first: x.faces[0] })), boonFaces: chk.boonFaces, baneFaces: chk.baneFaces };
    const lowOn = (multi ? perT : [{ uuid: targetToken?.document?.uuid ?? "", dcInfo }]).filter(p => p.dcInfo?.lowest).map(p => p.uuid);   // v0.0.976: a retarget keeps the lowest Defense on the creature it was for
    ccRoll = { dice: { d: dice.d.map(x => ({ faces: x.faces, total: x.total ?? CC.dieValue(x.faces), first: x.first ?? x.faces[0] })), boonFaces: dice.boonFaces ?? [], baneFaces: dice.baneFaces ?? [] },
      mod, adj: Number(data.mod) || 0, adjLabel: adjLabelOf(data), manualBoons: manB, manualBanes: manN, favored: data.favored === "on" || data.reloadshot === "on", doomed: data.doomed === "on",
      general: resolveModifiers(actor, (data.fx ?? []).filter(id => CC_GENERAL(String(id))), extraMods).sources, attrKey, srcKind: src.kind, forced: forcedTier || 0, ...(tierCap ? { tierCap } : {}), chip: src.chip, ...(src.vsKey ? { vsKey: src.vsKey } : {}), ...(src.against ? { against: src.against } : {}), ...(lowOn.length ? { lowest: lowOn } : {}) };
  }
  // v0.0.294 (chat cards addendum, brief section 13): an Action that makes no roll gets the new card too: no category line, no Effects box,
  // the Trigger under the meta lines, the granted Action's row, the numbered steps of its chain, the Flavor at the foot
  if (!ccModel && version.noTiers && !saveAct) {
    const NR = await import("./noroll.mjs"), { heldRun } = await import("./moment.mjs");
    // v0.0.411: a Structure block's Special (Judge's 0 AP); Pack CARD-ONE step 3: it is a card line now (cardLines.before), drawn in its place
    // v0.0.525 (B2-015, Shake Off): a Version whose roll a button makes shows the card's Save line (its button) and its Tiers (cardLines), not its Effect text
    const chipCard = !!cardLines && (version.chipTiers ?? []).length === 3 && !!String(version.chipRoll ?? "").trim();
    const vText = [version.special && !cardLines ? `<b>Special:</b> ${version.special}` : "", chipCard ? "" : version.effects ?? ""].filter(Boolean).join(" ");
    const vHtml = vText ? await enrich(vText, item) : "", use = NR.splitUse(vHtml);
    const tActor = u => { try { const d = fromUuidSync(u); return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { return null; } };
    const first = targets[0] ? tActor(targets[0].uuid) : null;
    const after = String(version.after ?? "").trim(), from = it.trigger?.moment && after && (targets.length || it.reactsTo === "self") ? 1 : 0;   // v0.0.887: "used on: you" (Kindling) needs no target
    const waits0 = /^after the damage/i.test(NR.chainOf(after)[0]?.label ?? "");   // v0.1.35 (Death's Reprieve): its first step already waits for the damage
    const steps = after ? NR.stepsOf(after, { guard: /@Guard\[rally/i.test(after) && first ? (Number(first.system?.rallyHeal) || null) : null }) : [];
    // the granted Action: a PC's weapon must reach the triggering creature (Opportunity Attack). v0.1.36: asked of what the button uses, not of its
    // label, on a Reaction with no movement before it (the Charge's Basic Attack comes after its move)
    const { asksBasicAttack } = await import("./freeuse.mjs");
    let useOff = "";
    const useName = use.name;
    if (use.anchor && actor.type !== "npc" && asksBasicAttack(use.target) && costsR(it) && !/@Move\[/i.test(vText) && selfToken && targets.length === 1) {
      const tok = (() => { try { return fromUuidSync(targets[0].uuid)?.object ?? null; } catch (e) { return null; } })();
      const reaches = (actor.itemTypes?.weapon ?? []).filter(w => w.system.wielded).map(w => { const r = weaponRanges(w, s.reach ?? 1); return { name: w.name, max: Math.max(0, ...`${r.melee ?? ""}/${r.ranged ?? ""}`.split("/").map(Number).filter(n => n > 0)) }; });
      if (tok && tok !== selfToken) useOff = NR.reachProblem(reaches, squaresBetween(selfToken, tok), tok.name);
    }
    ccModel = {
      v: 1, kind: "noroll", name: item.name, auto: autoChip(it.automation, it.automationNote), freq: effectiveFrequency(it), cost: `${timeWord(opts.asReaction ? { reaction: true } : it, version.ap)}${priceTail(version)}`,   /* v0.0.525: asReaction */ traitsHtml: useTraits.size ? traitsHtml(useTraits) : "",
      tline: { distTip: distanceNote(it, weapon ?? previewWeapon ?? null), targets: it.targets ?? "", dist: sqText(distanceText(it, weapon ?? previewWeapon ?? null)), area: "", names: shownTargets.map(t => t.name) },
      triggerHtml: it.triggerText ? await enrich(esc(it.triggerText), item) : "", triggerLabel: it.reactionKind === "interrupt" ? "Interrupt" : "Trigger",
      // v0.0.613 (playtest 24, I7): the granted Action's button stays in the text (no "Granted Action" row of its own: one button for one thing)
      effectHtml: NR.inlineUse(vHtml, { off: useOff, name: useName }), useHtml: "", useName, useOff, card: cardLines,
      steps, afterDone: from && !waits0 ? steps.filter(x => x.k === 0).map(x => `0|${x.side}`) : [],
      // used while a Strike's damage is held (the Reactions message): its "After the damage" step waits for that damage to land
      afterWait: heldRun.on && NR.waitsForDamage(after) && first ? { actor: first.uuid, token: targets[0].uuid } : null,
      flavor: it.flavor ?? "", designer: { mithril: it.automation ? `${TWOD12.automationRanks[it.automation] ?? it.automation}${it.automationNote ? ` (by hand: ${it.automationNote})` : ""}` : "" }
    };
  }
  // v0.0.748 (Lucas on v0.0.747: "The chat card when the dice are being 'waited on' [...] looks like the old save card"): a Save Action's card is
  // posted in the Save card's look at once (its rows waiting), not the old block that ccSaveOnCard replaced a moment later
  if (!ccModel && saveAct && !version.noTiers) {
    try {
      const I = await import("./inline.mjs"), cfg0 = I.saveActionCfg(actor, item, version, src);
      ccModel = { v: 1, kind: "save", name: item.name, auto: autoChip(it.automation, it.automationNote), freq: effectiveFrequency(it), cost: `${timeWord(it, version.ap)}${priceTail(version)}`, traitsHtml: useTraits.size ? traitsHtml(useTraits) : "",
        tline: { targets: it.targets ?? "", dist: sqText(distanceText(it, weapon ?? previewWeapon ?? null)), area: "", names: targets.map(t => t.name), retargetKind: "retargetSave" },
        triggerHtml: it.triggerText ? await enrich(esc(it.triggerText), item) : "", triggerLabel: it.reactionKind === "interrupt" ? "Interrupt" : "Trigger", flavor: it.flavor ?? "", card: cardLines,
        saveName: `${TWOD12.attributes[cfg0.attr] ?? cfg0.attr} Save`, dc: cfg0.dc, tiers: await I.saveTierOutcomes(cfg0), creatures: targets.map(t => ({ uuid: t.uuid, name: t.name, result: null, damageDone: false, hasDamage: false })),
        designer: { mithril: it.automation ? `${TWOD12.automationRanks[it.automation] ?? it.automation}` : "" } };
    } catch (e) { console.warn("twod12 | the Save card's first look", e); ccModel = null; }
  }
  // v0.0.783 ([Chain], Lucas 2026-12-15): a [Chain] Action used against 2 or more creatures lists them on its card, in order, until Begin
  // (chainrun.mjs; the state is flags.twod12.chainRun, drawn for each viewer by twod12.mjs ccRender); its dc:targets chips are what its Begin rolls
  let chainRun = null;
  // v0.0.784: a [Chain, Save] Action's links are the creatures its Save card lists (each saves in turn: chainrun.mjs saveHere)
  // v0.0.977 (Lucas: "Build layout A"): Assess has its own card, the roll and what is learned in one (chatcards.mjs assessCardHtml); with no target it keeps the roll's
  if (basicKey === "assess" && ccModel?.kind === "attack" && targetToken?.actor) {
    const { kindName } = await import("./assess.mjs");
    Object.assign(ccModel, { kind: "assess", assess: { who: actor.name.replace(/\s*\([^()]*\)\s*$/, ""), name: kindName(targetToken.actor.name), chk: String(assessChk?.label ?? "").replace(/ Check$/, "") } });
  }
  if (ccModel && dlgWarns.length) ccModel.warns = [...new Set(dlgWarns)];   // v0.0.880: the card's ⚠ (chatcards.mjs warnMark)
  if (ccModel && ovData && ((ovData.school?.length ?? 0) + (ovData.path?.length ?? 0) > 0)) {
    const nC = Number(ovData.carry) || 0, nE = Number(ovData.echo) || 0, times = n => (n > 1 ? ` ×${n}` : "");
    const sLab = { carry: `Carry${times(nC)} (+${2 * nC} sq)`, echo: `Echo${times(nE)} (+${nE} round${nE === 1 ? "" : "s"})`, safe: "Safe (enemies only)" };
    ccModel.overcast = { cost: ovData.extraSurge ?? 0, labels: [...[...new Set(ovData.school ?? [])].map(k => sLab[k] ?? (isHeighten(k) ? heightenLabel(k, it.ranks) : k)), ...(ovData.path ?? []).map(p => `${p.label}: ${plainEnrichers(p.text)}`)] };
    // v0.0.945: a stretch's buttons are buttons; one on a Tier has its button on that Tier's line, so here it is words
    const path = await Promise.all((ovData.path ?? []).map(async p => `${esc(p.label)}: ${p.gives && (p.tiers?.length || areaSet?.zone) ? esc(plainEnrichers(p.text)) : await enrich(p.text, item)}`));
    ccModel.overcast.html = [...ccModel.overcast.labels.slice(0, ccModel.overcast.labels.length - path.length).map(esc), ...path].join(" \u00b7 ");
  }
  if (ccModel && cancelled) ccModel.overcast = { cost: ovSurge, labels: [`cancelled (${cancelled})`] };   // v0.1.42
  if ((ccModel?.kind === "noroll" || ccModel?.kind === "save") && useTraits.has("chain")) { try { chainRun = (await import("./chainrun.mjs")).chainAtUse({ actor, item, version, selfToken, traits: useTraits, targets: ccModel.kind === "save" ? targets : null }); } catch (e) { console.warn("twod12 | chain", e); } }
  const html = ccModel ? CC.cardContent(chainRun ? { ...ccModel, chain: chainRun } : ccModel) : `<div class="twod12 chat action" style="${cardVars(color)}">
    ${cardHead(item.name, categoryText(it), costBadge({ castingTime: it.castingTime, versions: [version], reaction: it.reaction }), effectiveFrequency(it), it.automation, it.automationNote)}
    ${flavorHtml(it)}
    ${useTraits.size ? `<div class="traits">${traitsHtml(useTraits)}</div>` : ""}
    ${trow}${areaRow}${setupRow}
    ${(useTraits.size || trow) && (chk || mres || rows || effectsHtml || bonusRows) ? `<div class="orn">&#10022; &#10022; &#10022;</div>` : ""}
    ${chk ? checkHtml(title, chk, [chip, chk.forced ? "Tier forced" : ""].filter(Boolean), { status: version.noTiers }) : ""}
    ${mres ? multiCheckHtml(title, multiRoll.dice, mres.map(r => ({ name: r.name, label: r.label, chk: r.chk, chips: r.chips, odds: showOdds() ? oddsText(r.chk).text : "" })), [chip, forcedTier ? "Tier forced" : ""].filter(Boolean)) : ""}
    ${(chk || mres) && rows ? `<div class="orn">&#10022;</div>` : ""}
    ${rows ? `<table class="tiers">${rows}</table>` : ""}
    ${rows && (chk || mres) ? `<div class="orn">&#10022;</div>` : ""}
    ${chk && rows && showOdds() ? oddsRow(chk) : (chk && showOdds() && !rows ? oddsRow(chk) : "")}
    ${bonusRows}
    ${critHtml}${effectsHtml}
    ${fxn.all.length && !effectsOff ? `<div class="fxrow">&#10022; ${fxNames(fxn.all)}</div>` : ""}
    ${btn}${isSelf && !String(it.area ?? "").trim() ? "" : targetsRowHtml(targetEntries(targets, selfToken?.document?.disposition ?? 1), { retarget: true })}${applyAfterHtml(version, targets, selfToken, it.trigger?.moment ? 1 : 0)}</div>`;
  // v0.0.195 (Lucas): a movement-only Action (Advance, Evade, Crawl) in combat starts its movement with the banner (squares left, Done) and
  // posts one short line when it ends, instead of a card whose button then posted the movement (two messages for one step).
  const mvInner = pureMove(it, version, basicKey);
  let bannerMove = false;
  if (mvInner && game.combat?.started && canvas?.ready) {
    const { parseInline, stampChip } = await import("./inline.mjs"), { handleMove } = await import("./move.mjs");
    const cfg = stampChip("Move", parseInline("Move", mvInner), item);   // v0.0.781: its Action (speedFor), as a chip in its text
    // v0.0.900 (Lucas, armor-cuir-bouilli: "doesnt work"): the item goes with it, so the movement knows its Action (actionTerrain: Cuir Bouilli names Evade)
    // v0.0.591 (the Situational tab, G1 / P24 B): a movement card's Special (Crawl, Tumble, Sneak) is the HUD's muted second line
    const { specialNote } = await import("./sitframe.mjs");
    bannerMove = (await handleMove({ ...cfg, who: "self", banner: item.name, bannerAp: apCost, bannerNote: specialNote(item.system) }, { actor, token: selfToken, item })) === true;
  }
  // v0.0.292: the roll dialog's roll mode, for this roll only (the chat's own mode stays as it is)
  const rdMode = rollModeData(data.rollMode);   // v0.0.620: V14's applyMode first; v0.0.653: roll.mjs rollModeData, shared with the Check window's callers
  // v0.0.604 (the book, Sorcerer: Fire Bloodline): a bloodline's stacks: Stoke readies the release; a matching Action releases it, reads its heat, gains a stack
  let blood = null;
  try { blood = await bloodOnUse(actor, item, apCost); } catch (e) { console.warn("twod12 | blood stacks", e); }
  // v0.0.612 (Sorcerer S31; fxrules.mjs, a `moment` rule's trigger "afterAction"): "after you use a [Fire, Spell] Action of 2 AP or more, once a turn"
  // v0.1.3 (C4, H10): all that is known of this use, for the rules that answer it (automation.mjs afterUseRules); moved (v0.0.788): action:moved-user
  const used = { traits: rollTraits(rollUse, src, actionSlugOf(item)), ap: version.ap, weapon: isWeapon ? weapon ?? previewWeapon : null, reaction: asRx, released: Number(blood?.release) > 0, moved: movesUser(useTraits, version, basicKey), on: partiesOf(actor, shownTargets, targetObjs) };   // v0.1.8: on, its targets, each asked by itself
  used.overcast = wasOvercast;   // v0.1.35: action:overcast
  try { const { useStarted } = await import("./affected.mjs"); await useStarted(actor, item, { ...used, paid: apCost }); } catch (e) { console.warn("twod12 | an Action's Escalation", e); }
  try { await (await import("./automation.mjs")).applyAfterActionMoments(actor, item, apCost, used); } catch (e) { console.warn("twod12 | after an Action", e); }
  let answers = {};   // v0.1.34: whose Action this Reaction answered, for the Effects that end with it (bonus.mjs endAnswered)
  if (opts.triggerUuid) { try { const d = await fromUuid(opts.triggerUuid), who = d?.documentName === "Actor" ? d : d?.actor; if (who?.uuid) answers = { answers: who.uuid }; } catch (e) { /* unknown */ } }
  const logId = foundry.utils?.randomID?.() ?? "";   // v0.0.597: the Encounter Log's line of this use (a retarget renames its targets)
  const animModLabel = String(src?.chip ?? "").replace(/\s*[+\u2212-]\s*\d+$/, "") || "Modifier";
  const rollAnim = mres
    ? buildSharedRollAnim(multiRoll?.dice, { title: item.name, mod: mod + (Number(data.mod) || 0), modLabel: animModLabel })
    : (chk ? buildRollAnim(chk, { title: item.name, modLabel: animModLabel, actorUuid: actor?.uuid ?? "", targetUuid: targetActorUuids[0] ?? "" }) : null);
  // v0.0.979 (book, Chapter 10, Knowing the spell): what each creature of the other side knows of the casting (spellknow.mjs; the GM's fold)
  let knows = null;
  try { knows = whoKnows(item, useTraits, selfToken, game.combat?.started ? game.combat.combatants.map(c => c.token?.object).filter(Boolean) : canvas?.tokens?.placeables ?? [], (o, t) => perceive(o, t, { loe: !coverBetween(o, t)?.noLoE }).level); } catch (e) { console.warn("twod12 | who knows the spell", e); }
  const cmsg = bannerMove ? null : await ChatMessage.create({
    ...rdMode,
    speaker: ChatMessage.getSpeaker({ actor }),
    content: html,
    rolls: mres ? multiRoll.rolls : (chk?.rolls ?? []),
    flags: {
      twod12: {
        ...(rollAnim ? { rollAnim } : {}),
        ...(knows ? { knows } : {}),
        ...(ccModel ? { cc: ccModel, ccRoll } : {}),
        ...(chainRun ? { chainRun: { ...chainRun, logId } } : {}),   // v0.0.783: a [Chain] Action's links (chainrun.mjs)   // v0.0.283: the new card's model (drawn for each viewer) and the dice, for the retarget
        ...(data.rd ? { rd: data.rd } : {}),   // v0.0.292 (PACK ROLL-DIALOG): the roll dialog's named sources (on chips only), per creature and shared
        action: {
          self: isSelf,
          traits: keptTraits,
          color,
          bonuses,
          held,   // v0.0.710: the once-a-round bonuses chosen after the roll (the card's extra damage buttons)
          weaponSub: data.weaponSub || weapon?.system?.subtype || "",
          igTraits: [...rt],   // v0.0.852 (M4): the roll's traits (its name among them), for the ignoresGuard rules each damage row reads (ccdamage.mjs)
          empowered: damageStep,
          reloadShot,   // v0.0.582 (Lucas, 2026-11-29, B3-011: "Yes"; book, Chapter 15, Reload): its damage adds 1[D] (reloadExtraD)
          actorUuid: actor.uuid,
          itemId: item.id,
          via: item.viaAction ?? "",   // v0.0.877 (E11): the Action whose card it was used from (its damage's lines read action:via)
          logId,
          ap: version.ap,
          ...(ovData?.echo ? { echo: Number(ovData.echo) } : {}),   // v0.0.952: Echo's rounds, for what its Tiers, Saves and buttons give
          ...(ovData?.safe ? { safe: true } : {}),   // Safe, for the Trail its movement leaves (trail.mjs)
          ...(stretches.length ? { stretches } : {}),   // v0.0.945: the Overcast stretches chosen, for the damage
          apPaid: apCost,   // v0.0.219: what was really spent (a granted use: its own cost), for a Charge given up
          tier,
          total: chk?.total ?? null,   // v0.0.174: the roll's result (Forced Movement against an Immobilized creature compares it with the Action DC of what holds it)
          results: mres ? mres.map(r => ({ uuid: r.uuid, name: r.label, tier: r.chk.tier, crit: r.chk.crit, bonuses: r.bonuses, held: r.held ?? [], total: r.chk.total })) : undefined,
          crit: !!chk?.crit, areaPoint: areaOutcome?.point ?? null,   // v0.0.249: the chain after the damage reads them (Prone on a Critical, a Push from the area's center)
          after: version.after ?? "", noTiers: !!version.noTiers,   // v0.0.250: a no-damage Version's chain runs from the card's Apply buttons
          weaponId: weapon?.id ?? "",
          drawnWeaponId,
          thrown: !!wUse?.thrown,   // v0.0.407 (book, Chapter 15, Thrown): thrown, its [W] deals 1 less on Tiers 2 and 3
          mode: opts.splitMode ?? "",
          ...(heldLess.length ? { heldLess } : {}), ...(ownCut ? { cut: ownCut } : {}),   // v0.1.34: a target's place taken; a stretch's own damage cut
          triggerUuid: opts.triggerUuid ?? "",   // v0.0.409: a Reaction's triggering creature (@Condition[...|to:trigger])
          ...(!saveAct && userGives.length ? { saveGives: { list: userGives, at: onceNow("turn", game.combat) } } : {}),   // v0.1.44: for the Saves its text asks for (inline.mjs castGives)
          ...(opts.held ? { answered: opts.held } : {}),   // v0.1.42: the Action it answered, for a chip's when:
          heldTargets: opts.heldTargets ?? [],   // v0.0.684 (E7): an Interrupt on "would use an Action": that Action's targets (an @Effect chip's vs:held)
          smiteMore,   // v0.0.409 (Smite): the Reaction Point spent for 1 more Smite die
          blood,   // v0.0.604: { release (stacks released: 1d8! each to the first target; v0.0.613), heat (stacks held: Heartfire's heat dice), escalation, name, source (the releasing Action's name) }
          attrVal: src.kind ? (Number(src.mod) || 0) : 0,   // [Mod]: the Modifier used on the roll (also Cleave's damage)
          isWeapon: modOnWeapon(src, useTraits),
          escalation: escCost > 0,   // the effects it applies end with the encounter (escalation.mjs)
          fxOnUse: true,   // its automatic effects were applied on use: the damage card doesn't apply them again
          ridersOnDamage: true,   // v0.0.283: except a damaging Tier's own effects (riders): the damage message applies them when the damage lands
          attrMode: src.attrMode, ...(item.noModView ? { noMod: true } : {}),
          nl: dealsNl,
          targets,
          preStrained,
          attrLabel: src.kind === "attribute" ? (TWOD12.attributes[attrKey] ?? "") : (src.chip ?? ""),
          saveDc: it.traits.has("save") ? saveDcOf(src, s.attributes) : TWOD12.baseDC   // v0.0.520 (B1-006): another Save its card asks for: 13 unless it writes one
        }
      }
    }
  });
  // v0.0.703: a creature's own rules that raise its Escalation when an Action rolls against it (the Scoundrel's Swing and a Miss: an enemy's [Strike] gets
  // a Tier 1). v0.1.3 (R16): any Action's roll, each target with its own Tier; only a [Strike]'s Tier 1 was asked
  if (rollsAtOthers && !saveAct && !version.noTiers && (mres || chk) && game.combat?.started) {
    try {
      const { raiseEscalation } = await import("./escalation.mjs");
      for (const t of mres ? mres.map(r => ({ uuid: r.uuid, chk: r.chk })) : targets.map(t => ({ uuid: t.uuid, chk }))) {
        const doc = await fromUuid(t.uuid).catch(() => null), tActor = doc?.documentName === "Actor" ? doc : doc?.actor;
        if (!tActor || tActor.uuid === actor.uuid) continue;
        for (const h of escalationAtRoll(tActor, game.combat, { user: actor, ...(seenBy(tActor, actor) ?? {}), tier: t.chk?.tier, crit: !!t.chk?.crit, use: { item, ...used } })) {
          const kept = {}; stampOnce(h.rule, tActor, kept, h.key);
          await writeOnce(tActor, kept);
          await raiseEscalation(tActor, "hook", { combat: game.combat, label: `${tActor.name}: ${h.effect?.name ?? "a roll against it"}` });
        }
      }
    } catch (e) { console.warn("twod12 | Escalation at a roll", e); }
  }
  // v0.1.35 (Battle Rhythm): and the roller's own rules, at its own roll, each target with its own Tier
  if (rollsAtOthers && !saveAct && !version.noTiers && (mres || chk) && game.combat?.started) {
    try {
      const AU = await import("./automation.mjs"), tierOf = new Map((mres ?? []).map(r => [r.uuid, r.chk]));
      await AU.raiseAtOwnRoll(actor, item, used.on.map(t => { const c = mres ? tierOf.get(t.uuid) : chk; return { ...t, tier: c?.tier, crit: !!c?.crit }; }), { ...used, paid: apCost });
    } catch (e) { console.warn("twod12 | Escalation at its own roll", e); }
  }
  // v0.0.613 (playtest 24, B14: "OC: Vulnerable 1; Demoralize vs OC"): written as soon as the card is posted, before the effects it applies
  // (the log keeps the order lines arrive in). v0.0.223: the Encounter Log (enclog.mjs): the Action, its AP, each target with its tier (a Save: who saves). A movement-only Action logs its movement instead.
  if (!bannerMove) {
    try {
      const { logAction, withoutSelf } = await import("./enclog.mjs"), LF = await import("./logfacts.mjs");
      const tgs = (isSelf && !String(it.area ?? "").trim()) || basicKey === "charge" ? [] : mres ? mres.map(r => ({ uuid: r.uuid, name: r.label ?? r.name, tier: r.chk.tier, crit: !!r.chk.crit })) : targets.map(t => ({ ...t, tier: version.noTiers ? null : tier, crit: !!chk?.crit }));
      const r0 = mres?.[0]?.chk ?? chk ?? null;
      const roll = r0 ? {
        dice: [...(r0.d1 ?? []), ...(r0.d2 ?? [])].slice(0, 3),
        mod: Number(r0.mod) || 0,
        boons: Number(r0.bo) || 0,
        banes: Number(r0.ba) || 0,
        netBB: r0.state ? r0.state[0].toUpperCase() + r0.state.slice(1) : ((Number(r0.bo) || 0) - (Number(r0.ba) || 0) ? `${(Number(r0.bo) || 0) - (Number(r0.ba) || 0) > 0 ? "+" : ""}${(Number(r0.bo) || 0) - (Number(r0.ba) || 0)} B/B` : ""),
        state: r0.state ?? "",
        total: Number(r0.total) || 0,
        dc: Number(r0.dc) || 0,
        def: it.vs === "armor" ? "AD" : it.vs === "ward" ? "WD" : (TWOD12.attributes[it.vs] ?? ""),
        doubles: !!r0.doubles,
        crit: !!r0.crit,
        src: LF.sourcesOf(r0)   // v0.0.972: what gave each Boon and Bane
      } : null;
      // v0.0.511 (core rework section R, batch 4): Flanking on each target of a [Melee] Action (flanking.mjs, the rule the roll dialog used)
      // v0.0.986 (Lucas's log: Basic Attacks and Smite were left out, a Darting Blade that got no Boon was in): a Flanking Boon is one the roll had
      tgs.forEach((t, i) => { const n = LF.flankOf(mres ? mres[i]?.chk : chk); if (n) t.flank = n; });
      if (useTraits.has("melee") && selfToken && canvas?.ready) {
        try {
          const { flankingFor } = await import("./flanking.mjs");
          for (const t of tgs) { const tok = canvas.tokens?.placeables?.find(x => x.document?.uuid === t.uuid || x.actor?.uuid === t.uuid); if (!tok || t.flank) continue; const fl = flankingFor(selfToken, tok, undefined, null, rollSet); if (fl.raw > 0 && !fl.boons) t.flankCancel = true; }
        } catch (e) { /* no flanking info */ }
      }
      // v0.0.597 (playtest 20: "Pass Through vs GW2"): the user is never written as its own target (a Grave Wisp that had itself targeted); an area's
      // own "You too" still is
      const selfIds = String(it.area ?? "").trim() ? [] : [selfToken?.document?.uuid, actor.uuid];
      // v0.0.972 (Lucas: "Build the log update"): each target's square, distance, Cover and conditions, and its own roll beside others'
      for (const t of tgs) { const tok = LF.tokenOf(t.uuid); Object.assign(t, LF.targetFacts(selfToken, tok, { cover: areaOutcome?.cover?.[tok?.id] ?? null })); }
      if ((mres?.length ?? 0) > 1) mres.forEach((r, i) => { tgs[i].roll = LF.rowRoll(r.chk); });
      logAction(selfToken ?? actor, item, { facts: LF.userFacts(selfToken, actor), ap: version.ap, targets: withoutSelf(tgs, selfIds), save: saveAct ? (TWOD12.attributes[it.vs] ?? it.vs ?? "") : "", free: !!opts.free, roll, start: !!opts.encStart, id: logId, traits: useTraits, weapon: it.traits.has("weapon") ? previewWeapon : null });
    } catch (e) { console.warn("twod12 | encounter log", e); }
  }
  // v0.0.613 (playtest 24, I5): the first Action used ends the start of the encounter (a use of the start itself doesn't)
  if (!opts.encStart && game.combat?.started) { try { await (await import("./encstart.mjs")).endStart(game.combat); } catch (e) { /* no combat */ } }
  // A version with no roll has no Damage button: its automatic effects are applied now (to the targets, or to you for Self Actions).
  // A map Zone Effect on a non-Area Version (e.g. a Mode that creates fixed Difficult Terrain around you) is placed automatically on the map.
  if (version.noTiers && (version.fx?.all ?? []).length) {
    if (!areaSet) {
      const zn = await zoneOf([version]);
      if (zn) {
        for (const u of zn.uuids) zoneSkip.add(u);
        if (zn.zone.shape !== "trail" && selfToken && canvas?.ready && canvas.grid?.isSquare) {
          try {
            const { startTemplate } = await import("./template.mjs");
            const t = zn.zone.ends?.duration, rounds = (t?.until === "rounds" ? t.rounds : 0) + (t?.until === "rounds" ? Number(ovData?.echo) || 0 : 0);
            const zOut = withOvercast(zn.zone, ovData ?? {});
            await startTemplate({ shape: zn.zone.shape || "emanation", distance: Math.max(1, Number(zn.zone.size) || 1), at: "self", quick: true, auto: true, places: true, rounds, zone: zOut, source: item.name }, { token: selfToken, ap: version.ap });
          } catch (e) { console.warn("twod12 | self Zone", e); }
        }
      }
    }
    const auto = version.fx.all.filter(x => x.mode === "auto" && !zoneSkip.has(x.uuid)).map(fxGift);
    // onSelf (v0.1.34): a Reaction for "you or an ally", used for yourself
    const gave = await giveFx(auto, isSelf || (opts.onSelf && !targets.length) ? [actor.uuid] : targets.map(t => t.uuid), { ...originInfo(actor.uuid), srcName: item.name, escalation: escCost > 0, ...echoRounds(ovData?.echo), ...safeOnly(ovData?.safe), ...(src.kind ? { mod: Number(src.mod) || 0 } : {}), cause: { actionName: item.name, ap: version.ap, traits: keptTraits, ...answers } }, xValue(version), { msg: cmsg, grant: true });   // v0.0.742: its context (no Tier)
    // v0.0.260 (Lucas, Double Shot): the granted uses an applied effect brings are buttons on the card, one per use (freeuse.mjs)
    if (auto.length && cmsg && gave) await attachGrantCard(cmsg, actor, auto.map(x => x?.uuid ?? x));
  }
  // v0.0.261 (Lucas, Divine Intervention): a Reaction with a moment runs its chain by itself on the creature it answered for (no Apply button)
  // v0.0.418 (playtest 5, G8: Rebuke's Hindered never landed): a Save Action that deals no damage has no Damage button either, so its chain (its
  // Effect line: "The target is Hindered (EoT)") runs now on its targets, whatever they roll; a damaging one's chain waits for its damage
  const saveNoDamage = saveAct && !version.noTiers && !["t1", "t2", "t3"].some(t => (version[t] ?? []).length);
  // v0.0.426 (the audit's gap): the chain a damage-free Save Action runs on use, kept on its Save card so that a retarget runs it for the new creatures
  const useChain = saveNoDamage && String(version.after ?? "").trim()
    ? (chainSteps(version.after)[0]?.chips ?? []).filter(c => { const key = String(c).replace(/\{[^}]*\}$/, ""); return ![1, 2, 3].some(n => String(version[`x${n}`] ?? "").includes(key)); }).join(" ") : "";
  // A Save Action: a Save card for the creatures in the area (each player rolls their own), and the area remembers it for [HT] (v0.0.159).
  if (saveAct && !version.noTiers) {
    try {
      const { postSaveFor, saveActionCfg } = await import("./inline.mjs");
      const cfg = saveActionCfg(actor, item, version, src);
      if (ovData?.echo) cfg.echo = Number(ovData.echo);   // v0.0.952
      if (ovData?.safe) cfg.safe = true;
      if (Number(blood?.release) > 0) cfg.release = { n: Number(blood.release), source: blood.source };   // v0.1.11 (Stoke on a Save spell)
      cfg.logId = logId;   // v0.0.881 (the Ash Cult report: Save Actions showed "0 (0)"): its damage lines name this use's log line
      if (!it.area && it.traits.has("ranged")) cfg.fromYou = true;   // v0.0.981: its Cover is counted from the user's square (saveRowMods)
      if (userGives.length) cfg.userGives = userGives;
      if (opts.held) cfg.answered = opts.held;   // v0.1.42
      Object.assign(cfg, answers);   // v0.1.55
      cfg.empOn = stepOf(data.empowered) > 0;   // v0.0.468 (Lucas, checklist v0.0.467: "if I click on empowered on the roll dialog, it doesnt ask"): the dialog's Empowered (the condition's chip or one added by hand)
      cfg.nonlethal = dealsNl;   // v0.0.458: its damage Nonlethal when it has the trait or was switched to it
      if (nlSwitched) { cfg.boon = (Number(cfg.boon) || 0) + 1; cfg.nlSwitched = true; }   // the switch: every creature gains 1 Boon on its Save (book, Chapter 4)
      // the core rework A4 (Lucas, 2026-11-21; book, Chapter 1, Save Actions): the user's own Boons don't apply, its Banes do, turned around: after
      // cancelling the user's Boons and Banes, each Bane left gives every target 1 Boon on its Save (Doomed: 5, their Saves Favored)
      // v0.0.536 (book, Chapter 1, Save Actions): the user's Banes left (at most 4) give that many Boons; the user's Doomed makes their Saves Favored
      // v0.0.645: calc.mjs saveTurned, the same function the dialog's preview reads (v0.0.962: through effects.mjs saveUserSide, above)
      { const own = saveSide, ub = own.boons;   // v0.0.537: the dialog's Favored / Doomed (your own Doomed status is its chip) count
        if (ub) { cfg.boon = (Number(cfg.boon) || 0) + ub; cfg.userBanes = ub; }
        if (own.favored) cfg.userDoomed = true;
        if (own.by.length) cfg.userBy = own.by; }   // a list: Foundry splits a stored key at its dots, and a uuid has them
      const point = areaOutcome?.point ?? null;
      // v0.0.283 (pack chat-cards): this card becomes the Save card (v0.0.286: several targets too, a row each; an [HT] area's repeat keeps the old card)
      // v0.0.317 (Lucas: "without a target (setting the DC) it uses the old card"): no target is the new card too, empty, with its target button
      if (cmsg) {
        const { ccSaveOnCard } = await import("./inline.mjs");
        const model = { name: item.name, auto: autoChip(it.automation, it.automationNote), freq: effectiveFrequency(it), cost: `${timeWord(it, version.ap)}${priceTail(version)}`, traitsHtml: useTraits.size ? traitsHtml(useTraits) : "",
          tline: { targets: it.targets ?? "", dist: sqText(distanceText(it, weapon ?? previewWeapon ?? null)), area: "", names: targets.length ? [targets[0].name] : [] },
          triggerHtml: it.triggerText ? await enrich(esc(it.triggerText), item) : "", triggerLabel: it.reactionKind === "interrupt" ? "Interrupt" : "Trigger", flavor: it.flavor ?? "", card: cardLines,
          designer: { mithril: it.automation ? `${TWOD12.automationRanks[it.automation] ?? it.automation}` : "" } };
        await ccSaveOnCard(cmsg, cfg, targets, { model, point, chain: useChain ? { chips: useChain, attrVal: src.kind ? (Number(src.mod) || 0) : null, source: item.name, done: targets.map(t => t.uuid) } : null });
      } else await postSaveFor(cfg, targets, { point, source: item.name });
      const region = areaOutcome?.region;
      const rz = region?.getFlag?.("twod12", "zone");
      if ((rz?.inside ?? []).some(r => r.row === "hazardousTerrain")) {
        const { replaceWhole } = await import("./fxrules.mjs");
        const later = cfg.userGives ? { ...cfg, userGives: cfg.userGives.filter(m => !m.once) } : cfg;   // v0.1.39: what is for this casting alone (Veiled Cast) isn't on its later Saves
        await region.update({ "flags.twod12.zone": replaceWhole({ ...rz, inside: rz.inside.map(r => (r.row === "hazardousTerrain" ? { ...r, save: later, savePoint: point } : r)) }) });
        if (game.combat?.started) {
          const stamp = [game.combat.round, turnAt(game.combat)];
          for (const t of targets) {
            try {
              const td = await fromUuid(t.uuid), ta = td?.actor ?? td;
              if (ta?.isOwner) await ta.setFlag("twod12", "areaHits", { ...(ta.getFlag("twod12", "areaHits") ?? {}), [`z|${region.id}`]: stamp });
            } catch (e) { /* skip */ }
          }
        }
      }
    } catch (e) { console.warn("twod12 | Save Action", e); }
  }
  // v0.0.440 (Lucas, checklist: Reckoning "sends a very old chat version of it, asks creatures to be pushed" before its Save card): the chain run
  // on use comes after the card has become the Save card
  if ((it.trigger?.moment && version.noTiers || saveNoDamage) && String(version.after ?? "").trim() && targets.length) {
    const { runAfter } = await import("./inline.mjs");
    // v0.0.272 (pack RX): only its first step: the steps after a @Pause ("After the damage") stay buttons on the card (applyAfterHtml from step 1)
    // v0.0.421 (the audit: Reckoning gave every target Frightened before the Save): a chip that is also written in a Tier is that Tier's (it applies
    // with the Tier, to the creatures that get it), so the chain run on use leaves it out
    const inTier = c => { const key = String(c).replace(/\{[^}]*\}$/, ""); return saveNoDamage && [1, 2, 3].some(n => String(version[`x${n}`] ?? "").includes(key)); };
    try { await runAfter((/^after the damage/i.test(chainSteps(version.after)[0]?.label ?? "") ? [] : chainSteps(version.after)[0]?.chips ?? []).filter(c => !inTier(c)).join(" "), { actor, targets: targets.map(t => ({ uuid: t.uuid, name: t.name })), attrVal: src.kind ? (Number(src.mod) || 0) : null, message: cmsg, byItself: true, source: item.name, heldTargets: opts.heldTargets ?? [] }); } catch (e) { console.warn("twod12 | moment chain", e); }
  }
  // v0.0.631 (playtest 25, I2: Lucas, "The Shake Off card should automatically roll the save"): a chip of a no-roll Version written with the option
  // onuse runs by itself once the card is posted (Shake Off's @ShakeOff[save|onuse]: its Save opens at once); the card keeps the chip to click again
  if (version.noTiers) {
    const onUse = (String(version.effects ?? "").match(/@\w+\[(?:[^\[\]]|\[[^\[\]]*\])*\](?:\{[^}]*\})?/g) ?? []).filter(c => /\|\s*onuse\s*(?:\||\])/i.test(c));
    if (onUse.length) {
      try { const { runAfter } = await import("./inline.mjs"); await runAfter(onUse.join(" "), { actor, targets: targets.map(t => ({ uuid: t.uuid, name: t.name })), message: cmsg, byItself: true, source: item.name }); }
      catch (e) { console.warn("twod12 | a chip run on use", e); }
    }
  }
  // An Action that marks (Mark Quarry; v0.0.186 the Action's "Marks the target" box): the targeted creature becomes the marked one (mark.mjs).
  // v0.0.411 (pack F3): the turn's Strike state (Shifting Aim: hooks.mjs)
  if (useTraits.has("strike")) { try { await (await import("./hooks.mjs")).noteStrike(actor, useTraits); } catch (e) { console.warn("twod12 | strike state", e); } }
  let markSkipped = false;   // v0.0.613 (B6): a free mark (the start of the encounter, a grant) skipped in its pick
  // v0.0.613 (I5): opts.markToken: the creature already picked (the Situational tab's question at the start of the encounter), whatever is targeted
  // v0.0.631 (playtest 25, B5: Aveline Judged Sylwen, an ally): a mark whose Target names an enemy takes only an enemy, targeted or picked
  const selfTok = actor.getActiveTokens?.()[0] ?? null;
  const enemyOnly = /\benem(y|ies)\b/i.test(String(it.targets ?? "")) && !!selfTok;
  const markOk = t => !enemyOnly || areEnemies(selfTok, t);
  // v0.0.631 (playtest 25, B6: the start of the encounter's Judges logged with no target): the marked creature is written as the line's target
  const logMark = async t => { try { if (logId && t) { const E = await import("./enclog.mjs"); const LF = await import("./logfacts.mjs"); E.patchLine(logId, { "d.tg": [E.tgEntry({ uuid: t.document?.uuid ?? "", id: t.document?.id ?? t.id, name: t.name, ...LF.targetFacts(selfToken, t) })] }); } } catch (e) { /* no log */ } };
  // v0.0.631 (I3): a mark placed another way (the sheet) answers the Situational tab's question still open for this creature
  if (it.marksTarget && !opts.markToken) { try { (await import("./encstart.mjs")).closeAsk(actor.uuid); } catch (e) { /* none open */ } }
  const markTok = opts.markToken ?? (game.user.targets.size ? [...game.user.targets].find(markOk) ?? null : null);
  // v0.0.867 (Lucas, 2026-12-19): the mark is written on the Action's card, beside its target's name (chatcards.mjs footHtml), not in a line after it
  const markOnCard = async t => { if (cmsg) await appliedOnCard(cmsg, t.name, markedWord(it.markKind), `<b>${esc(t.name)}</b> ${markWords(it.markKind)} <b>${esc(actor.name)}</b>.`); };
  if (it.marksTarget && markTok) {
    try { await setQuarry(actor, markTok, it.markKind ?? ""); await logMark(markTok); } catch (e) { console.warn("twod12 | marking", e); }
    try { await markOnCard(markTok); } catch (e) { /* no card */ }
    // v0.0.613 (playtest 24, M1: Lucas, remove the line): no follow-up line with an Apply effect after a mark lands (the Situational tab's Marks entry removes it; a missed mark is placed again from the card with no target)
  }
  // v0.0.418 (playtest 5, G4: Judge with no target did nothing): used with no target, it asks on the map (click the creature's token); skipped,
  // the card keeps an Apply Effect button that marks the creature targeted when it is clicked
  else if (it.marksTarget) {
    try {
      const { pickBar } = await import("./pickbar.mjs"), mine = new Set(actor.getActiveTokens?.().map(t => t.id) ?? []);
      const { tokenDistance } = await import("./light.mjs"), { canSeeByRules } = await import("./sightgate.mjs");
      const within = Number(it.distance) || 0, needSee = /\bsee\b/i.test(String(it.targets ?? ""));
      const toks = (canvas?.tokens?.placeables ?? []).filter(t => t.actor && !mine.has(t.id) && t.visible !== false && !t.document?.hidden && markOk(t));
      const optsMark = toks.map(t => {
        const dist = selfTok ? tokenDistance(selfTok, t) : 0;
        const loe = selfTok && !noLoENeeded ? !coverBetween(selfTok, t)?.noLoE : true;
        const seen = !needSee || !selfTok ? true : (t.visible !== false && canSeeByRules(selfTok, t));
        const why = within && dist > within ? "Too far" : !loe ? "No Line of Effect" : !seen ? "Not seen" : "";
        return { id: t.id, label: t.name, token: t, off: !!why, why };
      });
      const { cardLink } = await import("./sitnames.mjs");   // v0.0.592 (R8): the Action's name opens its card; R7: the creatures as pictures (pickbar.mjs)
      const id = optsMark.length ? await pickBar({ icon: "fa-crosshairs", text: `<b>${cardLink(item.name, item.uuid)}</b>: Which creature?`, options: optsMark, cancel: "Cancel" }) : null;   // v0.0.591 (the Situational tab, R6, R11 / P2: Lucas, "Judge: Change from later to Cancel"): no "Click its token."
      const tok = id && id !== "done" ? optsMark.find(o => o.id === id && !o.off)?.token ?? null : null;
      const { postFollow } = await import("./followup.mjs");
      if (tok) { await setQuarry(actor, tok, it.markKind ?? ""); await logMark(tok); await markOnCard(tok); }
      // v0.0.613 (playtest 24, B6: "Skipping Judge fills the chat: one line, not a message per step"): a free use (its 0 AP use at the start of
      // the encounter, a granted use) skipped in the pick leaves one line: its card goes, and the Encounter Log writes nothing
      else if (opts.free) {
        markSkipped = true;
        try { clearMarkNudge(actor.uuid); } catch (e) { /* no canvas */ }
        try { if (logId) (await import("./enclog.mjs")).patchLine(logId, { off: true, why: "skipped" }); } catch (e) { /* no log */ }
        try { if (cmsg) await cmsg.delete(); } catch (e) { /* already gone */ }
        await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-forward", `<b>${esc(actor.name)}</b> skips ${srcLink(item.name, item.uuid)}.`, "fxm") });
      }
      else if (cmsg) await postFollow(cmsg, "fa-crosshairs", `No target: ${await enrich(`@Mark[${it.markKind ?? ""}]{Apply effect}`, item)} (target the creature, then click).`);
    } catch (e) { console.warn("twod12 | marking with no target", e); }
  }
  if (it.traits.has("spell")) { try { await masteryAfterCast(actor, item); } catch (e) { console.warn("twod12 | Mastery of a spell", e); } }   // v0.0.937
  // v0.0.412 (book, Mastery): the weapon a Strike was made with is noted for the encounter's end (no Mastery on a Tier 3 any more)
  if (!version.noTiers) { try { await masteryAfterRoll(actor, weapon, useTraits.has("strike")); } catch (e) { console.warn("twod12 | Mastery", e); } }
  // A version that rolls applies its automatic effects on use too, for the Tier each creature got: the tier's effects, the Effects row
  // on Tier 2 or 3, and the effects your bonuses add (Rimebrand's Hindered). Conditional ones stay on the damage card's Effects button.
  if (!version.noTiers) {
    // v0.0.283 (Ch. 1 Riders): a Tier's own effects ride on its damage: on a Tier that deals damage they wait for the damage message (applied if it lands)
    const ridesOn = t => (version[`t${t}`] ?? []).some(i => i.useW || i.useD || i.dice || i.useAt);
    const autoFor = t => [...(t >= 2 ? (version.fx?.all ?? []) : []), ...(ridesOn(t) ? [] : (version.fx?.[`t${t}`] ?? []))]
      .filter(x => x.mode === "auto").map(fxGift);
    const byBonus = bon => (bon ?? []).map(b => b.fxUuid).filter(Boolean);   // v0.1.37: another rule's Effect: it doesn't take this Version's X
    const how0 = { ...originInfo(actor.uuid), ...echoRounds(ovData?.echo), ...safeOnly(ovData?.safe), srcName: item.name, escalation: escCost > 0, ...(src.kind ? { mod: Number(src.mod) || 0 } : {}) };   // mod: the Action DC (11 + mod) of what it applies
    const how = t => ({ ...how0, cause: { actionName: item.name, tier: t, ap: version.ap, traits: keptTraits, ...answers } });   // v0.0.742: its context, the Tier each creature got
    // v0.0.748 (Lucas on v0.0.747: "Effects are being placed before Dice so Nice animations finish"): the Effects and conditions a Tier gives
    // wait for the dice, as its squares do (v0.0.728)
    try { await (await import("./rollanim.mjs")).whenRevealed(cmsg?.id); } catch (e) { /* no animation */ }
    if (mres) {
      for (const r of mres) if (r.chk.tier >= 1) for (const [u, x] of [[autoFor(r.chk.tier), xValue(version)], [byBonus(r.bonuses), null]]) await giveFx(u, [isSelf ? actor.uuid : r.uuid], how(r.chk.tier), x, { msg: cmsg });
    } else if (tier >= 1) {
      for (const [u, x] of [[autoFor(tier), xValue(version)], [byBonus(bonuses), null]]) await giveFx(u, isSelf ? [actor.uuid] : targets.map(t => t.uuid), how(tier), x, { msg: cmsg });
    }
    // v0.0.421 (the audit: Trip's Prone, Thwart Cut's Tier 1 Pressed, Trick Shots' Pin and Startle never applied): a condition written in a Tier
    // that deals no damage applies now, to each creature that got that Tier (a damaging Tier's conditions wait for its damage to land: ccdamage.mjs)
    const { tierConditionChips, tierEffectChips, chipsNow } = await import("./inline.mjs");
    // v0.0.683 (Feint's Boon an Effect item, Lucas): an Effect written in a no-damage Tier applies the same way (@Effect[...|who:targets])
    // v0.1.6 (Quick Shots: "Effect: The target is Hindered (EoT)"): the Effect line of an Action that rolls gives its conditions on every Tier
    const lineChips = tierConditionChips(version.effects);
    const tierConds = t => { if (ridesOn(t)) return []; const x = expandAsText(version[`x${t}`], item.system.versions, version, t); return chipsNow([...tierConditionChips(x), ...tierEffectChips(x), ...lineChips], opts.held); };
    const critMoved = new Set();   // the creatures whose Critical row counted here: its movement is one with the Tier's
    const giveConds = async (t, uuids, crit) => {
      const chips = t >= 1 ? [...tierConds(t)] : [];
      // the core rework batch 2: a Critical on a Tier with no damage (Shove's Prone, Trip's 1 AP [V] 1d6! Bl): its row is asked here (optional); its
      // conditions apply with the Tier's, its dice come as a damage card of their own
      if (crit && t === 3 && !ridesOn(t) && String(version.critical ?? "").trim() && uuids.length) {
        try {
          const C = await import("./critical.mjs"), rowText = String(version.critical).trim();
          const ans = await C.askCritical({ actor, item, rowText });
          if (ans.apply) {
            for (const u of uuids) critMoved.add(u);
            chips.push(...tierConditionChips(rowText), ...tierEffectChips(rowText));   // v0.0.686 (A3): its Effects too (Feint's Critical)
            C.runCritUses(rowText, actor);   // v0.0.539
            const gainAp = C.critRowAp(rowText);
            if (gainAp > 0 && game.combat?.started) {
              try {
                const CB = await import("./combat.mjs"), cb = CB.combatantOf(actor);
                if (cb) {
                  await CB.setAP(cb, CB.getAP(cb) + gainAp, `${item.name} (Critical)`, { quiet: true });
                  // v0.0.732 (Lucas: "Keep 'Skips' only"): no narration line
                }
              } catch (e) { console.warn("twod12 | Critical AP", e); }
            }
            const dice = C.critRowDice(rowText);
            if (dice.length) {
              const rolls = [], comps = [];
              for (const d of dice) comps.push(await C.critComponent(d, rolls));
              const { postCcDamage } = await import("./ccdamage.mjs");
              await postCcDamage({ actor, title: `${item.name}: Critical`, groups: [{ tier: 3, crit: true, comps, fx: [], riders: [] }], targets: uuids.map(u => ({ uuid: u, name: targets.find(x => x.uuid === u)?.name ?? "", tier: 3, g: 0 })), rolls, originUuid: actor.uuid, strike: !!item.system.traits?.has?.("strike"), traits: keptTraits, safe: !!ovData?.safe, note: "The Critical row's damage." });
            }
            // v0.0.686 (the audit, B1): Feint's Critical is its row's @Effect (Feinted (Critical)), applied with the row's other chips above
          }
        } catch (e) { console.warn("twod12 | the Critical row", e); }
      }
      if (!chips.length || !uuids.length) return;
      const { applyConditionChip } = await import("./inline.mjs");
      for (const chip of chips) { try { await applyConditionChip(chip, { targets: uuids.map(u => ({ uuid: u, crit: !!crit })), actor, message: cmsg, tier: t, cause: how(t).cause }); } catch (e) { console.warn("twod12 | a Tier's condition", chip, e); } }
    };
    if (mres) { for (const r of mres) await giveConds(r.chk.tier, [isSelf ? actor.uuid : r.uuid], r.chk.crit); }
    else await giveConds(tier, isSelf ? [actor.uuid] : targets.map(t => t.uuid), chk?.crit);
    // v0.0.440 (Lucas, checklist: Seizing Cut): a no-damage Tier's forced movement runs now too (Reposition 1 the target), then what follows it
    const moveNow = async (t, list) => {
      if (!(t >= 1) || ridesOn(t) || isSelf || !list.length) return;
      await (await import("./rollanim.mjs")).whenRevealed(cmsg?.id);   // v0.0.728: the squares wait for the dice (Shove's Push gave its Tier away)
      const { runTierMove, highestMoves } = await import("./inline.mjs"), { moveDistance } = await import("./move.mjs"), tierText = expandAsText(version[`x${t}`], item.system.versions, version, t);
      const run = highestMoves([tierText, list.some(x => critMoved.has(x.uuid)) ? version.critical : ""], cfg => moveDistance(cfg, actor)).texts;
      for (const text of run) try { await runTierMove(text, { targets: list, actor, message: cmsg, attrVal: src.kind ? (Number(src.mod) || 0) : null }); } catch (e) { console.warn("twod12 | a Tier's movement", e); }
    };
    if (mres) { for (const r of mres) await moveNow(r.chk.tier, [{ uuid: r.uuid, name: r.name }]); }
    else await moveNow(tier, targets.map(t => ({ uuid: t.uuid, name: t.name })));
  }
  // Actions used because of another Action do not count toward Frequency or the Strike limit.
  // v0.0.453 (playtest 6; the book, Chapter 7): an Unfailing Action that gets a Tier 1 (every target) keeps its Frequency; its Strike still counts
  const unfailed = useTraits.has("unfailing") && !!(mres ? mres.length && mres.every(r => r.chk.tier === 1) : chk && tier === 1);
  // v0.0.872 (Lucas, 2026-12-19): a Version that doesn't count toward the Frequency (noFrequency: Heat Haze's toggle) keeps it too
  if (!opts.free) await markUsed(actor, item, { keepFrequency: unfailed || !!version?.noFrequency, thisTurn: unfailed });
  if (unfailed && !opts.free) {
    try { await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-rotate-left", `<b>Unfailing</b>: a Tier 1, so ${srcLink(item.name, item.uuid)} isn't spent. ${esc(actor.name)} can use it again, but not this turn.`, "fxm") }); } catch (e) { console.warn("twod12 | Unfailing", e); }
    try { const { calloutFromDoc, emitTriggerCallout } = await import("./triggerfx.mjs"); emitTriggerCallout(calloutFromDoc(item, { kind: "gold", kicker: `${actor.name} · Unfailing`, sub: `Tier 1 — ${item.name} is not spent`, actorUuid: actor.uuid })); } catch (e) { /* no fx */ }
  }
  else if (opts.countAtWill) { const { markAtWill } = await import("./usage.mjs"); await markAtWill(actor, item); }
  // v0.0.494 (Playtest 8 Pass 1): target becomes immune to your Demoralize (EoE)
  if (basicKey === "demoralize" && !opts.free) {
    const dTargets = (mres ? mres.map(r => r.uuid) : targets.map(t => t.uuid)).filter(Boolean);
    if (dTargets.length) await markDemoralized(actor, dTargets);
  }
  // v0.0.517: Hide or Sneak used: the HUD's Hiding entry shows for the rest of this turn (to add or fix by hand)
  if (basicKey === "hide" || basicKey === "sneak") { try { await (await import("./hide.mjs")).markHidTurn(actor); } catch (e) { /* no combat */ } }
  // v0.0.513 (the Hide package): Hide, Seek and Point Out apply their Tiers (hide.mjs)
  if (["hide", "seek", "pointOut"].includes(basicKey) && !version.noTiers) {
    try {
      const H = await import("./hide.mjs");
      await (await import("./rollanim.mjs")).whenRevealed(cmsg?.id);   // v0.0.731 (Lucas: "The Hide message doesnt wait for the roll")
      const rows = mres ? mres.map(r => ({ uuid: r.uuid, name: r.name, tier: r.chk.tier })) : targets.map(t => ({ uuid: t.uuid, name: t.name, tier }));
      const me = selfToken?.document?.id ?? "";
      if (basicKey === "hide") await H.applyHide(actor, rows);
      else if (basicKey === "seek") await H.improve(rows.filter(r => r.tier >= 2).map(r => ({ hiderUuid: r.uuid, observerId: me })), `${actor.name}'s Seek`);
      else {
        // Point Out: Tier 2, one ally within 10 squares (picked); Tier 3, every ally within 10 squares
        const r0 = rows[0];
        // v0.1.7 (its card: "an ally who can't see you ([Visual]) or can't hear you ([Auditory]) doesn't benefit")
        const near = await splitReach(opts.gainsTrait ? [opts.gainsTrait] : [], selfToken, alliesNear(selfToken, 10)), allies = near.ok;
        if (r0?.tier >= 2 && near.why.length) ui.notifications.info(`Point Out doesn't help: ${near.why.join("; ")}.`);
        let who = [];
        if (r0?.tier >= 3) who = allies;
        else if (r0?.tier === 2 && allies.length) {
          const { pickBar } = await import("./pickbar.mjs");
          const { cardLink, pingLink } = await import("./sitnames.mjs");   // v0.0.592 (R8): the Action opens its card, the hider's name pings it
          const id = allies.length === 1 ? allies[0].id : await pickBar({ icon: "fa-eye", text: `<b>${cardLink(item.name, item.uuid)}</b>: Which ally perceives <b>${pingLink(r0.name, r0.uuid)}</b> better?`, options: allies.map(t => ({ id: t.id, label: t.name, token: t })), cancel: false });   // v0.0.591 (R6, R11 / P7 C): no how-to; no way-out button (Escape skips it)   // v0.0.516 (Lucas: "allow clicking on the token, blinking")
          who = allies.filter(t => t.id === id);
        }
        if (r0 && who.length) await H.pointOut(r0.uuid, who, selfToken, `${actor.name}'s Point Out`);   // v0.0.525 (B2-030): any Unsensed, never better than you perceive it
      }
    } catch (e) { console.warn("twod12 | Hide", e); }
  }
  // v0.0.683: Feint's Tier 2 / 3 Boon is written in its Tiers (v0.1.55: a @Boon; it applies as a no-damage Tier's, above)
  // v0.0.655 (Assess): a Tier 2 or 3 picks the groups; the roll's card tells the whole table and the encounter keeps what is known (assess.mjs)
  if (basicKey === "assess" && chk) {
    try {
      const tA = targets[0]?.uuid ? await fromUuid(targets[0].uuid).then(d => (d?.documentName === "Actor" ? d : d?.actor ?? null)).catch(() => null) : null;
      await (await import("./assess.mjs")).assessAfterRoll(actor, tA, Number(chk.tier) || 1, { label: assessChk?.label ?? "Check", total: chk.total, dc: chk.dc ?? 13, hide: !game.user.isGM && game.settings.get("twod12", "hideEnemyDefenses") === true }, cmsg);
    } catch (e) { console.warn("twod12 | Assess", e); }
  }
  // v0.0.224: Break Free. Pack TALENTS-PT (book, Break Free, 2026-11-20): it rolls a Body or Instinct Check (the higher) against the Action DC of
  // what holds you; meeting it ends Immobilized (and Grabbed, linked to it: conditions.mjs); below it, you stay Immobilized
  if (basicKey === "breakFree") {
    // the core rework B11: the card rolls its Check (the roll dialog: Doubles, Boons and Banes, Exhausted); a Tier 2 or 3 frees the creature.
    // Without a roll of the card (a shortcut that skipped it), the Check is rolled here as before.
    const { breakFreeCheck, holderBanes } = await import("./move.mjs"), { rollCheck } = await import("./roll.mjs");
    const bf = breakFreeCheck(actor, freed ?? actor), name = TWOD12.attributes[bf.attr];
    const r = chk ?? await rollCheck({ actor, label: `Break Free: ${name} roll`, mod: bf.mod, dc: bf.dc, banes: holderBanes(freed ?? actor), chips: [`${name} ${sgn(bf.mod)}`] });
    if ((Number(r?.tier) || 0) >= 2) {
      await endCore(freed ?? actor, "forcedMoveLock");
      // v0.0.732 (Lucas: "Keep 'Skips' only"): no narration line
    }   // v0.0.732 (Lucas: "Keep 'Skips' only"): no narration line
  }
  // Stand: no longer Prone.
  if (basicKey === "stand") await endCore(freed ?? actor, "lowPosture");
  // v0.1.0 (Lucas: "Automate Rouse's roll against daunted and vulnerable"): the card's eases: rolls open by themselves for the target that has the condition
  if (!opts.free) { try { await easeAfterUse(actor, `${version?.effects ?? ""} ${item.system?.special ?? ""}`, targets, { message: cmsg, item }); } catch (e) { console.warn("twod12 | eases", e); } }
  // v0.0.724 (Shields pass audit, EFFECTS-PROTOCOL): Raise Shield applies its canonical Effect item (version.fx.all[0]) with value = Shield X via createEffect (no hardcoded inline ActiveEffect).
  if (basicKey === "raiseShield") {
    const shieldW = (weapon && hasProp(weapon, "shield") ? weapon : null) ?? (actor.itemTypes?.weapon ?? []).find(w => w.system?.wielded && hasProp(w, "shield"));
    const sval = Math.max(1, Number(shieldW?.system?.shieldValue) || 1);
    if (!shieldW) {
      ui.notifications.warn(`${actor.name} isn't wielding a shield with the Shield property.`);
    } else {
      const old = [...(actor.effects ?? [])].filter(e => e.getFlag?.("twod12", "raisedShield")).map(e => e.id);
      if (old.length) await deleteEffects(actor, old);
      const { createEffect, originInfo } = await import("./effects.mjs");
      const fxUuid = version?.fx?.all?.[0]?.uuid ?? "";
      const fxItem = fxUuid ? await fromUuid(fxUuid).catch(() => null) : null;
      if (fxItem) {
        const put = [actor, fxItem, { ...originInfo(actor.uuid), srcName: item.name, cause: { actionName: item.name, ap: version.ap, traits: [...useTraits] } }, { value: sval }, { raisedShield: { weaponId: shieldW.id, value: sval } }];
        if (conditionsAuto()) await createEffect(...put); else await holdCreate(...put, cmsg);
      } else {
        ui.notifications.warn(`Raise Shield's Effect item (${fxUuid || "none"}) was not found. Click Update Basic Actions on the sheet.`);
      }
      try { const { masteryAfterRoll } = await import("./mastery.mjs"); await masteryAfterRoll(actor, shieldW, true); } catch (e) { /* no mastery hook */ }
      // v0.0.731 (Lucas on v0.0.729: "Durgan raises Round Shield: +1 Armor Defense for 1 round." "No need for any of these"): no line after the card
    }
  }
  if (data.reloadshot === "on") { const w = weapon ?? previewWeapon; if (w) await w.update({ "system.unloaded": true }); }
  // v0.0.582 (Lucas, 2026-11-29, B3-015: "dropping on the square of the target"; book, Chapter 15, Thrown): a thrown weapon leaves your hand and lands
  // in the target's space, whatever the Tier; it is Dropped on the sheet, and Interact picks it up (grab objects within Reach)
  if (wUse?.thrown) {
    const w = weapon ?? previewWeapon;
    if (w && w.system?.wielded) {
      await w.update(weaponMove("dropped"));
      // v0.0.732 (Lucas: "Keep 'Skips' only"): no narration line
    }
  }
  if (opts.grant) await consumeGrant(actor, opts.grant, targets[0]?.uuid ?? "");
  // v0.0.748 (Lucas: Release "automatically", "Regrip isnt automated"): what the creature lets go of or how it regrips is asked at once
  if (basicKey === "release" || basicKey === "regrip") { try { await (await import("./inline.mjs")).runHandAction(basicKey, { message: cmsg }); } catch (e) { console.warn("twod12 | Release / Regrip", e); } }
  opts.onUsed?.({ targets });
  // v0.0.788 (Heat Shimmer): the actionUse moment's damage, once the Action's card is out (automation.mjs applyAfterActionDamage)
  try { await (await import("./automation.mjs")).applyAfterActionDamage(actor, item, apCost, used); } catch (e) { console.warn("twod12 | damage after an Action", e); }
  if (blood?.spend) { try { await bloodSpend(actor, blood); } catch (e) { console.warn("twod12 | blood release", e); } }   // v0.0.938 (book, Stoke): the stacks go once the Action resolves
  // v0.0.971 (Lucas; Follow-Through): the Effects the user's own rules give at this roll, once this use has ended what it ends (expireOnUse, above)
  if (rollsAtOthers && !saveAct && !version.noTiers && (mres || chk)) {
    try { await rollMoments(actor, item, mres ? mres.map(r => ({ uuid: r.uuid, name: r.label ?? r.name, tier: r.chk?.tier, crit: !!r.chk?.crit })) : targets.slice(0, 1).map(t => ({ uuid: t.uuid, name: t.name, tier, crit: !!chk?.crit })), { msg: cmsg, use: { ...used, paid: apCost }, causeTraits: keptTraits, echo: ovData?.echo }); }
    catch (e) { console.warn("twod12 | Effects given at a roll", e); }
  }
  // v0.0.272 (pack RX): the moments an Action brings: "a Strike is made against an ally", "an enemy stands up"
  try {
    const M = await import("./moment.mjs");
    // v0.0.771 (stage 7b): every Action that rolls against others opens the moment actionRoll (its Reactions' terms say which: a [Strike])
    if (targets.length && rollsAtOthers) {
      const tiers = {}, crits = {};
      if (mres) for (const r of mres) { tiers[r.uuid] = Number(r.chk?.tier) || 0; crits[r.uuid] = !!r.chk?.crit; }
      else if (targets[0]?.uuid) { tiers[targets[0].uuid] = Number(tier) || 0; crits[targets[0].uuid] = !!chk?.crit; }
      const use = { item, traits: rollTraits(rollUse, src, actionSlugOf(item)), ap: version.ap, weapon: it.traits.has("weapon") ? weapon ?? previewWeapon : null,
        dc: saveDcOf(src, s.attributes), circle: useFactsOf(actor, item, { version, traits: rollUse }).get("action")?.circle ?? null };   // v0.1.3 (C8): what the roll itself read; v0.1.37: its Action DC and Circle, for a Reaction to it
      M.strikeMoment(actor, targets, { tiers, crits, name: item.name, slug: actionSlugOf(item), msgId: cmsg?.id ?? "", use });   // v0.0.781: the trigger reads its Rules name
    }
    if (basicKey === "stand" && selfToken?.document) M.moveMoment(selfToken.document, null, null, { stand: true });
  } catch (e) { console.warn("twod12 | Reactions", e); }
  // v0.0.513 (the Hide package; book, Chapter 3, Hiding): an Action that isn't [Subtle] ends Hide against every creature once it is resolved
  try { await (await import("./hide.mjs")).endHideAfterAction(actor, item); } catch (e) { console.warn("twod12 | Hide", e); }
  // v0.0.512 (playtest 7): a Reaction that only moves you (Slip Away: Evade 1, then Advance 2) runs its movements by itself, one after the other
  const isLow = hasCore(actor, "lowPosture");
  const chain = autoMoveChain(version, !!it.reaction);
  if (chain.length && selfToken && game.combat?.started && !isLow) {
    try {
      const { parseInline, stampChip } = await import("./inline.mjs"), { handleMove } = await import("./move.mjs"), cb = (await import("./combat.mjs")).combatantOf(actor);
      // v0.0.781: each movement keeps its Action (action:<slug>, read again by move.mjs runThenMove), so a Speed rule that names it counts
      const own = actionSlugOf(item), tagged = m => (own && !/(^|\|)action:/i.test(m) ? `${m}|action:${own}` : m);
      if (cb && chain.length > 1) await cb.setFlag("twod12", "thenMove", chain.slice(1).map(tagged));
      const mcfg = stampChip("Move", parseInline("Move", chain[0]), item); mcfg.who = "self";   // v0.0.582: the user moves (was the Self trait)
      handleMove(mcfg, { actor, token: selfToken, message: cmsg }).catch(e => console.warn("twod12 | Reaction movement", e));
    } catch (e) { console.warn("twod12 | Reaction movement", e); }
  }
  // v0.0.588 (playtest 19: "Charge should trigger the charge button automatically"): an Action whose card moves by a Charge (@Move[charge...])
  // starts it at once, its Line bar on the map (the card's own setting, not its name)
  const autoCharge = String(version?.effects ?? "").match(/@Move\[(charge\b[^\]]*)\]/)?.[1];
  if (autoCharge && !it.reaction && !bannerMove && selfToken && game.combat?.started && !isLow) {
    try {
      const { parseInline, stampChip } = await import("./inline.mjs"), { handleMove } = await import("./move.mjs");
      const mcfg = stampChip("Move", parseInline("Move", autoCharge), item); mcfg.who = "self";   // v0.0.781: the Charge's Speed (speedFor)
      handleMove(mcfg, { actor, token: selfToken, message: cmsg }).catch(e => console.warn("twod12 | auto-Charge", e));
    } catch (e) { console.warn("twod12 | auto-Charge", e); }
  }
  // v0.0.613 (Cinder Stride; book, Chapter 3, Trail): an Action whose card Advances leaving a Trail (@Move[advance|...|trail:<Effect>]) starts that
  // Advance at once; the Trail's Zone is placed when it ends (trail.mjs). The card's own setting, not its name
  const autoTrail = String(version?.effects ?? "").match(/@Move\[((?:advance|move|walk)\b[^\]]*\btrail:[^\]]*)\]/)?.[1];
  if (autoTrail && !it.reaction && !bannerMove && selfToken && game.combat?.started && !isLow) {
    try {
      const { parseInline, stampChip } = await import("./inline.mjs"), { handleMove } = await import("./move.mjs");
      const mcfg = stampChip("Move", parseInline("Move", autoTrail), item); mcfg.who = "self";   // v0.0.781: its Action
      handleMove(mcfg, { actor, token: selfToken, message: cmsg, item }).catch(e => console.warn("twod12 | Trail movement", e));
    } catch (e) { console.warn("twod12 | Trail movement", e); }
  }
  // v0.0.498 (Pass 3): Quick Shots / Darting Blade / Volley — start the Effects row's Evade automatically after rolling
  const autoEvade = autoEffectEvadeTag(version) || missedAfterEvadeTag(version, cmsg?.getFlag?.("twod12", "cc")?.hasDamage);
  if (autoEvade && !saveAct && !bannerMove && selfToken && game.combat?.started && !isLow) {
    try {
      const { parseInline, stampChip } = await import("./inline.mjs"), { handleMove } = await import("./move.mjs");
      const mcfg = stampChip("Move", parseInline("Move", autoEvade), item);   // v0.0.781: its Action
      mcfg.who = "self";   // v0.0.582: the user moves (was the Self trait)
      // v0.0.880 (Lucas, last-gasp: "The evade appeared before dying flare triggered"): it waits for the card's damage and the stacks it opens
      const { startAfterLanding } = await import("./evadeafter.mjs");
      startAfterLanding(cmsg, () => handleMove(mcfg, { actor, token: selfToken, message: cmsg }).catch(e => console.warn("twod12 | auto-Evade", e)), actor);
    } catch (e) { console.warn("twod12 | auto-Evade", e); }
  }
  return !markSkipped;   // v0.0.613 (B6): a skipped free mark is not "used" (the start-of-encounter stack marks its row skipped)
}

/**
 * v0.0.250 (cards 3, Lucas): a Version with no damage and a chain after it (Hallowed Dawn, Miraculous Recovery) gets Apply buttons on its card:
 * one per side when its chips name sides ("Allies: Apply Heal/Effects", "Enemies: Apply Damage/Effects"), else one; each runs its chips in order.
 */
/** v0.0.254: a chain's steps: the chips split at every @Pause[label] (the label names the next step: "After the damage"). */
/** v0.0.268 (Lucas: Overwatch's Hindered didn't land): the chain of a card is the one its flags carry (a Grant's line adds to it at use time, which the item's Version doesn't have); the item's is the fallback. */
export const chainOf = (f, version) => String(f?.after ?? version?.after ?? "").trim();
export function chainSteps(after) {
  const steps = [{ label: "", chips: [] }];
  for (const c of String(after ?? "").trim().split(/\s+(?=@)/).filter(Boolean)) {
    const m = c.match(/^@Pause\[([^\]]*)\]/);
    if (m) steps.push({ label: m[1].trim() || "Then", chips: [] }); else steps[steps.length - 1].chips.push(c);
  }
  return steps.filter(s => s.chips.length);
}
export function applyAfterHtml(version, targets, selfToken, from = 0) {   // v0.0.272: from: the first step that gets a button (a moment's Reaction ran step 0 by itself)
  const after = String(version?.after ?? "").trim();
  if (!after || !version?.noTiers) return "";
  const label = chips => (/@Heal\[|@Rally\[|@Guard\[/.test(chips) ? "Apply Heal/Effects" : /@Move\[|@Condition\[|@Damage\[/.test(chips) ? "Apply Damage/Effects" : "Apply Effects");
  const mine = selfToken?.document?.disposition ?? 1;
  const names = side => (targets ?? []).filter(t => { const d = t.disposition; if (d === undefined) return side === "allies"; return side === "allies" ? d === mine : d !== mine && d !== 0; }).map(t => esc(t.name));
  const btn = (chips, side, step, prefix = "") => `<button type="button" data-twod12="applyAfter" data-side="${side}" data-step="${step}"><i class="fa-solid ${side === "enemies" ? "fa-burst" : side === "allies" ? "fa-hand-holding-medical" : "fa-wand-magic-sparkles"}"></i> ${prefix}${label(chips)}</button>`;
  return chainSteps(after).map((st, k) => {
    if (k < from) return "";
    const text = st.chips.join(" "), sides = [...new Set([...text.matchAll(/\|side:(allies|enemies)\b/g)].map(m => m[1]))], prefix = st.label ? `${esc(st.label)}: ` : "";
    if (!sides.length) return `<div class="tline applyrow">${st.label ? `<span class="apside">${esc(st.label)}</span>` : ""}${btn(text, "", k, st.label ? "" : prefix)}</div>`;
    // v0.0.252 (Lucas): just "Allies" / "Enemies", a click opens the list of the creatures (a bullet each)
    // v0.0.259 (Lucas): the side and its button on one line; one creature's name beside the side, several as a small list under it (the whole width)
    return sides.map(side => { const ns = names(side), chips = st.chips.filter(c => !/\|side:/.test(c) || c.includes(`|side:${side}`)).join(" "), word = side === "allies" ? "Allies" : "Enemies";
      const head = ns.length === 1 ? `${prefix}${word}: <b>${ns[0]}</b>` : `${prefix}${word} <small>(${ns.length || "none"})</small>`;
      return `<div class="tline applyrow${ns.length > 1 ? " many" : ""}"><span class="apside">${head}</span>${btn(chips, side, k)}${ns.length > 1 ? `<ul class="aplist ${side}">${ns.map(n => `<li>${n}</li>`).join("")}</ul>` : ""}</div>`; }).join("");
  }).join("");
}
/** The Apply button of a no-damage card: the chain's chips of that side, for that side's creatures among the card's targets. */
export async function applyAfter(msg, side = "", step = 0, { down = null, byItself = false } = {}) {
  const f = msg.getFlag("twod12", "action");
  if (!f?.after) return;
  const steps = chainSteps(f.after), chips = steps[Number(step) || 0]?.chips.join(" ") ?? "";   // v0.0.254: one step of the chain (@Pause splits them)
  if (!chips) return;
  let actor = null;
  try { actor = f.actorUuid ? await fromUuid(f.actorUuid) : null; } catch (e) { actor = null; }
  if (actor && !actor.isOwner && !game.user.isGM) return ui.notifications.warn(`Only ${actor.name}'s owner can apply it.`);
  const { runAfter, sideTargets } = await import("./inline.mjs");
  const ctx = { actor, targets: (f.targets ?? []).map(t => ({ uuid: t.uuid, name: t.name, ...(down === null ? {} : { down }) })), attrVal: Number.isFinite(Number(f.attrVal)) && f.attrVal !== undefined ? Number(f.attrVal) : null, areaPoint: f.areaPoint ?? null, message: msg, byItself, source: actor?.items?.get(f.itemId)?.name ?? "" };
  if (side) ctx.targets = sideTargets(ctx, side);
  if (!ctx.targets.length && !/\|(?:near|who):/.test(chips)) return ui.notifications.info(`No ${side || "target"} on the card.`);
  // v0.0.294 (brief section 13): a step not possible yet is refused (the button is disabled too): the one before first, "After the damage" once it landed
  const cc = msg.getFlag("twod12", "cc");
  if (cc?.kind === "noroll") {
    const i = (cc.steps ?? []).findIndex(x => x.k === (Number(step) || 0) && (x.side ?? "") === (side ?? ""));
    const st = i >= 0 ? CC.stepState(cc, i) : { state: "ready" };
    if (st.state === "wait") return ui.notifications.warn(`${cc.steps[i].label}: ${st.why}.`);
    if (st.state === "done") return ui.notifications.info(`${cc.steps[i].label}: already done.`);
  }
  await runAfter(chips, ctx, { side });
  if (cc?.kind === "noroll") { const { markStepDone } = await import("./noroll.mjs"); await markStepDone(msg, step, side); }
}

/** v0.0.411: a Tier's instances with n more [W] on its first [W] (One More Arrow).
 *  v0.0.440 (Lucas, checklist: "where is the die coming from?"): the n [W] are a part of their own, named after the card that gives them. */
export const withMoreW = (insts, n, name = "1[W] more") => { const first = (insts ?? []).find(i => i.useW); return first ? [...insts, { ...first, wCount: n, useAt: false, dice: "", source: name }] : (insts ?? []); };
/** Pure (core rework batch 3): merge a Basic Attack's own stateLines with active basicLine rules (Sworn Blade: Strained Slide 1). */
export function mergeBasicStateLines(base, hooks = []) {
  const out = base ? { ...base } : {};
  for (const h of hooks ?? []) {
    if (h?.rule) {
      const r = h.rule;
      const st = lineState(r); if (st && r.line && !r.spendForDice) out[st] = out[st] ? `${out[st]} ${r.line}` : r.line;
    }
  }
  return Object.values(out).some(v => String(v ?? "").trim()) ? out : null;
}
/**
 * v0.0.748 (Steady Draw, chosen after the roll as Dirty Fighting is, v0.0.710); v0.0.764 (the damage window): its line in the window's Extras, for a
 * spend-dE class line when the roll got one of its Spend tiers: { key, name, n, cost, used (this encounter), noAp }, or null. Never off (Lucas,
 * 2026-12-14: "never prevent a toggle, just a warning"): used and noAp are its warnings. Its AP are paid when Roll damage rolls it (rollDamage).
 */
const steadyKey = name => `steady~${String(name).replace(/\./g, "_")}`;
export function steadyOffer(actor, tiers = [], item = null, weapon = null) {
  try {
    const h = actionLineRules(actor, item, weapon).find(x => spendDeCount(x.rule) > 0);
    if (!h || !steadyPays(tiers, h.rule.spendTiers)) return null;
    const key = h.item?.name ?? "deMore", n = spendDeCount(h.rule), cost = Number(h.rule.spendAp) || 1;
    const used = !!onceUsed(actor, steadyKey(key), "encounter");
    const cb = game.combat?.started ? combatantOf(actor) : null;
    return { key, name: key, n, cost, used, noAp: !!cb && !(getAP(cb) >= cost), spendTiers: h.rule.spendTiers };
  } catch (e) { return null; }
}
/** Pure (v0.0.510, Steady Draw): does a roll with these Tiers (one per target) pay for the 2dE? Any Tier of the rule's Spend tiers (v0.0.737: the
 *  `basicLine` rule's spendTiers; none set: 2 and 3). */
const payTiers = pay => (Array.isArray(pay) && pay.length ? pay.map(Number) : [2, 3]);
export const steadyPays = (tiers = [], pay = null) => (tiers ?? []).some(t => payTiers(pay).includes(Number(t)));
/** Pure (v0.0.510, Steady Draw): the n dE on a Tier 2 or 3 as a damage instance (the weapon's subtype; dE: roundrules.mjs escalationDie). */
export function steadyDice(n, tier, escalation, source = "", pool = "B", pay = null) {
  if (!(Number(n) > 0) || !payTiers(pay).includes(Number(tier))) return [];
  return [{ pool: pool === "M" ? "M" : "B", useW: false, wCount: 1, useD: false, dCount: 1, dice: `${Number(n)}d${escalationDie(escalation)}`, useAt: false, subtype: "", source: source || `${Number(n)}dE` }];
}
/** Pure (core rework batch 3, Steady Draw): extra [D] instances on Tier 3 when a target was already Strained before the roll. */
export function strainedExtraD(hooks = [], tier = 0, targets = [], preStrained = [], pool = "B") {
  if (!(hooks ?? []).length) return [];
  const pre = preStrained instanceof Set ? preStrained : new Set(preStrained ?? []);
  if (!(targets ?? []).some(t => pre.has(t?.uuid ?? t))) return [];
  const p = pool === "M" ? "M" : "B", out = [];
  for (const h of hooks) {
    if (h?.rule) {
      const d = Number(h.rule.extraDice) || 0, wantTier = Number(h.rule.extraDiceTier) || 3;
      if (d > 0 && lineState(h.rule) === "strainedBefore" && tier === wantTier) {
        out.push({ pool: p, useW: false, wCount: 1, useD: true, dCount: Math.max(1, d), dice: "", useAt: false, subtype: "", source: h.item?.name || "1[D] more" });
      }
    }
  }
  return out;
}

/** v0.0.582 (Lucas, 2026-11-29, B3-011; book, Chapter 15, Reload): a Reload Shot's damage adds 1[D], the weapon's die on that Tier once more (a Tier with no die adds nothing). Pure. */
// v0.0.588 (checklist ans-reload: "the roll breakdown is just dice piled up"): the die takes the Tier's own pool and damage type, so the card's
// breakdown merges it with the weapon's dice; a Tier with no die adds none (book, Chapter 15, Reload)
export const reloadExtraD = (on, base = null) => {
  if (!on) return [];
  const b = Array.isArray(base) ? base.find(i => i.useW || i.useD) : null;
  if (Array.isArray(base) && !b) return [];
  return [{ pool: b?.pool ?? "B", useW: false, wCount: 1, useD: true, dCount: 1, dice: "", useAt: false, subtype: b?.subtype ?? "", source: "Reload Shot" }];
};

/** Roll the damage for the tier rolled on an action card; v0.0.388 (pack ONE): written into that card (again: the GM's "Roll the damage again"). */
export async function rollDamage(message, { again = false, fresh = false, extras = [], win = null } = {}) {   // v0.0.597: fresh (a retarget): the damage starts over, as "again", but is rolled as a first roll
  const f = message.getFlag("twod12", "action");
  if (!f || !f.tier) return;
  const actor = await fromUuid(f.actorUuid);
  if (!actor?.isOwner) return ui.notifications.warn("Only its owner can roll this damage.");
  const item = actor.items.get(f.itemId);
  const reuse = again || fresh;
  // v0.0.764 (Lucas, 2026-12-14, the damage window): win, its choices (dmgdlg.mjs dmgChoices): the automatic Effects left out (off), the extras
  // ticked (their once keys), Steady Draw, the Critical's extra and its type, the Empowered die (on, the creature, the damage), the lines typed by
  // hand. A damage rolled again keeps what was left out and typed (f.win); the rest as before (not spent twice). No win: a straight roll (the pick bars ask).
  const keep = reuse ? { off: f.win?.off ?? [], hand: f.win?.hand ?? [] } : { off: win?.off ?? [], hand: win?.hand ?? [] };
  const offSet = new Set(keep.off), kept = list => (list ?? []).filter(b => !(b.dmg && !b.once && offSet.has(b.effect)));
  // v0.0.710 (book, Dirty Fighting, S14: chosen after the roll): extras, the once-a-round bonuses chosen (their once keys); a damage rolled again
  // keeps the ones first chosen and doesn't spend them twice
  // v0.0.748; v0.0.764: Steady Draw ticked in the window pays its AP now and adds its dE (no AP left: its dice are rolled and nothing is paid, Lucas
  // 2026-12-14); used this encounter already: rolled all the same (the window warned). A damage rolled again keeps them (f.steadyDE), not paid twice
  let steadyN = Number(f.steadyDE) || 0, steadyName = "";
  if (win?.steady && !reuse && !steadyN && item) {
    const h = actionLineRules(actor, item, f.weaponId ? actor.items.get(f.weaponId) ?? null : null).find(x => spendDeCount(x.rule) > 0), key = h?.item?.name ?? "deMore";
    const n = h ? spendDeCount(h.rule) : 0, cost = Number(h?.rule?.spendAp) || 1;
    if (h && n) {
      const C = await import("./combat.mjs"), cb = game.combat?.started ? C.combatantOf(actor) : null;
      if (cb && C.getAP(cb) >= cost) await C.setAP(cb, C.getAP(cb) - cost, `${key}: ${n}dE more`, { pay: true });
      if (game.combat?.started) await writeOnce(actor, { [steadyKey(key)]: { at: onceNow("encounter", game.combat) } });
      steadyN = n; steadyName = key;
      try { await message.setFlag("twod12", "action.steadyDE", n); } catch (e) { /* not the author: a re-roll won't add them */ }
    }
  }
  const chosen = reuse ? (f.chosen ?? []) : win ? (win.extras ?? []) : (extras ?? []).filter(k => !String(k).startsWith("steady:"));
  if (!reuse && !win && chosen.length) {
    const spent = chosen.filter(k => onceBlocked(actor, k)), heldAll = [...(f.held ?? []), ...(f.results ?? []).flatMap(r => r.held ?? [])];
    if (spent.length) return ui.notifications.warn(`${heldAll.find(b => b.once === spent[0])?.effect ?? "That extra damage"} was already used this round.`);
  }
  const to = f.results?.length ? chosenTo(f.results, chosen, reuse ? f.chosenTo : win?.to) : {};   // v0.1.43: an extra for one target, and which
  const oneR = { bonuses: f.bonuses ?? [], held: f.held ?? [] };
  const printed = item && fxNow(actor, item, item.system.versions.find(v => v.ap === f.ap && (!f.mode || v.mode === f.mode))), version = withStretches(f.noMod && printed ? noModVersion(printed) : printed, f.stretches);   // v0.0.945
  if (!version) return ui.notifications.warn("The action or version no longer exists.");
  const weapon = f.weaponId ? actor.items.get(f.weaponId) : null;
  // v0.0.428 (the audit: the GM's "Roll the damage again" dropped the Empowered die): a re-roll keeps it when the first roll had it (not spent again)
  const hadEmp = again && (message.getFlag("twod12", "ccDmg")?.groups ?? []).some(g => (g.comps ?? []).some(c => c.kind === "E"));
  const empOn = hadEmp || (win?.emp && !reuse ? !!win.emp.on : (stepOf(f.empowered) > 0 && empoweredNow(actor)));   // v0.0.407: Empowered's 1d6!, once a turn (explode.mjs); v0.0.764: the window's tick (by hand, or left out)
  const empKind = win?.emp?.kind && !reuse ? { pool: win.emp.kind.pool === "M" ? "M" : "B", sub: win.emp.kind.sub ?? "" } : null;   // v0.0.764: its damage, picked in the window
  // core rework batch 3: class lines on Basic Attack (Sworn Blade: Strained Slide 1; Steady Draw: pre-roll Strained +1[D] on Tier 3)
  const basicLines = actionLineRules(actor, viaView(item, f.via), weapon);   // v0.0.763: any Action's card lines; v0.0.877: from the Charge's card (action:via)
  // v0.0.862 (Elemental Blast's Gates): an Art's Mode runs a Bloodied / Strained line only when it is the first Mode that writes it (the card
  // model draws it in that block: cardmodel.mjs ownedBy); a card without Modes keeps every line (Get Under Its Skin's 3 AP Version)
  const firstOwner = k => (item.system.versions ?? []).find(o => (o.ownState ?? []).includes(k));
  const ownLines = version.mode ? { ...Object.fromEntries(Object.entries(item.system.stateLines ?? {}).filter(([k]) => { const o = firstOwner(k); return !o || o === version; })), ...(version.stateLines ?? {}) } : item.system.stateLines;   // v0.0.864 (E4): and the Mode's own
  const mergedStateLines = mergeBasicStateLines(ownLines, basicLines);
  const preStrained = new Set(f.preStrained ?? []);
  let empUsed = false, empLater = false;   // v0.0.426: with several targets the Empowered die is rolled once, after the Tiers, for one creature
  let releaseDone = !!again;   // v0.0.604 (Stoke): the released dice go to one creature (the first target), once; a re-roll doesn't spend them again
  // v0.1.3 (C13): less: what lowers it (collectLessDamage), asked with the creature it is for, its Tier and its Critical
  const docAt = u => { try { const d = u ? fromUuidSync(u) : null; return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { return null; } };
  const hitAt = (f.results?.length ? f.results : f.targets ?? []).map(x => docAt(x.uuid)).filter(Boolean), lessUsed = new Set();
  const lessFor = (uuid, tier, crit) => collectLessDamage(actor, new Set(f.igTraits ?? f.traits ?? []), { target: docAt(uuid), targets: hitAt, tier, crit, ap: f.ap, kept: reuse ? f.lessOnce ?? [] : [] });
  // v0.1.3 (book, Chapter 1, Several Targets: "roll that Tier's damage once and apply it to every creature on that Tier"): a creature whose damage
  // differs (an extra or a lower damage for it alone) is a group of its own; what the groups of a Tier share is rolled once, and so is the Critical
  const rolledOnce = new Map(), rollOnce = (key, roll) => { if (!rolledOnce.has(key)) rolledOnce.set(key, roll()); return rolledOnce.get(key); };
  // the core rework batch 2 (book, Chapter 1, Critical; critical.mjs): the card's own Critical row (its dice rolled here, a die with no subtype
  // of a type the Action deals; its conditions applied with the Tier's); always optional: the pick bar asks before the die is rolled
  const critOf = async (comps, rolls) => {
    const out = { comps: [], conds: [], applied: false };
    try {
      const C = await import("./critical.mjs"), rowText = String(version.critical ?? "").trim();
      // v0.0.521 (the cleanup audit, B1-003): the extra is only the card's Critical row; its dice with no subtype take the type chosen (ans.kind)
      // v0.0.764: the damage window's Critical line (ticked by default; its type picked there); a straight roll asks with the pick bar
      const ans = win?.crit && !reuse ? (win.crit.apply && rowText ? { apply: true, row: true, ...(win.crit.kind ? { kind: { pool: win.crit.kind.pool === "M" ? "M" : "B", sub: win.crit.kind.sub ?? "" } } : {}) } : { apply: false }) : await C.askCritical({ actor, item, comps, rowText });
      if (ans.apply && ans.row) {
        for (const d of C.critRowDice(rowText)) out.comps.push(await C.critComponent(C.critDieFor(d, ans.kind), rolls));
        { const I = await import("./inline.mjs"); out.conds = [...I.tierConditionChips(rowText), ...I.tierEffectChips(rowText)]; }   // v0.0.880: its Effects too
        C.runCritUses(rowText, actor);   // v0.0.539: a Linked Action in the row (Quick Shots' Basic Attack (1A))
        const gainAp = C.critRowAp(rowText);
        if (gainAp > 0 && game.combat?.started) {
          try {
            const CB = await import("./combat.mjs"), cb = CB.combatantOf(actor);
            if (cb) {
              await CB.setAP(cb, CB.getAP(cb) + gainAp, `${item.name} (Critical)`, { quiet: true });
              // v0.0.732 (Lucas: "Keep 'Skips' only"): no narration line
            }
          } catch (e) { console.warn("twod12 | Critical AP", e); }
        }
      }
      out.applied = !!ans.apply;
    } catch (e) { console.warn("twod12 | the Critical", e); }
    return out;
  };
  // One creature's damage: its tier, its bonuses, and only that creature as the target of the damage and its effects.
  const rollFor = async (tier, bonus, targets, who, crit = false, less = []) => {
    const wPool = weapon?.system?.damage?.[`t${tier}`]?.pool || "B";
    const extraD = [...reloadExtraD(!!f.reloadShot, version[`t${tier}`] ?? []), ...strainedExtraD(basicLines, tier, targets, preStrained, wPool), ...steadyDice(steadyN, tier, actor.system?.escalation, basicLines.find(h => spendDeCount(h.rule) > 0)?.item?.name ?? "", wPool, basicLines.find(h => spendDeCount(h.rule) > 0)?.rule?.spendTiers)];
    // v0.0.604 (the Sorcerer: Fire Bloodline): Heartfire's heat dice on Tiers 2 and 3; Stoke's released dice to the first target, on a Tier that deals damage
    const bloodSub = tierSubtype(version[`t${tier}`]);   // v0.0.612: the stacks' dice take the subtype of the Tier they are added to (a [Fire, Spell]'s Fi)
    if (version.diceRule === "heat") extraD.push(...heatDice(Number(f.blood?.heat) || 0, tier, bloodSub, "Heat dice"));
    if (!releaseDone && Number(f.blood?.release) > 0 && (version[`t${tier}`] ?? []).length && (!f.targets?.[0]?.uuid || (targets ?? []).some(t => t.uuid === f.targets[0].uuid))) { extraD.push(...releaseDice(Number(f.blood.release), f.blood.escalation, bloodSub, `${f.blood.source || "Release"} (${Number(f.blood.release)}d8!)`)); releaseDone = true; }
    const wSub = f.weaponSub || weapon?.system?.subtype || "";
    // v0.0.764: the lines typed by hand in the damage window (their name and "by hand" on the card)
    const hand = keep.hand.filter(h => h?.dice).map(h => ({ pool: h.pool === "M" ? "M" : "B", useW: false, wCount: 1, useD: false, dCount: 1, dice: String(h.dice), useAt: false, subtype: h.sub ?? "", source: `${h.name || "Extra damage"} (by hand)` }));
    const insts = [...(version[`t${tier}`] ?? []), ...extraD, ...hand, ...bonus.filter(b => b.dmg).map(b => ({ pool: b.pool, useW: false, wCount: 1, dice: b.dmg, useAt: false, subtype: b.sub === "W" ? wSub : b.sub, source: b.effect, srcUuid: b.srcUuid ?? "" }))];
    const riders = f.ridersOnDamage && version[`t${tier}`]?.some(i => i.useW || i.useD || i.dice || i.useAt) ? (version.fx?.[`t${tier}`] ?? []).filter(x => x.mode === "auto").map(x => ({ ...x, rider: true })) : [];
    const fx = [...[...(version.fx?.all ?? []), ...(version.fx?.[`t${tier}`] ?? []), ...bonus.filter(b => b.fxUuid).map(b => ({ uuid: b.fxUuid, mode: "auto" }))]
      .filter(x => !f.fxOnUse || x.mode !== "auto"), ...riders];   // cards from v0.0.144 on applied their automatic effects when the Action was used (v0.0.283: riders wait for the damage)
    const rolls = [];
    const ctx = { weapon, weaponSub: wSub, tier: tier, attrVal: f.attrVal, rolls, empowered: stepOf(f.empowered), thrown: !!f.thrown };
    // v0.0.409 (pack F2): Smite's dice (the Escalation, 1 more with the Reaction Point spent) and d8s against a Profane creature (Judged, or the Tag)
    if (version.diceRule) {
      let tDoc = null; try { tDoc = targets?.[0]?.uuid ? await fromUuid(targets[0].uuid) : null; } catch (e) { tDoc = null; }
      ctx.diceRule = version.diceRule;
      ctx.ruleCtx = { escalation: Number(actor.system?.escalation) || 0, profane: !!(tDoc && isProfaneFor(actor, tDoc?.object ?? tDoc)), more: !!f.smiteMore };
    }
    const resolved = [], nth = {};
    for (const inst of insts) { const k = JSON.stringify([tier, inst, ctx.ruleCtx ?? null]); nth[k] = (nth[k] ?? 0) + 1; resolved.push(await rollOnce(`${k}${nth[k]}`, () => resolveInstance(inst, ctx))); }
    const comps = [];
    for (const r of resolved) for (const c of r.comps) comps.push({ pool: r.inst.pool || "B", sub: c.sub, kind: c.kind, formula: c.formula, total: c.total, dice: c.dice, emp: c.emp ?? 0, ...(c.label ? { label: c.label } : {}), ...(c.src ? { src: c.src } : {}), ...(r.inst.source ? { src: r.inst.source, srcUuid: r.inst.srcUuid, label: r.inst.source } : {}), ...(c.term ? { term: c.term } : {}), ...(c.at ? { at: c.at } : {}), name: r.inst.source || (c.own ? item.name : c.label || c.src || item.name) });   // v0.0.189: bonus damage names its source; I4 (playtest 24): each source its own name (the Action's own dice take the Action's)
    let chip = "";
    const dmgRes = resolved;
    // [Mod]: the Arms Modifier on Tiers 2 and 3 (to the weapon's damage), the Signature Modifier for a [Signature, Weapon] Action (v0.0.181); nothing for Power, Signature and Attribute Actions. Old cards: isWeapon / attrMode "all".
    // v0.0.407 (the Bestiary, Attributes and Modifiers): an NPC's damage is written whole: its Modifier is for its rolls only (nothing added; a [Mod] written in a Tier still counts)
    const attrFrom = actor.type === "npc" && item.getFlag?.("twod12", "basic") !== "basicWeaponAttack" ? Infinity : f.attrMode === "all" ? 1 : f.attrMode === "t2" ? 2 : f.attrMode === "none" ? Infinity : (f.isWeapon ? 2 : Infinity);
    if (tier >= attrFrom && !insts.some(i => i.useAt) && dmgRes.length) {
      const wInst = (f.attrMode === "all" ? null : dmgRes.find(r => r.inst.useW || r.inst.useD)) ?? dmgRes.find(r => r.comps.length) ?? dmgRes[0];
      const pool = wInst.inst.pool || "B";
      const sub = wInst.inst.useW || wInst.inst.useD ? wSub : (wInst.inst.subtype ?? "");   // v0.0.284: the Modifier keeps the damage's subtype (Ch. 1), whatever its attrMode
      comps.push({ pool, sub, kind: "A", formula: "", total: f.attrVal, dice: [], hidden: true, label: "Modifier" });   // v0.0.283: a visible line of the damage breakdown; I4 (playtest 24): one name for [Mod] everywhere, "Modifier" (was the Attribute's: "Arms")
      chip = `<div class="chips"><span class="chip">${esc(f.attrLabel || "Modifier")} +${f.attrVal}</span></div>`;
    }
    // v0.0.407 (Stage 0 in Foundry; book, Chapter 8, Empowered): the first damage the creature deals on each of its turns adds 1d6! of the Action's pool and type
    if (empOn && (!again || hadEmp) && !empLater && !empUsed) { const first = empKind ?? await chooseEmpowered(comps); const ec = first ? await empoweredComponent(first, rolls) : null;   /* v0.0.525 (B2-061): its damage chosen */ if (ec) { comps.push(ec); empUsed = true; } }
    const critRow = crit && !again ? await rollOnce("critical", () => critOf(comps, rolls)) : { comps: [], conds: [], applied: false };
    comps.push(...critRow.comps.map(c => ({ ...c })));
    // v0.0.283: the Tier's riders as the card shows them (its text after the damage, its effects' names)
    const riderHtml = [];
    const xt = expandAsText(version[`x${tier}`], item.system.versions, version, tier);
    if (String(xt ?? "").trim()) riderHtml.push(await enrich(String(xt).trim(), item));
    for (const b of bonus) if (b.text) riderHtml.push(esc(b.text));
    for (const x of version.fx?.[`t${tier}`] ?? []) { try { const e = await fromUuid(x.uuid); if (e) riderHtml.push(`<span class="fxname">${esc(e.name)}</span>`); } catch (e) { /* gone */ } }
    // v0.0.338 (Lucas: "the Critical should show on the damage chat card too"): a Critical's line under the Tier's
    if (critRow.applied && String(version.critical ?? "").trim()) riderHtml.push(`<b class="cc-critl">Critical:</b> ${await enrich(String(version.critical).trim(), item)}`);
    // v0.0.418 (Lucas, playtest 5, G1-G3): the conditions written in the Tier's text are applied when its damage lands (a rule of the system,
    // read from the card's text, so a homebrew card gets it too): the chips, kept for the damage card (ccdamage.mjs applyRow)
    // v0.0.880 (Lucas, Boss Punch: "It didn't apply automatically"): a damaging Tier's @Effect chips land with its damage too, aimed at that target
    const IC = await import("./inline.mjs"), conds = IC.chipsNow([...IC.tierConditionChips(xt), ...IC.tierConditionChips(version.effects), ...IC.tierEffectChips(xt), ...critRow.conds], f.answered);   // v0.0.421: not one written after a movement; the core rework: a Critical row's
    // v0.0.440 (Seizing Cut): a forced movement in the Tier runs when its damage lands, then the conditions written after it (ccdamage.mjs)
    const move = (await import("./inline.mjs")).tierMoveThen(xt) ? String(xt) : "";
    const critMove = critRow.applied && (await import("./inline.mjs")).tierMoveThen(version.critical) ? String(version.critical) : "";   // the audit, C1-010: the Critical row's own, one movement with the Tier's
    // v0.0.864 (E6, Frays of Sleep): the damage made lower by the user's own Effects (each rolled once, never below 0)
    let lessComps = comps; const lower = [], sumOf = cs => cs.reduce((n, c) => n + (Number(c.total) || 0), 0);   // v0.1.29: what each took off, for the Encounter Log
    for (const l of less) {
      try {
        if (l.once) lessUsed.add(l.once);
        const roll = await rollOnce(`less ${tier} ${l.effect} ${l.dice}`, async () => { const x = await new Roll(String(l.dice)).evaluate(); if (/\dd\d/i.test(String(l.dice))) rolls.push(x); return x; });   // v0.0.982: a flat number (3) shows no dice
        const was = sumOf(lessComps);
        lessComps = lowerDamage(lessComps, roll.total);
        if (was > sumOf(lessComps)) lower.push({ label: l.effect, v: was - sumOf(lessComps), ...(l.by ? { byUuid: l.by } : {}) });
        riderHtml.push(`<span class="fxname">${esc(l.effect)}</span>: ${esc(String(roll.total))} less damage`);
      } catch (e) { console.warn("twod12 | less damage", e); }
    }
    return { comps: lessComps, lower, fx, chip, rolls, riders: riderHtml, conds, move, critMove };
  };
  const byHandNames = [...(steadyName ? [steadyName] : []), ...keep.hand.filter(h => h?.dice).map(h => `${h.name || "Extra damage"}, by hand`)];   // v0.0.764: named in the encounter log
  if (f.results?.length) {
    // Several targets: the damage is rolled once per Tier and dealt to every creature on that Tier (Several Targets), posted in one card.
    const rows = [], all = [], byKey = new Map();
    empLater = true;
    for (const r of f.results) {
      if (!(r.tier >= 1)) continue;
      const hasExtra = strainedExtraD(basicLines, r.tier, [r], preStrained).length > 0 || (Number(f.blood?.release) > 0 && r.uuid === f.targets?.[0]?.uuid);   // v0.0.604: Stoke's dice are the first target's own
      // v0.0.678 (E3, Dirty Fighting): a damage counted from each target's own Boons ([Boons]) differs per target: its own group when it does
      // v0.1.3 (C13, C14): and so does any extra or lower damage that is for one of them ("against its origin", "the next Roll against them")
      const rb = kept(withChosen(r, chosen, to)), less = lessFor(r.uuid, r.tier, !!r.crit);   // v0.0.710: and the extras chosen on the card
      const own = [...rb.map(b => [b.effect, b.dmg, b.pool, b.sub, b.text]), ...less.map(l => [l.effect, l.dice])];
      // the audit, F1-002 (book, Chapter 1, Several Targets: a Critical "decided separately for each creature"): the Critical row is only for who rolled one
      const crit = r.tier === 3 && !!r.crit && !!String(version.critical ?? "").trim();
      const tk = `${r.tier}${crit ? ":crit" : ""}${hasExtra ? ":s" : ""}${own.length ? `:${JSON.stringify(own)}` : ""}`;
      if (!byKey.has(tk)) { const d = await rollFor(r.tier, rb, [{ uuid: r.uuid, name: r.name }], r.name, crit, less); byKey.set(tk, { t: r.tier, crit, d }); all.push(...d.rolls); }
      const d = byKey.get(tk).d;
      rows.push({ uuid: r.uuid, name: r.name, tier: r.tier, crit: !!r.crit, comps: d.comps.map(c => ({ ...c })), fx: d.fx, tk });
    }
    if (rows.length) {
      const { postCcDamage } = await import("./ccdamage.mjs");   // v0.0.283: one group per Tier (damage rolled once per Tier), the rider written once under it
      const entries = [...byKey.entries()].map(([k, { t, crit, d }]) => [k, t, d, crit]).sort((a, b) => b[1] - a[1] || b[3] - a[3]);
      const keys = entries.map(e => e[0]);
      const groups = entries.map(([, t, d, crit]) => ({ tier: t, crit, comps: d.comps, fx: d.fx, riders: d.riders, conds: d.conds, move: d.move, critMove: d.critMove, lower: d.lower }));
      const gOf = rows.map(r => keys.indexOf(r.tk));
      // v0.0.426 (the audit; book, Chapter 8, Empowered: "If the Action damages several creatures, you choose which one takes it"): one die, for one
      // creature: the first one hit (its own group, so the others on its Tier don't take it)
      if (empOn && (!again || hadEmp)) {
        // v0.0.460 (Lucas, checklist v0.0.459: "the creature should be allowed to choose who it applies to"): with two or more creatures hit, a
        // pick window asks which one takes it (closed: the first hit, as before)
        const can = rows.map((r, i) => i).filter(i => groups[gOf[i]].comps.some(c => c.kind === "W" || c.kind === "D"));
        let k = can[0] ?? -1;
        if (win?.emp && !reuse) { const w = rows.findIndex(r => r.uuid === win.emp.to); if (can.includes(w)) k = w; }   // v0.0.764: the creature picked in the window
        else if (can.length > 1) {
          try {
            // v0.0.465 (Lucas, checklist v0.0.464: "allow selecting on the map"): the map bar (its token or its picture), in the HUD
            const { pickBar } = await import("./pickbar.mjs");
            const tokOf = u => { try { const d = fromUuidSync(u); return d?.object ?? d?.getActiveTokens?.()[0] ?? null; } catch (e) { return null; } };
            const { cardLink } = await import("./sitnames.mjs");   // v0.0.592 (R8, R7): the Action opens its card; each creature a row, its Tier under it
            const pick = await pickBar({ icon: "fa-burst", cancel: false, text: `<b>Empowered</b> (${cardLink(item.name, item.uuid)}): which creature takes the 1d6!?`,
              options: can.map(i => { const t = tokOf(rows[i].uuid); return { id: String(i), label: rows[i].name, why: `Tier ${rows[i].tier}`, token: t ?? undefined, img: tokenPic(t) }; }) });
            if (pick !== null && pick !== undefined && can.includes(Number(pick))) k = Number(pick);
          } catch (e) { console.warn("twod12 | Empowered pick", e); }
        }
        const g0 = k >= 0 ? groups[gOf[k]] : null, ec = g0 ? await empoweredComponent(empKind ?? await chooseEmpowered(g0.comps), all) : null;   // v0.0.525 (B2-061): its damage chosen
        if (ec) {
          if (gOf.filter(g => g === gOf[k]).length === 1) g0.comps = [...g0.comps, ec];
          else { const at = gOf[k] + 1; groups.splice(at, 0, { ...g0, comps: [...g0.comps, ec] }); for (let j = 0; j < gOf.length; j++) gOf[j] = j === k ? at : gOf[j] >= at ? gOf[j] + 1 : gOf[j]; }
          empUsed = true;
        }
      }
      const chosenNames = chosen.length ? [...new Set((f.results?.flatMap?.(r => r.held ?? []) ?? f.held ?? []).filter(b => chosen.includes(b.once)).map(b => b.effect || b.label || b.name).filter(Boolean))] : [];
      await postCcDamage({ actor, title: item.name, lines: mergedStateLines, groups, targets: rows.map((r, i) => ({ uuid: r.uuid, name: r.name, tier: r.tier, crit: r.crit, g: gOf[i] })), rolls: all, nl: !!f.nl, originUuid: f.actorUuid, originMod: f.attrVal, after: rows.some(r => r.tier >= 2) ? chainOf(f, version) : "", areaPoint: f.areaPoint ?? null, strike: (f.traits ?? []).includes("strike"), igTraits: f.igTraits ?? null, actLog: f.logId ?? "", traits: f.traits ?? [], ap: f.ap, echo: f.echo ?? 0, safe: !!f.safe, srcId: message.id, into: message, replace: again, fresh, escalation: !!f.escalation, extras: [...chosenNames, ...byHandNames] });
    }
  } else {
    const d = await rollFor(f.tier, kept(withChosen(oneR, chosen)), f.targets ?? [], "", !!f.crit, lessFor(f.targets?.length === 1 ? f.targets[0].uuid : "", f.tier, !!f.crit));
    const chosenNames = chosen.length ? [...new Set((f.held ?? []).filter(b => chosen.includes(b.once)).map(b => b.effect || b.label || b.name).filter(Boolean))] : [];
    // v0.0.246: the Version's "After the damage" chips run once the damage is applied (an Effects row: on Tier 2 or 3)
    const { postCcDamage } = await import("./ccdamage.mjs");   // v0.0.283 (pack chat-cards): the new damage message
    await postCcDamage({ actor, title: item.name, lines: mergedStateLines, groups: [{ tier: f.tier, crit: !!f.crit, comps: d.comps, fx: d.fx, riders: d.riders, conds: d.conds, move: d.move, critMove: d.critMove, lower: d.lower }], targets: (f.targets ?? []).map(t => ({ ...t, tier: f.tier, crit: !!f.crit, g: 0 })), rolls: d.rolls, nl: !!f.nl, originUuid: f.actorUuid, originMod: f.attrVal, after: f.tier >= 2 ? chainOf(f, version) : "",   /* the after-chain holds Tier 2-3 riders (Club's Push): it keeps its gate */ areaPoint: f.areaPoint ?? null, strike: (f.traits ?? []).includes("strike"), igTraits: f.igTraits ?? null, actLog: f.logId ?? "", traits: f.traits ?? [], ap: f.ap, echo: f.echo ?? 0, safe: !!f.safe, srcId: message.id, into: message, replace: again, fresh, escalation: !!f.escalation, extras: [...chosenNames, ...byHandNames] });   // v0.0.272: a Strike's damage (the "would damage an ally" moment)
  }
  if (empUsed && !hadEmp) await markEmpoweredUsed(actor);
  // v0.1.3 (R18): "once a round, less damage" is used by the damage it lowered; the card keeps its key for "Roll the damage again" and a Retarget
  if (lessUsed.size && !reuse) {
    try { await markOnce(actor, [...lessUsed]); await message.setFlag("twod12", "action.lessOnce", [...lessUsed]); } catch (e) { console.warn("twod12 | less damage once a round", e); }
  }
  // v0.0.710: the extras chosen are spent now (each kept with the creatures it was against, for Low Blow's second use), and kept on the card
  // v0.1.43: and for the new targets of a Retarget (fresh), so the second use asks about them
  const usedNow = fresh ? chosen.filter(k => onceBlocked(actor, k)) : reuse ? [] : chosen;
  if (usedNow.length) {
    const vs = {};
    for (const k of usedNow) vs[k] = (to[k] ? [to[k]] : f.results?.length ? f.results.filter(r => r.tier >= 1 && (r.held ?? []).some(b => b.once === k)).map(r => r.uuid) : (f.targets ?? []).map(t => t.uuid).filter(Boolean)).map(u => docAt(u)?.uuid ?? u);   // v0.1.43: the actors, as Low Blow's "another creature" asks (againFor); they were the tokens
    try { await markOnce(actor, usedNow, vs); } catch (e) { console.warn("twod12 | once per round", e); }
    try { await message.setFlag("twod12", "action.chosen", chosen); if (Object.keys(to).length) await message.setFlag("twod12", "action.chosenTo", to); } catch (e) { /* not the author: the re-roll won't add them again */ }
  }
  // v0.0.764: what the window left out and typed, kept for "Roll the damage again" (it rolls straight with what was chosen)
  if (win && !reuse && (keep.off.length || keep.hand.length)) { try { await message.setFlag("twod12", "action.win", { off: keep.off, hand: keep.hand }); } catch (e) { /* not the author */ } }
  // (the card is no longer collapsed: v0.0.388, the damage is on it)
}

/**
 * v0.0.764 (Lucas, 2026-12-14, the damage window; foundry/mockups/damage-window/notes.md): the window's input (dmgdlg.mjs inp) for an Action
 * card's damage: each target's Tier and what it deals (the Action's parts fixed, the automatic Effects tickable), Resistance and Weakness as notes
 * (hidden from a player when the enemy Defenses are), and the extras: the Critical's row, Steady Draw, the once-a-round extras held by the roll
 * (Dirty Fighting, Low Blow's second use), each with its cost and its warning (never off). null: nothing to show (the damage rolls straight).
 */
export async function damageInput(message, actor = null) {
  const f = message.getFlag("twod12", "action");
  if (!f?.tier) return null;
  actor ??= await fromUuid(f.actorUuid);
  const item = actor?.items?.get(f.itemId), printed = item?.system?.versions?.find(v => v.ap === f.ap && (!f.mode || v.mode === f.mode)), version = f.noMod && printed ? noModVersion(printed) : printed;
  if (!version) return null;
  const weapon = f.weaponId ? actor.items.get(f.weaponId) : null, wSub = f.weaponSub || weapon?.system?.subtype || "";
  const lines = actionLineRules(actor, viaView(item, f.via), weapon), preStrained = new Set(f.preStrained ?? []), attrVal = Number(f.attrVal) || 0;
  const docOf = u => { try { return u ? fromUuidSync(u) : null; } catch (e) { return null; } };
  const imgOf = u => { const d = docOf(u); return (tokenPic(d) || d?.actor?.img) ?? d?.img ?? ""; };
  const attrFrom = actor.type === "npc" && item.getFlag?.("twod12", "basic") !== "basicWeaponAttack" ? Infinity : f.attrMode === "all" ? 1 : f.attrMode === "t2" ? 2 : f.attrMode === "none" ? Infinity : (f.isWeapon ? 2 : Infinity);
  const multi = !!f.results?.length;
  const rows = multi ? f.results.filter(r => r.tier >= 1).map(r => ({ uuid: r.uuid ?? "", name: r.name ?? "", tier: r.tier, crit: r.tier === 3 && !!r.crit, bonuses: r.bonuses ?? [], held: r.held ?? [] }))
    : [{ uuid: f.targets?.length === 1 ? f.targets[0].uuid ?? "" : "", name: f.targets?.length > 1 ? `${f.targets.length} targets` : f.targets?.[0]?.name ?? "", tier: f.tier, crit: !!f.crit, bonuses: f.bonuses ?? [], held: f.held ?? [] }];
  const signed = n => (n < 0 ? `−${Math.abs(n)}` : String(n));
  // one instance as the window writes it (the same reading as resolveInstance, without rolling)
  const fmt = (inst, tier, rc) => {
    const pool = inst.pool === "M" ? "M" : "B", out = [], d0 = weapon?.system?.damage?.[`t${tier}`];
    if (inst.useW && weapon && d0) { const d = f.thrown && tier >= 2 ? { ...d0, mod: (Number(d0.mod) || 0) - THROWN_LESS } : d0; out.push({ pool, sub: wSub, t: weaponDiceFormula(d, inst.wCount), name: weapon.name, src: `${Number(inst.wCount) || 1}[W]` }); }
    if (inst.useD && weapon && d0) out.push({ pool, sub: wSub, t: weaponDieOnlyFormula(d0, inst.dCount), name: inst.source || weapon.name, src: `${Number(inst.dCount) || 1}[D]` });
    if (inst.dice || inst.useAt) {
      const dice = rc && inst.dice && !inst.source ? ruledDice(inst.dice, version.diceRule, rc) : inst.dice;
      const bare = !inst.subtype && !inst.useW && !inst.useD && !inst.useAt && pool !== "M";
      out.push({ pool, sub: (inst.subtype || (inst.useAt && !inst.dice) || bare) ? (inst.subtype || wSub) : "", t: [dice, inst.useAt ? signed(attrVal) : ""].filter(Boolean).join(" + "), name: inst.source || (!inst.dice && inst.useAt ? "Modifier" : bare && weapon ? weapon.name : item.name), src: "" });
    }
    return out;
  };
  const parts = {}, targets = [];
  let released = false;
  for (const r of rows) {
    const t = r.tier, base = version[`t${t}`] ?? [], wPool = weapon?.system?.damage?.[`t${t}`]?.pool || "B";
    let rc = null;
    if (version.diceRule) { const td = docOf(r.uuid || f.targets?.[0]?.uuid); rc = { escalation: Number(actor.system?.escalation) || 0, profane: !!(td && isProfaneFor(actor, td.object ?? td)), more: !!f.smiteMore }; }
    const bloodSub = tierSubtype(base), extra = [...reloadExtraD(!!f.reloadShot, base), ...strainedExtraD(lines, t, [{ uuid: r.uuid }], preStrained, wPool)];
    if (version.diceRule === "heat") extra.push(...heatDice(Number(f.blood?.heat) || 0, t, bloodSub, "Heat dice"));
    if (!released && Number(f.blood?.release) > 0 && base.length && (!f.targets?.[0]?.uuid || r.uuid === f.targets[0].uuid || !multi)) { extra.push(...releaseDice(Number(f.blood.release), f.blood.escalation, bloodSub, f.blood.source || "Release")); released = true; }
    const list = [...base, ...extra].flatMap(i => fmt(i, t, rc)).map(p => ({ kind: "fixed", ...p }));
    if (t >= attrFrom && !base.some(i => i.useAt) && list.length) {
      const w = list.find(p => p.sub === wSub && p.pool === "B") ?? list[0];
      list.splice(list.indexOf(w) + 1, 0, { kind: "fixed", pool: w.pool, sub: w.sub, t: signed(attrVal), name: "Modifier", src: f.attrLabel ?? "" });
    }
    for (const b of r.bonuses) if (b.dmg) list.push({ kind: "auto", effect: b.effect, pool: b.pool === "M" ? "M" : "B", sub: b.sub === "W" ? wSub : b.sub ?? "", t: b.dmg, name: b.effect, src: b.against ? `on ${r.name}` : "", text: b.text ?? "" });
    parts[r.uuid] = list;
    const head = [], seen = new Map();
    for (const p of list.filter(x => x.kind === "fixed")) { const k = `${p.pool}|${p.sub}`; if (!seen.has(k)) { seen.set(k, { pool: p.pool, sub: p.sub, ts: [] }); head.push(seen.get(k)); } seen.get(k).ts.push(p.t); }
    const { sumDice } = await import("./dmgdlg.mjs");
    targets.push({ uuid: r.uuid, name: r.name, img: imgOf(r.uuid), tier: t, crit: r.crit, head: head.map(h => ({ pool: h.pool, sub: h.sub, t: sumDice(h.ts) })) });
  }
  // Resistance and Weakness: notes, not terms (counted at Apply); hidden from a player when the GM hides the enemy Defenses
  const notes = {};
  let hide = false; try { hide = !game.user.isGM && game.settings.get("twod12", "hideEnemyDefenses") === true; } catch (e) { hide = false; }
  try {
    const { dmgModsOf, damageSrc } = await import("./ccdamage.mjs");
    for (const r of rows) {
      const d = docOf(r.uuid), a = d?.actor ?? (d?.documentName === "Actor" ? d : null);
      if (!a || (hide && !a.isOwner)) continue;
      const dm = dmgModsOf(a, damageSrc({ originUuid: f.actorUuid, traits: f.traits, tier: r.tier }, parts[r.uuid])), subs = [...new Set((parts[r.uuid] ?? []).map(p => p.sub).filter(Boolean))];
      notes[r.uuid] = subs.flatMap(sb => [
        ...((dm.immune ?? []).includes(sb) ? [{ name: `Immune to ${CC.subName(sb)}`, t: "0" }] : []),
        ...(dm.resist?.[sb] ? [{ name: `Resistance ${CC.subName(sb)} ${dm.resist[sb]}`, t: `−${dm.resist[sb]}` }] : []),
        ...(dm.weak?.[sb] ? [{ name: `Weakness ${CC.subName(sb)} ${dm.weak[sb]}`, t: `+${dm.weak[sb]}` }] : [])]);
    }
  } catch (e) { console.warn("twod12 | the damage window's Resistance", e); }
  const extras = [];
  // the Critical's extra: the card's own Critical row, free, ticked by default (Lucas: question 5)
  const critText = String(version.critical ?? "").trim();
  if (critText && targets.some(t => t.crit)) {
    const C = await import("./critical.mjs"), dice = C.critRowDice(critText), open = dice.find(d => !d.sub), kinds = open ? C.critKinds(Object.values(parts).flat().filter(p => p.kind === "fixed")) : [];
    const plain = critText.replace(/@\w+\[([^\]|]*)[^\]]*\](?:\{([^}]*)\})?/g, (_m, a, b) => b || a || "").replace(/<[^>]+>/g, "").trim();
    extras.push({ id: "crit", kind: "crit", name: "Critical", src: "", pool: dice[0]?.sub ? dice[0].pool : "", sub: dice[0]?.sub ?? "", t: dice.map(d => d.formula).join(" + "), cost: "", text: plain, on: true, kinds: open ? kinds : [] });
  }
  // Steady Draw (a spend-dE line): its dE on the Tiers it pays on
  const sd = steadyOffer(actor, rows.map(r => r.tier), item, weapon);
  if (sd) {
    const per = {}, die = `${sd.n}d${escalationDie(actor.system?.escalation)}`;
    for (const r of rows) per[r.uuid] = steadyPays([r.tier], sd.spendTiers) ? die : "";
    extras.push({ id: "steady", kind: "steady", name: sd.name, src: "", pool: weapon?.system?.damage?.[`t${rows[0].tier}`]?.pool === "M" ? "M" : "B", sub: wSub, t: die, per, ap: sd.cost, cost: "once an encounter",
      warn: sd.used ? "used this encounter already" : sd.noAp ? "no AP left" : "", text: `dE: d${escalationDie(actor.system?.escalation)}` });
  }
  // the once-a-round extras the roll held apart, one line each (every target's own amount); one already used stays tickable, with its warning
  const second = lines.filter(h => h.rule?.secondUseOf).map(h => [String(h.rule.secondUseOf).toLowerCase(), h.item?.name ?? ""]);
  for (const { once: key, bonus: b, per } of extraChoices(rows)) {
    const by = String(key).endsWith("#2") ? second.find(([n]) => n === String(b.effect).toLowerCase())?.[1] : "";
    extras.push({ id: `x:${key}`, kind: "once", key, name: b.effect, src: String(key).endsWith("#2") ? `second use${by ? ` (${by})` : ""}` : "", pool: b.pool === "M" ? "M" : "B", sub: b.sub === "W" ? wSub : b.sub ?? "",
      t: b.dmg ?? "", per: multi ? per : null, one: !!b.oneTarget, cost: "once a round", warn: b.used ? "used this round already" : "", text: b.text ?? "" });
  }
  // Empowered: the roll window's, or by hand here (its 1d6!, once a turn: by hand when used, a warning)
  const kinds = [], ks = new Set();
  for (const p of Object.values(parts).flat()) if (p.kind === "fixed" && p.name !== "Modifier") { const k = `${p.pool}|${p.sub}`; if (!ks.has(k)) { ks.add(k); kinds.push({ pool: p.pool, sub: p.sub }); } }
  const emp = { auto: stepOf(f.empowered) > 0, free: empoweredNow(actor), kinds, to: rows.filter(r => (parts[r.uuid] ?? []).some(p => p.kind === "fixed")).map(r => r.uuid) };
  const subs = Object.entries(TWOD12.subtypes ?? {}).filter(([k]) => k);
  return { name: item.name, by: { name: actor.name, img: actor.img ?? "" }, multi, targets, parts, notes, extras, emp, subs };
}

/** v0.0.903: does this click roll with no window? The "Roll without the roll and damage windows" setting; Shift does the opposite. */
export const rollsAtOnce = shift => { try { return !!game.settings.get("twod12", "hudSkipDialog") !== !!shift; } catch (e) { return !!shift; } };
/** v0.0.764: the card's Damage button: the damage window, or a straight roll (Shift does the other of the "Skip roll dialog" setting, as in the HUD). */
export async function openDamage(message, { shift = false } = {}) {
  const f = message.getFlag("twod12", "action");
  if (!f || !f.tier) return;
  if (rollsAtOnce(shift)) return rollDamage(message);
  const actor = await fromUuid(f.actorUuid);
  if (!actor?.isOwner) return ui.notifications.warn("Only its owner can roll this damage.");
  let inp = null;
  try { inp = await damageInput(message, actor); } catch (e) { console.warn("twod12 | the damage window", e); }
  if (!inp) return rollDamage(message);
  const { askDamage } = await import("./dmgwindow.mjs");
  const win = await askDamage(inp);
  if (!win) return;   // closed: nothing is spent
  return rollDamage(message, { win });
}

/**
 * v0.0.867 (Lucas, 2026-12-19: "X is Judged by Y" belongs "inside the Judge chat card [...] a template for future abilities that apply things"):
 * what an Action applied to a creature is a word beside that creature's name in the card's target line (tline.applied), the card drawn again.
 * A message with no card model (an old one) gets the follow-up line `fallback` instead.
 */
export async function appliedOnCard(msg, name, word, fallback = "") {
  const old = msg?.getFlag?.("twod12", "cc");
  if (!old?.kind) { if (fallback) await (await import("./followup.mjs")).postFollow(msg, "fa-crosshairs", fallback); return; }
  const m = foundry.utils.deepClone(old), names = m.tline?.names ?? [];
  m.tline = { ...(m.tline ?? {}), names: names.includes(name) ? names : [...names, name], applied: { ...(m.tline?.applied ?? {}), [name]: word } };
  await msg.update({ content: CC.replaceCard(msg.content, old, m), "flags.twod12.cc": m });
}

/** v0.1.8: an Action's targets as the rules after it ask them (automation.mjs afterUseRules): [{ actor, uuid, name, side, distance }]. */
const partiesOf = (actor, shown, objs) => (shown.length ? objs : []).map(t => ({ t, a: t?.actor ?? t?.document?.actor })).filter(x => x.a).map(({ t, a }) => ({ actor: a, uuid: t.document?.uuid ?? t.uuid, name: t.name ?? a.name, side: null, distance: a.uuid === actor.uuid ? 0 : null, ...(seenBy(actor, a) ?? {}) }));
/**
 * v0.0.971 (Follow-Through; automation.mjs applyRollMoments): the Effects the roller's own rules give at this roll. tiers: [{ uuid, name, tier, crit }].
 * use, causeTraits: applyRollMoments'. What they gave is a word beside its target on the card (appliedOnCard). again: the card was retargeted.
 */
async function rollMoments(actor, item, tiers, { msg = null, use = {}, causeTraits = [], echo = 0, again = false } = {}) {
  const AU = await import("./automation.mjs"), targets = [];
  for (const t of tiers) {
    const doc = await fromUuid(t.uuid).catch(() => null), a = doc?.documentName === "Actor" ? doc : doc?.actor;
    if (!a || a.uuid === actor.uuid) continue;
    targets.push({ actor: a, uuid: t.uuid, name: t.name || a.name, tier: Number(t.tier) || 0, crit: !!t.crit, side: null, distance: null, ...(seenBy(actor, a) ?? {}) });
  }
  const gave = await AU.applyRollMoments(actor, item, targets, { ...use, causeTraits, msg, extraRounds: echoRounds(echo), again });
  const words = new Map();
  for (const g of gave) { const on = g.to || g.against || targets[0]?.name; if (on) words.set(on, [...(words.get(on) ?? []), `${shortName(g.name).replace(/\s*\([^)]*\)$/, "")}${g.value > 1 ? ` ${g.value}` : ""}`]); }
  if (words.size || again) await msg?.setFlag?.("twod12", "gaveWords", [...words.keys()]);
  for (const [name, w] of words) await appliedOnCard(globalThis.game?.messages?.get?.(msg?.id) ?? msg, name, w.join(", "));
}

/** The bullseye on an Action card: its targets become the tokens targeted now (or selected), for the damage, Saves and Cleave that follow. */
export async function retargetAction(msg) {
  const toks = game.user.targets.size ? [...game.user.targets] : (canvas.tokens?.controlled ?? []);
  if (!toks.length) return ui.notifications.warn("Target or select a token first.");
  if (msg.getFlag("twod12", "cc")?.kind === "attack") return retargetCc(msg, toks);
  if (msg.getFlag("twod12", "cc")?.kind === "noroll") {   // v0.0.294: the non-roll card: its target line and the targets its steps apply to
    const m = foundry.utils.deepClone(msg.getFlag("twod12", "cc")), targets = toks.map(t => ({ uuid: t.document.uuid, name: t.name, disposition: t.document.disposition }));
    m.tline = { ...(m.tline ?? {}), names: targets.map(t => t.name) };
    // v0.0.351 (Lucas: "retargeting should retarget the buttons' targets as well"): a card with granted uses (Double Shot) keeps its list, now paired
    // with the new targets
    let content = CC.cardContent(m);
    const upd = { "flags.twod12.cc": m, "flags.twod12.action.targets": targets };
    const gc = msg.getFlag("twod12", "grantCard");
    if (gc) {
      const card = { ...gc, targets: targets.map(t => ({ uuid: t.uuid, name: t.name })) };
      let actor = null; try { actor = gc.actorUuid ? await fromUuid(gc.actorUuid) : null; } catch (e) { actor = null; }
      const { grantRowsHtml } = await import("./freeuse.mjs");
      content = content.replace(/<\/div>\s*$/, `${grantRowsHtml(actor, card)}</div>`);
      upd["flags.twod12.grantCard"] = card;
    }
    try { await msg.update({ content, ...upd }); } catch (e) { ui.notifications.warn("Only the author of this card or the GM can change its targets."); }
    return;
  }
  const targets = toks.map(t => ({ uuid: t.document.uuid, name: t.name, disposition: t.document.disposition }));
  const mine = canvas.tokens?.get(msg.speaker?.token)?.document.disposition ?? game.actors.get(msg.speaker?.actor)?.getActiveTokens?.()[0]?.document.disposition ?? 1;
  // v0.0.260 (Lucas): a card with several targets has the class "many" on its row (v0.0.259): the pattern takes it, or the retarget changed nothing
  let content = msg.content.replace(/<div class="tline cardtargets(?: many)?">[\s\S]*?<\/div>/, targetsRowHtml(targetEntries(targets, mine), { retarget: true }));
  // v0.0.251 (Lucas): the Apply rows of a no-damage card follow the new targets
  const f = msg.getFlag("twod12", "action");
  if (f?.after && f.noTiers) {
    let me = null; try { const a = f.actorUuid ? fromUuidSync(f.actorUuid) : null; me = a?.token?.object ?? a?.getActiveTokens?.()[0] ?? null; } catch (e) { me = null; }
    const rows = applyAfterHtml({ after: f.after, noTiers: true }, targets, me);
    content = content.replace(/(?:<div class="tline applyrow(?: many)?">[\s\S]*?<\/div>)+/, rows);
    if (!content.includes('class="tline applyrow') && rows) content = content.replace(/(<div class="tline cardtargets(?: many)?">[\s\S]*?<\/div>)/, `$1${rows}`);
  }
  try { await msg.update({ content, "flags.twod12.action.targets": targets }); }
  catch (e) { ui.notifications.warn("Only the author of this card or the GM can change its targets."); }
}

/**
 * v0.0.283 (pack chat-cards, brief 4.2): the retarget of a new card keeps the dice and checks each new target's Tier again against its own Defense,
 * Boons, Banes, Favored and Doomed (its own effects and Flanking; the dialog's general choices are kept). Refused once damage from the card was applied.
 */
async function retargetCc(msg, toks) {
  if (msg.getFlag("twod12", "ccApplied")) return ui.notifications.warn("Damage from this card was applied: its targets can't change now.");
  if (!msg.isAuthor && !game.user.isGM) return ui.notifications.warn("Only the author of this card or the GM can change its targets.");
  const f = msg.getFlag("twod12", "action"), model = foundry.utils.deepClone(msg.getFlag("twod12", "cc")), roll = foundry.utils.deepClone(msg.getFlag("twod12", "ccRoll"));
  const actor = f?.actorUuid ? await fromUuid(f.actorUuid) : null, item = actor?.items?.get?.(f.itemId);
  if (!actor || !item || !roll) return ui.notifications.warn("The Action of this card no longer exists.");
  const src = { ...rollSourceFor(actor, item), ...(roll.vsKey ? { vsKey: roll.vsKey } : {}) }, traits = new Set(f.traits ?? []), selfToken = actor.getActiveTokens?.()[0] ?? null;   // v0.0.873: the Defense chosen
  const VS2 = { body: "Bo", mind: "Mi", appeal: "Ap", instinct: "In" };
  const label = info => (info?.defense === "armor" ? "AD" : info?.defense === "ward" ? "WD" : info?.defense === "vs" && VS2[info.vs] ? VS2[info.vs] : "DC");
  const specs = toks.map(t => {
    const info = computeDC(item, t.actor, roll.attrKey, roll.against && rollAgainstFor(actor, item, [t.actor]).includes(roll.against) ? { ...src, against: roll.against } : roll.lowest?.includes(t.document.uuid) || rollsLowest(actor, item, t.actor) ? { ...src, lowest: true } : src, actor), own = [];
    if (item.system.vs === "action") info.dc = Number(model.rows?.[0]?.dc) || info.dc;   // v0.1.37: the DC of the Action it answered, the same for any target
    // v0.0.939: the other Defense, where its rule holds
    for (const m of modifierList(actor, new Set(f.igTraits ?? traits), [t.actor], null, { ap: f.ap ?? null })) {   // v0.1.3: the roll's own set: its Action's name, its weapon
      const id = String(m.id), owner = id.startsWith("syn:") ? (id.split("|")[1] ?? null) : (id.includes("|") ? id.split("|")[0] : null);
      if (m.match && owner === t.actor?.uuid) own.push(m);
    }
    if (traits.has("melee") && selfToken) { const fm = flankingMod(selfToken, t, { traits }); if (fm) own.push(fm); }
    const sources = [...(roll.general ?? []), ...own.map(m => ({ name: m.name, boons: m.boons ?? 0, banes: m.banes ?? 0, bb: m.bb ?? "" }))];   // v0.0.533: named for the written sum
    const n = bbCount(sources);   // v0.0.301 (PACK BB): the limit of 2 per name; the ones added by hand have no name
    return { name: t.name, uuid: t.document.uuid, dc: info.dc, dcLabel: label(info), boons: n.boons + (roll.manualBoons || 0), banes: n.banes + (roll.manualBanes || 0), sources, favored: false, doomed: false };
  });
  const need = CC.missingDice(roll, specs), more = [];
  if (need.d12) { const faces = []; for (let i = 0; i < 15; i++) { const r = await new Roll("1d12").evaluate(); more.push(r); faces.push(r.total); if (r.total !== 12) break; } roll.dice.d.push({ faces, total: CC.dieValue(faces), first: faces[0] }); }
  if (more.length) { try { const { showDice } = await import("./roll.mjs"); await showDice(more); } catch (e) { /* no dice to show */ } }
  const { resolveShared } = await import("./roll.mjs");
  const res = CC.recheckRows(roll, specs, resolveShared);
  const old = foundry.utils.deepClone(model);
  // v0.0.588 (playtest 19: a way to re-target after the damage is rolled, before Apply all): the damage rolled for the old targets goes, and is rolled
  // again for the new rows once the card is updated (each new target's Tier decides its damage)
  const hadDmg = !!model.dmg;
  if (hadDmg) delete model.dmg;
  const tokState = new Map(toks.map(t => [t.document.uuid, { preB: !!t.actor?.system?.bloodied, preS: !!t.actor?.system?.strained }]));
  if (model.weapon) for (const t of toks) Object.assign(tokState.get(t.document.uuid), await targetFacts(t.actor, selfToken ? squaresBetween(selfToken, t) : null));   // v0.0.986
  model.rows = res.map(r => ({ ...ccRowOf(r.chk, r.name, r.uuid, roll.chip), ...(tokState.get(r.uuid) ?? {}) }));
  model.tline.names = res.map(r => r.name);
  if (model.tline.applied) model.tline.applied = Object.fromEntries(Object.entries(model.tline.applied).filter(([n]) => model.tline.names.includes(n) && !(msg.getFlag("twod12", "gaveWords") ?? []).includes(n)));   // v0.0.971
  model.shared = res.length > 1 ? { d: roll.dice.d.map(x => x.faces), mod: roll.mod + roll.adj } : null;
  const targets = toks.map(t => ({ uuid: t.document.uuid, name: t.name, disposition: t.document.disposition }));
  const preStrained = toks.filter(t => !!t.actor?.system?.strained).map(t => t.document.uuid);
  const tier = Math.max(...res.map(r => r.chk.tier));
  // v0.0.710: the once-a-round extras stay offered. v0.1.43: asked again of each new target (one that isn't hexed has no Feed on Misery); a second use the roll had stays one
  const printed = item.system.versions.find(v => v.ap === f.ap && (!f.mode || v.mode === f.mode)), had = [...(f.held ?? []), ...(f.results ?? []).flatMap(r => r.held ?? [])].map(b => b.once), at = toks.map(t => t.actor).filter(Boolean);
  const second = new Map(actionLineRules(actor, viaView(item, f.via), traits.has("weapon") ? actor.items.get(f.weaponId) ?? null : null).filter(h => h.rule.secondUseOf).map(h => [String(h.rule.secondUseOf).toLowerCase(), lineState(h.rule)]));
  const againFor = ta => (k, name) => had.includes(`${k}#2`) && againAllowed({ againNames: second, name, targetUuid: ta?.uuid, targetHurt: stateMet(second.get(String(name ?? "").toLowerCase()), ta?.system ?? {}), firstTargets: onceTargets(actor, k) });
  const heldFor = r => (r.chk.tier > 0 && printed && !printed.noTiers ? splitOnce(collectBonuses(actor, new Set(f.igTraits ?? traits), r.chk.tier, { target: toks.find(t => t.document.uuid === r.uuid)?.actor ?? null, targets: at, mod: Number(f.attrVal) || 0, crit: !!r.chk.crit,
    weapon: traits.has("weapon") ? actor.items.get(f.weaponId) ?? null : null, boons: countedBoons(r.chk), again: againFor(toks.find(t => t.document.uuid === r.uuid)?.actor), keepUsed: true, version: withStretches(f.noMod ? noModVersion(printed) : printed, f.stretches), ap: f.ap })).held : []);
  const upd = { content: CC.replaceCard(msg.content, old, model), ...(hadDmg ? unset("flags.twod12.ccDmg") : {}), "flags.twod12.cc": model, "flags.twod12.ccRoll": roll, "flags.twod12.action.targets": targets, "flags.twod12.action.preStrained": preStrained, "flags.twod12.action.tier": tier, "flags.twod12.action.crit": res.length === 1 && !!res[0].chk.crit, "flags.twod12.action.total": res.length === 1 ? res[0].chk.total : null,
    "flags.twod12.action.results": res.length > 1 ? res.map(r => ({ uuid: r.uuid, name: r.name, tier: r.chk.tier, crit: r.chk.crit, bonuses: f.bonuses ?? [], held: heldFor(r), total: r.chk.total })) : null,
    "flags.twod12.action.held": res.length > 1 ? [] : heldFor(res[0]) };
  try { await msg.update(upd); } catch (e) { return ui.notifications.warn("Only the author of this card or the GM can change its targets."); }
  await dropHeld(msg, targets.map(t => t.uuid));   // v0.1.52
  // v0.0.597 (playtest 20: the new card listed the old target and the new one, had no target button and a stray name at its bottom): the damage
  // rolled for the new rows replaces the old (fresh), it isn't added to it
  if (hadDmg) { try { await rollDamage(game.messages?.get?.(msg.id) ?? msg, { fresh: true }); } catch (e) { console.warn("twod12 | the damage again after a retarget", e); } }
  // v0.1.3 (H10): the roll as the card kept it
  const use = { traits: f.igTraits ?? [...traits], ap: f.ap, paid: f.apPaid, weapon: actor.items.get(f.weaponId) ?? (traits.has("weapon") ? undefined : null) };
  try { await rollMoments(actor, item, res.map(r => ({ uuid: r.uuid, name: r.name, tier: r.chk.tier, crit: !!r.chk.crit })), { msg, use, causeTraits: [...traits], echo: f.echo, again: true }); } catch (e) { console.warn("twod12 | Effects given at a roll", e); }   // v0.0.971
  // the Encounter Log's line of this Action names the new targets (it kept the first: "Barbed Javelin vs OW1 ... Aveline takes 6 Vigor")
  if (f?.logId) { try {
    const E = await import("./enclog.mjs"), LF = await import("./logfacts.mjs"), a0 = f.actorUuid ? fromUuidSync(f.actorUuid) : null, me = a0?.token?.object ?? a0?.getActiveTokens?.()[0] ?? null;
    E.patchLine(f.logId, { "d.tg": res.map(r => E.tgEntry({ uuid: r.uuid, name: r.name, tier: r.chk.tier, crit: !!r.chk.crit, ...LF.targetFacts(me, LF.tokenOf(r.uuid)), roll: LF.rowRoll(r.chk) })) });   // v0.0.972: how each new target stands, and its own roll
  } catch (e) { /* no log */ } }
}

/**
 * v0.0.196 (Lucas): a shortcut for a Basic Action of the selected token (the Evade key: Evade, 1 AP, straight to the movement banner).
 * Returns false when there is no single selected token of yours, or it has no such Action.
 */
/** v0.0.221 (Lucas): Favorite number n (1-9) of the selected token, by the Favorites' order on the sheet. */
export async function quickFavorite(n) {
  const tokens = canvas?.tokens?.controlled?.filter(t => t.actor?.isOwner) ?? [];
  if (tokens.length !== 1) { ui.notifications.warn("Select your token first."); return false; }
  const actor = tokens[0].actor, id = (actor.getFlag("twod12", "favorites") ?? [])[n - 1], item = id ? actor.items.get(id) : null;
  if (!item) { ui.notifications.warn(`${actor.name} has no Favorite ${n} (star Actions on the sheet: their order is their number).`); return false; }
  await useAction(actor, item);
  return true;
}

export async function quickBasic(key, ap = null) {
  const tokens = canvas?.tokens?.controlled?.filter(t => t.actor?.isOwner) ?? [];
  if (tokens.length !== 1) { ui.notifications.warn("Select your token first."); return false; }
  const actor = tokens[0].actor;
  let item = actor.items.find(i => i.type === "action" && i.getFlag("twod12", "basic") === key);
  // v0.0.221: Weapon Attack's key on an NPC uses its Basic attack (NPCs have no Weapon Attack).
  // v0.0.984: every NPC has the Basic Attack card (its Fists), so its own Basic attacks come first; two that reach: it chooses
  if (key === "basicWeaponAttack" && actor.type === "npc") { const own = npcBasics(actor); if (own.length) { item = await (await import("./freeuse.mjs")).chooseAction(own, "Basic attack", actor); if (!item) return false; } }
  if (!item && key === "basicWeaponAttack" && actor.type === "npc") item = actor.itemTypes.action.find(i => /^basic attack$/i.test(String(i.system?.category ?? "")));
  if (!item) { ui.notifications.warn(`${actor.name} has no ${{ safeMovement: "Evade", basicWeaponAttack: "Basic Attack", rally: "Steel Yourself", advance: "Advance" }[key] ?? key} Action.`); return false; }
  // v0.0.197 (Lucas): which version, when there are several (Evade: 1 AP, Evade 1; 2 AP, Evade half your Speed).
  const vs = [...item.system.versions].sort((a, b) => a.ap - b.ap);
  if (ap === null && vs.length > 1) {
    const speed = key === "safeMovement" ? (await import("./speedmods.mjs")).basicSpeed(actor, "safeMovement") : (Number(actor.system?.moveSpeed ?? actor.system?.speed) || 0);   // v0.0.781: Evade's own Speed
    const label = v => (key === "safeMovement" ? `Evade ${v.ap >= 2 ? Math.floor(speed / 2) : 1} (${v.ap} AP)` : `${item.name} (${v.ap} AP)`);
    const { pickOne } = await import("./pickwindow.mjs");   // v0.0.415 (pack CL): was a DialogV2
    const k = await pickOne({ title: `${item.name}: ${actor.name}`, text: `Which ${item.name}?`, options: vs.map(v => ({ k: String(v.ap), l: label(v) })) });
    ap = k === null ? null : Number(k);
    if (ap === null || ap === undefined) return false;
  }
  await useAction(actor, item, { quickAp: ap ?? vs[0]?.ap ?? 1 });
  return true;
}
