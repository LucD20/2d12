// Pack TALENTS-PT (2026-11-20; book, Chapter 1, Halving and splitting damage): halving and splitting damage. Each damage type (and each pool,
// Lethal or Nonlethal) is halved on its own; a split rounds up for the first creature named and gives the rest to the other, so a split never makes
// more damage than there was. Bear the Blow (heldDamage "shareHalfUnresisted") splits a held damage with its user before Guard: the
// user's part takes the user's Weakness and Guard but not its Resistance or Immunity ("shareHalf": all of its own); the rest goes to the ally with all of its own. Ricochet
// (bounce.mjs) sends half of the damage dealt to its target, before the target's Resistance, Weakness, Immunity and Guard.

const keyOf = c => `${c.pool || "B"}|${c.sub || ""}|${c.nl === undefined ? "" : c.nl ? "n" : "l"}`;

/**
 * v0.0.797 (book, Chapter 1, Halving and splitting damage, the Ch. 1-2 readability pass; Lucas: "Per subtype"): THE rounding of a halved or
 * doubled amount of one subtype: halved, rounded up (1 stays 1, 0 stays 0); doubled, as it is. Every path that halves damage calls it on one
 * subtype's amount (after Resistance and Weakness; v0.0.798: over both pools, halveBuckets), never on a total of several subtypes or on one card line.
 */
export const scaleUp = (n, factor = 1) => { const v = Number(n) || 0; return factor === 1 || v <= 0 ? Math.max(0, v) : Math.ceil(v * factor); };
/**
 * Pure (v0.0.798, Lucas: "keep resistance per subtype, odd point to the pool with more"): one subtype's buckets ([{ pool, nl?, total }], its Vigor and
 * Resolve, Lethal and Nonlethal parts) halved once, as one amount: the total becomes its rounded-up half (scaleUp), each bucket keeps half of its
 * own, and the odd points go to the odd buckets of the pool that had more of the subtype (Vigor on a tie), Lethal before Nonlethal. Another factor
 * (Double) scales each bucket. Returns the new totals, in the buckets' order.
 */
export function halveBuckets(buckets, factor = 0.5) {
  const tot = b => Math.max(0, Number(b.total) || 0);
  if (factor !== 0.5) return buckets.map(b => scaleUp(tot(b), factor));
  const sum = buckets.reduce((t, b) => t + tot(b), 0), out = buckets.map(b => Math.floor(tot(b) / 2));
  let left = scaleUp(sum, 0.5) - out.reduce((t, n) => t + n, 0);
  const inPool = p => buckets.reduce((t, b) => t + ((b.pool === "M" ? "M" : "B") === p ? tot(b) : 0), 0), first = inPool("M") > inPool("B") ? "M" : "B";
  const rank = b => ((b.pool === "M" ? "M" : "B") === first ? 0 : 2) + (b.nl ? 1 : 0);
  for (const k of buckets.map((b, k) => k).filter(k => tot(buckets[k]) % 2).sort((a, b) => rank(buckets[a]) - rank(buckets[b]))) { if (left <= 0) break; out[k]++; left--; }
  return out;
}
/** Pure: { B: { [sub]: n }, M: {...} } halved subtype by subtype (halveBuckets over both pools): the same shape. */
export function halveSubs(subs, factor = 0.5) {
  const out = { B: {}, M: {} };
  for (const sub of new Set([...Object.keys(subs?.B ?? {}), ...Object.keys(subs?.M ?? {})])) {
    const bs = ["B", "M"].map(p => ({ pool: p, total: Number(subs?.[p]?.[sub]) || 0 })), h = halveBuckets(bs, factor);
    bs.forEach((b, k) => { if (h[k]) out[b.pool][sub] = h[k]; });
  }
  return out;
}

/** Pure: the damage components grouped by pool, type and Lethal / Nonlethal, each with its total (the factor on each group's sum: scaleUp). */
export function groupComps(comps, factor = 1) {
  const out = new Map();
  for (const c of comps ?? []) {
    const t = Number(c.total) || 0;
    if (t <= 0) continue;
    const k = keyOf(c), g = out.get(k) ?? { pool: c.pool || "B", sub: c.sub || "", ...(c.nl === undefined ? {} : { nl: !!c.nl }), total: 0, kind: "D", formula: "", dice: [] };
    g.total += t; out.set(k, g);
  }
  const groups = [...out.values()];
  if (factor === 1) return groups;
  // v0.0.798: each subtype halved once over its pools (halveBuckets), not each group on its own
  const bySub = new Map();
  for (const g of groups) (bySub.get(g.sub) ?? bySub.set(g.sub, []).get(g.sub)).push(g);
  for (const list of bySub.values()) { const h = halveBuckets(list, factor); list.forEach((g, k) => { g.total = h[k]; }); }
  return groups.filter(g => g.total > 0);
}
/**
 * Pure (v0.0.797; was conditions.mjs halveComps, which halved the parts' sum and could take a subtype to 0): halves damage parts in place, each
 * subtype once over its pools (v0.0.798: halveBuckets), the cut taken from the pool's last parts of it first. Returns the parts.
 */
export function halveInPlace(comps) {
  const groups = new Map();
  for (const c of comps ?? []) { const k = `${c.pool || "B"}|${c.sub || ""}`; (groups.get(k) ?? groups.set(k, []).get(k)).push(c); }
  // v0.0.798: each subtype halved once over its pools (halveBuckets); a pool's cut is taken from its last parts first
  const bySub = new Map();
  for (const [k, list] of groups) { const sub = k.split("|")[1]; (bySub.get(sub) ?? bySub.set(sub, []).get(sub)).push({ pool: k.split("|")[0], list, total: list.reduce((t, c) => t + (Number(c.total) || 0), 0) }); }
  for (const bs of bySub.values()) {
    const h = halveBuckets(bs);
    bs.forEach((b, j) => {
      let cut = b.total - h[j];
      for (let i = b.list.length - 1; i >= 0 && cut > 0; i--) { const v = Number(b.list[i].total) || 0, k = Math.min(v, cut); b.list[i].total = v - k; cut -= k; }
    });
  }
  return comps;
}
/** Pure: each group's half, rounded up: { first, rest } (first: rounded up; rest: what is left). Nothing is made or lost. */
export function splitComps(comps, factor = 1) {
  const first = [], rest = [], groups = groupComps(comps, factor), bySub = new Map();
  for (const g of groups) (bySub.get(g.sub) ?? bySub.set(g.sub, []).get(g.sub)).push(g);
  // v0.0.798: the first creature takes each subtype's rounded-up half, the odd point in the pool with more of it (halveBuckets); the other the rest
  const half = new Map();
  for (const list of bySub.values()) { const h = halveBuckets(list); list.forEach((g, k) => half.set(g, h[k])); }
  for (const g of groups) {
    const a = half.get(g) ?? 0, b = g.total - a;
    if (a) first.push({ ...g, total: a, formula: `${a}` });
    if (b) rest.push({ ...g, total: b, formula: `${b}` });
  }
  return { first, rest };
}
/** Pure: half of each group, rounded up (Ricochet: the second creature takes half of the damage dealt). */
export const halveComps = (comps, factor = 1) => splitComps(comps, factor).first;
/** Pure: the held buckets { B: {l, n}, M: {l, n} } split, each bucket rounded up for the first: { first, rest } (when the components aren't known). */
export function splitBuckets(a) {
  const first = { B: { l: 0, n: 0 }, M: { l: 0, n: 0 } }, rest = { B: { l: 0, n: 0 }, M: { l: 0, n: 0 } };
  for (const p of ["B", "M"]) for (const k of ["l", "n"]) { const t = Number(a?.[p]?.[k]) || 0, h = Math.ceil(t / 2); first[p][k] = h; rest[p][k] = t - h; }
  return { first, rest };
}
/** Pure: the components' totals after Resist / Weak / Immune ({ B, M }: chatcards.mjs afterResist) as buckets, each pool keeping its Lethal and Nonlethal share. */
export function toBuckets(comps, after, nlDefault = false) {
  const share = p => { const all = (comps ?? []).filter(c => (c.pool === "M" ? "M" : "B") === p), tot = all.reduce((x, c) => x + (Number(c.total) || 0), 0), n = all.filter(c => c.nl ?? nlDefault).reduce((x, c) => x + (Number(c.total) || 0), 0); return tot ? n / tot : (nlDefault ? 1 : 0); };
  const cut = (v, p) => { const k = Math.round((Number(v) || 0) * share(p)); return { l: (Number(v) || 0) - k, n: k }; };
  return { B: cut(after?.B, "B"), M: cut(after?.M, "M") };
}
/** Pure: no Resistance and no Immunity, the creature's own Weakness (Bear the Blow: "your Resistance and Immunity don't reduce your part"). */
export const weakOnly = mods => ({ resist: {}, immune: [], weak: { ...(mods?.weak ?? {}) } });
const total = a => a.B.l + a.B.n + a.M.l + a.M.n;

/**
 * The held damage of `subject` is split with the Reaction's user (split: { actorUuid, by, unresisted, less }). opts: the applyToActor options ({ comps, factor,
 * from, nl }: the card's components when it has them). `a` is changed in place to the subject's part; the user's part is applied to the user.
 * Returns { mine, theirs } (the totals before Guard) or null.
 */
export async function applySplit(subject, a, split, opts = {}) {
  let doc = null; try { doc = await fromUuid(split.actorUuid); } catch (e) { doc = null; }
  const user = doc?.documentName === "Actor" ? doc : doc?.actor ?? null;
  if (!user || user.uuid === subject.uuid) return null;
  let mine, theirs, how = "";
  if (opts.comps?.length) {
    const CC = await import("./chatcards.mjs"), { dmgModsOf, damageSrc } = await import("./ccdamage.mjs");
    const { first, rest } = splitComps(opts.comps, opts.factor ?? 1), src = damageSrc({ ...opts.from, originUuid: opts.from?.uuid }, opts.comps);
    theirs = toBuckets(rest, CC.afterResist(rest, dmgModsOf(subject, src)), !!opts.nl);
    const own = dmgModsOf(user, src);
    mine = toBuckets(first, CC.afterResist(first, split.unresisted ? weakOnly(own) : own), !!opts.nl);
  } else {   // a damage with no components (an old card's Apply): the held buckets, already past the subject's Resistance
    const s = splitBuckets(a); mine = s.first; theirs = s.rest; how = " (split after the ally's Resistance: this damage has no types)";
  }
  // v0.1.32 (Bear the Blow: "Your part is reduced by 3"): the Reaction's heldLess, on its user's part
  const less = Math.max(0, Number(split.less) || 0), was = total(mine);
  if (less) { const { absorbGuard } = await import("./guard.mjs"); mine = absorbGuard(less, mine).a; }
  const off = was - total(mine);
  a.B = theirs.B; a.M = theirs.M; delete a.subs;   // v0.0.797: the split changed the pools: a later halving halves the buckets
  const { sysLine } = await import("./sysmsg.mjs"), esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  try { await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: user }), content: sysLine("fa-people-arrows", `<b>${esc(split.by || "The Reaction")}</b>: <b>${esc(user.name)}</b> takes <b>${total(mine)}</b> of the damage (half, rounded up${split.unresisted ? "; no Resistance or Immunity on it" : ""}${off ? `; ${off} less` : ""}), <b>${esc(subject.name)}</b> the other <b>${total(theirs)}</b>${how}.`, "fxm") }); } catch (e) { /* no line */ }
  if (total(mine) > 0) { const D = await import("./damage.mjs"); await D.applyToActor(user, mine, { announce: true, from: opts.from ?? null, shared: true, landed: opts.landed ?? null, tick: opts.tick, tickCuts: [...(opts.tickCuts ?? []), "half"] }); }
  return { mine: total(mine), theirs: total(theirs) };
}
