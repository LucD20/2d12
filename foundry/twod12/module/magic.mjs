// v0.0.898: Pure magic rank & Overcast engine (book/rules-src/10-magic.md).
// Parses spell rank strings ("Fire 1 • Evocation 1"), reads a spell's Overcast (system.overcast: data since v0.0.952),
// computes rank eligibility & stretch slots, shifts Carry distances/range bands, and defines class magic allowances.
import { TWOD12 } from "./config.mjs";
import { rankOfMastery } from "./roundrules.mjs";
import { wash } from "./util.mjs";
import { olRow, olHead } from "./outline.mjs";

export const PATH_KEYS = Object.keys(TWOD12.paths ?? {});
export const SCHOOL_KEYS = Object.keys(TWOD12.schools ?? {});

export const SCHOOL_STRETCHES = {
  carry: { key: "carry", name: "Carry", surge: 1, desc: "+2 squares to Distance (and +2 to each range band)." },
  echo:  { key: "echo",  name: "Echo",  surge: 1, desc: "+1 round to duration." },
  safe:  { key: "safe",  name: "Safe",  surge: 1, desc: "Deals damage only to enemies." }
};

/** Pure (v0.0.937; book, Overcast): how many times a stretch is chosen: Carry and Echo can be bought more than once ("carry", "carry:2"...). */
export const stretchCount = (list, key) => (list ?? []).filter(x => x === key || String(x).startsWith(`${key}:`)).length;
const REPEATS = new Set(["carry", "echo"]);

/* ---- Heighten (v0.1.39; book, Overcast): any spell can buy it, for one Path or School it writes. Chosen as "heighten.fire", "heighten.fire:2"... among the
 * school stretches. The casting's numbers are the item's `ranks` as heightenView gives them, so its Circle, its marks and its card all read the raised ones. ---- */
const HEIGHTEN = "heighten.", HEIGHTEN_SURGE = 1, HEIGHTEN_BY = 2;
export const isHeighten = id => String(id).startsWith(HEIGHTEN);
export const heightenIds = (key, n) => Array.from({ length: n }, (_, i) => `${HEIGHTEN}${key}${i ? `:${i + 1}` : ""}`);
/** Pure: a written number with n Heightens: up to 2 higher each, never above the Affinity. */
export const heightenedTo = (rank, affinity, n) => Math.max(rank, Math.min(Number(affinity) || 0, rank + HEIGHTEN_BY * n));
/** Pure: what a spell writes, with these stretches' Heightens: "Fire 3 · Evocation 1". have: the caster's { paths, schools } as they count for stretches. */
export function heightenedRanks(ranks, have, picked = []) {
  const r = parseSpellRanksFull(ranks), up = f => x => ({ ...x, rank: heightenedTo(x.rank, have?.[f]?.[x.key], stretchCount(picked, HEIGHTEN + x.key)) });
  return formatSpellRanks({ paths: r.paths.map(up("paths")), schools: r.schools.map(up("schools")) });
}
/** Pure: a stretch's key in words, on the card: "heighten.fire" → "Heighten (Fire 3)". ranks: the casting's, raised. */
export function heightenLabel(id, ranks) {
  const key = String(id).split(":")[0].slice(HEIGHTEN.length), r = parseSpellRanksFull(ranks), x = [...r.paths, ...r.schools].find(y => y.key === key);
  return x ? `Heighten (${x.label} ${x.rank})` : "Heighten";
}

/** The highest Circle, and the highest Affinity (book, Chapter 10). */
export const TOP_CIRCLE = 6;
/** Pure: returns normalized { paths, schools } rank maps (0..6) for an actor or raw magic object. v0.0.937 (book, Ranks): an opened Path's or School's rank also rises with its Mastery. */
export function actorMagicRanks(actorOrMagic) {
  const m = actorOrMagic?.system?.magic ?? actorOrMagic?.magic ?? actorOrMagic ?? {};
  const paths = {}, schools = {}, mastery = actorOrMagic?.flags?.twod12?.mastery ?? actorOrMagic?.getFlag?.("twod12", "mastery") ?? {};
  const rank = (n, key) => { const r = Math.max(0, Math.min(TOP_CIRCLE, Math.trunc(Number(n) || 0))); return r ? Math.max(r, rankOfMastery(mastery[key]?.value)) : 0; };
  for (const k of PATH_KEYS) paths[k] = rank(m.paths?.[k], `path-${k}`);
  for (const k of SCHOOL_KEYS) schools[k] = rank(m.schools?.[k], `school-${k}`);
  // v0.0.979 (book, Chapter 14): an NPC has at least the ranks its spells write; the GM's (system.magic) raise them or add others
  if (actorOrMagic?.type === "npc") { const own = spellFloor(actorOrMagic); for (const k in own.paths) paths[k] = Math.max(paths[k], own.paths[k]); for (const k in own.schools) schools[k] = Math.max(schools[k], own.schools[k]); }
  return { paths, schools };
}

/** Pure (v0.0.979): the ranks a creature's own spells write, the highest of each: { paths: { fire: 1 }, schools: { alteration: 1 } }. */
export function spellFloor(actor) {
  const out = { paths: {}, schools: {} };
  for (const i of actor?.itemTypes?.action ?? []) {
    if (!isSpellAction(i)) continue;
    const r = parseSpellRanksFull(i.system?.ranks);
    for (const f of ["paths", "schools"]) for (const x of r[f]) out[f][x.key] = Math.max(out[f][x.key] ?? 0, x.rank);
  }
  return out;
}

/** Pure: parses a spell's bar string ("Fire 1 • Evocation 1") into { paths: [{ key, label, rank }], schools: [{ key, label, rank }] }. */
export function parseSpellRanksFull(ranks) {
  const paths = [], schools = [];
  for (const raw of String(ranks ?? "").split(/[•·,|]+/)) {
    const m = raw.trim().match(/^([a-zA-Z]+)(?:\s+(\d+))?$/);
    if (!m) continue;
    const key = m[1].toLowerCase(), rank = Math.max(1, Math.min(6, Math.trunc(Number(m[2]) || 1)));
    if (TWOD12.paths[key] && !paths.some(p => p.key === key)) paths.push({ key, label: TWOD12.paths[key], rank });
    if (TWOD12.schools[key] && !schools.some(s => s.key === key)) schools.push({ key, label: TWOD12.schools[key], rank });
  }
  return { paths, schools };
}

/** Pure: formats parsed ranks as "Fire 1 · Evocation 1". */
export function formatSpellRanks(ranks) {
  const r = typeof ranks === "string" ? parseSpellRanksFull(ranks) : (ranks ?? { paths: [], schools: [] });
  return [...(r.paths ?? []), ...(r.schools ?? [])].map(x => `${x.label} ${x.rank}`).join(" · ");
}

/** Pure (v0.1.31; Lucas, 2026-12-30: "apply Circle and Affinity"): a spell's Circle, the higher of the Path and School numbers it writes (0: none written).
 *  A caster's number is their Affinity; the data keeps its old key, `ranks`. */
export const circleOf = ranks => { const r = parseSpellRanksFull(ranks); return Math.max(0, ...[...r.paths, ...r.schools].map(x => x.rank)); };
/** Its words for a tooltip: "Circle 1. Needs Fire Affinity 1 and Evocation Affinity 1." ("" without ranks). */
export function circleTip(ranks) {
  const r = parseSpellRanksFull(ranks), all = [...r.paths, ...r.schools].map(x => `${x.label} Affinity ${x.rank}`);
  return all.length ? `Circle ${circleOf(ranks)}. Needs ${all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0]}.` : "";
}

/** Pure (v0.0.952): a spell's Overcast as the roll window reads it: { school: ["carry", ...], path: [{ id, surge, text, tiers, gives }] }. */
export function overcastOfAction(actionOrSys) {
  const ov = (actionOrSys?.system ?? actionOrSys)?.overcast ?? {}, have = new Set(ov.school ?? []);
  return { school: Object.keys(SCHOOL_STRETCHES).filter(k => have.has(k)),
    path: (ov.stretches ?? []).map((s, i) => ({ id: `path:${i}`, surge: Math.max(1, Math.trunc(Number(s.surge)) || 1), text: s.text ?? "", tiers: [...(s.tiers ?? [])], gives: s.gives ?? "", ...(s.heldLess > 0 ? { heldLess: s.heldLess } : {}) })) };
}

/** Pure: the card's Overcast line, a row each: ["Carry, Echo.", "+1 Surge: ..."] (the book's cards.py writes the same; each face draws the price bold). */
export function overcastRows(actionOrSys) {
  const ov = overcastOfAction(actionOrSys);
  return [...(ov.school.length ? [`${ov.school.map(k => SCHOOL_STRETCHES[k].name).join(", ")}.`] : []), ...ov.path.map(p => `+${p.surge} Surge: ${p.text}`)];
}

/** Pure: what the chosen stretches ("path:0", ...) that name no Tier give: the area's Hazardous Terrain gives it to each creature it affects. */
export const areaStretches = (item, picked = []) => overcastOfAction(item).path.filter(p => (picked ?? []).includes(p.id) && p.gives && !p.tiers.length).map(p => p.gives);
/** Pure (v0.1.47): the marks a casting's roll carries for the stretches chosen of its own ("path:0" -> "__stretch:1", as the card lists them): the fact action:stretch. */
export const stretchMarks = (picked = []) => (picked ?? []).map(id => /^path:(\d+)$/.exec(String(id))).filter(Boolean).map(m => `__stretch:${Number(m[1]) + 1}`);
/** Pure (v0.1.34): the damage cut a used Interrupt has with these stretches chosen ("reduce that damage by 8 instead of 5"); 0: the card's own. */
export const stretchCut = (item, picked = []) => Math.max(0, ...overcastOfAction(item).path.filter(p => (picked ?? []).includes(p.id)).map(p => Number(p.heldLess) || 0));
/** Pure (v0.1.44): how many creatures a Target line names ("One enemy", "The ally", "An enemy you can see" 1, "Up to two creatures" 2); 0: it names no number (an area, "Each enemy"). */
export function targetsNamed(text) {
  const t = String(text ?? "").trim().toLowerCase(), m = /^(?:you or |up to )?(one|two|three|four|five|six|an?|the|your)\b/.exec(t);
  if (m && /^(an?|the|your)$/.test(m[1])) return /^\S+(?: \S+)*? ?(creatures|enemies|allies)\b/.test(t) ? 0 : 1;   // "the triggering creature", never "the creatures in the Area"
  return !m || /\bor (?:more|two|three|four|five)\b|\beach\b/.test(t) ? 0 : ["one", "two", "three", "four", "five", "six"].indexOf(m[1]) + 1;
}
/** Pure (v0.1.49): what a stretch gives on one Tier: a chip's on: ("exactly these Tiers") leaves it off the others' text, so its length can differ by Tier. */
export const givesOn = (gives, n) => String(gives).replace(/@\w+\[[^\]]*\](?:\{[^}]*\})?/g, chip => { const on = /\|on:([\d,]+)/.exec(chip); return !on ? chip : on[1].split(",").includes(String(n)) ? chip.replace(on[0], "") : ""; }).trim();
/** Pure (v0.0.945): the Version with what the chosen stretches give ({ tiers, gives }) written on their Tiers, so it shows, waits for the damage and
 *  applies as the card's own Tier text does. The same Version when none gives anything to a Tier. */
export function withStretches(version, stretches) {
  const add = {};
  for (const s of stretches ?? []) if (s?.gives) for (const n of s.tiers ?? []) { const g = givesOn(s.gives, n); if (g) (add[`x${n}`] ??= []).push(g); }
  if (!version || !Object.keys(add).length) return version;
  const own = k => { const x = String(version[k] ?? "").trim(); return /^no effect\.?$/i.test(x) ? "" : x.replace(/\.$/, ""); };
  return { ...version, ...Object.fromEntries(Object.entries(add).map(([k, g]) => [k, [own(k), ...g].filter(Boolean).join("; ")])) };
}

/** Pure: checks whether an actor's ranks meet a spell's required ranks and computes available Overcast stretch slots. */
export function spellEligibility(actorRanks, spellRanks, { innate = false, pathOnly = false, stretchRanks = null } = {}) {   // stretchRanks (v0.0.939): the ranks as they count for the stretches (rulequery.mjs overcastRanks)
  const ar = actorMagicRanks(actorRanks), over = stretchRanks ?? ar;
  const sr = typeof spellRanks === "string" ? parseSpellRanksFull(spellRanks) : (spellRanks ?? { paths: [], schools: [] });
  const missing = [];
  // v0.0.937 (book, Overcast): each stretch needs a rank of its own above the spell's; when it writes several Paths or Schools, any of them will do
  let pathSlots = 0, schoolSlots = 0;

  for (const p of sr.paths ?? []) {
    const have = ar.paths[p.key] ?? 0;
    if (have < p.rank) missing.push(`${p.label} ${p.rank} (have ${have})`);
    pathSlots += Math.max(0, (Number(over.paths?.[p.key]) || 0) - p.rank);
  }
  if (!pathOnly) {
    for (const s of sr.schools ?? []) {
      const have = ar.schools[s.key] ?? 0;
      if (have < s.rank) missing.push(`${s.label} ${s.rank} (have ${have})`);
      schoolSlots += Math.max(0, (Number(over.schools?.[s.key]) || 0) - s.rank);
    }
  }

  return {
    ok: Boolean(innate) || missing.length === 0,
    missing,
    pathSlots, schoolSlots,
    pathOnly: !!pathOnly,   // v0.0.937 (the Kineticist, no Schools): Carry, Echo and Safe need a Path's rank too, from the same ones
    actorRanks: ar, stretchRanks: over,
    spellRanks: sr
  };
}

/** Pure: evaluates every Overcast stretch on a spell given chosen stretches, actor ranks and available Surge (v0.1.68: the only limits). */
export function overcastState(overcast, elig, { pickedSchool = [], pickedPath = [], surgeHave = 0, baseSurge = 0, strained = false } = {}) {
  const pSet = new Set(pickedPath), base = k => String(k).split(":")[0];
  const schoolList = (overcast?.school ?? []).filter(k => SCHOOL_STRETCHES[k]);
  const pathList = overcast?.path ?? [];
  const schoolIds = schoolList.flatMap(k => [...new Set(pickedSchool)].filter(x => base(x) === k)), schoolChosen = schoolIds.map(base);
  const pathChosen = pathList.filter(p => pSet.has(p.id));
  // v0.1.39: Heighten, a line for each Path and School with Affinity to spare
  const highs = [...(elig.spellRanks?.paths ?? []).map(x => ({ ...x, of: "paths" })), ...(elig.pathOnly ? [] : elig.spellRanks?.schools ?? []).map(x => ({ ...x, of: "schools" }))]
    .map(x => ({ ...x, have: Number((elig.stretchRanks ?? elig.actorRanks)?.[x.of]?.[x.key]) || 0, mine: [...new Set(pickedSchool)].filter(id => base(id) === HEIGHTEN + x.key) }));
  const raised = of => highs.filter(x => x.of === of).reduce((n, x) => n + x.mine.length, 0);
  const extraSurge = schoolChosen.reduce((n, k) => n + SCHOOL_STRETCHES[k].surge, 0)
    + pathChosen.reduce((n, p) => n + p.surge, 0) + (raised("paths") + raised("schools")) * HEIGHTEN_SURGE;
  const own = Math.max(0, Math.trunc(Number(baseSurge) || 0)), tax = strained && !own ? 1 : 0;   // Strained: the first stretch of a spell with no Surge cost of its own pays the 1 more
  const totalSurge = own + extraSurge + (extraSurge ? tax : 0);
  const surgeLeft = (Math.trunc(Number(surgeHave) || 0)) - totalSurge;

  const firstSchool = elig.spellRanks?.schools?.[0];
  const firstPath = elig.spellRanks?.paths?.[0];

  // a Path-only caster pays every stretch with the same spare Path ranks
  const usedPath = pathChosen.length + raised("paths") + (elig.pathOnly ? schoolChosen.length : 0);
  const schoolBy = elig.pathOnly ? { first: firstPath, used: usedPath, slots: elig.pathSlots, word: "Path" } : { first: firstSchool, used: schoolChosen.length + raised("schools"), slots: elig.schoolSlots, word: "School" };
  const whyNot = (by, cost, surge = cost + (extraSurge ? 0 : tax)) => (by.used >= by.slots ? (by.first ? `Needs ${by.first.label} ${by.first.rank + by.used + 1}` : `Needs a higher ${by.word} Affinity`)
    : surgeLeft < surge ? `Needs ${surge} Surge` : "");
  const schoolRows = schoolList.flatMap(k => {
    const info = SCHOOL_STRETCHES[k], mine = schoolIds.filter(x => base(x) === k), rankLabel = schoolBy.first ? `${schoolBy.first.label} ${schoolBy.first.rank + 1}` : "";
    const row = (id, on, why, again) => ({ id, kind: "school", name: `${info.name}${again ? " again" : ""}`, surge: info.surge, desc: info.desc, on, disabled: !on && Boolean(why), why: on ? "" : why, rankLabel });
    const rows = mine.map((id, i) => row(id, true, "", i > 0)), why = whyNot(schoolBy, info.surge);
    if (!mine.length) rows.push(row(k, false, why, false));
    else if (REPEATS.has(k) && !why) { let n = 2; while (mine.includes(`${k}:${n}`)) n++; rows.push(row(mine.includes(k) ? `${k}:${n}` : k, false, "", true)); }   // Carry or Echo once more, only when it can be bought
    return rows;
  });

  const pathRows = pathList.map(p => {
    const on = pSet.has(p.id);
    const why = on ? "" : whyNot({ first: firstPath, used: usedPath, slots: elig.pathSlots, word: "Path" }, p.surge);
    return { id: p.id, kind: "path", name: firstPath?.label ?? "Path", surge: p.surge, desc: p.text, html: p.html ?? "", on, disabled: !on && Boolean(why), why,
      rankLabel: firstPath ? `${firstPath.label} ${firstPath.rank + 1}` : "" };
  });

  const highRows = highs.flatMap(x => {
    const n = x.mine.length, by = x.of === "paths" ? { first: x, used: usedPath, slots: elig.pathSlots, word: "Path" } : schoolBy, more = x.have > x.rank + n;   // each needs 1 Affinity of its own in the number it raises
    const row = (id, on, k, why) => ({ id, kind: "school", name: `Heighten ${x.label}${k > 1 ? " again" : ""}`, surge: HEIGHTEN_SURGE, on, disabled: !on && Boolean(why), why: on ? "" : why, rankLabel: `${x.label} ${x.rank + k}`,
      desc: `${x.label} counts as ${heightenedTo(x.rank, x.have, k)} in this casting, which can raise its Circle.` });
    const why = whyNot(by, HEIGHTEN_SURGE), next = heightenIds(x.key, n + 1).find(id => !x.mine.includes(id));
    return [...x.mine.map((id, i) => row(id, true, i + 1, "")), ...(more && (!n || !why) && heightenedTo(x.rank, x.have, n + 1) > heightenedTo(x.rank, x.have, n) ? [row(next, false, n + 1, why)] : [])];
  });

  return {
    rows: [...schoolRows, ...highRows, ...pathRows],
    chosenSchool: [...schoolChosen, ...highs.flatMap(x => x.mine.map(base))],
    chosenPath: pathChosen,
    extraSurge,
    totalSurge,
    surgeLeft,
    carry: stretchCount(schoolChosen, "carry"),   // how many times (0: not chosen)
    echo: stretchCount(schoolChosen, "echo"),
    safe: schoolChosen.includes("safe")
  };
}

/** Pure: shifts a Distance string ("6 sq." -> "8 sq.", "6 / 12 / 18 sq." -> "8 / 14 / 20 sq.") by +2 sq. for each Carry (v0.0.937: a number of times; true: once). */
export function applyCarryDistance(distanceStr, carryOn = true) {
  const s = String(distanceStr ?? "").trim(), add = 2 * (Number(carryOn) || 0);
  if (!carryOn || !s) return s;
  const bands = s.match(/^(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)(.*)$/);
  if (bands) return `${Number(bands[1]) + add} / ${Number(bands[2]) + add} / ${Number(bands[3]) + add}${bands[4]}`;
  const single = s.match(/^(\d+)(\s*sq\.?.*)$/i);
  if (single) return `${Number(single[1]) + add}${single[2]}`;
  return s;
}

/**
 * Pure (v0.1.10; Lucas, the Effects review, 23: the class item says "how many paths/school ranks it starts, which are available (usually all), and if it
 * already starts with any by default"): the magic a class starts with, from its own data (system.magic), never from its name; null for a class with none.
 * cls: the class item or its system. pathBudget / schoolBudget: the Paths and Schools it opens at rank 1, the ones it always has counted in;
 * fixedPaths / fixedSchools: those; pathsFrom / schoolsFrom: which can be chosen (every one when the class names none); pathOnly: its spells need
 * only their Path. spellBudget: one spell for each rank (book, Getting Magic).
 */
export function classMagicPlan(cls) {
  const sys = cls?.system ?? cls, m = sys?.magic;
  if (!m) return null;
  const list = (v, keys) => { const has = new Set(v ?? []); return keys.filter(k => has.has(k)); };
  const pathOnly = !!m.pathOnly, fixedPaths = list(m.startPaths, PATH_KEYS), fixedSchools = pathOnly ? [] : list(m.startSchools, SCHOOL_KEYS);
  const from = (v, keys, fixed) => { const l = list(v, keys); return l.length ? keys.filter(k => l.includes(k) || fixed.includes(k)) : [...keys]; };
  const pathsFrom = from(m.pathsFrom, PATH_KEYS, fixedPaths), schoolsFrom = from(m.schoolsFrom, SCHOOL_KEYS, fixedSchools);
  const count = (n, fixed, list) => Math.min(Math.max(Math.trunc(Number(n)) || 0, fixed.length), list.length);   // each opens once, at rank 1: never more than it can choose
  const pathBudget = count(m.paths, fixedPaths, pathsFrom), schoolBudget = pathOnly ? 0 : count(m.schools, fixedSchools, schoolsFrom);
  if (!pathOnly && !pathBudget && !schoolBudget) return null;
  return { pathBudget, schoolBudget, spellBudget: pathBudget + schoolBudget, pathOnly, fixedPaths, fixedSchools, pathsFrom, schoolsFrom };
}

/** Pure: the plan of the Magic step (creation, the Choices window, the class window's Magic tab), or null: a class whose own level data opens Paths (a "groups" section: the Kineticist's Gates) has chosen them there. */
export function magicStepPlan(cls) {
  const sys = cls?.system ?? cls, secs = (sys?.levels ?? []).flatMap(l => l?.sections ?? []);
  if (secs.some(s => s.kind === "groups")) return null;
  const plan = classMagicPlan(sys), sec = (sys?.levels?.[0]?.sections ?? []).find(s => s.kind === "magic");
  if (!plan || !(plan.pathBudget || plan.schoolBudget)) return null;
  // v0.0.908: the class's "magic" section says how many spells it knows, its own Innate ones (offered whatever the ranks) and its Quick build
  return sec ? { ...plan, spellBudget: Math.max(0, Number(sec.pick) || 0), own: [...(sec.items ?? [])], quick: [...(sec.quick ?? [])] } : plan;
}

/** Pure: returns true if an item is a [Spell] Action (has the "spell" trait or non-empty system.ranks). */
export function isSpellAction(item) {
  if (!item || item.type !== "action") return false;
  const s = item.system ?? {};
  const traits = s.traits instanceof Set ? s.traits : new Set(s.traits ?? []);
  return traits.has("spell") || Boolean(String(s.ranks ?? "").trim());
}

/** Pure: a spell the Magic step can offer: one with ranks that isn't a class's own card (a Hallmark Action, a Feature: the class gives those). */
export const isLearnable = item => isSpellAction(item) && Boolean(String(item.system?.ranks ?? "").trim()) && ["", "spell"].includes(String(item.system?.category ?? "").trim().toLowerCase());

const escHtml = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
const clampRank = n => Math.max(0, Math.min(6, Math.trunc(Number(n)) || 0));

/** Pure: initialize Magic selection state { paths, schools, spells } for a classMagicPlan. */
export function initMagicState(plan, existing = null) {
  const paths = {}, schools = {};
  for (const k of PATH_KEYS) paths[k] = clampRank(existing?.paths?.[k]);
  for (const k of SCHOOL_KEYS) schools[k] = plan?.pathOnly ? 0 : clampRank(existing?.schools?.[k]);
  for (const k of plan?.fixedPaths ?? []) if (k in paths && paths[k] < 1) paths[k] = 1;
  if (!plan?.pathOnly) for (const k of plan?.fixedSchools ?? []) if (k in schools && schools[k] < 1) schools[k] = 1;
  const spells = Array.isArray(existing?.spells) ? [...new Set(existing.spells.filter(Boolean))] : [];
  return { paths, schools, spells };
}

/** Pure: compute spent vs budget for a Magic selection state. allSpells: fewer written for the ranks than the class knows ask for only those (short). */
export function magicBudget(plan, mst, allSpells = null) {
  if (!plan) return { pathSpent: 0, pathMax: 0, schoolSpent: 0, schoolMax: 0, spellSpent: 0, spellMax: 0, done: true };
  const pathSpent = PATH_KEYS.reduce((s, k) => s + clampRank(mst?.paths?.[k]), 0);
  const schoolSpent = plan.pathOnly ? 0 : SCHOOL_KEYS.reduce((s, k) => s + clampRank(mst?.schools?.[k]), 0);
  const spellSpent = (mst?.spells ?? []).length;
  const pathMax = Math.max(0, Number(plan.pathBudget) || 0);
  const schoolMax = plan.pathOnly ? 0 : Math.max(0, Number(plan.schoolBudget) || 0);
  const knows = Math.max(0, Number(plan.spellBudget) || 0), ranked = pathSpent >= pathMax && schoolSpent >= schoolMax;
  const spellMax = allSpells && ranked ? Math.min(knows, eligibleSpells(allSpells, mst, plan).length) : knows;
  const done = pathSpent >= pathMax && schoolSpent >= schoolMax && (spellMax === 0 || spellSpent >= spellMax);
  return { pathSpent, pathMax, schoolSpent, schoolMax, spellSpent, spellMax, knows, short: spellMax < knows, done };
}

/** Pure: filter compendium spells to those allowed by the current Path/School ranks. */
export function eligibleSpells(allSpells, mst, plan) {
  const ranks = { paths: mst?.paths ?? {}, schools: plan?.pathOnly ? {} : (mst?.schools ?? {}) };
  return (allSpells ?? []).filter(sp => {
    if ((plan?.own ?? []).includes(sp.uuid)) return true;
    const parsed = sp.parsed ?? parseSpellRanksFull(sp.ranks ?? "");
    if (!parsed.paths.length && !parsed.schools.length) return false;
    return spellEligibility(ranks, parsed, { innate: false }).ok;
  });
}

/** Pure (v0.1.10): may this class open that Path or School? */
const canOpen = (plan, kind, key) => { const from = kind === "path" ? plan?.pathsFrom : plan?.schoolsFrom; return !from || from.includes(key); };

/** Pure: increment/decrement a Path or School rank within class budget, pruning newly ineligible spells. */
export function stepMagicRank(plan, mst, kind, key, delta, allSpells = null) {
  const n = initMagicState(plan, mst);
  if (!plan || (kind !== "path" && kind !== "school")) return n;
  if (kind === "school" && plan.pathOnly) return n;
  const map = kind === "path" ? n.paths : n.schools;
  if (!(key in map)) return n;
  const fixed = kind === "path" ? (plan.fixedPaths ?? []) : (plan.fixedSchools ?? []);
  const min = fixed.includes(key) ? 1 : 0;
  const b = magicBudget(plan, n);
  const spent = kind === "path" ? b.pathSpent : b.schoolSpent;
  const max = kind === "path" ? b.pathMax : b.schoolMax;
  if (delta > 0) {
    if (spent >= max || map[key] >= 1 || !canOpen(plan, kind, key)) return n;   // v0.1.10: a class opens each at rank 1 (book, Getting Magic)
    map[key] += 1;
  } else if (delta < 0) {
    if (map[key] <= min) return n;
    map[key] -= 1;
  }
  if (allSpells) {
    const ok = new Set(eligibleSpells(allSpells, n, plan).map(s => s.uuid));
    n.spells = n.spells.filter(u => ok.has(u));
  }
  return n;
}

/** Pure: toggle a spell pick within plan.spellBudget. */
export function toggleMagicSpell(plan, mst, uuid, allSpells = null) {
  const n = initMagicState(plan, mst);
  if (!plan || !uuid) return n;
  const max = Math.max(0, Number(plan.spellBudget) || 0);
  if (n.spells.includes(uuid)) {
    n.spells = n.spells.filter(u => u !== uuid);
    return n;
  }
  if (allSpells && !eligibleSpells(allSpells, n, plan).some(s => s.uuid === uuid)) return n;
  if (max > 0 && n.spells.length >= max) {
    if (max === 1) n.spells = [uuid];
    return n;
  }
  n.spells.push(uuid);
  return n;
}

/** Pure: Quick-build fill for the Magic step: the Paths and Schools its Quick build spells need (v0.1.10), then any it can open, then the spells. */
export function quickMagicState(plan, mst, allSpells = []) {
  const n = initMagicState(plan, mst);
  if (!plan) return n;
  let b = magicBudget(plan, n);
  const want = (plan.quick ?? []).map(u => allSpells.find(s => s.uuid === u)).filter(Boolean).map(s => s.parsed ?? parseSpellRanksFull(s.ranks ?? ""));
  for (const k of [...want.flatMap(p => p.paths.map(x => x.key)), ...PATH_KEYS].filter(k => canOpen(plan, "path", k))) {
    if (b.pathSpent >= b.pathMax) break;
    if (n.paths[k] === 0) { n.paths[k] = 1; b = magicBudget(plan, n); }
  }
  if (!plan.pathOnly) {
    for (const k of [...want.flatMap(p => p.schools.map(x => x.key)), ...SCHOOL_KEYS].filter(k => canOpen(plan, "school", k))) {
      if (b.schoolSpent >= b.schoolMax) break;
      if (n.schools[k] === 0) { n.schools[k] = 1; b = magicBudget(plan, n); }
    }
  }
  const allowed = eligibleSpells(allSpells, n, plan);
  const first = (plan.quick ?? []).map(u => allowed.find(s => s.uuid === u)).filter(Boolean);
  for (const sp of [...first, ...allowed]) {
    if (n.spells.length >= (plan.spellBudget ?? 0)) break;
    if (!n.spells.includes(sp.uuid)) n.spells.push(sp.uuid);
  }
  return n;
}

/** Pure: short text summary of opened Paths & Schools (e.g. "Fire 1 · Evocation 1"). */
export function magicSummaryText(mst, plan = null) {
  const parts = [];
  for (const k of PATH_KEYS) { const r = clampRank(mst?.paths?.[k]); if (r > 0) parts.push(`${TWOD12.paths[k]} ${r}`); }
  if (!plan?.pathOnly) for (const k of SCHOOL_KEYS) { const r = clampRank(mst?.schools?.[k]); if (r > 0) parts.push(`${TWOD12.schools[k]} ${r}`); }
  return parts.join(" \u00b7 ");
}

/** Pure: render the shared two-column Magic selection pane (Paths, Schools if not pathOnly, Allowed Spells, right Spell Card preview). */
export function magicPaneHtml(plan, mst, allSpells, cards = {}, { attr = "data-cr", openUuid = "", className = "" } = {}) {
  const b = magicBudget(plan, mst, allSpells);
  const allowed = eligibleSpells(allSpells, mst, plan);
  const view = openUuid && (allowed.some(s => s.uuid === openUuid) || cards[openUuid]) ? openUuid : (mst.spells[0] ?? allowed[0]?.uuid ?? "");
  const rankCell = (kind, key, label, val, fixed, spent, max) => {
    const min = fixed ? 1 : 0;
    const canDown = val > min, canUp = spent < max && val < 1 && canOpen(plan, kind, key);
    return `<div class="mg-rcell${val > 0 ? " on" : ""}${fixed ? " fixed" : ""}${kind === "path" && val > 0 ? wash(key) : ""}"><span class="mg-rn">${escHtml(label)}</span><span class="mg-step"><button type="button" ${attr}="mrank" data-v="${kind}" data-w="${key}" data-x="-1"${canDown ? "" : " disabled"} aria-label="1 less in ${escHtml(label)}">&minus;</button><b>${val || "&mdash;"}</b><button type="button" ${attr}="mrank" data-v="${kind}" data-w="${key}" data-x="1"${canUp ? "" : " disabled"} aria-label="1 more in ${escHtml(label)}">+</button></span></div>`;
  };
  const shown = (kind, k) => canOpen(plan, kind, k) || clampRank(mst[`${kind}s`]?.[k]) > 0;   // v0.1.10: only what the class can open
  const pathCells = PATH_KEYS.filter(k => shown("path", k)).map(k => rankCell("path", k, TWOD12.paths[k], clampRank(mst.paths?.[k]), (plan.fixedPaths ?? []).includes(k), b.pathSpent, b.pathMax)).join("");
  const schoolBlock = plan.pathOnly ? "" : `${olHead({ n: "Schools", as: `<b>${b.schoolSpent} / ${b.schoolMax}</b>`, flat: true })}<div class="mg-rgrid">${SCHOOL_KEYS.filter(k => shown("school", k)).map(k => rankCell("school", k, TWOD12.schools[k], clampRank(mst.schools?.[k]), (plan.fixedSchools ?? []).includes(k), b.schoolSpent, b.schoolMax)).join("")}</div>`;
  const spellRows = allowed.length ? allowed.map(sp => {
    const on = mst.spells.includes(sp.uuid);
    // the outline's row (its picture, its name, its Frequency), as every list of cards to choose; the click chooses or drops it and shows its card
    return olRow({ ...sp, sub: sp.fq ? "" : sp.ranks }, { attrs: `${attr}="mspell" data-v="${escHtml(sp.uuid)}" aria-pressed="${on}"`, sel: sp.uuid === view, mark: on ? "on" : "off" });
  }).join("") + (b.short ? `<p class="mu">You know ${b.knows} spells, but only ${b.spellMax} ${b.spellMax === 1 ? "is" : "are"} written for these Affinities.</p>` : "") : '<p class="mu">No spells match these Affinities.</p>';
  return `${className ? `<div class="hd"><h2>${escHtml(className)} <small>Magic</small></h2></div>` : ""}<div class="cols lv mg-cols"><div class="left">${olHead({ n: "Paths", as: `<b>${b.pathSpent} / ${b.pathMax}</b>`, flat: true })}<div class="mg-rgrid">${pathCells}</div>${schoolBlock}${olHead({ n: "Spells", as: `<b>${b.spellSpent} / ${b.spellMax}</b>`, flat: true })}<div class="ol-rows">${spellRows}</div></div><div class="ol-card mg-preview">${cards[view] ?? ""}</div></div>`;
}
