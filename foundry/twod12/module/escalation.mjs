// Escalation (v0.0.243, pack R; book, Chapter 2): a PC's adrenaline, a LEVEL that is never spent; since v0.0.407 (Stage 0 in Foundry) from 1 to 6.
//   1 + the party's Momentum (0 to 4) when an encounter starts; +1 at the start of every round after the first (not while Unconscious: the level is
//   kept); +1 once an encounter on a Critical on one of the creature's Actions, and once an encounter on the class's hook (an "Escalation hook" setting
//   on a Feature: Kindled Wrath, Thrill of the Kill); at most 6 (a Critical or a hook at 6 does nothing and isn't used up). Back to 1 when the encounter
//   ends. The Escalation Passives work while the level is at least theirs; an Action with an Escalation line can be used while the level is at least
//   that and spends nothing. NPCs have none, except an Elite (the NPC sheet's switch: it starts at 1, gains 1 a round like a PC, and 1 more when it
//   becomes Bloodied and when it becomes Strained, once each; no Critical hook; its ladder's three steps at 2, 4 and 6).
// Momentum (v0.0.407; book, Chapter 2, Momentum): the party's number from 0 to 4, a world setting: +1 for each encounter overcome (the GM says so when
//   the encounter ends), -1 when a PC goes Down, -1 at each Sleep (once a night, whoever sleeps), 0 on a retreat and after a Rest; the GM can set it.
import { escalationAuto } from "./autolevel.mjs";   // v0.1.54
import { TWOD12 } from "./config.mjs";
import { escalationStartAt, escalationRaisedTo, momentumAfter, momentumValue, MOMENTUM_MAX, surgeStart, surgeAfterRound, surgeOnRaise, surgeOutside, NPC_SURGE_START } from "./roundrules.mjs";
const hasSpell = i => { const t = i?.type === "action" ? i.system?.traits : null; return !!(t?.has?.("spell") || (Array.isArray(t) && t.includes("spell"))); };
/** v0.0.604: does this creature have Surge (the book, Chapter 10)? Every PC; v0.0.937: an NPC with a [Spell] Action. */
export const hasSurge = actor => actor?.type === "character" || (actor?.type === "npc" && [...(actor.items ?? [])].some(hasSpell));
/** v0.0.937: is this creature in an encounter (a combatant of one that has started)? */
export function inEncounter(actor) {
  const all = [...(globalThis.game?.combats ?? [])], list = all.length ? all : [globalThis.game?.combat].filter(Boolean);
  return !!actor && list.some(c => c.started && [...(c.combatants ?? [])].some(x => x.actor === actor || (!!x.actor?.uuid && x.actor.uuid === actor.uuid)));
}
import { onceNow, onceUsed, onceOf } from "./once.mjs";
import { unset, deleteEffects } from "./util.mjs";   // v0.0.277: removing a key without the legacy "-=" syntax
const F = "twod12";
export const ESC_MAX = TWOD12.escalation.max, ESC_MIN = TWOD12.escalation.min;

/** A creature's Escalation (null: it has none, as NPCs). */
export const escalationOf = actor => (actor?.type === "character" || (actor?.type === "npc" && actor.system?.useEscalation) ? Math.max(0, Math.min(ESC_MAX, Number(actor.system?.escalation) || 0)) : null);   // NPCs: only with Escalation switched on

/** Is this applied effect off because its owner's Escalation is under the effect's minimum (or it is disabled)? */
// v0.0.314 (pack AU): a rule with "While they see the origin" (its gate's `sees`: Frightened) is off while its creature doesn't see the effect's
// origin; the sight check is Foundry's (the map), set by conditions.mjs, so this file stays pure.
let seenGate = null;
export const setSeenGate = fn => { seenGate = typeof fn === "function" ? fn : null; };
// v0.0.788 (Lucas, "Approve all"; the book, Chapter 3, Solid Ground): whether a creature stands on solid ground is read on the map (its token's
// movement action, the areas it is in: areafx.mjs solidGroundOf), set by areafx.mjs registerAreaHooks, so this file stays pure. No gate (the tests): unknown.
let groundGate = null;
export const setGroundGate = fn => { groundGate = typeof fn === "function" ? fn : null; };
/** v0.0.788: true / false, or null when it can't be told (no map, no token). */
export function onSolidGround(actor) {
  if (!groundGate || !actor) return null;
  try { const v = groundGate(actor); return v === true || v === false ? v : null; } catch (err) { return null; }
}
// v0.0.793 (the armor pass, P3): facts read on the map, set by twod12.mjs (this file stays pure): "engaged" (actor -> bool), "flanks" (roller, bearer
// -> bool: the roller flanks the bearer), "side" (actor, bearer -> "ally" | "enemy" | null). No gate (the tests), or no token: null (unknown).
const mapGates = new Map();
export const setMapGate = (name, fn) => { if (typeof fn === "function") mapGates.set(name, fn); else mapGates.delete(name); };
export function mapGate(name, ...args) {
  const fn = mapGates.get(name);
  if (!fn) return null;
  try { const v = fn(...args); return v === undefined ? null : v; } catch (err) { return null; }
}
/** v0.0.323 (PACK EFFECT-SHEET): one rule's own "While they see the origin": false while the creature doesn't see the effect's origin. */
export function seesOrigin(actor, e) {
  if (!seenGate) return true;
  try { return seenGate(actor, e) !== false; } catch (err) { return true; }
}
/** v0.0.323: a rule "Next one only" that was used: spent (the effect keeps the ids). */
export const isSpent = (e, m) => !!(m?.spend && m.ruleId && (e?.getFlag?.(F, "spent") ?? e?.flags?.[F]?.spent ?? []).includes(m.ruleId));
export function effectOff(actor, e) {
  return !!e?.disabled;   // v0.0.750 (stage 5): a passive's Escalation is a term of its rules' `when` (passives.mjs), tested with the rule
}

/** Can this creature use an Action that needs this Escalation now? { ok, why }. Nothing is spent: the level is a requirement. */
export function canPayEscalation(actor, cost) {
  const n = Number(cost) || 0;
  if (n <= 0) return { ok: true, why: "" };
  const have = escalationOf(actor);
  if (have === null) return { ok: false, why: `${actor?.name ?? "This creature"} has no Escalation.` };
  if (have < n) return { ok: false, why: `${actor.name} is at Escalation ${have}; this needs Escalation ${n}.` };
  return { ok: true, why: "" };
}

/** The party's Momentum now, 0 to 4 (an old world's true / false switch reads 1 / 0). */
export const momentumNow = () => { try { return momentumValue(game.settings.get(F, "momentum")); } catch (e) { return 0; } };
/** Pure: the line a change of Momentum posts ("" when nothing changed). */
export const momentumLineText = (from, to, why = "") => (from === to ? "" : `<b>Momentum</b> ${from} → <b>${to}</b>${why ? `: ${why}` : ""}. The next encounter starts at Escalation <b>${escalationStartAt(to)}</b>.`);
/** Set the party's Momentum (the GM; kept within 0 to 4) and say so in the chat (a system line). Returns the new value. */
export async function setMomentum(n, why = "", { quiet = false, gained = Number(n) > momentumNow() } = {}) {
  const from = momentumNow(), to = momentumValue(n);
  if (!game.user?.isGM) return from;
  if (from !== to) { try { await game.settings.set(F, "momentum", to); } catch (e) { return from; } }
  if (!quiet && from !== to) {
    try { const { sysLine } = await import("./sysmsg.mjs"); await ChatMessage.create({ content: sysLine("fa-fire", momentumLineText(from, to, why), "escmsg momline") }); } catch (e) { /* no chat */ }
  }
  if (from !== to || gained) await surgeFollowsMomentum(to, { gained, why });
  return to;
}
/** v0.0.937 (book, Magic Outside an Encounter): every PC outside an encounter: its Surge follows the party's Momentum (roundrules.mjs surgeOutside). */
export async function surgeFollowsMomentum(momentum, { gained = false, why = "" } = {}) {
  for (const a of globalThis.game?.actors ?? []) {
    if (a?.type !== "character" || inEncounter(a)) continue;
    const from = Number(a.system?.surge) || 0, to = surgeOutside(from, momentum, { gained });
    if (from !== to) await a.update({ "system.surge": to, [`flags.${F}.surgeLog`]: pushSurgeLog(a.getFlag?.(F, "surgeLog"), { from, to, why: `Momentum ${momentum}${why ? ` (${why})` : ""}` }) });
  }
}
/** Something that changes Momentum happened (roundrules.mjs momentumAfter): { overcome, downs, sleeps, retreat, rest }. Only the active GM writes it. */
export async function momentumEvent(ev, why = "") {
  if (!game.user?.isActiveGM) return momentumNow();
  return setMomentum(momentumAfter(momentumNow(), ev), why, { gained: Number(ev?.overcome) > 0 });   // v0.0.937: at 4 it would gain, so the spent Surge comes back
}
/** A player's client asks the active GM's to apply a Momentum event (a Rest, a Sleep). */
export function momentumRequest(ev, why = "") { try { game.socket.emit("system.twod12", { type: "momentum", ev, why, userId: game.user.id }); } catch (e) { /* no socket */ } }
export function registerMomentumSetting() {
  // v0.0.407 (Stage 0 in Foundry): a number from 0 to 4 (it was an on / off switch: an old true reads 1)
  game.settings.register(F, "momentum", { name: "Party Momentum (0 to 4)", hint: "PCs start each encounter at Escalation 1 + Momentum. Victories, Downs, Sleeps, Retreats and Rests change it.",
    scope: "world", config: false, type: Number, range: { min: 0, max: MOMENTUM_MAX, step: 1 }, default: 0,   // v0.0.816 (Lucas: not a setting): the party strip and the combat tracker set it
    // v0.0.405 (Lucas: "Momentum isn't showing in the combat strip"): the strip and the HUD redraw when it changes
    onChange: () => { import("./carousel.mjs").then(m => m.renderCarousel?.()).catch(() => null); import("./hud.mjs").then(m => m.renderHud?.()).catch(() => null); } });
  // the last Sleep that took Momentum (world time, seconds): the party's other Sleeps that night take none
  game.settings.register(F, "momentumSleepAt", { scope: "world", config: false, type: Number, default: -1e12 });
}
/** Pure: does a Sleep at this time take Momentum, after one that took it at `last`? (one a night: 12 hours apart; seconds) */
export const sleepTakesMomentum = (now, last) => !Number.isFinite(Number(last)) || Number(now) - Number(last) >= 12 * 3600;
/** A PC completed a Sleep: -1 Momentum, once a night for the party. */
export async function momentumAfterSleep() {
  if (!game.user?.isActiveGM) return momentumNow();
  const t = Number(game.time?.worldTime) || 0;
  let last = -1e12; try { last = game.settings.get(F, "momentumSleepAt"); } catch (e) { /* not registered */ }
  if (!sleepTakesMomentum(t, last)) return momentumNow();
  try { await game.settings.set(F, "momentumSleepAt", t); } catch (e) { /* not registered */ }
  return momentumEvent({ sleeps: 1 }, "the party slept");
}

/** Pure: the level an encounter starts at: 1 + Momentum (v0.0.407: roundrules.mjs escalationStartAt). */
export const startLevel = escalationStartAt;
/** Pure: the level after a raise (a Critical, a hook, the GM's valve): one more, at most 6. */
export const raised = (now, by = 1) => escalationRaisedTo(now, by, ESC_MAX);

/** Pure (v0.0.606, playtest 23): prepend a Surge change entry ({ rd, why, d, val }), capped at 12 entries. */
export function pushSurgeLog(prev, { from = 0, to = 0, why = "", round = 0 } = {}) {
  const f = Math.max(0, Math.trunc(Number(from) || 0)), t = Math.max(0, Math.trunc(Number(to) || 0));
  const d = t - f;
  if (!d && prev?.length) return Array.isArray(prev) ? prev.slice(0, 12) : [];
  const entry = { rd: Number(round) > 0 ? `R${Math.trunc(Number(round))}` : "", why: String(why || "Changed"), d, val: t };
  return [entry, ...(Array.isArray(prev) ? prev : [])].slice(0, 12);
}
/** Set a PC's Surge directly (HUD editor or spend), recording the change in flags.twod12.surgeLog. */
export async function setSurgeValue(actor, next, why = "Manual edit", { round = globalThis.game?.combat?.round ?? 0 } = {}) {
  if (!actor || !hasSurge(actor)) return null;
  const from = Math.max(0, Math.trunc(Number(actor.system?.surge) || 0));
  const to = Math.max(0, Math.min(20, Math.trunc(Number(next) || 0)));
  if (to === from) return to;
  const log = pushSurgeLog(actor.getFlag?.(F, "surgeLog"), { from, to, why, round });
  await actor.update({ "system.surge": to, [`flags.${F}.surgeLog`]: log });
  return to;
}

/** The round changed: every creature with Escalation in the combat that isn't Unconscious gains 1, from round 2, up to 3 (once per round, by the GM). */
export async function gainForRound(combat) {
  if (!game.user.isActiveGM || !combat?.started || (combat.round ?? 0) < 2) return;
  if ((combat.getFlag?.(F, "escRound") ?? 0) >= combat.round) return;
  await combat.setFlag?.(F, "escRound", combat.round);
  if (!escalationAuto()) return (await import("./byhand.mjs")).holdRound(combat);   // v0.1.54: a line asks, and its click raises it (raiseForRound)
  await raiseForRound(combat);
}
/** Everyone with Escalation gains the round's 1. */
export async function raiseForRound(combat) {
  for (const c of combat.combatants ?? []) {
    const a = c.actor;
    if (!a || a.statuses?.has?.("unconscious") || c.defeated) continue;
    if (hasSurge(a)) {
      const from = Number(a.system?.surge) || 0, to = surgeAfterRound(from);
      await a.update({ "system.surge": to, [`flags.${F}.surgeLog`]: pushSurgeLog(a.getFlag?.(F, "surgeLog"), { from, to, why: `Round ${combat.round} start`, round: combat.round }) });   // v0.0.604: +1 Surge every round after the first, even at Escalation 6
    }
    const now = escalationOf(a);
    if (now !== null && now < ESC_MAX) {
      await a.update({ "system.escalation": now + 1 });
      // v0.0.314 (pack AU; book: "the players always see an Elite change"): an Elite's new level, and what it does, as a system line
      if (a.type === "npc") try {
        const { sysLine } = await import("./sysmsg.mjs");
        const { esc } = await import("./util.mjs");
        await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: a }), content: sysLine("fa-fire", `Round ${combat.round}: <b>${esc(c.name)}</b>'s Escalation rises to <b>${now + 1}</b>.`, "escmsg") });   // the cleanup audit: no default ladder's "Now: ..." 
      } catch (e) { console.warn("twod12 | Elite Escalation line", e); }
    }
  }
}

/**
 * A raise outside the rounds: "crit" (a Critical on one of the creature's Actions) or "hook" (its class's hook), each once an encounter; "gm" (the
 * GM's valve) as often as the GM wants. At 3 nothing happens and the once isn't used up. Says so in the chat (sysmsg.mjs). Returns the new level, or null.
 */
/** Pure (v0.1.8): was this raise ("crit", "hook", an Elite's phase) used in this encounter? */
export const escUsed = (actor, why, combat) => (combat?.id ? onceUsed(actor, `esc~${why}`, "encounter", { combat: { id: combat.id, round: combat.round, turn: combat.turn, started: true } }) : null);
/** Pure: the Elite phases an Elite gains from these state words (["Bloodied", "Strained", "Down"]): "bloodied" and/or "strained". */
export const elitePhases = words => ["Bloodied", "Strained"].filter(w => (words ?? []).includes(w)).map(w => w.toLowerCase());

export async function raiseEscalation(actor, why = "gm", { combat = globalThis.game?.combat ?? null, label = "" } = {}) {
  const now = escalationOf(actor);
  if (now === null) return null;
  if (why === "crit" && actor?.type === "npc") return null;   // v0.0.314 (book, Elite Escalation): an Elite has no Critical hook
  // v0.0.314 (pack AU): an Elite's phases, once each an encounter: it becomes Bloodied, it becomes Strained
  const once = why === "crit" || why === "hook" || why === "bloodied" || why === "strained";
  if (once && escUsed(actor, why, combat)) return null;   // already this encounter
  if (now >= ESC_MAX) return null;   // does nothing and isn't used up
  // v0.1.3 (R16): a player's roll against a creature whose own rule answers it: the GM writes it (damage.mjs), as markOnce
  if (actor.isOwner === false) { globalThis.game?.socket?.emit("system.twod12", { type: "raiseEscalation", actorUuid: actor.uuid, why, label }); return null; }
  const to = raised(now, 1);
  const upd = { "system.escalation": to };
  if (actor.type === "character") {   // an NPC caster's Surge has no Escalation behind it
    const sFrom = Number(actor.system?.surge) || 0, sTo = surgeOnRaise(sFrom, now, to);
    const sWhy = why === "crit" ? "Critical raise" : why === "hook" ? (label || "Class hook") : (label || "Escalation raise");
    upd["system.surge"] = sTo;   // v0.0.604: a raise gives 1 Surge
    upd[`flags.${F}.surgeLog`] = pushSurgeLog(actor.getFlag?.(F, "surgeLog"), { from: sFrom, to: sTo, why: sWhy, round: combat?.round ?? 0 });
  }
  if (once && combat?.id) upd[`flags.${F}.once`] = { ...onceOf(actor), [`esc~${why}`]: { at: onceNow("encounter", { id: combat.id, round: combat.round, turn: combat.turn, started: true }) } };
  await actor.update(upd);
  try { await Hooks.callAll?.("twod12.escalationChanged", actor); } catch (e) { console.warn("twod12 | the rung's effects", e); }   // v0.0.249: the rung's effects (twod12.mjs listens)
  try {
    const { sysLine } = await import("./sysmsg.mjs");
    const { esc } = await import("./util.mjs");
    const what = why === "crit" ? "A Critical" : why === "hook" ? (label || "The class hook") : (label || "The GM");
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-fire", `${esc(what)}: <b>${esc(actor.name)}</b>'s Escalation rises to <b>${to}</b>${once ? " (once an encounter)" : ""}.`, "escmsg") });
    try {
      const { emitTriggerCallout } = await import("./triggerfx.mjs");
      emitTriggerCallout({
        title: `Escalation ${to}`,
        compactTitle: false,
        kicker: `${actor.name} · Escalation`,
        sub: what,
        kind: "gold",
        img: actor.img || "",
        icon: "fa-solid fa-fire",
        pingUuids: [actor.uuid].filter(Boolean),
        tether: null,
        dur: 2200
      });
    } catch (e) { /* no fx */ }
  } catch (e) { console.warn("twod12 | Escalation line", e); }
  return to;
}

/** The encounter ended: Escalation back to 1, and every combat-timed effect (EoT, rounds, Fading, EoE), Guard, and Lingering ends (unless keepAfterCombat is set). */
export async function resetAfterCombat(combat) {
  if (!game.user.isActiveGM) return;
  const { endsWithEncounter } = await import("./rulequery.mjs");
  for (const c of combat?.combatants ?? []) {
    const a = c.actor;
    if (!a) continue;
    const g = {};
    if (a.system?.guard > 0) g["system.guard"] = 0;
    if (Object.keys(g).length) await a.update(g);
    const past = Object.entries(onceOf(a)).filter(([, x]) => x && !String(x.at ?? "").startsWith("rest:")).map(([k]) => k);   // v0.1.8: this encounter's uses; a daily one stays
    if (past.length) await a.update(Object.assign({}, ...past.map(k => unset(`flags.${F}.once.${k}`))));
    const ids = [...(a.effects ?? [])].filter(e => endsWithEncounter(e)).map(e => e.id);
    if (ids.length) await deleteEffects(a, ids);
    // v0.0.604: Surge is gone at the end; v0.0.937 (book, Magic Outside an Encounter): a PC's is the party's Momentum from then on
    const rest = a.type === "character" ? momentumNow() : 0;
    if (hasSurge(a) && ((Number(a.system?.surge) || 0) !== rest || a.getFlag?.(F, "surgeLog"))) await a.update({ "system.surge": rest, ...unset(`flags.${F}.surgeLog`) });
    if (escalationOf(a) === null) continue;
    if (escalationOf(a) !== ESC_MIN) await a.update({ "system.escalation": ESC_MIN });
  }
}

/** An encounter starts: every PC starts at 1 + Momentum (Momentum stays: v0.0.407), an Elite at 1; the once-an-encounter raises are free again. */
export async function startAtOne(combat, { momentum = momentumNow() } = {}) {
  if (!game.user.isActiveGM) return;
  const lv = startLevel(momentum);
  for (const c of combat?.combatants ?? []) {
    const a = c.actor;
    if (!a || (escalationOf(a) === null && !hasSurge(a))) continue;
    const to = a.type === "npc" ? ESC_MIN : lv;   // an Elite has no Momentum
    const upd = {};
    if (escalationOf(a) !== null && escalationOf(a) !== to) upd["system.escalation"] = to;
    if (hasSurge(a)) {
      const st = (await import("./hooks.mjs")).startSurgeOf(a, a.type === "npc" ? NPC_SURGE_START : surgeStart(to));   // v0.0.604: Surge = Escalation; v0.0.772 (P2, X2): the `stats` surgeStart rules (Draining), min 0
      upd["system.surge"] = st.surge;
      upd[`flags.${F}.surgeLog`] = pushSurgeLog([], { from: 0, to: st.surge, why: st.why, round: combat?.round ?? 1 });
    }
    if (Object.keys(upd).length) await a.update(upd);
    try { await Hooks.callAll?.("twod12.escalationChanged", a); } catch (e) { console.warn("twod12 | the rung's effects", e); }   // v0.0.249: Radiant Zeal at Escalation 1 from the start (twod12.mjs listens)
  }
  await combat?.setFlag?.(F, "momentumStart", momentumValue(momentum));   // v0.0.289 (PACK SHEET): the strip's Momentum badge; v0.0.407: the number it started with
  if (momentumValue(momentum) > 0) {
    try {
      const { sysLine } = await import("./sysmsg.mjs");
      await ChatMessage.create({ content: sysLine("fa-fire", `<b>Momentum ${momentumValue(momentum)}</b>: the party starts this encounter at Escalation <b>${lv}</b>.`, "escmsg") });
    } catch (e) { /* no chat */ }
  }
}

/**
 * v0.0.407 (book, Momentum): the encounter ended: the GM says how (overcome +1, a retreat loses all of it, or neither: a test, a pause), in the
 * system's pick window. Only for an encounter that started with a PC in it. Returns the choice ("overcome", "retreat", "none") or null.
 */
export async function askEncounterEnd(combat) {
  if (!game.user?.isActiveGM || !combat?.started) return null;
  if (![...(combat.combatants ?? [])].some(c => c.actor?.type === "character")) return null;
  let archived = null;
  try { const EL = await import("./enclog.mjs"); archived = await EL.archiveCombat(combat); } catch (e) { console.warn("twod12 | archive encounter", e); }
  const now = momentumNow();
  const { pickOne } = await import("./pickwindow.mjs");
  const nextUp = momentumAfter(now, { overcome: 1 });
  const pips = Array.from({ length: 4 }, (_, i) => `<i class="pw-mpip${i < now ? " on" : ""}"></i>`).join("");
  const k = await pickOne({
    title: "The encounter ends",
    leadHtml: `<div class="pw-mombar"><span>Party Momentum</span><span class="pw-mpips">${pips}</span><b>${now} / 4</b></div>`,
    text: "How did the encounter end for the party?",
    html: archived ? '<div class="pw-logbar"><button type="button" class="pw-logbtn" data-pwact="copylog"><i class="fa-solid fa-copy" aria-hidden="true"></i> Copy Encounter Log (archived)</button></div>' : "",
    action: async act => {
      if (act === "copylog" && archived) {
        try { await (await import("./enclog.mjs")).copyEncounterReport(archived, { fmt: "analysis" }); } catch (e) { console.warn("twod12 | copy archive", e); }
      }
    },
    options: [
      { k: "overcome", l: "Overcome", sub: "Won a fight, a negotiation, a sneak or a Challenge", tag: nextUp > now ? "+1" : "Max 4" },
      { k: "retreat", l: "Retreat", sub: "The party withdraws and loses all its Momentum", tag: "→ 0" },
      { k: "none", l: "Neither", sub: "No change (a test, or the encounter pauses)", tag: `Stay ${now}` }
    ]
  });
  const outLabel = k === "overcome" ? "Overcome" : k === "retreat" ? "Retreat" : k === "none" ? "Neither" : "";
  if (archived && outLabel) { try { await (await import("./enclog.mjs")).updateArchiveOutcome(archived.id, outLabel); } catch (e) { /* ok */ } }
  if (k === "overcome") { await momentumEvent({ overcome: 1 }, "the encounter was overcome"); try { await (await import("./mastery.mjs")).masteryAtEncounterEnd(combat); } catch (e) { console.warn("twod12 | Mastery", e); } }   // v0.0.412: Mastery after a won encounter
  else if (k === "retreat") await momentumEvent({ retreat: true }, "the party retreated");
  return k;
}

/** The GM's valve (a console tool, game.twod12.escalation(delta, actors)): every PC in the combat (or the given creatures) gains delta Escalation (or loses). */
export async function escalationAll(delta = 1, actors = null) {
  const list = actors ?? [...(game.combat?.combatants ?? [])].map(c => c.actor).filter(a => a?.type === "character");
  for (const a of list) {
    if (escalationOf(a) === null) continue;
    if (delta > 0) await raiseEscalation(a, "gm", { label: "The GM's valve" });
    else { const from = escalationOf(a), to = raised(from, delta); if (to !== from) await a.update({ "system.escalation": Math.max(ESC_MIN, to), ...(a.type === "character" && to > from ? { "system.surge": surgeOnRaise(a.system?.surge, from, to) } : {}) }); }   // v0.0.604: the valve's raise gives Surge
  }
}

export function registerEscalationHooks() {
  // v0.0.407: a player's Rest or Sleep (momentumRequest); only these two events are accepted from a player
  Hooks.once("ready", async () => {
    try {
      const { registerSocketHandler } = await import("./socket.mjs");
      registerSocketHandler("momentum", data => {
        if (data.ev?.rest) momentumEvent({ rest: true }, "the party rested");
        else if (data.ev?.sleeps) momentumAfterSleep();
      }, { gmOnly: true });
    } catch (e) { /* no socket */ }
  });
  Hooks.on("combatStart", combat => startAtOne(combat));
  // v0.0.937: a new character has the party's Momentum as its Surge (outside an encounter)
  Hooks.on("createActor", a => { if (game.user?.isActiveGM && a?.type === "character" && !a.parent && momentumNow() > 0) a.update({ "system.surge": momentumNow() }); });
  Hooks.on("updateCombat", (combat, changes) => { if ("round" in changes) gainForRound(combat); });
  Hooks.on("deleteCombat", combat => {
    resetAfterCombat(combat); askEncounterEnd(combat).catch(e => console.warn("twod12 | Momentum at the end", e));
    // v0.0.428 (the audit: with the world clock never moved, only the first night's Sleep took Momentum): an encounter ended, so the next Sleep is
    // another night's and takes its −1
    if (game.user?.isActiveGM) game.settings.set(F, "momentumSleepAt", -1e12).catch?.(() => {});
  });
  // v0.0.407 (book, Momentum): -1 each time a PC goes Down (data.mjs atZero is Down). The active GM's client remembers who was Down (whoever made
  // the update: a player's client sends it), so a change from up to Down counts once.
  const wasDown = new Map();
  Hooks.once("ready", () => { for (const a of game.actors ?? []) if (a.type === "character") wasDown.set(a.uuid, !!a.system?.atZero); });
  Hooks.on("updateActor", actor => {
    if (actor?.type !== "character") return;
    const before = wasDown.get(actor.uuid), now = !!actor.system?.atZero;
    wasDown.set(actor.uuid, now);
    if (game.user?.isActiveGM && before === false && now) momentumEvent({ downs: 1 }, `${actor.name} went Down`).catch(e => console.warn("twod12 | Momentum on a Down", e));
  });
}
