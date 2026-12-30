import { runDamageTriggers } from "./triggers.mjs";
import { logDamage } from "./damagelog.mjs";
import { targetLine } from "./actions.mjs";
import { esc } from "./roll.mjs";
import { applyEffects, originInfo, echoRounds, safeOnly, applyCondition, applyBoonEffect } from "./effects.mjs";
import { absorbGuard, absorbGuardIgnoring, guardBefore, guardAfter, guardIgnoreN, guardIgnoredLabel } from "./guard.mjs";
import { sysLine } from "./sysmsg.mjs";
const SOCKET = "system.twod12";

/**
 * The Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks): the Action whose consequences are running (its card's message id), so a Collision
 * its own Forced Movement causes removes no second tick from a Minion it already ticked. Set by the damage card while it applies a row and runs
 * its Tier's movement (ccdamage.mjs), and by a Move chip clicked from a card (move.mjs handleMove).
 */
export const tickScope = { action: "" };
/** Run fn with the tick scope set to this Action (its card's message id). */
export async function withTickScope(action, fn) {
  const prev = tickScope.action; tickScope.action = action || prev;
  try { return await fn(); } finally { tickScope.action = prev; }
}
/**
 * A Minion's damage as ticks (book, Bestiary, Ticks): a is what reached it (after its Resistance, reductions and Guard), changed in place into the
 * ticks it loses (one point each in the damage record: roundrules.mjs tickBuckets); a.ticks is how many. opts.tick: { tier, save, action } (no
 * tier: damage with no Tier); opts.tickCuts: what halved or split the damage (roundrules.mjs ticksRemoved). Returns the fields to write with the damage (its tickBy, and the Actions that ticked it).
 */
export async function minionTicksOf(actor, a, opts = {}) {
  const R = await import("./roundrules.mjs"), s = actor.system;
  const dealt = a.B.l + a.B.n + a.M.l + a.M.n, action = String(opts.tick?.action || tickScope.action || "");
  const ticked = (actor.getFlag?.("twod12", "tickedBy") ?? []), done = !!action && ticked.includes(action);
  const left = Math.max(0, Number(s.ticksLeft ?? (s.pool - s.totalDamage)) || 0);
  const n = Math.min(left, R.ticksRemoved({ dealt, tier: opts.tick?.tier ?? 0, save: !!opts.tick?.save, ticked: done, cuts: opts.tickCuts }));
  const tb = R.tickBuckets(a, n);
  a.B = tb.a.B; a.M = tb.a.M; a.ticks = n; a.ticksFrom = dealt;
  const upd = {};
  if (n > 0) {
    upd["system.tickBy"] = left - n === 1 ? tb.by : "";
    if (action) upd["flags.twod12.tickedBy"] = [...ticked.slice(-9), action];
  }
  return upd;
}

/** A Minion's state before and after this damage (a: the ticks it removes; upd: minionTicksOf's): { before, after } (roundrules.mjs minionState). */
async function minionStates(s, a, upd) {
  const { minionState } = await import("./roundrules.mjs"), d = s.damage ?? {}, max = s.ticksMax ?? s.pool;
  const lost = ["bodyLethal", "bodyNonlethal", "mindLethal", "mindNonlethal"].reduce((n, k) => n + (Number(d[k]) || 0), 0);
  return { before: minionState({ max, lost, by: s.tickBy }), after: minionState({ max, lost: lost + (a.ticks ?? 0), by: upd["system.tickBy"] ?? s.tickBy }) };
}

/**
 * Apply damage buckets { B: {l, n}, M: {l, n} } (lethal / nonlethal) to an actor (via the GM when needed).
 * v0.0.181: the actor's Guard takes the damage first (guard.mjs); the buckets are changed in place to what reached the Health,
 * so the callers count, log and trigger only that. Returns what the Guard took.
 */
export async function applyToActor(actor, a, opts = {}) {
  const { announce = true, from = null } = opts;
  if (!actor) return 0;
  // pack TALENTS-PT (Rime Strike's Ice Pillar): a placed object with a break threshold (its actor's flag object.breakAt) takes no damage: one
  // Action's damage of at least the threshold breaks it, less does nothing and doesn't add up (objects.mjs)
  if (Number(actor.getFlag?.("twod12", "object")?.breakAt) > 0) { try { await (await import("./objects.mjs")).objectHit(actor, a.B.l + a.B.n + a.M.l + a.M.n); } catch (e) { console.warn("twod12 | a placed object", e); } for (const p of ["B", "M"]) for (const k of ["l", "n"]) a[p][k] = 0; return 0; }
  let M = null;
  try { M = await import("./moment.mjs"); } catch (e) { M = null; }
  const subtypes = M?.subtypesOf(a) ?? null;   // v0.1.3 (C8): read here: a split between two creatures (share.mjs) forgets them
  // v0.0.272 (pack RX): before anything lands, the Interrupts of "a Strike would damage an ally" (from: a Strike's damage card) and "an ally takes
  // damage" (some of it would reach the Health) hold it until every row of the Reactions message is answered; what they did (a Guard, a reduction)
  // is read below, and a Tier 3's half halves it here.
  // v0.0.275 (pack RX-2): the Reactions message's ids, so the result (the final damage, what the protection took off) is written into it
  const rxIds = [], cuts = [];   // v0.0.930: what each Reaction took off, for the report ({ uuid, name, v, how })
  let rxGained = 0, rxReduce = 0;
  // v0.1.32: what each used Reaction's heldLess took off, for the Reactions report (cuts) and the damage's ledger
  const lowered = list => { for (const x of list ?? []) { cuts.push({ uuid: x.uuid, name: x.name, v: x.v, how: "less" }); if (x.v > 0 && opts.report) (opts.report.mods ??= []).push({ kind: "reduce", label: x.name, v: x.v, ...(x.uuid ? { byUuid: x.uuid } : {}) }); } };
  const tickCuts = [...(opts.tickCuts ?? (Number(opts.factor) < 1 ? ["half"] : []))];   // the audit, R3-003: a Minion loses fewer ticks to damage halved or split
  if (M && a.B.l + a.B.n + a.M.l + a.M.n > 0) {
    try {
      const r = await M.damageMoment(actor, a, from, reachesHealth(actor, a), { shared: !!opts.shared, gate: opts.gate ?? null });
      rxIds[0] = r.id || ""; rxGained = r.gained || 0; rxReduce = r.gainedReduce || 0;
      // v0.0.275 (the book, Chapter 2: an invalid target): the attacker dropped before its Strike landed: the held damage never lands
      if (r.never) { for (const p of ["B", "M"]) for (const k of ["l", "n"]) a[p][k] = 0; await M.noteLanded(rxIds, { never: true, final: 0, actorUuid: actor.uuid }); return 0; }
      // pack TALENTS-PT (Bear the Blow): the split is made before the reduction and the Guard (share.mjs): a keeps the subject's part
      if (r.split) { try { const sum = () => a.B.l + a.B.n + a.M.l + a.M.n, was = sum(); if (await (await import("./share.mjs")).applySplit(actor, a, r.split, { ...opts, tickCuts })) tickCuts.push("rest"); cuts.push({ uuid: r.split.actorUuid, name: r.split.by, v: was - sum(), how: "share" }); } catch (e) { console.warn("twod12 | the split", e); } }
      // v0.0.771 (stage 7b, Drop & Absorb): heldDamage halveVigor halves the Vigor part only
      // v0.0.885 (Lucas, Ash Cult playtest: Shield of Faith's half was in no class card's column, Durnik "Prevented" nothing): a half is a
      // reduction another creature's card made (opts.report, read by the Encounter Log as the others)
      const halfMod = (off, by, uuid) => { if (off > 0 && opts.report) (opts.report.mods ??= []).push({ kind: "reduce", half: true, label: by || "Half", v: off, ...(uuid ? { byUuid: uuid } : {}) }); };
      // v0.0.948 (Lucas): no chat line of its own ("takes half of the damage: 3 turned away"): the Reactions message says it (cuts, noteLanded)
      if (r.vigorHalf && a.M.l + a.M.n === 0) tickCuts.push("half");   // all of it was Vigor
      if (r.half) tickCuts.push("half");
      if (r.vigorHalf) { const off = M.halveHeld(a, ["B"]); cuts.push({ uuid: r.vigorUuid, name: r.vigorBy, v: off, how: "halfVigor" }); halfMod(off, r.vigorBy, r.vigorUuid); }
      if (r.half) { const off = M.halveHeld(a); cuts.push({ uuid: r.halfUuid, name: r.halfBy, v: off, how: "half" }); halfMod(off, r.halfBy, r.halfUuid); }
      lowered(M.lowerHeld(a, r.less, opts.guardFirst === "M" ? "M" : "B"));   // v0.1.32 (Stone Aegis): after the half, before the Guard
    } catch (e) { console.warn("twod12 | moment", e); }
  }
  // v0.1.34 (Interpose: "its damage to you is reduced by 3"): what the Action's card says of its damage to this creature
  if (M && !opts.shared && a.B.l + a.B.n + a.M.l + a.M.n > 0) { try { lowered(M.lowerHeld(a, M.lessOnCard(from, actor), opts.guardFirst === "M" ? "M" : "B")); } catch (e) { console.warn("twod12 | a target's place taken", e); } }
  const d = actor.system.damage, upd = {}, early = {};
  // v0.0.616 (Lucas, 2026-12-03: "DId we remove the rules of keeping AP?"): the Guard of the kept AP (v0.0.243, system.apGuard) is gone with its
  // rule (v0.0.535; book, Chapter 2, Unspent AP: "Nothing else comes of them"): one Guard, system.guard
  // v0.0.254 (Shield of Faith): a reduction waiting on the creature takes from this damage first, then it is spent whatever is left of it
  const red = Math.max(0, Math.floor(Number(actor.system.reduceNext) || 0));
  // v0.0.463 (Lucas, checklist v0.0.462, two-judges: the breakdown didn't show what took the damage): opts.report gets each reduction and the Guard
  const rep = opts.report ? (opts.report.mods ??= []) : null;
  if (red) { const byUuid = actor.getFlag?.("twod12", "reduceByUuid") ?? ""; const r = absorbGuard(red, a, 0); if (byUuid && rxReduce > 0 && r.taken) { const v = Math.min(r.taken, rxReduce); cuts.push({ uuid: byUuid, name: String(actor.system.reduceFrom || ""), v }); rxGained -= rxReduce; } if (rep && r.taken) rep.push({ kind: "reduce", label: String(actor.system.reduceFrom || "Reduction"), v: red, ...(byUuid ? { byUuid } : {}) }); a.B = r.a.B; a.M = r.a.M; a.reduced = r.taken; a.reduceLeft = 0; early["system.reduceNext"] = 0; early["system.reduceFrom"] = ""; early["flags.twod12.reduceByUuid"] = ""; if (r.taken && announce) ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-shield-halved", `<b>${esc(actor.name)}</b>'s damage is reduced by <b>${r.taken}</b>${red > r.taken ? ` (of ${red}; the rest is spent)` : ""}.`, "guardmsg") }); }
  // v0.0.527 (Lucas, 2026-11-26: "I will remove the flat judged reduction"): Judge no longer reduces damage (v0.0.409 to v0.0.526 took the judge's
  // Power Modifier off the Judged creature's first damage each round to an ally within 5 squares, here)
  // v0.0.721 (Knives pass, Gap Thrust): ignoresGuard skips Guard absorption; v0.0.852 (M4): "all" (or true) skips it, a number N counts the Guard
  // as N lower (it takes, and loses, only what it would at that value; guard.mjs absorbGuardIgnoring)
  // v0.1.33 (book, Chapter 4, Guard, "The order": reductions before the Guard): the Guard is counted here and taken once the "would go Down" Reactions
  // are answered: one of them that lowers the damage (Death's Reprieve) leaves the Guard what it no longer has to take
  const first = opts.guardFirst === "M" ? "M" : "B", full = { B: { ...a.B }, M: { ...a.M } };   // v0.0.283: the creature's choice of pool; full: the damage before its Guard
  let g = absorbGuardIgnoring(actor.system.guard, a, opts.ignoresGuard ?? 0, first);
  const guard0 = Number(actor.system.guard) || 0;
  if (g.taken) { a.B = g.a.B; a.M = g.a.M; }
  // v0.0.272: the reduction this damage used is written before that question
  if (Object.keys(early).length) await writeDamage(actor, early);
  // v0.0.771 (the Effect redesign, stage 7b): what the damage would make of the creature once the Guard is counted (Bloodied, Strained, Down):
  // the Interrupts whose terms ask it are offered now (v0.0.775: not the creature's own fall, a Last Gasp Trigger once it lands); nothing is saved by them (the old "would go Down" stop left with its moment)
  let downing = false, keptUp = []; const cuts2 = [];   // cuts2: what the Reactions to "would go Down" took off
  // the Bestiary's rebuild: a Minion's ticks are counted before its "would go Down" moment (its Pool is its ticks)
  let tickUpd = actor.system?.isMinion ? await minionTicksOf(actor, a, { ...opts, tickCuts }).catch(e => { console.warn("twod12 | a Minion's ticks", e); return {}; }) : {};
  // the audit, F1-003: a Minion's state from its ticks, before and after this damage (roundrules.mjs minionState, as its sheet reads it)
  let tickState = actor.system?.isMinion ? await minionStates(actor.system, a, tickUpd) : null;
  try {
    downing = !!M?.wouldGoDown(actor, a);
    const s0 = actor.system ?? {}, dd = actor.system.damage ?? {}, sum = (x, y) => (Number(dd[x]) || 0) + (Number(dd[y]) || 0);
    const will = tickState ? tickState.after : { bloodied: s0.bdt > 0 && sum("bodyLethal", "bodyNonlethal") + a.B.l + a.B.n >= s0.bdt, strained: s0.mdt > 0 && sum("mindLethal", "mindNonlethal") + a.M.l + a.M.n >= s0.mdt };
    const now = tickState ? tickState.before : { bloodied: s0.bdt > 0 && sum("bodyLethal", "bodyNonlethal") >= s0.bdt, strained: s0.mdt > 0 && sum("mindLethal", "mindNonlethal") >= s0.mdt };
    const becomes = M ? M.becameSet(now, will, downing) : new Set();
    const dm = becomes.size ? await M.becomesMoment(actor, a, from, becomes, subtypes) : null;
    if (dm?.id) rxIds[1] = dm.id;
    // v0.1.32 (Death's Reprieve): the damage lowered by a Reaction to what it would make of the creature; v0.1.33: before the Guard, so all is counted again
    // (a Guard a Reaction gives to that question is there before the damage lands too)
    if (dm?.less?.length || (dm?.id && (Number(actor.system.guard) || 0) !== guard0)) {
      const was = cuts.length; lowered(M.lowerHeld(full, dm.less, first)); cuts2.push(...cuts.splice(was));
      g = absorbGuardIgnoring(actor.system.guard, { B: { ...full.B }, M: { ...full.M } }, opts.ignoresGuard ?? 0, first);
      a.B = { ...g.a.B }; a.M = { ...g.a.M };
      if (actor.system?.isMinion) { delete a.ticks; delete a.ticksFrom; tickUpd = await minionTicksOf(actor, a, { ...opts, tickCuts }); tickState = await minionStates(actor.system, a, tickUpd); }
      const fell = downing;
      downing = !!M?.wouldGoDown(actor, a);
      if (fell && !downing) keptUp = (dm.less ?? []).filter(x => x.gives);   // v0.1.34 (Death's Reprieve): "If this keeps the target from going Down"
    }
  } catch (e) { console.warn("twod12 | moment", e); }
  // v0.0.915 (Lucas, n880-guard-ignored: "clicking on the ledger should show it"): the ledger after Apply names the Guard ignored too, at 0 when
  // all of it was (it was only on the row before Apply, so after it the ledger read the same as the dice)
  const gHad = Math.max(0, Number(actor.system.guard) || 0);
  if (rep && gHad && (g.taken || guardIgnoreN(opts.ignoresGuard) > 0)) rep.push({ kind: "guard", label: guardIgnoredLabel(gHad, opts.ignoresGuard), v: g.taken });
  // the Guard is taken before the damage is written
  if (g.taken) {
    let nextGuard = Math.max(0, gHad - g.taken);
    try {
      const { applyGuardDamage } = await import("./effects.mjs");
      if (actor.isOwner) {
        const res = await applyGuardDamage(actor, g.taken);
        if (res.hadEffects) nextGuard = res.maxLeft;
      } else {
        game.socket?.emit("system.twod12", { type: "guardDamage", actorUuid: actor.uuid, taken: g.taken });
      }
    } catch (e) { console.warn("twod12 | Guard Effect damage", e); }
    a.guardLeft = nextGuard;
    await writeDamage(actor, { "system.guard": nextGuard });
  }
  Object.assign(upd, tickUpd);   // the Bestiary's rebuild: a Minion's tickBy and the Actions that ticked it
  const add = (k, amt) => { if (amt) upd[`system.damage.${k}`] = (upd[`system.damage.${k}`] ?? d[k]) + amt; };
  add("bodyLethal", a.B.l); add("bodyNonlethal", a.B.n); add("mindLethal", a.M.l); add("mindNonlethal", a.M.n);
  // the Bestiary's rebuild (2026-11-25): the creature's state once this damage is written (a "you take damage" Reaction reads it: Blood for Blood's
  // "while Bloodied", the blow that Bloodies it counting); a Minion's from its ticks
  const nowOf = k => Number(upd[`system.damage.${k}`] ?? d[k]) || 0, sys0 = actor.system ?? {};
  const stateAfter = tickState ? tickState.after : { bloodied: sys0.bdt > 0 && nowOf("bodyLethal") + nowOf("bodyNonlethal") >= sys0.bdt, strained: sys0.mdt > 0 && nowOf("mindLethal") + nowOf("mindNonlethal") >= sys0.mdt };
  // v0.0.683 (E6, Take the Opening: "An ally's [Strike] Action makes the target Bloodied or Strained"): its state before this damage too (d is read
  // before anything is written), so a Reaction can ask that this blow made it so
  const stateBefore = tickState ? tickState.before : { bloodied: sys0.bdt > 0 && (Number(d.bodyLethal) || 0) + (Number(d.bodyNonlethal) || 0) >= sys0.bdt, strained: sys0.mdt > 0 && (Number(d.mindLethal) || 0) + (Number(d.mindNonlethal) || 0) >= sys0.mdt };
  const poolsDealt = { B: a.B.l + a.B.n, M: a.M.l + a.M.n };
  if (g.taken && announce) ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-shield-halved", `<b>${esc(actor.name)}</b>'s Guard takes <b>${g.taken}</b> damage${a.guardLeft ? ` (Guard ${a.guardLeft} left)` : " and ends"}.`) });
  // v0.0.411 (pack F3, Thrill of the Kill: "an enemy you have damaged goes Down"): who damaged this creature in this combat (mark.mjs reads it)
  // v0.0.426 (the audit): noted before the damage is written, so a killing blow's "goes Down" (created from the update) already sees its author
  if (Object.keys(upd).length && from?.uuid && game.combat?.started) { try { const s = await fromUuid(from.uuid), by = (s?.documentName === "Actor" ? s : s?.actor)?.uuid; if (by && by !== actor.uuid) await noteHurtBy(actor, by); } catch (e) { /* not kept */ } }
  if (Object.keys(upd).length) await writeDamage(actor, upd, { twod12CardDmg: true, ...(opts.crit ? { twod12Crit: true } : {}) });   // v0.0.934: a Critical's own hit on the token (floattext.mjs)
  // v0.0.275: the result into the Reactions message(s): the final damage, and what the Reactions' protection took off (a reduction, a Guard)
  if (rxIds.some(Boolean)) { try { const final = a.B.l + a.B.n + a.M.l + a.M.n; await M.noteLanded(rxIds[0], { actorUuid: actor.uuid, final, blocked: Math.min(rxGained, (cuts.some(c => !c.how) ? 0 : Number(a.reduced) || 0) + (Number(g.taken) || 0)), cuts }); if (rxIds[1]) await M.noteLanded(rxIds[1], { final, cuts: cuts2 }); } catch (e) { console.warn("twod12 | moment", e); } }
  // v0.0.272: the damage landed: the Triggers of these moments are offered now (they hold nothing)
  // v0.1.9: with other creatures of the same Action (opts.landed: ccdamage.mjs applyRows), once all of its damage has landed
  try { const x = { actor, dealt: a.B.l + a.B.n + a.M.l + a.M.n, from, wentDown: downing, extra: { pools: poolsDealt, subtypes, state: stateAfter, before: stateBefore } }; if (opts.landed) opts.landed.push(x); else M?.landedMoments([x]); } catch (e) { console.warn("twod12 | moment", e); }
  if (keptUp.length) {
    try {
      const { runAfter } = await import("./inline.mjs"), uuid = (actor.token ?? actor.getActiveTokens?.()[0]?.document)?.uuid ?? actor.uuid;
      for (const x of keptUp) { const by = await fromUuid(x.uuid); await runAfter(x.gives, { actor: by?.documentName === "Actor" ? by : by?.actor ?? null, targets: [{ uuid, name: actor.name }], source: x.name }); }
    } catch (e) { console.warn("twod12 | what keeping them up gives", e); }
  }
  // v0.0.294 (brief section 13): a held damage landed: the Reactions' cards on this creature unlock their "After the damage" step (Bulwark of Faith's Slide)
  if (rxIds[0]) { try { const { afterLanded } = await import("./noroll.mjs"); await afterLanded(actor); } catch (e) { console.warn("twod12 | After the damage", e); } }
  return g.taken;
}
/** The actor's update, through the GM when this user doesn't own it. */
export async function writeDamage(actor, upd, updateOpts = { twod12CardDmg: true }) {
  if (actor.isOwner) await actor.update(upd, updateOpts);
  else game.socket.emit(SOCKET, { type: "applyDamage", actorUuid: actor.uuid, upd, updateOpts });
}
/** Pure: would some of this damage reach the Health (after a waiting reduction and the Guard)? */
export function reachesHealth(actor, a) {
  const c = { B: { ...a.B }, M: { ...a.M } }, red = Math.max(0, Math.floor(Number(actor?.system?.reduceNext) || 0));
  let left = red ? absorbGuard(red, c, 0).a : c;
  left = absorbGuard(actor?.system?.guard, left).a;
  return left.B.l + left.B.n + left.M.l + left.M.n > 0;
}

/** v0.0.411: add a creature to the list of who damaged this one in the current combat (actor flag hurtBy { combat, by: [uuid] }); through the GM when needed. */
export async function noteHurtBy(actor, by) {
  const combat = game.combat?.id ?? "";
  if (!actor.isOwner) { game.socket.emit(SOCKET, { type: "hurtBy", actorUuid: actor.uuid, by, combat }); return; }
  const h = actor.getFlag("twod12", "hurtBy"), list = h?.combat === combat ? [...(h.by ?? [])] : [];
  if (!list.includes(by)) await actor.setFlag("twod12", "hurtBy", { combat, by: [...list, by] });
}
export function registerSocket() {
  import("./socket.mjs").then(({ registerSocketHandler }) => {
    registerSocketHandler("*", async data => {
      if (data?.type === "impactFx") return (await import("./impactfx.mjs")).onImpactSocket(data);
    // v0.0.250 (cards 3): prompts addressed to one user (the creature's answerer): the Heal window and the "end one effect" window
    if (data?.userId && data.userId === game.user.id) {
      if (String(data.type).startsWith("rx")) return (await import("./moment.mjs")).onSocket(data);
      if (String(data.type).startsWith("ss")) return (await import("./startstack.mjs")).onSocket(data);   // v0.0.347: the start-of-the-encounter stack runs a row on its owner's client   // v0.0.272 (pack RX): the Reactions message (an answer, a Reaction to run, its result)
      const H = await import("./healwin.mjs"), a = await fromUuid(data.actorUuid), actor = a?.documentName === "Actor" ? a : a?.actor;
      if (!actor) return;
      if (data.type === "healPrompt") return H.healHere(actor, data.amount, { source: data.source, lead: data.lead });
      if (data.type === "endEffectPrompt") return H.endEffectHere(actor, data.which, { source: data.source });
      if (data.type === "rallyPrompt") {
        let src = null; if (data.sourceUuid) { try { const sd = await fromUuid(data.sourceUuid); src = sd?.documentName === "Actor" ? sd : (sd?.actor ?? null); } catch (e) { src = null; } }
        return (await import("./rally.mjs")).useRally(actor, data.n, data.why || "Rally", { extra: data.extra ?? "", source: src, top: data.top ?? 0 });
      }
    }
    if (!game.user.isActiveGM) return;
    if (data?.type === "placeObject" || data?.type === "breakObject") return (await import("./objects.mjs")).onObjectSocket(data);   // pack TALENTS-PT: the Ice Pillar
    if (data?.type === "typedUse") return (await import("./typedmsg.mjs")).onTypedUse(data);   // v0.0.916: a chip of another user's typed message was used
    if (data?.type === "followUp") return (await import("./followup.mjs")).onFollowSocket(data);   // v0.0.347: a line into another user's card
    if (data?.type === "shakeOff") { const e = await fromUuid(data.effectUuid); if (e) await (data.what === "ends" ? e.delete() : e.setFlag("twod12", "shakeHalf", true)); return; }   // v0.0.426: Shake Off on a creature its user doesn't own
    if (data?.type === "deleteMessage") { const m = game.messages?.get(data.messageId); if (m) await m.delete(); return; }   // v0.0.343: a given-up Charge's card
    if (data?.type === "applyEffects") return applyEffects(data.effectUuids, data.targetUuids, data.origin, data.over);
    if (data?.type === "clearMark") return (await import("./marks.mjs")).clearMarkAsGM(data);   // v0.0.534: a mark removed from the carrier's "Marked by"
    if (data?.type === "easeCondition") { const a = await fromUuid(data.actorUuid), act = a?.documentName === "Actor" ? a : a?.actor; if (act) await (await import("./helpally.mjs")).easeAll(act, String(data.cond), Number(data.tier) || 0); return; }   // v0.1.0: Rouse on an ally its user doesn't own
    if (data?.type === "deleteEffect") { const a = await fromUuid(data.actorUuid); const act = a?.documentName === "Actor" ? a : a?.actor; const e = act?.effects?.get?.(data.effectId); if (e) await e.delete(); return; }
    if (data?.type === "deleteRegion") { const r = await fromUuid(data.regionUuid); if (r?.documentName === "Region" && r.getFlag("twod12", "zone")?.ends?.someoneEndsIt) await r.delete(); return; }   // v0.1.3: "End it" on a Zone (areafx.mjs), from a player who may not delete a Region
    if (data?.type === "applyBoon") { const a = await fromUuid(data.actorUuid); if (a) await applyBoonEffect(a, data.cfg, data.origin); return; }
    if (data?.type === "applyCondition") { const a = await fromUuid(data.actorUuid); if (a) await applyCondition(data.cond, [a], data.dur, data.origin); return; }
    if (data?.type === "markSpent") { const a = await fromUuid(data.actorUuid); const act = a?.documentName === "Actor" ? a : a?.actor; if (act) await (await import("./automation.mjs")).markSpent(act, data.keys); return; }   // v0.0.323
    if (data?.type === "writeOnce") { const a = await fromUuid(data.actorUuid); const act = a?.documentName === "Actor" ? a : a?.actor; if (act) await (await import("./once.mjs")).writeOnce(act, data.entries); return; }   // v0.0.186
    if (data?.type === "raiseEscalation") { const a = await fromUuid(data.actorUuid), act = a?.documentName === "Actor" ? a : a?.actor; if (act && data.why === "hook") await (await import("./escalation.mjs")).raiseEscalation(act, "hook", { label: String(data.label ?? "") }); return; }   // v0.1.3: only a roll's own (actions.mjs), once an encounter: a typed message can't raise it at will
    if (data?.type === "applyGuard") {
      const a = await fromUuid(data.actorUuid);
      if (a) {
        const { grantGuardEffect } = await import("./effects.mjs");
        await grantGuardEffect(a, data.value, { name: data.name || "Guard", img: data.img || "icons/svg/shield.svg", originUuid: data.originUuid ?? null, duration: data.duration, higherGuard: !!data.higherGuard, effectUuid: data.effectUuid || "", forceReplace: !!data.forceReplace });
      }
      return;
    }
    if (data?.type === "guardDamage") {
      const a = await fromUuid(data.actorUuid);
      if (a) { const { applyGuardDamage, syncActorGuard } = await import("./effects.mjs"); await applyGuardDamage(a, data.taken); await syncActorGuard(a); }
      return;
    }
    if (data?.type === "hurtBy") { const a = await fromUuid(data.actorUuid); const act = a?.documentName === "Actor" ? a : a?.actor; if (act) await noteHurtBy(act, data.by); return; }   // v0.0.411
    if (data?.type !== "applyDamage") return;
    const actor = await fromUuid(data.actorUuid);
    const upd = Object.fromEntries(Object.entries(data.upd).filter(([k]) => k.startsWith("system.damage.") || k === "system.guard" || k === "system.reduceNext" || k === "system.reduceFrom" || k === "flags.twod12.reduceByUuid" || k === "system.tickBy" || k === "flags.twod12.tickedBy"));   // the Bestiary's rebuild: a Minion's ticks
    if (actor && Object.keys(upd).length) await actor.update(upd, data.updateOpts ?? {});
    });
  }).catch(() => {});
}

export const summaryText = a => (Number.isFinite(a?.ticks) ? `${a.ticks} tick${a.ticks === 1 ? "" : "s"}` : null) ?? [[a.B.l, "Vigor"], [a.B.n, "Vigor Nonlethal"], [a.M.l, "Resolve"], [a.M.n, "Resolve Nonlethal"]].filter(([n]) => n).map(([n, l]) => `${n} ${l}`).join(", ");


/**
 * v0.0.320 (pack AU part 2; book, Ch. 1): the Save cards that still deal their damage at once (an Area Save's rows) apply Resist / Weak / Immune too
 * (once per subtype, both pools together), and say whether the damage landed (v0.0.432: the riders no longer wait for it; Ch. 1 Riders).
 * Returns { text, landed, mods: ["Resist 2 Fire"] }.
 */
export async function dealDamageEx(actor, comps, opts = {}) {   // the Bestiary's rebuild: opts.tick, the Save's Tier for a Minion; opts.src: who deals it and its traits (ccdamage.mjs damageSrc)
  const list = [];
  let cTot = 0;
  for (const c of comps ?? []) { if (c.pool === "C") cTot += Number(c.total) || 0; else list.push(c); }
  if (cTot) { const p = (await chooseChoicePool(cTot)) ?? "B"; for (const c of comps) if (c.pool === "C") list.push({ ...c, pool: p }); }
  const CC = await import("./chatcards.mjs");
  let dm = { resist: {}, weak: {}, immune: [] };
  try { const CD = await import("./ccdamage.mjs"); dm = CD.dmgModsOf(actor, opts.src ? CD.damageSrc(opts.src, list) : null); } catch (e) { console.warn("twod12 | Resist", e); }
  const mods = CC.dmgModsFor(list, dm).map(x => x.label), after = CC.afterResist(list, dm);
  // Lethal and Nonlethal keep their share of each pool
  const share = p => { const all = list.filter(c => (c.pool === "M" ? "M" : "B") === p), tot = all.reduce((x, c) => x + (Number(c.total) || 0), 0), n = all.filter(c => c.nl).reduce((x, c) => x + (Number(c.total) || 0), 0); return tot ? n / tot : 0; };
  const cut = (n, p) => { const k = Math.round(n * share(p)); return { l: n - k, n: k }; };
  const a = { B: cut(after.B, "B"), M: cut(after.M, "M"), subs: after.subs };
  const total = after.B + after.M, landed = total > 0;
  const tail = mods.length ? ` (${mods.join(", ")})` : "";
  if (!landed) return { text: `no damage${tail}`, landed, mods };
  const taken = await applyToActor(actor, a, { announce: false, comps: list, ...(opts.tick ? { tick: opts.tick } : {}) });
  // plain text: the Save cards escape it
  const text = taken ? `${guardBefore(total, taken)}${summaryText(a) || "no damage"} (${a.guardLeft ? `Guard ${a.guardLeft} left` : "the Guard ends"})${tail}` : `${summaryText(a)}${tail}`;
  return { text, landed, mods };
}

async function chooseChoicePool(amount) {
  // v0.0.415 (pack CL): the pick window (was a DialogV2)
  return (await import("./pickwindow.mjs")).pickOne({ title: "Choice damage", text: `Where does the ${amount} Choice [C] damage go?`,
    options: [{ k: "B", l: "Vigor" }, { k: "M", l: "Resolve" }] });
}

async function retarget(msg) {
  const toks = game.user.targets.size ? [...game.user.targets] : (canvas.tokens?.controlled ?? []);
  if (!toks.length) return ui.notifications.warn("Select or target a token first.");
  const targets = toks.map(t => ({ uuid: t.document.uuid, name: t.name }));
  const content = msg.content.replace(/<div class="tline">[\s\S]*?<\/div>/, targetLine(targets));
  try { await msg.update({ content, "flags.twod12.dmgCard.targets": targets }); }
  catch (e) { ui.notifications.warn("Only the author of this card or the GM can change its target."); }
}

async function apply(msg, button, factor) {
  const f = msg.getFlag("twod12", "dmgCard");
  if (!f) return;
  const targets = f.targets ?? [];
  const selNl = button.closest(".dmg")?.querySelector(".kind")?.value === "nonlethal";
  const half = n => (factor === 1 ? n : Math.ceil(n * factor));
  const b = { B: { l: 0, n: 0 }, M: { l: 0, n: 0 }, C: { l: 0, n: 0 } };
  for (const c of f.comps ?? []) { const k = b[c.pool] ? c.pool : "B"; b[k][(c.nl ?? selNl) ? "n" : "l"] += c.total; }
  const a = { B: { l: half(b.B.l), n: half(b.B.n) }, M: { l: half(b.M.l), n: half(b.M.n) } };
  const cTotal = half(b.C.l) + half(b.C.n);
  if (a.B.l + a.B.n + a.M.l + a.M.n + cTotal > 0) {
    if (!targets.length) ui.notifications.warn("No target: use the target button first.");
    else {
      if (cTotal) {
        const p = await chooseChoicePool(cTotal);
        if (!p) return;
        a[p].l += half(b.C.l); a[p].n += half(b.C.n);
      }
      const lines = [];
      for (const t of targets) {
        const actor = (await fromUuid(t.uuid))?.actor;
        if (!actor) continue;
        const mine = { B: { ...a.B }, M: { ...a.M } };   // each target's Guard takes its own share (v0.0.181)
        const before = mine.B.l + mine.B.n + mine.M.l + mine.M.n, taken = await applyToActor(actor, mine, { announce: false, from: { uuid: f.originUuid ?? "", strike: !!f.strike, traits: f.traits ?? [], msgId: msg?.id ?? "" } });
        const dealt = mine.B.l + mine.B.n + mine.M.l + mine.M.n;
        // v0.0.182: one line per creature, the Guard in it: "12 − Guard 5 = 7 Body"
        lines.push(`${esc(t.name)} takes ${guardBefore(before, taken, mine.reduced)}<b>${summaryText(mine) || "no damage"}</b>${guardAfter(taken, mine.guardLeft, mine.reduced, mine.reduceLeft)}`);
        const src = f.originUuid ? await fromUuid(f.originUuid) : null;
        await logDamage({ originUuid: f.originUuid ?? "", originName: src?.name ?? f.name ?? "", targetName: t.name, targetUuid: t.uuid ?? "", amount: dealt });
        try {
          const { logDamageCard } = await import("./enclog.mjs");
          const redParts = [];
          if (mine.reduced) redParts.push(`Reduction −${mine.reduced}`);
          if (taken) redParts.push(`Guard −${taken}`);
          logDamageCard({ origin: src, target: actor, v: mine.B.l + mine.B.n, r: mine.M.l + mine.M.n, raw: before, reducedBy: Math.max(0, before - dealt), reducedNote: redParts.join(", "), collision: /collision/i.test(String(f.name ?? "")) });
        } catch (e) { /* no log */ }
        await applyDownEffects(f, actor, t.uuid);   // v0.0.266 (Deathmark): the effects that come when the target goes Down
        if (dealt > 0) await runDamageTriggers(src, actor, t.uuid, f.comps ?? [], dealtBy(f, tierOf(f, t.uuid)));   // "When you deal Holy damage to a Profane creature..." (triggers.mjs)
      }
      // v0.0.183: the result goes on the damage card itself, under its target line (a new message only when this user can't change the card).
      const result = `${lines.join("<br>")} damage${factor === 1 ? "" : (factor === 2 ? " (double)" : " (half)")}.`;
      const block = `<div class="applied dres"><i class="fa-solid fa-heart-crack"></i> ${result}</div>`;
      const was = String(msg.content ?? "");
      const content = /<div class="applied dres">[\s\S]*?<\/div>/.test(was) ? was.replace(/<div class="applied dres">[\s\S]*?<\/div>/, block)
        : was.replace(/(<div class="tline">[\s\S]*?<\/div>)/, `$1${block}`);
      let onCard = false;
      if (content !== was && (msg.isOwner || game.user.isGM)) { try { await msg.update({ content }); onCard = true; } catch (e) { /* not the author */ } }
      if (!onCard) { const { sysLine } = await import("./sysmsg.mjs"); await ChatMessage.create({ content: sysLine("fa-heart-crack", `${lines.join("<br>")} damage${factor === 1 ? "" : (factor === 2 ? " (double)" : " (half)")} from ${esc(f.name)}.`) }); }   // v0.0.415: a sysLine
    }
  }
  else ui.notifications.info("This card deals 0 damage.");
  try { await msg.setFlag("twod12", "collapsed", true); } catch (e) { /* not the author */ }
  const auto = (f.fx ?? []).filter(x => x.mode === "auto").map(x => x.uuid);
  if (auto.length) await applyEffects(auto, targets.map(t => t.uuid), cardOrigin(f, oneTier(targets)));
  // v0.0.246 (cards 1): the Version's "After the damage" chips, one after the other (Smite 3 AP: who gains the Guard, then the Pushes)
  if (f.after) await runAfterDamage(f, targets);
}

/** The after-damage chain of a damage card: the chips run for the card's creature, with its targets and its Modifier. */
async function runAfterDamage(f, targets) {
  let actor = null;
  try { actor = f.originUuid ? await fromUuid(f.originUuid) : null; } catch (e) { /* not loaded */ }
  const { runAfter } = await import("./inline.mjs");
  await runAfter(f.after, { actor: actor?.documentName === "Actor" ? actor : (actor?.actor ?? null), targets: (targets ?? []).map(t => ({ uuid: t.uuid, name: t.name, tier: t.tier, crit: !!t.crit })), attrVal: Number.isFinite(f.originMod) ? f.originMod : null, areaPoint: f.areaPoint ?? null });
}

/** v0.0.742 (the Effects engine, Stage 6): the origin a damage card's effects are applied with, and their context (the card's Action, the Tier, its
 *  AP and traits when the card kept them). oneTier: the Tier all the creatures got, else 0; tierOf: one creature's (a row, else a target). */
const cardOrigin = (f, tier) => ({ ...originInfo(f.originUuid), ...echoRounds(f.echo), ...safeOnly(f.safe), srcName: f.name ?? "", escalation: !!f.escalation, ...(Number.isFinite(f.originMod) ? { mod: f.originMod } : {}),
  cause: { actionName: f.name ?? "", tier: Number(tier) || 0, ap: f.ap ?? null, traits: [...(f.traits ?? [])] } });
const oneTier = list => { const ts = [...new Set((list ?? []).map(t => Number(t?.tier) || 0))]; return ts.length === 1 ? ts[0] : 0; };
const tierOf = (f, uuid) => Number((f?.rows ?? []).find(r => r.uuid === uuid)?.tier ?? (f?.targets ?? []).find(t => t.uuid === uuid)?.tier) || 0;
/** v0.1.3: what a damage card says of the damage, for the rules it sets off (triggers.mjs runDamageTriggers). */
const dealtBy = (f, tier) => ({ from: { strike: !!f.strike, tier: Number(tier) || 0, traits: f.traits ?? [] }, cause: cardOrigin(f, tier).cause });
/** v0.0.266 (Lucas, Deathmark): a Version's effects with the mode "when the target is Down" come by themselves once the damage put it at its Pool (the Effects button stays, for a miss-click). */
export async function applyDownEffects(f, actor, targetUuid) {
  const uuids = (f?.fx ?? []).filter(x => x.mode === "down").map(x => x.uuid);
  if (!uuids.length || !actor?.system?.atZero) return;
  await applyEffects(uuids, [targetUuid], cardOrigin(f, tierOf(f, targetUuid)));
}
const isConditional = x => x.mode === "conditional" || x.mode === "down";   // v0.0.266: a "when Down" effect is on the Effects button too
async function applyConditional(msg) {
  const f = msg.getFlag("twod12", "dmgCard");
  const uuids = (f?.fx ?? []).filter(isConditional).map(x => x.uuid);
  if (uuids.length) await applyEffects(uuids, (f.targets ?? []).map(t => t.uuid), cardOrigin(f, oneTier(f.targets)));
}

async function toggleBlock(msg, button) {
  button.classList.toggle("active");
  const on = button.classList.contains("active");
  try { await msg.update({ content: msg.content.replace(/class="blk( active)?"/, `class="blk${on ? " active" : ""}"`) }); } catch (e) { /* not the author */ }
}

/** One creature of a merged damage card takes its damage (x factor); returns what happened, or null when nothing was applied. */
async function applyRow(f, row, factor, selNl, msgId = "") {
  const b = { B: { l: 0, n: 0 }, M: { l: 0, n: 0 }, C: { l: 0, n: 0 } };
  for (const c of row.comps ?? []) { const k = b[c.pool] ? c.pool : "B"; b[k][(c.nl ?? selNl) ? "n" : "l"] += c.total; }
  const h = n => (factor === 1 ? n : Math.ceil(n * factor));
  const a = { B: { l: h(b.B.l), n: h(b.B.n) }, M: { l: h(b.M.l), n: h(b.M.n) } };
  const cTotal = h(b.C.l) + h(b.C.n);
  if (cTotal) { const p = await chooseChoicePool(cTotal); if (!p) return null; a[p].l += h(b.C.l); a[p].n += h(b.C.n); }
  const actor = (await fromUuid(row.uuid))?.actor;
  if (!actor) return null;
  const before = a.B.l + a.B.n + a.M.l + a.M.n;
  const taken = before > 0 ? await applyToActor(actor, a, { announce: false, from: { uuid: f.originUuid ?? "", strike: !!f.strike, traits: f.traits ?? [], msgId } }) : 0;   // v0.0.181: the Guard takes its part first, a is what is left
  const dealt = a.B.l + a.B.n + a.M.l + a.M.n;
  if (dealt > 0) {
    const src = f.originUuid ? await fromUuid(f.originUuid) : null;
    await logDamage({ originUuid: f.originUuid ?? "", originName: src?.name ?? f.name ?? "", targetName: row.name, targetUuid: row.uuid ?? "", amount: dealt });
    try {
      const { logDamageCard } = await import("./enclog.mjs");
      const redParts = [];
      if (a.reduced) redParts.push(`Reduction −${a.reduced}`);
      if (taken) redParts.push(`Guard −${taken}`);
      logDamageCard({ origin: src, target: actor, v: a.B.l + a.B.n, r: a.M.l + a.M.n, raw: before, reducedBy: Math.max(0, before - dealt), reducedNote: redParts.join(", "), collision: /collision/i.test(String(f.name ?? "")) });
    } catch (e) { /* no log */ }
    await applyDownEffects({ ...f, fx: row.fx }, actor, row.uuid);   // v0.0.266 (Deathmark)
    await runDamageTriggers(src, actor, row.uuid, row.comps ?? [], dealtBy(f, row.tier));   // "When you deal Holy damage to a Profane creature..." (triggers.mjs)
  }
  const auto = (row.fx ?? []).filter(x => x.mode === "auto").map(x => x.uuid);
  if (auto.length) await applyEffects(auto, [row.uuid], cardOrigin(f, row.tier));
  const parts = [[a.B.l, "Vigor"], [a.B.n, "Vigor Nonlethal"], [a.M.l, "Resolve"], [a.M.n, "Resolve Nonlethal"]].filter(([n]) => n).map(([n, l]) => `${n} ${l}`).join(", ");
  const mult = factor === 0.5 ? " (half)" : factor === 2 ? " (double)" : "";
  if (taken || a.reduced) return { dealt, text: `${guardBefore(before, taken, a.reduced)}<b>${esc(parts) || "no damage"}</b>${mult}${guardAfter(taken, a.guardLeft, a.reduced, a.reduceLeft)}` };   // v0.0.182; v0.0.255: the reduction too
  return { dealt, text: dealt > 0 ? `<b>${esc(parts)}</b>${mult}` : "No damage" };
}

/** Redraw a merged card after a change (only its author or the GM can). */
async function updateMulti(msg, f, rows, kind) {
  const { multiDamageHtml } = await import("./dmgcard.mjs");
  try {
    await msg.update({ content: multiDamageHtml({ title: f.name, rows, color: f.color, defaultNl: f.defaultNl, kind }), "flags.twod12.dmgMulti.rows": rows, "flags.twod12.dmgMulti.kind": kind });
    // v0.0.249 (Lucas): the card stays open once every row is applied (the selector goes instead)
  } catch (e) { ui.notifications.warn("Only the author of this card or the GM can change it."); }
}

const kindOf = button => (button.closest(".dmg")?.querySelector(".kind")?.value === "nonlethal" ? "nonlethal" : "lethal");

async function multiApply(msg, button, factor, only = null) {
  const f = msg.getFlag("twod12", "dmgMulti");
  if (!f) return;
  const kind = kindOf(button), rows = f.rows.map(r => ({ ...r })), done = [];
  for (const [i, r] of rows.entries()) {
    if (only != null && i !== only) continue;
    if (r.applied || (only == null && r.blocked)) continue;
    const res = await applyRow(f, r, factor, kind === "nonlethal", msg?.id ?? "");
    if (res) { r.applied = res.text; done.push(r); }   // every landed Tier (Chapter 2: an Effect line happens whatever the roll; a chip names its Tiers)
  }
  await updateMulti(msg, f, rows, kind);
  if (f.after && done.length) await runAfterDamage(f, done);   // v0.0.246: once, for the creatures just damaged (any Tier since the Scoundrel's Foundry pass)
}

async function multiBlock(msg, button) {
  const f = msg.getFlag("twod12", "dmgMulti"), i = Number(button.dataset.row);
  if (!f?.rows?.[i]) return;
  const rows = f.rows.map(r => ({ ...r })); rows[i].blocked = !rows[i].blocked;
  await updateMulti(msg, f, rows, kindOf(button));
}

async function multiFx(msg, button) {
  const f = msg.getFlag("twod12", "dmgMulti"), r = f?.rows?.[Number(button.dataset.row)];
  const uuids = (r?.fx ?? []).filter(isConditional).map(x => x.uuid);
  if (uuids.length) await applyEffects(uuids, [r.uuid], cardOrigin(f, r.tier));
}

// v0.0.272 (pack RX): while a damage card's damage waits for a Reactions message, its buttons do nothing (no second click lands it twice)
const holding = new Set();
export async function damageButton(kind, button, msg) {
  if (["rowApply", "allApply", "applyDouble", "applyDamage", "applyHalf"].includes(kind)) {
    if (holding.has(msg.id)) { console.warn(`[twod12 busy] ${kind} on a held damage message (playtest 26, Heckle / Slip Away)`, new Error().stack); return ui.notifications.info("This damage waits for the Reactions message: answer it (or skip it) first."); }
    holding.add(msg.id);
    try { return await damageClick(kind, button, msg); } finally { holding.delete(msg.id); }
  }
  return damageClick(kind, button, msg);
}
async function damageClick(kind, button, msg) {
  if (kind === "rowApply") return multiApply(msg, button, Number(button.dataset.factor) || 1, Number(button.dataset.row));
  if (kind === "allApply") return multiApply(msg, button, Number(button.dataset.factor) || 1);
  if (kind === "rowBlock") return multiBlock(msg, button);
  if (kind === "rowFx") return multiFx(msg, button);
  if (kind === "applyDouble") return apply(msg, button, 2);
  if (kind === "applyFx") return applyConditional(msg);
  if (kind === "retarget") return retarget(msg);
  if (kind === "applyDamage") return apply(msg, button, 1);
  if (kind === "applyHalf") return apply(msg, button, 0.5);
  if (kind === "block") return toggleBlock(msg, button);
}
