// The Scoundrel's Foundry pass (E2; book, Chapter 8, Riled and Winded): an Attribute changed by canonical `value` rules (`stat === "attribute"`).
// Read where the Attributes are worked out (data.mjs), so every Check, Save, Attribute DC, Attribute Action and the Dying and Shattered Tables see it.
import { rulesOfKind } from "./rulequery.mjs";

/** Pure: the Attributes after the changes. base { body, mind, appeal, instinct }; mods [{ attrs, delta }]. */
export function applyAttrDeltas(base, mods = []) {
  const out = { ...base };
  for (const m of mods) for (const k of m.attrs ?? []) if (k in out) out[k] = (Number(out[k]) || 0) + (Number(m.delta) || 0);
  return out;
}

/** The changes this actor's rules make: [{ attrs, delta, name }]. Its val is a whole number (Riled: -1, times its value). */
export function attrMods(actor) {
  const out = [];
  let list = [];
  try { list = rulesOfKind(actor, "value"); } catch (e) { return out; }
  for (const { rule: r, effect: e, value } of list) {
    if (r.stat !== "attribute" || !(r.attrs ?? []).length) continue;
    const n = Math.trunc(Number(r.val)) || 0;
    out.push({ attrs: [...r.attrs], delta: n * (r.byValue ? (Number(value) || 0) : 1), name: e?.name ?? "" });
  }
  return out;
}
