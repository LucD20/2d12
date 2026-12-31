// A toll (a `changesAction` rule, what "toll"; Crooked Step): the price the first movement with an Action owes: damage or AP, or it is cut short and its user
// gains an Effect. hooks.mjs tollFor says when one is owed; move.mjs asks it as a movement starts and pays it out piece by piece. (v0.1.36: out of move.mjs)
import { giveFx } from "./byhand.mjs";   // v0.1.52
import { tollFor } from "./hooks.mjs";
import { getAP, setAP } from "./combat.mjs";
import { endMoveState } from "./movestate.mjs";
import { diceOf, effectOriginActor } from "./rulequery.mjs";
import { esc, unset, isDown } from "./util.mjs";
const F = "twod12";

/** v0.0.876 (E9, Crooked Step; Lucas, 2026-12-19: "The first Move action on their turn, they must use 1 extra AP or they fall prone after the first
 *  square and their Action ends"): a `changesAction` toll this Move Action's movement owes (hooks.mjs tollFor) is asked on the bottom bar: pay its AP,
 *  or move its squares and then gain its Effect (the combatant's flag tollFall, read by payMovement). Without the AP, no question. Stamped once asked.
 *  v0.1.36: a damage price (`dice`) is always asked, rolled on the creature (ccdamage.mjs postRuleDamage), and ends the movement if they go Down.
 *  Returns { cap } (null: paid or no toll; a number: the squares it may move) or null when the bar is cancelled or the price put them Down. */
export async function tollAsk(c, actor, a) {
  const t = c ? tollFor(actor, a) : null;
  if (!t) return { cap: null };
  const r = t.rule, die = r.dice ? diceOf(r.dice, { actor, effect: t.effect }) : "", dmg = die ? `[${r.pool === "M" ? "R" : "V"}] ${die}${r.subtype ? ` ${r.subtype}` : ""}` : "";
  const need = r.ap ?? 1, sq = t.rule.orSquares ?? 1, fx = t.rule.orEffect?.name || "an Effect", ap = getAP(c);
  let pay = false;
  if (dmg || ap >= need) {
    const { pickBar } = await import("./pickbar.mjs");
    const k = await pickBar({ icon: "fa-person-falling", text: `<b>${esc(t.name)}</b>: ${esc(actor.name)} ${dmg ? `takes ${esc(dmg)}` : `pays ${need} more AP`}, or moves ${sq} square${sq === 1 ? "" : "s"}, then gains ${esc(fx)} and the Action ends.`,
      options: [{ id: "pay", label: dmg ? `Take ${dmg}` : `Pay ${need} AP` }, { id: "fall", label: `Move ${sq}, then ${fx}` }] });
    if (!k) return null;
    pay = k === "pay";
  }
  if (t.key) await (await import("./once.mjs")).writeOnce(actor, { [t.key]: { at: t.now } });
  if (pay && dmg) {
    const { postRuleDamage } = await import("./ccdamage.mjs"), e = t.effect;
    await postRuleDamage(actor, { dice: die, pool: r.pool, subtype: r.subtype, by: effectOriginActor(e), title: `${t.name}: moving`, originUuid: e.origin ?? "", traits: e.getFlag?.(F, "cause")?.traits ?? [] });
    if (!isDown(actor)) return { cap: null };
    ui.notifications.warn(`${actor.name} goes Down before they move.`);
    return null;
  }
  if (pay) { await setAP(c, Math.max(0, ap - need), `${t.name}: ${need} more AP`, { pay: true }); return { cap: null }; }
  await c.update({ [`flags.${F}.tollFall`]: { effect: t.rule.orEffect ?? null, name: t.name } });
  return { cap: sq };
}
/** v0.0.876 (E9): a refused toll's end: the movement ends (the Action with it) and the creature gains the toll's Effect. */
export async function tollFall(c) {
  const tf = c?.getFlag?.(F, "tollFall");
  if (!tf) return;
  await endMoveState(c, "ended", unset(`flags.${F}.thenMove`));   // "and the Action ends": a second movement it had, too
  if (tf.effect?.uuid && c.actor) { try { await giveFx([tf.effect.uuid], [c.actor.uuid], null, null, { lead: `<b>${esc(tf.name ?? "")}</b>:` }); } catch (e) { console.warn("twod12 | toll", e); } }
}
/** v0.0.876 (E9): a drag the toll refuses (pure): one that starts a Move Action (it spends AP) while a toll is due (asked through Advance, not a drag),
 *  or one that goes beyond the squares of a refused toll. */
export const tollRefusesDrag = ({ spent, useEvade, due, falling }) => (!!spent && !useEvade && (due || falling));
