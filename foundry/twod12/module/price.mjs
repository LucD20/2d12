// v0.1.15 (the Effects review, question 27; Lucas: approved): an Effect as a cost. A Version's `spends` ({ uuid, name, amount }: "3 Fury") is paid from
// the value its user has in that Effect, with its AP. The book: Chapter 2, "A Cost in an Effect". The one place that reads and pays it:
//   - which Effect: the item dropped on the sheet (its uuid), else its name (a card's, a class pack's copy), as `self:effect:` finds it;
//   - how much: the highest value among its instances (the same effect doesn't stack); one with no value counts as 1;
//   - paying: each instance goes down to what is left; at 0 it ends. Never by half: too little refuses the use.
import { flagOf, effectValue, shortName, effectRules } from "./rulequery.mjs";
import { slugOf } from "./facts.mjs";
import { TOP_CIRCLE } from "./magic.mjs";
import { costsR } from "./config.mjs";
import { effectiveSurge } from "./hooks.mjs";
import { hasSurge } from "./escalation.mjs";
import { surgeSpend } from "./roundrules.mjs";

const whole = n => Math.max(0, Math.trunc(Number(n)) || 0);
/** Pure: a Version's price in an Effect: { uuid, name, amount }, or null. */
export function spendOf(v) {
  const s = v?.spends, amount = whole(s?.amount), name = String(s?.name ?? "").trim(), uuid = String(s?.uuid ?? "").trim();
  return amount > 0 && (name || uuid) ? { uuid, name: name || "?", amount } : null;
}
/** Pure (v0.1.37, Veiled Cast): what a Version's X is, the part of its price its user chooses (`chooseX`): its "surge", or, with none, the Effect it
 *  "spends"; "" when nothing is chosen. The number written is the least X can be. */
export const xOf = v => (!v?.chooseX ? "" : whole(v.surge) ? "surge" : spendOf(v) ? "spends" : "");
/** Pure: "3 Fury", "X Fury" ("" without one). */
export const spendWords = v => { const s = spendOf(v); return s ? `${xOf(v) === "spends" ? "X" : s.amount} ${s.name}` : ""; };
/** Pure (v0.1.59): what a Version costs in time: "2 AP", "1R", or its Action's casting time ("10 minutes"; short, where there is little room: "10 min"). */
export const timeWord = (sys, ap, { short = false } = {}) => { const t = String(sys?.castingTime ?? "").trim(); return t ? (short ? t.replace(/ minutes?$/, " min").replace(/ hours?$/, " h") : t) : `${ap}${costsR(sys) ? "R" : " AP"}`; };
/** Pure: a Version's whole price after its AP: " · 1 Surge · 3 Fury" ("" without one). */
export const priceTail = (v, { surge = false } = {}) => [(surge || v?.paidX) && whole(v?.surge) ? `${xOf(v) === "surge" ? "X" : whole(v.surge)} Surge` : "", spendWords(v)].filter(Boolean).map(x => ` \u00b7 ${x}`).join("");
/** Pure: an Action's prices for a line under its name: "3 Fury", or "2 AP: 3 Fury" where its Versions differ. */
export function spendLine(sys) {
  const vs = sys?.versions ?? [], said = vs.map(spendWords);
  if (!said.some(Boolean)) return "";
  if (new Set(said).size === 1) return said[0];
  const unit = sys.reaction ? "R" : " AP";
  return [...new Set(vs.map((v, i) => (said[i] ? `${v.mode || `${whole(v.ap)}${unit}`}: ${said[i]}` : "")).filter(Boolean))].join(", ");
}
/** The instances of the priced Effect on a creature. */
export function spentFrom(actor, s) {
  if (!s) return [];
  const on = [...(actor?.effects ?? [])].filter(e => !e.disabled), slug = slugOf(s.name);
  const byId = s.uuid ? on.filter(e => flagOf(e, "effectUuid") === s.uuid) : [];
  const nameOf = e => slugOf(shortName(flagOf(e, "baseName") ?? String(e.name ?? "").replace(/\s+\d+\s*$/, "")));
  return byId.length ? byId : on.filter(e => slug && (flagOf(e, "slug") === slug || nameOf(e) === slug));
}
/** What a creature has of it now. */
export const heldOf = (actor, s) => Math.max(0, ...spentFrom(actor, s).map(effectValue));
/** Why this Version's price can't be paid now ("" when it can, or it has none). */
export function spendCant(actor, v) {
  const s = spendOf(v);
  if (!s) return "";
  const n = heldOf(actor, s);
  return n >= s.amount ? "" : `Not enough ${s.name}: needs ${s.amount}, has ${n}`;
}
/** The Surge a use of this Version needs when its user doesn't have it, as useAction counts it (an X at its least; extra: the Overcast's); 0 when it can be paid. */
export function surgeShort(actor, item, v, { extra = 0, basicKey } = {}) {
  const cost = effectiveSurge(actor, item, v, { basicKey, extra }).cost + extra;
  return cost > 0 && hasSurge(actor) && surgeSpend(actor.system?.surge, cost) === null ? cost : 0;
}
/** Does what is spent give something by itself (a rule of its own)? Then the roll window says it is paid before the roll. */
export const spendMatters = (actor, v) => spentFrom(actor, spendOf(v)).some(e => effectRules(e).length > 0);
/** Pure: the numbers X can be: from the least written to the most its user can pay; the least alone when they can't pay it (the use is refused after).
 *  surgeLeft: their Surge after the least is paid; null: theirs isn't counted (an NPC without spells): up to the highest Circle. */
export function xChoices(v, { surgeLeft = 0, held = 0 } = {}) {
  const what = xOf(v), least = what === "surge" ? whole(v.surge) : what ? spendOf(v).amount : 0;
  const most = what === "surge" ? (surgeLeft === null ? TOP_CIRCLE : least + surgeLeft) : held;
  return what ? Array.from({ length: Math.max(1, Math.min(20, most) - least + 1) }, (_, i) => least + i) : [];
}
/** Asks X and gives the Version with it paid ({ ..., paidX }): the same Version when it chooses none, null when its user cancels. ask false: the least. */
export async function chooseX(actor, item, v, { ask = true, surgeLeft = 0 } = {}) {
  const what = xOf(v);
  if (!what) return v;
  const s = spendOf(v), list = xChoices(v, { surgeLeft, held: what === "spends" ? heldOf(actor, s) : 0 }), unit = what === "surge" ? "Surge" : s.name;
  let x = list[0];
  if (ask && list.length > 1) {
    const { pickOne } = await import("./pickwindow.mjs");
    const k = await pickOne({ title: item?.name ?? "X", text: `Choose X: how much ${unit} does this use spend?`, options: list.map(n => ({ k: String(n), l: `${n} ${unit}` })) });
    if (!k) return null;
    x = Number(k);
  }
  return { ...v, chooseX: false, paidX: x, ...(what === "surge" ? { surge: x } : { spends: { ...v.spends, amount: x } }) };
}
/** The value a Version's X gives the Effects it applies (effects.mjs applyEffects' last argument); null without one. */
export const xValue = v => (v?.paidX ? { value: v.paidX } : null);
/** Pay it: true, or false when there isn't enough (nothing is changed). */
export async function paySpend(actor, v) {
  const s = spendOf(v);
  if (!s) return true;
  const list = spentFrom(actor, s), left = heldOf(actor, s) - s.amount;
  if (left < 0) return false;
  const { setValued, isValued } = await import("./effects.mjs"), { deleteEffects } = await import("./util.mjs");
  if (left <= 0) await deleteEffects(actor, list.map(e => e.id));
  else for (const e of list) if (isValued(e) && effectValue(e) > left) await setValued(e, left);
  return true;
}
