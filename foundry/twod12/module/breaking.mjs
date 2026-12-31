// The Breaking Point (the trial of 2026-12-31; book, Chapter 4): the first time in an encounter a creature becomes Bloodied it falls Prone, the first
// time it becomes Strained it is Dazed 1. A line in the chat offers it as a chip (applied by hand while the rule is on trial: Lucas,
// 2026-12-31). The active GM's client says it.
import { firstTimeThisEncounter } from "./down.mjs";
import { esc, shortNames } from "./util.mjs";
const F = "twod12", FLAG = "breakingPoint";

/** Pure: which of the two happen for these state words: not when the damage took it Down, not its own damage, not a Minion, once each an encounter. */
export function breakingKinds(words, { down = false, own = false, minion = false, flag = null, cid = "none" } = {}) {
  if (down || own || minion || cid === "none") return [];
  return ["bloodied", "strained"].filter(k => (words ?? []).includes(k === "bloodied" ? "Bloodied" : "Strained") && firstTimeThisEncounter(flag, cid, k));
}
/** Pure: the line's words, before its chips. */
export const breakingText = (name, kinds) => `<b>${esc(name)}</b> is ${kinds.map(k => (k === "bloodied" ? "Bloodied" : "Strained")).join(" and ")} for the first time, a Breaking Point. Once the whole Action is resolved:`;

/** Pure: the flag with these: each time it becomes one is written ("bloodied" when it was the Breaking Point, "-bloodied" when it didn't count), so an
 *  undo takes back the last and leaves an earlier one. */
export function breakingWrote(flag, cid, words, counted) {
  const kinds = flag && typeof flag === "object" && flag.combat === cid ? [...(flag.kinds ?? [])] : [];
  for (const [w, k] of [["Bloodied", "bloodied"], ["Strained", "strained"]]) if ((words ?? []).includes(w)) kinds.push(counted.includes(k) ? k : `-${k}`);
  return { combat: cid, kinds };
}
/** Pure: the flag once an undo ended these states. */
export function breakingUndone(flag, cid, ended) {
  if (!flag || typeof flag !== "object" || flag.combat !== cid) return flag;
  const kinds = [...(flag.kinds ?? [])];
  for (const k of ended) { const i = Math.max(kinds.lastIndexOf(k), kinds.lastIndexOf(`-${k}`)); if (i >= 0) kinds.splice(i, 1); }
  return { ...flag, kinds };
}
/** The damage was undone or adjusted: the state it made ends, and its Breaking Point with it. Reset Turn puts the flag back by itself (combat.mjs). */
export async function undoBreaking(actor, was, now) {
  const cid = globalThis.game?.combat?.id, flag = actor.getFlag?.(F, FLAG), ended = ["bloodied", "strained"].filter(k => was[k] && !now[k]);
  if (!ended.length || !flag || flag.combat !== cid) return;
  await actor.setFlag(F, FLAG, breakingUndone(flag, cid, ended));
}

export async function breakingPoint(actor, words, { own = false } = {}) {
  const combat = globalThis.game?.combat;
  if (!combat?.started || actor.system?.isMinion || !["Bloodied", "Strained"].some(w => words.includes(w))) return;
  const flag = actor.getFlag?.(F, FLAG), kinds = breakingKinds(words, { down: !!actor.system?.atZero, own, minion: !!actor.system?.isMinion, flag, cid: combat.id });
  await actor.setFlag(F, FLAG, breakingWrote(flag, combat.id, words, kinds));
  if (!kinds.length) return;
  await (await import("./byhand.mjs")).offerConditions(actor, kinds.map(k => (k === "bloodied" ? ["prone", 0] : ["dazed", 1])), breakingText(shortNames(actor.name, [actor.name]), kinds));
}
