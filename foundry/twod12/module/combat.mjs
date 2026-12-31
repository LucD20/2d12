import { turnEnder, missedRegainIds, atTurnEnd, atMost } from "./turnend.mjs";
import { tokenPic } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { logEvent, makeLine, nextLog, stamp } from "./ticker.mjs";
import { swapCardHtml, thawLineHtml, sysLine } from "./sysmsg.mjs";
import { turnAP, regainAP } from "./roundrules.mjs";
import { encounterScore } from "./roundrules.mjs";   // v0.0.600: the Encounter Score (Ch. 14)
import { sideDisp, lastOrder } from "./initmodel.mjs";   // v0.0.310: the Initiative windows (initwindow.mjs, loaded when used)
// Combat: attribute-roll Initiative for everyone, "zipper" turn order between the two sides,
// and an Action Points counter per combatant (shown and editable in the tracker, changes sent to the chat).
import { baseName } from "./together.mjs";
import { esc } from "./roll.mjs";
import { TWOD12 } from "./config.mjs";
import { refreshLight } from "./effects.mjs";
import { unset, deleteEffects } from "./util.mjs";   // v0.0.277: removing a key without the legacy "-=" syntax
import { endUpdate, endMoveState } from "./movestate.mjs";   // v0.0.831: how a movement ends, in one place
import { payReaction } from "./sheetmodel.mjs";
import { rulesOfType, effectRules, numberOf } from "./rulequery.mjs";
import { trace } from "./trace.mjs";
import { apAuto, turnsAuto } from "./autolevel.mjs";   // v0.1.50: AP paid by hand
import { placeOf, slotOf, turnAt, sideOfPlace, layOut, justBefore, placeByRoll } from "./places.mjs";   // v0.1.21: the places in the turn order
const F = "twod12";
const warn = m => ui.notifications.warn(m);

// v0.0.243 (pack R; book, Chapter 2): 4 AP a turn and 1 Reaction Point (the combatant flag "rap"), which pays only for Reactions and lasts until the AP
// are regained; losing or gaining AP, Slowed and Quickened touch the 4 only. (v0.0.274's Guard from unused AP: removed, v0.0.535 / v0.0.616.)
export const AP_PER_TURN = TWOD12.apPerTurn, REACTION_AP = TWOD12.reactionAp;
function apRuleAmount(actor, r, val) {
  const n = numberOf(r.amount, { actor, origin: actor, value: val });
  return r.timesValue ? n * val : n;
}
/** Slowed: the highest `actionPoints` (regainsLess) amount times its value across active effects/passives, plus the others added. v0.0.725: Imperiled no longer adds Slowed 1. */
export function slowedOf(actor, combatant = null) {
  let maxNeg = 0, extra = 0;
  const apRules = rulesOfType(actor, "actionPoints").filter(x => x.rule.how === "regainsLess");
  for (const { rule, value } of apRules) {
    const amt = apRuleAmount(actor, rule, value);
    if (amt > 0) {
      if (rule.timesValue) maxNeg = Math.max(maxNeg, amt);
      else extra += amt;
    }
  }
  return maxNeg + extra;
}
/** Quickened: the highest `actionPoints` (moreAtTurnStart) amount across active effects/passives. */
export function quickenedOf(actor) {
  let best = 0;
  const apRules = rulesOfType(actor, "actionPoints").filter(x => x.rule.how === "moreAtTurnStart");
  for (const { rule, value } of apRules) {
    const amt = apRuleAmount(actor, rule, value);
    if (amt > 0) best = Math.max(best, amt);
  }
  return best;
}
/** The most AP a creature can have: 4 + Quickened - Slowed (Slowed also lowers the most AP, so Quickened 1 and Slowed 2 make it 3). */
/** A creature's AP a turn before conditions: 4, or its own (a Minion or a Grunt has 3: the Bestiary). The Reaction Point is apart. */
export const baseAP = actor => Number(actor?.system?.apPerTurn) || AP_PER_TURN;
export const apMax = combatant => turnAP(baseAP(combatant?.actor), { quickened: quickenedOf(combatant?.actor), slowed: slowedOf(combatant?.actor, combatant) });   // v0.0.365: roundrules.mjs turnAP
/** v0.0.535 (the action economy, Lucas 2026-11-27; book, Chapter 2, Action Points): the AP a creature regains at the END of its turn: 4 (a Minion or a Grunt 3)
 *  - Slowed. Quickened no longer counts here: it gives its AP when the turn starts (quickenAtTurnStart). */
export const apPerTurn = combatant => regainAP(baseAP(combatant?.actor), slowedOf(combatant?.actor, combatant));
/** v0.0.762 (Lucas, checklist v0.0.760 slowed-squares: "No dashed diamonds"): the AP Slowed took at the creature's last regain (flag apSlowed). A card's
 *  Slowed ends once it has cost its AP, so the struck squares are drawn from this, not from the live Slowed: none before the regain, N after it. */
export const apSlowedTaken = combatant => Math.max(0, Math.trunc(Number(combatant?.getFlag?.(F, "apSlowed"))) || 0);
/** The squares the strip draws as the creature's AP: its turn's AP less what Slowed took at the last regain (the live Slowed takes nothing yet). */
export const apShownMax = combatant => turnAP(baseAP(combatant?.actor), { quickened: quickenedOf(combatant?.actor), slowed: apSlowedTaken(combatant) });
/** The Reaction Point a creature has (0 or 1): regained with its AP, spent only on Reactions. */
/** v0.0.407 (the Bestiary): a creature's Reaction Point (1; a Minion none: its data's reactionApMax). */
const rapMaxBase = c => { const v = c?.actor?.system?.reactionApMax; return v === undefined || v === null || !Number.isFinite(Number(v)) ? REACTION_AP : Math.max(0, Number(v)); };
export const rapMaxOf = c => rapMaxBase(c);
export const getRAP = c => Math.max(0, Math.min(rapMaxOf(c), Math.trunc(Number(c?.getFlag(F, "rap"))) || 0));
/** The core rework batch 2 (book, Chapter 4, Strained): the Reaction Point a creature has after regaining AP: its maximum, or, while Strained, only
 *  the one it still has (it doesn't regain it). */
// v0.0.535 (the action economy): Strained no longer touches it (v0.1.79: it raises what Surge costs); the Reaction Point is gone, and what is left of the mechanism is the
// AP only for [Divine] Reactions that Tireless Vigil gives when the AP are regained (TWOD12.reactionAp is 0), lost when the next turn starts.
export const rapAtRegain = c => rapMaxOf(c);
/** Pure: how a Reaction's cost is paid: the Reaction Point first, then AP (kept from the turn, or the turn's own). { fromRap, fromAp } */
export { payReaction };   // v0.0.297: the one AP rule lives in sheetmodel.mjs (pure), with versionCant

export const getAP = c => Number(c?.getFlag(F, "ap")) || 0;
/** Pure (v0.0.938; book, Chapter 2, A Turn With 0 AP): is this the combatant's own turn, started with 0 AP (and still at 0)? */
export const zeroApTurn = (c, combat) => !!c && combat?.combatant?.id === c.id && !!c.getFlag?.(F, "startedAtZeroAp") && getAP(c) <= 0;

export const initRollIds = combat => [...(combat?.combatants ?? [])].filter(c => c.initiative === null || c.initiative === undefined).map(c => c.id);
/** v0.0.310 (Lucas): the Initiative button. The GM opens the Initiative window (who rolls is chosen there); a player rolls their own creatures still to roll. */
export async function rollPendingInitiative(combat) {
  if (!combat) return;
  if (game.user.isGM) { const { openInitiative } = await import("./initwindow.mjs"); return openInitiative(combat); }
  const ids = initRollIds(combat).filter(id => combat.combatants.get(id)?.isOwner);
  if (!ids.length) return ui.notifications.info("Your creatures have rolled their initiative.");
  return combat.rollInitiative(ids);
}
export function combatantOf(actor, combat = game.combat) {
  if (!combat || !actor) return null;
  // A token of an unlinked NPC: its own combatant (several tokens can share one actor id, so the id alone is not enough).
  if (actor.isToken && actor.token) return combat.combatants.find(c => c.tokenId === actor.token.id) ?? null;
  const same = combat.combatants.find(c => c.actor === actor);
  if (same) return same;
  const byId = combat.combatants.filter(c => c.actorId === actor.id);
  return byId.length === 1 ? byId[0] : pickAmbiguous(byId, combat.combatant?.id, (globalThis.canvas?.tokens?.controlled ?? []).map(t => t.id));
}
/**
 * v0.0.588 (playtests 18 and 19: "GW1 [AP 0/3, kept 3]" after six Actions): the base actor of an unlinked NPC with copies in the combat matched
 * several combatants, so combatantOf gave up and spendAP paid nothing. Pure: among them, the creature whose turn it is, else the one whose token
 * is selected (one only), else null.
 */
export function pickAmbiguous(list, currentId, controlledTokenIds = []) {
  if (!list?.length) return null;
  const cur = list.find(c => c.id === currentId);
  if (cur) return cur;
  const sel = list.filter(c => controlledTokenIds.includes(c.tokenId));
  return sel.length === 1 ? sel[0] : null;
}


/** Set a combatant's AP and say so in the chat. */
export async function setAP(c, value, why = "", { quiet = false, reaction = false, kind: as = "", rap = null, patch = null, extra = null, archive = null, pay = false } = {}) {   // pay (v0.1.50): a payment, or one taken back: nothing changes while AP are paid by hand (autolevel.mjs)
  if (pay && !apAuto()) return;
  // patch (v0.0.361): more of the combatant's changes, written with the AP in one update
  // extra (v0.0.595): more fields on the Turn Log line (the regain's Slowed and round, the turn start's Quickened); archive: the ended turn's key,
  // its Turn Log kept as flags.twod12.endLog (with the regain's line) for the End of Turn line, written in the same update
  // Nobody holds more than their most AP (4, or more while Quickened); the GM's own edits in the tracker are not limited.
  const want = Math.max(0, Math.round(Number(value) || 0));
  const from = getAP(c), to = why === "edited" ? want : Math.min(want, Math.max(apMax(c), from));
  if (from === to && why === "edited") return;
  const rapLine = rap ?? { b: getRAP(c), a: getRAP(c) };   // the Reaction Point on the line's pips (v0.0.243)
  // v0.0.200 (Lucas, design M1 + L3): a ticker with the Turn Log instead of "AP 5 → 4 (…)". A movement posts its own line when it ends
  // (move.mjs); an edit in the tracker or the strip posts nothing.
  // v0.0.595 (the X Turn tracker): the AP regained at the end of a turn are a "regain" line (it begins the next turn's log); the turn's start is added to it
  const regain = /^end of turn/i.test(why), start = regain || /^(start of turn|swapped in)/i.test(why);
  const off = !start && game.combat?.combatant?.id !== c.id;   // spent in someone else's turn: a Reaction
  const kind = as || (regain ? "regain" : start ? "start" : (reaction || off ? "react" : "act"));
  const name = regain ? "AP regained" : start ? "Turn start" : String(why).replace(/^swap with /i, "Swap with ");
  const made = quiet || why === "edited" ? null : makeLine(kind, name, from, to, Math.max(apMax(c), from, to), rapLine);
  const line = made && extra ? { ...made, ...extra } : made;
  // v0.0.361 (PACK PERF, D27): a turn start writes its fresh flags, the AP and the Turn Log in one update (it was three writes, each redrawing the sheets)
  if (patch) {
    const old = c.getFlag?.(F, "turnLog") ?? [], stamped = line ? stamp(line) : null;
    const lines = stamped ? nextLog(old, stamped) : null;
    // v0.0.595 (playtest 19's bug: the regain wiped the Turn Log before the End of Turn line read it): the ended turn's log is kept first
    const kept = archive ? { [`flags.${F}.endLog`]: endLogOf(archive, old, stamped) } : {};
    await c.update({ ...patch, ...kept, [`flags.${F}.ap`]: to, ...(lines ? { [`flags.${F}.turnLog`]: lines } : {}) });
    if (line) await logEvent(c, line, { lines });
    return;
  }
  await c.setFlag(F, "ap", to);
  if (line) await logEvent(c, line);
}

/** v0.0.595. Pure: what the regain keeps of the turn that ended (flags.twod12.endLog): its key (apTurn), its Turn Log, the regain's own line. */
export const endLogOf = (key, lines, regain = null) => ({ key: String(key ?? ""), lines: [...(lines ?? [])], regain: regain ?? null });

/** The Reaction Point: set it (1 at the start of the turn, 0 when spent) without a line of its own. */
export const setRAP = (c, n) => c.setFlag(F, "rap", Math.max(0, Math.min(rapMaxOf(c), Math.trunc(Number(n)) || 0)));

// v0.0.616 (Lucas, 2026-12-03): setUnusedApGuard is gone, with system.apGuard (the Guard from unspent AP, removed in v0.0.535; book, Chapter 2,
// Unspent AP: "Nothing else comes of them"). roundrules.mjs keeps unusedApGuard for the SIM's rule variants only.

/** v0.0.414: the Advance under way: { left: its squares left (an Advance Action's button or a drag), own: it is the Advance Action used on its own, interacted: its one Interact is used }. */
export const advState = c => ({ left: (Number(c?.getFlag?.(F, "freeMove")) || 0) + (Number(c?.getFlag?.(F, "moveLeft")) || 0), own: !!c?.getFlag?.(F, "advOwn"), interacted: !!c?.getFlag?.(F, "advInteract") });
/**
 * Pure (v0.0.414; book, Chapter 3, Advance): what an Action does to the Advance under way. kind: the Basic Action's key ("advance", "interact", or
 * "" for any other). Returns the flags to set (null: nothing). The Advance Action starts a new one (own); one Interact fits inside the Advance Action
 * used on its own, once; anything else ends it (its squares left are lost).
 */
export function advanceAfterAction(st, kind = "") {
  if (kind === "advance") return { freeMove: 0, moveLeft: 0, advOwn: true, advInteract: false };
  if (!(st?.left > 0)) return st?.own || st?.interacted ? { advOwn: false, advInteract: false } : null;
  if (kind === "interact" && st.own && !st.interacted) return { advInteract: true };
  return { freeMove: 0, moveLeft: 0, advOwn: false, advInteract: false };
}

/** Pay the AP of an action. Returns false when the player decides not to go ahead. Does nothing outside combat. */
export async function spendAP(actor, cost, label = "", { quiet = false, reaction = false, force = false, kind = "" } = {}) {   // force (v0.0.293): no "Not enough AP" question (the roll dialog warned); kind (v0.0.414): the Basic Action's key
  const c = combatantOf(actor);
  if (!game.combat?.started) return true;
  if (!c) {
    // v0.0.588: never pay silently for a creature that is in the combat (an ambiguous actor no longer costs nothing without a word)
    const inIt = (game.combat.combatants ?? []).some(x => x.actorId === actor?.id);
    if (inIt) { console.warn(`twod12 | ${actor?.name}: its combatant couldn't be told apart (several copies, none taking its turn or selected): ${cost} AP not spent for ${label}`); ui.notifications?.warn?.(`${actor?.name}: select the token that acts, so their AP are spent.`); }
    return true;
  }
  // v0.0.243 (book, Reactions): a Reaction is paid with the Reaction Point first, then with AP (kept from the turn, or the turn's own on its own turn).
  const have = getAP(c), rap = reaction ? getRAP(c) : 0, byHand = !apAuto(), pay = byHand ? { fromAp: 0, fromRap: 0 } : payReaction(cost, have, rap);   // v0.1.50: paid by hand: no question, nothing taken
  if (c.getFlag(F, "frozen") && pay.fromAp > 0) {
    const ok = await (await import("./pickwindow.mjs")).pickConfirm({ title: `${label}: AP frozen`, tone: "warn", confirm: "Use it anyway", text: `<b>${esc(c.name)}</b> swapped Initiative: their AP are frozen until their turn.` });   // v0.0.415 (pack CL): was a DialogV2
    if (!ok) return false;
  }
  if (have < pay.fromAp && !force) {
    const ok = await (await import("./pickwindow.mjs")).pickConfirm({ title: `${label}: not enough AP`, tone: "warn", confirm: "Use it anyway", text: `<b>${esc(c.name)}</b> has ${have} AP${reaction ? ` and ${rap} Reaction Point${rap === 1 ? "" : "s"}` : ""}. ${esc(label)} costs ${cost}${reaction ? "R" : ""}.` });   // v0.0.415 (pack CL): was a DialogV2
    if (!ok) return false;
  }
  await c.setFlag(F, "acted", true);
  // v0.0.414 (book, Chapter 3, "An Advance is one piece"): another Action ends an Advance under way (its movement left is lost), except one Interact
  // during the Advance Action used on its own (advanceAfterAction); a Reaction off your turn leaves it alone.
  const evading = Number(c.getFlag(F, "evadeMove")) > 0, upd = !reaction ? advanceAfterAction(advState(c), kind) : null;
  const goesOn = !!upd?.advInteract && !("freeMove" in upd);   // the one Interact inside the Advance: its movement (and its line) go on
  // v0.0.200: a movement still under way is written to the Turn Log before this Action (its line comes first). v0.0.428 (the audit: the line read
  // "Advance 5 sq." after 2): written before its squares left are cleared, so it counts only the squares moved
  if (!goesOn) { try { const { closeMoveLine } = await import("./move.mjs"); await closeMoveLine(c); } catch (e) { /* none */ } }
  if (evading || c.getFlag(F, "thenMove")?.length) await endMoveState(c, "action");
  if (c.getFlag(F, "chargeUse") && !reaction) await c.update(unset(`flags.${F}.chargeUse`));   // v0.0.512: another Action (or the Charge's Basic Attack itself, free: not here) ends the wait   // v0.0.512: and a Reaction's chained movement is given up   // v0.0.182: an Evade left unused ends when another Action is used
  if (upd) await c.update(Object.fromEntries(Object.entries(upd).map(([k, v]) => [`flags.${F}.${k}`, v])));
  if (pay.fromRap) await setRAP(c, rap - pay.fromRap);
  // v0.0.274: a kept AP that pays a Reaction is simply one AP less at the start of the next turn
  await setAP(c, Math.max(0, have - pay.fromAp), label, { pay: true, quiet, reaction, rap: reaction ? { b: rap, a: rap - pay.fromRap } : null });
  return true;
}

/* ---- Zipper order ---- */
/** Creatures are grouped by token disposition (Friendly, Neutral, Hostile): usually the PCs against one group of enemies, but a three-way fight works too.
 *  v0.0.310 (Lucas, the Initiative window): a side the GM chose in the window (the combatant flag twod12.init.side: a Fourth side too) comes first,
 *  and Secret counts as Hostile (it was a side of its own), so the order matches the window's sides. */
const sideOf = c => {
  const own = c.getFlag?.(F, "init")?.side;
  if (own) return sideDisp(own);
  const d = c.token?.disposition;
  if (d !== undefined && d !== null) return d < -1 ? -1 : d;
  return c.actor?.type === "character" ? 1 : -1;
};

/**
 * list is sorted by initiative (highest first). Each group keeps that order. Groups take turns, one creature at a time,
 * in the order of their highest result (a tie goes to the higher disposition: Friendly first). A group with no creatures left is skipped.
 * A Minions' squad takes one turn of its side: its members one after another (v0.0.433).
 */
export const zipper = list => zipperSlots(list).slots.flat();
/** v0.1.21 (book, Chapter 2, Places): the same order as slots, the empty ones in it ([]): every group has as many as the largest. { slots, sides (the groups, in the order they take turns) }. */
export function zipperSlots(list) {
  // v0.0.433 (the Bestiary audit; book, Bestiary: "Up to 3 Minions can act in the same turn slot, one after another"): a Minions' squad (the members
  // whose init.squad names their leader, on its side, with its Initiative) is one entry of its side: its members go one after another.
  const squadOf = c => c.getFlag?.(F, "init")?.squad ?? c.flags?.[F]?.init?.squad ?? "";
  const leaderOf = new Map();
  for (const c of list) { const s = squadOf(c), l = s && s !== c.id ? list.find(x => x.id === s) : null; if (l && sideOf(l) === sideOf(c) && l.initiative === c.initiative) leaderOf.set(c.id, l.id); }
  const groups = new Map();
  for (const c of list) {
    if (leaderOf.has(c.id)) continue;
    const k = sideOf(c); if (!groups.has(k)) groups.set(k, []);
    // v0.0.440 (Lucas: "The GM decides the order each minion goes"): a squad in the order the GM picked (init.sqOrder), else the leader first
    const sq = [c, ...(c.id ? list.filter(x => x !== c && leaderOf.has(x.id) && leaderOf.get(x.id) === c.id) : [])], ord = (x, i) => { const v = Number((x.getFlag?.(F, "init") ?? x.flags?.[F]?.init)?.sqOrder); return Number.isFinite(v) ? v : i; };
    groups.get(k).push(sq.length > 1 ? sq.map((x, i) => [x, ord(x, i)]).sort((a, b) => a[1] - b[1]).map(e => e[0]) : sq);
  }
  const tieAttr = c => Number(c.getFlag?.(F, "initAttr")) || 0;
  const order = [...groups.entries()].sort((a, b) => ((b[1][0][0].initiative ?? -Infinity) - (a[1][0][0].initiative ?? -Infinity)) || (tieAttr(b[1][0][0]) - tieAttr(a[1][0][0])) || (b[0] - a[0]));
  const each = Math.max(0, ...order.map(e => e[1].length));
  return { slots: Array.from({ length: each }, (_, i) => order.map(e => e[1][i] ?? [])).flat(), sides: order.map(e => e[0]) };
}

/** Pure (v0.0.440): the squad a combatant is in (its leader's id; "" for none): its init.squad, or the leader that others name. */
export function squadKeyOf(c, turns) {
  const flag = x => x?.getFlag?.(F, "init") ?? x?.flags?.[F]?.init ?? {};
  const s = flag(c).squad;
  if (s && (turns ?? []).some(x => x.id === s)) return s;
  return c?.id && (turns ?? []).some(x => x !== c && flag(x).squad === c.id) ? c.id : "";
}
/** Pure (v0.0.440): the members of the squad at turns[i] still to act, from i on (the run of that squad); [] when turns[i] is in none. */
export function squadRun(turns, i) {
  const k = turns?.[i] ? squadKeyOf(turns[i], turns) : "";
  if (!k) return [];
  const out = [], slot = slotOf(turns[i]);   // v0.1.21: at its place (a member that fell waits at another one)
  for (let j = i; j < turns.length && squadKeyOf(turns[j], turns) === k && slotOf(turns[j]) === slot; j++) out.push(turns[j]);
  return out;
}
export const isDefeatedC = c => !!(c?.isDefeated || c?.defeated || c?.actor?.system?.atZero || c?.actor?.statuses?.has?.("dead"));
/** Pure (v0.0.493): the living members remaining in the squad run starting at turns[i]. */
export const aliveSquadRun = (turns, i) => squadRun(turns, i).filter(c => !isDefeatedC(c));
/** Pure (v0.0.440): the squad's new order (its members' ids) when `pick` goes next at turns[i]: those already gone, the pick, the rest. */
export function squadOrderAfter(turns, i, pick) {
  const run = squadRun(turns, i), k = run.length ? squadKeyOf(run[0], turns) : "";
  if (!k) return [];
  const before = turns.slice(0, i).filter(x => squadKeyOf(x, turns) === k && slotOf(x) === slotOf(run[0])).map(x => x.id);
  return [...before, pick, ...run.map(x => x.id).filter(id => id !== pick)];
}

// v0.0.244: the Initiative window (initwindow.mjs) replaced the dialog; it answers the same { attr, per, boons, banes, favored, doomed }.
export class TwoD12Combat extends Combat {
  /** An encounter can't end while a creature is Dying or Shattered: every creature must be unharmed, stabilized or dead. */
  async endCombat() {
    const down = this.combatants.filter(x => x.actor?.statuses?.has("dying") || x.actor?.statuses?.has("shattered")).map(x => x.name);
    if (down.length) {
      const ok = await (await import("./pickwindow.mjs")).pickConfirm({ title: "End the encounter?", tone: "warn", confirm: "End it anyway", text: `Still Dying or Shattered: <b>${down.map(esc).join(", ")}</b>.`, note: "An encounter ends when every creature is unharmed, stabilized or dead." });   // v0.0.415 (pack CL): was a DialogV2
      if (!ok) return this;
    }
    return super.endCombat();
  }

  /**
   * v0.0.440 (Lucas, the checklist: "The GM decides the order each minion goes ... when ending the turn, you get to select who of the next two left
   * is next"): before a turn goes to a Minions' squad with two or more still to act (at the start of the combat and of each round too), the GM picks
   * on the bottom bar which of them goes now; the others follow, and the next pick comes at the end of that turn.
   * v0.0.493: dead/defeated squad members are excluded; if fewer than 2 living members remain, skip the pick dialog.
   */
  async _squadPick(i) {
    if (!game.user?.isGM) return;
    const run = squadRun(this.turns ?? [], i);
    const alive = run.filter(c => !isDefeatedC(c));
    if (alive.length < 2) {
      if (alive.length === 1 && run.length > 1 && alive[0].id !== run[0].id) {
        const order = squadOrderAfter(this.turns, i, alive[0].id);
        await this.updateEmbeddedDocuments("Combatant", order.map((id, k) => ({ _id: id, [`flags.${F}.init.sqOrder`]: k })));
      }
      return;
    }
    const { pickBar } = await import("./pickbar.mjs");
    // v0.0.454 (Lucas, playtest 6, D5 "Proposed A"): the token pictures, each with its number; the name on a hover
    const kinds = new Set(alive.map(c => baseName(c.name)));
    // v0.0.592 (the Situational tab, step 4; G6 / P16 A): always in the HUD's middle panel (mid), the rows of pictures (R7)
    const pick = await pickBar({ hold: false, mid: true, icon: "fa-people-group", cls: "squadpick", text: `<b>${esc(kinds.size === 1 ? [...kinds][0] : "Minions")}</b> <span class="lb-tag">${alive.length} of the squad left</span><span class="lb-q">Which one goes now?</span>`,
      options: alive.map(c => ({ id: c.id, label: c.name, token: c.token?.object ?? null, img: tokenPic(c.token) || c.img || c.actor?.img || "icons/svg/mystery-man.svg", num: c.getFlag(F, "init")?.num || (/(\d+)\s*$/.exec(c.name)?.[1] ?? "") })) });
    if (!pick || pick === run[0].id) return;
    const order = squadOrderAfter(this.turns, i, pick);
    await this.updateEmbeddedDocuments("Combatant", order.map((id, k) => ({ _id: id, [`flags.${F}.init.sqOrder`]: k })));
  }
  async startCombat() {
    try { await this._squadPick(0); } catch (e) { console.warn("twod12 | the squad's order", e); }
    // v0.0.541 (Lucas, playtest 12: "First persons turn, on the first round, didnt get their APs"): every creature's AP are written before Foundry
    // starts the round, so the first turn's start never reads them before they exist (it raced with the combatStart hook)
    try { await encounterAP(this); } catch (e) { console.warn("twod12 | the encounter's AP", e); }
    try { await writePlaces(this, firstPlaces(this)); } catch (e) { console.warn("twod12 | the places in the turn order", e); }   // v0.1.21
    return super.startCombat();
  }
  async nextTurn() {
    if (this.started && this.combatant) {
      try {
        // v0.0.643: the AP the turn began with (its Turn Log), not the most AP: a turn begun short no longer reads as AP left unspent
        const { turnApOf } = await import("./ticker.mjs");
        const curC = this.combatant, ta = turnApOf(curC.getFlag(F, "turnLog"), getAP(curC), apPerTurn(curC)), max = ta.apMax, left = ta.apKept, spent = ta.apSpent;
        if (ta.began < apPerTurn(curC)) console.warn(`twod12 | ${curC.name}: began its turn with ${ta.began} AP of ${apPerTurn(curC)} (round ${this.round})`);
        const guard = 0;   // v0.0.535: no Guard from unspent AP
        const { strikesUsed } = await import("./usage.mjs");
        const strikes = strikesUsed(curC.actor);
        const { logTurnEnd } = await import("./enclog.mjs");
        logTurnEnd(this, curC, { apSpent: spent, apMax: max, apKept: left, guard, strikes });
      } catch (e) { /* no log */ }
    }
    try {
      if (this.started && (this.turns?.length ?? 0) > 0) {
        const len = this.turns.length, skip = !!this.settings?.skipDefeated;
        let next = ((this.turn ?? -1) + 1) % len;
        if (skip) {
          for (let step = 0; step < len; step++) {
            const idx = ((this.turn ?? -1) + 1 + step) % len;
            if (!isDefeatedC(this.turns[idx])) { next = idx; break; }
          }
        }
        await this._squadPick(next);
      }
    } catch (e) { console.warn("twod12 | the squad's order", e); }
    return super.nextTurn();
  }

  setupTurns() {
    const tieAttr = c => Number(c.getFlag?.(F, "initAttr")) || 0;
    const all = [...super.setupTurns()].sort((a, b) => ((b.initiative ?? -Infinity) - (a.initiative ?? -Infinity)) || (tieAttr(b) - tieAttr(a)) || (sideOf(b) - sideOf(a)));
    // v0.0.310 (Lucas): a creature that goes last (Dying or Shattered before the encounter) doesn't roll and is placed after everyone,
    // several of them by the tie rule (the higher Attribute Modifier for the called Check, then Friendly)
    const isLast = c => !!c.getFlag?.(F, "init")?.last;
    const call = { attr: this.getFlag?.(F, "initCall")?.attr || "instinct" };
    const lastC = all.filter(isLast), base = all.filter(c => !isLast(c));
    const lastIds = lastOrder(lastC.map(c => ({ id: c.id, mods: c.actor?.system?.attributes ?? {}, set: c.getFlag?.(F, "init") ?? {}, disp: sideOf(c) })), call).map(x => x.id);
    const rolled = [...zipper([...base]), ...lastIds.map(id => lastC.find(c => c.id === id))];
    // v0.1.21: once the fight has begun, by the places it gave (places.mjs), a squad's members in the order above; one with no place yet after them
    const ordered = rolled.some(c => placeOf(c) !== null) ? rolled.map((c, i) => [placeOf(c) ?? -Infinity, i, c]).sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : b[0] - a[0])).map(e => e[2]) : rolled;
    this.turns = ordered;
    const c = ordered[this.turn];
    if (this.current) { this.current.combatantId = c?.id ?? null; this.current.tokenId = c?.tokenId ?? null; }
    return ordered;
  }

  /**
   * v0.0.310 (Lucas): the GM's roll opens the Initiative window (initwindow.mjs: who rolls, each creature's Check, Favored, Doomed, Boons and
   * Banes); a player's roll (portrait, tracker, sheet) rolls their own creatures at once with the GM's settings and their own effects.
   * options.direct: roll these now, without the window (the GM too).
   */
  async rollInitiative(ids, options = {}) {
    ids = typeof ids === "string" ? [ids] : [...ids];
    const W = await import("./initwindow.mjs");
    if (game.user.isGM && !options.direct) { await W.openInitiative(this); return this; }
    if (game.user.isGM) await W.rollCreatures(this, ids, "GM");
    else await W.playerRoll(this, ids);
    return this;
  }
}

/** v0.0.535 (book, Chapter 2, Action Points): every creature starts an encounter with 4 AP (a Minion or a Grunt 3), so it can react before its first turn. GM only. */
export async function encounterAP(combat) {
  if (!game.user.isActiveGM) return;
  // v0.0.595 (the X Turn tracker): its Turn Log begins with them ("Started with 4 AP: 4 at the start of the encounter")
  for (const c of combat?.combatants ?? []) await c.update({ [`flags.${F}.ap`]: baseAP(c.actor), [`flags.${F}.rap`]: 0, ...unset(`flags.${F}.apRegained`), ...unset(`flags.${F}.endLog`),
    [`flags.${F}.turnLog`]: [{ ...makeLine("regain", "Encounter start", 0, baseAP(c.actor), baseAP(c.actor)), enc: true, full: baseAP(c.actor), t: Date.now() }] });
}
/**
 * v0.0.535 (the action economy, Lucas 2026-11-27; book, Chapter 2): at the end of a creature's turn it regains its AP: the ones left are lost and it
 * gains 4 (a Minion or a Grunt 3) - Slowed; the rest of a Dazed is taken from them; a card's Slowed ends once it has cost its AP (the Slowed of Desperate,
 * Dying and Shattered stays); the AP only for [Divine] Reactions come with them (Tireless Vigil). Once per turn (the flag apRegained), never for a
 * creature that swapped away (frozen: its turn waits). GM only.
 */
export async function regainAtTurnEnd(combat, c, prior = null, turn = null) {   // turn: the one that ends (its apTurn when the hook ran); its next one may have begun
  if (!game.user.isActiveGM || !c || !combat?.started) return false;
  if (c.getFlag(F, "frozen")) return false;
  const key = c.getFlag(F, "apTurn");
  if (!key || c.getFlag(F, "apRegained") === key || (turn && turn !== key)) return false;
  const slowed = slowedOf(c.actor);
  trace("regain", { who: c.name, slowed, ap: apPerTurn(c), slowedFx: [...(c.actor?.effects ?? [])].filter(e => effectRules(e).some(r => r.ruleType === "actionPoints" && r.how === "regainsLess")).map(e => `${e.name}:${e.disabled ? "off" : "on"}`).join(",") || "none" });   // v0.0.765: shows in the checklist's snapshot
  // v0.0.595: the line says the Slowed and the round of the turn that ended (the next turn's "4 regained at the end of round 1"); the turn's log is kept
  await setAP(c, apPerTurn(c), "end of turn", { rap: { b: getRAP(c), a: rapAtRegain(c) }, patch: { [`flags.${F}.apRegained`]: key, [`flags.${F}.rap`]: rapAtRegain(c), [`flags.${F}.apSlowed`]: slowed },
    extra: { rd: parseInt(String(key), 10) || prior?.round || combat.round, ...(slowed ? { sl: slowed } : {}), full: baseAP(c.actor) }, archive: key });
  try { const { dazeAtTurnStart } = await import("./conditions.mjs"); await dazeAtTurnStart(c); } catch (e) { console.warn("twod12 | Dazed", e); }   // the rest of a Dazed
  const a = c.actor;
  // v0.0.736 (Never the Same Way Twice): its turn ending is the end of its last Action: the Effects that lasted through it end (bonus.mjs endArmed)
  if (a?.isOwner) { try { const { endArmed } = await import("./bonus.mjs"); await endArmed(a); } catch (e) { console.warn("twod12 | end an armed Effect", e); } }
  if (game.user?.isActiveGM || a?.isOwner) { try { const { endAnswered } = await import("./bonus.mjs"); await endAnswered(); } catch (e) { console.warn("twod12 | end what answered an Action", e); } }   // v0.1.34: no Action lasts past its turn
  if (slowed && a?.isOwner) {
    // v0.1.3: only the ones that cost their AP now: a rule whose `when` doesn't hold took nothing, so its Effect stays; two of the same (`same`: one
    // counts, the other is covered by it) both end
    // v0.1.21 (the audit, F1-005; Chapter 8, Slowed): one given for a time, or while something is true (its parent, an Aura, a Zone), costs its AP each time
    const lasts = e => !!(e.getFlag?.(F, "duration")?.until || ["linkedTo", "auraFrom", "zoneFrom"].some(k => e.getFlag?.(F, k)));
    const cost = rulesOfType(a, "actionPoints", { withInactive: true }).filter(x => (!x.inactive || x.same) && x.rule.how === "regainsLess" && x.rule.endsAtTurnEnd && x.effect.getFlag?.(F, "rider") !== "down" && !lasts(x.effect));
    const cardSlowed = [...(a.effects ?? [])].filter(e => cost.some(x => x.effect.id === e.id)).map(e => e.id);
    if (cardSlowed.length) await deleteEffects(a, cardSlowed);
  }
  return true;
}

export { endedCombatant, missedRegainIds, endedFromOpen } from "./turnend.mjs";   // v0.0.984
/** v0.0.582: at a turn change, every creature whose turn ended without its regain regains now (with its "ends its turn" Triggers), with a console line. GM only. */
async function regainMissed(combat, ended, prior) {
  if (!game.user.isActiveGM || !combat?.started) return;
  const all = [...(combat.combatants ?? [])];
  const ids = missedRegainIds(all.map(c => ({ id: c.id, apTurn: c.getFlag(F, "apTurn"), apRegained: c.getFlag(F, "apRegained"), frozen: !!c.getFlag(F, "frozen") })), combat.combatant?.id, ended?.id);
  for (const id of ids) {
    const c = combat.combatants.get(id);
    try {
      if (!(await regainAtTurnEnd(combat, c))) continue;
      console.warn(`twod12 | ${c.name}: its turn ended without its regain; regained at the turn change (prior: ${JSON.stringify({ round: prior?.round, turn: prior?.turn, combatantId: prior?.combatantId ?? null, found: ended?.name ?? null })}, now: round ${combat.round}, turn ${combat.turn})`);
      if (c.actor) import("./moment.mjs").then(M => M.endTurnMoment(c.actor)).catch(e => console.warn("twod12 | ends its turn", e));
    } catch (e) { console.warn("twod12 | the missed regain", e); }
  }
}

/* ---- the end of a turn: the creature whose turn ended regains its AP (v0.0.535) ---- */
// v0.0.595 (playtest 19: "AP regained +4" wiped the turn's Actions from the End of Turn line): both turn-change hooks ran at once. The durations
// hook (effects.mjs) now waits for this (turnEndSettled) before it posts the End of Turn line, and the regain keeps the turn's log (endLog).
const TURN_ENDS = new Map();   // combat id -> the end of its last turn (a promise, settled once the regain is written)
/** The end of the combat's last turn, once its regain is written (resolved at once when none is under way). */
export const turnEndSettled = combat => TURN_ENDS.get(combat?.id ?? "") ?? Promise.resolve();
/** The turn that ended regains its AP (its end), and so does every creature whose turn ended without its regain. GM only. The promise is
 *  registered at once (before anything is awaited), so the durations hook, run by the same turn change, finds it. */
export function endOfTurn(combat, prior) {
  const done = regainEnded(combat, prior);
  TURN_ENDS.set(combat?.id ?? "", done.catch(() => {}));
  return done;
}
async function regainEnded(combat, prior) {
  // v0.0.582, v0.0.584: found by turnend.mjs; every other creature whose turn started and ended without its regain regains now (regainMissed)
  const ended = turnEnder(combat, prior), turn = ended?.getFlag?.(F, "apTurn") ?? null;
  let regained = false;
  // v0.1.21 (R1-006): after its Check, its damage and its EoT Effects
  try { regained = await atTurnEnd(prior, "ap", () => regainAtTurnEnd(combat, ended, prior, turn)); } catch (e) { console.warn("twod12 | AP at the end of the turn", e); }
  // v0.0.535 (book, Chapter 2, Ends Its Turn): after everything at the end of that turn, its "ends its turn" Triggers (Slip Away, Backhand); nothing waits on them
  if (regained && ended?.actor) import("./moment.mjs").then(M => M.endTurnMoment(ended.actor)).catch(e => console.warn("twod12 | ends its turn", e));
  await regainMissed(combat, ended?.getFlag?.(F, "apTurn") === turn ? ended : null, prior);   // a slow end: its next turn may be under way, and that one isn't over
}

/** Start the turn of the creature whose turn it is (once per turn). GM only. */
async function startTurn(combat) {
  if (!game.user.isActiveGM) return;
  const c = combat.combatant;
  if (!c) return;
  const key = `${combat.round}:${c.id}`;
  // v0.0.204: a creature that swapped had its turn start this round already; its new slot is a new start (it thaws), so frozen skips this check.
  if (c.getFlag(F, "apTurn") === key && !c.getFlag(F, "frozen")) return;
  const hadTurn = !!c.getFlag(F, "apTurn"), frozen = !!c.getFlag(F, "frozen");
  const fresh = { [`flags.${F}.apTurn`]: key, [`flags.${F}.acted`]: false, ...(frozen ? { [`flags.${F}.frozen`]: false } : {}), ...endUpdate("turn") };
  // v0.1.21 (the audit, R3-006): a squad swaps as one, and is frozen as one; only the member whose turn had begun has one to finish
  if (frozen && hadTurn && c.getFlag(F, "apRegained") !== c.getFlag(F, "apTurn")) {
    // It swapped initiative earlier: it carries on with the AP it had left.
    const curAp = getAP(c);
    await c.update({ ...fresh, [`flags.${F}.thawed`]: key, [`flags.${F}.startedAtZeroAp`]: curAp <= 0 });   // v0.0.205: a thawed turn can't swap again
    trace("turn", { op: "thaw", who: c.name, round: combat.round, ap: curAp });
    await ChatMessage.create({ content: thawLineHtml(c.name, curAp) });
  } else {
    // v0.0.535 (the action economy, Lucas 2026-11-27; book, Chapter 2): nothing is regained here: the AP were regained at the end of the last turn
    // (regainAtTurnEnd), and what the creature spent on Reactions since is already gone. Quickened gives its AP now; the AP only for [Divine]
    // Reactions (Tireless Vigil) not spent are lost.
    // v0.0.541 (Lucas, playtest 12: "At round 2, for some reason the ogre chieftain didnt have actions"): a safety net: if the end of this creature's
    // last turn never regained its AP (its apRegained doesn't name that turn), it regains them now, once, before its new turn starts
    if (hadTurn && c.getFlag(F, "apRegained") !== c.getFlag(F, "apTurn")) {
      try { if (await regainAtTurnEnd(combat, c)) console.warn(`twod12 | ${c.name}: the AP of the end of its last turn were regained late (at its turn's start)`); } catch (e) { console.warn("twod12 | the late regain", e); }
    }
    const q = quickenedOf(c.actor), have = c.getFlag(F, "ap") === undefined ? baseAP(c.actor) : getAP(c);   // v0.0.541: a creature with no AP yet has its encounter's 4
    const startAp = have + q;
    await setAP(c, startAp, "start of turn", { rap: { b: getRAP(c), a: 0 }, patch: { ...fresh, [`flags.${F}.rap`]: 0, [`flags.${F}.startedAtZeroAp`]: startAp <= 0 }, extra: { q, full: baseAP(c.actor) } });
    trace("turn", { op: "start", who: c.name, round: combat.round, ap: startAp, q });
    // v0.0.187: the Effects its Features give at the start of each turn (Killer's Focus, Radiant Zeal); not when it carries on after a swap.
    try { const { applyTurnStartEffects } = await import("./automation.mjs"); await applyTurnStartEffects(c.actor); } catch (e) { console.warn("twod12 | Effect each turn", e); }
    // v0.0.207: its "At the start of each of its turns" Chat message settings.
    try { const { postMessages } = await import("./automation.mjs"); await postMessages(c.actor, "turn"); } catch (e) { console.warn("twod12 | turn messages", e); }
    import("./moment.mjs").then(M => M.startTurnMoment(c.actor)).catch(e => console.warn("twod12 | starts its turn", e));   // v0.1.8 (book, Chapter 2, What a Reaction Responds To): nothing waits on it
    // v0.0.261 (Consecrated Ground): the heals of the Zones it stands in
    try { const { healAtTurnStart } = await import("./areafx.mjs"); if (turnsAuto()) await healAtTurnStart(c); else await (await import("./byhand.mjs")).holdHeals(c); } catch (e) { console.warn("twod12 | area heals", e); }   // v0.0.327 (PACK ZONE): Zones and Auras, each row's Who
  }
  await takeSnapshot(combat);
}

/* ---- Reset Turn: the state is saved when a turn begins ----
 * v0.0.361 (PACK PERF, D29; Lucas: yes): the snapshot stays in the memory of the GM's client that started the turn (it was a Combat flag sent
 * to every client at each turn start, with every token and Region). A reload, or another GM, has none for the current turn: Reset Turn says so. */
const SNAPS = new Map();   // combat id -> the snapshot of its current turn
/** The saved state of the combat's current turn on this client, or null. */
export const turnSnapshot = combat => SNAPS.get(combat?.id ?? "") ?? null;
const FLAG_DEFAULTS = { ap: 0, rap: 0, frozen: false, acted: false, apTurn: "", moveLeft: 0, freeMove: 0, evadeMove: 0, fell: false };   // fell: Reset Turn undoes a fall of this turn, so the creature can fall again
const clone = o => foundry.utils.deepClone(o);

export async function takeSnapshot(combat) {
  const actors = new Map();
  for (const x of combat.combatants) if (x.actor?.uuid) actors.set(x.actor.uuid, x.actor);
  const scene = canvas.scene;
  const snap = {
    round: combat.round, turn: combat.turn, at: turnAt(combat), combatantId: combat.combatant?.id ?? "", who: combat.combatant?.name ?? "",
    combatants: [...combat.combatants].map(snapCombatant),
    actors: [...actors.values()].map(snapActor),
    tokens: [...(scene?.tokens ?? [])].map(t => ({ _id: t.id, x: t.x, y: t.y, elevation: t.elevation ?? 0, light: t.light?.toObject?.() ?? null })),
    regions: [...(scene?.regions ?? [])].map(r => r.toObject())
  };
  SNAPS.clear();   // one combat runs at a time; an old one's state is never wanted again
  SNAPS.set(combat?.id ?? "", snap);
  // a Combat from before v0.0.361 still holds its old snapshot flag: removed once, the next time a turn starts
  if (combat?.flags?.[F]?.snapshot !== undefined && typeof combat.update === "function") { try { await combat.update(unset(`flags.${F}.snapshot`)); } catch (e) { /* stays */ } }
}

const snapCombatant = x => ({ id: x.id, initiative: x.initiative, flags: clone(x.flags?.[F] ?? {}) });
const snapActor = a => ({ uuid: a.uuid, broke: clone(a.getFlag?.(F, "breakingPoint") ?? null), damage: clone(a.system?.damage ?? {}), bodyWounds: a.system?.bodyWounds ?? 0, mindWounds: a.system?.mindWounds ?? 0, guard: a.system?.guard ?? 0, escalation: a.system?.escalation ?? 0, effects: [...(a.effects ?? [])].map(e => e.toObject()) });
/** A turn's end that was over after the next turn began: the state is saved anew, or, when the next creature has acted, for the one whose turn ended (its Check, its AP). */
function snapshotEnded(combat, c) {
  const snap = turnSnapshot(combat);
  if (snap && snap.combatantId === combat.combatant?.id && snap.round === combat.round && !combat.combatant.getFlag(F, "acted")) return takeSnapshot(combat);
  if (!snap || !c?.actor || snap.combatantId === c.id) return;
  snap.combatants = snap.combatants.map(x => (x.id === c.id ? snapCombatant(c) : x));
  snap.actors = snap.actors.map(x => (x.uuid === c.actor.uuid ? snapActor(c.actor) : x));
}

/** GM: put everything back as it was when the current turn began. */
export async function resetTurn(combat, { confirm = null } = {}) {   // confirm (v0.0.361): the question, for the tests
  const snap = turnSnapshot(combat);
  if (!snap) return warn("No saved state for this turn: it is kept on the GM's client that started the turn, until a reload.");
  if (snap.round !== combat.round || (placeOf(combat.combatant) === null ? snap.turn !== combat.turn : snap.combatantId !== combat.combatant.id)) return warn(`The saved state is from round ${snap.round}, turn ${snap.turn + 1}. Reset only works during that turn.`);
  // v0.0.361: the confirmation in the pick window's style (no Foundry default windows)
  const ask = confirm ?? (await import("./pickwindow.mjs")).pickConfirm;
  const ok = await ask({ title: "Reset Turn", confirm: "Reset",
    text: `Put everything back as it was when <b>${esc(snap.who)}</b>'s turn began (round ${snap.round})?`, note: "Damage, effects, token positions, areas, AP and movement." });
  if (!ok) return;
  try { const { voidTurn } = await import("./enclog.mjs"); voidTurn(combat, snap.round, snap.at ?? snap.turn, "Reset Turn"); } catch (e) { /* no log */ }   // v0.0.223: the Encounter Log
  const scene = canvas.scene;
  for (const a of snap.actors) {
    const actor = await fromUuid(a.uuid);
    if (!actor) continue;
    await actor.update({ "system.damage": a.damage, "system.bodyWounds": a.bodyWounds ?? 0, "system.mindWounds": a.mindWounds ?? 0, ...(a.guard !== undefined ? { "system.guard": a.guard, "system.escalation": a.escalation ?? 0 } : {}), ...(a.broke ? { [`flags.${F}.breakingPoint`]: a.broke } : actor.getFlag?.(F, "breakingPoint") ? unset(`flags.${F}.breakingPoint`) : {}) }, { twod12Reset: true, twod12ResetTurn: true });   // the Encounter Log ignores it
    const have = [...actor.effects].map(e => e.id);
    if (have.length) await deleteEffects(actor, have);
    if (a.effects.length) await actor.createEmbeddedDocuments("ActiveEffect", a.effects, { keepId: true, twod12Reset: true });
    await refreshLight(actor);   // v0.1.3: after the ones the deletes above asked for, over the Effects it has now
  }
  if (scene) {
    await scene.updateEmbeddedDocuments("Token", snap.tokens.filter(t => scene.tokens.get(t._id)).map(t => ({ ...t })), { twod12Move: "forced", animate: true });
    const keep = new Set(snap.regions.map(r => r._id));
    const extra = [...scene.regions].filter(r => !keep.has(r.id)).map(r => r.id);
    if (extra.length) await scene.deleteEmbeddedDocuments("Region", extra);
    const missing = snap.regions.filter(r => !scene.regions.get(r._id));
    if (missing.length) await scene.createEmbeddedDocuments("Region", missing, { keepId: true });
    const flagUpdates = snap.regions.filter(r => scene.regions.get(r._id)).map(r => ({ _id: r._id, flags: r.flags }));
    if (flagUpdates.length) await scene.updateEmbeddedDocuments("Region", flagUpdates);
  }
  await placesSettled();   // v0.1.21: a place the healing above changes is written before the saved ones
  const moved = combat.turn !== snap.turn;
  await combat.updateEmbeddedDocuments("Combatant", snap.combatants.map(x => ({ _id: x.id, initiative: x.initiative, flags: { [F]: { ...FLAG_DEFAULTS, ...x.flags } } })), { turnEvents: false, combatTurn: snap.turn });
  const idx = (combat.turns ?? []).findIndex(c => c.id === snap.combatantId), turn = idx >= 0 ? idx : snap.turn;   // its index now: a creature may have joined
  if (moved || combat.turn !== turn) await combat.update({ turn }, { turnEvents: false, diff: false });
  await ChatMessage.create({ content: sysLine("fa-rotate-left", `<b>Turn reset</b>: everything is back to the start of ${esc(snap.who)}'s turn.`) });
}

/** The Initiative button on a sheet: this creature rolls with an Attribute of its choice. */
export async function rollActorInitiative(actor) {
  const combat = game.combat;
  if (!combat) return warn("There is no active combat.");
  let c = combatantOf(actor, combat);
  if (!c) {
    const tok = actor.token ?? actor.getActiveTokens(true, true)[0];
    if (!tok) return warn(`${actor.name} has no token on this scene to add to the combat.`);
    [c] = await combat.createEmbeddedDocuments("Combatant", [{ tokenId: tok.id, sceneId: tok.parent?.id ?? canvas.scene.id, actorId: actor.id, hidden: tok.hidden }]);
  }
  await combat.rollInitiative([c.id]);
}

/* ---- Swapping initiative ---- */

/** Allies who have not had a turn this round: same side, later in the order. */
/** v0.0.205 (Lucas): is this the turn a creature carries on after swapping? (It can't swap again.) */
export const thawedNow = (combat, c) => !!c && c.getFlag?.(F, "thawed") === `${combat?.round}:${c.id}`;

export function swapCandidates(combat, a) {
  const idx = combat.turns.indexOf(a), had = b => b.getFlag?.(F, "frozen") || b.getFlag?.(F, "apTurn") === `${combat.round}:${b.id}`;
  return combat.turns.slice(idx + 1).filter(b => sideOf(b) === sideOf(a) && !b.isDefeated && !had(b) && !sameSlot(a, b) && !b.actor?.statuses?.has?.("unconscious"));   // book, Chapter 2, Swapping Initiative: an ally who isn't Unconscious
}
/**
 * The empty places of its group a creature can swap into (book, Chapter 2, Swapping Initiative): later in the round, nobody alive there, and somebody still
 * to act before it (with nobody between, the swap changes nothing). [{ place, after: who acts just before it }].
 */
export function swapEmpties(combat, a) {
  const layout = combat?.getFlag?.(F, "places"), pa = placeOf(a), alive = [...(combat?.turns ?? [])].filter(c => !isDead(c) && placeOf(c) !== null);
  if (!layout || pa === null) return [];
  return Array.from({ length: Math.max(0, Math.ceil(pa) - 1) }, (_, i) => Math.ceil(pa) - 1 - i).filter(p => sideOfPlace(layout, p) === sideOf(a) && !alive.some(c => placeOf(c) === p))
    .map(p => ({ place: p, after: alive.filter(c => placeOf(c) < pa && placeOf(c) > p).at(-1) })).filter(x => x.after);
}
const sameSlot = (a, b) => placeOf(a) !== null && placeOf(a) === placeOf(b);

/**
 * GM side: A (whose turn it is, no actions yet) pays 1 AP and trades places with ally B. B takes the turn now; A is frozen until its new turn.
 * v0.1.21 (the rulebook audit, F1-001, R3-006; Chapter 14, Squads): the two PLACES are traded (places.mjs), so a tie changes nothing, and everyone at a
 * place goes with it: a squad swaps as one creature, before any of them has acted, and one of them pays.
 */
export async function performSwap(combat, aId, bId, userId = null, place = null) {   // place: an empty one, with no bId
  const A = combat.combatants.get(aId), B = place === null ? combat.combatants.get(bId) : null;
  if (!A || (place === null && (!B || A.id === B.id))) return;
  if (userId && !A.testUserPermission(game.users.get(userId), "OWNER")) return;
  if (combat.combatant?.id !== A.id) return warn("It is not that creature's turn.");
  if (A.actor?.system?.atZero) return warn(`${A.name} is Down and can't swap initiative.`);
  if (thawedNow(combat, A)) return warn(`${A.name} already swapped this round and can't swap again.`);
  if (A.getFlag(F, "acted")) return warn(`${A.name} has already taken an action this turn.`);
  if (B ? !swapCandidates(combat, A).some(b => b.id === B.id) : !swapEmpties(combat, A).some(x => x.place === place)) return warn(`${B?.name ?? "That place"} cannot be swapped with.`);
  const first = placeOf(A) === null ? firstPlaces(combat) : null, at = new Map((first ?? []).map(r => [r._id, r[`flags.${F}.place`]])), plOf = c => at.get(c.id) ?? placeOf(c);   // first: a fight that began with no places
  const all = [...combat.combatants], pa = plOf(A), pb = B ? plOf(B) : place, unitA = all.filter(c => c === A || (plOf(c) === pa && !isDead(c))), unitB = B ? [B, ...all.filter(c => c !== B && plOf(c) === pb && !isDead(c))] : [];
  const begun = unitA.find(c => c !== A && c.getFlag(F, "apTurn") === `${combat.round}:${c.id}`);
  if (begun) return warn(`${begun.name} of the squad has had its turn: a squad swaps before any of them has acted.`);
  const payer = [A, ...unitA].find(c => getAP(c) >= 1);
  if (!payer) return warn(`${A.name} has no AP left to swap.`);
  const left = getAP(payer), ia = A.initiative ?? 0, ib = B?.initiative ?? ia, trade = p => (p === pa ? pb : p === pb ? pa : p);
  // v0.0.984: A is frozen in the same write that changes the order (it came after it), so nothing that write sets off takes A's turn for ended
  // v0.1.21: the Initiative shown goes with the place; the member picked goes first
  const rows = all.map(c => {
    const p = plOf(c), k = unitB.indexOf(c), of = p === pa ? ib : p === pb ? ia : null;
    return of === null ? (first && placeRow(c.id, p)) : { _id: c.id, initiative: of, [`flags.${F}.place`]: trade(p),
      ...(unitA.includes(c) ? { [`flags.${F}.frozen`]: true } : {}), ...(k >= 0 && unitB.length > 1 ? { [`flags.${F}.init.sqOrder`]: k } : {}) };
  }).filter(Boolean);
  // an empty place: the turn goes on to the next creature in the order, whose index is known before the write (the dead one there, if any, isn't passed through)
  const next = B ? null : [...combat.turns].find(c => plOf(c) < pa && !isDead(c)), turn0 = combat.turn;
  const goes = next ? [...combat.turns].filter(c => c !== next && trade(plOf(c)) > plOf(next) || (c !== next && plOf(c) === plOf(next) && combat.turns.indexOf(c) < combat.turns.indexOf(next))).length : -1;
  await combat.updateEmbeddedDocuments("Combatant", rows, next ? { combatTurn: goes } : {});
  if (next && goes !== turn0) await combat.update({ turn: goes }, { turnEvents: false, diff: false });
  if (first) await combat.setFlag(F, "places", first.layout);
  await setAP(payer, left - 1, `swap with ${B?.name ?? "an empty place"}`, { kind: "act", pay: true });
  // v0.1.11: its Encounter Log line, at the head of B's turn
  try { (await import("./enclog.mjs")).logSwap(A.token ?? A.actor, B ? B.token ?? B.actor : null, { ap: 1, ...(next ? { next: next.token ?? next.actor } : {}), slot: combat.turns.findIndex(c => c.id === A.id) + 1, t: turnAt(combat, B ?? next) }); } catch (e) { console.warn("twod12 | the Swap's log line", e); }
  const idx = combat.turns.findIndex(c => c.id === (B ?? next).id);
  // v0.0.701: let startTurn(combat) own B's turn start once (no duplicate Quickened AP or skipped turn-start effects/snapshot).
  if (idx >= 0 && idx !== combat.turn) await combat.update({ turn: idx });
  else await startTurn(combat);
  trace("swap", { a: A.name, b: B?.name ?? `empty place ${place}`, aAp: getAP(A), bAp: getAP(B ?? next), round: combat.round });
  // v0.0.203: the system card (sysmsg.mjs); the slot is where A acts now (B's old place), counted from 1.
  const slot = combat.turns.findIndex(c => c.id === A.id) + 1, names = l => l.map(c => c.name).join(" and ");
  await ChatMessage.create({ content: swapCardHtml(names(unitA), B ? names(unitB) : "an empty place", getAP(B ?? next), getAP(A), slot, next?.name ?? ""), flags: { [F]: { swap: { a: A.id, b: B?.id ?? null, ...(B ? {} : { place }), slot, round: combat.round } } } });
}

/* ---- v0.1.21: the places in the turn order (places.mjs) ---- */
const attrOf = c => Number(c.getFlag?.(F, "initAttr")) || 0;
const placeRow = (id, place, fell) => ({ _id: id, [`flags.${F}.place`]: place, ...(fell === undefined ? {} : { [`flags.${F}.fell`]: fell }) });
/** Everyone's place, from the Initiative rolled: the zipper's slots with the empty ones, then the ones that go last. Pure. */
export function firstPlaces(combat) {
  const turns = [...(combat.turns ?? [])], last = turns.filter(c => c.getFlag?.(F, "init")?.last), { slots, sides } = zipperSlots(turns.filter(c => !last.includes(c)));
  const { at, layout } = layOut(slots, sides, last), sqAt = new Map(slots.filter(s => s.length > 1).flatMap(s => s.map((c, k) => [c.id, k])));
  const rows = turns.map(c => ({ ...placeRow(c.id, at.get(c.id), false), ...(sqAt.has(c.id) ? { [`flags.${F}.init.sqOrder`]: sqAt.get(c.id) } : {}) }));   // a squad's order is kept too
  return Object.assign(rows, { layout });
}
/** Writes places (rows of placeRow), and the turn stays with the creature whose turn it is, wherever they put it. GM only. */
export async function writePlaces(combat, rows) {
  if (!rows.length) return;
  const cur = combat.started ? combat.combatant?.id : null, was = combat.turn, to = new Map(rows.map(r => [r._id, r[`flags.${F}.place`]]));
  const by = c => (to.has(c.id) ? to.get(c.id) : placeOf(c)) ?? -Infinity;
  const at = [...combat.turns].sort((a, b) => (by(a) === by(b) ? 0 : by(b) - by(a))).findIndex(c => c.id === cur);
  await combat.updateEmbeddedDocuments("Combatant", rows, cur ? { turnEvents: false, combatTurn: at } : {});
  if (rows.layout) await combat.setFlag(F, "places", rows.layout);
  if (!cur) return;
  const idx = combat.turns.findIndex(c => c.id === cur);
  if (idx >= 0 && (idx !== was || idx !== combat.turn)) await combat.update({ turn: idx }, { turnEvents: false, diff: false });   // nobody's turn ended or began
}
/** Is it Unconscious while Down (Chapter 2, Initiative)? A dead creature stays where it is: its place is empty. */
const fallen = c => !!c.actor?.statuses?.has?.("unconscious") && !!c.actor?.system?.atZero;
const isDead = c => !!(c.isDefeated || c.defeated || c.actor?.statuses?.has?.("dead"));
/**
 * Pure (the audit, R1-014): the places that change now. A creature that fell gets the place just before the turn in which it happened (its own turn: where it
 * is) and keeps it, back up or not (Lucas, 2026-12-27: "just keep initiative 'rearranged'"). A creature with an Initiative and no place (it joined the
 * fight, or rolled again) gets one by its roll.
 */
export function placeChanges(combat) {
  const all = [...(combat?.turns ?? [])], cur = combat?.combatant;
  // no place at all: every Initiative was reset, and once the last one is rolled again the places are given anew
  if (!all.some(c => placeOf(c) !== null)) return combat?.started && all.length && combat.getFlag?.(F, "places") && all.every(c => Number.isFinite(c.initiative)) ? firstPlaces(combat) : [];
  const now = new Map(all.map(c => [c, placeOf(c)])), rows = [], taken = () => [...now.values()].filter(p => p !== null);
  const set = (c, place, fell) => { now.set(c, place); rows.push(placeRow(c.id, place, fell)); };
  for (const c of all) {
    const p = now.get(c), fell = !!c.getFlag?.(F, "fell");
    if (p === null) {
      if (c.initiative === null || c.initiative === undefined) continue;
      const squad = squadKeyOf(c, all), side = all.filter(x => now.get(x) !== null && sideOf(x) === sideOf(c)), mate = side.find(x => squad && squadKeyOf(x, all) === squad && x.initiative === c.initiative);
      set(c, mate ? now.get(mate) : placeByRoll({ initiative: c.initiative, attr: attrOf(c) }, side.map(x => ({ place: now.get(x), initiative: x.initiative ?? -Infinity, attr: attrOf(x) })), taken()), false);
    } else if (isDead(c)) continue;
    else if (fallen(c) && !fell && cur && now.get(cur) !== null) set(c, c === cur ? p : justBefore(now.get(cur), taken()), true);
    else if (!fallen(c) && fell) set(c, p, false);
  }
  return rows;
}
let placing = Promise.resolve();   // one after the other: two creatures that fall to one Area each read the other's new place
export const placesSettled = () => placing;
export function syncPlaces(combat = game.combat) {
  if (!game.user?.isActiveGM || !combat?.started || !placeChanges(combat).length) return placing;
  return (placing = placing.then(() => writePlaces(combat, placeChanges(combat))).catch(e => console.warn("twod12 | the places in the turn order", e)));
}

/** v0.0.199: swap with a chosen ally (the strip's Swap, then a click on the ally): the GM does it, or is asked to. */
export async function swapWith(combat, a, bId, place = null) {
  if (a?.actor?.system?.atZero) return warn(`${a.name} is Down and can't swap initiative.`);
  if (game.user.isGM) return performSwap(combat, a.id, bId, null, place);
  game.socket.emit("system.twod12", { type: "swapInit", combatId: combat.id, aId: a.id, bId, place, userId: game.user.id });
}

/**
 * v0.0.600 (Ch. 14, the Encounter Score): the score of the fight in this combat (roundrules.mjs encounterScore), or null. An enemy is an NPC
 * combatant whose token isn't Friendly (a Minion of a squad is its own combatant, so each counts), at its stored CV (its rank's when there is
 * none); a PC is a character combatant owned by a player or on the Friendly side. Every enemy counts, defeated or not: the fight as it was built.
 */
export function encounterScoreOf(combat) {
  const FRIENDLY = globalThis.CONST?.TOKEN_DISPOSITIONS?.FRIENDLY ?? 1, cvs = [];
  let pcs = 0;
  for (const c of combat?.combatants ?? []) {
    const a = c.actor;
    if (!a) continue;
    const disp = c.token?.disposition ?? a.prototypeToken?.disposition ?? (a.type === "character" ? FRIENDLY : -1);
    if (a.type === "character") { if (a.hasPlayerOwner || disp === FRIENDLY) pcs++; continue; }
    if (a.type !== "npc" || disp === FRIENDLY) continue;
    const s = a.system ?? {}, rank = TWOD12.npcRoles[s.role] ? s.role : "standard";
    cvs.push(Number(s.cv) > 0 ? Number(s.cv) : TWOD12.npcRoles[rank].cv[0]);
  }
  return encounterScore(cvs, pcs);
}

export function registerCombatHooks() {
  import("./socket.mjs").then(({ registerSocketHandler }) => {
    registerSocketHandler("nextTurn", async data => {
      const cb = game.combats.get(data.combatId);
      const cur = cb?.combatant;
      if (cb?.started && cur?.testUserPermission(game.users.get(data.userId), "OWNER")) await cb.nextTurn();
    }, { gmOnly: true });
    registerSocketHandler("swapInit", async data => {
      const combat = game.combats.get(data.combatId);
      if (combat) await performSwap(combat, data.aId, data.bId, data.userId, data.place ?? null);
    }, { gmOnly: true });
  }).catch(() => {});
  Hooks.on("combatStart", async combat => { await startTurn(combat); });   // v0.0.541: the AP are given in startCombat, before this
  Hooks.on("combatTurnChange", async (combat, prior) => {
    // v0.0.595 (playtest 19): the durations hook waits for this turn's end (turnEndSettled) before it posts the End of Turn line
    // v0.1.21: a Check whose dice or player take their time doesn't hold the next turn: its AP come back when it is done, and Reset Turn's saved
    // state takes the ended creature as its turn's end left it. A creature alone in the order waits for its own end.
    const ended = turnEnder(combat, prior), end = endOfTurn(combat, prior).catch(() => {});
    let over = false;
    end.then(() => { over = true; });
    await atMost(end, ended && ended === combat.combatant ? 2000 : 250);
    if (!over) end.then(() => snapshotEnded(combat, ended));
    await syncPlaces(combat);   // v0.1.21: a creature that fell as the turn ended has its new place before the next one begins
    await startTurn(combat);
  });
  // v0.1.21 (the rulebook audit, R1-014): the places follow who falls, who gets up, who joins and who rolls again
  for (const h of ["createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) Hooks.on(h, e => { if (e?.statuses?.has?.("unconscious") || e?.statuses?.has?.("dead")) syncPlaces(); });
  Hooks.on("updateActor", (a, ch) => { if (ch?.system) syncPlaces(); });
  for (const h of ["createCombatant", "updateCombatant"]) Hooks.on(h, (c, ch) => { if (h === "createCombatant" || "initiative" in (ch ?? {})) syncPlaces(c.combat ?? c.parent); });
  Hooks.on("preUpdateCombatant", (c, ch) => {   // a new roll (or the GM's number) is a new place
    if (!(c.combat ?? c.parent)?.started || !("initiative" in (ch ?? {})) || ch.initiative === c.initiative || ch.flags?.[F]?.place !== undefined || placeOf(c) === null) return;
    foundry.utils.setProperty(ch, `flags.${F}.place`, null);
  });
  // a creature added once the encounter has started has its AP at once (Chapter 2: every creature starts an encounter with 4 AP)
  Hooks.on("createCombatant", async c => { if (game.user.isActiveGM && c.combat?.started && c.getFlag(F, "ap") === undefined) await setAP(c, baseAP(c.actor), "end of turn", { quiet: true }); });
}


/** End the turn of the creature whose turn it is: the GM does it, a player asks the GM (only for a creature they own). */
export async function endTurnFor(combat) {
  if (game.user.isGM) return combat.nextTurn();
  game.socket.emit("system.twod12", { type: "nextTurn", combatId: combat.id, userId: game.user.id });
}
