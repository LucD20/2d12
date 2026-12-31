// The Breaking Point (the trial of 2026-12-31; book, Chapter 4): the first time in an encounter a creature becomes Bloodied it falls Prone, the first
// time it becomes Strained it is Dazed 1. A line in the chat offers it as a chip (applied by hand while the rule is on trial: Lucas, 2026-12-31). And an NPC that would die with
// Resolve as its Dominant Damage breaks instead (twod12.mjs checkDead). The active GM's client says both.
import { firstTimeThisEncounter, tableMark } from "./down.mjs";
import { sysLine } from "./sysmsg.mjs";
import { esc, shortNames } from "./util.mjs";
const F = "twod12", FLAG = "breakingPoint";

/** Pure: which of the two happen for these state words: not when the damage took it Down, not its own damage, not a Minion, once each an encounter. */
export function breakingKinds(words, { down = false, own = false, minion = false, flag = null, cid = "none" } = {}) {
  if (down || own || minion || cid === "none") return [];
  return ["bloodied", "strained"].filter(k => (words ?? []).includes(k === "bloodied" ? "Bloodied" : "Strained") && firstTimeThisEncounter(flag, cid, k));
}
/** Pure: the line's words, before its chips. */
export const breakingText = (name, kinds) => `<b>${esc(name)}</b> is ${kinds.map(k => (k === "bloodied" ? "Bloodied" : "Strained")).join(" and ")} for the first time, a Breaking Point. Once the whole Action is resolved:`;

export async function breakingPoint(actor, words, { own = false } = {}) {
  const combat = globalThis.game?.combat;
  if (!combat?.started) return;
  const flag = actor.getFlag?.(F, FLAG), kinds = breakingKinds(words, { down: !!actor.system?.atZero, own, minion: !!actor.system?.isMinion, flag, cid: combat.id });
  if (!kinds.length) return;
  let next = flag; for (const k of kinds) next = tableMark(next, combat.id, k);
  await actor.setFlag(F, FLAG, next);
  await (await import("./byhand.mjs")).offerConditions(actor, kinds.map(k => (k === "bloodied" ? ["prone", 0] : ["dazed", 1])), breakingText(shortNames(actor.name, [actor.name]), kinds));
}

/** Pure: does an NPC that goes Down with more Lethal damage break instead of dying? s: its system data. */
export const npcBreaks = s => !!s?.atZero && !s.isMinion && s.lethal > s.nonlethal && s.dominant === "Mind";
/** It broke: said once, and its place in the encounter is marked defeated (the GM says how it ends). */
export async function npcBroke(actor) {
  if (actor.getFlag?.(F, "broke")) return;
  await actor.setFlag(F, "broke", true);
  for (const c of globalThis.game?.combat?.combatants ?? []) if (c.actor === actor && !c.defeated) await c.update({ defeated: true });
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-flag", `<b>${esc(actor.name)}</b> breaks: the GM says whether they surrender, flee or collapse. They are out of the encounter.`) });
}
/** Its Health is back (an undo, a correction): it never broke. */
export async function npcUnbroke(actor) {
  if (!actor.getFlag?.(F, "broke")) return;
  await actor.unsetFlag(F, "broke");
  for (const c of globalThis.game?.combat?.combatants ?? []) if (c.actor === actor && c.defeated) await c.update({ defeated: false });
}
