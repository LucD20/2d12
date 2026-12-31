// v0.0.327 PACK ZONE: what an area does to the creatures inside, for a Zone (an effect placed on the map: a Region with flags.twod12.zone) and an Aura
// (the squares around its creature), with one set of rows (fxrules.mjs normInside): Carries an Effect (zone.mjs and aura.mjs, as before), Heals,
// Hazard [HT] and Difficult Terrain (here), and a Zone's Ends (the encounter, its origin going Down, "Someone uses an Action").
// Each row has its own Who, judged from the origin's side (a neutral counts as an enemy) and "self" (the origin, or the Aura's creature).
// The rules: Chapter 3 (Areas, Aura, Hazardous Terrain: one hit per turn-cycle, whatever the patterns (v0.0.431; Movement was once per Movement); Difficult Terrain),
// Chapter 4 (Heal: the creature chooses which damage, the Heal window), Chapter 2 (a duration in rounds counts down at its slot).
import { zonesAuto } from "./autolevel.mjs";   // v0.1.54
import { turnEnder, atTurnEnd } from "./turnend.mjs";   // v0.0.984: whose turn ended
import { rowTargetTerms, insideFor, rowReaches, htPatterns, otDirections, evalFormula, refValues, zoneSentence, zoneEndsSentence, plainText, normEnds, zoneRows, htMayHit, entered, replaceWhole } from "./fxrules.mjs";
import { turnAt } from "./places.mjs";   // v0.1.21: the turn, whatever its index in the order now
export { zoneRows, htMayHit, entered };
import { tokenCells } from "./template.mjs";
import { auraCells } from "./aura.mjs";
import { tokenDistance } from "./light.mjs";
import { segmentHitsRect } from "./cover.mjs";
import { isLeanMove } from "./lean.mjs";
import { rulesOfType, flagOf, numberOf, areaTargetFits } from "./rulequery.mjs";
import { setGroundGate } from "./escalation.mjs";
import { lineSteps } from "./linearea.mjs";
import { moveKind, isReposition } from "./moveops.mjs";   // v0.0.834: the kind of a move
const F = "twod12";
const key = c => `${c.i},${c.j}`;
const actorOf = uuid => { try { const d = uuid ? fromUuidSync(uuid) : null; return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { return null; } };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ------------------------------------------------------------------ the areas of a scene */
let cache = null, cacheAt = 0;
/** v0.0.750 (stage 5): an area's rows (a list, fxrules.mjs normRow) and its Hazard row (the first; null: none). */
const withRows = (o, rows) => Object.assign(o, { rows, ht: rows.find(r => r.row === "hazardousTerrain") ?? null });
/** The rows of one kind of an area. */
export const rowsOf = (area, kind) => (area?.rows ?? []).filter(r => r.row === kind);
/** Every area of the scene with rows that work here: [{ key, kind, name, cells: Set, rows, ht, originUuid, od, bearerId, region }]. Cached a moment (the movement cost asks often). */
export function areasNow(scene = globalThis.canvas?.scene, { fresh = false } = {}) {
  const now = Date.now();
  if (!fresh && cache && cache.scene === scene && now - cacheAt < 400) return cache.list;
  const list = [];
  try {
    for (const r of scene?.regions ?? []) {
      const z = r.getFlag?.(F, "zone");
      if (!z) continue;
      list.push(withRows({ key: `z|${r.id}`, kind: "zone", name: z.name ?? "Zone", cells: new Set(z.cells ?? []), originUuid: z.originUuid ?? "", od: Number(z.originDisposition ?? 1), region: r, zone: z }, zoneRows(z)));
    }
    for (const t of globalThis.canvas?.tokens?.placeables ?? []) {
      if (!t.actor) continue;
      for (const { rule: r, effect: e, index: i, cause } of rulesOfType(t.actor, "aura")) {
        if (flagOf(e, "auraFrom")) continue;
        const rows = insideFor(r.inside, cause, t.actor.uuid).filter(x => x.row !== "givesEffect");   // v0.0.744: a row's `when` against its Effect's cause
        if (!rows.length) continue;
        const o = actorOf(e.origin) ?? t.actor;
        const size = Math.max(1, numberOf(r.size || "1", { actor: t.actor, effect: e, origin: o, fallback: 1 }));
        const cells = auraCells(t, size, canvas.grid.size, tokenDistance);
        list.push(withRows({ key: `a|${t.actor.uuid}|${e.id}|${i}`, kind: "aura", name: String(e.name ?? "Aura"), cells: new Set(cells.map(c => key(canvas.grid.getOffset(c)))), originUuid: t.actor.uuid, od: Number(t.document.disposition ?? 0), bearerId: t.id }, rows));
      }
    }
  } catch (e) { console.warn("twod12 | areas", e); }
  cache = { scene, list }; cacheAt = now;
  return list;
}
export const forgetAreas = () => { cache = null; };
/** Pure: is a token (its cells) in an area? */
export const isIn = (area, cells) => (cells ?? []).some(c => area.cells.has(key(c)));
/** Pure: does a row of this area reach this creature? (its side from the origin's; the origin itself only through "self") */
export const reaches = (area, row, tokenDoc) => rowReaches(row, { originDisposition: area.od, disposition: tokenDoc?.disposition ?? 0, isOrigin: !!tokenDoc?.actor && (tokenDoc.actor.uuid === area.originUuid || tokenDoc.id === area.bearerId) }) && rowFits(area, row, tokenDoc);
/** v0.0.887 (Ashfall: "[OT: Obscured] for every creature that has no Fire Resistance or Fire Immunity"): a row's terms about the creature (target:…), read for it. */
const rowFits = (area, row, tokenDoc) => areaTargetFits(rowTargetTerms(row), tokenDoc?.actor ?? null, area.zone?.cause ?? area.cause ?? null, area.originUuid);

export const HT_PATTERNS = { entering: "Entering", turn: "Turn", movement: "Movement" };
/** "entering+turn", "Entering, Turn", "yes"... -> ["entering", "turn"]. Empty or "yes": the default, Entering and Turn. */
export function parsePatterns(v) {
  const s = String(v ?? "").toLowerCase();
  const list = Object.keys(HT_PATTERNS).filter(k => s.includes(k));
  return list.length ? list : (/^(no|false|0|off)$/.test(s.trim()) ? [] : ["entering", "turn"]);
}
export const patternText = list => (list?.length ? list : ["entering", "turn"]).map(k => HT_PATTERNS[k]).join(", ");

/** Is any of these squares inside an active Hazardous Terrain Zone/Aura of the scene? Reposition can't move a creature into one they aren't already in
 *  (from: the squares they stand in, the audit's F1-008: an area that holds one of them doesn't count). */
export function hazardIn(cells, scene = globalThis.canvas?.scene, from = []) {
  try {
    if (areasNow(scene).some(a => a.ht && isIn(a, cells) && !isIn(a, from))) return true;
    // Fallback for any legacy region carrying flags.twod12.ht directly (e.g. unit test mocks)
    return (scene?.regions ?? []).some(r => {
      const ht = r.getFlag?.(F, "ht");
      if (!ht) return false;
      const set = new Set(ht.cells ?? []);
      return (cells ?? []).some(c => set.has(key(c))) && !(from ?? []).some(c => set.has(key(c)));
    });
  } catch (e) { return false; }
}

/* ------------------------------------------------------------------ Difficult Terrain (one side only: the movement cost asks, per creature) */
/** Are these squares Difficult Terrain for this creature because of an area's Difficult Terrain row? (move.mjs hardStep; Forced Movement doesn't ask) */
export function areaDifficult(tokenDoc, cells) {
  try { return areasNow(tokenDoc?.parent ?? globalThis.canvas?.scene).some(a => isIn(a, cells) && rowsOf(a, "difficultTerrain").some(row => reaches(a, row, tokenDoc))); } catch (e) { return false; }
}

/* ------------------------------------------------------------------ Solid ground (v0.0.788; the book, Chapter 3, Solid Ground) */
// "You are not on solid ground while flying, swimming, climbing, or standing on a creature or on an area that says so." Foundry's movement action
// (Fly, Swim, Climb: senses.mjs's off-ground list) and the areas with a notSolidGround row that reach the creature say no; standing on a creature
// is the GM's (the fact can't see it). Set as escalation.mjs's ground gate by registerAreaHooks (rulequery.mjs creatureView reads it: self:solid-ground).
const OFF_GROUND = new Set(["fly", "swim", "climb"]);
/** Pure: on solid ground? movement: the token's movement action; inNotSolid: an area's notSolidGround row reaches it. */
export const solidGroundFrom = ({ movement = "walk", inNotSolid = false } = {}) => !OFF_GROUND.has(String(movement ?? "walk")) && !inNotSolid;
let groundBusy = false;
/** A creature on the map: true / false; null with no token (or while the areas are being read: an Aura's own `when` asking it). */
export function solidGroundOf(actor) {
  const tok = actor?.token?.object ?? actor?.getActiveTokens?.()[0] ?? null, td = tok?.document ?? null;
  if (!td || groundBusy) return null;
  groundBusy = true;
  try {
    const cells = tokenCells(td);
    const inNotSolid = areasNow(td.parent ?? globalThis.canvas?.scene).some(a => isIn(a, cells) && rowsOf(a, "notSolidGround").some(row => reaches(a, row, td)));
    return solidGroundFrom({ movement: td.movementAction ?? "walk", inNotSolid });
  } catch (e) { return null; } finally { groundBusy = false; }
}

/* ------------------------------------------------------------------ Obscuring Terrain [OT] (Chapter 3: Sight only; In, Out, Through) */
/** Pure: does an [OT] area row obscure Sight between observer and target?
 *  In: target is inside the area (whether observer is outside or inside).
 *  Out: observer is inside and target is outside.
 *  Through: both are outside and the center-to-center segment passes through the interior of an area square (corner/edge touch doesn't count). */
export function obscuringHit(area, row, { obsCells = [], tgtCells = [], obsCenter = null, tgtCenter = null, gs = 100 } = {}) {
  const dirs = new Set(otDirections(row));
  const obsIn = isIn(area, obsCells), tgtIn = isIn(area, tgtCells);
  if (tgtIn && dirs.has("in")) return true;
  if (obsIn && !tgtIn && dirs.has("out")) return true;
  if (!obsIn && !tgtIn && dirs.has("through") && obsCenter && tgtCenter) {
    const eps = Math.max(1, gs * 0.02);
    for (const k of area.cells ?? []) {
      const [i, j] = String(k).split(",").map(Number);
      if (!Number.isFinite(i) || !Number.isFinite(j)) continue;
      if (segmentHitsRect(obsCenter, tgtCenter, { x: j * gs + eps, y: i * gs + eps, w: gs - 2 * eps, h: gs - 2 * eps })) return true;
    }
  }
  return false;
}
/** Worst [OT] level affecting observer's Sight toward target on the scene: { level: "obscured" | "hidden", name } or null. */
export function obscuringBetween(observer, target, scene = observer?.scene ?? target?.scene ?? globalThis.canvas?.scene) {
  try {
    if (!observer || !target || !scene) return null;
    const areas = areasNow(scene);
    if (!areas.some(a => rowsOf(a, "obscuringTerrain").length)) return null;
    const gs = Number(globalThis.canvas?.grid?.size) || Number(scene?.grid?.size) || 100;
    const cellsOf = tok => {
      const td = tok.document ?? tok;
      try { const c = tokenCells(td); if (c?.length) return c; } catch (e) { /* test mock without canvas.grid */ }
      const x = Number(td.x ?? tok.x ?? 0), y = Number(td.y ?? tok.y ?? 0);
      const w = Math.max(1, Math.round(Number(td.width ?? 1))), h = Math.max(1, Math.round(Number(td.height ?? 1)));
      const out = [], i0 = Math.floor(y / gs), j0 = Math.floor(x / gs);
      for (let di = 0; di < h; di++) for (let dj = 0; dj < w; dj++) out.push({ i: i0 + di, j: j0 + dj });
      return out;
    };
    const centerOf = tok => {
      if (tok.center && Number.isFinite(tok.center.x) && Number.isFinite(tok.center.y)) return tok.center;
      const td = tok.document ?? tok;
      const x = Number(td.x ?? tok.x ?? 0), y = Number(td.y ?? tok.y ?? 0);
      const w = (Number(td.width ?? 1) || 1) * gs, h = (Number(td.height ?? 1) || 1) * gs;
      return { x: x + w / 2, y: y + h / 2 };
    };
    const obsDoc = observer.document ?? observer, obsCells = cellsOf(observer), tgtCells = cellsOf(target);
    const obsCenter = centerOf(observer), tgtCenter = centerOf(target);
    let worst = null;
    for (const a of areas) {
      for (const row of rowsOf(a, "obscuringTerrain")) {
        if (!reaches(a, row, obsDoc)) continue;
        if (!obscuringHit(a, row, { obsCells, tgtCells, obsCenter, tgtCenter, gs })) continue;
        if (row.level === "hidden") return { level: "hidden", name: a.name };
        worst ??= { level: "obscured", name: a.name };
      }
    }
    return worst;
  } catch (e) { return null; }
}

/* ------------------------------------------------------------------ Heals & Guard (the start of each of their turns inside) */
/** v0.1.54: the areas that would heal or guard it at the start of its turn: their names. */
export const healsAtStart = td => (td?.actor ? [...new Set(areasNow(td.parent, { fresh: true }).filter(a => isIn(a, tokenCells(td)) && [...rowsOf(a, "heals"), ...rowsOf(a, "gainsGuard")].some(r => reaches(a, r, td))).map(a => a.name))] : []);
/** The start of a creature's turn: each area it is in heals it or grants Guard (rolled for it, said in the chat). */
export async function healAtTurnStart(combatant) {
  const td = combatant?.token, actor = td?.actor;
  if (!td || !actor) return 0;
  const cells = tokenCells(td);
  let n = 0;
  for (const a of areasNow(td.parent, { fresh: true })) for (const heal of rowsOf(a, "heals")) {
    if (!isIn(a, cells) || !reaches(a, heal, td)) continue;
    const o = actorOf(a.originUuid) ?? actor, f = evalFormula(String(heal.amount), { origin: refValues(o), target: refValues(actor) }, { dice: true });
    if (!f.ok || !String(f.value).trim()) continue;
    const roll = await (await import("./explode.mjs")).bookRoll(String(f.value)).evaluate();   // v0.0.407: a die written with ! explodes
    try { const { showDice } = await import("./roll.mjs"); await showDice([roll]); } catch (e) { /* no dice */ }
    const { sysLine } = await import("./sysmsg.mjs");
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-hand-holding-medical", `<b>${esc(a.name)}</b>: <b>${esc(actor.name)}</b> heals <b>${roll.total}</b> (${esc(heal.amount)}) at the start of their turn.`, "zoneheal") });
    const { promptHeal } = await import("./healwin.mjs");
    await promptHeal(actor, roll.total, { source: a.name, lead: `${a.name}: ${roll.total} healing` });
    n++;
  }
  // v0.0.409 (pack F2, Consecrated Ground): an area's Guard at the start of the creature's turn (the higher Guard kept, Chapter 4)
  for (const a of areasNow(td.parent, { fresh: true })) for (const guard of rowsOf(a, "gainsGuard")) {
    if (!isIn(a, cells) || !reaches(a, guard, td)) continue;
    const o = actorOf(a.originUuid) ?? actor, f = evalFormula(String(guard.amount), { origin: refValues(o), target: refValues(actor) }, { dice: true });
    if (!f.ok || !String(f.value).trim()) continue;
    const roll = await (await import("./explode.mjs")).bookRoll(String(f.value)).evaluate();
    const now = Number(actor.system?.guard) || 0, next = Math.max(now, roll.total);
    if (roll.total > 0) { const { grantGuardEffect } = await import("./effects.mjs"); await grantGuardEffect(actor, roll.total, { name: a.name, originUuid: a.originUuid ?? null }); }
    const { sysLine } = await import("./sysmsg.mjs");
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-shield-heart", `<b>${esc(a.name)}</b>: <b>${esc(actor.name)}</b> ${next > now ? `gains <b>Guard ${next}</b>` : `keeps Guard ${now} (the higher)`} at the start of its turn.`, "fxm") });
    n++;
  }
  return n;
}

/* ------------------------------------------------------------------ Hazard [HT] (Chapter 3) */
/** v0.0.613 (playtest 24, B8; rule R1: "a dead creature isn't a target of an area, and Hazardous Terrain doesn't affect it"): a creature out of the
 *  fight: its combatant marked Defeated, the Dead status, or an NPC at 0 that isn't Unconscious (it counts as dead: move.mjs deadTok). A PC at 0
 *  (Dying, Desperate, Shattered) is still a creature an area affects. Pure on a Token or a TokenDocument. */
export const deadForArea = t => {
  const a = t?.actor;
  return !!(t?.combatant?.isDefeated || t?.document?.combatant?.isDefeated || a?.statuses?.has?.("dead") || (a?.type === "npc" && a?.system?.atZero && !a?.statuses?.has?.("unconscious")));
};
/** v0.0.613 (R3: "an [HT] area is one Hazardous Terrain, not one per square"): the hit an area last gave a creature, keyed by the AREA (a Zone's
 *  Region, an Aura's effect), never by a square. Kept here at once, before the flag is written, so two moments at the same time (the area
 *  appearing and a movement; a movement and its undo) can't both hit. */
const claimed = new Map();   // `${actor uuid}|${area key}` -> [round, turn]
/** Pure: may this area hit the creature now? the last hits recorded (the flag's, the claim's), the combat's round and turn, the creature's index. */
export const htClaimOk = (lasts, now) => (lasts ?? []).every(at => htMayHit("", at, now));
async function claimHit(actor, area, c, own) {
  const k = `${actor.uuid}|${area.key}`, hits = actor.getFlag(F, "areaHits") ?? {}, now = { round: c.round, turn: turnAt(c), own };
  const ok = htClaimOk([hits[area.key], claimed.get(k)], now);
  // v0.0.617 (Lucas, checklist v0.0.616 pt24-bg-back: "OW still took twice in the same turn-cycle"; not reproduced: the rule checks out in t399):
  // each hit and each refusal names its area, the creature, the turn it was last hit in and now, so the next report shows which path hit twice
  console.info(`[twod12 HT] ${ok ? "hit" : "refused (already this turn-cycle)"}: ${area.name} (${area.key}) on ${actor.name} | last ${JSON.stringify(hits[area.key] ?? null)} / ${JSON.stringify(claimed.get(k) ?? null)} | now round ${c.round}, turn ${turnAt(c)}, its own turn ${own}`);
  if (!ok) return false;
  claimed.set(k, [c.round, turnAt(c)]);
  await actor.setFlag(F, "areaHits", { ...hits, [area.key]: [c.round, turnAt(c)] });
  return true;
}
const WHAT = { entering: ["enters it", "enter it"], turn: ["ends its turn in it", "end their turns in it"], movement: ["moves within it", "move within it"] };
/** Pure: the names of several creatures, "A", "A and B", "A, B and C". */
export const namesText = list => { const n = (list ?? []).map(String); return n.length < 2 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`; };
/** Pure (R2, B9): which creatures an [HT] area affects at one moment: alive (R1), reached by its row (its Who), with the pattern on. */
export function htWho(area, docs, pattern) {
  const ht = area?.ht;
  if (!ht || !htPatterns(ht).includes(pattern)) return [];
  return (docs ?? []).filter(td => td?.actor && !deadForArea(td) && reaches(area, ht, td));
}
/** An [HT] area affects these creatures at one moment (one creature moving, or every creature inside when it appears). Rule R2: when it affects
 *  several at the same moment, its damage is rolled once and applied to each: one message (one Save card), not one per creature. Each creature
 *  at most once per turn-cycle per area, counted from the hit (R3; v0.0.619: fxrules.mjs htMayHit). Returns the creatures it affected. */
async function htHitMany(area, docs, pattern) {
  const ht = area?.ht, c = game.combat, hit = [];
  for (const td of htWho(area, docs, pattern)) {
    if (c?.started) {   // v0.0.431: one hit per turn-cycle, whatever the pattern (Chapter 3)
      const own = c.turns.findIndex(x => x.tokenId === td.id);
      if (!(await claimHit(td.actor, area, c, own))) continue;
    }
    hit.push(td);
  }
  if (!hit.length) return hit;
  // the audit, R4-001 (book, Chapter 10, Safe): its damage, a Lingering included, affects only the caster's enemies; the rest affects everyone
  const hurt = area.zone?.safeDamage ? hit.filter(td => rowReaches({ affects: "enemies" }, { originDisposition: area.od, disposition: td.disposition ?? 0, isOrigin: td.actor.uuid === area.originUuid })) : hit;
  const origin = actorOf(area.originUuid), first = hit[0].actor, vals = { origin: refValues(origin ?? first), target: refValues(first) };
  const what = (WHAT[pattern] ?? ["is in it", "are in it"])[hit.length > 1 ? 1 : 0], who = namesText(hit.map(td => td.name));
  const targets = hit.map(td => ({ uuid: td.uuid, name: td.name }));
  if (ht.save) {
    const { postSaveFor } = await import("./inline.mjs");
    await postSaveFor(ht.save, targets, { point: ht.savePoint ?? null, source: area.name, note: `${who} ${what} [HT: ${patternText(htPatterns(ht))}].` });
    return hit;
  }
  const { rollParts, parseParts } = await import("./inline.mjs");
  const wSub = origin?.items?.find?.(i => i.type === "weapon" && i.system?.wielded)?.system?.damageSubtype || "";
  const text = (ht.damage ?? []).map(d => { const f = evalFormula(d.dice, vals, { dice: true }); const sub = d.subtype === "W" ? wSub : d.subtype; return f.ok && String(f.value).trim() ? `[${d.pool === "M" ? "R" : "V"}] ${f.value}${sub ? ` ${sub}` : ""}` : ""; }).filter(Boolean).join(" + ");
  if (text && !hurt.length) { /* Safe: nobody here takes its damage */ }
  else if (text) {
    const parts = parseParts(text);
    const { comps, rolls } = await rollParts(parts.damage, false);   // one roll for every creature it affects now (R2)
    const { postCcDamage } = await import("./ccdamage.mjs");
    await postCcDamage({ indirect: true, actor: origin, title: `${area.name} [HT: ${pattern === "movement" ? "Movement" : pattern === "turn" ? "Turn" : "Entering"}]`, groups: [{ tier: 0, comps, fx: [], riders: [] }], targets: hurt.map(td => ({ uuid: td.uuid, name: td.name })).map(t => ({ ...t, tier: 0, g: 0 })), rolls, originUuid: area.originUuid, noNl: true, traits: area.zone?.cause?.traits ?? [], ap: area.zone?.cause?.ap ?? null });   // v0.0.604: the placing Action's traits (Unburnt)
  } else if (ht.note !== undefined) {
    const body = ht.note ? await foundry.applications.ux.TextEditor.implementation.enrichHTML(ht.note, origin ? { relativeTo: origin } : {}) : "<i>(no effect written for this area)</i>";
    const { sysCard } = await import("./sysmsg.mjs");
    await ChatMessage.create({ content: sysCard({ title: `Hazardous Terrain [HT: ${patternText(htPatterns(ht))}]`, lead: `${esc(who)} ${what}${area.name ? ` (${esc(area.name)})` : ""}`, text: body, cls: "ht" }) });
  }
  if (ht.effect?.uuid) {   // the Effect it gives keeps its own Ends
    try {
      const { createEffect, originInfo, echoRounds } = await import("./effects.mjs"), { hasBleed } = await import("./condrules.mjs"); const item = await fromUuid(ht.effect.uuid);
      const put = td => [td.actor, item, { ...originInfo(area.originUuid), ...echoRounds(area.zone?.echo), srcName: area.name ?? "", ...(area.zone?.cause ? { cause: area.zone.cause } : {}) }], to = item?.type !== "effect" ? [] : hasBleed(item.system) ? hurt : hit;
      if (zonesAuto()) for (const td of to) await createEffect(...put(td));
      else if (to.length) await (await import("./byhand.mjs")).holdAreas(to.map(td => ({ source: area.name ?? "", hidden: !!td.hidden, job: put(td) })));   // v0.1.54
    } catch (e) { console.warn("twod12 | HT effect", e); }
  }
  // what a stretch of its spell adds (Burning Ground: a Lingering), with the spell as its cause; Safe is read where a Lingering is put on
  for (const text of area.zone?.gives ?? []) {
    const { saveTierChips, applyConditionChip } = await import("./inline.mjs");
    for (const chip of saveTierChips(text)) try { await applyConditionChip(chip, { targets, actor: origin, cause: area.zone?.cause ?? null, echo: area.zone?.echo ?? 0, safe: !!area.zone?.safeDamage, zone: zonesAuto() }); } catch (e) { console.warn("twod12 | what a stretch gives", chip, e); }
  }
  return hit;
}
const htHit = (area, tokenDoc, pattern) => htHitMany(area, [tokenDoc], pattern).then(h => h.length > 0);
/** v0.0.613 (playtest 24, B10): a movement that undoes another (Move back on the trigger window, Ctrl+Z, Foundry's undo) isn't entering. */
export const undoMove = (movement, operation) => movement?.method === "undo" || moveKind(operation) === "undo";
/** v0.0.613 (playtest 24, I8): the area an Action places does its [HT] on the creatures inside once the Action's card is in the chat (it came
 *  before the card): resolves on that card (its user's), or after a while if none comes (the roll dialog closed). */
export function waitActionCard(originUuid, ms = 120000) {
  return new Promise(resolve => {
    let id = null, timer = null;
    const done = () => { if (id !== null) Hooks.off("createChatMessage", id); clearTimeout(timer); resolve(); };
    id = Hooks.on("createChatMessage", msg => { if (msg?.getFlag?.(F, "action")?.actorUuid === originUuid) done(); });
    timer = setTimeout(done, ms);
  });
}
const inside = new Map();   // token id -> Set(area keys) it was in after its last movement (Entering)
/** Reload-safe seeding: populate `inside` for all tokens currently inside HT areas so reload never triggers false "entering" hits. */
export function seedInside(scene = globalThis.canvas?.scene) {
  inside.clear();
  if (!scene) return inside;
  const list = areasNow(scene, { fresh: true }).filter(a => a.ht);
  for (const td of scene.tokens ?? []) {
    if (!td?.actor) continue;
    const cells = tokenCells(td);
    inside.set(td.id, new Set(list.filter(a => isIn(a, cells)).map(a => a.key)));
  }
  return inside;
}
async function afterMove(tokenDoc, movement, operation = null) {
  const dest = movement?.destination, at = dest && Number.isFinite(dest.x) ? { x: dest.x, y: dest.y, width: tokenDoc.width, height: tokenDoc.height, flags: tokenDoc.flags } : tokenDoc;
  const cells = tokenCells(at), list = areasNow(tokenDoc.parent, { fresh: true }).filter(a => a.ht);
  const o = movement?.origin;
  const before = inside.has(tokenDoc.id)
    ? inside.get(tokenDoc.id)
    : (o && Number.isFinite(o.x)
      ? new Set(list.filter(a => isIn(a, tokenCells({ x: o.x, y: o.y, width: tokenDoc.width, height: tokenDoc.height, flags: tokenDoc.flags }))).map(a => a.key))
      : new Set());
  const now = new Set(list.filter(a => isIn(a, cells)).map(a => a.key));
  inside.set(tokenDoc.id, now);
  if (undoMove(movement, operation)) return;   // B10: undoing a movement is not entering (where it is now is remembered above)
  const walk = movedThrough(tokenDoc, movement), hit = new Set();
  // the audit, F1-007 (book, Entering: "however they come to be in it"): any square of the movement, not its end alone
  for (const a of list) if (crossesInto(a, walk, before.has(a.key)) || (now.has(a.key) && !before.has(a.key))) if (await htHit(a, tokenDoc, "entering")) hit.add(a.key);
  // Movement: each Movement that crosses the area (its start, its end, or a square between them); a Reposition triggers none of its patterns
  if (!isReposition(movement, operation)) for (const a of list) if (!hit.has(a.key) && htPatterns(a.ht).includes("movement") && walk.some(cells => isIn(a, cells))) await htHit(a, tokenDoc, "movement");
}
/** Pure: does a movement (movedThrough) go from outside this area into it? was: it was in the area before. */
export function crossesInto(area, walk, was = false) {
  let on = was;
  for (const cells of (walk ?? []).slice(1)) { const now = isIn(area, cells); if (now && !on) return true; on = now; }
  return false;
}
/** The squares a movement takes, step by step: one list of squares (the creature's whole space) for its start and for each step. Foundry's waypoints,
 *  and the book's Straight Line between two of them that aren't next to each other. */
function movedThrough(tokenDoc, movement) {
  const o = movement?.origin, dest = movement?.destination;
  if (!o || !dest || !Number.isFinite(o.x) || !Number.isFinite(dest.x)) return [];
  const spaceAt = p => tokenCells({ x: p.x, y: p.y, width: tokenDoc.width, height: tokenDoc.height, flags: tokenDoc.flags });
  const start = spaceAt(o), first = start[0], out = [start];
  let last = first;
  for (const p of [...(movement.passed?.waypoints ?? []).filter(w => Number.isFinite(w?.x) && Number.isFinite(w?.y)), dest]) {
    const to = spaceAt(p)[0];
    if (globalThis.CONFIG?.Token?.movement?.actions?.[p.action]?.teleport) out.push(spaceAt(p));   // no square between
    else for (const c of lineSteps({ x: last.j, y: last.i }, { x: to.j, y: to.i })) out.push(start.map(s => ({ i: s.i - first.i + c.y, j: s.j - first.j + c.x })));
    last = to;
  }
  return out;
}

/* ------------------------------------------------------------------ a Zone's Ends */
/** The origin went Down (Unconscious, leaving the scene): its Zones with "Origin goes Down" end. */
export async function endZonesOfOrigin(actor, state = "down") {   // state (v0.0.939): "down", "bloodied" or "strained", as endHeldBy
  if (!actor || !game.user.isActiveGM) return;
  for (const s of game.scenes ?? []) {
    const gone = (s.regions ?? []).filter(r => { const z = r.getFlag?.(F, "zone"); return z && z.originUuid === actor.uuid && ((z.ends?.originBecomes ?? []).includes(state) || (z.cause?.traits ?? []).includes("sustained")); }).map(r => r.id);
    if (gone.length) await s.deleteEmbeddedDocuments("Region", gone);
  }
}
/**
 * v0.0.616 (Lucas, 2026-12-03: "Areas should disappeard when combat ends"; book, Chapter 2, Durations: "When an encounter ends, every effect
 * measured in turns or rounds ends with it"): a Zone with a time (EoT, rounds, Fading, EoE: every time a Zone has is measured in the fight) ends
 * with the encounter; it was only "This encounter" (EoE). A Zone with no time stays (it ends otherwise). Pure.
 */
export const zoneEndsWithEncounter = z => !!z?.ends?.duration;
/** The encounter ends: the Zones measured in turns or rounds end with it. */
export async function endEncounterZones() {
  if (!game.user.isActiveGM) return;
  for (const s of game.scenes ?? []) {
    // v0.0.864 (E4): and an area kept until the end of the encounter (expire:eoe) or for some rounds (Chapter 2, Durations)
    const gone = (s.regions ?? []).filter(r => zoneEndsWithEncounter(r.getFlag?.(F, "zone")) || !!r.getFlag?.(F, "eoe") || !!r.getFlag?.(F, "duration")).map(r => r.id);
    if (gone.length) await s.deleteEmbeddedDocuments("Region", gone);
  }
}
/** The card a Zone posts when it is placed: its sentence, its Ends, and "End it" when someone can end it with an Action. v0.0.613 (playtest 24,
 *  M3: "Burning Ground is placed"): only a Zone that can be ended with an Action posts it (its "End it" button); the others are the Action's card. */
export async function postZoneCard(region) {
  const z = region?.getFlag?.(F, "zone");
  if (!z || !z.ends?.someoneEndsIt) return;
  const origin = actorOf(z.originUuid), on = !!z.ends?.someoneEndsIt;
  const ctx = { originName: origin?.name ?? "the origin", names: z.names ?? {} };
  const text = `${esc(plainText(zoneSentence({ ...z, inside: zoneRows(z), area: "setHere" }, { ...ctx, action: z.areaText ? { area: z.areaText } : null })))} ${esc(zoneEndsSentence(z.ends ?? {}, ctx))}`;
  const btn = on ? ` <button type="button" data-twod12="zoneEnd" data-region="${esc(region.uuid)}"><i class="fa-solid fa-hand"></i> End it (${Number(z.ends.someoneEndsIt.ap) || 0} AP)</button>` : "";
  const { sysCard } = await import("./sysmsg.mjs");
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: origin ?? undefined }), content: sysCard({ title: `${esc(z.name ?? "Zone")} is placed`, lead: esc(origin?.name ?? ""), text: `${text}${btn}` }) });
}
/** v0.1.44 (book, Chapter 2, Disrupting Actions: nothing of the Action happens): the earlier Zones a disrupted casting had ended, on the map again as they were (their time left, their id). */
export async function putZonesBack(list, scene = canvas?.scene) {
  const gone = (list ?? []).filter(o => o?._id && !scene?.regions?.get?.(o._id));
  if (gone.length) await scene.createEmbeddedDocuments("Region", gone, { keepId: true, twod12Area: true });
}
/** v0.1.3: deletes a Zone's Region; a player who may not delete one asks the GM's client (damage.mjs, the message deleteRegion). True once it is gone. */
export async function endZoneRegion(region) {
  if (region.canUserModify?.(game.user, "delete") !== false) try { await region.delete(); return true; } catch (e) { /* refused: the GM does it */ }
  const { emitSocket } = await import("./socket.mjs");
  return new Promise(resolve => {
    const done = ok => { clearTimeout(timer); Hooks.off("deleteRegion", id); resolve(ok); };
    const id = Hooks.on("deleteRegion", r => { if (r?.uuid === region.uuid) done(true); }), timer = setTimeout(() => done(false), 5000);
    if (!emitSocket("deleteRegion", { regionUuid: region.uuid, by: game.user?.id ?? "" }, { requireGm: true })) done(false);
  });
}
/** "End it": the origin (or, with "Anyone within Reach of it", a creature within its Reach of a Zone square) pays the AP and ends the Zone. */
export async function zoneEndClick(button) {
  const region = await fromUuid(button?.dataset?.region ?? "");
  const z = region?.getFlag?.(F, "zone");
  if (!z) return ui.notifications.info("That Zone has already ended.");
  const tok = canvas.tokens?.controlled?.[0] ?? null, who = z.ends?.someoneEndsIt?.who ?? "origin", ap = Math.max(0, Number(z.ends?.someoneEndsIt?.ap) || 0);
  if (!game.user.isGM) {
    if (!tok?.actor) return ui.notifications.warn("Select your token first.");
    if (who === "origin" && tok.actor.uuid !== z.originUuid) return ui.notifications.warn(`Only ${actorOf(z.originUuid)?.name ?? "its origin"} can end it.`);
    if (who === "originOrCreatureInReach") {
      const reach = Math.max(1, Number(tok.actor.system?.reach ?? tok.actor.system?.reachBase) || 1), mine = tokenCells(tok);
      const near = [...new Set(z.cells ?? [])].some(k => { const [i, j] = k.split(",").map(Number); return mine.some(c => Math.max(Math.abs(c.i - i), Math.abs(c.j - j)) <= reach); });
      if (!near && tok.actor.uuid !== z.originUuid) return ui.notifications.warn("Your creature must be within Reach of the Zone.");
    }
  }
  const c = game.combat?.started ? game.combat.combatants.find(x => x.tokenId === tok?.id) : null, C = await import("./combat.mjs");
  if (c && ap && C.getAP(c) < ap) return ui.notifications.warn(`${c.name} has ${C.getAP(c)} AP: ending it costs ${ap}.`);
  if (!(await endZoneRegion(region))) return ui.notifications.warn(`${z.name ?? "The Zone"} is still there: only the GM can remove it (ask the GM).${c && ap ? " No AP spent." : ""}`);
  if (c && ap) await C.setAP(c, C.getAP(c) - ap, `${z.name ?? "Zone"}: ended`, { kind: "spend", pay: true });   // v0.1.3: once it is gone (it was before, and a refused delete kept the AP)
  const { sysLine } = await import("./sysmsg.mjs");
  await ChatMessage.create({ content: sysLine("fa-hand", `<b>${esc(tok?.name ?? game.user.name)}</b> ends <b>${esc(z.name ?? "the Zone")}</b>${ap && c ? ` (${ap} AP)` : ""}.`) });
}

/* ------------------------------------------------------------------ editing a placed Zone */
/** v0.0.330 (Lucas: "double clicking on the region should allow to edit the effects"): what an Effect's edit changes on a Zone already placed:
 *  its rows, Ends (the rounds it was given stay), colors and names; its squares, origin and Action's Area stay. Pure. */
export function zoneEdited(old, now) {
  const ends = { ...(now.ends ?? {}), ...(old?.ends?.duration ? { duration: old.ends.duration } : {}) };
  return { ...old, ...now, ends, cells: old?.cells ?? [], originUuid: old?.originUuid ?? "", originDisposition: old?.originDisposition ?? 1, ...(old?.areaText ? { areaText: old.areaText } : {}), ...(old?.cause ? { cause: old.cause } : {}) };
}
/** Double-clicking a Zone (or opening its Region's window) opens its Effect instead; Shift keeps Foundry's Region window. An Effect in a compendium
 *  (locked) is copied into the world's Items first and the Zone points at the copy; a Zone whose Effect is gone gets a new one from what it holds. */
export async function openZoneEffect(region) {
  const z = region?.getFlag?.(F, "zone");
  if (!z || !game.user.isGM) return false;
  let item = null;
  try { item = z.effectUuid ? await fromUuid(z.effectUuid) : null; } catch (e) { item = null; }
  if (item?.pack) {
    const pack = game.packs.get(item.pack);
    item = game.items.find(i => i.getFlag?.(F, "effectUuid") === item.uuid) ?? await game.items.importFromCompendium(pack, item.id, { flags: { twod12: { effectUuid: item.uuid } } }, { keepId: false });
  }
  if (!item) item = await Item.create({ name: z.name ?? "Zone", type: "effect", img: "icons/svg/fire.svg", system: { where: "onMap", zone: { area: "setHere", shape: z.shape ?? "emanation", size: z.size ?? 2, inside: z.inside ?? [], ...(z.drawn === false ? { drawn: false } : {}), ...(z.outlineColor ? { outlineColor: z.outlineColor } : {}), ...(z.fillColor ? { fillColor: z.fillColor } : {}) }, ends: z.ends ?? {} } });
  if (!item) return false;
  if (z.effectUuid !== item.uuid) await region.setFlag(F, "zone", { ...z, effectUuid: item.uuid });
  item.sheet.render(true);
  return true;
}
/** An Effect saved: every Zone placed from it (in every scene) takes the new rows, Ends, colors and "Shown on the map". */
async function zonesFollow(item) {
  if (!game.user.isActiveGM || item?.type !== "effect" || item.system?.where !== "onMap") return;
  const { zoneFromItem } = await import("./zone.mjs");
  const now = zoneFromItem(item);
  for (const scene of game.scenes ?? []) for (const r of scene.regions ?? []) {
    const old = r.getFlag?.(F, "zone");
    if (!old || old.effectUuid !== item.uuid) continue;
    const z = zoneEdited(old, { ...now, effectUuid: item.uuid });
    await r.update({ [`flags.${F}.zone`]: replaceWhole(z), ...(z.outlineColor || z.fillColor ? { color: z.outlineColor || z.fillColor } : {}), visibility: z.drawn === false ? (CONST.REGION_VISIBILITY?.LAYER ?? 0) : (CONST.REGION_VISIBILITY?.ALWAYS ?? 2) });
  }
}

/* ------------------------------------------------------------------ hooks */
export function registerAreaHooks() {
  setGroundGate(solidGroundOf);   // v0.0.788: self:solid-ground reads the map (escalation.mjs onSolidGround)
  Hooks.on("updateItem", item => { zonesFollow(item).catch(e => console.warn("twod12 | Zone edit", e)); });
  // the Region's window (double-click, the Regions list): a Zone opens its Effect; with Shift, Foundry's window
  Hooks.on("renderRegionConfig", app => {
    const region = app?.document;
    if (!region?.getFlag?.(F, "zone") || game.keyboard?.isModifierActive?.("Shift")) return;
    app.close?.({ animate: false });
    openZoneEffect(region).catch(e => console.warn("twod12 | Zone effect", e));
  });
  const fresh = () => forgetAreas();
  for (const h of ["createRegion", "deleteRegion", "updateRegion", "createActiveEffect", "deleteActiveEffect", "updateActiveEffect", "createToken", "deleteToken"]) Hooks.on(h, fresh);
  Hooks.on("canvasReady", () => { fresh(); seedInside(); });
  Hooks.on("updateToken", (doc, ch) => { if ("x" in (ch ?? {}) || "y" in (ch ?? {})) fresh(); });
  Hooks.on("moveToken", async (doc, movement, operation) => {
    if (!game.user.isActiveGM || isLeanMove(operation, movement)) return;
    try { await afterMove(doc, movement, operation); } catch (e) { console.warn("twod12 | area HT", e); }
  });
  // a Zone that appears: the creatures in it count as entering (its HT), and its card goes to the chat
  // v0.0.613 (playtest 24): every creature inside at once, one roll and one message (B9, R2); after the Action's card (I8)
  Hooks.on("createRegion", async (region, options) => {
    const z = region.getFlag?.(F, "zone");
    if (!game.user.isActiveGM || !z) return;
    const card = z.waitCard && z.originUuid ? waitActionCard(z.originUuid) : null;   // listening before anything is awaited
    forgetAreas();
    try {
      if (!z.adHoc && !options?.keepId) await postZoneCard(region);   // put back (keepId), it isn't placed anew
      const a = areasNow(region.parent, { fresh: true }).find(x => x.key === `z|${region.id}`);
      if (!a?.ht) return;
      const inArea = () => [...(region.parent.tokens ?? [])].filter(td => td.actor && isIn(a, tokenCells(td)));
      for (const td of inArea()) (inside.get(td.id) ?? inside.set(td.id, new Set()).get(td.id)).add(a.key);
      if (a.ht.appearHandled || options?.keepId) return;   // a Save Action's area (its Save card); Reset Turn putting an area back isn't it appearing
      if (card) await card;
      if (!region.parent?.regions?.get?.(region.id)) return;   // gone meanwhile
      await htHitMany(a, inArea(), "entering");
    } catch (e) { console.warn("twod12 | Zone placed", e); }
  });
  // Turn: a creature ends its turn in an area
  Hooks.on("combatTurnChange", (combat, prior) => {
    if (!game.user.isActiveGM) return;
    const td = turnEnder(combat, prior)?.token;
    if (!td?.actor) return;
    return atTurnEnd(prior, "damage", async () => { try { for (const a of areasNow(td.parent, { fresh: true })) if (a.ht && isIn(a, tokenCells(td))) await htHit(a, td, "turn"); } catch (e) { console.warn("twod12 | area HT turn", e); } });   // v0.1.21: its step
  });
  Hooks.on("deleteCombat", () => endEncounterZones().catch(e => console.warn("twod12 | Zones", e)));
}
// The Ends' end-of-turn and turn-start hooks are combat.mjs's (healAtTurnStart) and states.mjs's (endZonesOfOrigin).
export { normEnds };
