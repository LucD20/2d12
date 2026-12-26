// The Scoundrel's Foundry pass (E2; book, Chapter 8, Riled and Winded): an Attribute changed by `stats` rules (`stat === "attributes"`).
// Read where the Attributes are worked out (data.mjs), so every Check, Save, Attribute DC, Attribute Action and the Dying and Shattered Tables see it.
import { rulesOfType } from "./rulequery.mjs";
import { resolve } from "./formula.mjs";

/** Pure: the Attributes after the changes. base { body, mind, appeal, instinct }; mods [{ attrs, delta }]. */
export function applyAttrDeltas(base, mods = []) {
  const out = { ...base };
  for (const m of mods) for (const k of m.attrs ?? []) if (k in out) out[k] = (Number(out[k]) || 0) + (Number(m.delta) || 0);
  return out;
}

/** The changes this actor's rules make: [{ attrs, delta, name }]. An amount is a whole number (Riled: -1, times its value) or a formula over @value
 *  (v0.1.FX); no other name reads here (an Attribute worked out from an Attribute could loop). */
export function attrMods(actor) {
  const out = [];
  let list = [];
  try { list = rulesOfType(actor, "stats"); } catch (e) { return out; }
  for (const { rule: r, effect: e, value } of list) {
    if (r.stat !== "attributes" || !(r.attributes ?? []).length) continue;
    const n = resolve(r.amount, { value }, { round: "trunc" }).value;
    out.push({ attrs: [...r.attributes], delta: n * (r.timesValue ? (Number(value) || 0) : 1), name: e?.name ?? "" });
  }
  return out;
}
