// What the senses give a roll against a creature that isn't one of the Action's own targets in the roll window: a Tumble's Check, the ally a Break Free
// frees, a Rouse's roll (book, Chapter 2, Against a creature; Chapter 3, Senses: the two questions). actions.mjs writes the same for an Action's targets.
import { perceive, youGain } from "./senses.mjs";
import { coverBetween } from "./cover.mjs";
import { mapGate } from "./escalation.mjs";
import { tokenOf } from "./move.mjs";

/** Whether `them` is on `actor`'s side: never a gain from how they perceive you ("nor against a willing ally"). */
export const allyOf = (actor, them) => mapGate("side", actor, them) === "ally";
const WORD = { hidden: "Hidden", unsensed: "Unsensed" };
/** The extra modifiers of `actor`'s roll against `them` (an actor each): how you perceive them, then how they perceive you. */
export function senseModsVs(actor, them) {
  const me = tokenOf(actor), tk = tokenOf(them);
  if (!me || !tk || me === tk || !globalThis.canvas?.grid?.isSquare) return [];
  const look = (a, b) => { const p = perceive(a, b, { loe: !coverBetween(a, b)?.noLoE }); return { lv: p.level === "clear" ? "" : p.level, why: p.why }; };
  const it = look(me, tk), you = look(tk, me), id = them.uuid, name = tk.name ?? them.name, mod = (key, label, x) => ({ id: `syn:${key}|${id}`, name: label, boons: 0, banes: 0, match: true, ...x });
  const out = [], gain = youGain(it.lv, you.lv, allyOf(actor, them));
  if (it.lv === "obscured") out.push(mod("obscured", `Obscured (${name})`, { banes: 1, bb: "field", predicate: `You perceive ${name} as Obscured: ${it.why}` }));
  else if (it.lv) out.push(mod("hidden", `${WORD[it.lv]} (${name})`, { doomed: true, predicate: `You perceive ${name} as ${WORD[it.lv]}: ${it.why}` }));
  if (gain === "boon") out.push(mod("obscured-you", `Obscured by ${name}`, { boons: 1, bb: "field", predicate: `${name} perceives you as Obscured: ${you.why}` }));
  else if (gain) out.push(mod("hidden-you", `${WORD[you.lv]} to it (${name})`, { favored: true, predicate: `${name} perceives you as ${WORD[you.lv]}: ${you.why}` }));
  return out;
}
