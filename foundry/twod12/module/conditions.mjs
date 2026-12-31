// Pack 2 (v0.0.606, Effects Unification): condition & moment runtime hooks reading canonical `rules[]` and `ends` via `rulequery.mjs`.
//   - Sight gate for `gate.sees` (Daunted, etc.)
//   - Immediate AP loss (`actionPoints` rule with `how === "losesNow"`) + `dazeRest` at turn-end regain
//   - Turn-end Lingering damage (`moment` `turnEnd`/`damage`), plus turn-start Heal & Guard (`moment` `turnStart`/`heal`|`guard`)
//   - End-of-turn Save cards (`ends.save.when === "eot"`)
//   - Origin-state expiry (`ends.originState`: Down, Bloodied, Strained)
// The pure parts are in condrules.mjs & rulequery.mjs.
import { turnsAuto } from "./autolevel.mjs";   // v0.1.54
import { turnEnder, atTurnEnd, holdAtEnd } from "./turnend.mjs";   // v0.0.984: whose turn ended
import { setSeenGate } from "./escalation.mjs";
import { dazeSplit, turnEndDamageOf, originDc, turnEndPassives, bleedPool, bleedText, hasBleed } from "./condrules.mjs";
import { effectRules, effectEnds, itemRules, itemEnds, numberOf, shadowed, shortName } from "./rulequery.mjs";
import { chosenOptions, roundsSaid } from "./fxrules.mjs";
import { sysLine, sysCard } from "./sysmsg.mjs";
import { halveInPlace } from "./share.mjs";   // v0.0.797: halving each subtype on its own
import { esc } from "./roll.mjs";
import { TWOD12, dtypeIcon } from "./config.mjs";
import { deleteEffects, firstName } from "./util.mjs";   // v0.0.614: only the effects still there
import { turnAtPrior } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
const F = "twod12";
const tokenOf = a => a?.token?.object ?? a?.getActiveTokens?.()[0] ?? null;
const actorOf = d => (d?.documentName === "Actor" ? d : d?.actor ?? null);
const originActor = e => { try { return e?.origin ? actorOf(fromUuidSync(e.origin)) : null; } catch (err) { return null; } };
const fxList = a => (typeof a?.effects?.filter === "function" ? a.effects.filter(() => true) : []);   // a Collection (or a test's stand-in)
const valueOf = e => Math.max(1, Math.trunc(Number(e?.getFlag?.(F, "value"))) || 1);

const seenCache = new Map();
let seenBusy = false;
export const forgetSeen = () => seenCache.clear();
async function seesOriginFn() {
  const { perceive } = await import("./senses.mjs");
  const { coverBetween } = await import("./cover.mjs");
  const at = t => { const d = t.document ?? t; return `${d.id}@${d.x},${d.y},${d.elevation ?? 0}`; };
  return (actor, e) => {
    const src = originActor(e), me = tokenOf(actor), them = tokenOf(src);
    if (!src || !me || !them || me === them) return true;
    if (seenBusy) return true;   // asked again from inside the check (the light or the Senses read effects): no loop
    const key = `${at(me)}|${at(them)}`, now = Date.now(), hit = seenCache.get(key);
    if (hit && now - hit.t < 2000) return hit.v;
    seenBusy = true;
    let v = true;
    try { const pv = perceive(me, them, { loe: !coverBetween(me, them)?.noLoE }); v = pv.level === "clear" || pv.level === "obscured"; } finally { seenBusy = false; }
    if (seenCache.size > 500) seenCache.clear();
    seenCache.set(key, { v, t: now });
    return v;
  };
}

/** `actionPoints` rule with `how === "losesNow"` (Dazed N): loses AP immediately, remainder carries to next regain; with nothing left to take, it ends. */
async function dazeOnApply(effect) {
  const actor = effect.parent;
  if (!actor || effect.disabled) return;
  const apRule = effectRules(effect).find(r => r.ruleType === "actionPoints" && r.how === "losesNow");
  if (!apRule) return;
  const C = await import("./combat.mjs");
  const c = game.combat?.started ? C.combatantOf(actor, game.combat) : null;
  const amt = Math.max(1, numberOf(apRule.amount, { actor, effect, origin: originActor(effect) ?? actor, fallback: 1 }));
  const v = apRule.timesValue ? amt * valueOf(effect) : amt;
  const name = esc(c?.name ?? actor.name);
  if (!c) {
    await ChatMessage.create({ content: sysLine("fa-star-half-stroke", `<b>${name}</b> is ${esc(effect.name)}, out of combat: no AP to lose. It ends.`) });
    return effect.delete();
  }
  const { now, rest } = dazeSplit(C.getAP(c), v);
  if (now) await C.setAP(c, C.getAP(c) - now, `${effect.name}`, { kind: "lose" });   // v0.0.595: AP lost, not a Reaction (the X Turn tracker)
  await ChatMessage.create({ content: sysLine("fa-star-half-stroke", `<b>${name}</b> is ${esc(effect.name)}: loses <b>${now} AP</b> now${rest && apRule.restFromNextRegain ? `, and ${rest} from the AP it regains at the end of its turn` : ""}.`) });
  if (rest && apRule.restFromNextRegain) await effect.setFlag(F, "dazeRest", rest);
  else await effect.delete();
}

/** v0.0.535: the end of a creature's turn, once it regains AP: a Dazed that still has AP to take takes them, then ends. GM only (combat.mjs regainAtTurnEnd). */
export async function dazeAtTurnStart(c) {
  const actor = c?.actor;
  if (!actor) return;
  const C = await import("./combat.mjs");
  for (const e of fxList(actor).filter(x => Number(x.getFlag?.(F, "dazeRest")) > 0)) {
    const rest = Number(e.getFlag(F, "dazeRest")), have = C.getAP(c), take = Math.min(have, rest);
    if (take) await C.setAP(c, have - take, `${e.name}`, { kind: "lose", extra: { rg: true } });   // v0.0.595: taken from the AP just regained
    await ChatMessage.create({ content: sysLine("fa-star-half-stroke", `<b>${esc(c.name)}</b>: ${esc(e.name)} takes <b>${take} AP</b> of the AP they just regained, then ends.`) });
    await e.delete();
  }
}

/** Pure (v0.0.440; v0.0.797: each pool's subtype on its own, share.mjs halveInPlace, so no subtype is halved to 0): halves damage parts in place. */
export const halveComps = comps => halveInPlace(comps);
/** Lingering (v0.0.414 the book's name; v0.0.945 its key too, was bleed): at the end of each of the creature's turns, its damage is rolled on a damage card targeting it. */
function turnEndList(actor, onlyHalf) {
  const list = turnEndDamageOf(actor, fxList(actor).filter(e => !e.disabled && (!onlyHalf || e.getFlag?.("twod12", "shakeHalf"))));   // v0.1.3 (R8): every turn-end rule of each
  if (!onlyHalf) list.push(...turnEndPassives(actor));   // v0.1.8: and a Feature's
  return list;
}
/** v0.1.54: the names of what would damage it now ("Lingering"), or "". */
export const dueAtTurnEnd = (actor, { onlyHalf = false } = {}) => [...new Set(turnEndList(actor, onlyHalf).filter(x => !(Number(x.b.dmg) <= 0)).map(x => shortName(x.effect.name).replace(/\s*\[.*$/, "")))].join(", ");
export async function bleedAtTurnEnd(actor, { onlyHalf = false, logAt = null } = {}) {
  const list = turnEndList(actor, onlyHalf);
  if (!list.length) return;
  const { postRuleDamage } = await import("./ccdamage.mjs");
  for (const { effect: e, b, passive } of list) {
    if (Number(b.dmg) <= 0) continue;   // v0.1.3: its names came to nothing ("@origin.pow" of 0)
    const pool = bleedPool(b.pool, b.attrs);
    const half = !!e.getFlag?.("twod12", "shakeHalf");
    const note = half ? `<i class="fa-solid fa-droplet-slash" aria-hidden="true"></i> Halved (Shake Off, Tier 2): it ends now.` : "";   // v0.0.613 (playtest 24, M2: Lucas, remove "Ends with Shake Off ... Save, DC 13.")
    // v0.0.612: the traits of the Action that gave it (Unburnt: your own [Fire, Spell] Lingering)
    await postRuleDamage(actor, { dice: b.dmg, pool, subtype: b.sub, by: passive ? actor : originActor(e), title: passive ? shortName(e.name) : bleedText(b), originUuid: passive ? actor.uuid : e.origin ?? "", note, traits: e.getFlag?.("twod12", "cause")?.traits ?? [], logAt, change: half ? halveComps : null });
  }
  for (const e of new Set(list.map(x => x.effect))) if (e.getFlag?.("twod12", "shakeHalf")) await e.delete();
}

/**
 * Ends: "A Save" rolled at the end of their turn (`ends.save.rolled === "endOfTurn"`): posts a Save card with an "It ends" button.
 */
export async function saveEndAtTurnEnd(actor) {
  const ATTR = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct", betterOfBodyInstinct: "the better of Body / Instinct", betterOfMindAppeal: "the better of Mind / Appeal" };
  const off = shadowed(actor);   // v0.0.779 (the new Stacking; Lucas, Q7): a Save ends the instance that applies; the others wait their turn
  for (const e of fxList(actor).filter(x => !x.disabled && !off.has(x.id))) {
    const s = effectEnds(e).save;
    if (!s || s.rolled !== "endOfTurn") continue;
    let dc = Number(s.dc) || 13;
    if (s.dc === "origin") dc = originDc(e);
    const t2 = s.onTier2 === "ends" ? "Tier 2: it ends." : s.onTier2 === "halvedAndEnds" ? "Tier 2: halved and ends this turn." : "Tier 2: nothing.";
    const lead = `${esc(ATTR[s.attribute] ?? "Body")} Save, DC ${dc}`;
    const text = `Roll it: Tier 3 ends <b>${esc(e.name)}</b>. ${t2} Tier 1: nothing. <button type="button" data-twod12="fxEnd" data-fx="${esc(e.uuid)}">It ends</button>`;
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysCard({ title: `${esc(e.name)}: a Save to end it`, lead: `${esc(actor.name)}: ${lead}`, text }) });
  }
}

/** Effects with `ends.originBecomes` matching `state` ("down" | "bloodied" | "strained"): end when their origin enters that state. */
const ENDING = new Set();
export const endingNow = (ids, held = ENDING) => { const fresh = ids.filter(id => !held.has(id)); fresh.forEach(id => held.add(id)); return fresh; };
export async function endHeldBy(origin, state = "down") {
  if (!origin?.uuid) return;
  const st = String(state || "down").toLowerCase();
  const actors = new Set();
  for (const c of game.combat?.combatants ?? []) if (c.actor) actors.add(c.actor);
  for (const td of canvas?.scene?.tokens ?? []) if (td.actor) actors.add(td.actor);
  const label = { down: "is Down", bloodied: "is Bloodied", strained: "is Strained" }[st] ?? `is ${st}`;
  for (const a of actors) {
    const ids = endingNow(fxList(a).filter(e => {
      if (e.origin !== origin.uuid) return false;
      return (effectEnds(e).originBecomes ?? []).includes(st) || (e.getFlag?.(F, "cause")?.traits ?? []).includes("sustained");   // v0.0.939 (book, Chapter 10): a held [Sustained] spell ends in each of the three
    }).map(e => e.id));
    if (!ids.length) continue;
    const names = ids.map(id => a.effects.get(id)?.name).filter(Boolean).join(", ");
    try {
      await deleteEffects(a, ids);
      await ChatMessage.create({ content: sysLine("fa-hand", `<b>${esc(a.name)}</b>: ${esc(names)} ends (${esc(origin.name)} ${label}).`) });
    } finally { ids.forEach(id => ENDING.delete(id)); }
  }
}

export function registerConditionRules() {
  seesOriginFn().then(setSeenGate).catch(e => console.warn("twod12 | Frightened's sight check", e));
  for (const h of ["createWall", "updateWall", "deleteWall", "createAmbientLight", "updateAmbientLight", "deleteAmbientLight", "updateScene", "canvasReady", "createActiveEffect", "deleteActiveEffect", "updateRegion", "createRegion", "deleteRegion"]) Hooks.on(h, forgetSeen);
  Hooks.on("createActiveEffect", async effect => {
    if (!game.user.isActiveGM) return;
    try {
      if (effectRules(effect).some(r => r.ruleType === "actionPoints" && r.how === "losesNow")) await dazeOnApply(effect);
      if (effect.statuses?.has?.("unconscious") || effect.statuses?.has?.("dead")) await endHeldBy(effect.parent, "down");
    } catch (e) { console.warn("twod12 | conditions", e); }
  });
  // Grabbed ends when its creature ends the Immobilized it brought (Break Free): the linked condition goes, the holder's grip goes with it
  Hooks.on("deleteActiveEffect", async (effect, options) => {
    if (!game.user.isActiveGM || options?.twod12Cascade) return;
    const pid = effect.getFlag?.(F, "linkedTo"), parent = pid ? effect.parent?.effects?.get?.(pid) : null;
    const isHolder = parent && (effectRules(parent).some(r => r.ruleType === "coreBehavior" && r.behavior === "heldInReach") || !!effectEnds(parent).originBecomes);
    const isImmob = effectRules(effect).some(r => r.ruleType === "coreBehavior" && r.behavior === "forcedMoveLock");
    if (isHolder && isImmob) {
      if (!effect.parent?.effects?.has?.(pid)) return;
      try {
        await parent.delete();
        await ChatMessage.create({ content: sysLine("fa-hand", `<b>${esc(effect.parent.name)}</b> is no longer Immobilized: ${esc(parent.name)} ends.`) });
      } catch (e) { if (!/does not exist/i.test(String(e?.message ?? e))) console.warn("twod12 | Grabbed", e); }
    }
  });
  Hooks.on("combatTurnChange", (combat, prior) => {
    if (!game.user.isActiveGM) return;
    const ended = turnEnder(combat, prior), t = turnAtPrior(combat, prior), r = prior?.round;
    // v0.1.21 (the audit, R1-006): two steps of the turn's end, the damage before the Effects (turnend.mjs)
    atTurnEnd(prior, "damage", async () => {
    // v0.0.631 (playtest 25, B6: "Sylwen takes 2 Vigor" written in the next creature's turn): the tick's log line goes in the turn that ended
    const logAt = ended && prior ? { r, t, own: { id: ended.tokenId ?? ended.actorId ?? "", name: (await import("./enclog.mjs")).cleanCreatureName(ended.token?.name ?? ended.name ?? "") } } : null;
    if (!turnsAuto()) {   // v0.1.54: held for the End of Turn card
      const { turnJob } = await import("./byhand.mjs");
      for (const c of combat.combatants) if (c.actor) { const own = c.id === ended?.id, names = dueAtTurnEnd(c.actor, { onlyHalf: !own }); if (names) holdAtEnd(prior, turnJob(own ? "bleed" : "bleedHalf", c.actor, names)); }
      return;
    }
    if (ended?.actor) { try { await bleedAtTurnEnd(ended.actor, { logAt }); } catch (e) { console.warn("twod12 | Bleed", e); } }
    for (const c of combat.combatants) if (c.id !== ended?.id && c.actor) { try { await bleedAtTurnEnd(c.actor, { onlyHalf: true }); } catch (e) { console.warn("twod12 | Shake Off", e); } }   // v0.0.427
    });
    atTurnEnd(prior, "effects", async () => { if (ended?.actor) { try { await saveEndAtTurnEnd(ended.actor); } catch (e) { console.warn("twod12 | Save ends", e); } } });   // v0.0.323
  });
}

/**
 * v0.0.315 (Lucas): a condition put on from the token's HUD (no Action, so no origin): Daunted, Provoked and Grabbed ask who their origin is,
 * Lingering asks its damage (a pick window). Resolves { origin: actor uuid | null, over: { bleed } } or null (cancelled).
 */
export async function askApply(item, actor, { add = false } = {}) {
  if (hasBleed(item?.system ?? {})) { const b = await bleedWindow(item, actor); return b ? { origin: null, over: { bleed: b } } : null; }
  return (await import("./condstrip.mjs")).askFirst(item, actor, { add });   // v0.0.992: only what must be known first
}

/* ------------------------------------------------------------------ a condition's choices (the strip that shows them: condstrip.mjs) */
/** Pure: what a condition item lets you choose: { valued, chosen, own (its own end's words, "until it Stands"), dur (its default) }. */
export function condChoices(sys = {}) {
  const rules = itemRules(sys, "effect"), ends = itemEnds(sys);
  const chosen = rules.some(r => r.ruleType === "limits" && r.chosenWhenApplied);
  const offer = rules.find(r => r.ruleType === "grants" && r.action && r.actionAs === "offer")?.action?.name ?? "";
  const verb = offer ? offer.replace(/^(\w+)/, w => (/[sxz]$|sh$|ch$/.test(w) ? `${w}es` : `${w}s`)) : "";
  // no timed end of its own: its own end is offered first and is the default (Prone "until it Stands", Grabbed or Daunted "until removed")
  const own = ends.duration ? "" : (verb ? `until it ${verb}` : "until removed");
  const dur = ends.duration ? ({ endOfTurn: "eot", endOfEncounter: "encounter" }[ends.duration.until] ?? ends.duration.until) : "own";
  return { valued: !!sys.hasValue, optional: !!(sys.hasValue && sys.valueOptional), chosen, own, dur, rounds: Math.max(1, Number(ends.duration?.rounds) || 1) };
}
/** Pure: the book's shorthand for the footer ("Vulnerable 1 (EoT)", "Staggered (Round) (2 rounds)", "Prone"). */
const hasV = (st, ch) => ch.valued && !(ch.optional && !st.valued);   // v0.0.957: a value that can be left out is off until it is chosen
export function condShort(name, st, ch) {
  const typ = ch.chosen ? ` (${(chosenOptions().find(([k]) => k === st.x)?.[1]) ?? "Reactions"})` : "";
  const dur = st.dur === "eot" ? " (EoT)" : st.dur === "encounter" ? " (EoE)" : st.dur === "fading" ? " (Fading)" : st.dur === "rounds" ? ` (${roundsSaid(st.rounds)})` : st.dur === "sleep" ? " (until a Sleep)" : "";
  return `${name}${typ}${hasV(st, ch) ? ` ${st.value}` : ""}${dur}`.replace(`${name}${typ} ${st.value}`, `${name} ${st.value}${typ}`);
}
/** Pure: the choices as createEffect's overrides. "own": no duration (its own end, Prone's Stand). */
export function overOf(st, ch) {
  const over = {};
  if (hasV(st, ch)) over.value = st.value;
  if (ch.chosen) over.x = st.x;
  if (st.dur === "eot") over.duration = { until: "endOfTurn", rounds: 1 };
  else if (st.dur === "encounter") over.duration = { until: "endOfEncounter", rounds: 1 };
  else if (st.dur === "fading") over.duration = { until: "fading", rounds: st.value };
  else if (st.dur === "rounds") over.duration = { until: "rounds", rounds: st.rounds };
  else if (st.dur === "sleep") over.duration = { until: "sleep", rounds: 1 };
  else if (st.dur === "own") over.duration = { until: "", rounds: 1 };
  return over;
}

/** v0.0.316 (Lucas): who is the origin of this condition (Daunted of whom...)? The bar at the bottom: click its token. Resolves an actor uuid, or null. */
export async function askOrigin(item, actors = [], what = "") {
  const { pickBar } = await import("./pickbar.mjs");
  const mine = new Set(actors.flatMap(a => a?.getActiveTokens?.() ?? []).map(t => t.id));
  const toks = (canvas?.tokens?.placeables ?? []).filter(t => t.actor && !mine.has(t.id) && t.visible !== false);
  if (!toks.length) { ui.notifications.warn(`${item.name} needs an origin: no other token on the map.`); return null; }
  // v0.0.686 (the audit, B2; Lucas: the default, one question for every condition): no word per condition name
  const id = await pickBar({ icon: "fa-crosshairs", text: `<b>${esc(what || item.name)}</b> on ${esc(actors.map(a => a?.name).filter(Boolean).join(", "))}: caused by whom?`, options: toks.map(t => ({ id: t.id, label: t.name, token: t })) });
  if (!id || id === "done") return null;
  return toks.find(t => t.id === id)?.actor?.uuid ?? null;
}

/** Pure: the pool a Lingering deals to: its own, else the Save's (Bo/In: Vigor; Mi/Ap: Resolve). */
export const bleedPoolOf = st => st.pool || (st.attrs?.includes?.("mind") ? "M" : "B");
const BLEED_DICE = ["1", "2", "3", "1d4", "1d6", "1d8", "1d10"], BLEED_DCS = [13, 15, 17];
/** Pure: what a Lingering does, as a sentence. */
export function bleedWords(st, who = "it") {
  const own = who === "it" ? "its" : `${who}'s`, mind = st.attrs?.includes?.("mind"), sub = st.sub ? `${TWOD12.subtypes[st.sub] ?? st.sub} ` : "";
  return `At the end of each of ${own} turns, ${who} takes ${String(st.dmg ?? "").trim() || "\u2026"} ${sub}damage to ${bleedPoolOf(st) === "M" ? "Resolve" : "Vigor"}. A Shake Off ends it with a ${mind ? "Mind / Appeal" : "Body / Instinct"} Save against DC ${st.dc}.`;
}
/** Pure: Lingering's window (the compact pick window) from its state. v0.0.992 (Lucas's design C of apply-condition, with window A for what has no
 *  usual answer): what it does as the sentence, then every choice a button; other damage or another DC is typed. */
export function bleedModel(st, name = "") {
  const b = (row, k, l, on) => `<button type="button" class="ac-b" data-key="pick:${row}:${esc(k)}" data-row="${row}" data-k="${esc(k)}" aria-pressed="${!!on}">${l}</button>`;
  const line = (label, inner) => `<div class="ac-row"><span class="ac-l">${label}</span><div class="ac-opts">${inner}</div></div>`;
  const dmg = String(st.dmg ?? "").trim(), mind = !!st.attrs?.includes?.("mind"), dc = Number(st.dc);
  const html = `<div class="twod12-ac">`
    + line("Damage", BLEED_DICE.map(d => b("dmg", d, d, dmg === d)).join("") + `<input class="ac-in" type="text" data-field="dmg" data-key="dmg" value="${BLEED_DICE.includes(dmg) ? "" : esc(dmg)}" placeholder="other" aria-label="Other damage (a number or dice)">`)
    + line("Type", b("sub", "", "None", !st.sub) + Object.entries(TWOD12.subtypes).filter(([k]) => k).map(([k, l]) => b("sub", k, `${dtypeIcon(k)}${esc(l)}`, st.sub === k)).join(""))
    + line("Save", b("attrs", "bo/in", "Body / Instinct", !mind) + b("attrs", "mi/ap", "Mind / Appeal", mind))
    + line("DC", BLEED_DCS.map(d => b("dc", d, d, dc === d)).join("") + `<input class="ac-in" type="number" min="1" data-field="dc" data-key="dc" value="${BLEED_DCS.includes(dc) ? "" : esc(st.dc)}" placeholder="other" aria-label="Other DC">`)
    + line("Pool", b("pool", "", "The Save's", !st.pool) + b("pool", "B", "Vigor", st.pool === "B") + b("pool", "M", "Resolve", st.pool === "M")) + `</div>`;
  return { ask: true, name: `Lingering: ${name}`, qHtml: `<span class="bw-now">${esc(bleedWords(st, name || "it"))}</span>`, html, sections: [], complete: !!dmg, message: dmg ? bleedText(st) : "Write the damage.", confirm: "Apply" };
}
async function bleedWindow(item, actor) {
  const mom = itemRules(item.system, "effect").find(r => r.ruleType === "atMoment" && r.moment === "turnEnd" && r.does === "damage") ?? {};
  const st = { dmg: String(mom.dice ?? "1"), pool: mom.pool ?? "", sub: mom.subtype ?? "", attrs: ["body", "instinct"], dc: 13 };
  if (!globalThis.foundry?.applications?.api?.ApplicationV2) return st;
  const { pickWith } = await import("./pickwindow.mjs"), who = firstName(actor?.name ?? "");   // v0.0.625 (Lucas: "It looks bad with long names"): the first name
  const set = (k, v) => { if (k === "attrs") st.attrs = v === "mi/ap" ? ["mind", "appeal"] : ["body", "instinct"]; else if (k === "dc") st.dc = Math.max(1, Math.trunc(Number(v)) || 13); else st[k] = String(v).trim(); };
  return pickWith({
    title: `Lingering: ${who}`, ask: true, width: 380,
    model: () => bleedModel(st, who), pick: set, input: set,
    live: (field, value, el) => {
      const now = el?.querySelector?.(".bw-now"), go = el?.querySelector?.("[data-confirm]");
      if (now) now.textContent = bleedWords(st, who);
      if (go) go.disabled = !String(st.dmg ?? "").trim();
      if (field) for (const b of el?.querySelectorAll?.(`[data-row="${field}"]`) ?? []) b.setAttribute("aria-pressed", String(b.dataset.k === String(st[field])));
    },
    result: () => ({ ...st })
  });
}
