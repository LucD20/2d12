// The mockup's pure part: squads with an order, what differs from a plain roll in words, the sentence on top, Build Squad's clicks, a stand-in roll
// and turn order. The rules of a roll, the sides and the warnings are the system's own (initmodel.mjs, imported).
import * as M from "../../twod12/module/initmodel.mjs";
const { ATTRS, ATTR_NAMES, SIDES, sideOf, whoOf, attrOf, isRolled, goesLast, rollOf, applyClick, resolveSquads, squadMeta } = M;
export { ATTRS, ATTR_NAMES, SIDES, sideOf, whoOf, attrOf, isRolled, goesLast, rollOf, applyClick };
export const SIZE = 2;   // MINION_SQUAD
export const sgn = n => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
export const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const and = xs => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
export const numOf = c => /(\d+)$/.exec(c.name)?.[1] ?? "";
const ordOf = c => Number(c.set?.sqOrder) || 0;

/** The squads, each in its members' order (init.sqOrder, which combat.mjs zipper already reads). */
export const squadsOf = list => [...resolveSquads(list).byKey.values()].map(ms => [...ms].sort((a, b) => ordOf(a) - ordOf(b)));
/** What makes one roll and has one place: a squad or a creature alone, in the list's order. */
export function unitsOf(list) {
  const sq = new Map(squadsOf(list).flatMap(ms => ms.map(m => [m.id, ms]))), seen = new Set();
  return list.map(c => sq.get(c.id) ?? [c]).filter(u => !seen.has(u[0].id) && seen.add(u[0].id));
}
export const unitOf = (list, id) => unitsOf(list).find(u => u.some(c => c.id === id)) ?? [];
/** The creatures alike that a setting can also go to: same creature, same side, still to roll. */
export const alike = (list, c) => list.filter(x => x.base === c.base && sideOf(x) === sideOf(c) && !isRolled(x) && !goesLast(x));
/** A unit's name: { base, nums } or, for a mixed squad, { names }. */
export function nameOf(ms) {
  const one = ms.every(m => m.base === ms[0].base);
  return one ? { base: ms.length > 1 || numOf(ms[0]) ? ms[0].base : ms[0].name, nums: ms.filter(numOf).map(m => ({ id: m.id, n: numOf(m) })) } : { names: ms.map(m => ({ id: m.id, n: m.name })) };
}
export const nameText = ms => { const n = nameOf(ms); return n.names ? n.names.map(x => x.n).join(" + ") : `${n.base}${n.nums.length ? ` ${n.nums.map(x => x.n).join(" + ")}` : ""}`; };

/** Why a creature can't be in a squad, or "". */
export function cannot(c, first = null) {
  if (sideOf(c) === "friendly") return `${c.name} is on the Heroes' side: squads are for the other sides`;
  if (isRolled(c)) return `${c.name} already rolled (${c.rolled})`;
  if (goesLast(c)) return `${c.name} goes last and doesn't roll`;
  if (first && sideOf(first) !== sideOf(c)) return `${c.name} fights on another side`;
  return "";
}
/** The system's warnings (squadMeta) in words. */
export function warnsOf(ms) {
  if (ms.length < 2) return [];
  return squadMeta(ms, 1).warns.map(w => /in squad/.test(w) ? `${ms.length} in this squad: the rule is up to ${SIZE}` : w === "non-Minion" ? `${and(ms.filter(m => m.role !== "minion").map(m => m.name))} ${ms.filter(m => m.role !== "minion").length > 1 ? "aren't Minions" : "isn't a Minion"}` : "Two kinds of creature in this squad");
}

/** What differs from a plain roll, in words: [{ t, q }] (q: quiet, no change to notice). */
export function marksOf(ms, call) {
  const c = ms[0], r = rollOf(c, call), out = [], dying = ms.filter(m => m.dying).map(m => m.dying);
  if (isRolled(c)) return [...dying.map(t => ({ t })), ...(c.rolledBy && c.rolledBy !== "GM" ? [{ t: `${c.rolledBy} rolled`, q: 1 }] : [{ t: "Rolled", q: 1 }])];
  if (goesLast(c)) return [...dying.map(t => ({ t })), { t: "Goes last" }];
  if (r.favored && r.doomed) out.push({ t: "Favored and Doomed" }); else if (r.favored) out.push({ t: "Favored" }); else if (r.doomed) out.push({ t: "Doomed" });
  if (r.boons) out.push({ t: count(r.boons, "Boon") });
  if (r.banes) out.push({ t: count(r.banes, "Bane") });
  for (const m of ms) for (const t of [...(m.fx?.chips ?? []), ...(m.dying ? [m.dying] : [])]) out.push({ t: ms.length > 1 ? `${numOf(m)}: ${t}` : t });
  if (c.pc) out.push(whoOf(c) === "gm" ? { t: "GM rolls" } : { t: `${c.owner} rolls`, q: 1 });
  else if (whoOf(c) === "wait") out.push({ t: "Waits" });
  if (c.hidden) out.push({ t: "Hidden", q: 1 });
  for (const w of ms.length > 1 ? squadMeta(ms, 1).warns : []) out.push({ t: /in squad/.test(w) ? `${ms.length} in squad` : w === "non-Minion" ? "Not a Minion" : "Mixed", w: 1 });
  return out;
}
export const ownCheck = (c, call) => !isRolled(c) && attrOf(c, call) !== call.attr;
/** The same as a sentence's end ("rolls Mind, has 1 Bane"), or "" for a plain roll. */
export function phraseOf(ms, call) {
  const c = ms[0], r = rollOf(c, call), dy = c.dying ? [`is ${c.dying}`] : [];
  if (isRolled(c)) return [...dy, `rolled ${c.rolled}`].join(", ");
  if (goesLast(c)) return [...dy, "goes last without a roll"].join(", ");
  const out = [...dy];
  if (ownCheck(c, call)) out.push(`rolls ${ATTR_NAMES[r.attr]}`);
  if (r.favored) out.push("is Favored"); if (r.doomed) out.push("is Doomed");
  const b = [r.boons && count(r.boons, "Boon"), r.banes && count(r.banes, "Bane")].filter(Boolean); if (b.length) out.push(`has ${and(b)}`);
  for (const m of ms) for (const t of m.fx?.chips ?? []) out.push(/^Exhausted/.test(t) ? `is ${t.replace(/: (.*)$/, " ($1)")}` : `has ${t}`);
  if (c.pc && whoOf(c) === "gm") out.push("rolled by you"); if (!c.pc && whoOf(c) === "wait") out.push("waits: you roll it later");
  return out.join(", ");
}

/** Who rolls when the GM presses Roll. */
export function plan(list, call) {
  const us = unitsOf(list).filter(u => !isRolled(u[0]) && !goesLast(u[0]));
  const mine = us.filter(u => whoOf(u[0]) === "gm"), theirs = us.filter(u => whoOf(u[0]) === "wait" && u[0].pc), wait = us.filter(u => whoOf(u[0]) === "wait" && !u[0].pc);
  return { mine, theirs, wait, n: mine.length, last: list.filter(goesLast), rolled: unitsOf(list).filter(u => isRolled(u[0])), call };
}
/** The sentence on top: what will happen. */
export function sayOf(list, call) {
  const p = plan(list, call), out = [], own = p.mine.filter(u => ownCheck(u[0], call));
  const by = {}; for (const u of own) (by[attrOf(u[0], call)] ??= []).push(nameText(u));
  if (p.n) out.push(`You roll ${p.n === 1 ? "once" : `${p.n} times`}: ${own.length < p.n ? `${ATTR_NAMES[call.attr]} Checks` : ""}${Object.entries(by).map(([a, ns], i) => `${i || own.length < p.n ? ", " : ""}${ATTR_NAMES[a]} for ${ns.length > 3 ? `${ns.length} of them` : and(ns)}`).join("")}.`);
  if (p.theirs.length) out.push(p.theirs.length > 2 ? `${and(p.theirs.map(u => u[0].owner))} roll for their characters.` : `${p.theirs.map(u => `${u[0].owner} rolls for ${u[0].name}`).join(", ")}.`);
  if (p.wait.length) out.push(`Left for later: ${and(p.wait.map(nameText))}.`);
  if (p.last.length) out.push(`${and(p.last.map(c => c.name))} ${p.last.length > 1 ? "go" : "goes"} last.`);
  return out.length ? out.join(" ") : "Everyone has rolled.";
}
/** One creature's roll in a line, while the mouse is on it. */
export function readOut(ms, call) {
  const c = ms[0], r = rollOf(c, call), p = phraseOf(ms, call), who = isRolled(c) || goesLast(c) ? "" : c.pc && whoOf(c) === "wait" ? `, ${c.owner} rolls` : "";
  return { name: nameText(ms), text: isRolled(c) || goesLast(c) ? p : `${ATTR_NAMES[r.attr]} ${sgn(r.mod)}${who}${p ? ` · ${p}` : ""}` };
}

/* ---------------------------------------------------------------- squads */
const dist = (a, b) => Math.hypot(a.x + a.size / 2 - b.x - b.size / 2, a.y + a.size / 2 - b.y - b.size / 2);
/** Pairs of the same Minions, the pairs whose distances add up to the least (exact up to 14 of a kind, then nearest first); an odd one stays alone. */
export function pairNearest(cs) {
  const kinds = new Map(), out = []; for (const c of cs) { const k = `${sideOf(c)}|${c.minion}`; kinds.set(k, [...(kinds.get(k) ?? []), c]); }
  for (const xs of kinds.values()) {
    if (xs.length > 14) { const left = [...xs]; while (left.length > 1) { let b = null; left.forEach((a, i) => left.forEach((c, j) => { if (j > i && (!b || dist(a, c) < b[2])) b = [a, c, dist(a, c)]; })); out.push([b[0], b[1]]); left.splice(left.indexOf(b[0]), 1); left.splice(left.indexOf(b[1]), 1); } continue; }
    const memo = new Map(), full = (1 << xs.length) - 1;
    const best = (used, odd) => {
      const key = used * 2 + (odd ? 1 : 0); if (used === full) return { d: 0, ps: [] }; if (memo.has(key)) return memo.get(key);
      let i = 0; while (used >> i & 1) i++; let b = { d: Infinity, ps: [] };
      if (odd) b = best(used | 1 << i, false);
      for (let j = i + 1; j < xs.length; j++) if (!(used >> j & 1)) { const r = best(used | 1 << i | 1 << j, odd), d = r.d + dist(xs[i], xs[j]); if (d < b.d) b = { d, ps: [[xs[i], xs[j]], ...r.ps] }; }
      memo.set(key, b); return b;
    };
    out.push(...best(0, xs.length % 2 === 1).ps);
  }
  return out;
}
export const canPair = c => !!c.minion && !cannot(c);
const CFG = ["who", "attr", "fav", "doom", "boons", "banes"];
/** Writes these squads (arrays of ids, in order) on every creature that can be in one; the others of a squad take its 1st member's settings. */
export function writeSquads(list, sqs) {
  const at = new Map(); sqs.filter(s => s.length > 1).forEach((s, i) => s.forEach((id, k) => at.set(id, { sqId: `s${i + 1}`, sqOrder: k, first: s[0] })));
  for (const c of list) { if (cannot(c) && !at.has(c.id)) continue; const a = at.get(c.id), f = a && list.find(x => x.id === a.first);
    c.set = { ...c.set, sqId: a?.sqId ?? "solo", sqOrder: a?.sqOrder ?? 0, ...(f && f !== c ? Object.fromEntries(CFG.map(k => [k, f.set[k]])) : {}) }; }
}
export const autoSquads = list => pairNearest(list.filter(canPair)).map(p => p.map(c => c.id));

/** Build Squad: { sqs: [[ids]], open: index of the squad waiting for a creature or -1, last, hist, msg, bad: id }. Nothing is written until Done. */
export function startBuild(list, { open = null, add = null } = {}) {
  const sqs = squadsOf(list).filter(ms => !isRolled(ms[0])).map(ms => ms.map(m => m.id)), b = { sqs, open: -1, last: -1, hist: [], msg: "", bad: "" };
  if (add) b.open = sqs.findIndex(s => s.includes(add));
  if (open) { b.sqs.push([open]); b.open = b.sqs.length - 1; }
  return b;
}
const save = b => { b.hist.push(JSON.stringify([b.sqs, b.open, b.last])); b.msg = ""; b.bad = ""; };
export function undo(b) { const h = b.hist.pop(); if (h) [b.sqs, b.open, b.last] = JSON.parse(h); b.msg = ""; b.bad = ""; }
const drop = (b, i) => { b.sqs.splice(i, 1); for (const k of ["open", "last"]) b[k] = b[k] === i ? -1 : b[k] > i ? b[k] - 1 : b[k]; };
export function clickBuild(b, list, id, more = false) {
  const by = x => list.find(c => c.id === x), c = by(id), at = b.sqs.findIndex(s => s.includes(id)), into = b.open >= 0 ? b.open : more && b.last >= 0 ? b.last : -1;
  const why = cannot(c, into >= 0 && b.sqs[into]?.length ? by(b.sqs[into][0]) : null);
  if (why) { b.msg = why; b.bad = id; return b; }
  save(b);
  if (into >= 0 && at === into) { b.sqs[at] = b.sqs[at].filter(x => x !== id); if (!b.sqs[at].length) drop(b, at); else b.open = b.sqs[at].length < SIZE ? at : -1; return b; }
  if (into >= 0) {   // joins the waiting squad, leaving its own (a partner left alone is alone)
    b.sqs[into].push(id); b.open = -1; b.last = into;
    if (at >= 0) { b.sqs[at] = b.sqs[at].filter(x => x !== id); if (b.sqs[at].length < 2) drop(b, at); }
    return b;
  }
  if (at >= 0) { b.sqs[at] = b.sqs[at].filter(x => x !== id); if (b.sqs[at].length < SIZE) b.open = at; return b; }   // out; its partner waits for another
  b.sqs.push([id]); b.open = b.sqs.length - 1; return b;
}
export function pairRest(b, list) {
  save(b); if (b.open >= 0 && b.sqs[b.open].length < 2) drop(b, b.open); b.open = -1;
  const taken = new Set(b.sqs.flat()); b.sqs.push(...pairNearest(list.filter(c => canPair(c) && !taken.has(c.id))).map(p => p.map(c => c.id)));
}
export function clearBuild(b) { save(b); b.sqs = []; b.open = b.last = -1; }

/* ---------------------------------------------------------------- the roll and the order (stand-ins for performCheck and combat.mjs zipper) */
const d12 = () => { let t = 0, d; do { d = 1 + Math.floor(Math.random() * 12); t += d; } while (d === 12); return t; };
export function rollUnits(us, call, by) {
  for (const ms of us) {
    const r = rollOf(ms[0], call), odd = r.favored !== r.doomed, dice = Array.from({ length: odd ? 3 : 2 }, d12).sort((a, b) => b - a), kept = odd && r.doomed ? dice.slice(1) : dice.slice(0, 2);
    const total = kept[0] + kept[1] + r.mod + r.adj + Math.max(-4, Math.min(4, r.boons - r.banes));
    for (const m of ms) { m.rolled = total; m.rolledAttr = r.attr; m.rolledBy = by; }
  }
}
export function turnOrder(list, call) {
  const mod = u => Number(u[0].mods[u[0].rolledAttr || attrOf(u[0], call)]) || 0, val = u => u[0].rolled ?? -99, F = u => (sideOf(u[0]) === "friendly" ? 1 : 0);
  const cmp = (a, b) => val(b) - val(a) || mod(b) - mod(a) || F(b) - F(a);
  const gs = SIDES.map(s => unitsOf(list).filter(u => sideOf(u[0]) === s.key && !goesLast(u[0])).sort(cmp)).filter(g => g.length).sort((a, b) => cmp(a[0], b[0])), out = [];
  while (gs.some(g => g.length)) for (const g of gs) if (g.length) out.push(g.shift());
  return [...out, ...M.lastOrder(list.filter(goesLast), call).map(c => [c])];
}
