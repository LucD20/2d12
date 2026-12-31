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
/** Pure: the line's words, before its chips. late: the ones its own damage had put off. */
export const breakingText = (name, kinds, late = []) => { const w = l => l.map(k => (k === "bloodied" ? "Bloodied" : "Strained")).join(" and ");
  return `<b>${esc(name)}</b> ${[kinds.length ? `is ${w(kinds)} for the first time` : "", late.length ? `is hurt again after becoming ${w(late)} by their own damage` : ""].filter(Boolean).join(", and ")}: a Breaking Point. Once the whole Action is resolved:`; };

/** Pure: the ones its own damage put off ("?bloodied") that this hit sets off: still in that state, damage of that type, not its own, not Down. */
export function breakingLate({ now = {}, words = [], hit = {}, down = false, own = false, flag = null, cid = "none" } = {}) {
  if (down || own || !flag || flag.combat !== cid) return [];
  return [["bloodied", "Bloodied", "v"], ["strained", "Strained", "r"]].filter(([k, w, t]) => now[k] && !words.includes(w) && hit[t] > 0 && (flag.kinds ?? []).filter(x => x.slice(-k.length) === k).at(-1) === `?${k}`).map(([k]) => k);
}
/** Pure: the flag with these: each time it becomes one is written ("bloodied" when it was the Breaking Point, "?bloodied" when its own damage put it off,
 *  "-bloodied" when it didn't count), so an undo takes back the last and leaves an earlier one. late: the ones a hit set off, at: the damage before it. */
export function breakingWrote(flag, cid, words, counted, { own = false, late = [], before = 0 } = {}) {
  const kinds = flag && typeof flag === "object" && flag.combat === cid ? [...(flag.kinds ?? [])] : [];
  for (const [w, k] of [["Bloodied", "bloodied"], ["Strained", "strained"]]) if ((words ?? []).includes(w)) kinds.push(counted.includes(k) ? k : own && !kinds.includes(k) ? `?${k}` : `-${k}`);
  const at = flag && flag.combat === cid ? [...(flag.at ?? [])] : [];   // a list: a Foundry flag merges an object with the old one
  for (const k of late) { kinds.push(k); at.push([k, before]); }
  return { combat: cid, kinds, at };
}
/** Pure: the flag once an undo ended these states. total: the damage now (a hit that set off a late one is undone when it is back to what it was before). */
export function breakingUndone(flag, cid, ended, total = Infinity) {
  if (!flag || typeof flag !== "object" || flag.combat !== cid) return flag;
  const kinds = [...(flag.kinds ?? [])];
  for (const k of ended) { const i = Math.max(...["", "-", "?"].map(p => kinds.lastIndexOf(p + k))); if (i >= 0) kinds.splice(i, 1); }
  for (const [k, n] of flag.at ?? []) if (!ended.includes(k) && total <= n && kinds.lastIndexOf(k) > kinds.lastIndexOf(`?${k}`) && kinds.includes(`?${k}`)) kinds.splice(kinds.lastIndexOf(k), 1);
  return { ...flag, kinds };
}
/** The damage was undone or adjusted: the state it made ends, and its Breaking Point with it. Reset Turn puts the flag back by itself (combat.mjs). */
export async function undoBreaking(actor, was, now) {
  const cid = globalThis.game?.combat?.id, flag = actor.getFlag?.(F, FLAG), ended = ["bloodied", "strained"].filter(k => was[k] && !now[k]);
  if (!flag || flag.combat !== cid) return;
  const next = breakingUndone(flag, cid, ended, Number(actor.system?.totalDamage) || 0);
  if (next.kinds.length !== (flag.kinds ?? []).length) await actor.setFlag(F, FLAG, next);
}

export async function breakingPoint(actor, words, { own = false, hit = {}, before = 0 } = {}) {
  const combat = globalThis.game?.combat, sys = actor.system ?? {};
  if (!combat?.started || sys.isMinion) return;
  const flag = actor.getFlag?.(F, FLAG), down = !!sys.atZero, cid = combat.id, kinds = breakingKinds(words, { down, own, flag, cid });
  const late = breakingLate({ now: { bloodied: !!sys.bloodied, strained: !!sys.strained }, words, hit, down, own, flag, cid }), all = [...kinds, ...late];
  if (!all.length && !["Bloodied", "Strained"].some(w => words.includes(w))) return;
  await actor.setFlag(F, FLAG, breakingWrote(flag, cid, words, kinds, { own: own && !down, late, before }));
  if (!all.length) return;
  await (await import("./byhand.mjs")).offerConditions(actor, all.map(k => (k === "bloodied" ? ["prone", 0] : ["dazed", 1])), breakingText(shortNames(actor.name, [actor.name]), kinds, late));
}
