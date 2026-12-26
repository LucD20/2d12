// What a creature's rules give it for as long as they hold (v0.1.8; Lucas, the Effects review, pack 2, answers 2 and 3): the Actions it knows (`grants`,
// actionAs "known") and the light its tokens shed (`senses`, light). An Effect, a Feature, a Talent, a worn or held item: whatever has the rule, with its
// `when` read again each time something it can ask about changes. Before, an Effect's known Actions were given once, as it came, whatever its `when`.
//   The Action is a copy on the creature: flags.twod12.inlineOf (its host's id: an Effect's, or "passive-<item id>"), inlineSpec, sourceName, sourceUuid.
//   Its id is always the same for the same host and Action, so what it has used (usage.mjs, by id) is still used when it comes back.
// One client writes: the GM's; with no GM connected, the one whose user made the change.
import { rulesOfType, flagOf, shortName, effectRules } from "./rulequery.mjs";
import { allEffects } from "./passives.mjs";
import { findAction, refreshLight, lightTokens } from "./effects.mjs";
import { logOnlyChange } from "./util.mjs";
const F = "twod12";
const gives = r => r.ruleType === "grants" && !!r.action && !r.moment && r.actionAs === "known";
const inlines = actor => [...(actor?.items ?? [])].filter(i => i.getFlag?.(F, "inlineOf"));

/** Pure: an item id (16 letters and digits) made from a text: the same text, the same id. */
export function idFrom(text) {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let k = 0; k < 16; k++) { let h = 2166136261 ^ (k * 16777619); for (const c of `${k}|${text}`) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; out += A[(h >>> 0) % 62]; }
  return out;
}
/** The Actions a creature's rules let it know now: [{ id, host, spec, name (the host's) }]. A copy gives none itself (two that name each other never end). */
export function knownActions(actor) {
  const mine = new Set(inlines(actor).map(i => `passive-${i.id}`)), out = new Map();
  for (const { rule: r, effect: e } of rulesOfType(actor, "grants")) {
    const spec = String(r.action?.uuid || r.action?.name || "").trim();
    if (!gives(r) || !spec || mine.has(e.id)) continue;
    const id = idFrom(`${e.passive ? e.id : flagOf(e, "effectUuid") || e.id}|${spec}`);
    if (!out.has(id)) out.set(id, { id, host: e.id, spec, name: e.passive ? e.name : shortName(e.name) });
  }
  return [...out.values()];
}
const runs = new Map(), warned = new Set();
/** The copies made the ones it knows now: the missing ones added, the others taken away. One at a time for a creature. */
export function refreshKnown(actor) {
  if (!actor?.items || actor.pack) return Promise.resolve();
  const key = actor.uuid ?? actor, run = (runs.get(key) ?? Promise.resolve()).then(() => refreshKnownNow(actor)).catch(e => console.warn("twod12 | known Actions", e));
  runs.set(key, run);
  run.then(() => { if (runs.get(key) === run) runs.delete(key); });
  return run;
}
async function refreshKnownNow(actor) {
  const want = knownActions(actor), have = inlines(actor), by = new Map(want.map(w => [w.id, w]));
  const gone = have.filter(i => !by.has(i.id)).map(i => i.id), moved = have.filter(i => by.has(i.id) && i.getFlag(F, "inlineOf") !== by.get(i.id).host);
  if (gone.length) await actor.deleteEmbeddedDocuments("Item", gone);
  if (moved.length) await actor.updateEmbeddedDocuments("Item", moved.map(i => ({ _id: i.id, [`flags.${F}.inlineOf`]: by.get(i.id).host })));
  const data = [];
  for (const w of want) {
    if (have.some(i => i.id === w.id)) continue;
    const act = await findAction(w.spec, actor);
    if (!act) { if (!warned.has(w.id)) { warned.add(w.id); globalThis.ui?.notifications?.warn?.(`${w.name}: no Action called ${w.spec}.`); } continue; }
    const d = act.toObject(); d._id = w.id;
    for (const [k, v] of Object.entries({ inlineOf: w.host, inlineSpec: w.spec, sourceName: w.name, sourceUuid: act.uuid })) foundry.utils.setProperty(d, `flags.${F}.${k}`, v);
    data.push(d);
  }
  if (data.length) await actor.createEmbeddedDocuments("Item", data, { keepId: true });
}

/** Does this creature have, or keep from before, something of the kind? (Most have none: nothing more is read.) */
const kinds = actor => {
  let known = inlines(actor).length > 0, light = lightTokens(actor).some(t => t.getFlag?.(F, "ownLight"));
  for (const e of allEffects(actor)) for (const r of effectRules(e)) { known ||= gives(r); light ||= r.ruleType === "senses" && !!r.light; }
  return { known, light };
};
const waiting = new Set(); let timer = null;
/** This creature's rules may give something else now. */
export function touchStanding(actor) {
  if (!["character", "npc"].includes(actor?.type) || actor.pack) return;
  waiting.add(actor); timer ??= setTimeout(readAgain, 10);
}
async function readAgain() {
  const list = [...waiting]; waiting.clear(); timer = null;
  for (const a of list) { try { const k = kinds(a); if (k.known) await refreshKnown(a); if (k.light) await refreshLight(a); } catch (e) { console.warn("twod12 | what its rules give", e); } }
}
/** Does this client write for a change made by this user? */
export const writesFor = userId => !!game.user?.isActiveGM || (!game.users?.activeGM && userId === game.user?.id);

export function registerStandingHooks() {
  const one = (actor, userId) => { if (writesFor(userId)) touchStanding(actor); };
  const all = userId => { if (!writesFor(userId)) return; for (const t of canvas?.tokens?.placeables ?? []) touchStanding(t.actor); for (const c of game.combat?.combatants ?? []) touchStanding(c.actor); };
  for (const h of ["createActiveEffect", "deleteActiveEffect"]) Hooks.on(h, (fx, o, userId) => one(fx.parent?.documentName === "Actor" ? fx.parent : null, userId));
  Hooks.on("updateActiveEffect", (fx, ch, o, userId) => one(fx.parent?.documentName === "Actor" ? fx.parent : null, userId));
  for (const h of ["createItem", "deleteItem"]) Hooks.on(h, (it, o, userId) => one(it.parent, userId));
  Hooks.on("updateItem", (it, ch, o, userId) => one(it.parent, userId));
  // another creature's side, state or place can be asked too ("while Engaged", "while their mark is Bloodied"): everyone on the scene is read again
  Hooks.on("updateActor", (a, ch, o, userId) => { if (!ch?.system && !ch?.flags) return; one(a, userId); all(userId); });
  for (const h of ["createToken", "deleteToken", "combatStart", "deleteCombat", "createCombatant", "deleteCombatant"]) Hooks.on(h, (d, o, userId) => all(userId));
  Hooks.on("updateToken", (d, ch, o, userId) => { if (["x", "y", "elevation", "width", "height", "hidden", "disposition"].some(k => k in (ch ?? {}))) all(userId); });
  Hooks.on("updateCombat", (c, ch, o, userId) => { if (!logOnlyChange(ch)) all(userId); });
  Hooks.on("canvasReady", () => { all(game.user?.id); for (const a of game.actors ?? []) if (a.type === "character" && game.user?.isActiveGM) touchStanding(a); });
}
