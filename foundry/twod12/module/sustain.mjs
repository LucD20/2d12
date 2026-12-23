// v0.0.939 (Lucas, 2026-12-23, "Build the extensions"; book, Chapter 10, Held Magic): [Sustained]. What a [Sustained] spell put on creatures and on
// the map lasts its rounds; on each of its caster's turns after the one it was cast in, 1 AP, once, makes it last 1 more round. Paid from the HUD's
// Situational tab during the turn, or asked once the AP of the turn's end are back (effects.mjs, the durations hook). Not an Action. Held: an applied
// Effect (or a Zone) whose Ends say so (ends.originSustains), one its cause names [Sustained], and the conditions such an Effect brought with it.
import { esc } from "./roll.mjs";
import { sysLine } from "./sysmsg.mjs";
import { effectEnds } from "./rulequery.mjs";
import { registerSocketHandler, emitSocket } from "./socket.mjs";
const F = "twod12";
const fl = d => d?.flags?.[F] ?? {};

/** Pure: the AP that hold this document (an applied Effect or a Region) a round more; 0: its caster can't hold it. */
export function sustainCost(doc, originUuid) {
  const f = fl(doc), z = f.zone ?? null;
  if (!originUuid) return 0;
  if (z) return z.originUuid !== originUuid || !f.duration || f.duration.expire === "eot" ? 0 : z.ends?.originSustains?.ap ?? ((z.cause?.traits ?? []).includes("sustained") ? 1 : 0);
  if (doc.disabled || f.duration?.until !== "rounds") return 0;
  if ((doc.origin ?? "") !== originUuid && f.cause?.originUuid !== originUuid) return 0;
  return effectEnds(doc)?.originSustains?.ap ?? ((f.cause?.traits ?? []).includes("sustained") ? 1 : 0);
}
/** Pure: the turn's key a payment is kept under. */
export const sustainKey = (round, combatantId) => `${round}:${combatantId}`;
/** Pure: held documents by the spell that made them: [{ name, ap, docs, cast (this turn is the one it was cast in), paid (held already this turn) }]. turn: { round, turn, key }. */
export function heldGroups(docs, originUuid, turn) {
  const out = new Map();
  for (const d of docs) {
    const ap = sustainCost(d, originUuid);
    if (!ap) continue;
    const f = fl(d), name = f.cause?.actionName || f.zone?.cause?.actionName || f.zone?.srcName || f.zone?.name || String(d.name ?? "").replace(/\s*\([^)]*\)\s*$/, "");
    const g = out.get(name) ?? { name, ap, docs: [], cast: false, paid: false };
    g.docs.push(d); g.ap = Math.max(g.ap, ap);
    if (f.appliedRound === turn.round && f.appliedTurn === turn.turn) g.cast = true;
    if (f.sustained === turn.key) g.paid = true;
    out.set(name, g);
  }
  // the conditions a held Effect brought with it (linkedTo) last as long as it does
  for (const g of out.values()) for (const d of [...g.docs]) for (const x of d.parent?.effects ?? []) if (fl(x).linkedTo === d.id && fl(x).duration?.until === "rounds" && !g.docs.includes(x)) g.docs.push(x);
  return [...out.values()];
}
/** Pure: the rounds a held document has left. */
export const roundsLeft = d => Number(fl(d).remaining ?? fl(d).duration?.rounds) || 1;
/** Every document in play that could be held: the combat's and the scene's creatures' Effects, and the scene's Regions. */
function docsInPlay(combat) {
  const actors = new Map();
  for (const c of combat?.combatants ?? []) if (c.actor) actors.set(c.actor.uuid, c.actor);
  for (const t of globalThis.canvas?.scene?.tokens ?? []) if (t.actor && !actors.has(t.actor.uuid)) actors.set(t.actor.uuid, t.actor);
  return [...[...actors.values()].flatMap(a => [...(a.effects ?? [])]), ...(globalThis.canvas?.scene?.regions ?? [])];
}
export const heldBy = (actor, combat, turn) => heldGroups(docsInPlay(combat), actor?.uuid ?? "", turn);

/** The HUD's rows: what `actor` holds, on its own turn: [{ name, ap, off (why it can't pay now) }]. */
export function sustainRows(actor, combat, combatant, ap) {
  if (!combat?.started || !combatant || combat.combatant?.id !== combatant.id) return [];
  return heldBy(actor, combat, { round: combat.round, turn: combat.turn, key: sustainKey(combat.round, combatant.id) })
    .map(g => ({ name: g.name, ap: g.ap, left: Math.max(...g.docs.map(roundsLeft)), off: g.cast ? "Cast this turn: pay from your next turn" : g.paid ? "Held already this turn" : ap < g.ap ? `Needs ${g.ap} AP` : "" }));
}
/** The HUD's buttons: hold the spell a round more (its AP), or end it (0 AP). */
export async function sustainClick(actor, name, what) {
  const combat = game.combat, C = await import("./combat.mjs"), cb = C.combatantOf(actor);
  if (!cb || combat?.combatant?.id !== cb.id) return;
  const key = sustainKey(combat.round, cb.id), g = heldBy(actor, combat, { round: combat.round, turn: combat.turn, key }).find(x => x.name === name);
  if (!g) return;
  const uuids = g.docs.map(d => d.uuid);
  if (what === "end") return send({ uuids, end: true, name: g.name, who: actor.name });
  if (g.cast || g.paid || C.getAP(cb) < g.ap) return;
  if (!(await send({ uuids, key }))) return;   // no GM to write it: nothing is paid
  await C.setAP(cb, C.getAP(cb) - g.ap, `${g.name}: held 1 more round`, { kind: "spend" });
}
async function send(data) {
  if (game.user.isGM) { await write(data); return true; }
  return !!emitSocket("sustainSpell", data, { requireGm: true });
}
/** The GM's write: 1 more round on each (a payment), or all of them gone. */
async function write({ uuids = [], key = "", end = false, name = "", who = "" }) {
  let n = 0;
  for (const u of uuids) {
    const d = await fromUuid(u);
    if (!d) continue;   // gone with its parent (a linked condition)
    try {
      if (end) await d.delete(); else await d.update({ [`flags.${F}.remaining`]: roundsLeft(d) + 1, [`flags.${F}.sustained`]: key });
      n++;
    } catch (e) { if (!/does not exist/i.test(String(e?.message ?? e))) console.warn("twod12 | Sustained", e); }
  }
  if (end && n) await ChatMessage.create({ content: sysLine("fa-hand", `<b>${esc(name)}</b> ends (<b>${esc(who)}</b> no longer holds it).`) });
}

/** The end of a turn (GM): the spells its creature holds that it hasn't paid for and that have no round to spare. */
export const dueAtTurnEnd = (combat, ended, prior) => (ended?.actor && !ended.getFlag?.(F, "frozen")
  ? heldBy(ended.actor, combat, { round: prior?.round, turn: prior?.turn, key: sustainKey(prior?.round, ended.id) }).filter(g => !g.cast && !g.paid && g.docs.some(d => roundsLeft(d) <= 1)) : []);
/**
 * The question once the AP are back (GM; asked of the creature's player): each spell in turn, while there are AP. steps: this turn's counts on those
 * documents (effects.mjs pendingSteps), held back until the answer: held, a count is passed over and the others gain a round; else they are done.
 */
export async function askSustain(ended, due, steps, prior, apply) {
  const C = await import("./combat.mjs"), { askOwner } = await import("./ccdamage.mjs");
  for (const g of due) {
    const mine = steps.filter(x => g.docs.includes(x.doc)), ap = C.getAP(ended);
    const yes = ap >= g.ap && (await askOwner(ended.actor, `<b>${esc(g.name)}</b> is [Sustained]: pay ${g.ap} AP to hold it 1 more round? You have ${ap} AP.`, [{ id: "end", label: "Let it end" }, { id: "hold", label: `Hold it · ${g.ap} AP` }])) === "hold" && C.getAP(ended) >= g.ap;
    if (!yes) {
      for (const x of mine) await apply(x);
      if (ap >= g.ap && mine.some(x => x.step === "end")) await ChatMessage.create({ content: sysLine("fa-hand", `<b>${esc(g.name)}</b> ends (<b>${esc(ended.name)}</b> no longer holds it).`) });
      continue;
    }
    await C.setAP(ended, C.getAP(ended) - g.ap, `${g.name}: held 1 more round`, { kind: "spend" });
    const key = sustainKey(prior.round, ended.id);
    for (const d of g.docs) {
      const counted = mine.some(x => x.doc === d);
      try { await d.update({ [`flags.${F}.remaining`]: roundsLeft(d) + (counted ? 0 : 1), [`flags.${F}.sustained`]: key, ...(counted ? { [`flags.${F}.lastTick`]: prior.round } : {}) }); }
      catch (e) { if (!/does not exist/i.test(String(e?.message ?? e))) console.warn("twod12 | Sustained", e); }
    }
  }
}
export function registerSustain() {
  registerSocketHandler("sustainSpell", write, { gmOnly: true });
  // the GM's write lands after the click: the HUD's row says so then (a payment, or a spell ended)
  const again = (d, ch) => { if (ch?.flags?.[F]?.sustained) import("./hud.mjs").then(m => m.renderHud()).catch(() => {}); };
  for (const h of ["updateActiveEffect", "updateRegion"]) Hooks.on(h, again);
}
