// v0.0.314 (pack AU, the conditions as items; book, Chapter 8): what the new conditions do on the map and in combat.
//   Frightened: the sight check behind its "whileSeen" rule (escalation.mjs effectOff); Dazed: the AP it takes now and at the next regain;
//   Bleed: its damage card at the end of each of the creature's turns; Grabbed: it ends when the holder goes Down.
// The pure parts are in condrules.mjs.
import { setSeenGate } from "./escalation.mjs";
import { dazeSplit, bleedOf, bleedPool, bleedText, needsOrigin, hasBleed } from "./condrules.mjs";
import { sysLine, sysCard } from "./sysmsg.mjs";
import { esc } from "./roll.mjs";
import { TWOD12 } from "./config.mjs";
const F = "twod12";
const tokenOf = a => a?.token?.object ?? a?.getActiveTokens?.()[0] ?? null;
const actorOf = d => (d?.documentName === "Actor" ? d : d?.actor ?? null);
const originActor = e => { try { return e?.origin ? actorOf(fromUuidSync(e.origin)) : null; } catch (err) { return null; } };
const fxList = a => (typeof a?.effects?.filter === "function" ? a.effects.filter(() => true) : []);   // a Collection (or a test's stand-in)
const valueOf = e => Math.max(1, Math.trunc(Number(e?.getFlag?.(F, "value"))) || 1);

/**
 * Does the creature see the effect's origin (Clear or Obscured to it, with Line of Effect)? No token on the map for either: yes (the rule works).
 * v0.0.315 (Lucas: "extremely slow when I move"): effectOff asks this for every effect read (Speed, rolls, the sheet...), many times while a token
 * moves; the answer is kept per pair of token positions, forgotten when walls, lights, tokens' statuses or the scene change, and after 2 seconds.
 */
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

/** Dazed N: the AP it takes when it lands (the rest waits for the next regain); with nothing left to take, it ends. */
async function dazeOnApply(effect) {
  const actor = effect.parent;
  if (!actor || effect.disabled || !effect.getFlag(F, "loseAp")) return;
  const C = await import("./combat.mjs");
  const c = game.combat?.started ? C.combatantOf(actor, game.combat) : null;
  const v = valueOf(effect), name = esc(c?.name ?? actor.name);
  if (!c) {
    await ChatMessage.create({ content: sysLine("fa-star-half-stroke", `<b>${name}</b> is ${esc(effect.name)}, out of combat: no AP to lose. It ends.`) });
    return effect.delete();
  }
  const { now, rest } = dazeSplit(C.getAP(c), v);
  if (now) await C.setAP(c, C.getAP(c) - now, `${effect.name}`, { kind: "lose" });   // v0.0.595: AP lost, not a Reaction (the X Turn tracker)
  await ChatMessage.create({ content: sysLine("fa-star-half-stroke", `<b>${name}</b> is ${esc(effect.name)}: loses <b>${now} AP</b> now${rest ? `, and ${rest} from the AP it regains at the end of its turn` : ""}.`) });
  if (rest) await effect.setFlag(F, "dazeRest", rest);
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
/** Lingering (the key stays bleed; v0.0.414 the book's name): at the end of each of the creature's turns, its damage is rolled on a damage card targeting it (the Damage button applies it). */
// v0.0.427 (Lucas: Shake Off's "this turn" is the current turn, even if it's an ally's): onlyHalf: at the end of another creature's turn, only a
// Lingering a Shake Off halved (Tier 2) deals its half and ends
export async function bleedAtTurnEnd(actor, { onlyHalf = false } = {}) {
  const list = fxList(actor).filter(e => !e.disabled && (!onlyHalf || e.getFlag?.("twod12", "shakeHalf"))).map(e => [e, bleedOf(e)]).filter(([, b]) => b);
  if (!list.length) return;
  const { parseParts, rollParts } = await import("./inline.mjs");
  const tok = tokenOf(actor);
  for (const [e, b] of list) {
    const pool = bleedPool(b.pool, b.attrs);
    const parts = parseParts(`[${pool === "M" ? "R" : "V"}] ${b.dmg}${b.sub ? ` ${b.sub}` : ""}`);
    if (!parts.damage.length) continue;
    const { comps, rolls } = await rollParts(parts.damage, false);
    // v0.0.414 (book, Shake Off): a Tier 2 halves this turn's damage, then the Lingering ends
    // v0.0.440 (Lucas, checklist: "1 is rounding to 0, intended?"; book, Chapter 1, Rounding: round up by default): the half of the whole
    // damage, rounded up (1 deals 1), taken off its last parts
    const half = !!e.getFlag?.("twod12", "shakeHalf");
    if (half) halveComps(comps);
    // v0.0.315 (Lucas: the card was too long): the Save as one short line under the damage (no ↳ box), and no Lethal tag
    const attrs = (b.attrs?.length ? b.attrs : ["body", "instinct"]).map(a => (TWOD12.attributes[a] ?? a).slice(0, 2)).join("/");
    const note = half ? `<i class="fa-solid fa-droplet-slash" aria-hidden="true"></i> Halved (Shake Off, Tier 2): it ends now.` : `<i class="fa-solid fa-hand" aria-hidden="true"></i> Ends with Shake Off (1 AP) and a ${esc(attrs)} Save, DC ${b.dc || 13}.`;
    const { postCcDamage } = await import("./ccdamage.mjs");
    await postCcDamage({ actor: originActor(e), title: bleedText(b), groups: [{ tier: 0, comps, fx: [], riders: [] }], targets: tok ? [{ uuid: tok.document.uuid, name: tok.name, tier: 0, g: 0 }] : [], rolls, originUuid: e.origin ?? "", note, noNl: true });
    if (half) await e.delete();
  }
}

/**
 * v0.0.323 (PACK EFFECT-SHEET, Ends: "A Save", rolled at the end of their turn): a card for each such effect at the end of the creature's turn: the Save,
 * its DC (13, the origin's: 11 + its best Modifier, or a set number) and what each Tier does, with an "It ends" button. The Save itself is rolled by hand.
 */
export async function saveEndAtTurnEnd(actor) {
  const ATTR = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct", bodyinstinct: "the better of Body / Instinct", mindappeal: "the better of Mind / Appeal" };
  for (const e of fxList(actor).filter(x => !x.disabled)) {
    const s = e.getFlag?.(F, "saveEnd");
    if (!s?.on || s.when !== "eot") continue;
    let dc = 13;
    if (s.dc === "set") dc = Number(s.dcValue) || 13;
    else if (s.dc === "origin") { const o = originActor(e); const os = o?.system ?? {}; dc = 11 + Math.max(Number(os.powerMod ?? os.magicMod) || 0, Number(os.weaponMod) || 0, Number(os.signatureMod) || 0); }
    const t2 = s.t2 === "ends" || s.t2 === "eot" ? "Tier 2: it ends." : "Tier 2: nothing.";
    const lead = `${esc(ATTR[s.attr] ?? "Body")} Save, DC ${dc}`;
    const text = `Roll it: Tier 3 ends <b>${esc(e.name)}</b>. ${t2} Tier 1: nothing. <button type="button" data-twod12="fxEnd" data-fx="${esc(e.uuid)}">It ends</button>`;
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysCard({ title: `${esc(e.name)}: a Save to end it`, lead: `${esc(actor.name)}: ${lead}`, text }) });
  }
}

/** Grabbed (and any effect with the "endsWithOrigin" rule): it ends when its origin goes Down or Unconscious. */
// v0.0.582 (playtest 13: `ActiveEffect ... does not exist` from "twod12 | conditions"): a creature that dies gains Unconscious and Dead together,
// so this ran twice at once and the second call deleted the same Grabbed again. The effects being ended are held here; a second call skips them.
const ENDING = new Set();
export const endingNow = (ids, held = ENDING) => { const fresh = ids.filter(id => !held.has(id)); fresh.forEach(id => held.add(id)); return fresh; };
export async function endHeldBy(origin) {
  if (!origin?.uuid) return;
  const actors = new Set();
  for (const c of game.combat?.combatants ?? []) if (c.actor) actors.add(c.actor);
  for (const td of canvas?.scene?.tokens ?? []) if (td.actor) actors.add(td.actor);
  for (const a of actors) {
    const ids = endingNow(fxList(a).filter(e => e.getFlag?.(F, "endsWithOrigin") && e.origin === origin.uuid).map(e => e.id));
    if (!ids.length) continue;
    const names = ids.map(id => a.effects.get(id)?.name).filter(Boolean).join(", ");
    try {
      await a.deleteEmbeddedDocuments("ActiveEffect", ids);
      await ChatMessage.create({ content: sysLine("fa-hand", `<b>${esc(a.name)}</b>: ${esc(names)} ends (${esc(origin.name)} is Down).`) });
    } finally { ids.forEach(id => ENDING.delete(id)); }
  }
}

export function registerConditionRules() {
  seesOriginFn().then(setSeenGate).catch(e => console.warn("twod12 | Frightened's sight check", e));
  for (const h of ["createWall", "updateWall", "deleteWall", "createAmbientLight", "updateAmbientLight", "deleteAmbientLight", "updateScene", "canvasReady", "createActiveEffect", "deleteActiveEffect", "updateRegion", "createRegion", "deleteRegion"]) Hooks.on(h, forgetSeen);
  Hooks.on("createActiveEffect", async effect => {
    if (!game.user.isActiveGM) return;
    try {
      if (effect.getFlag(F, "loseAp")) await dazeOnApply(effect);
      if (effect.statuses?.has?.("unconscious") || effect.statuses?.has?.("dead")) await endHeldBy(effect.parent);
    } catch (e) { console.warn("twod12 | conditions", e); }
  });
  // Grabbed ends when its creature ends the Immobilized it brought (Break Free): the linked condition goes, the holder's grip goes with it
  Hooks.on("deleteActiveEffect", async (effect, options) => {
    if (!game.user.isActiveGM || options?.twod12Cascade) return;
    const pid = effect.getFlag?.(F, "linkedTo"), parent = pid ? effect.parent?.effects?.get?.(pid) : null;
    if (parent?.getFlag?.(F, "endsWithOrigin") && effect.statuses?.has?.("immobilized")) {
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
    if (ended?.actor) { try { await bleedAtTurnEnd(ended.actor); } catch (e) { console.warn("twod12 | Bleed", e); } }
    for (const c of combat.combatants) if (c.id !== prior?.combatantId && c.actor) { try { await bleedAtTurnEnd(c.actor, { onlyHalf: true }); } catch (e) { console.warn("twod12 | Shake Off", e); } }   // v0.0.427
    if (ended?.actor) { try { await saveEndAtTurnEnd(ended.actor); } catch (e) { console.warn("twod12 | Save ends", e); } }   // v0.0.323
  });
}

/**
 * v0.0.315 (Lucas): a condition put on from the token's HUD (no Action, so no origin): Frightened, Taunted and Grabbed ask who their origin is (a bar
 * at the bottom: click its token), Bleed asks its damage (a pick window). Resolves { origin: actor uuid | null, over: { bleed } } or null (cancelled).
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

/** v0.0.316 (Lucas): who is the origin of this condition (Frightened of whom...)? The bar at the bottom: click its token. Resolves an actor uuid, or null. */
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

/** Pure: Bleed's window (the pick window's model) from its state. */
export function bleedModel(st, name = "") {
  const sel = (field, opts, now) => `<select data-field="${field}">${opts.map(([k, l]) => `<option value="${esc(k)}"${k === now ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  const subs = [["", "No type"], ...Object.entries(TWOD12.subtypes).filter(([k]) => k)];
  return {
    name: "Lingering", sub: name, icon: "fa-droplet", stats: [["At the end of each turn", bleedText(st)]],
    sections: [
      { title: "Damage", sub: "Rolled at the end of each of its turns (a number or dice).", rows: [],
        html: `<div class="cw-attr bw-row"><span>Lingering</span><input type="text" data-field="dmg" value="${esc(st.dmg)}" placeholder="1d6"> ${sel("sub", subs, st.sub)} <span>Save DC</span><input type="number" min="1" data-field="dc" value="${esc(st.dc)}"></div>` },
      { title: "Save and pool", rows: [
        { key: "attrs", label: "Save", opts: [{ k: "bo/in", l: "Body / Instinct", on: st.attrs.includes("body") }, { k: "mi/ap", l: "Mind / Appeal", on: st.attrs.includes("mind") }] },
        { key: "pool", label: "Pool", opts: [{ k: "", l: "By the Save", on: !st.pool, tip: "Bo/In: Vigor; Mi/Ap: Resolve" }, { k: "B", l: "[V] Vigor", on: st.pool === "B" }, { k: "M", l: "[R] Resolve", on: st.pool === "M" }] }
      ] }
    ],
    complete: !!String(st.dmg ?? "").trim(), message: String(st.dmg ?? "").trim() ? bleedText(st) : "Write the damage.", confirm: "Apply"
  };
}
async function bleedWindow(item, actor) {
  const base = (item.system.settings ?? []).find(x => x.type === "bleed") ?? {};
  const st = { dmg: String(base.dmg ?? "1"), pool: base.dmgPool ?? "", sub: base.dmgSub ?? "", attrs: [...(base.attrs ?? ["body", "instinct"])], dc: Number(base.bleedDc) || 13 };
  if (!globalThis.foundry?.applications?.api?.ApplicationV2) return st;
  const { pickWith } = await import("./pickwindow.mjs");
  return pickWith({
    title: `Lingering: ${actor?.name ?? ""}`,
    compact: true,
    model: () => bleedModel(st, actor?.name ?? ""),
    pick: (row, k) => { if (row === "attrs") st.attrs = k === "mi/ap" ? ["mind", "appeal"] : ["body", "instinct"]; if (row === "pool") st.pool = k; },
    input: (field, value) => { if (field === "dmg") st.dmg = String(value).trim(); if (field === "sub") st.sub = value; if (field === "dc") st.dc = Math.max(1, Math.trunc(Number(value)) || 13); },
    live: (field, value, el) => {
      const ok = !!String(st.dmg ?? "").trim();
      const msg = el?.querySelector?.(".cw-msg"), btn = el?.querySelector?.("[data-confirm]");
      if (msg) msg.textContent = ok ? bleedText(st) : "Write the damage.";
      if (btn) btn.disabled = !ok;
    },
    result: () => ({ ...st })
  });
}
