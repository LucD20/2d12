// v0.0.261 (Lucas, cards session 5: Consecrated Ground). A Zone is a placed area that does something to the creatures in it for as long as it
// lasts: an Effect's "Zone" settings (who: allies, enemies or everyone; an Effect they carry while inside; a heal at the start of each of their
// turns). The settings go on the region the Action keeps on the map (flags.twod12.zone: name, rules, cells, originUuid, originDisposition);
// the creatures inside get the Effect (flag zoneFrom), lose it when they leave or the area ends; the region's rounds count down like an effect's.
import { zonesAuto } from "./autolevel.mjs";   // v0.1.54
import { tokenCells } from "./template.mjs";
import { TWOD12, costsR } from "./config.mjs";
import { logOnlyChange, deleteEffects, givesInTurn, outOfReach } from "./util.mjs";
import { normZone, normEnds, rowReaches, rowTargetTerms, givesFor, replaceWhole } from "./fxrules.mjs";
import { areaTargetFits } from "./rulequery.mjs";
const F = "twod12";
const key = c => `${c.i},${c.j}`;
let timer = null, running = false, again = false;
const landing = new Map();   // v0.0.270 (Lucas: the Bane stayed after moving out): where a moving token ends (the movement's destination), read on the next refresh

/** v0.0.327 (PACK ZONE): the Actions that apply an Effect (its uuid in a Version's effects), the first one's card lines, cached: { name, cost, freq, area, dist, more }. */
const placing = new Map();
export async function actionPlacing(uuid) {
  if (!uuid) return null;
  if (placing.has(uuid)) return placing.get(uuid);
  const hits = [];
  const uses = a => (a?.system?.versions ?? []).some(v => Object.values(v.fx ?? {}).some(l => (l ?? []).some(x => x?.uuid === uuid)));
  for (const a of game.items ?? []) if (a.type === "action" && uses(a)) hits.push(a);
  for (const pack of game.packs ?? []) {
    if (pack.documentName !== "Item" || hits.length) continue;
    try { for (const d of await pack.getDocuments({ type: "action" })) if (uses(d)) hits.push(d); } catch (e) { /* not readable */ }
  }
  const a = hits[0], sy = a?.system ?? {};
  const aps = [...new Set((sy.versions ?? []).map(v => Number(v.ap) || 0))].sort((x, y) => x - y);
  const info = a ? { name: a.name, cost: aps.length ? `${aps.join("/")}${costsR(sy) ? "R" : " AP"}` : "", freq: TWOD12.frequencies?.[sy.frequency] ?? "", area: String(sy.area ?? "").trim(), dist: String(sy.areaDistance ?? "").trim() || (/^\d+$/.test(String(sy.distance ?? "")) ? `${sy.distance} sq.` : String(sy.distance ?? "")), more: hits.length - 1, doc: a } : null;
  placing.set(uuid, info);
  return info;
}
/**
 * v0.0.329 (Lucas: "effects can't be placed on the map"): place an Effect whose Where is "On the map" (its sheet's Place on the map, or the Effect
 * dropped on the map). From the Action: the Action's own Area (shape, its smallest size, its rounds); Set here, or no Action found: the Zone's shape
 * and size (a formula, read with the selected token as the origin). The rounds: the Action's, else the Zone's Ends: Time. Only the GM places one.
 */
export async function placeZoneItem(item) {
  if (!game.user.isGM) return ui.notifications.warn("Only the GM places a Zone by hand. A player places it with the Action that applies it (its Place Area button).");
  const { normZone: nz, normEnds: ne } = await import("./fxrules.mjs");
  const { numberOf } = await import("./rulequery.mjs");
  const s = item.system, z = nz(s.zone), ends = ne(s.ends);
  if (z.shape === "trail") return ui.notifications.info(`${item.name} is a Trail: it is placed by the movement that leaves it (its Action's Advance), not by hand.`);   // v0.0.613
  let shape = z.shape, size = 0, rounds = ends.duration?.until === "rounds" ? ends.duration.rounds : 0, within = 0;
  const act = z.area === "fromAction" ? await actionPlacing(item.getFlag?.("twod12", "effectUuid") || item._stats?.compendiumSource || item.uuid) : null;
  const ac = act?.doc?.system?.areaCfg;
  if (ac?.size > 0) {
    shape = ac.shape; within = Number(ac.within) || 0;
    const v = [...(act.doc.system.versions ?? [])].sort((a, b) => a.ap - b.ap)[0];
    size = Number(v?.areaSize) || ac.size; rounds = (v ? (await zoneOf([v]))?.rounds : null) ?? (ac.rounds || rounds);
  } else {
    const tok = canvas?.tokens?.controlled?.[0] ?? null;
    size = numberOf(z.size, { actor: tok?.actor ?? null, origin: tok?.actor ?? null });
  }
  size = Math.max(1, size || 1);
  const { startTemplate } = await import("./template.mjs");
  return startTemplate({ shape, distance: size, within, quick: true, places: true, rounds, targets: "all", zone: { ...zoneFromItem(item), ...(act?.area ? { areaText: act.area } : {}) }, source: item.name });
}

/** Pure: a Zone with what its spell's Overcast gives it, kept on the placed area: Safe (its damage, a Lingering included, only to enemies) and Echo (the
 *  rounds more of what it gives; its own rounds are counted where it is placed), and gives (what a stretch adds for each creature its Hazardous Terrain affects). Read by areafx.mjs htHitMany. */
export const withOvercast = (zone, { echo = 0, safe = false, gives = [] } = {}) => ({ ...zone, ...(gives?.length ? { gives: [...gives] } : {}), ...(safe ? { safeDamage: true } : {}), ...(Number(echo) > 0 ? { echo: Number(echo) } : {}) });

/** v0.1.42: a placed area whose spell lost its stretches (a Reaction cancelled them): what withOvercast put on it comes off, and echo: its rounds with it. */
export async function unstretchRegion(region, echo = 0) {
  const f = region?.flags?.twod12 ?? {}, { echo: e, safeDamage, gives, ...zone } = f.zone ?? {}, had = Number(f.duration?.rounds) || 0, n = Math.max(1, had - echo), up = {};
  if (e || safeDamage || gives) up["flags.twod12.zone"] = replaceWhole(zone);
  if (echo > 0 && had) Object.assign(up, { "flags.twod12.duration.rounds": n, "flags.twod12.remaining": n, name: String(region.name ?? "").replace(/\(\d+ rounds?\)$/, `(${n} round${n === 1 ? "" : "s"})`) });
  if (!Object.keys(up).length) return;
  if (region.canUserModify?.(game.user, "update") !== false) try { await region.update(up); return; } catch (e) { if (game.user?.isGM) throw e; }   // refused: the GM does it
  (await import("./socket.mjs")).emitSocket("unstretchRegion", { regionUuid: region.uuid, echo, by: game.user?.id ?? "" }, { requireGm: true });
}

/**
 * v0.0.327 (PACK ZONE): what a Zone keeps on its Region, from its Effect ("Where it is: On the map"): its name, its rows (Carries, Heals, Hazard,
 * Difficult Terrain, each with its Who), its Ends (Time, Origin goes Down, Someone uses an Action), its colors, the names of the Effects it carries.
 */
export function zoneFromItem(item) {
  const s = item?.system ?? {}, z = normZone(s.zone), names = {};
  for (const r of z.inside) { const u = r.effect?.uuid; if (u) { try { names[u] = fromUuidSync(u)?.name ?? r.effect.name ?? ""; } catch (e) { names[u] = r.effect.name ?? ""; } } }
  const o = { name: String(item?.name ?? "Zone").replace(/\s*\(.*\)\s*$/, ""), shape: z.shape, size: z.size, inside: z.inside, ends: normEnds(s.ends), names, effectUuid: item?.uuid ?? "" };
  if (z.drawn === false) o.drawn = false; if (z.outlineColor) o.outlineColor = z.outlineColor; if (z.fillColor) o.fillColor = z.fillColor;
  return o;
}
/** The Zone a Version's effects describe (an Effect placed on the map), for the
 *  area about to be placed: { zone, uuids, rounds (the length this Version itself gives it; 0: one not counted in rounds; null: none) } or null. Those effects are not applied to creatures: the area is them. */
export async function zoneOf(versions) {
  const uuids = new Set(); let zone = null, rounds = null;
  for (const v of versions ?? []) for (const x of v.fx?.all ?? []) {
    if (uuids.has(x.uuid)) continue;
    let item = null; try { item = await fromUuid(x.uuid); } catch (e) { item = null; }
    if (item?.system?.where !== "onMap") continue;
    uuids.add(x.uuid);
    if (!zone) { zone = zoneFromItem(item); if (zone && x.duration?.until && x.duration.until !== "sleep") zone = { ...zone, ends: { ...(zone.ends ?? {}), duration: { rounds: 1, ...x.duration } } }; if (zone && x.duration?.until && x.duration.until !== "sleep") rounds = x.duration.until === "rounds" ? Number(x.duration.rounds) || 1 : 0; }   // v0.1.63: the length this Version gives it
  }
  return zone ? { zone, uuids, rounds } : null;
}
export const zonesOf = scene => (scene?.regions ?? []).filter(r => r.getFlag?.(F, "zone"));
/** Pure: is a token (its cells) inside the zone's cells? */
export const inZone = (zone, cells) => { const set = new Set(zone?.cells ?? []); return (cells ?? []).some(c => set.has(key(c))); };
/** Pure: the side of a creature for a zone: the zone's origin side is "allies"; everyone else "enemies" (a neutral creature counts as an enemy). */
export const zoneSide = (zone, disposition) => (Number(disposition ?? 0) === Number(zone?.originDisposition ?? 1) ? "allies" : "enemies");
export const ruleWants = (rule, side) => rule.affects === "everyone" || rule.affects === side;
/** Pure: what each creature should carry: Map(tokenId -> Map(key -> { regionId, rule, zone })). tokens: [{ id, disposition, cells }]; regions: [{ id, zone }];
 *  fits(row, zone, token): the row's terms about the creature (v0.1.3; none: only who is inside, on a side the row reaches). */
export function zonePlan(regions, tokens, fits = null) {
  const want = new Map();
  for (const r of regions) for (const t of tokens) {
    if (!inZone(r.zone, t.cells)) continue;
    givesFor(r.zone.inside, r.zone.cause, r.zone.originUuid).forEach(({ row: carry, n }) => {
      if (!carry.effect?.uuid || !rowReaches(carry, { originDisposition: r.zone.originDisposition ?? 1, disposition: t.disposition, isOrigin: !!t.actorUuid && t.actorUuid === r.zone.originUuid })) return;
      if (fits && !fits(carry, r.zone, t)) return;
      if (!want.has(t.id)) want.set(t.id, new Map());
      want.get(t.id).set(`${r.id}|${n}`, { regionId: r.id, rule: { fxUuid: carry.effect.uuid }, zone: r.zone });
    });
  }
  return want;
}
/**
 * v0.1.54 ("Auras and Zones" off): who was already told of. A creature is asked about once for each time it enters: leaving forgets it. What is found the
 * first time a scene is read (a reload, the setting just switched off) was there before, so nobody is asked about it.
 * offersIn(kind, scene, inside: [[actor uuid, Map(key)]]) -> (key, actor) => is it to be asked now?
 */
const told = new Map();
export function offersIn(kind, scene, inside) {
  if (zonesAuto()) { told.delete(kind); return () => false; }
  const at = new Set(inside.flatMap(([u, m]) => [...(m?.keys() ?? [])].map(k => `${u}|${k}`))), was = told.get(kind), known = was?.scene === scene ? was.at : null;
  told.set(kind, { scene, at: known ? new Set([...known].filter(x => at.has(x))) : new Set(at) });
  const now = told.get(kind).at;
  return (k, actor) => { const id = `${actor.uuid}|${k}`; if (now.has(id)) return false; now.add(id); return true; };
}
export async function refreshZones() {
  if (!game.user?.isActiveGM || !canvas?.scene) return;
  if (running) { again = true; return; }
  running = true;
  try {
    const { createEffect, originInfo } = await import("./effects.mjs");
    const { sameLevel } = await import("./levels.mjs");
    const regions = zonesOf(canvas.scene).map(r => ({ id: r.id, doc: r, zone: r.getFlag(F, "zone") }));
    const toks = (canvas.scene.tokens ?? []).filter(td => td.actor && !td.actor.statuses?.has?.("dead") && !td.combatant?.isDefeated).map(td => ({ id: td.id, doc: td, actorUuid: td.actor.uuid, disposition: td.disposition, cells: tokenCells(landing.get(td.id) ?? td) }));
    landing.clear();
    // v0.1.3 (the Effects review): inside, who is in a Zone on a side its row reaches; want, those the row's terms about the creature (target:...) also
    // let in. An Effect is given by want and taken away by inside: one that changes its own term would else be given and taken in turn for ever
    const inside = zonePlan(regions, toks), want = zonePlan(regions, toks, (row, zone, t) => areaTargetFits(rowTargetTerms(row), t.doc.actor, zone.cause ?? null, zone.originUuid));
    for (const plan of [inside, want]) for (const [tid, map] of plan) {
      const td = toks.find(x => x.id === tid)?.doc;
      for (const [k, v] of map) {
        const reg = regions.find(r => r.id === v.regionId)?.doc;
        if (td && reg && !sameLevel(td, reg)) map.delete(k);
      }
    }
    const done = new Set(), held = [], offer = offersIn("zone", canvas.scene.id, toks.map(t => [t.doc.actor.uuid, inside.get(t.id)]));
    for (const t of toks) {
      const actor = t.doc.actor;
      if (done.has(actor.uuid)) continue;
      done.add(actor.uuid);
      const mine = want.get(t.id) ?? new Map(), still = inside.get(t.id) ?? new Map();
      const have = actor.effects.filter(e => e.getFlag(F, "zoneFrom"));
      const stale = have.filter(e => !still.has(e.getFlag(F, "zoneFrom"))).map(e => e.id);
      if (stale.length && zonesAuto()) { console.log(`twod12 | zones: ${actor.name} leaves ${stale.length} zone effect(s)`); await deleteEffects(actor, stale); }
      outOfReach(actor.uuid, still);
      for (const [k, w] of mine) {
        if (have.some(e => e.getFlag(F, "zoneFrom") === k)) continue;
        let item = null; try { item = await fromUuid(w.rule.fxUuid); } catch (e) { item = null; }
        if (item && !zonesAuto()) { if (offer(k, actor)) held.push({ source: w.zone.name ?? "", hidden: !!t.doc.hidden, job: [actor, item, { ...originInfo(w.zone.originUuid || actor.uuid), ...(w.zone.cause ? { cause: w.zone.cause } : {}) }, null, { zoneFrom: k }] }); continue; }   // v0.1.54
        if (item && givesInTurn(actor.uuid, k, item.name, `${t.doc.x},${t.doc.y}`)) continue;
        if (item) { console.log(`twod12 | zones: ${actor.name} gains ${item.name} (${w.zone.name})`); await createEffect(actor, item, { ...originInfo(w.zone.originUuid || actor.uuid), ...(w.zone.cause ? { cause: w.zone.cause } : {}) }, null, { zoneFrom: k }); }   // v0.0.742: the placing Action's cause
      }
    }
    if (held.length) await (await import("./byhand.mjs")).holdAreas(held);
  } catch (e) { console.warn("twod12 | zones", e); }
  finally { running = false; if (again) { again = false; scheduleZoneRefresh(); } }
}
export function scheduleZoneRefresh() { clearTimeout(timer); timer = setTimeout(refreshZones, 250); }
async function syncZoneVisuals() {
  if (!globalThis.canvas?.ready) return;
  try {
    const { syncAreaVisual, dropAreaVisual } = await import("./areavisuals.mjs");
    const { zoneRows } = await import("./fxrules.mjs");
    const liveKeys = new Set();
    for (const r of canvas.scene?.regions ?? []) {
      const z = r.getFlag?.("twod12", "zone");
      if (!z?.cells?.length) continue;
      const k = `zone:${r.id}`;
      liveKeys.add(k);
      syncAreaVisual(k, { cells: z.cells, traits: z.traits ?? [], subtypes: z.subtypes ?? [], rows: zoneRows(z), name: z.name ?? r.name ?? "", preset: z.preset ?? "" });
    }
    for (const r of canvas.scene?.regions ?? []) {
      const k = `zone:${r.id}`;
      if (!liveKeys.has(k)) dropAreaVisual(k);
    }
  } catch (e) { /* no canvas */ }
}

export function registerZoneHooks() {
  const sched = () => scheduleZoneRefresh();
  for (const h of ["canvasReady", "createToken", "deleteToken", "createRegion", "deleteRegion", "updateRegion"]) Hooks.on(h, sched);
  for (const h of ["canvasReady", "createRegion", "updateRegion"]) Hooks.on(h, () => { syncZoneVisuals(); });
  Hooks.on("deleteRegion", r => { import("./areavisuals.mjs").then(m => m.dropAreaVisual(`zone:${r?.id}`)).catch(() => {}); });
  // v0.0.361 (PACK PERF, D40): only a change that can move a creature in or out of a Zone (it was any token update, a light or a bar included)
  Hooks.on("updateToken", (doc, ch) => { if (["x", "y", "width", "height", "hidden", "disposition", "elevation", "actorId", "actorLink"].some(k => k in (ch ?? {}))) sched(); });
  // Foundry V13+: a movement says where it ends; the document can still be on its way when the hook fires (the hazards read it the same way)
  Hooks.on("moveToken", (doc, movement) => { const d = movement?.destination; if (d && Number.isFinite(d.x) && Number.isFinite(d.y)) landing.set(doc.id, { x: d.x, y: d.y, width: doc.width, height: doc.height, flags: doc.flags }); sched(); });
  Hooks.on("combatTurnChange", sched);
  Hooks.on("updateCombat", (combat, ch) => { if (!logOnlyChange(ch) && ["round", "turn", "started", "active"].some(k => k in (ch ?? {}))) sched(); });   // D40: not on a log line
}
