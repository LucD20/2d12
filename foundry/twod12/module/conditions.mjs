// Pack 2 (v0.0.606, Effects Unification): condition & moment runtime hooks reading canonical `rules[]` and `ends` via `rulequery.mjs`.
//   - Sight gate for `gate.sees` (Daunted, etc.)
//   - Immediate AP loss (`ap` rule with `mode === "loseNow"`) + `dazeRest` at turn-end regain
//   - Turn-end Lingering damage (`moment` `turnEnd`/`damage`), plus turn-start Heal & Guard (`moment` `turnStart`/`heal`|`guard`)
//   - End-of-turn Save cards (`ends.save.when === "eot"`)
//   - Origin-state expiry (`ends.originState`: Down, Bloodied, Strained)
// The pure parts are in condrules.mjs & rulequery.mjs.
import { setSeenGate } from "./escalation.mjs";
import { dazeSplit, bleedOf, bleedPool, bleedText, needsOrigin, hasBleed } from "./condrules.mjs";
import { effectRules, effectEnds, itemRules } from "./rulequery.mjs";
import { evalFormula, refValues } from "./fxrules.mjs";
import { sysLine, sysCard } from "./sysmsg.mjs";
import { esc } from "./roll.mjs";
import { TWOD12 } from "./config.mjs";
import { deleteEffects, firstName } from "./util.mjs";   // v0.0.614: only the effects still there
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

/** `ap` rule with `mode === "loseNow"` (Dazed N): loses AP immediately, remainder carries to next regain; with nothing left to take, it ends. */
async function dazeOnApply(effect) {
  const actor = effect.parent;
  if (!actor || effect.disabled) return;
  const apRule = effectRules(effect).find(r => r.kind === "ap" && r.mode === "loseNow");
  if (!apRule) return;
  const C = await import("./combat.mjs");
  const c = game.combat?.started ? C.combatantOf(actor, game.combat) : null;
  const amt = Math.max(1, Math.trunc(Number(evalFormula(apRule.amount, { origin: refValues(originActor(effect) ?? actor), target: refValues(actor) }).value) || 1));
  const v = apRule.byValue ? amt * valueOf(effect) : amt;
  const name = esc(c?.name ?? actor.name);
  if (!c) {
    await ChatMessage.create({ content: sysLine("fa-star-half-stroke", `<b>${name}</b> is ${esc(effect.name)}, out of combat: no AP to lose. It ends.`) });
    return effect.delete();
  }
  const { now, rest } = dazeSplit(C.getAP(c), v);
  if (now) await C.setAP(c, C.getAP(c) - now, `${effect.name}`, { kind: "lose" });   // v0.0.595: AP lost, not a Reaction (the X Turn tracker)
  await ChatMessage.create({ content: sysLine("fa-star-half-stroke", `<b>${name}</b> is ${esc(effect.name)}: loses <b>${now} AP</b> now${rest && apRule.carryToRegain ? `, and ${rest} from the AP it regains at the end of its turn` : ""}.`) });
  if (rest && apRule.carryToRegain) await effect.setFlag(F, "dazeRest", rest);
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
    await ChatMessage.create({ content: sysLine("fa-star-half-stroke", `<b>${esc(c.name)}</b>: ${esc(e.name)} takes <b>${take} AP</b> of the AP it just regained, then ends.`) });
    await e.delete();
  }
}

/** Pure (v0.0.440): halves damage parts in place: their sum becomes half of it, rounded up (book, Rounding), the cut taken from the last parts first. */
export function halveComps(comps) {
  const sum = comps.reduce((t, c) => t + (Number(c.total) || 0), 0);
  let cut = sum - Math.ceil(sum / 2);
  for (let i = comps.length - 1; i >= 0 && cut > 0; i--) { const v = Number(comps[i].total) || 0, k = Math.min(v, cut); comps[i].total = v - k; cut -= k; }
  return comps;
}
/** Lingering (the key stays bleed; v0.0.414 the book's name): at the end of each of the creature's turns, its damage is rolled on a damage card targeting it. */
export async function bleedAtTurnEnd(actor, { onlyHalf = false, logAt = null } = {}) {
  const list = fxList(actor).filter(e => !e.disabled && (!onlyHalf || e.getFlag?.("twod12", "shakeHalf"))).map(e => [e, bleedOf(e)]).filter(([, b]) => b);
  if (!list.length) return;
  const { parseParts, rollParts } = await import("./inline.mjs");
  const tok = tokenOf(actor);
  for (const [e, b] of list) {
    const pool = bleedPool(b.pool, b.attrs);
    const parts = parseParts(`[${pool === "M" ? "R" : "V"}] ${b.dmg}${b.sub ? ` ${b.sub}` : ""}`);
    if (!parts.damage.length) continue;
    const { comps, rolls } = await rollParts(parts.damage, false);
    const half = !!e.getFlag?.("twod12", "shakeHalf");
    if (half) halveComps(comps);
    const note = half ? `<i class="fa-solid fa-droplet-slash" aria-hidden="true"></i> Halved (Shake Off, Tier 2): it ends now.` : "";   // v0.0.613 (playtest 24, M2: Lucas, remove "Ends with Shake Off ... Save, DC 13.")
    const { postCcDamage } = await import("./ccdamage.mjs");
    await postCcDamage({ actor: originActor(e), title: bleedText(b), groups: [{ tier: 0, comps, fx: [], riders: [] }], targets: tok ? [{ uuid: tok.document.uuid, name: tok.name, tier: 0, g: 0 }] : [], rolls, originUuid: e.origin ?? "", note, noNl: true, traits: e.getFlag?.("twod12", "srcTraits") ?? [], logAt });   // v0.0.612: the traits of the Action that gave it (Unburnt: your own [Fire, Spell] Lingering)
    if (half) await e.delete();
  }
}

/**
 * Ends: "A Save" rolled at the end of their turn (`ends.save.when === "eot"`): posts a Save card with an "It ends" button.
 */
export async function saveEndAtTurnEnd(actor) {
  const ATTR = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct", bodyinstinct: "the better of Body / Instinct", mindappeal: "the better of Mind / Appeal" };
  for (const e of fxList(actor).filter(x => !x.disabled)) {
    const s = effectEnds(e).save;
    if (!s?.on || s.when !== "eot") continue;
    let dc = 13;
    if (s.dc === "set") dc = Number(s.dcValue) || 13;
    else if (s.dc === "origin") { const o = originActor(e); const os = o?.system ?? {}; dc = 11 + Math.max(Number(os.powerMod ?? os.magicMod) || 0, Number(os.weaponMod) || 0, Number(os.signatureMod) || 0); }
    const t2 = s.t2 === "ends" || s.t2 === "eot" ? "Tier 2: it ends." : s.t2 === "halfEnd" ? "Tier 2: halved and ends this turn." : "Tier 2: nothing.";
    const lead = `${esc(ATTR[s.attr] ?? "Body")} Save, DC ${dc}`;
    const text = `Roll it: Tier 3 ends <b>${esc(e.name)}</b>. ${t2} Tier 1: nothing. <button type="button" data-twod12="fxEnd" data-fx="${esc(e.uuid)}">It ends</button>`;
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysCard({ title: `${esc(e.name)}: a Save to end it`, lead: `${esc(actor.name)}: ${lead}`, text }) });
  }
}

/** Effects with `ends.originState` matching `state` ("down" | "bloodied" | "strained"): end when their origin enters that state. */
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
      const os = effectEnds(e).originState;
      return os.on && os.states.includes(st);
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
      if (effectRules(effect).some(r => r.kind === "ap" && r.mode === "loseNow")) await dazeOnApply(effect);
      if (effect.statuses?.has?.("unconscious") || effect.statuses?.has?.("dead")) await endHeldBy(effect.parent, "down");
    } catch (e) { console.warn("twod12 | conditions", e); }
  });
  // Grabbed ends when its creature ends the Immobilized it brought (Break Free): the linked condition goes, the holder's grip goes with it
  Hooks.on("deleteActiveEffect", async (effect, options) => {
    if (!game.user.isActiveGM || options?.twod12Cascade) return;
    const pid = effect.getFlag?.(F, "linkedTo"), parent = pid ? effect.parent?.effects?.get?.(pid) : null;
    const isHolder = parent && (effectRules(parent).some(r => r.kind === "core" && r.behavior === "heldInReach") || effectEnds(parent).originState.on);
    const isImmob = effectRules(effect).some(r => r.kind === "core" && r.behavior === "forcedMoveLock") || effect.statuses?.has?.("immobilized");
    if (isHolder && isImmob) {
      if (!effect.parent?.effects?.has?.(pid)) return;
      try {
        await parent.delete();
        await ChatMessage.create({ content: sysLine("fa-hand", `<b>${esc(effect.parent.name)}</b> is no longer Immobilized: ${esc(parent.name)} ends.`) });
      } catch (e) { if (!/does not exist/i.test(String(e?.message ?? e))) console.warn("twod12 | Grabbed", e); }
    }
  });
  Hooks.on("combatTurnChange", async (combat, prior) => {
    if (!game.user.isActiveGM) return;
    const ended = combat.combatants.get(prior?.combatantId);
    // v0.0.631 (playtest 25, B6: "Sylwen takes 2 Vigor" written in the next creature's turn): the tick's log line goes in the turn that ended
    const logAt = ended && prior ? { r: prior.round, t: prior.turn, own: { id: ended.tokenId ?? ended.actorId ?? "", name: (await import("./enclog.mjs")).cleanCreatureName(ended.token?.name ?? ended.name ?? "") } } : null;
    if (ended?.actor) { try { await bleedAtTurnEnd(ended.actor, { logAt }); } catch (e) { console.warn("twod12 | Bleed", e); } }
    for (const c of combat.combatants) if (c.id !== prior?.combatantId && c.actor) { try { await bleedAtTurnEnd(c.actor, { onlyHalf: true }); } catch (e) { console.warn("twod12 | Shake Off", e); } }   // v0.0.427
    if (ended?.actor) { try { await saveEndAtTurnEnd(ended.actor); } catch (e) { console.warn("twod12 | Save ends", e); } }   // v0.0.323
  });
}

/**
 * v0.0.315 (Lucas): a condition put on from the token's HUD (no Action, so no origin): Daunted, Taunted and Grabbed ask who their origin is,
 * Lingering asks its damage (a pick window). Resolves { origin: actor uuid | null, over: { bleed } } or null (cancelled).
 */
export async function askApply(item, actor) {
  const out = { origin: null, over: {} };
  const sys = item?.system ?? {};
  if (needsOrigin(sys)) {
    out.origin = await askOrigin(item, [actor]);
    if (!out.origin) return null;
  }
  if (hasBleed(sys)) {
    const b = await bleedWindow(item, actor);
    if (!b) return null;
    out.over.bleed = b;
  }
  return out;
}

/** v0.0.316 (Lucas): who is the origin of this condition (Daunted of whom...)? The bar at the bottom: click its token. Resolves an actor uuid, or null. */
export async function askOrigin(item, actors = []) {
  const { pickBar } = await import("./pickbar.mjs");
  const mine = new Set(actors.flatMap(a => a?.getActiveTokens?.() ?? []).map(t => t.id));
  const toks = (canvas?.tokens?.placeables ?? []).filter(t => t.actor && !mine.has(t.id) && t.visible !== false);
  if (!toks.length) { ui.notifications.warn(`${item.name} needs an origin: no other token on the map.`); return null; }
  const word = { Daunted: "of whom", Frightened: "of whom", Taunted: "by whom", Grabbed: "held by whom" }[item.name] ?? "from whom";
  const id = await pickBar({ icon: "fa-crosshairs", text: `<b>${esc(item.name)}</b> on ${esc(actors.map(a => a?.name).filter(Boolean).join(", "))}: ${word}?`, options: toks.map(t => ({ id: t.id, label: t.name, token: t })) });
  if (!id || id === "done") return null;
  return toks.find(t => t.id === id)?.actor?.uuid ?? null;
}

/** Pure: the pool a Lingering deals to: its own, else the Save's (Bo/In: Vigor; Mi/Ap: Resolve). */
export const bleedPoolOf = st => st.pool || (st.attrs?.includes?.("mind") ? "M" : "B");
const poolWord = p => (p === "M" ? "[R] Resolve" : "[V] Vigor");
/** Pure: Bleed's window (the pick window's model) from its state. v0.0.621 (Lucas picked mockup lingering-window A): the rule written as a
 *  sentence with its five inputs as blanks; the footer keeps the book's shorthand. */
export function bleedModel(st, name = "") {
  const opt = (k, l, now) => `<option value="${esc(k)}"${k === now ? " selected" : ""}>${esc(l)}</option>`;
  const subs = [["", "(no type)"], ...Object.entries(TWOD12.subtypes).filter(([k]) => k)];
  const who = esc(name || "it");
  const saveNow = st.attrs?.includes?.("mind") ? "mi/ap" : "bo/in";
  const auto = st.pool ? "" : ` (${poolWord(bleedPoolOf(st))})`;
  const html = `<p class="bw-sent">At the end of each of its turns, ${who} takes <span class="nw"><input type="text" data-field="dmg" value="${esc(st.dmg)}" placeholder="1d6" aria-label="Damage (a number or dice)"> <select data-field="sub" aria-label="Damage type">${subs.map(([k, l]) => opt(k, l, st.sub)).join("")}</select> damage</span> to <span class="nw"><select data-field="pool" aria-label="Pool">${opt("", "the Save's pool", st.pool)}${opt("B", "[V] Vigor", st.pool)}${opt("M", "[R] Resolve", st.pool)}</select><span class="bw-auto">${esc(auto)}</span>.</span></p>`
    + `<p class="bw-sent">A Shake Off ends it with a <select data-field="attrs" aria-label="Save">${opt("bo/in", "Body / Instinct", saveNow)}${opt("mi/ap", "Mind / Appeal", saveNow)}</select> <span class="nw">Save against DC <input type="number" min="1" data-field="dc" value="${esc(st.dc)}" aria-label="Save DC">.</span></p>`;
  return {
    name: "Lingering", sub: name, icon: "fa-droplet",
    sections: [{ title: "", rows: [], html }],
    complete: !!String(st.dmg ?? "").trim(), message: String(st.dmg ?? "").trim() ? bleedText(st) : "Write the damage.", confirm: "Apply"
  };
}
async function bleedWindow(item, actor) {
  const mom = itemRules(item.system, "effect").find(r => r.kind === "moment" && r.trigger === "turnEnd" && r.do === "damage") ?? {};
  const st = { dmg: String(mom.dmg ?? "1"), pool: mom.pool ?? "", sub: mom.sub ?? "", attrs: ["body", "instinct"], dc: 13 };
  if (!globalThis.foundry?.applications?.api?.ApplicationV2) return st;
  const { pickWith } = await import("./pickwindow.mjs");
  return pickWith({
    title: `Lingering: ${firstName(actor?.name ?? "")}`,   // v0.0.625 (Lucas, lingering-sentence: "It looks bad with long names"): the first name
    compact: true,
    model: () => bleedModel(st, firstName(actor?.name ?? "")),
    input: (field, value) => {
      if (field === "dmg") st.dmg = String(value).trim(); if (field === "sub") st.sub = value; if (field === "dc") st.dc = Math.max(1, Math.trunc(Number(value)) || 13);
      if (field === "attrs") st.attrs = value === "mi/ap" ? ["mind", "appeal"] : ["body", "instinct"]; if (field === "pool") st.pool = value;
    },
    live: (field, value, el) => {
      const ok = !!String(st.dmg ?? "").trim();
      const msg = el?.querySelector?.(".cw-msg"), btn = el?.querySelector?.("[data-confirm]"), auto = el?.querySelector?.(".bw-auto");
      if (auto) auto.textContent = st.pool ? "" : ` (${poolWord(bleedPoolOf(st))})`;
      if (msg) msg.textContent = ok ? bleedText(st) : "Write the damage.";
      if (btn) btn.disabled = !ok;
    },
    result: () => ({ ...st })
  });
}
