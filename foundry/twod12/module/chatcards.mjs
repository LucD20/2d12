// v0.0.283 (pack chat-cards, Lucas's design 2026-11-07; brief: foundry/mockups/chat-cards-brief.md): the attack roll card, the Save card and the
// damage message, drawn from a model stored on the message (flags.twod12.cc). Pure: no Foundry here, so the tests load it.
// The card is drawn for each viewer (the render hook in twod12.mjs calls render with that viewer's view): the GM sees everything; a player may have
// the enemy Defenses or the target details hidden by the GM; Designer mode (a client setting) adds the odds, the Ruler line and the Mithril mark.
// The message's stored content is the GM's view without Designer mode (the fallback when the hook can't run).
import { picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { esc, wash, tierOfLabel } from "./util.mjs";
import { TWOD12 } from "./config.mjs";   // v0.0.457: the damage types' colors
import { mergeDiceLine } from "./dicemerge.mjs";
import { halveBuckets } from "./share.mjs";   // v0.0.797-798: the one rounding of a halved subtype
import { weaponLineHtml } from "./weaponprops.mjs";
import { bbKey, bbResolve, BB_LIMIT, BB_NAMES, nameLessCount } from "./calc.mjs";

/* ------------------------------------------------------------------ small pieces */
/** The subtypes' names and the card's ink for them (brief section 3; the others keep the system's ink). */
export const SUBS = Object.fromEntries(Object.entries(TWOD12.subtypes).filter(([k]) => k).map(([k, n]) => [k, [n, TWOD12.subtypeInk[k]]]));   // v0.0.457: config.mjs's colors (one hue a type)
const subInk = s => SUBS[s]?.[1] ?? "#4a443b";
export const subStyle = s => `color:${subInk(s)};--sc-d:${TWOD12.subtypeColors?.[s] ?? subInk(s)}`;
export const subName = s => SUBS[s]?.[0] ?? (s || "Untyped");
/** A subtype's code in its color ("Ho"). */
export const subCode = s => (s ? `<span class="cc-sub" style="${subStyle(s)}">${esc(s)}</span>` : "");
const POOL = { B: "Vigor", M: "Resolve", C: "Vigor or Resolve" };
/** The pool's icon: a heart for Vigor, a brain for Resolve (both for a [C] choice). */
export const poolIc = p => (p === "M" ? '<i class="dti dti-r cc-pr" aria-hidden="true"></i>'
  : p === "C" ? '<i class="dti dti-v cc-pv" aria-hidden="true"></i><i class="dti dti-r cc-pr" aria-hidden="true"></i>'
    : '<i class="dti dti-v cc-pv" aria-hidden="true"></i>');
const poolSr = p => `<span class="cc-sr">${POOL[p] ?? "Vigor"}</span>`;
const sg = n => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
const modCls = n => (n >= 0 ? "cc-plus" : "cc-minus");
/** A modifier written in its color: "+2 Signature" blue, "−1 Situational" red. */
export const modTxt = (v, label) => `<span class="${modCls(v)}">${sg(v)}${label ? ` ${esc(label)}` : ""}</span>`;
/** The gold divider: one diamond (above the effect text and the Trigger line) or three (above the Flavor line). */
export const divider = (n = 1) => `<div class="cc-div" aria-hidden="true"><span></span><i>${"◆".repeat(n)}</i><span></span></div>`;
const tierCls = (tier, crit) => (crit ? "crit" : `t${tier}`);
/** The values of one d12 group: a 12 counts 11 and is rolled again. */
export const dieValue = faces => (faces ?? []).reduce((a, f) => a + (f === 12 ? 11 : f), 0);
/** v0.0.489 (Lucas): polyhedral SVG silhouettes for expanded chat dice (d4 triangle, d6 square, d8 diamond, d10 kite, d12 pentagon). */
export function polyDieHtml(faces, val, { cls = "cc-ddie", boom = false, chain = false, ex = false } = {}) {
  const f = Number(faces) || 6;
  const shape = f === 4 ? '<polygon points="14,2 26,24 2,24"/>'
    : f === 8 ? '<polygon points="14,1.5 26.5,14 14,26.5 1.5,14"/>'
      : f === 10 ? '<polygon points="14,1.5 25,11.5 14,26.5 3,11.5"/>'
        : f === 12 ? '<polygon points="14,1.5 26,10.2 21.4,24.5 6.6,24.5 2,10.2"/>'
          : '<rect x="3" y="3" width="22" height="22" rx="3.5"/>';
  const ty = f === 4 ? 18 : f === 10 ? 13 : 14.5;
  const txt = `${val}${ex ? "!" : ""}`;
  return `<span class="${cls} d${f}${boom ? " boom" : ""}${chain ? " chain" : ""}${ex ? " ex" : ""}"><svg viewBox="0 0 28 28" aria-hidden="true">${shape}<text x="14" y="${ty}" text-anchor="middle" dominant-baseline="central">${txt}</text></svg></span>`;
}
const die = (f, chain = false) => polyDieHtml(12, f, { cls: "cc-die", boom: f === 12, chain });
const dieGroup = faces => `<span class="cc-dg">${(faces ?? []).map((f, i) => die(f, i > 0)).join("")}</span>`;

/** The view a user gets: view({ gm, hideDef, hideTgt, designer, author, owner }). */
export const viewOf = (o = {}) => ({ gm: !!o.gm, hideDef: !o.gm && !!o.hideDef, hideTgt: !o.gm && !!o.hideTgt, designer: !!o.designer, author: !!o.author || !!o.gm, owns: o.owns ?? (() => !!o.gm) });
export const FULL_VIEW = viewOf({ gm: true });

/* ------------------------------------------------------------------ the Tier ladder */
/** The three ranges of a DC, as totals: "≤10 · 11–17 · 18+" for DC 11. */
export const ranges = dc => [`≤${dc - 1}`, `${dc}–${dc + 6}`, `${dc + 7}+`];
/** Where the total's arrow sits on the bar (%): a 21-step scale from DC−7 to DC+13, clamped to 4%–95%. */
export const arrowPos = (total, dc) => Math.min(95, Math.max(4, ((total - (dc - 7) + 0.5) / 21) * 100));
const segMid = t => (t - 0.5) * (100 / 3);
const CRIT_MID = 95;   // the CRIT zone's middle (the last 30% of Tier 3: 90% to 100% of the ladder)
/** The base Tier of a total (before Doubles). */
export const baseTier = (total, dc) => (total < dc ? 1 : total < dc + 7 ? 2 : 3);
/**
 * The ladder's model: { segs: [{ tier, label, lit }], arrow: { pos, faded }, up: pos | null, critZone: "" | "pale" | "solid" }.
 * r: { total, dc, tier, base, crit, doubles }; hide: the enemy Defense is hidden (labels "Tier N", the arrow in the middle of its Tier).
 */
export function ladderModel(r, hide = false) {
  const dc = Number(r.dc) || 13, base = r.base ?? baseTier(r.total, dc), tier = r.tier ?? base;
  // v0.0.418 (Lucas, playtest 5, C8): a Critical from Doubles (or three of a kind) raises the roll too: its "↑" goes over the CRIT zone
  const critUp = !!r.crit && (tier > base || (!!r.doubles && base === 3)), raised = tier > base || critUp;
  const labels = hide ? ["Tier 1", "Tier 2", "Tier 3"] : ranges(dc);
  const pos = hide ? segMid(base) : arrowPos(r.total, dc);
  return {
    segs: [1, 2, 3].map(t => ({ tier: t, label: labels[t - 1], lit: t === tier })),
    arrow: { pos, faded: raised, total: r.total },
    up: critUp ? CRIT_MID : raised ? segMid(tier) : null,
    // v0.0.418 (C9): the CRIT zone only on an actual Critical (it was shown pale on every Tier 3)
    critZone: tier === 3 && r.crit ? "solid" : ""
  };
}
/** The ladder: a button (it opens the breakdown below it). thin: the small ladder of a creature's row. */
export function ladderHtml(r, { hide = false, thin = false, id = "", open = false } = {}) {
  const m = ladderModel(r, hide);
  const segs = m.segs.map(s => `<span class="cc-seg s${s.tier}${s.lit ? " lit" : ""}">${s.tier === 3 && m.critZone ? `<span class="cc-czone ${m.critZone}" aria-hidden="true">Crit</span>` : ""}<span class="cc-sl">${esc(s.label)}</span></span>`).join("");
  const arrow = `<span class="cc-arrow${m.arrow.faded ? " faded" : ""}" style="left:${m.arrow.pos.toFixed(1)}%" aria-hidden="true"><b>${m.arrow.total}</b><i></i></span>`;
  const up = m.up !== null ? `<span class="cc-arrow up" style="left:${m.up.toFixed(1)}%" aria-hidden="true"><b>↑</b><i></i></span>` : "";
  const lbl = `Total ${r.total}, ${r.crit ? "Critical" : `Tier ${r.tier}`}${m.up !== null ? " (raised by Doubles)" : ""}. Show the roll`;
  return `<button type="button" class="cc-ladder${thin ? " thin" : ""}" data-cc-toggle="${esc(id)}" aria-expanded="${open}" aria-label="${esc(lbl)}"><span class="cc-arrows">${arrow}${up}</span><span class="cc-bar">${segs}</span></button>`;
}

/* ------------------------------------------------------------------ the Tier stamp */
export function stampHtml(r, { hide = false } = {}) {
  const raised = r.tier > (r.base ?? r.tier);
  const line = r.crit ? "Critical" : raised ? "Doubles ↑" : hide ? "" : `vs ${r.dcLabel ?? "DC"} ${r.dc}`;
  // v0.0.348 (Lucas: "doubles need to be clearer; we already have green for the Tiers and blue for a Critical: a golden outline?"): a roll with
  // Doubles has a gold outline and a "Doubles" tag on its stamp
  // v0.0.350 (Lucas: "no 'Doubles' word on the outline; the Doubles inside the Tier square with the golden background"): the outline alone, and the
  // stamp's "Doubles ↑" line in gold
  return `<div class="cc-stamp ${tierCls(r.tier, r.crit)}${r.doubles ? " dbl" : ""}"${r.doubles ? '' : ""}><small>${r.crit ? "CRIT" : "TIER"}</small><b>${r.tier}</b>${line ? `<small class="cc-stl${/Doubles/.test(line) ? " dbl" : ""}">${esc(line)}</small>` : ""}</div>`;
}
/** A small Tier pill (22px, the numeral) or a word pill ("Tier 2"). */
export const tierPill = (tier, crit = false, word = false, dbl = false) => `<span class="cc-pill ${tierCls(tier, crit)}${word ? " word" : ""}${dbl ? " dbl" : ""}"${dbl ? '' : ""}>${word ? (crit ? "Critical" : `Tier ${tier}`) : `T${tier}`}</span>`;   // v0.0.287 (Lucas): "T1", squared like the trait chips

/* ------------------------------------------------------------------ the roll breakdown */
/**
 * The Boons and Banes of a roll, one per line, each with its source and its name ("Boon · Flanking · Field"). v0.0.301 (PACK BB): each is +1 / -1;
 * one past the limit of its name (2) is +0 ("over the Field limit"); the ones with no source line (added by hand) have no name.
 * r: { boonFaces, baneFaces (a 1 for each that counts), sources: [{ name, boons, banes, bb }], five }.
 */
export function boonBaneLines(r) {
  const raw = [];
  for (const [kind, key, faces, sign] of [["boon", "boons", r.boonFaces, 1], ["bane", "banes", r.baneFaces, -1]]) {
    const used = {};
    let kept = 0;
    for (const s of r.sources ?? []) for (let i = 0; i < (Number(s[key]) || 0); i++) {
      const k = bbKey(s.bb), over = !!k && (used[k] = (used[k] ?? 0) + 1) > BB_LIMIT;
      raw.push({ kind, val: over || r.five ? 0 : sign, name: nameLessCount(String(s.name ?? "").replace(/\s*\((?!\d+\))[^)]*\)\s*$/, ""), s[key]), bb: k ? BB_NAMES[k] : "", over, count: 1 });   // v0.0.756
      if (!over) kept++;
    }
    if (!r.five) for (let i = kept; i < (faces ?? []).length; i++) raw.push({ kind, val: sign, name: "", bb: "", over: false, count: 1 });
  }
  const out = [];
  for (const x of raw) {
    const prev = out.find(y => y.kind === x.kind && y.name === x.name && y.bb === x.bb && y.over === x.over);
    if (prev) { prev.val += x.val; prev.count += 1; } else out.push(x);
  }
  return out;
}
/** The result chips of a breakdown's Total row. */
export function resultChips(r, { save = false, hide = false } = {}) {
  if (save) return `<span class="cc-pill word ${tierCls(r.tier, false)}">Their Tier ${r.tier}</span>`;
  const base = r.base ?? r.tier;
  if (r.crit) {
    const why = r.triple ? "three of a kind" : r.doubles && base === 3 ? "Doubles" : hide ? "" : `${r.dc + 20}+`;
    return `<span class="cc-pill word crit">Tier 3 → Critical${why ? ` · ${why}` : ""}</span>`;
  }
  if (r.tier > base) return `<span class="cc-pill word ${tierCls(r.tier, false)}">Tier ${base} → Tier ${r.tier} · Doubles</span>`;
  return `<span class="cc-pill word ${tierCls(r.tier, false)}">Tier ${r.tier}${r.forced ? " (forced)" : ""}</span>`;
}
/* ---- v0.0.533 (Lucas, 2026-11-27, foundry/mockups/roll-breakdown: design C, "the written sum"): the roll's breakdown as a sum written on paper.
   Every line starts with its number in one column: the dice's sum (the dice beside it), each Modifier, then one line "Boons and Banes" with what
   they add after cancelling and a few words on the cancelling; under it each Boon and Bane on its own line, number first, its name after it with
   its kind in words ("(Field)"); one that does not count is struck through with its reason, its number 0; a rule, then the total against the
   Defense (today's badge) and the Tier. Behind the ladder's click, as before (it replaces the labels' column of v0.0.283 / v0.0.301 / v0.0.347). */
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
/** A source's name on the card: its trailing "(Orc Warrior)" / "(Doomed)" left out, as the lines before it did. */
// v0.0.781: a trailing tag goes ("High cover (Doomed)"), never a token's number ("Obscured by Goblin (2)"; the same at line 116 and actions.mjs chips)
const bbName = s => String(s ?? "").replace(/\s*\((?!\d+\))[^)]*\)\s*$/, "");
/**
 * The written sum's model, from a roll row (ccRowOf; a Save's result row). Pure. Counted with the system's rule (calc.mjs bbCount, bbResolve):
 * a name's limit of 2 a side, Favored / Doomed counting 5 once, cancelling, 5 or more left. A source { fav: true } / { doom: true } (v0.0.533,
 * stored at roll time) is a Favored / Doomed source by name; a roll Favored or Doomed with none (a card posted before v0.0.533) gets one entry with
 * no name. Boons or Banes the row counts beyond its named sources (by hand, before v0.0.292) are one entry with no name. The total is the roll's own:
 * when the parts don't reach it the difference is that unnamed entry. { dice: [{ faces, dbl, off }], diceSum, note, mods, entries, B, N, net, add,
 * state, cancel, total, tier, base, crit, critWhy, raised }.
 */
export function rollSumModel(r, { save = false, hide = false } = {}) {
  const groups = [r.d1 ?? [], r.d2 ?? []], dropped = Array.isArray(r.dropped) && r.dropped.length ? r.dropped : null;
  const firsts = [...groups, ...(dropped ? [dropped] : [])].map(f => f[0]);
  // Doubles: the two dice whose first faces match (Favored: any pair of the three, the dropped one too)
  const dblAt = i => !!r.doubles && firsts.some((f, j) => j !== i && f === firsts[i]);
  const dice = [...groups.map((faces, i) => ({ faces, dbl: dblAt(i), off: false })), ...(dropped ? [{ faces: dropped, dbl: dblAt(2), off: true }] : [])];
  const diceSum = dieValue(groups[0]) + dieValue(groups[1]);
  // the Modifiers: the roll's own (the first, even at 0: it names what was added), then any other that is not 0 (the dialog's Flat)
  const modList = (r.mods ?? []).filter((x, i) => x && (Number(x.v) || (i === 0 && String(x.label ?? "").trim()))).map(x => ({ v: Number(x.v) || 0, label: String(x.label ?? "") || "Modifier" }));
  const modSum = modList.reduce((s, m) => s + m.v, 0);
  // the entries, in the order of the sources: a name's limit a side (calc.mjs BB_LIMIT), Favored / Doomed counting 5 once
  const used = { boon: {}, bane: {} }, seen = { boon: false, bane: false }, entries = [];
  for (const s of r.sources ?? []) {
    const name = nameLessCount(bbName(s.name), Number(s.boons) || Number(s.banes)), k = bbKey(s.bb);   // v0.0.756: "−2 Vulnerable", not "Vulnerable 2"
    // v0.0.536 (book, Chapter 1): Favored / Doomed are not Boons or Banes: an entry that counts 0 (it decides the dice)
    if (s.fav || s.doom) { const side = s.fav ? "boon" : "bane"; entries.push({ side, name, n: 0, counted: 0, kind: "", special: s.fav ? "Favored" : "Doomed", again: seen[side] }); seen[side] = true; continue; }
    for (const [side, n] of [["boon", Math.max(0, Number(s.boons) || 0)], ["bane", Math.max(0, Number(s.banes) || 0)]]) {
      if (!n) continue;
      let counted = n;
      if (k) { const before = used[side][k] ?? 0; counted = Math.max(0, Math.min(n, BB_LIMIT - before)); used[side][k] = before + n; }
      entries.push({ side, name, n, counted, kind: k ? BB_NAMES[k] : "", special: "" });
    }
  }
  // a roll Favored or Doomed with no source named for it (a card posted before v0.0.533, a Check's own switch): one entry, no name
  if (r.state && !r.five && !seen[r.state === "favored" ? "boon" : "bane"]) { const side = r.state === "favored" ? "boon" : "bane"; entries.push({ side, name: "", n: 0, counted: 0, kind: "", special: r.state === "favored" ? "Favored" : "Doomed" }); seen[side] = true; }
  const sum = side => entries.filter(e => e.side === side && !e.special).reduce((a, e) => a + e.counted, 0);
  // Boons or Banes the roll counted beyond its named sources (no state: the row's faces are the counts): one entry with no name a side
  for (const [side, faces] of [["boon", r.boonFaces], ["bane", r.baneFaces]]) { const more = (faces ?? []).length - sum(side); if (more > 0) entries.push({ side, name: "", n: more, counted: more, kind: "", special: "" }); }
  const count = side => entries.filter(e => e.side === side).reduce((a, e) => a + e.counted, 0);
  let B = count("boon"), N = count("bane");
  let res = bbResolve(B, N, seen.boon, seen.bane);
  // the total is the roll's: what the parts don't explain is an entry with no name (never a number the roll didn't add)
  const gap = Number(r.total) - diceSum - modSum - res.add;
  if (Number.isFinite(gap) && gap !== 0) {
    const side = gap > 0 ? "boon" : "bane", e = entries.find(x => x.side === side && !x.name && !x.special);
    if (e) { e.n += Math.abs(gap); e.counted += Math.abs(gap); } else entries.push({ side, name: "", n: Math.abs(gap), counted: Math.abs(gap), kind: "", special: "" });
    B = count("boon"); N = count("bane"); res = bbResolve(B, N, seen.boon, seen.bane);
  }
  const state = r.state || res.state, add = res.add, net = res.net;
  const base = r.base ?? r.tier, tier = r.tier;
  const crit = !save && !!r.crit;
  const critWhy = !crit ? "" : r.triple ? "three of a kind" : r.doubles && base === 3 ? "Doubles" : hide ? "" : "20 over";
  return { dice, diceSum, mods: modList, entries, B, N, net, add, state, cancel: !!seen.boon && !!seen.bane, total: r.total, tier, base, crit, critWhy, raised: !crit && tier > base, forced: !!r.forced, capped: Number(r.capped) || 0,
    note: dropped ? `3d12, the ${dropped[0]} is dropped` : "" };
}
/** The cancelling in a few words, for the line "Boons and Banes": "2 and 2 cancel", "4 Boons, 3 Banes", "Favored: 5 Boons left" ("" for one side alone). */
// v0.0.536 (book, Chapter 1): Favored and Doomed name the dice; the Boons and Banes beside them cancel as usual, at most 4 counting
export function rollSumCancel(m) {
  const bb = (m.B && m.N ? (m.net === 0 ? `${m.B} and ${m.N} cancel` : `${plural(m.B, "Boon")}, ${plural(m.N, "Bane")}`) : "") + (Math.abs(m.net) > 4 ? `${m.B && m.N ? "; " : ""}4 of ${Math.abs(m.net)} count` : "");
  if (m.state) return `<b>${m.state === "favored" ? "Favored" : "Doomed"}</b>${bb ? `; ${bb}` : ""}`;
  if (m.cancel) return `Favored and Doomed cancel${bb ? `; ${bb}` : ""}`;
  return bb;
}
/** One Boon or Bane's words after its number: its name, then its kind or why it does not count, in parentheses. */
function rollSumName(e) {
  const nm = esc(e.name || (e.special || (e.side === "boon" ? "Boon" : "Bane")));
  const why = e.special ? (e.again ? `(${e.special}: counts once)` : `(${e.name ? `${e.special}: ` : ""}3d12, the two ${e.special === "Favored" ? "highest" : "lowest"})`)
    : e.counted === 0 ? `(${e.kind}: ${BB_LIMIT} at most)` : e.counted < e.n ? `(${e.kind}: ${e.counted} of ${e.n} count)` : e.kind ? `(${e.kind})` : "";
  return `${e.counted === 0 && !e.special ? `<s>${nm}</s>` : nm}${why ? ` <span class="cc-rb-k">${why}</span>` : ""}`;
}
/** A d12 as rolled, for the written sum: an exploded 12 in the accent, then what it rolled again and "11 + 6"; a Doubles die outlined; the dropped die quiet. */
// v0.0.894 (Lucas, Fight 2's notes: a Doomed roll's "2, 12, 4" read as three dice): an exploded die is one framed group that ends with its own total
// ("11 + 4 = 15"), and the groups stand apart, so a die rolled again never reads as another die
const rbDieGroup = d => `<span class="cc-rb-dg${d.off ? " off" : ""}${(d.faces ?? []).length > 1 ? " chain" : ""}">${(d.faces ?? []).map((f, i) => `${polyDieHtml(12, f, { cls: `cc-die${d.dbl && i === 0 ? " dbl" : ""}`, boom: f === 12, chain: i > 0 })}`).join("")}${(d.faces ?? []).length > 1 ? `<span class="cc-rb-q">${d.faces.map(x => (x === 12 ? 11 : x)).join(" + ")} = <b>${dieValue(d.faces)}</b></span>` : ""}<span class="cc-sr">${d.off ? "dropped: " : ""}${(d.faces ?? []).join(", ")}</span></span>`;
/**
 * The breakdown panel (v0.0.533: design C, the written sum; rollSumModel). r: a roll row ({ d1, d2, dropped, doubles, crit, triple, base, tier,
 * total, dc, dcLabel, state, five, boonFaces, baneFaces, sources, mods: [{ v, label }], name }). hide: the enemy Defense hidden by the GM (the badge
 * keeps its word, not its number; a Critical by 20 over says no why). save: a Save (the target's roll: "Their Tier", no Critical); lead: a line
 * above the sum ("Goblin Archer rolls"). applied: the effects the damage takes from, a line under the total (each a link). foot: HTML that ends the
 * panel (v0.0.986: the weapon and its properties, weaponprops.mjs).
 */
export function breakdownHtml(r, { hide = false, save = false, id = "", open = false, applied = [], lead = "", foot = "" } = {}) {
  const m = rollSumModel(r, { save, hide });
  const num = (n, cls = "") => `<span class="cc-rb-n${cls ? ` ${cls}` : ""}">${n}</span>`;
  const scls = n => (n > 0 ? "plus" : n < 0 ? "minus" : "zero");
  const lines = [num(m.diceSum) + `<div class="cc-rb-t"><span class="cc-rb-dice">${m.dice.map(rbDieGroup).join("")}</span>${m.note ? ` <span class="cc-rb-q">${esc(m.note)}</span>` : ""}</div>`];
  for (const x of m.mods) lines.push(num(sg(x.v), x.v ? scls(x.v) : "") + `<div class="cc-rb-t">${esc(x.label)}</div>`);
  if (m.entries.length) {
    const rows = m.entries.map(e => `<span class="cc-rb-e${e.counted === 0 && !e.special ? " off" : ""}"><span class="cc-rb-en ${e.counted === 0 && !e.special ? "off" : e.side}">${e.special ? "" : e.counted === 0 ? "0" : sg(e.side === "boon" ? e.counted : -e.counted)}</span><span class="cc-rb-nm">${rollSumName(e)}</span></span>`).join("");
    const words = rollSumCancel(m);
    lines.push(num(sg(m.add), scls(m.add)) + `<div class="cc-rb-t"><b>Boons and Banes</b>${words ? ` <span class="cc-rb-q cc-rb-g">${words}</span>` : ""}<div class="cc-rb-sub">${rows}</div></div>`);
  }
  const why = m.crit ? `Critical${m.critWhy ? ` · ${m.critWhy}` : ""}` : m.raised ? `Tier ${m.base} → Tier ${m.tier} · Doubles` : m.capped ? `Tier ${m.capped} counts as Tier ${m.tier}` : m.forced ? "Forced" : "";
  lines.push(`<div class="cc-rb-tot cc-rb-totrow"><span class="cc-rb-vs">Total</span>${why ? `<span class="cc-rb-why">${esc(why)}</span>` : ""}<b class="cc-total">${esc(m.total)}</b></div>`);
  // v0.0.347: "Applied": the effects this roll's damage takes something from (Killer's Focus), each a link that opens it (a line of its own under the total)
  const app = (applied ?? []).length ? `<div class="cc-rb-app">Applied: ${applied.map(a => (a.uuid ? `<a class="content-link" draggable="true" data-link data-uuid="${esc(a.uuid)}" aria-label="Open ${esc(a.name)}"><i class="fa-solid fa-sparkles" aria-hidden="true"></i>${esc(a.name)}</a>` : `<span>${esc(a.name)}</span>`)).join(", ")}</div>` : "";
  return `<div class="cc-break cc-rb${open ? " open" : ""}" data-cc-panel="${esc(id)}">${lead ? `<p class="cc-rb-lead">${esc(lead)}</p>` : ""}<div class="cc-rb-sum">${lines.join("")}</div>${app}${foot}</div>`;
}

/* ------------------------------------------------------------------ outcomes */
/**
 * One line per pool: "♥ 1d8 Sl · 🧠 2d6 + 1d6 Ho". parts: [{ pool, t: "2d6" | "2", sub }]; a pool with nothing is left out. Parts of the same pool
 * join with "+" (one icon); consecutive parts with the same subtype share its code.
 */
export function poolLines(parts) {
  const by = new Map();
  for (const p of parts ?? []) { if (!p || !String(p.t ?? "").trim() || String(p.t) === "0") continue; const k = p.pool || "B"; if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
  return ["B", "M", "C"].filter(k => by.has(k)).map(k => {
    const ps = by.get(k), bits = [];
    ps.forEach((p, i) => { const next = ps[i + 1]; bits.push(`${esc(p.t)}${!next || next.sub !== p.sub ? (p.sub ? ` ${subCode(p.sub)}` : "") : ""}`); });
    return `<span class="cc-pl">${poolIc(k)}${poolSr(k)} ${bits.join(" + ")}</span>`;
  }).join('<span class="cc-dot" aria-hidden="true"> · </span>');
}
/**
 * v0.0.317 (Lucas: "Frightened could fit next to 'and' but goes into a new paragraph"): a rider with buttons in it is one sentence that flows on
 * from the ↳ (cc-rtext, inline, no box); a rider of plain words keeps its framed chip.
 */
export const riderHtml = h => (/<a\b|class="fxname"|data-twod12-inline/.test(h)
  ? `<div class="cc-rider cc-rflow"><span class="cc-rtext"><span class="cc-rarrow" aria-hidden="true">↳</span> ${h}</span></div>`
  : `<div class="cc-rider"><span class="cc-rarrow" aria-hidden="true">↳</span> <span class="cc-rchip">${h}</span></div>`);
/** The outcome of one Tier: the damage line, then each rider on its own line ("↳ Pushed 2"). o: { parts, riders: [html] } */
export function outcomeHtml(o, { none = "" } = {}) {
  const dmg = poolLines(o?.parts);
  const riders = (o?.riders ?? []).filter(Boolean).map(riderHtml).join("");
  if (!dmg && !riders) return none ? `<div class="cc-none">${esc(none)}</div>` : "";
  return `${dmg ? `<div class="cc-dmgline">${dmg}</div>` : ""}${riders}`;
}

/* ------------------------------------------------------------------ the header and the target line */
const FREQ = { round: "Round", encounter: "Encounter", turn: "Turn", atwill: "At-will", daily: "Daily" };
const chevSvg = '<svg class="cc-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L8 6L4 9.5Z"/></svg>';
const marginClsOf = (tier, crit) => (crit ? "cc-m-crit" : tier === 3 ? "cc-m-t3" : tier === 2 ? "cc-m-t2" : "cc-m-t1");
const isRxCost = m => m?.freq === "reaction" || /\b\d+R\b/.test(String(m?.cost ?? ""));

/** v0.0.556 (Direction 3 Option B): full-width editorial result strip (Tier pill + Total vs AD/DC + chevron + full-width ladder). */
export function resultStripHtml(r, { hide = false, id = "r0", save = false } = {}) {
  const raised = !save && (r.tier > (r.base ?? r.tier));
  const pill = tierPill(r.tier, !save && !!r.crit, true, !save && !!r.doubles);
  const vs = hide && !save ? "" : `<span class="cc-res-vs">vs ${esc(r.dcLabel ?? "DC")} ${esc(r.dc)}</span>`;
  const tag = !save && r.crit ? '<span class="cc-res-tag crit">Critical</span>' : raised ? '<span class="cc-res-tag dbl">Doubles ↑</span>' : r.capped ? `<span class="cc-res-tag">Tier ${r.capped} counts as ${r.tier}</span>` : r.forced ? '<span class="cc-res-tag">Forced</span>' : "";
  return `<div class="cc-res"><button type="button" class="cc-res-hd" data-cc-toggle="${esc(id)}" aria-expanded="false">${pill}<b class="cc-res-tot">${esc(r.total)}</b>${vs}${tag}${chevSvg}</button>${ladderHtml(save ? { ...r, crit: false, dcLabel: "DC" } : r, { hide, id })}</div>`;
}

/** Pure: a card title's size by its length (the head's rule; v0.0.597: the damage card's too, so a long Lingering title wraps, smaller, never cut). */
export const nameCls = name => { const n = String(name ?? "").length; return n >= 20 ? " xlong" : n >= 14 ? " long" : ""; };
/**
 * v0.0.880 (Lucas, 2026-12-19: "When an action isn't supposed to be used, like Raven's Beak against a non-prone creature, it should show a small
 * mark on the chat card, just a subtle warning symbol"; the reason on hover, as he chose): the warnings the use broke (its Requirement, a target
 * out of range...), the same the roll window showed (actions.mjs dlgWarns), kept on the card model. Pure.
 */
export function warnMark(warns) {
  const w = (warns ?? []).map(x => String(x ?? "").trim()).filter(Boolean);
  if (!w.length) return "";
  const why = w.join(" · ");
  return ` <i class="fa-solid fa-triangle-exclamation cc-warn" role="img" aria-label="${esc(why)}" data-tooltip="${esc(why)}"></i>`;
}
export function headHtml(m, { cardBtn = true } = {}) {
  const fqKey = isRxCost(m) ? "reaction" : (m.freq || "");
  const chip = [FREQ[m.freq] ?? "", m.cost].filter(Boolean).join(" · ");
  const fqDot = fqKey && fqKey !== "none" ? `<i class="cc-fq fq-${esc(fqKey)}" aria-hidden="true"></i>` : "";
  const ncls = nameCls(m.name);
  const title0 = cardBtn
    ? `<button type="button" class="cc-name${ncls}" data-twod12="ccCard">${esc(m.name)}${m.auto ?? ""}</button>`
    : `<b class="cc-name${ncls}">${esc(m.name)}${m.auto ?? ""}</b>`;
  const title = `${title0}${warnMark(m.warns)}`;
  const ovHtml = m.overcast?.labels?.length ? `<div class="cc-tline cc-ov"><b>Overcast</b>${m.overcast.cost ? ` (+${m.overcast.cost} Surge)` : ""}: ${m.overcast.html ?? esc(m.overcast.labels.join(" \u00b7 "))}</div>` : "";
  if (m.traitsHtml) {
    return `<div class="cc-head${wash(fqKey)}">${title}${chip ? `<span class="cc-cost f-${esc(fqKey || "none")}">${fqDot}${esc(chip)}</span>` : ""}</div><div class="cc-traits"><span class="cc-trlist">${m.traitsHtml}</span></div>${ovHtml}`;
  }
  return `<div class="cc-head${wash(fqKey)}">${title}${chip ? `<span class="cc-cost f-${esc(fqKey || "none")}">${fqDot}${esc(chip)}</span>` : ""}</div>${ovHtml}`;
}
/**
 * v0.0.285 (Lucas, after v0.0.284): the attack card's target goes to the bottom, beside its buttons, as on the damage message: the top keeps
 * "Targets ✦ Distance" (the area button for an Area Action); the bottom row has the retarget button, "→ the target" and Damage / Card.
 */
export function metaLineHtml(m, { areaOnly = false } = {}) {
  const t = m.tline ?? {};
  if (areaOnly) return t.area ? `<div class="cc-tline meta"><span class="cc-mll"><span><b class="cc-ml">Area:</b> ${t.area}</span></span></div>` : "";
  const left = [
    t.dist ? `<span><b class="cc-ml">Distance:</b> ${esc(t.dist)}</span>` : "",
    t.area ? `<span><b class="cc-ml">Area:</b> ${t.area}</span>` : ""
  ].filter(Boolean).join("");
  const right = !t.area && t.targets && !/^(self|you)$/i.test(String(t.targets).trim()) ? `<span class="cc-mlr"><b class="cc-ml">Target:</b> ${esc(t.targets)}</span>` : "";
  return left || right ? `<div class="cc-tline meta"><span class="cc-mll">${left}</span>${right}</div>` : "";
}
/* v0.0.764 (Lucas, 2026-12-14, the damage window): the card's once-a-round extra buttons (v0.0.710, v0.0.711) are gone: the foot is the target and
   Damage, and Damage opens the window where the extras are ticked (actions.mjs openDamage). */
export function footHtml(m, view = FULL_VIEW, { damage = "rollDamage", hasDamage = m.hasDamage, locked = m.locked, target = true } = {}) {   // v0.0.287: the Save card's too
  if (!target) return hasDamage ? `<div class="cc-foot">${`<button type="button" class="cc-btn small primary" data-twod12="${damage}"><i class="fa-solid fa-dice" aria-hidden="true"></i> Damage</button>`}</div>` : "";
  const t = m.tline ?? {}, n = t.names ?? [];
  // v0.0.867 (Lucas, 2026-12-19: "X is Judged by Y" goes "inside the Judge chat card [...] a template for future abilities that apply things"):
  // what the Action applied to a target is a word beside its name (t.applied: { name: word }), not a line of its own after the card
  const ap = t.applied ?? {}, apWords = n.map(x => ap[x]).filter(Boolean);
  const apHtml = w => `<span class="cc-fapp"><i class="fa-solid fa-check" aria-hidden="true"></i> ${esc(w)}</span>`;
  const names = n.length === 1 ? `<b class="cc-tname">${esc(n[0])}</b>${ap[n[0]] ? apHtml(ap[n[0]]) : ""}` : n.length ? `<b class="cc-tname">${n.length} targets</b>${apWords.length ? apHtml(`${apWords.length} ${apWords[0]}`) : ""}` : '<span class="cc-muted">No target</span>';
  const re = view.author && !locked && t.retarget !== false ? `<button type="button" class="cc-icon" data-twod12="${esc(t.retargetKind ?? "retargetAction")}" aria-label="Target the selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i></button>` : "";
  const dmg = hasDamage ? `<button type="button" class="cc-btn small primary" data-twod12="${damage}"><i class="fa-solid fa-dice" aria-hidden="true"></i> Damage</button>` : "";
  return `<div class="cc-foot">${re}<span class="cc-ftgt">${names}</span>${dmg}</div>`;
}
const noTargetFoot = view => `${view.author ? '<button type="button" class="cc-icon" data-twod12="ccDmgTarget" aria-label="Target the selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i></button>' : ""}<span class="cc-ftgt"><span class="cc-muted">No target</span></span>`;
export const dmgFootHtml = (din, view = FULL_VIEW) => `<div class="cc-foot cc-dfoot">${din.row || noTargetFoot(view)}</div>${din.extra ?? ""}`;
const designerFoot = (lines, view) => (view.designer && lines.filter(Boolean).length ? `<div class="cc-designer">${lines.filter(Boolean).join("<br>")}</div>` : "");
const playerFoot = txt => `<div class="cc-pfoot">${esc(txt)}</div>`;

/* ------------------------------------------------------------------ the attack card */
/** Which dice a creature kept, under its ladder (several targets with 3d12): "Favored: keeps 7 · 7 for Doubles, Tier 2 ↑ Tier 3". */
export function keptNote(r) {
  if (!r.dropped) return "";
  const kept = `${dieValue(r.d1)} · ${dieValue(r.d2)}`;
  if (r.state === "doomed") return "";   // v0.0.588 (playtest 19: "No reason to include what doomed is on a multi-target chat card"); its word is colored (defHtml)
  if (r.state === "favored") return r.triple ? `Favored: three of a kind, a Critical` : r.doubles ? `Favored: the two highest, ${kept}, and a pair: Doubles${r.tier > r.base ? `, Tier ${r.base} ↑ Tier ${r.tier}` : ""}` : `Favored: the two highest, ${kept}`;
  return `Normal: the first two, ${kept}`;
}
/** v0.0.588 (playtest 19: "do make '1 Boon · Doomed' colored"): a target's Defense line, its words in their colors (Boons, Banes, Favored, Doomed). */
const defHtml = (r, hide) => [hide ? "" : esc(`${r.dcLabel ?? "DC"} ${r.dc}`), r.banes ? `<span class="cc-w-bane">${r.banes} Bane${r.banes === 1 ? "" : "s"}</span>` : "", r.boons ? `<span class="cc-w-boon">${r.boons} Boon${r.boons === 1 ? "" : "s"}</span>` : "", r.state === "favored" ? '<span class="cc-w-fav">Favored</span>' : r.state === "doomed" ? '<span class="cc-w-doom">Doomed</span>' : ""].filter(Boolean).join(" \u00b7 ");
const critLine = (m, rows, hide) => {
  if (!m.critHtml || !rows.some(r => r.tier === 3)) return "";
  const any = rows.some(r => r.crit);
  // I4 (playtest 24): once its dice are rolled, the Critical is a line of the damage breakdown; the box goes
  if ((m.dmg?.groups ?? []).some(g => (g.comps ?? []).some(c => c.crit))) return "";
  if (any) return `<div class="cc-critbox"><span class="cc-critlbl on">Critical</span><span class="cc-crittxt">${m.critHtml}</span></div>`;
  return "";   // v0.0.342 (Lucas: "the Critical should only show if it has been rolled"); was: the Critical's line with how to get one ("Doubles, or 33+")
};
/** Pure (v0.0.489, Lucas): show Bloodied / Strained lines on targeted cards only when a target is actually Bloodied / Strained (before roll or after Apply). */
export function showStateLine(m, label, text = "") {
  // v0.0.885 (Lucas, Ash Cult playtest: Earth Blast's "On Tier 3, Pushed 1" showed on a Tier 2 that Bloodied the Templar; book, Chapter 2,
  // Effect Timing): a line that names its Tiers shows only once a target rolled one of them (none rolled yet: shown)
  const named = [...String(text ?? "").replace(/<[^>]*>/g, "").matchAll(/\bTiers? ([123](?:\s*(?:,|or|and)\s*[123])*)/g)].flatMap(x => x[1].match(/[123]/g).map(Number));
  const tiers = (m?.rows ?? []).map(r => Number(r?.tier)).filter(t => t >= 1 && t <= 3);
  if (["Bloodied", "Strained", "Bloodied/Strained"].includes(label) && named.length && tiers.length && !tiers.some(t => named.includes(t))) return false;
  if (label === "Bloodied/Strained") return showStateLine(m, "Bloodied") || showStateLine(m, "Strained");   // v0.0.678 (E9): one line, either state
  if (label !== "Bloodied" && label !== "Strained") return true;
  const rows = m?.rows ?? [], drows = m?.dmg?.rows ?? [];
  const tracked = rows.some(r => r && ("preB" in r || "preS" in r)) || drows.length > 0;
  if (!tracked) return true;
  if (label === "Bloodied") return rows.some(r => !!r?.preB) || drows.some(d => !!d?.pre?.b || !!d?.applied?.post?.b || ["bloodied", "both", "down"].includes(d?.applied?.state));
  return rows.some(r => !!r?.preS) || drows.some(d => !!d?.pre?.s || !!d?.applied?.post?.s || ["strained", "both", "down"].includes(d?.applied?.state));
}

/** v0.0.678: a Bloodied / Strained line (E9: "Bloodied/Strained" too). */
const isStateLine = l => l.label === "Bloodied" || l.label === "Strained" || l.label === "Bloodied/Strained";

export function attackCardHtml(m, view = FULL_VIEW) {
  const hide = view.hideDef, rows = m.rows ?? [], one = rows.length <= 1;
  // v0.0.388 (pack ONE): the damage, once rolled, is drawn on this card (m.dmg); the Damage button goes
  const din = m.dmg ? damageInHtml(m.dmg, view, { retarget: one && view.author && !m.locked && m.tline?.retarget !== false ? (m.tline?.retargetKind ?? "retargetAction") : "" }) : null, inMain = one && din?.compact;
  const settled = (m.dmg?.rows ?? []).length > 0 && m.dmg.rows.every(x => x.applied);
  const btns = inMain ? dmgFootHtml(din, view) : footHtml(m, view, din ? { hasDamage: false, locked: true } : {});
  const dpart = din && !inMain ? din.part : "";
  // v0.0.561: Attack chat cards keep ONLY Effect, Setup (before applying), triggered Bloodied/Strained, and interactive Area button
  // v0.0.678 (Cheap Distraction, Low Blow): a Bloodied / Strained line written above the roll (the card's top) shows too, as the ones after
  // v0.0.813 (the armor-arming-doublet recipe: Break Free's card lost it): a line an item adds, named by its source (worn), shows too
  const topLines = m.card ? (m.card.top ?? []).filter(l => l.label === "Effect" || l.worn || (!settled && l.label === "Setup") || (isStateLine(l) && showStateLine(m, l.label, l.html))) : [];
  const beforeLines = m.card ? (m.card.before ?? []).filter(l => isStateLine(l) && showStateLine(m, l.label, l.html)) : [];
  const stateAfter = m.card ? cardLinesHtml((m.card.after ?? []).filter(l => isStateLine(l) && showStateLine(m, l.label, l.html))) : "";
  const effects = m.effectsHtml && rows.some(r => r.tier >= (m.effectsFrom ?? 1)) && !topLines.some(l => l.label === "Effect") ? `<div class="cc-effect"><b>Effect:</b> ${m.effectsHtml}</div>` : "";
  const special = "";
  const des = designerFoot([...(m.designer?.odds ?? []).map(o => `Odds${o.name ? ` (${esc(o.name)})` : ""}: ${esc(o.text)}`), m.designer?.mithril ? `Automation: ${esc(m.designer.mithril)}` : ""], view);
  const pf = hide ? playerFoot("Enemy Defenses hidden by the GM") : "";
  const topBlock = m.card ? cardLinesHtml(topLines) + cardLinesHtml(beforeLines) : (settled ? "" : m.setupHtml ?? "");
  const head = `${headHtml(m)}${settled ? "" : metaLineHtml(m, { areaOnly: true })}${topBlock}`;
  const bestRow = rows.reduce((b, x) => (!b || (x.crit && !b.crit) || (!b.crit && (x.tier ?? 0) > (b.tier ?? 0)) ? x : b), null);
  const wpn = r => weaponLineHtml(m.weapon, r, { hidden: hide || view.hideTgt });   // v0.0.986: the weapon's properties, in the roll's fold
  const mCls = bestRow ? marginClsOf(bestRow.tier ?? 1, !!bestRow.crit) : "cc-m-t1";
  if (one) {
    const r = rows[0];
    const body = `<div class="cc-body">${resultStripHtml(r, { hide, id: "r0" })}${breakdownHtml(r, { hide, id: "r0", applied: m.applied ?? [], foot: wpn(r) })}${inMain ? din.main : ""}<div class="cc-outcome">${outcomeHtml(inMain ? { ...(m.outcomes?.[r.tier] ?? {}), parts: [] } : m.outcomes?.[r.tier])}</div>${critLine(m, rows, hide)}${effects}</div>`;
    return `<div class="cc-card cc-attack ${mCls}${inMain ? " withdmg" : ""}${settled ? " settled" : ""}${r.uuid ? "" : " notgt"}">${head}${special}${body}${stateAfter}${dpart}${m.extraHtml ?? ""}${btns}${des}${pf}</div>`;
  }
  // several targets: zero-footer layout (⊕ Retarget + Damage / Apply all on the Shared Roll bar)
  const sh = m.shared ?? {};
  const reBtn = view.author && !m.locked && !(m.dmg?.rows ?? []).some(x => x.applied) && m.tline?.retarget !== false ?   /* v0.0.588: also after the damage, until a row is applied */ `<button type="button" class="cc-icon" data-twod12="${esc(m.tline?.retargetKind ?? "retargetAction")}" aria-label="Target the selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i></button>` : "";
  const sharedBar = actHtml => `<div class="cc-shared"><span class="cc-shl">${(sh.d ?? []).map(dieGroup).join("")}${sh.mod ? `<span class="cc-shmod">${sg(sh.mod)}</span>` : ""}</span><span class="cc-shr">${reBtn}${actHtml}</span></div>${(m.applied ?? []).length ? `<div class="cc-applied-row"><span class="cc-bl">Applied</span> ${m.applied.map(a => (a.uuid ? `<a class="content-link" draggable="true" data-link data-uuid="${esc(a.uuid)}"><i class="fa-solid fa-sparkles"></i>${esc(a.name)}</a>` : esc(a.name))).join(" ")}</div>` : ""}`;
  const isNoEffect = rs => !rs.length || (rs.length === 1 && /^no effect\.?$/i.test(String(rs[0]).replace(/<[^>]+>/g, "").trim()));
  if (m.dmg) {
    const d = dmgParts(m.dmg, view, { riders: false, idp: "d" });
    // the audit, F1-002: the creatures with the Critical row are a block of their own, before the others on Tier 3
    const own = d.groups.some(g => g.crit), critOf = x => own && x.tier === 3 && !!x.crit, blockOf = x => (critOf(x) ? 4 : x.tier);
    const tiers = [...new Set([...rows, ...d.groups].map(blockOf))].filter(t => t > 0).sort((a, b) => b - a);
    const nameBtn = (r, k) => `<button type="button" class="cc-cnbtn" data-cc-toggle="l${k}" aria-expanded="false"><span class="cc-cname">${esc(r.name)}</span></button>`;
    const ladderPanel = (r, k) => `<div class="cc-break cc-lad" data-cc-panel="l${k}"><div class="cc-ladcap">${defHtml(r, hide)}${hide ? "" : ` · rolled ${Number(r.total) || 0}`}</div>${ladderHtml(r, { hide, id: `l${k}` })}${wpn(r)}</div>`;
    const tgroups = tiers.map(block => {
      const t = Math.min(block, 3), who = rows.map((r, k) => ({ r, k })).filter(x => blockOf(x.r) === block);
      const gi = d.groups.findIndex(g => blockOf(g) === block), g = gi >= 0 ? d.groups[gi] : null;
      const hasDmg = g ? (g.comps ?? []).length > 0 && d.sum(g.comps) > 0 : !!poolLines(m.outcomes?.[t]?.parts);
      const rawRiders = (m.outcomes?.[t]?.riders ?? []).filter(Boolean);
      const noEff = !hasDmg && isNoEffect(rawRiders);
      const dline = noEff ? '<span class="cc-noeff">No effect.</span>' : g ? d.poolBtnOf(gi) : poolLines(m.outcomes?.[t]?.parts);
      const dbreak = !noEff && g ? d.poolBreakOf(gi) : "";
      const all = "";   // v0.0.588 (playtest 19: "I dont think we need the apply all button per tier, just in general"): the card's one Apply all (allTop)
      const riders = noEff ? "" : rawRiders.map(riderHtml).join("");
      const oneRow = ({ r, k }) => {
        const di = d.rows.findIndex(x => (x.uuid && x.uuid === r.uuid) || (!x.uuid && x.name === r.name));
        const row = di >= 0 ? d.rowHtml(di, nameBtn(r, k)) : `<div class="cc-trow">${nameBtn(r, k)}</div>`;
        return row + ladderPanel(r, k);
      };
      const stem = n => String(n ?? "").replace(/\s+\d+$/, "");
      const clusters = [];
      for (const x of who) { const c = clusters.find(y => stem(y[0].r.name) === stem(x.r.name)); if (c) c.push(x); else clusters.push([x]); }
      const lines = clusters.map((cl, ci) => {
        if (cl.length === 1) return oneRow(cl[0]);
        const idx = cl.map(({ r }) => d.rows.findIndex(x => (x.uuid && x.uuid === r.uuid) || (!x.uuid && x.name === r.name))).filter(i => i >= 0);
        const pendC = idx.filter(i => !d.rows[i].applied), id = `c${block}_${ci}`;
        const act = !view.author || view.hideTgt ? "" : pendC.length ? `<button type="button" class="cc-btn small primary cc-rbtn" data-twod12="ccApplyAll" data-rows="${pendC.join(",")}">Apply${pendC.length < idx.length ? ` (${pendC.length})` : ""}</button>` : (idx.length ? '<span class="cc-muted">✓ Applied</span>' : "");
        const name = `<button type="button" class="cc-cnbtn cc-clusbtn" data-cc-toggle="${id}" aria-expanded="false"><span class="cc-cname">${cl.length}× ${esc(stem(cl[0].r.name))}</span>${chevSvg}</button>`;
        return `<div class="cc-trow cc-clus">${name}${act}</div><div class="cc-break cc-clp" data-cc-panel="${id}">${cl.map(oneRow).join("")}</div>`;
      }).join("");
      const extra = g ? (g.rows ?? []).filter(i => !rows.some(r => (d.rows[i]?.uuid && d.rows[i].uuid === r.uuid) || d.rows[i]?.name === r.name)).map(i => d.rowHtml(i)).join("") : "";
      return `<div class="cc-tg2"><div class="cc-tg2h">${tierPill(t, g?.crit ?? false, true)}<span class="cc-tg2d">${dline}</span>${all}</div>${dbreak}${riders}${t === 3 ? critLine(m, who.map(x => x.r), hide) : ""}<div class="cc-trows">${lines}${extra}</div></div>`;
    }).join("");
    const pendAll = d.rows.filter(r => !r.applied);
    const allTop = view.author && !view.hideTgt && pendAll.length > 1 ? `<button type="button" class="cc-btn small primary" data-twod12="ccApplyAll">Apply all</button>` : "";
    return `<div class="cc-card cc-attack many v398 ${mCls}${settled ? " settled" : ""}">${head}${special}${sharedBar(allTop)}<div class="cc-groups2">${tgroups}</div>${stateAfter}${d.note}${effects}${m.extraHtml ?? ""}${des}${pf}</div>`;
  }
  const dmgTop = m.hasDamage ? `<button type="button" class="cc-btn small primary" data-twod12="rollDamage"><i class="fa-solid fa-dice" aria-hidden="true"></i> Damage</button>` : "";
  const stem = n => String(n ?? "").replace(/\s+\d+$/, "");
  const preRow = ({ r, k }) => {
    const def = defHtml(r, hide);
    const meta = def ? `<span class="cc-cdef">${def}</span>` : "";
    const tot = hide ? "" : `<span class="cc-svtot">${esc(r.total)}</span>`;
    return `<div class="cc-trow cc-mtrow"><button type="button" class="cc-cnbtn" data-cc-toggle="r${k}" aria-expanded="false"><span class="cc-cname">${esc(r.name)}</span>${meta}${tot}${chevSvg}</button>${keptNote(r) ? `<div class="cc-muted cc-kept">${esc(keptNote(r))}</div>` : ""}${breakdownHtml(r, { hide, id: `r${k}`, foot: wpn(r) })}</div>`;
  };
  const preGroups = [3, 2, 1].map(t => {
    const who = rows.map((r, k) => ({ r, k })).filter(x => x.r.tier === t);
    if (!who.length) return "";
    const anyCrit = who.some(x => x.r.crit), anyDbl = who.some(x => x.r.doubles);
    const dline = poolLines(m.outcomes?.[t]?.parts);
    const rawRiders = (m.outcomes?.[t]?.riders ?? []).filter(Boolean);
    const noEff = !dline && isNoEffect(rawRiders);
    const riders = noEff ? "" : rawRiders.map(riderHtml).join("");
    const clusters = [];
    for (const x of who) { const c = clusters.find(y => stem(y[0].r.name) === stem(x.r.name)); if (c) c.push(x); else clusters.push([x]); }
    const lines = clusters.map((cl, ci) => {
      if (cl.length === 1) return preRow(cl[0]);
      const id = `pc${t}_${ci}`;
      return `<div class="cc-trow cc-clus"><button type="button" class="cc-cnbtn cc-clusbtn" data-cc-toggle="${id}" aria-expanded="false"><span class="cc-cname">${cl.length}× ${esc(stem(cl[0].r.name))}</span>${chevSvg}</button></div><div class="cc-break cc-clp" data-cc-panel="${id}">${cl.map(preRow).join("")}</div>`;
    }).join("");
    const headRight = noEff ? '<span class="cc-tg2d"><span class="cc-noeff">No effect.</span></span>' : dline ? `<span class="cc-tg2d"><span class="cc-dmgline">${dline}</span></span>` : "";
    return `<div class="cc-tg2"><div class="cc-tg2h">${tierPill(t, anyCrit, true, anyDbl)}${headRight}</div>${riders}${t === 3 ? critLine(m, who.map(x => x.r), hide) : ""}<div class="cc-trows">${lines}</div></div>`;
  }).join("");
  return `<div class="cc-card cc-attack many ${mCls}">${head}${special}${sharedBar(dmgTop)}<div class="cc-groups2">${preGroups}</div>${stateAfter}${effects}${dpart}${m.extraHtml ?? ""}${des}${pf}</div>`;
}

/* ------------------------------------------------------------------ the Save card */
/** The creatures of a Save card: [{ uuid, name, result, damageDone, hasDamage }] (a one-target card of v0.0.283 kept its target and result alone). */
export const saveCreatures = m => m.creatures ?? (m.target ? [{ uuid: m.target.uuid, name: m.target.name, result: m.result ?? null, damageDone: !!m.damageDone, hasDamage: !!m.hasDamage }] : []);
/**
 * v0.0.431 (Lucas, 2026-11-18: "Yes to card mockup", foundry/mockups/save-card; playtest 5, C10): the Save card in the attack card's parts, no look of
 * its own. Before the roll: the Tiers as the card writes them (its model's Tier labels: "Tier 1 or 2", an empty Tier 3 not written), quiet and
 * inline (no band, no rider box; a Tier with damage keeps its damage line), then the card's lines after them (its Effect) and the Roll button. One
 * creature rolled: the attack card's stamp ("TIER 2, vs DC 13") and ladder (a click opens the breakdown) and only the rolled Tier's words. Several
 * creatures: a row each (its Tier pill and total, a click opens its roll; or its Roll button), then the Tiers rolled as the attack card's groups
 * (the Tier, the names, its words); while one still has to roll, the quiet lines stay under them. A Save Action has no Critical (the book,
 * Chapter 1): its stamp and ladder never show one.
 * v0.0.784 ([Chain]'s Save kind, plan 4.2 step 4): on a [Chain, Save] card (m.chain) the creatures save one at a time, in the chain's order: no
 * Roll all, no Roll on its rows (the chain's row that is now has the one Roll), no retarget of its own (the chain's head has it); a row shows
 * once rolled (its Tier, its damage), and the chain's block follows.
 * v0.0.785 (Lucas, 2026-12-15: mockup B, foundry/mockups/chain/4-save-B.html): ONE list. The Save's head carries where the chain is ("Body Save ·
 * DC 14 · Chain 2 of 4"), then the Tier lines, the stop's line and one row a creature in the chain's order (chatcards chainParts): before Begin
 * its order controls, then Waiting, the Roll of the row now, and once rolled its Tier (its Critical too), total and damage controls on that same
 * row ("Stops" on the row that stopped it); the chain's foot under the list. Ended and every damage applied, it folds as a settled Save card.
 */
export function saveCardHtml(m, view = FULL_VIEW) {
  const ch = m.chain?.rows?.length ? m.chain : null, cp = ch ? chainParts(ch, view, { link: "" }) : null;
  const cs = saveCreatures(m), one = cs.length <= 1 && !ch, r = one ? cs[0]?.result ?? null : null;
  const anyRolled = cs.some(c => c.result), rolled = cs.filter(c => c.result), unrolled = cs.filter(c => !c.result);
  const out = t => outcomeHtml(m.tiers?.[t], { none: "No effect." });
  const words = list => list.filter(Boolean).reduce((a, h) => (a ? `${a}${/[.!?]$/.test(a.replace(/<[^>]+>/g, "").trim()) ? " " : "; "}${h}` : h), "");
  const inline = t => {
    const o = m.tiers?.[t] ?? {}, dmg = poolLines(o.parts), riders = words(o.riders ?? []);
    return dmg ? `<span class="cc-dmgline">${dmg}</span>${riders ? `; ${riders}` : ""}` : riders || "No effect.";
  };
  const labels = m.card?.tiers?.length ? m.card.tiers : ["Tier 1", "Tier 2", "Tier 3"];
  const quiet = `<div class="cc-stiers">${labels.map(l => {
    const t = tierOfLabel(l);
    return `<div class="cc-stier t${t}">${tierPill(t)}<span class="cc-stxt">${inline(t)}</span></div>`;
  }).join("")}</div>`;
  const rollBtn = i => `<button type="button" class="cc-btn small primary" data-twod12="saveRoll" data-idx="${i}">Roll</button>`;
  const saveDmg = cs.some(c => c.result && c.hasDamage && !c.damageDone);
  const settled = cs.length > 0 && (ch ? cp.over : cs.every(c => c.result)) && ((m.dmg?.rows ?? []).length > 0 ? m.dmg.rows.every(x => x.applied) : !saveDmg && !m.dealing);   // v0.1.24: dealing: its damage is on the way (inline.mjs saveDamage), no button and not folded yet   // v0.0.785: a chain, once it has ended
  const ownedUnrolled = unrolled.filter(c => view.owns(c.uuid));
  const reBtn = !ch && view.author && !anyRolled && m.tline?.retarget !== false ? `<button type="button" class="cc-icon" data-twod12="retargetSave" aria-label="Target the selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i></button>` : "";
  const d = m.dmg ? dmgParts(m.dmg, view, { riders: false, idp: "d" }) : null;
  const pendDmg = d ? d.rows.filter(x => !x.applied).length : 0;
  const barAct = ownedUnrolled.length > 1 && !ch ? `<button type="button" class="cc-btn small primary" data-twod12="saveRollAll">Roll all</button>`
    : saveDmg ? `<button type="button" class="cc-btn small primary" data-twod12="ccSaveDamage"><i class="fa-solid fa-dice" aria-hidden="true"></i> Damage</button>`
    : (view.author && !view.hideTgt && pendDmg > 1 ? `<button type="button" class="cc-btn small primary" data-twod12="ccApplyAll">Apply all</button>` : "");
  const chSub = ch ? `<span class="cc-dot" aria-hidden="true"> · </span>Chain ${cp.sub}` : "";   // v0.0.785: where the chain is, in the Save's head
  const saveHead = `<div class="cc-savehead"><span class="cc-sh-l"><b>${esc(m.saveName)}</b><span class="cc-dot" aria-hidden="true"> · </span><span class="cc-sh-dc">DC ${m.dc}</span>${chSub}</span><span class="cc-sh-r">${cp?.retarget ?? reBtn}${barAct}</span></div>`;

  let body = "";
  if (one && r) {
    // Single target rolled: Option B Result Strip + breakdown + outcome (and inline damage if rolled)
    const din = m.dmg ? damageInHtml(m.dmg, view) : null;
    body = `<div class="cc-body">${resultStripHtml(r, { save: true, id: "s0" })}${breakdownHtml(r, { save: true, id: "s0", lead: r.name ? `${r.name} rolls` : "" })}${din?.compact ? din.main : ""}<div class="cc-outcome">${din?.compact ? outcomeHtml({ ...(m.tiers?.[r.tier] ?? {}), parts: [] }) : out(r.tier)}</div></div>${din?.compact ? dmgFootHtml(din, view) : (m.dmg ? dmgAsPart(m.dmg, view) : cs[0].name ? `<div class="cc-foot"><span class="cc-ftgt"><b class="cc-tname">${esc(cs[0].name)}</b></span></div>` : "")}`;   // v0.0.969 (Lucas: Anoint in Ash, Tier 3): the target's name stays with no damage to apply
  } else if (!one) {
    // v0.0.602 (playtest 22: War Howl's card jumped: "after Roll all the card shrinks and the Damage button moves down, then up again after
    // Damage"): several creatures keep one layout from the first click to the last: the card's Tier lines stay where they are (a Tier's line
    // takes its rolled damage in place of its formula, a Tier nobody got is dimmed), and each creature keeps its row in the order it was
    // targeted (its Roll button, then its Tier and total, then its damage's Apply): reserved lines, nothing reordered, the buttons in place.
    const tiersIn = l => { const n = [...String(l).matchAll(/[123]/g)].map(x => Number(x[0])); return n.length ? [...new Set(n)] : [tierOfLabel(l)]; };
    const hit = new Set(rolled.map(c => c.result.tier));
    const lines = labels.map(l => {
      const ts = tiersIn(l), t = tierOfLabel(l);
      const gis = d ? ts.map(x => d.groups.findIndex(g => g.tier === x)).filter(i => i >= 0) : [];
      const riders = words(m.tiers?.[t]?.riders ?? []);
      const txt = gis.length ? `${gis.map(gi => d.poolBtnOf(gi)).join('<span class="cc-dot" aria-hidden="true"> / </span>')}${riders ? `; ${riders}` : ""}` : inline(t);
      const off = anyRolled && !ts.some(x => hit.has(x)) ? " off" : "";
      return `<div class="cc-stierw"><div class="cc-stier t${t}${off}">${tierPill(t)}<span class="cc-stxt">${txt}</span></div>${gis.map(gi => d.poolBreakOf(gi)).join("")}</div>`;
    }).join("");
    // v0.0.785: a chain's one list: a rolled link is its creature's Save row (found by its token, the Save card's idx kept), every other the chain's
    const chainSaveRow = (r, k) => {
      const i = cs.findIndex(c => (r.uuid && c.uuid === r.uuid) || (!r.uuid && c.name === r.name)), c = cs[i];
      if (!((r.state === "done" || r.state === "stop") && c?.result)) return cp.rowHtml(r, k);
      const crit = !!(r.crit ?? c.result.crit);
      const face = `<span class="chn-av">${r.img ? picHtml(r.img, { framed: true }) : ""}</span>`;
      const nameBtn = `<button type="button" class="cc-cnbtn cc-svbtn" data-cc-toggle="s${i}" aria-expanded="false">${tierPill(c.result.tier, crit)}${face}<span class="cc-cname">${esc(c.name)}</span><span class="cc-svtot">${c.result.total}</span></button>`;
      const mark = r.state === "stop" ? `<span class="chn-stopmark">${fai("fa-ban")} Stops</span>` : "";
      const di = d ? d.rows.findIndex(x => (x.uuid && x.uuid === c.uuid) || (!x.uuid && x.name === c.name)) : -1, a = di >= 0 && !view.hideTgt ? d.actsOf(di) : null;
      const hid = di >= 0 && view.hideTgt ? `<span class="cc-muted">${d.rows[di].applied ? "✓ Applied" : "Waiting for the GM"}</span>` : "";
      const acts = a ? `${a.applied ? `<span class="cc-chk" aria-hidden="true">✓</span>${a.chip}` : ""}${a.btns}` : hid;
      return `<div class="cc-crow chn-it ${r.state}" data-i="${r.i}"><span class="chn-num">${k + 1}</span>${nameBtn}<span class="cc-cdef">${mark}${acts}</span>${a?.adj ?? ""}</div>${breakdownHtml(c.result, { save: true, id: `s${i}` })}`;
    };
    const crows = ch ? cp.rows.map(chainSaveRow).join("") : cs.map((c, i) => {
      if (!c.result) return `<div class="cc-crow"><span class="cc-pill">&ndash;</span><span class="cc-cname">${esc(c.name)}</span><span class="cc-cdef">${view.owns(c.uuid) ? rollBtn(i) : '<span class="cc-muted">Waiting…</span>'}</span></div>`;
      const nameBtn = `<button type="button" class="cc-cnbtn cc-svbtn" data-cc-toggle="s${i}" aria-expanded="false">${tierPill(c.result.tier)}<span class="cc-cname">${esc(c.name)}</span><span class="cc-svtot">${c.result.total}</span></button>`;
      const di = d ? d.rows.findIndex(x => (x.uuid && x.uuid === c.uuid) || (!x.uuid && x.name === c.name)) : -1;
      const row = di >= 0 ? d.rowHtml(di, nameBtn) : `<div class="cc-crow cc-svrow">${nameBtn}</div>`;
      return row + breakdownHtml(c.result, { save: true, id: `s${i}` });
    }).join("");
    body = ch ? `<div class="cc-stiers cc-svlines">${lines}</div>${cp.rule}<div class="cc-crows chn-rows">${crows}</div>${cp.foot}${d?.note ?? ""}`
      : `<div class="cc-stiers cc-svlines">${lines}</div><div class="cc-crows cc-svrows">${crows}</div>${d?.note ?? ""}`;
  } else {
    // Single target waiting (or no target)
    const waitRow = !cs.length ? '<div class="cc-muted cc-wait">No target.</div>'
      : `<div class="cc-crow"><span class="cc-pill">&ndash;</span><span class="cc-cname">${esc(cs[0].name)}</span><span class="cc-cdef">${view.owns(cs[0].uuid) ? rollBtn(0) : '<span class="cc-muted">Waiting…</span>'}</span></div>`;
    body = `${quiet}${waitRow}`;
  }
  const topLines = m.card ? cardLinesHtml((m.card.top ?? []).filter(l => l.label === "Effect" || l.worn || l.label === "Trigger" || l.label === "Interrupt" || (!settled && l.label === "Setup"))) : "";
  const trig = m.card ? cardLinesHtml((m.card.before ?? []).filter(l => isStateLine(l) && showStateLine(m, l.label, l.html))) : triggerLineHtml(m);
  const special = "";
  const des = designerFoot([m.designer?.mithril ? `Automation: ${esc(m.designer.mithril)}` : ""], view);
  const after = m.card ? cardLinesHtml((m.card.after ?? []).filter(l => (l.label === "Effect" || isStateLine(l)) && showStateLine(m, l.label, l.html))) : "";
  const bestTier = rolled.length ? Math.min(...rolled.map(c => c.result.tier)) : 0;
  const mCls = bestTier ? marginClsOf(bestTier, false) : "cc-m-gold";
  const foldChips = () => {
    const stem = n => String(n ?? "").replace(/\s+\d+$/, ""), list = [];
    for (const c of ch ? cs.filter(x => x.result) : cs) {   // v0.0.785: a chain's creatures that rolled (its Critical shown), never one not reached
      const t = c.result?.tier ?? 1, k = !!ch && !!c.result?.crit, s = stem(c.name), prev = list.find(x => x.t === t && x.k === k && x.s === s);
      if (prev) prev.n += 1; else list.push({ t, k, s, n: 1 });
    }
    list.sort((a, b) => a.t - b.t);
    return list.map(x => `<span class="cc-foldc">${tierPill(x.t, x.k)} ${x.n > 1 ? `${x.n}× ` : ""}${esc(x.s)}</span>`).join("");
  };
  // v0.0.885 (Lucas, Ash Cult playtest: "Stone slab button should persist on the chat card, like the 'prone'"): a settled card keeps the Effect
  // lines that hold a button (Fault Line's Stone Slab), under its result; the rest of them folds away as before
  const kept = settled && m.card ? cardLinesHtml([...(m.card.top ?? []), ...(m.card.after ?? [])].filter(l => l.label === "Effect" && /data-twod12-inline/.test(l.html ?? ""))) : "";
  const content = settled && !one
    ? `${saveHead}<details class="cc-fold"><summary class="cc-foldsum"><span class="cc-foldchips">${foldChips()}</span>${chevSvg}</summary><div class="cc-foldbody">${body}</div></details>${kept}`
    : `${settled ? "" : topLines}${saveHead}${settled ? "" : trig}${body}${settled ? kept : after}`;
  return `<div class="cc-card cc-save ${mCls}${one ? "" : " many"}${settled ? " settled" : ""}${ch ? " chn" : ""}">${headHtml(m)}${settled ? "" : metaLineHtml(m, { areaOnly: true })}${special}${content}${des}</div>`;
}

/** v0.0.728 (Lucas on v0.0.727: "The skill check on the chat has too horizontal lines at the bottom. I thought we solved this issue overall"):
 * a Check's card (roll.mjs rollCheck, inline.mjs doCheck: one helper, the inline chip had kept the pre-v0.0.617 pattern): an Action's card without
 * its foot ("No target", with or without the rule before it) and without the empty outcome box. */
export const checkCardContent = opts => cardContent(opts)
  .replace(/(?:<hr class="cc-hr">)?<div class="cc-foot">(?:(?!<div)[\s\S])*?<\/div>/, "").replace(/<div class="cc-outcome">\s*<\/div>/, "");
/* ------------------------------------------------------------------ the Trigger line, the non-roll card (brief sections 12 and 13) */
const plainLen = h => String(h ?? "").replace(/<[^>]*>/g, "").trim().length;
const fadeWrap = (cls, html) => (plainLen(html) > 155 ? `<div class="${cls} cc-fade"><div class="cc-fade-in">${html}</div><span class="cc-fade-more" aria-hidden="true">more ▾</span></div>` : `<div class="${cls}">${html}</div>`);
/**
 * Pack CARD-ONE step 3: the card's own lines (cardlines.mjs, from the card model) on a chat card, in the card's order, in the Trigger line's
 * tight look: the lines before the roll (Requirement, Prerequisite, Interrupt / Trigger, Setup, the card's own lines), a Version's Special, the
 * card's Special. A card posted before this version has no m.card: it keeps its Setup and Trigger lines.
 */
// v0.0.639 (Lucas, checklist on v0.0.638: "default long cards like Judge to also have the fade and click to expand, it is mostly rules things"):
// every long line folds (its first lines, "more"), whatever its label; a short one is written whole
// v0.0.728 (Lucas on v0.0.727: Tumble's Checks "doesnt have a button to roll and you need to open the description"): a folded line's Check chips
// are repeated under it, always in view (checkRowHtml)
export const checkChipsOf = html => String(html ?? "").match(/<a\b[^>]*data-twod12-inline="Check"[^>]*>[\s\S]*?<\/a>/g) ?? [];
const checkRowHtml = html => { const c = checkChipsOf(html); return c.length ? `<div class="cc-chkrow">${c.join("")}</div>` : ""; };
export const cardLinesHtml = (list, { fade = true } = {}) => (list ?? []).map(l => {
  const inner = `<b>${esc(l.label)}:</b> ${l.html}`;
  return fade ? fadeWrap("cc-trigger plain cc-line", inner) + (plainLen(inner) > 155 ? checkRowHtml(l.html) : "") : `<div class="cc-trigger plain cc-line">${inner}</div>`;
}).join("");
const cardSpecial = m => (m.card?.special ? cardLinesHtml([m.card.special], { fade: true }) : "");
export const triggerLineHtml = m => (m.triggerHtml ? `<div class="cc-trigger plain"><b>${esc(m.triggerLabel || "Trigger")}:</b> ${m.triggerHtml}</div>` : "");
/**
 * A step of a non-roll card (Bulwark of Faith: "1 · Before the damage · [Give Guard 9]", "2 · After the damage · [Slide 1]"). Pure.
 * m.steps: [{ k (the chain's step), side, label, btn }]; m.afterDone: ["k|side"]; m.afterWait: { actor, token } while the triggering damage is held.
 * { state: "done" | "ready" | "wait", why }: a step waits for the one before it, and an "After the damage" step for the damage to land.
 */
export function stepState(m, i) {
  const st = (m.steps ?? [])[i];
  if (!st) return { state: "wait", why: "No such step" };
  const done = new Set(m.afterDone ?? []), key = s => `${s.k}|${s.side ?? ""}`;
  if (done.has(key(st))) return { state: "done", why: "" };
  const prev = (m.steps ?? []).slice(0, i).filter(x => x.k < st.k);
  if (prev.length && !prev.some(x => done.has(key(x)))) return { state: "wait", why: `First: ${prev.at(-1).label || "the step before"}` };
  if (m.afterWait && /after the damage/i.test(st.label ?? "")) return { state: "wait", why: "Damage not applied yet" };
  return { state: "ready", why: "" };
}
/** The next step of a non-roll card: numbered steps (their buttons wait until their moment), or the slot the granted Action's row goes in. */
function nextHtml(m, view) {
  const steps = (m.steps ?? []).map((st, i) => {
    const s = stepState(m, i), btn = s.state === "done" ? '<span class="cc-done"><i class="fa-solid fa-check" aria-hidden="true"></i> Done</span>'
      : view.author ? `<button type="button" class="cc-btn small primary" data-twod12="applyAfter" data-step="${st.k}" data-side="${esc(st.side ?? "")}"${s.state === "wait" ? ` disabled aria-disabled="true" data-tooltip="${esc(s.why)}"` : ""}>${esc(st.btn)}</button>` : "";
    return `<div class="cc-step ${s.state}"><span class="cc-snum" aria-hidden="true">${i + 1}</span><b class="cc-slabel">${esc(st.label)}</b>${btn}</div>`;
  }).join("");
  // v0.0.613 (playtest 24, I7): no "Granted Action" row: the granted Action's button stays in the card's text (noroll.mjs inlineUse)
  const grant = "";
  return `<div class="cc-slot">${grant}</div>${steps ? `<div class="cc-steps">${steps}</div>` : ""}`;
}
/** v0.0.294 (brief section 13): an Action that makes no roll (Opportunity Attack, Bulwark of Faith, Aim): no stamp, no ladder, no category line, no Effects box. */
export function nonRollCardHtml(m, view = FULL_VIEW) {
  const special = cardSpecial(m);
  const des = designerFoot([m.designer?.mithril ? `Automation: ${esc(m.designer.mithril)}` : ""], view);
  const chipTierList = m.card ? (m.card.after ?? []).filter(l => /^Tier [123]$/.test(l.label)) : [];
  const chipTiers = chipTierList.length ? `<div class="cc-stiers">${chipTierList.map(l => {
    const t = tierOfLabel(l.label);
    return `<div class="cc-stier t${t}">${tierPill(t)}<span class="cc-stxt">${l.html}</span></div>`;
  }).join("")}</div>` : "";
  const effect = m.effectHtml && !chipTiers ? fadeWrap("cc-effect full", m.effectHtml) : "";
  // v0.0.654 (Lucas on v0.0.653: Shake Off's result "inside the Shake Off message"): the rolls its button made, written on the card (inline.mjs
  // handleShakeOff): one line each, its Tier, the roll and what happened (lead and text are HTML already escaped)
  const results = (m.results ?? []).length ? `<div class="cc-sres">${m.results.map(r => `<div class="cc-stier">${tierPill(r.tier, false, true)}<span class="cc-stxt">${r.lead}${r.text ? `<br>${r.text}` : ""}</span></div>`).join("")}</div>` : "";
  const ch = m.chain?.rows?.length ? m.chain : null;   // v0.0.783 ([Chain]): the links, in place of the plain targets line
  const mCls = isRxCost(m) ? "cc-m-rx" : ch ? chainMargin(ch) : "cc-m-gold";
  const hasFoot = !ch && ((m.tline?.names?.length ?? 0) > 0 || (view.author && !m.locked && m.tline?.retarget !== false && m.tline?.targets && !/^(self|you)$/i.test(String(m.tline.targets).trim())));   // v0.0.731: Target You, no Retarget
  const lines = m.card ? cardLinesHtml(m.card.top, { fade: true }) + cardLinesHtml(m.card.before, { fade: true }) + chipTiers : triggerLineHtml(m);
  return `<div class="cc-card cc-noroll ${mCls}${ch ? " chn" : ""}">${headHtml(m)}${metaLineHtml(m)}${ch ? unchainChips(lines) : lines}${effect}${results}${nextHtml(m, view)}${ch ? unchainChips(special) : special}${ch ? chainBlockHtml(ch, view) : ""}${hasFoot ? footHtml(m, view, { hasDamage: false }) : ""}${des}</div>`;
}

/* ------------------------------------------------------------------ v0.0.783: a [Chain] Action's links (archive/foundry-plans/chain-plan.md 4.1, 4.2; the mockups in foundry/mockups/chain/) */
// Lucas, 2026-12-15: "You target X amount, click to use the Action. It send to the chat, with all targets. GM or player can organize the order. Then
// click [Begin] and the player (or GM if player isnt on) get the roll dialog, in order." The state is the message's flags.twod12.chainRun
// (chainrun.mjs, which writes it); this draws it for one viewer. Row states: wait, now, done, stop (the link that stopped it), skip (by the GM),
// gone (its creature died or left), left (never reached).
const fai = (c, cls = "") => `<i class="fa-solid ${c}${cls ? ` ${cls}` : ""}" aria-hidden="true"></i>`;
const chainIconBtn = (icon, label, act, extra = "", off = false) => `<button type="button" class="cc-icon ${extra}" data-chn="${act}" aria-label="${esc(label)}"${off ? " disabled" : ""}>${fai(icon)}</button>`;
/** Pure: may this viewer change the chain's order (the card's author, an owner of its creature, the GM)? Begin is the GM's alone (v0.1.25). */
export const chainCanOrder = (ch, view = FULL_VIEW) => !!(view.gm || view.author || view.owns?.(ch?.actorUuid ?? ""));
/** Pure (v0.1.25): which of a chain's Attributes is picked (an index of its chips), or -1. */
export const chainPick = ch => (Number.isInteger(ch?.pick) && ch.chips?.[ch.pick] ? ch.pick : -1);
/** Pure: the rows in the chain's order. */
export const chainRows = ch => { const by = new Map((ch?.rows ?? []).map(r => [r.i, r])); return (ch?.order ?? []).map(i => by.get(i)).filter(Boolean); };
const chainMargin = ch => { const stop = (ch.rows ?? []).find(r => r.state === "stop"); return ch.cur === -2 && stop ? marginClsOf(Number(stop.tier) || 1, !!stop.crit) : "cc-m-gold"; };
/** Pure: the Check chips that roll against the targets' DCs (dc:targets) are words on a card that has a chain: its Begin rolls them. */
export const unchainChips = html => String(html ?? "").replace(/<div class="cc-chkrow">([\s\S]*?)<\/div>/g, (d, inner) => (checkChipsOf(inner).every(a => /dcTargets/.test(a)) ? "" : d)).replace(/<a\b[^>]*data-twod12-inline="Check"[^>]*>[\s\S]*?<\/a>/g, a => (/dcTargets/.test(a) ? a.replace(/<[^>]*>/g, "").trim() : a));
function chainRowHtml(r, n, ch, view, canOrder, total) {
  const face = `<span class="chn-av">${r.img ? picHtml(r.img, { framed: true }) : ""}</span>`, num = `<span class="chn-num">${n + 1}</span>`, name = `<span class="cc-cname">${esc(r.name)}</span>`;
  const attrs = `data-i="${r.i}"`;
  if (ch.cur === -1) {
    const grip = canOrder ? `<span class="chn-grip" role="button" tabindex="0" aria-label="Drag ${esc(r.name)} to change the order">${fai("fa-grip-vertical")}</span>` : "";
    const ctl = canOrder ? `${chainIconBtn("fa-chevron-up", `Move ${r.name} earlier`, "up", "chn-mv", n === 0)}${chainIconBtn("fa-chevron-down", `Move ${r.name} later`, "down", "chn-mv", n === total - 1)}${chainIconBtn("fa-xmark", `Remove ${r.name} from the chain`, "rm", "chn-rm")}` : "";
    return `<div class="cc-crow chn-it" ${attrs}>${grip}${num}${face}${name}<span class="cc-cdef">${ctl}</span></div>`;
  }
  if (r.state === "done" || r.state === "stop") {
    const mark = r.state === "stop" ? `<span class="chn-stopmark">${fai("fa-ban")} Stops</span>` : "";
    const res = r.total != null ? `<span class="chn-res"><b class="cc-svtot">${esc(r.total)}</b>${r.dc != null && !view.hideDef ? ` vs DC ${esc(r.dc)}` : ""}</span>` : "";
    return `<div class="cc-crow chn-it ${r.state}" ${attrs}>${num}${tierPill(Number(r.tier) || 1, !!r.crit)}${face}${name}<span class="cc-cdef">${mark}${res}</span></div>`;
  }
  if (r.state === "now") {
    const save = ch.kind === "save", mayRoll = chainCanOrder(ch, view) || (save && !!view.owns?.(r.actorUuid || r.uuid));   // v0.0.784: a Save's own creature's owner too
    const who = save ? `<b>${esc(r.name)}</b> makes their Save.` : `<b>${esc(ch.userName || "The user")}</b> rolls against the <b>${esc(r.name)}</b>.`;
    const roll = mayRoll ? `<button type="button" class="cc-btn small primary" data-chn="roll">Roll</button>` : '<span class="cc-muted">Rolling…</span>';
    const skip = view.gm ? chainIconBtn("fa-forward", `Skip ${r.name}`, "skip") : "";
    return `<div class="cc-crow chn-it now" ${attrs}>${num}<span class="cc-pill">&ndash;</span>${face}${name}<span class="cc-cdef">${roll}${skip}</span><div class="chn-who">${fai("fa-dice")}<span>${who}</span></div></div>`;
  }
  const word = { skip: "Skipped", gone: "Skipped (gone)", left: "Not reached" }[r.state] ?? "Waiting";
  return `<div class="cc-crow chn-it ${r.state === "wait" ? "wait" : "off"}" ${attrs}>${num}<span class="cc-pill">&ndash;</span>${face}${name}<span class="cc-cdef"><span class="cc-muted">${word}</span></span></div>`;
}
/** v0.0.785: the chain's parts for one viewer (its block below, the [Chain] Save card's one list): rows in order, where it is (sub; "link 2 of 4",
 *  a Save card's head without the word "link"), its retarget button, its stop's line, a row's markup and its foot (Begin, Stop, how it ended). */
export function chainParts(ch, view = FULL_VIEW, { link = "link " } = {}) {
  const rows = chainRows(ch), n = rows.length, canOrder = chainCanOrder(ch, view), before = ch.cur === -1, over = ch.cur === -2;
  const at = Math.max(0, rows.findIndex(r => r.state === "now" || r.state === "stop")), reached = rows.filter(r => ["done", "stop", "skip", "gone"].includes(r.state)).length;
  const stop = rows.find(r => r.state === "stop");
  const sub = before ? `${n} creature${n === 1 ? "" : "s"}` : over ? (stop ? `stopped at ${link}${rows.indexOf(stop) + 1}` : ch.stoppedBy ? `stopped by the GM, ${reached} of ${n}` : `${n} of ${n}`) : `${link}${at + 1} of ${n}`;
  const retarget = before && canOrder ? chainIconBtn("fa-crosshairs", "Target the selected tokens", "retarget") : "";
  const rule = `<div class="chn-rule">${fai("fa-list-check")} ${esc(ch.rule || "")}</div>`;
  const rowHtml = (r, k) => chainRowHtml(r, k, ch, view, canOrder, n);
  let foot = "";
  if (before) {
    const chips = (ch.chips ?? []).length ? ch.chips : [{ label: "" }];
    // v0.1.25 (Lucas): only the GM begins a chain (the GM and the player at once opened two windows); the player still sets the order
    // v0.1.25 (Lucas: "Sim, o jogador escolhe"): with more than one Attribute it is picked first, by the player (or the GM for them); Begin waits for it
    const many = chips.length > 1, k = many ? chainPick(ch) : 0, c = chips[k] ?? null;
    const picks = many && canOrder ? `<div class="chn-ft chn-pickrow"><span class="chn-count">Roll with</span><span class="chn-begins" role="group" aria-label="Attribute">${chips.map((x, i) => `<button type="button" class="cc-btn small chn-pick${i === k ? " primary" : ""}" data-chn="pick" data-k="${i}" aria-pressed="${i === k}">${i === k ? `${fai("fa-check")} ` : ""}${esc(x.label)}</button>`).join("")}</span></div>` : "";
    foot = canOrder && !view.gm ? `${picks}<div class="chn-ft"><span class="chn-busy">${fai("fa-hourglass-half")} ${many ? (c ? "The GM begins." : "Pick one: then the GM begins.") : "Set the order: the GM begins."}</span></div>`
      : canOrder ? `${picks}<div class="chn-ft"><span class="chn-count">${c ? `${n} ${ch.kind === "save" ? "Save" : "roll"}${n === 1 ? "" : "s"}, top first` : `${esc(ch.userName || "Its user")} picks the Attribute`}</span><span class="chn-begins"><button type="button" class="cc-btn small primary chn-begin" data-chn="begin"${n && c ? "" : " disabled"}>${fai("fa-play")} Begin${c?.label ? `: ${esc(c.label)}` : ""}</button></span></div>`
      : `<div class="chn-ft"><span class="chn-busy">${fai("fa-hourglass-half")} ${esc(ch.userName || "Its user")} sets the order, then the GM begins.</span></div>`;
  } else if (!over) foot = view.gm ? `<div class="chn-ft"><span class="chn-count">${esc(ch.label ? `${ch.label}, top first` : "top first")}</span><button type="button" class="cc-btn small chn-stop" data-chn="stop">${fai("fa-hand")} Stop the chain</button></div>` : "";
  else if (stop && ch.kind === "save") foot = `<div class="chn-end stop">${fai("fa-ban")}<span><b>The chain stops:</b> ${esc(stop.name)}'s Save is a Tier ${esc(stop.tier)}${stop.crit ? ", a Critical" : ""}.</span></div>`;   // v0.0.784
  else if (stop) foot = `<div class="chn-end stop">${fai("fa-ban")}<span><b>The chain stops:</b> Tier ${esc(stop.tier)} against the ${esc(stop.name)}.${ch.move ? ` ${esc(ch.userName || "The user")} stops in the last square before it.` : ""}</span></div>`;
  else if (ch.stoppedBy) foot = `<div class="chn-end stop">${fai("fa-hand")}<span><b>The GM stopped the chain</b> after ${reached} of ${n}.</span></div>`;
  else foot = `<div class="chn-end ok">${fai("fa-check")}<span><b>The chain is complete:</b> ${reached} of ${n}.</span></div>`;
  return { rows, n, canOrder, before, over, stop, sub, retarget, rule, rowHtml, foot };
}
/** The chain's block on its Action's card (the roll kind): its head, the stop's line, the links in order, then Begin (before), Stop (the
 *  GM, while it runs) or how it ended. A [Chain] Save card draws one list of its own (saveCardHtml, v0.0.785). */
export function chainBlockHtml(ch, view = FULL_VIEW) {
  const p = chainParts(ch, view);
  const head = `<div class="cc-savehead chn-head"><span class="cc-sh-l"><b>Chain</b><span class="cc-dot" aria-hidden="true"> · </span>${p.sub}</span><span class="cc-sh-r">${p.retarget}</span></div>`;
  const list = `<div class="cc-crows chn-rows">${p.rows.map(p.rowHtml).join("")}</div>`;
  return `${head}${p.rule}${list}${p.foot}`;
}

/* ------------------------------------------------------------------ the damage arithmetic */
/** "Resist 5 Fire, Weak 2 Holy, Immune Holy" (names or codes; "Resist Fire 5" too) → { resist: { Fi: 5 }, weak: { Ho: 2 }, immune: ["Ho"] }. The highest of each counts. */
// the Bestiary's rebuild (2026-11-25; book, Chapter 1, Resistance, Weakness and Immunity; decided.md section 5, item 5): the word first, then each
// subtype with its number ("Resistance Psychic 3, Fire 5 · Weakness Holy 3 · Immunity Cold"); a subtype with no word of its own takes the last word
// written. The old writing ("Resist 5 Fire, Weak 2 Holy, Immune Cold") is still read.
export function parseDmgMods(text) {
  const out = { resist: {}, weak: {}, immune: [] };
  const code = w => { const s = String(w ?? "").trim().toLowerCase(); return Object.keys(SUBS).find(k => k.toLowerCase() === s || SUBS[k][0].toLowerCase() === s) ?? ""; };
  const KIND = w => (/^resist/i.test(w) ? "resist" : /^weak/i.test(w) ? "weak" : /^immun/i.test(w) ? "immune" : "");
  let kind = "";
  for (const part of String(text ?? "").split(/[,;\n\u00b7]+/)) {
    let p = part.trim().replace(/\s+to\s+/i, " ");
    const w = p.match(/^(resist(?:ance)?|weak(?:ness)?|immun(?:e|ity))\b\s*/i);
    if (w) { kind = KIND(w[1]); p = p.slice(w[0].length).trim(); }
    if (!kind || !p) continue;
    const m = p.match(/^(\d+)\s+([a-z]+)$/i) ?? p.match(/^([a-z]+)\s+(\d+)$/i) ?? p.match(/^([a-z]+)$/i);
    if (!m) continue;
    const num = m.slice(1).find(x => /^\d+$/.test(x)), c = code(m.slice(1).find(x => !/^\d+$/.test(x)));
    if (!c) continue;
    if (kind === "immune") { if (!out.immune.includes(c)) out.immune.push(c); }
    else if (num) out[kind][c] = Math.max(out[kind][c] ?? 0, Number(num));
  }
  return out;
}
/**
 * v0.0.320 (pack AU part 2): the creature's own line merged with what its effects, Features and Talents give ([{ kind, sub, n }]: the "Resist, Weak or
 * Immune" setting). Two of the same kind and subtype don't add up: the highest applies (Ch. 1; Stacking). Returns a new { resist, weak, immune }.
 */
export function mergeDmgMods(base, extra = []) {
  const out = { resist: { ...(base?.resist ?? {}) }, weak: { ...(base?.weak ?? {}) }, immune: [...(base?.immune ?? [])] };
  for (const m of extra ?? []) {
    if (!m?.sub || !(m.sub in SUBS)) continue;
    if (m.kind === "immune") { if (!out.immune.includes(m.sub)) out.immune.push(m.sub); continue; }
    const k = m.kind === "weak" ? "weak" : "resist", n = Math.max(0, Math.trunc(Number(m.n)) || 0);
    if (n > 0) out[k][m.sub] = Math.max(out[k][m.sub] ?? 0, n);
  }
  return out;
}
/** v0.0.320: the subtypes whose Weak extra needs the origin's choice (Ch. 1: "for Weak, the origin chooses where the extra goes"): both pools carry that subtype. */
export function weakSplits(comps, mods) {
  const st = subTotals(comps);
  return Object.entries(st).filter(([s, t]) => s && !mods.immune?.includes(s) && (mods.weak?.[s] ?? 0) > 0 && t.B > 0 && t.M > 0).map(([s]) => s);
}
/** The damage per subtype, both pools together: { Fi: { B: 6, M: 4, total: 10 } } (untyped damage under ""). comps: [{ pool, sub, total }]. */
export function subTotals(comps) {
  const out = {};
  for (const c of comps ?? []) { const s = c.sub || "", p = c.pool === "M" ? "M" : "B"; out[s] ??= { B: 0, M: 0, total: 0 }; out[s][p] += Number(c.total) || 0; out[s].total += Number(c.total) || 0; }
  return out;
}
/**
 * What changes this damage for one creature, once per subtype per Action (Ch. 1): [{ v, label, sub, kind }] ("+2 Weak Holy", "−4 Resist Fire",
 * "Immune Holy" with v = −all). Resist only removes what that subtype dealt (4 Fire with Resist 5 Fire is −4).
 */
export function dmgModsFor(comps, mods) {
  const st = subTotals(comps), out = [];
  for (const [s, t] of Object.entries(st)) {
    if (!s || t.total <= 0) continue;
    if (mods.immune?.includes(s)) { out.push({ v: -t.total, label: `Immunity ${subName(s)}`, sub: s, kind: "immune" }); continue; }
    const r = Math.min(t.total, mods.resist?.[s] ?? 0), w = mods.weak?.[s] ?? 0;
    if (r) out.push({ v: -r, label: `Resistance ${subName(s)}`, sub: s, kind: "resist", split: t.B > 0 && t.M > 0 && r < t.total });
    if (w) out.push({ v: w, label: `Weakness ${subName(s)}`, sub: s, kind: "weak" });
  }
  return out;
}
/**
 * The damage per pool after Resist / Weak / Immune: { B, M, subs } (then the factor (Half, Double), on each subtype, rounded up). choices: { [sub]: "B" | "M" } the pool
 * the resisting creature reduces first (default: the pool with more of that subtype... Vigor on a tie); Weak's extra goes to the pool the origin chose
 * (weakTo: { [sub]: "B" | "M" }, v0.0.320), else to the pool with more of it.
 */
export function afterResist(comps, mods, { factor = 1, choices = {}, weakTo = {} } = {}) {
  // v0.0.797 (book, Chapter 1; Lucas: "Per subtype"): the factor on each subtype after its Resistance and Weakness (v0.0.798: once over both pools, share.mjs halveBuckets), never on
  // the pool's total; subs: { B: { [sub]: n }, M: {...} }, what each pool's subtype is now (a later halving, moment.mjs halveHeld, reads it)
  const st = subTotals(comps ?? []), out = { B: 0, M: 0, subs: { B: {}, M: {} } };
  for (const [s, t] of Object.entries(st)) {
    let B = t.B, M = t.M;
    if (s && mods.immune?.includes(s)) { B = 0; M = 0; }
    else if (s) {
      let r = Math.min(t.total, mods.resist?.[s] ?? 0);
      const first = choices[s] ?? (M > B ? "M" : "B");
      for (const p of [first, first === "B" ? "M" : "B"]) { const n = Math.min(r, p === "B" ? B : M); if (p === "B") B -= n; else M -= n; r -= n; }
      const w = mods.weak?.[s] ?? 0;
      if (w) { const to = weakTo[s] ?? (M > B ? "M" : "B"); if (to === "M") M += w; else B += w; }
    }
    [B, M] = halveBuckets([{ pool: "B", total: B }, { pool: "M", total: M }], factor);   // v0.0.798: the subtype halved once over both pools
    if (B) out.subs.B[s] = (out.subs.B[s] ?? 0) + B;
    if (M) out.subs.M[s] = (out.subs.M[s] ?? 0) + M;
    out.B += B; out.M += M;
  }
  return out;
}
/** Does applying this damage to the creature need its choice? "guard": Guard over both pools; "resist": a Resist split across both pools (Apply all skips it). */
export function choiceOf(comps, mods, guard = 0, factor = 1) {
  if (dmgModsFor(comps, mods).some(x => x.split)) return "resist";
  const a = afterResist(comps, mods, { factor }), g = Math.max(0, Number(guard) || 0);
  if (g > 0 && a.B > 0 && a.M > 0 && g < a.B + a.M) return "guard";
  return "";
}
/** Guard over the two pools, the pool chosen first: { B, M, taken, left }. */
export function guardSplit(a, guard, first = "B") {
  let g = Math.max(0, Number(guard) || 0);
  const out = { B: a.B, M: a.M, taken: 0 };
  for (const p of [first, first === "B" ? "M" : "B"]) { const n = Math.min(g, out[p]); out[p] -= n; g -= n; out.taken += n; }
  out.left = g;
  return out;
}
/** v0.0.432 (Lucas, 2026-11-18; the book, Ch. 1 Riders): a rider happens on its Tier whatever damage is dealt (Resist, Immune, a reduction or Guard
 *  can take it to 0). Before: only when more than 0 landed after Resist and Immune. The argument is kept for the callers. */
export const riderLands = () => true;
/** The rows Apply all applies: every row not applied yet whose damage needs no choice. */
export const applyAllRows = rows => (rows ?? []).map((r, i) => ({ r, i })).filter(({ r }) => !r.applied && !r.choice).map(({ i }) => i);

/* ------------------------------------------------------------------ the damage message */
/** The instances of a damage roll, one per source, the flat parts with no dice folded in as Modifiers of the instance of the same pool and subtype. */
export function instancesOf(comps) {
  const list = [];
  for (const c of comps ?? []) {
    const dice = (c.dice ?? []).flatMap(d => d.results ?? []);
    if (!dice.length && list.length) {
      // v0.0.284: an untyped flat bonus (Heavy Blows +2) folds into the first instance of its pool (v0.0.326: named, never a bare "+2")
      const host = list.find(x => x.pool === (c.pool || "B") && x.sub === (c.sub || "")) ?? (!c.sub ? list.find(x => x.pool === (c.pool || "B")) : null) ?? null;
      if (host) { host.mods.push({ v: Number(c.total) || 0, label: c.label || c.src || (c.kind === "A" ? "Modifier" : "Flat") }); host.total += Number(c.total) || 0; continue; }
    }
    // v0.0.440 (Lucas, checklist: "where is the die coming from?"): Empowered's own 1d6! (kind E) is its dice, named, not a step on top of them
    // v0.0.481: an exploded face counts one less (explode.mjs), so subtract exploded steps before deriving flat
    const diceSum = (c.dice ?? []).reduce((t, d) => t + (d.results ?? []).reduce((a, v, idx) => a + v - (d.ex?.[idx] ? 1 : 0), 0), 0);
    const emp = c.kind === "E" ? 0 : Number(c.emp) || 0, flat = (Number(c.total) || 0) - diceSum - emp;
    const mods = [];
    if (flat) mods.push({ v: flat, label: c.flatLabel || (dice.length ? (c.kind === "W" ? "" : "Flat") : c.kind === "A" ? "Modifier" : c.label || c.src || "") });   // I4 (playtest 24): no "Base" (the weapon's number is in its formula), the [Mod] is "Modifier"   // v0.0.326 (Lucas: "+3 Empowered +2" read as +5 from Empowered): the dice's own flat part is named
    if (emp) mods.push({ v: emp, label: emp > 0 ? "Empowered" : "Enfeebled" });
    list.push({ pool: c.pool || "B", sub: c.sub || "", src: c.src || c.weapon || (c.kind === "E" ? "Empowered" : ""), dice: c.dice ?? [], mods, total: Number(c.total) || 0, formula: c.formula ?? "" });
  }
  return list;
}
/* ------------------------------------------------------------------ the breakdown by source (I4, playtest 24: mockup A, "the ledger") */
/**
 * One die term's rolls as dice: each die with the rolls its explosions added, in order ([{ v, ex }]). Foundry appends an exploded die's next roll at
 * the end of the term's results, so the k-th exploded result's next roll is the k-th result after the term's own dice. Pure.
 */
export function diceChains(d) {
  const res = (d?.results ?? []).map(Number), ex = res.map((_, i) => !!d?.ex?.[i]);
  const n = res.length - ex.filter(Boolean).length;
  if (n <= 0) return res.map((v, i) => [{ v, ex: ex[i] }]);
  const next = new Map();
  let k = 0;
  res.forEach((_, i) => { if (ex[i]) next.set(i, n + k++); });
  const out = [];
  for (let i = 0; i < n; i++) {
    const chain = [];
    for (let j = i, seen = 0; j != null && j < res.length && seen < res.length; seen++) { chain.push({ v: res[j], ex: ex[j] }); j = ex[j] ? next.get(j) : null; }
    out.push(chain);
  }
  return out;
}
const chainValue = ch => ch.reduce((a, r) => a + r.v - (r.ex ? 1 : 0), 0);
/** The term a component's formula writes without its flat number ("1d4!+2" → "1d4!"), for a component rolled before I4 (no term of its own). */
const termOf = f => String(f ?? "").split(/\s*\+\s*/).filter(t => /\d*d(?:\d+|E)/.test(t)).join(" + ");
/**
 * I4 (playtest 24, mockup A): a damage roll's sources, one line each, by pool and damage type: [{ pool, sub, total, lines: [{ name, term, flat,
 * chains: [{ faces, rolls: [{ v, ex }] }], v, mod, crit }] }]. A source is a component: the weapon ("Hunting Bow 1[W]", its flat number on its line),
 * the Action's own dice (its name: "Heartfire 1d8!"), a named source (Reload Shot, Heat dice, an Effect's bonus), the Critical ("Critical 1d10!"),
 * Empowered; the [Mod] is always "Modifier". A flat part with no type (Heavy Blows +2) joins its pool's first group. The flat lines close each group. Pure.
 */
export function sourceLines(comps, action = "") {
  const groups = [];
  const groupOf = (pool, sub) => groups.find(x => x.pool === pool && x.sub === sub) ?? (groups.push({ pool, sub, total: 0, lines: [], flats: [] }), groups[groups.length - 1]);
  for (const c of comps ?? []) {
    const pool = c.pool || "B", sub = c.sub || "", total = Number(c.total) || 0;
    const dice = (c.dice ?? []).filter(d => (d.results ?? []).length);
    if (!dice.length) {
      const g = !sub ? (groups.find(x => x.pool === pool) ?? groupOf(pool, sub)) : groupOf(pool, sub);
      g.flats.push({ name: c.kind === "A" || c.label === "Modifier" ? "Modifier" : (c.label || c.name || c.src || "Modifier"), term: "", flat: 0, chains: [], v: total, mod: true });
      g.total += total;
      continue;
    }
    const g = groupOf(pool, sub);
    const chains = dice.flatMap(d => diceChains(d).map(rolls => ({ faces: Number(d.faces) || 6, rolls })));
    const sumD = chains.reduce((a, ch) => a + chainValue(ch.rolls), 0);
    const emp = c.kind === "E" ? 0 : Number(c.emp) || 0, at = Number(c.at) || 0;
    const name = c.crit ? "Critical" : c.kind === "E" ? "Empowered" : (c.name || c.src || c.label || action || "Damage");
    g.lines.push({ name, term: c.term ?? termOf(c.formula), flat: total - sumD - emp - at, chains, v: total - emp - at, mod: false, crit: !!c.crit });
    if (at) g.flats.push({ name: "Modifier", term: "", flat: 0, chains: [], v: at, mod: true });
    if (emp) g.flats.push({ name: emp > 0 ? "Empowered" : "Enfeebled", term: "", flat: 0, chains: [], v: emp, mod: true });
    g.total += total;
  }
  return groups.map(g => ({ pool: g.pool, sub: g.sub, total: g.total, lines: [...g.lines, ...g.flats] }));
}
const chainHtml = ch => (ch.rolls.length === 1 ? polyDieHtml(ch.faces, ch.rolls[0].v, { cls: "cc-ddie" })
  : `<span class="cc-schain">${ch.rolls.map(r => polyDieHtml(ch.faces, r.v, { cls: "cc-ddie", ex: r.ex })).join('<span class="cc-sarr" aria-hidden="true">\u203a</span>')}</span><span class="cc-scnt">${ch.rolls.map(r => (r.ex ? r.v - 1 : r.v)).join(" + ")}</span>`);
/** One source's line (I4): its name and term, its dice (the weapon's flat number before them), what it adds in the right column. */
export const sourceLineHtml = l => `<div class="cc-sln${l.crit ? " crit" : ""}"><span class="cc-sname">${esc(l.name)}${l.term ? ` <span class="cc-sterm">${esc(l.term)}</span>` : ""}</span><span class="cc-sdice">${l.flat > 0 ? `<span class="cc-sflat">${l.flat} +</span>` : ""}${l.chains.map(chainHtml).join("")}${l.flat < 0 ? `<span class="cc-sflat">\u2212 ${Math.abs(l.flat)}</span>` : ""}</span><b class="cc-sv">${l.mod ? sg(l.v) : l.v}</b></div>`;
/** The breakdown (I4): a block a pool and type, its sources, its total under a rule ("♥ Vigor Piercing 15"). */
export const sourceLedgerHtml = groups => (groups ?? []).map(g => `<div class="cc-spool">${g.lines.map(sourceLineHtml).join("")}<div class="cc-ssum">${poolIc(g.pool)} <span>${esc(POOL[g.pool] ?? "Vigor")}</span>${g.sub ? ` <span class="cc-sub" style="${subStyle(g.sub)}">${esc(subName(g.sub))}</span>` : ""}<b class="cc-sbig">${g.total}</b></div></div>`).join("");

/**
 * v0.0.454 (Lucas, playtest 6, D2 "B": the breakdown as a ledger, one step a line): for one target, each pool's damage by type (its dice and
 * Modifiers), then what the creature's Immune / Resist / Weak do to it, a reduction named by its source (Shield of Faith), Guard, and what the pool
 * takes. Pure. mods: the row's (dmgModsFor's and rowPreview's: kind immune / resist / weak / reduce / guard); factor: Full 1, Half 0.5, Double 2;
 * took: once applied, what each pool took ({ B, M }), which the "Takes" line shows.
 */
export function ledgerModel(comps, mods = [], { factor = 1, took = null } = {}) {
  // v0.0.797 (book, Chapter 1; Lucas: "Per subtype"): the lines keep their full damage; Half / Double is a line of its own after Resistance and
  // Weakness, on each subtype once over both pools (share.mjs halveBuckets, v0.0.798), as afterResist applies it (it was taken on each line first, rounded line by line)
  const insts = instancesOf(comps);
  const pools = { B: { lines: [], v: 0 }, M: { lines: [], v: 0 } }, bySub = {};
  const sg = n => (n < 0 ? `\u2212${Math.abs(n)}` : `${n}`);
  for (const x of insts) {
    const p = x.pool === "M" ? "M" : "B", dice = x.dice.flatMap(d => d.results ?? []);
    const f = String(x.formula ?? "").replace(/\s.*$/, "");
    const bits = [dice.length ? `${f}${x.formula ? ": " : ""}${dice.join(", ")}` : "", ...x.mods.filter(m => m.label && (Number(m.v) || m.kind !== "guard")).map(m => `${m.label} ${m.v < 0 ? "\u2212" : "+"}${Math.abs(m.v)}`)].filter(Boolean);
    const head = `${x.sub ? subName(x.sub) : "Damage"}${x.src ? ` \u00b7 ${x.src}` : ""}`;
    const diceSvg = (x.dice ?? []).flatMap(d => (d.results ?? []).map((v, k) => polyDieHtml(d.faces, v, { cls: "cc-ddie", ex: !!d.ex?.[k] }))).join("");
    const modHtml = x.mods.filter(m => m.label && (Number(m.v) || m.kind !== "guard")).map(m => `<span class="${modCls(m.v)}">${m.v < 0 ? "\u2212" : "+"}${Math.abs(m.v)} ${esc(m.label)}</span>`).join(" ");
    const html = `${esc(head)}${f ? ` <span class="cc-iform">${esc(f)}</span>` : ""}${diceSvg ? ` <span class="cc-lgdice">${diceSvg}</span>` : ""}${modHtml ? ` ${modHtml}` : ""}`;
    pools[p].lines.push({ label: `${head}${bits.length ? ` (${bits.join(", ")})` : ""}`, html, v: `${x.total}` });
    pools[p].v += x.total; (bySub[x.sub] ??= { B: 0, M: 0 })[p] += x.total;
  }
  for (const m of mods ?? []) {
    const sk = m.sub ?? Object.keys(bySub).find(k => k && String(m.label ?? "").toLowerCase().includes(subName(k).toLowerCase()));
    const t = bySub[sk] ?? { B: 0, M: 0 };
    if (m.kind === "immune") { for (const p of ["B", "M"]) if (t[p]) { pools[p].lines.push({ label: m.label, v: sg(-t[p]) }); pools[p].v -= t[p]; t[p] = 0; } }
    else if (m.kind === "resist") { let r = Math.abs(Number(m.v) || 0); const first = t.M > t.B ? "M" : "B"; for (const p of [first, first === "B" ? "M" : "B"]) { const n = Math.min(r, t[p]); if (n) { pools[p].lines.push({ label: m.label, v: sg(-n) }); pools[p].v -= n; t[p] -= n; r -= n; } } }
    else if (m.kind === "weak") { const p = t.M > t.B ? "M" : "B", w = Number(m.v) || 0; pools[p].lines.push({ label: m.label, v: sg(w) }); pools[p].v += w; t[p] += w; bySub[sk] = t; }
  }
  if (factor !== 1) {
    const now = { B: 0, M: 0 }, was = { B: 0, M: 0 };
    for (const t of Object.values(bySub)) {
      const h = halveBuckets([{ pool: "B", total: Math.max(0, t.B ?? 0) }, { pool: "M", total: Math.max(0, t.M ?? 0) }], factor);   // v0.0.798: once over both pools
      was.B += Math.max(0, t.B ?? 0); was.M += Math.max(0, t.M ?? 0); now.B += h[0]; now.M += h[1];
    }
    for (const p of ["B", "M"]) if (now[p] !== was[p] && pools[p].lines.length) { pools[p].lines.push({ label: factor < 1 ? "Half" : factor > 1 ? "Double" : `\u00d7${factor}`, v: sg(now[p] - was[p]) }); pools[p].v += now[p] - was[p]; }
  }
  for (const m of (mods ?? []).filter(x => x.kind === "reduce" || x.kind === "guard")) {
    let g = Math.abs(Number(m.v) || 0);
    // v0.0.880: "Guard (all 5 ignored)": a line of its own at 0, so the reader sees why no Guard was taken
    if (m.kind === "guard" && !g) { const p = ["B", "M"].find(k => pools[k].lines.length); if (p) pools[p].lines.push({ label: m.label, v: "0", guard: true }); continue; }
    // a reduction is spent whole by this damage: its full value is written once (Lucas: "2 Pi − 3 Shield of Faith = 0"); Guard writes what it takes
    if (m.kind === "reduce") { const p = ["B", "M"].find(k => pools[k].v > 0) ?? (pools.B.lines.length ? "B" : "M"); pools[p].lines.push({ label: m.label, v: sg(-g) }); for (const k of [p, p === "B" ? "M" : "B"]) { const n = Math.min(g, Math.max(0, pools[k].v)); pools[k].v -= n; g -= n; } continue; }
    for (const p of ["B", "M"]) { const n = Math.min(g, Math.max(0, pools[p].v)); if (n) { pools[p].lines.push({ label: m.label, v: sg(-n), guard: true }); pools[p].v -= n; g -= n; } }
  }
  return ["B", "M"].filter(p => pools[p].lines.length).map(p => ({ pool: p, name: POOL[p], lines: pools[p].lines, takes: took ? (Number(took[p]) || 0) : Math.max(0, pools[p].v) }));
}
/** The ledger's HTML (pure): a block a pool, its steps, "Takes N" under a rule; foot: "Lethal · Full" or what was applied. */
export const ledgerHtml = (blocks, foot = "") => `<div class="cc-ledger">${blocks.map(b => `<div class="cc-lg"><div class="cc-lgh">${poolIc(b.pool)} ${esc(b.name)}</div>${b.lines.map(l => `<div class="cc-lgl${l.guard ? " gd" : ""}"><span>${l.html ?? esc(l.label)}</span><b>${esc(l.v)}</b></div>`).join("")}<div class="cc-lgl cc-lgt"><span>Takes</span><b>${b.takes}</b></div></div>`).join("") || '<div class="cc-lgl"><span>No damage.</span></div>'}${foot ? `<div class="cc-lgf">${foot}</div>` : ""}</div>`;
/** The pool lines: "♥ Vigor · 6 Sl + 4 Fi" → 10 (the same subtype from several sources is one number). */
export function poolBlock(comps) {
  const by = { B: {}, M: {}, C: {} };
  for (const c of comps ?? []) { const p = by[c.pool] ? c.pool : "B", k = c.sub || ""; (by[p][k] ??= []).push(Number(c.total) || 0); }
  return ["B", "M", "C"].filter(p => Object.keys(by[p]).length).map(p => {
    const subs = Object.entries(by[p]);
    return `<span class="cc-poolrow">${poolIc(p)} ${subs.map(([s, ns]) => `<b class="cc-ptot">${ns.reduce((x, y) => x + y, 0)}</b>${s ? ` ${subCode(s)}` : ""}`).join(" + ")}</span>`;
  }).join("");
}
/** Compact modifier strip shown under .cc-pools only when bonuses, flat modifiers, or Empowered contributed to the roll. */
export function modBarHtml(insts) {
  const bits = [];
  for (const x of insts ?? []) {
    for (const m of x.mods ?? []) if (m?.label && Number(m.v)) bits.push(modTxt(Number(m.v), m.label));
    if (x.src === "Empowered" && Number(x.total) && !(x.mods ?? []).some(m => m.label === "Empowered")) bits.push(modTxt(Number(x.total), "Empowered"));
  }
  return bits.length ? `<div class="cc-modbar">${bits.join('<span class="cc-dot" aria-hidden="true"> · </span>')}</div>` : "";
}
/**
 * v0.0.321 (Lucas: Resist / Weak / Immune only after Apply, and not loud): compact readable post-Apply tags after "Took …".
 * mods: [{ kind: "resist" | "weak" | "immune", label, v }].
 */
const RWI = { weak: ["fa-fire-flame-curved", "Weakness"], resist: ["fa-shield-halved", "Resistance"], immune: ["fa-ban", "Immunity"] };   // the Bestiary's rebuild: the book's words
export const rwIcons = (mods = []) => Object.entries(RWI).map(([k, [ic, word]]) => {
  const list = (mods ?? []).filter(x => x?.kind === k);
  if (!list.length) return "";
  const short = l => String(l ?? "").replace(/^(?:Resist(?:ance)?|Weak(?:ness)?|Immun(?:e|ity))\s+/i, "");
  const txt = list.map(x => (k === "immune" ? short(x.label) : `${short(x.label)} ${x.v > 0 ? "+" : "\u2212"}${Math.abs(Number(x.v) || 0)}`)).join(", ");
  const tip = list.map(x => (k === "immune" ? x.label : `${x.v > 0 ? "+" : "\u2212"}${Math.abs(Number(x.v) || 0)} ${x.label}`)).join(", ");
  return `<span class="cc-dtag ${k}" aria-label="${esc(`${word}: ${tip}`)}"><i class="fa-solid ${ic}" aria-hidden="true"></i>${esc(txt)}</span>`;
}).join("");
const stateChip = s => (s === "down" || s === "both" ? '<span class="cc-state down">Down</span>' : s === "bloodied" ? '<span class="cc-state bloodied">Bloodied</span>' : s === "strained" ? '<span class="cc-state strained">Strained</span>' : "");
/**
 * The damage message. m: { name, nl, srcId, groups: [{ tier, crit, comps, riders: [html], rows: [i] }], rows: [{ uuid, name, tier, mods, choice, applied }],
 * designer: { avg, atLeast } }. A row's applied: { took: { B, M }, state, factor }.
 */
/** v0.0.388 (pack ONE): the damage's pieces, for the damage card and for an attack or Save card that holds its own damage (m.dmg). */
function dmgParts(m, view = FULL_VIEW, { riders = true, idp = "g", retarget = "" } = {}) {
  const groups = m.groups ?? [], rows = m.rows ?? [], top = groups[0] ?? { tier: 0, comps: [] };
  const sum = cs => (cs ?? []).reduce((a, c) => a + (Number(c.total) || 0), 0);
  const ht = view.hideTgt;
  const nlTag = m.noNl ? "" : `<span class="cc-nl${m.nl ? " on" : ""}">${m.nl ? "Nonlethal" : "Lethal"}</span>`;
  // v0.0.785: a row's damage controls, apart (the [Chain] Save card puts them on its chain's row): { applied, chip, btns, adj }
  const actsOf = (i, afterBtn = "") => {
    const r = rows[i];
    if (!r) return null;
    const gComps = (groups.find(g => (g.rows ?? []).includes(i)) ?? top).comps;
    const eq = `<button type="button" class="cc-icon small cc-eq" data-cc-more="${i}" aria-expanded="false" aria-label="Damage breakdown"><i class="fa-solid fa-equals" aria-hidden="true"></i></button>`;
    if (r.applied) {
      const led = ledgerHtml(ledgerModel(gComps, r.applied.mods ?? [], { factor: r.applied.factor ?? 1, took: r.applied.took ?? {} }));
      return { applied: true, chip: stateChip(r.applied.state), btns: view.author ? `${eq}<button type="button" class="cc-btn small cc-rbtn" data-twod12="ccUndo" data-row="${i}" data-ctx="adjust">Undo</button>${afterBtn}` : afterBtn, adj: view.author ? `<div class="cc-adjrow ondemand">${led}</div>` : "" };
    }
    const led = view.author ? ledgerHtml(ledgerModel(gComps, r.mods ?? [])) : "";
    return { applied: false, chip: "", btns: view.author ? `${eq}<button type="button" class="cc-btn small primary cc-rbtn" data-twod12="ccApply" data-row="${i}" data-factor="1" data-ctx="apply">Apply</button>${afterBtn}` : afterBtn, adj: view.author ? `<div class="cc-adjrow ondemand">${led}</div>` : "" };
  };
  const rowHtml = (i, nameHtml = null, afterBtn = "") => {
    const r = rows[i];
    if (!r) return "";
    if (ht) return `<div class="cc-trow"><span class="cc-cname">${esc(r.name)}</span><span class="cc-rmods">${r.applied ? stateChip(r.applied.state) : ""}</span><span class="cc-muted">${r.applied ? "✓ Applied" : "Waiting for the GM"}</span>${afterBtn}</div>`;
    const a = actsOf(i, afterBtn);
    // v0.0.556: State Tag Only 1-line post-apply (✓ Name [State]  [=] [Undo]); exact numbers live in the [=] ledger
    if (a.applied) return `<div class="cc-trow done"><span class="cc-nblk"><span class="cc-chk" aria-hidden="true">✓</span>${nameHtml ?? `<span class="cc-cname">${esc(r.name)}</span>`}${a.chip}</span>${a.btns}${a.adj}</div>`;
    const reBtn = retarget && view.author ? `<button type="button" class="cc-icon small" data-twod12="${esc(retarget)}" aria-label="Target the selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i></button>` : "";
    return `<div class="cc-trow">${reBtn}${nameHtml ?? `<span class="cc-cname">${esc(r.name)}</span>`}${a.btns}${a.adj}</div>`;
  };
  const many = groups.length > 1 || rows.length > 1;
  const poolBtnOf = gi => {
    const g = groups[gi] ?? { comps: [] }, id = `${idp}${gi}`;
    const vals = `<span class="cc-dmgvals">${poolBlock(g.comps) || '<span class="cc-muted">No damage.</span>'}</span>`;
    const inner = many ? `${vals}${chevSvg}` : `<span class="cc-dmglbl">${chevSvg} Damage</span>${vals}`;
    return `<button type="button" class="cc-pools${many ? " cc-mtpools" : ""}" data-cc-toggle="${id}" aria-expanded="false" aria-label="Show the damage dice">${inner}</button>`;
  };
  const poolBreakOf = gi => {
    const g = groups[gi] ?? { comps: [] }, id = `${idp}${gi}`;
    return `<div class="cc-break dmg" data-cc-panel="${id}">${sourceLedgerHtml(sourceLines(g.comps, m.name ?? ""))}</div>`;   // I4 (playtest 24): one line a source
  };
  const poolsOf = gi => poolBtnOf(gi) + poolBreakOf(gi);
  const body = groups.map((g, gi) => {
    const head = many ? `<div class="cc-ghead">${tierPill(g.tier, g.crit, true)}<span>${poolLinesSummary(g.comps)}</span><b>${sum(g.comps)}</b></div>` : "";
    const rid = riders ? (g.riders ?? []).filter(Boolean).map(riderHtml).join("") : "";
    return `<div class="cc-dgroup">${head}${poolsOf(gi)}${rid}<div class="cc-trows">${(g.rows ?? []).map(i => rowHtml(i)).join("")}</div></div>`;
  }).join("");
  const noTgt = !rows.length && view.author ? '<div class="cc-btns"><button type="button" class="cc-btn" data-twod12="ccDmgTarget"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i> Target the selected tokens</button></div>' : "";
  const pending = rows.filter(r => !r.applied).length;
  const allBtn = view.author && !ht && pending > 1 ? `<button type="button" class="cc-btn small primary" data-twod12="ccApplyAll">Apply all</button>` : "";
  const tagHere = rows.length ? "" : nlTag;
  const all = allBtn || tagHere ? `<div class="cc-applyall">${allBtn}${tagHere}</div>` : "";
  const note = m.note ? `<div class="cc-dnote">${m.note}</div>` : "";
  return { groups, rows, top, sum, rowHtml, actsOf, body, all, noTgt, note, poolsOf, poolBtnOf, poolBreakOf, nlTag };
}
export function damageCardHtml(m, view = FULL_VIEW) {
  const { groups, rows, top, sum, rowHtml, body, all, noTgt, note } = dmgParts(m, view);
  const ht = view.hideTgt;
  const des = designerFoot([m.designer ? `Avg ${m.designer.avg} · this total or more: ${m.designer.atLeast}%` : ""], view);
  const pf = ht ? playerFoot("Target details hidden by the GM") : "";
  // v0.0.556: Standalone damage (e.g. Bleeding / Ongoing): ultra-tight 2-line strip when single group
  if (groups.length <= 1) {
    const id = "g0";
    const poolSummary = ["B", "M", "C"].map(p => {
      const t = (top.comps ?? []).filter(c => (c.pool || "B") === p).reduce((a, c) => a + (Number(c.total) || 0), 0);
      return t ? `<span class="cc-sp">${poolIc(p)} <b>${t}</b></span>` : "";
    }).filter(Boolean).join(" ") || `<b>${sum(top.comps)}</b>`;
    const headRow = `<div class="cc-dstrip-hd"><b class="cc-name${nameCls(m.name)}">${esc(m.name)}</b><button type="button" class="cc-dstrip-dmg" data-cc-toggle="${id}" aria-expanded="false" aria-label="Show the damage dice">${poolSummary}${chevSvg}</button></div><div class="cc-break dmg" data-cc-panel="${id}">${sourceLedgerHtml(sourceLines(top.comps, m.name ?? ""))}</div>`;
    const tgtRows = rows.length ? `<div class="cc-trows">${rows.map((_, i) => rowHtml(i)).join("")}</div>` : noTgt;
    return `<div class="cc-card cc-dmg cc-m-dmg">${headRow}${tgtRows}${note}${all}${des}${pf}</div>`;
  }
  return `<div class="cc-card cc-dmg cc-m-dmg"><div class="cc-dhead"><b class="cc-name${nameCls(m.name)}">${esc(m.name)}</b></div>${body}${note}${all}${noTgt}${des}${pf}</div>`;
}
/** The Save card's damage: always a part under its rows (its rows already name each creature). */
export function dmgAsPart(d, view = FULL_VIEW) {
  const p = dmgParts(d, view, { riders: false, idp: "d" });
  return `<div class="cc-dpart">${p.body}${p.note}${p.all}${p.noTgt}</div>`;
}
export function damageInHtml(d, view = FULL_VIEW, { retarget = "" } = {}) {
  const p = dmgParts(d, view, { riders: false, idp: "d", retarget });
  const compact = p.groups.length === 1 && p.rows.length <= 1;
  if (compact) return { compact, main: `<div class="cc-dmgrow">${p.poolsOf(0)}</div>`, row: p.rows.length ? p.rowHtml(0) : "", hasCard: true, extra: p.note };
  return { compact, part: `<div class="cc-dpart">${p.body}${p.note}${p.all}${p.noTgt}</div>` };
}
const poolLinesSummary = comps => {
  const by = new Map();
  for (const c of comps ?? []) { const p = c.pool || "B"; if (!by.has(p)) by.set(p, []); const f = String(c.formula ?? "").replace(/\s.*$/, ""); if (f && !/^\d+$/.test(f)) by.get(p).push(`${f}${c.sub ? ` ${c.sub}` : ""}`); }
  // v0.0.373 (Lucas): 2d6 Ho + 1d6 Ho reads 3d6 Ho (merged as plain text, then each type's code drawn in its color)
  return [...by].filter(([, l]) => l.length).map(([p, l]) => `${poolIc(p)} ${mergeDiceLine(l.join(" + ")).split(" + ").map(t => { const m = t.match(/^(.*?)(?: ([A-Z][a-z]))?$/); return `${esc(m[1])}${m[2] ? ` ${subCode(m[2])}` : ""}`; }).join(" + ")}`).join(" · ");
};

/**
 * v0.0.977 (Lucas: "Build layout A"; foundry/mockups/assess/): Assess's card: who Assesses what, the roll on one line (a click opens its sum), then
 * what was learned, a ruled row each. m.assess: { who, name, chk, items: [{ k, l, html } | { k: "other", l, q, a, aloud }] }; no items yet: its user is
 * picking. The GM answers Other's question in the card (assess.mjs bindAssessCard).
 */
export function assessCardHtml(m, view = FULL_VIEW) {
  const r = m.rows?.[0] ?? {}, s = m.assess ?? {}, hide = view.hideDef;
  const wait = t => `<span class="as-wait"><i class="fa-solid fa-hourglass-half" aria-hidden="true"></i> ${t}</span>`;
  const other = i => `<span class="as-qt">${esc(i.q)}</span>${i.a ? `<span class="as-ans">${esc(i.a)}</span>` : i.aloud ? '<span class="as-ans">Answered aloud.</span>' : view.gm ? "" : wait("Waiting for the GM")}`;
  const gm = i => (i.k === "other" && !i.a && !i.aloud && view.gm ? '<div class="as-gm"><input type="text" class="as-q" maxlength="500" placeholder="Your answer" aria-label="Your answer"><button type="button" class="cc-btn small" data-as-aloud>Said aloud</button><button type="button" class="cc-btn small primary" data-as-answer>Answer</button></div>' : "");
  const row = i => `<div class="as-item"><span class="k">${esc(i.l)}</span><span class="v">${i.k === "other" ? other(i) : i.html}</span></div>${gm(i)}`;
  const body = r.tier < 2 ? '<div class="as-none">No effect.</div>' : !s.items ? `<div class="as-none">${wait(`${esc(s.who)} is choosing`)}</div>` : s.items.length ? s.items.map(row).join("") : '<div class="as-none">Nothing learned.</div>';
  const roll = `<div class="cc-res"><button type="button" class="cc-res-hd" data-cc-toggle="r0" aria-expanded="false">${tierPill(r.tier, !!r.crit, true, !!r.doubles)}<b class="cc-res-tot">${esc(r.total)}</b>${hide ? "" : `<span class="cc-res-vs">vs DC ${esc(r.dc)}</span>`}<span class="as-chk">${esc(s.chk)}</span>${chevSvg}</button></div>${breakdownHtml(r, { hide, id: "r0" })}`;
  const des = designerFoot([...(m.designer?.odds ?? []).map(o => `Odds: ${esc(o.text)}`), m.designer?.mithril ? `Automation: ${esc(m.designer.mithril)}` : ""], view);
  return `<div class="cc-card cc-assess ${marginClsOf(r.tier ?? 1, !!r.crit)}">${headHtml({ ...m, freq: "", traitsHtml: "" })}<div class="as-lead">${esc(s.who)} \u2192 ${esc(s.name)}</div>${roll}<div class="as-body">${body}</div>${des}</div>`;
}

/** Draw any card model for a view. */
export function renderCard(m, view = FULL_VIEW) {
  if (!m) return "";
  if (m.kind === "attack") return attackCardHtml(m, view);
  if (m.kind === "save") return saveCardHtml(m, view);
  if (m.kind === "dmg") return damageCardHtml(m, view);
  if (m.kind === "noroll") return nonRollCardHtml(m, view);
  if (m.kind === "assess") return assessCardHtml(m, view);
  return "";
}
/** The message content: the card inside the system's chat wrapper (later rows, such as granted-use buttons, can be appended after .cc-card). */
export const cardContent = (m, view = FULL_VIEW) => `<div class="twod12 chat cc">${renderCard(m, view)}</div>`;

/** Replace the drawn card inside a message's content, keeping what other modules appended after it (granted-use rows). */
export function replaceCard(content, oldModel, newModel) {
  const pre = '<div class="twod12 chat cc">', old = pre + renderCard(oldModel);
  const c = String(content ?? "");
  return c.startsWith(old) ? pre + renderCard(newModel) + c.slice(old.length) : cardContent(newModel);
}

/* ------------------------------------------------------------------ the retarget: the same dice, each creature's Tier checked again */
/**
 * specs: [{ name, uuid, dc, dcLabel, boons, banes, sources, favored, doomed }] and the roll kept on the card ({ dice, mod, adj, adjLabel, manualBoons,
 * manualBanes, favored, doomed, general, chip, forced }). The dice must already hold every die the specs need (the caller rolls the missing ones).
 */
export function recheckRows(roll, specs, resolveShared) {
  return specs.map(sp => {
    const chk = resolveShared(roll.dice, { mod: roll.mod, adj: roll.adj, adjLabel: roll.adjLabel, dc: sp.dc, boons: sp.boons, banes: sp.banes, favored: !!(roll.favored || sp.favored), doomed: !!(roll.doomed || sp.doomed), sources: sp.sources, manualBoons: roll.manualBoons, manualBanes: roll.manualBanes, tierCap: roll.tierCap });
    chk.dcLabel = sp.dcLabel;
    if (roll.forced >= 1 && roll.forced <= 3) { chk.base = roll.forced; chk.tier = roll.forced; chk.doubles = false; chk.crit = false; chk.forced = true; if (roll.tierCap > 0 && chk.tier > roll.tierCap) Object.assign(chk, { capped: chk.tier, tier: roll.tierCap, base: roll.tierCap }); }
    return { chk, name: sp.name, uuid: sp.uuid };
  });
}
/** The dice a set of specs needs beyond the ones kept: { d12: 0 | 1, boon: n, bane: n }. */
// v0.0.301 (PACK BB): Boons and Banes have no dice; a third d12 when a target is now Favored or Doomed (its own, or 5 b/b left)
export const missingDice = (roll, specs) => ({
  d12: specs.some(sp => { const net = (Number(sp.boons) || 0) - (Number(sp.banes) || 0), f = !!(roll.favored || sp.favored) || net >= 5, d = !!(roll.doomed || sp.doomed) || net <= -5; return f !== d; }) && roll.dice.d.length < 3 ? 1 : 0,
  boon: 0, bane: 0
});
