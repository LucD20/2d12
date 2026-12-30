// v0.0.310 (Lucas's design); rebuilt in v0.1.12 as the short list (foundry/mockups/init-window, design A): the Initiative windows' pure model. No
// Foundry here: initwindow.mjs builds the creatures from the combatants, initview.mjs draws them, initmap.mjs marks them on the map; the tests load it.
//
// A creature: { id, name ("Goblin Sneak 3"), root ("Goblin Sneak"), num ("3", or "" when no other shares its name), base (its actor's name), img, actorId, pc,
//   npc, ally (a Friendly NPC), owner (the player's name or ""), disp (token disposition), hidden, nameHidden (a player who may not read its name), seen
//   (false: a player whose map doesn't show it), x, y, size (in squares; x null off this scene), mods: { body, mind, appeal, instinct }, rolled (its
//   initiative or null), rolledAttr, rolledBy, dying, role, minion (its kind, or ""),
//   fx: { boons, banes, fav, doom, favBy, doomBy, exh, chips: [text] } (its effects, which are in the roll by themselves),
//   set: { who: "gm" | "wait", attr, fav, doom, boons, banes, side, last, sqId, sqOrder, num } (the GM's settings: the combatant flag twod12.init) }.
// call: { attr } (the Attribute the GM calls: Instinct by default). ui: { sel (the creature whose settings are open), scope: "one" | "all", shut: { side } }.
// A unit: the creatures that make one roll and have one place: a squad (its members in their order) or a creature alone.

import { minionGroupOf, MINION_SQUAD } from "./roundrules.mjs";   // v0.0.440: the Minions' squads (pure)

export const ATTRS = ["body", "mind", "appeal", "instinct"];
export const ATTR_NAMES = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
/** The sides, in their order (Fourth: one the GM makes by moving a creature). */
export const SIDES = [
  { key: "friendly", name: "Heroes", disp: 1 },
  { key: "hostile", name: "Enemies", disp: -1 },
  { key: "neutral", name: "Third side", disp: 0 },
  { key: "fourth", name: "Fourth side", disp: -3 }
];
const SIDE_BY = Object.fromEntries(SIDES.map(s => [s.key, s]));
/** The number the turn order sorts sides by (combat.mjs zipper: higher first on a tie); Secret counts as Hostile. */
export const sideDisp = key => SIDE_BY[key]?.disp ?? -1;

export const sgn = n => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
export const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const and = xs => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** The side of a creature: the GM's move, else its token's disposition (Secret and anything below Hostile count as Hostile). */
export function sideOf(cr) {
  const s = cr?.set?.side;
  if (s && SIDE_BY[s]) return s;
  const d = Number(cr?.disp);
  return d === 1 ? "friendly" : d === 0 ? "neutral" : "hostile";
}
/** Who rolls: the GM's choice, else a PC waits for its player and an NPC is the GM's. */
export const whoOf = cr => (cr?.set?.who === "gm" || cr?.set?.who === "wait" ? cr.set.who : (cr?.pc ? "wait" : "gm"));
/** The Attribute a creature rolls: its own, else the one the GM calls. */
export const attrOf = (cr, call) => (ATTRS.includes(cr?.set?.attr) ? cr.set.attr : (ATTRS.includes(call?.attr) ? call.attr : "instinct"));
export const isRolled = cr => cr?.rolled !== null && cr?.rolled !== undefined;
export const goesLast = cr => !!cr?.set?.last;
/** What the roll is: the effects' and the GM's together. Favored and Doomed both: a normal roll (performCheck cancels them). */
export function rollOf(cr, call) {
  const fx = cr?.fx ?? {}, set = cr?.set ?? {}, attr = attrOf(cr, call);
  const boons = (Number(fx.boons) || 0) + (Number(set.boons) || 0), banes = (Number(fx.banes) || 0) + (Number(set.banes) || 0);
  return { attr, mod: Number(cr?.mods?.[attr]) || 0, boons, banes, manualBoons: Number(set.boons) || 0, manualBanes: Number(set.banes) || 0,
    favored: !!(fx.fav || set.fav), doomed: !!(fx.doom || set.doom), adj: -(Number(fx.exh) || 0), adjLabel: fx.exh ? `Exhausted ${fx.exh}` : "" };
}
/** The turn order of the creatures that go last: the tie rule (the higher Attribute Modifier for the called Check, then the Friendly side). */
export function lastOrder(list, call) {
  return [...(list ?? [])].sort((a, b) => ((Number(b.mods?.[attrOf(b, call)]) || 0) - (Number(a.mods?.[attrOf(a, call)]) || 0)) || (sideDisp(sideOf(b)) - sideDisp(sideOf(a))));
}

/**
 * Pure (v0.0.489): resolve Initiative squads across all creatures.
 * - Explicit `set.sqId === "solo"`: always solo (even Minions).
 * - Explicit `set.sqId` (non-empty, not "solo"): grouped by `side|sqId`, those that rolled apart from those that didn't (kept as squad if >= 2 members).
 * - Rolled legacy squad (`set.squad` = leaderId): grouped with leader if >= 2 members.
 * - v0.1.12: a squad's members come in their order (`set.sqOrder`, which combat.mjs zipper reads too); the first one's settings are the roll's.
 * - Default (no `sqId`, unrolled, `c.minion`): auto-grouped via `minionGroupOf` (book's even split, kept as squad if >= 2 members).
 */
export function resolveSquads(list) {
  const arr = (list ?? []).filter(c => !goesLast(c)), byKey = new Map(), ofId = new Map();
  const add = (key, cr) => { if (!byKey.has(key)) byKey.set(key, []); byKey.get(key).push(cr); };
  const explicitIds = new Set();

  // 1. Explicit sqId (non-solo)
  for (const c of arr) {
    const sqId = String(c?.set?.sqId ?? "");
    if (!sqId) continue;
    explicitIds.add(c.id);
    if (sqId === "solo") continue;
    add(`${sideOf(c)}|${sqId}${isRolled(c) ? "|rolled" : ""}`, c);
  }

  // 2. Already-rolled legacy squads (followers carry set.squad = leaderId)
  const byId = new Map(arr.map(c => [c.id, c]));
  const rolledFollow = new Map();
  for (const c of arr) {
    if (explicitIds.has(c.id) || !isRolled(c)) continue;
    const lid = String(c?.set?.squad ?? "");
    if (lid && byId.has(lid) && !explicitIds.has(lid)) {
      if (!rolledFollow.has(lid)) rolledFollow.set(lid, [byId.get(lid)]);
      rolledFollow.get(lid).push(c);
    }
  }
  for (const [lid, ms] of rolledFollow) {
    if (ms.length >= 2) {
      const key = `${sideOf(ms[0])}|rolled:${lid}`;
      for (const m of ms) { explicitIds.add(m.id); add(key, m); }
    }
  }

  // 3. Default Minion auto-squads (unrolled Minions without explicit sqId)
  const autoMinions = arr.filter(c => !explicitIds.has(c.id) && !isRolled(c) && c.minion);
  if (autoMinions.length) {
    const mg = minionGroupOf(autoMinions.map(c => ({ id: c.id, kind: `${sideOf(c)}|${c.minion}`, group: c.set?.group ?? 0 })));
    for (const c of autoMinions) {
      const g = mg[c.id];
      if (g) add(`${sideOf(c)}|auto:${c.minion}:${g.n}`, c);
    }
  }

  // Only groups with >= 2 members are actual squads
  for (const [key, ms] of [...byKey.entries()]) {
    if (ms.length < 2) byKey.delete(key);
    else { byKey.set(key, ms.map((m, i) => [m, i]).sort((a, b) => ((Number(a[0].set?.sqOrder) || 0) - (Number(b[0].set?.sqOrder) || 0)) || a[1] - b[1]).map(x => x[0])); for (const m of ms) ofId.set(m.id, key); }
  }
  return { byKey, ofId };
}

/** Pure (v0.0.489): squads for `rollCreatures`: { leaderId: [memberIds...] }. Honors custom squads, "solo", and Minion auto-squads. */
export function squadGroupsForRoll(list) {
  const { byKey } = resolveSquads(list);
  const out = {};
  for (const ms of byKey.values()) if (ms.length >= 2) out[ms[0].id] = ms.map(x => x.id);
  return out;
}

/** The settings a click changes, for these creatures: { id: { ...set } } (the combatant flag twod12.init, whole). */
export function applyClick(ms, call, act, value) {
  const out = {};
  const put = (x, patch) => { out[x.id] = { ...(x.set ?? {}), ...patch }; };
  const allFav = ms.every(x => x.set?.fav), allDoom = ms.every(x => x.set?.doom);
  for (const x of ms) {
    const s = x.set ?? {};
    if (act === "who") put(x, { who: value === "gm" ? "gm" : "wait" });
    else if (act === "attr") put(x, { attr: value === call.attr || !ATTRS.includes(value) ? "" : value, attrBy: "" });
    else if (act === "fav") put(x, { fav: !allFav });
    else if (act === "doom") put(x, { doom: !allDoom });
    else if (act === "boons+" || act === "banes+") { const k = act.slice(0, 5); put(x, { [k]: (Number(s[k]) || 0) + 1 }); }
    else if (act === "boons-" || act === "banes-") { const k = act.slice(0, 5); put(x, { [k]: Math.max(0, (Number(s[k]) || 0) - 1) }); }
    else if (act === "side") put(x, { side: SIDE_BY[value] ? value : "", ...(s.sqId && s.sqId !== "solo" ? { sqId: "solo" } : {}) });
    else if (act === "last") put(x, { last: !ms.every(goesLast) });
    else if (act === "gmAll") { if (!isRolled(x)) put(x, { who: "gm" }); }
  }
  return out;
}


/* ---------------------------------------------------------------- units, names, what to say about them */

/** The squads, each in its members' order. */
export const squadsOf = list => [...resolveSquads(list).byKey.values()];
/** What makes one roll and has one place, in the list's order. */
export function unitsOf(list) {
  const sq = new Map(squadsOf(list).flatMap(ms => ms.map(m => [m.id, ms]))), seen = new Set();
  return (list ?? []).map(c => sq.get(c.id) ?? [c]).filter(u => !seen.has(u[0].id) && seen.add(u[0].id));
}
export const unitOf = (list, id) => unitsOf(list).find(u => u.some(c => c.id === id)) ?? [];
/** The creatures alike that a setting can also go to: the same creature, on the same side, still to roll. */
export const alike = (list, c) => list.filter(x => x.actorId === c.actorId && x.base === c.base && sideOf(x) === sideOf(c) && !isRolled(x) && !goesLast(x));

/**
 * Pure (v0.1.12): the numbers of creatures that share a name, by id. items: [{ id, root, own (the number it has already: kept from before, or typed in its
 * name; "" for none) }] in the combat's order. A name nobody shares has none. An own number is kept unless one before it has the same; the others take the
 * lowest free ones.
 */
export function numbersOf(items) {
  const by = new Map(), out = {};
  for (const x of items ?? []) if (x.root) by.set(x.root, [...(by.get(x.root) ?? []), x]);
  for (const xs of by.values()) {
    if (xs.length < 2) continue;
    const used = new Set(), left = [];
    for (const x of xs) { const n = Number(x.own) || 0; if (n > 0 && !used.has(n)) { used.add(n); out[x.id] = String(n); } else left.push(x); }
    let n = 1; for (const x of left) { while (used.has(n)) n++; used.add(n); out[x.id] = String(n); }
  }
  return out;
}
const rootOf = c => c.root ?? c.name;
/** A unit's name: { root, nums: [{ id, n }] } or, for a squad of different names, { names: [{ id, n }] }. */
export function nameOf(ms) {
  const one = ms.every(m => rootOf(m) === rootOf(ms[0])) && (ms.length < 2 || ms.every(m => m.num));
  return one ? { root: rootOf(ms[0]), nums: ms.filter(m => m.num).map(m => ({ id: m.id, n: m.num })) } : { names: ms.map(m => ({ id: m.id, n: m.name })) };
}
/** "Goblin Sneak 1 + 3", "Orc Warrior + Goblin Sneak 2", "Ogre Chieftain". */
export const nameText = ms => { const n = nameOf(ms); return n.names ? n.names.map(x => x.n).join(" + ") : `${n.root}${n.nums.length ? ` ${n.nums.map(x => x.n).join(" + ")}` : ""}`; };

/** Pure: what is unusual in a squad: { over (more members than the rule's MINION_SQUAD), mixed (two kinds), not: [its members that aren't Minions] }. */
export const squadIssues = ms => (ms.length < 2 ? { over: false, mixed: false, not: [] } : { over: ms.length > MINION_SQUAD, mixed: ms.some(m => m.base !== ms[0].base), not: ms.filter(m => !m.minion && m.role !== "minion") });
/** The same in sentences (without their period). */
export function warnsOf(ms) {
  const w = squadIssues(ms), out = [];
  if (w.over) out.push(`${ms.length} in this squad: the rule is up to ${MINION_SQUAD}`);
  if (w.mixed) out.push("Two kinds of creature in this squad");
  if (w.not.length) out.push(`${and(w.not.map(m => m.name))} ${w.not.length > 1 ? "aren't Minions" : "isn't a Minion"}`);
  return out;
}
/** Why a creature can't be in a squad, or "" (first: the squad's 1st member, when there is one). */
export function cannot(c, first = null) {
  if (sideOf(c) === "friendly") return `${c.name} is on the Heroes' side: squads are for the other sides`;
  if (isRolled(c)) return `${c.name} already rolled (${c.rolled})`;
  if (goesLast(c)) return `${c.name} goes last and doesn't roll`;
  if (first && sideOf(first) !== sideOf(c)) return `${c.name} fights on another side`;
  return "";
}

const ownerOf = c => c.owner || "Their player";
export const ownCheck = (c, call) => !isRolled(c) && attrOf(c, call) !== call.attr;
/** What differs from a plain roll, in words: [{ t, q (quiet: nothing to notice), w (a warning) }]. */
export function marksOf(ms, call) {
  const c = ms[0], r = rollOf(c, call), out = [], dying = ms.filter(m => m.dying).map(m => ({ t: m.dying }));
  if (isRolled(c)) return [...dying, { t: c.rolledBy && c.rolledBy !== "GM" ? `${c.rolledBy} rolled` : "Rolled", q: 1 }];
  if (goesLast(c)) return [...dying, { t: "Goes last" }];
  if (r.favored && r.doomed) out.push({ t: "Favored and Doomed" }); else if (r.favored) out.push({ t: "Favored" }); else if (r.doomed) out.push({ t: "Doomed" });
  if (r.boons) out.push({ t: count(r.boons, "Boon") });
  if (r.banes) out.push({ t: count(r.banes, "Bane") });
  for (const m of ms) for (const t of [...(m.fx?.chips ?? []), ...(m.dying ? [m.dying] : [])]) out.push({ t: ms.length > 1 ? `${m.num || m.name}: ${t}` : t });
  if (c.pc) out.push(whoOf(c) === "gm" ? { t: "GM rolls" } : { t: `${ownerOf(c)} rolls`, q: 1 });
  else if (whoOf(c) === "wait") out.push({ t: "Waits" });
  if (c.hidden) out.push({ t: "Hidden", q: 1 });
  const w = squadIssues(ms);
  if (w.over) out.push({ t: `${ms.length} in squad`, w: 1 });
  if (w.mixed) out.push({ t: "Mixed", w: 1 });
  if (w.not.length) out.push({ t: "Not a Minion", w: 1 });
  return out;
}

/** Who rolls when the GM presses Roll: units { mine, theirs (their players), wait (an NPC set to Wait) }, last: the creatures that go last, n: the GM's rolls,
 *  ids: every creature the GM's roll covers. */
export function planOf(list, call) {
  const us = unitsOf(list).filter(u => !isRolled(u[0]) && !goesLast(u[0]));
  const mine = us.filter(u => whoOf(u[0]) === "gm"), wait = us.filter(u => whoOf(u[0]) === "wait");
  return { mine, theirs: wait.filter(u => u[0].pc), wait: wait.filter(u => !u[0].pc), last: (list ?? []).filter(c => goesLast(c) && !isRolled(c)), n: mine.length, ids: mine.flat().map(c => c.id), call };
}
/** The sentence on top of the GM's window: what will happen. */
export function sayOf(list, call) {
  const p = planOf(list, call), out = [], own = p.mine.filter(u => ownCheck(u[0], call)), by = {};
  for (const u of own) (by[attrOf(u[0], call)] ??= []).push(nameText(u));
  if (p.n) out.push(`You roll ${p.n === 1 ? "once" : `${p.n} times`}: ${[...(own.length < p.n ? [`${ATTR_NAMES[call.attr]} ${p.n - own.length === 1 ? "Check" : "Checks"}`] : []), ...Object.entries(by).map(([a, ns]) => `${ATTR_NAMES[a]} for ${ns.length > 3 ? `${ns.length} of them` : and(ns)}`)].join(", ")}.`);
  if (p.theirs.length) out.push(p.theirs.length > 2 ? `${and([...new Set(p.theirs.map(u => ownerOf(u[0])))])} roll for their characters.` : `${p.theirs.map(u => `${ownerOf(u[0])} rolls for ${u[0].name}`).join(", ")}.`);
  if (p.wait.length) out.push(`Left for later: ${and(p.wait.map(nameText))}.`);
  if (p.last.length) out.push(`${and(p.last.map(c => c.name))} ${p.last.length > 1 ? "go" : "goes"} last.`);
  return out.length ? out.join(" ") : (list ?? []).length ? "Everyone has rolled." : "No creature in this encounter.";
}

/* ---------------------------------------------------------------- squads: who pairs with whom, and what is written */

const FAR = 1e5;
const dist = (a, b) => (a.x == null || b.x == null ? FAR : Math.hypot(a.x + a.size / 2 - b.x - b.size / 2, a.y + a.size / 2 - b.y - b.size / 2));
/** Pure: pairs of the same Minions, the pairs whose distances add up to the least (exact up to 14 of a kind, then the nearest two first); an odd one stays alone. */
export function pairNearest(cs) {
  const kinds = new Map(), out = [];
  for (const c of cs) { const k = `${sideOf(c)}|${c.minion}`; kinds.set(k, [...(kinds.get(k) ?? []), c]); }
  for (const xs of kinds.values()) {
    if (xs.length > 14) {
      const all = xs.flatMap((a, i) => xs.slice(i + 1).map(b => [a, b, dist(a, b)])).sort((p, q) => p[2] - q[2]), used = new Set();
      for (const [a, b] of all) if (!used.has(a) && !used.has(b)) { used.add(a).add(b); out.push([a, b]); }
      continue;
    }
    const memo = new Map(), full = (1 << xs.length) - 1;
    const best = (used, odd) => {
      const key = used * 2 + (odd ? 1 : 0);
      if (used === full) return { d: 0, ps: [] };
      if (memo.has(key)) return memo.get(key);
      let i = 0; while (used >> i & 1) i++;
      let b = odd ? best(used | 1 << i, false) : { d: Infinity, ps: [] };
      for (let j = i + 1; j < xs.length; j++) if (!(used >> j & 1)) { const r = best(used | 1 << i | 1 << j, odd), d = r.d + dist(xs[i], xs[j]); if (d < b.d) b = { d, ps: [[xs[i], xs[j]], ...r.ps] }; }
      memo.set(key, b); return b;
    };
    out.push(...best(0, xs.length % 2 === 1).ps);
  }
  return out;
}
export const canPair = c => !!c.minion && !cannot(c);
/** Auto-Squad: the nearest Minions in pairs, as arrays of ids. */
export const autoSquads = list => pairNearest(list.filter(canPair)).map(p => p.map(c => c.id));
/** The squads still to roll, as arrays of ids. */
export const openSquads = list => squadsOf(list).filter(ms => !isRolled(ms[0])).map(ms => ms.map(m => m.id));
const CFG = { who: "", attr: "", fav: false, doom: false, boons: 0, banes: 0 };
/**
 * Pure: what makes these the squads (sqs: arrays of ids, each in its order): { id: its whole twod12.init }. Every creature that can be in one is written, the
 * others as alone; a squad's members take its 1st member's settings. only: a Set of ids, to touch no other.
 */
export function squadUpdates(list, sqs, only = null) {
  const at = new Map(), taken = new Set(list.filter(c => cannot(c) || (only && !only.has(c.id))).map(c => c.set?.sqId)), out = {};
  let n = 0;
  for (const s of sqs) { if (s.length < 2) continue; do n++; while (taken.has(`s${n}`)); s.forEach((id, k) => at.set(id, { sqId: `s${n}`, sqOrder: k, first: s[0] })); }
  for (const c of list) {
    if (cannot(c) || (only && !only.has(c.id))) continue;
    const a = at.get(c.id), f = a && a.first !== c.id ? list.find(x => x.id === a.first) : null;
    out[c.id] = { ...(c.set ?? {}), sqId: a?.sqId ?? "solo", sqOrder: a?.sqOrder ?? 0, ...(f ? Object.fromEntries(Object.entries(CFG).map(([k, d]) => [k, f.set?.[k] ?? d])) : {}) };
  }
  return out;
}
/** Pure: what opening Initiative writes for the Minions whose squad nobody chose yet: the nearest in pairs. */
export function firstSquads(list) {
  const fresh = list.filter(c => canPair(c) && !c.set?.sqId);
  return fresh.length ? squadUpdates(list, autoSquads(fresh), new Set(fresh.map(c => c.id))) : {};
}

/* ---------------------------------------------------------------- Build Squad: clicks on the map; nothing is written until Done */

/** { sqs: [[ids]], open: the index of the squad waiting for a creature or -1, last: the one that was just filled, hist, msg, bad: the id it is about }.
 *  open: a creature that starts a squad (Pick Partner); add: one whose squad takes another. */
export function startBuild(list, { open = null, add = null } = {}) {
  const b = { sqs: openSquads(list), open: -1, last: -1, hist: [], msg: "", bad: "" };
  if (add) b.open = b.sqs.findIndex(s => s.includes(add));
  if (open) { b.sqs.push([open]); b.open = b.sqs.length - 1; }
  return b;
}
const keep = b => { b.hist.push(JSON.stringify([b.sqs, b.open, b.last])); b.msg = ""; b.bad = ""; };
export function undoBuild(b) { const h = b.hist.pop(); if (h) [b.sqs, b.open, b.last] = JSON.parse(h); b.msg = ""; b.bad = ""; return b; }
const drop = (b, i) => { b.sqs.splice(i, 1); for (const k of ["open", "last"]) b[k] = b[k] === i ? -1 : b[k] > i ? b[k] - 1 : b[k]; };
const without = (s, id) => s.filter(x => x !== id);
/** A click on a creature. more: with Shift, it joins the squad just filled. */
export function clickBuild(b, list, id, more = false) {
  const by = x => list.find(c => c.id === x), c = by(id);
  if (!c) return b;
  const at = b.sqs.findIndex(s => s.includes(id)), into = b.open >= 0 ? b.open : more && b.last >= 0 ? b.last : -1;
  const why = cannot(c, into >= 0 ? by(b.sqs[into][0]) : null);
  if (why) { b.msg = why; b.bad = id; return b; }
  keep(b);
  if (into >= 0 && at === into) { b.sqs[at] = without(b.sqs[at], id); if (!b.sqs[at].length) drop(b, at); else b.open = b.sqs[at].length < MINION_SQUAD ? at : -1; return b; }
  if (into >= 0) {   // it joins the waiting squad and leaves its own (whose last member is then alone)
    b.sqs[into].push(id); b.open = -1; b.last = into;
    if (at >= 0) { b.sqs[at] = without(b.sqs[at], id); if (b.sqs[at].length < 2) drop(b, at); }
    return b;
  }
  if (at >= 0) { b.sqs[at] = without(b.sqs[at], id); if (b.sqs[at].length < MINION_SQUAD) b.open = at; return b; }   // out; its partner waits for another
  b.sqs.push([id]); b.open = b.sqs.length - 1;
  return b;
}
/** The creatures Pair the Rest would pair. */
export const restOf = (b, list) => { const taken = new Set(b.sqs.filter(s => s.length > 1).flat()); return list.filter(c => canPair(c) && !taken.has(c.id)); };
export function pairRest(b, list) {
  keep(b);
  if (b.open >= 0 && b.sqs[b.open].length < 2) drop(b, b.open);
  b.open = -1;
  b.sqs.push(...pairNearest(restOf(b, list)).map(p => p.map(c => c.id)));
  return b;
}
export function clearBuild(b) { keep(b); b.sqs = []; b.open = b.last = -1; return b; }
/** The encounter changed under the bar: creatures that left it, rolled or can no longer be in a squad are out of it. */
export function pruneBuild(b, list) {
  const ok = new Set(list.filter(c => !cannot(c)).map(c => c.id));
  if (b.sqs.every(s => s.every(id => ok.has(id)))) return b;
  const cur = b.sqs[b.open]?.find(id => ok.has(id));
  b.sqs = b.sqs.map(s => s.filter(id => ok.has(id))).filter(s => s.length > 1 || (cur && s[0] === cur));
  b.open = cur ? b.sqs.findIndex(s => s.includes(cur)) : -1; b.last = -1; b.hist = [];
  return b;
}
