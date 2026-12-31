// v0.0.939 (Lucas, 2026-12-23, "Build the extensions"; book, Chapter 10, Held Magic): [Sustained]. What a [Sustained] spell put on creatures and on
// the map lasts its rounds; on each of its caster's turns after the one it was cast in, 1 AP, once, makes it last 1 more round. Paid from the HUD's
// Situational tab during the turn, or asked once the AP of the turn's end are back (effects.mjs, the durations hook). Not an Action. Held: an applied
// Effect (or a Zone) whose Ends say so (ends.originSustains), one its cause names [Sustained], and the conditions such an Effect brought with it.
import { esc } from "./roll.mjs";
import { sysLine } from "./sysmsg.mjs";
import { effectEnds } from "./rulequery.mjs";
import { registerSocketHandler, emitSocket } from "./socket.mjs";
import { turnAt, turnAtPrior } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
const F = "twod12";
const fl = d => d?.flags?.[F] ?? {};
const nameOfHeld = d => { const f = fl(d); return f.cause?.actionName || f.zone?.cause?.actionName || f.zone?.srcName || f.zone?.name || String(d.name ?? "").replace(/\s*\([^)]*\)\s*$/, ""); };
/** Pure (v0.0.974): the creature holding the [Woven] spell that gave these flags (an applied Effect's or a Region's), or "". */
export const wovenBy = flags => { const c = flags?.cause ?? flags?.zone?.cause; return (c?.traits ?? []).map(String).includes("woven") ? String(c.originUuid || flags?.zone?.originUuid || "") : ""; };
/** Pure (v0.0.974): the [Woven] spells a creature holds, from the documents they gave: [{ name, img, docs, on (the other creatures' names), left (rounds, or null) }]. */
export function wovenGroups(docs, originUuid) {
  const out = new Map();
  for (const d of docs) {
    if (!originUuid || d.disabled || wovenBy(fl(d)) !== originUuid) continue;
    const name = nameOfHeld(d), g = out.get(name) ?? { name, img: "", docs: [], on: [], left: null }, who = d.parent;
    g.docs.push(d); g.img ||= d.img ?? "";
    if (who?.documentName === "Actor" && who.uuid !== originUuid) { const n = who.token?.name ?? who.getActiveTokens?.()[0]?.name ?? who.name; if (!g.on.includes(n)) g.on.push(n); }
    if (fl(d).duration?.until === "rounds") g.left = Math.max(g.left ?? 0, roundsLeft(d));
    out.set(name, g);
  }
  return [...out.values()];
}
export const wovenOf = (actor, combat) => wovenGroups(docsInPlay(combat), actor?.uuid ?? "");
/** Whether a creature can end what it holds now: on its turn (book, Chapter 10, Held Magic), or outside a fight. */
export const canEndHeld = (combat, combatant) => !combat?.started || (!!combatant && combat.combatant?.id === combatant.id);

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
    const f = fl(d), name = nameOfHeld(d);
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
  return heldBy(actor, combat, { round: combat.round, turn: turnAt(combat), key: sustainKey(combat.round, combatant.id) })
    .map(g => ({ name: g.name, ap: g.ap, left: Math.max(...g.docs.map(roundsLeft)), off: g.cast ? "Cast this turn: pay from your next turn" : g.paid ? "Held already this turn" : ap < g.ap ? `Needs ${g.ap} AP` : "" }));
}
/** v0.0.974: the HUD's rows of the [Woven] spells `actor` holds, on every turn; the button only when it can end them. */
export const wovenRows = (actor, combat, combatant) => wovenOf(actor, combat).map(g => ({ lead: g.name, tag: "Woven",
  text: esc([g.on.length ? `Held on ${g.on.join(", ")}` : "", g.left ? `${g.left} round${g.left === 1 ? "" : "s"} left` : ""].filter(Boolean).join(" \u00b7 ")),
  btns: canEndHeld(combat, combatant) ? [{ label: "End it", q: true, hud: "woven", data: { name: g.name } }] : [] }));
/** v0.0.974: the HUD's "End it" of a [Woven] spell (0 AP). */
export async function wovenEnd(actor, name) {
  const combat = game.combat, C = await import("./combat.mjs");
  const g = canEndHeld(combat, C.combatantOf(actor)) ? wovenOf(actor, combat).find(x => x.name === name) : null;
  if (g) await send({ uuids: g.docs.map(d => d.uuid), end: true, name: g.name, who: actor.name });
}
/** The HUD's buttons: hold the spell a round more (its AP), or end it (0 AP). */
export async function sustainClick(actor, name, what) {
  const combat = game.combat, C = await import("./combat.mjs"), cb = C.combatantOf(actor);
  if (!cb || combat?.combatant?.id !== cb.id) return;
  const key = sustainKey(combat.round, cb.id), g = heldBy(actor, combat, { round: combat.round, turn: turnAt(combat), key }).find(x => x.name === name);
  if (!g) return;
  const uuids = g.docs.map(d => d.uuid);
  if (what === "end") return send({ uuids, end: true, name: g.name, who: actor.name });
  if (g.cast || g.paid || C.getAP(cb) < g.ap) return;
  if (!(await send({ uuids, key }))) return;   // no GM to write it: nothing is paid
  await C.setAP(cb, C.getAP(cb) - g.ap, `${g.name}: held 1 more round`, { kind: "spend", pay: true });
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
  ? heldBy(ended.actor, combat, { round: prior?.round, turn: turnAtPrior(combat, prior), key: sustainKey(prior?.round, ended.id) }).filter(g => !g.cast && !g.paid && g.docs.some(d => roundsLeft(d) <= 1)) : []);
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
    await C.setAP(ended, C.getAP(ended) - g.ap, `${g.name}: held 1 more round`, { kind: "spend", pay: true });
    const key = sustainKey(prior.round, ended.id);
    for (const d of g.docs) {
      const counted = mine.find(x => x.doc === d);
      try { await d.update({ [`flags.${F}.remaining`]: roundsLeft(d) + (counted ? 0 : 1), [`flags.${F}.sustained`]: key, ...(counted ? { [`flags.${F}.lastTick`]: counted.round ?? prior.round } : {}) }); }
      catch (e) { if (!/does not exist/i.test(String(e?.message ?? e))) console.warn("twod12 | Sustained", e); }
    }
  }
}
export function registerSustain() {
  registerSocketHandler("sustainSpell", write, { gmOnly: true });
  // the GM's write lands after the click: the HUD's row says so then (a payment, or a spell ended)
  const again = (d, ch) => { if (ch?.flags?.[F]?.sustained) import("./hud.mjs").then(m => m.renderHud()).catch(() => {}); };
  for (const h of ["updateActiveEffect", "updateRegion"]) Hooks.on(h, again);
  // v0.0.974: a [Woven] spell's row comes, counts down and goes with what it gave, whoever carries it
  const woven = d => { if (wovenBy(d?.flags?.[F])) import("./hud.mjs").then(m => m.renderHud()).catch(() => {}); };
  for (const h of ["createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) Hooks.on(h, woven);
}
