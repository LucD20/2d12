// v0.1.35 (the level 2 Escalation hooks: Unchecked Power, Gates Thrown Wide): which enemies an Action affected, counted as its results land. An Action's
// damage, movements and Conditions are applied one by one, by different clients, so the active GM's client keeps the count: from the use of the Action to
// its next use. Each time a creature is added, the user's "after they use an Action" rules that raise its Escalation are asked again (automation.mjs
// raiseAfterUse), now with action:damaged and action:affected.
import { seenBy } from "./states.mjs";
import { slugOf } from "./facts.mjs";

const SOCKET = "system.twod12", uses = new Map();
const keyOf = (by, action) => `${by}|${slugOf(action)}`;
/** Pure: an Action's count with one more thing that landed. use: { damaged, affected: Sets of uuids }; how: "damage" | "move" | "condition". True: it changed. */
export function countIn(use, target, how) {
  const sets = [use.affected, ...(how === "damage" ? [use.damaged] : [])], was = sets.reduce((n, s) => n + s.size, 0);
  for (const s of sets) s.add(target);
  return sets.reduce((n, s) => n + s.size, 0) > was;
}
const actorAt = async uuid => { const d = uuid ? await fromUuid(uuid).catch(() => null) : null; return d?.documentName === "Actor" ? d : d?.actor ?? null; };
const plain = use => ({ traits: [...(use.traits ?? [])], ap: use.ap ?? null, paid: use.paid ?? null, reaction: use.reaction ?? null, released: use.released ?? null, moved: use.moved ?? null, overcast: use.overcast ?? null });
/** To the active GM's client: here when it is this one. */
async function toGM(data) {
  if (globalThis.game?.user?.isActiveGM) return onAffected(data);
  globalThis.game?.socket?.emit(SOCKET, { type: "affected", ...data });
}
/** An Action was used (actions.mjs useAction): its rules are asked now, and a new count begins. */
export async function useStarted(actor, item, use) {
  if (!globalThis.game?.combat?.started) return;
  await toGM({ start: true, by: actor.uuid, action: item.name, itemId: item.id, use: plain(use) });
  await (await import("./automation.mjs")).raiseAfterUse(actor, item, use);
}
/** Something of an Action landed on a creature. by: its user's uuid (an Actor's or a token's); action: its name; how: countIn's. */
export async function noteAffected({ by = "", action = "", target = null, how = "damage" } = {}) {
  if (!globalThis.game?.combat?.started || !by || !action || !target?.uuid) return;
  try { const a = await actorAt(by); if (a && a.uuid !== target.uuid) await toGM({ by: a.uuid, action, target: target.uuid, how }); } catch (e) { console.warn("twod12 | whom an Action affected", e); }
}
/** The Action a card is of: { by, action } (its flags), or null. */
export function actionOfCard(msg) {
  const f = msg?.getFlag?.("twod12", "action");
  if (!f?.actorUuid) return null;
  const actor = globalThis.fromUuidSync?.(f.actorUuid), item = (actor?.actor ?? actor)?.items?.get?.(f.itemId);
  return item ? { by: f.actorUuid, action: item.name } : null;
}
/** The active GM's client: keeps the count, and asks the rules when an enemy is added. */
export async function onAffected({ start = false, by = "", action = "", itemId = "", use = null, target = "", how = "" } = {}) {
  const key = keyOf(by, action);
  if (start) { uses.set(key, { itemId, use, damaged: new Set(), affected: new Set() }); return null; }
  const u = uses.get(key), actor = await actorAt(by), on = await actorAt(target);
  if (!u || !actor || !on || seenBy(actor, on)?.side !== "enemy" || !countIn(u, target, how)) return null;
  const item = actor.items?.get?.(u.itemId);
  return item ? (await import("./automation.mjs")).raiseAfterUse(actor, item, { ...u.use, damagedEnemies: u.damaged.size, affectedEnemies: u.affected.size }) : null;
}
