// v0.0.659 (the sheets pass, item 2, phase 4; foundry/mockups/folk-class-sheets/class.html, Lucas's answers 1, 3, 4, 6, 8 and 10; book, Chapter 5,
// Levels and Stages): the Class item sheet as a printed stat block. Pure: the sheet (item-sheet.mjs) hands in the class's data and the infos of the cards
// its levels hold. Read: the plate (the Flavor), "at a glance", "by Stage" (Chapter 5's table with the class's numbers), "by level" (a rail of the 15
// levels by Stage beside the open level: its groups of cards, each row opening its card, then the rows every class shares, read-only). Edit: the plate,
// the glance's numbers and the Stage table's Health steps, and (v0.0.660, phase 5) the open level's groups: a name, every one / choose (a count), rows, a drop line, "Add a group"; the reducers below.
import { TWOD12 } from "./config.mjs";
import { pairText, isGroups, sectionUuids, pickText, newSection } from "./classlevels.mjs";
import { classMagicPlan } from "./magic.mjs";
import { esc } from "./util.mjs";
import { momentTrigText } from "./fxrules.mjs";
import { CODE_PANE, plateHtml, ruledHtml, stepHtml, numHtml, rowHtml, tbdHtml, signed } from "./itemview.mjs";

export const LEVELS = 15;
export const STAGES = [{ n: 0, from: 1, to: 3 }, { n: 1, from: 4, to: 7 }, { n: 2, from: 8, to: 11 }, { n: 3, from: 12, to: 15 }];
export const stageOf = level => STAGES.find(s => level >= s.from && level <= s.to)?.n ?? 0;
const ATTRS = ["body", "mind", "appeal", "instinct"];
const A = k => TWOD12.attributes[k] ?? k;

/** Pure: the Modifiers as the class gives them (pack MOD's modOrder: the player's choice, or the high one fixed). */
export function modText(sys = {}) {
  const hi = signed(sys.modHigh ?? 2), lo = signed(sys.modLow ?? 1);
  if (sys.modOrder === "weapon") return `${hi} Arms, ${lo} Power`;
  if (sys.modOrder === "power") return `${hi} Power, ${lo} Arms`;
  return `${hi} and ${lo} chosen`;
}

/** Pure: the level 1 Attribute pairs ("Body or Appeal +1, Mind or Instinct +1"; level 1's attr section). */
export const attrPairs = sys => (sys?.levels?.[0]?.sections ?? []).filter(s => s.kind === "attr").flatMap(s => s.pairs ?? []);
export const attrText = sys => attrPairs(sys).map(p => pairText(p, TWOD12.attributes)).join(", ") || "none";

/** Pure: a pair after a click on an Attribute: one already in it stays; another takes the place of the older one (two different, always). */
export function pairClick(pair = {}, attr) {
  const cur = [pair.a, pair.b].filter(Boolean);
  if (cur.includes(attr) || !ATTRS.includes(attr)) return { a: cur[0] ?? attr, b: cur[1] ?? "" };
  return cur.length < 2 ? { a: cur[0] ?? attr, b: cur[0] ? attr : "" } : { a: cur[1], b: attr };
}

/** Pure: Chapter 5's table by Stage, with the class's numbers. A Health step of 0 is "not written" (v0.0.408: 0 until the book writes it). */
export function stageRows(sys = {}) {
  const r = Number(sys.rallyMod) || 0, hh = Number(sys.healthHigh) || 0, hl = Number(sys.healthLow) || 0;
  const step = (k, n) => Number(sys[`${k}${n}`]) || 0;
  const hp = (base, k) => [String(base), ...[1, 2, 3].map(n => (step(k, n) ? `+${step(k, n)} (${base + [1, 2, 3].filter(x => x <= n).reduce((t, x) => t + step(k, x), 0)})` : "not written"))];
  return [
    { k: "Modifiers", cells: [modText(sys).replace(/ chosen$/, ""), "+1 to Arms or Power", "—", "+1 to Arms and Power"] },
    { k: "Health, high", cells: hp(hh, "stepHigh"), field: "High" },
    { k: "Health, low", cells: hp(hl, "stepLow"), field: "Low" },
    { k: "Rally Points", cells: [1, 2, 3, 4].map(n => String(r + n)) },
    { k: "Stage increases", cells: ["—", "+1 to two Attributes", "—", "+1 to two Attributes"] }
  ];
}

/** Pure: the rows every class shares at a level (Chapter 5's level list; Chapter 18, Skill Points and Arts): the class's own Talent sections first, read-only. */
export function sharedRows(sys = {}, level = 1) {
  const secs = sys?.levels?.[level - 1]?.sections ?? [], rows = [];
  const talents = secs.filter(s => s.kind === "talent");
  for (const s of talents) rows.push({ k: s.title || "Talent", v: s.pick > 1 ? String(s.pick) : "one" });
  if (!talents.length) rows.push(level % 2 ? { k: "Skill Talent", v: "one" } : { k: "Talent", v: "one" });
  if (level === 1) rows.push({ k: "Skills", v: "3 skill points and two Knowledge subjects" });
  else if (level % 2) rows.push({ k: "Skill point", v: "one" });
  if ([3, 7, 11, 15].includes(level)) rows.push({ k: "Art", v: "one, from a skill's list or the folk's list" });
  return rows;
}

/** Pure: a level's groups of cards (its "items" sections; Attribute and Talent sections are not groups). */
export const groupsAt = (sys, level) => (sys?.levels?.[level - 1]?.sections ?? []).filter(s => s.kind === "items" || s.kind === "repertoire" || s.kind === "magic");
/** Pure: a level's sections of groups to open (classlevels.mjs "groups": the Kineticist's Gates). The sheet shows them; they are written in the content file. */
export const openGroupsAt = (sys, level) => (sys?.levels?.[level - 1]?.sections ?? []).filter(isGroups);
export const modeWords = s => (s.mode === "granted" && s.kind === "items" ? "every one" : `choose ${Number(s.pick) > 1 ? ({ 2: "two", 3: "three", 4: "four" }[s.pick] ?? s.pick) : "one"}${s.kind === "magic" ? ", in the Magic step" : ""}`);

/** Pure: the rail: 15 levels by Stage, each with its short line (its groups' names, else what every class gets) and written or not. */
export function railRows(sys = {}) {
  return STAGES.map(st => {
    const levels = [];
    for (let n = st.from; n <= st.to; n++) {
      const gs = [...groupsAt(sys, n).filter(g => (g.items ?? []).length), ...openGroupsAt(sys, n).filter(g => sectionUuids(g).length)];
      levels.push({ n, written: gs.length > 0, line: gs.length ? gs.map(g => g.title).join(", ") : sharedRows(sys, n).map(r => r.k).join(", ") });
    }
    return { ...st, written: levels.some(l => l.written), levels };
  });
}

/** Pure: the Escalation hook's line: the trigger of a granted card's moment rule that raises the Escalation. cards: [{ rules }] of the class's levels. */
export function hookLine(cards = []) {
  for (const c of cards) {
    const rs = (c?.rules ?? []).filter(r => r?.ruleType === "atMoment" && r.does === "raisesEscalation"), r = rs[0];
    if (rs.length > 1 && c.name) return `${c.name} (its card says when)`;   // v0.1.35: several ways (Unchecked Power): one of them alone would mislead
    if (r) return momentTrigText(r).replace(/^When an?\b/, m => (m === "When a" ? "A" : "An")).replace(/ they damaged since the start of their\b/, " you damaged since the start of your").replace(/ misses them\b/, " misses you").replace(/\btheir \[/, "your [").replace(/^After they\b/, "After you");
  }
  return "";
}

/*
 * v0.0.660 (phase 5): the level-editing reducers. Pure, over a plain copy of the class's whole `levels` array (never only the groups shown): every section
 * keeps its id, kind and pick (a character's picks are keyed by the id), and an Attribute or Talent section is never touched. A level past the array's end
 * is padded with empty levels. A no-op (an unknown id, a card already in the group) returns the levels unchanged.
 */
const copy = levels => JSON.parse(JSON.stringify(levels ?? []));
const padTo = (levels, n) => { while (levels.length < n) levels.push({ sections: [] }); const l = levels[n - 1]; l.sections ??= []; return l; };
const groupOf = (levels, n, id) => (levels[n - 1]?.sections ?? []).find(x => x.id === id && (x.kind === "items" || x.kind === "repertoire" || x.kind === "magic"));
/** A new group (sec: classlevels.mjs newSection("items"), its id made by the caller), with its first card when one is given. */
export function addGroup(levels, n, sec, uuid = "") {
  const out = copy(levels);
  padTo(out, n).sections.push({ ...sec, title: sec.title && !/^new section$/i.test(sec.title) ? sec.title : "New group", items: uuid ? [uuid] : [...(sec.items ?? [])] });
  return out;
}
export function removeGroup(levels, n, id) { const out = copy(levels); const l = out[n - 1]; if (l && groupOf(out, n, id)) l.sections = l.sections.filter(x => x.id !== id); return out; }
export function renameGroup(levels, n, id, title) { const out = copy(levels), g = groupOf(out, n, id); if (g) g.title = String(title ?? "").trim() || g.title; return out; }
export function setGroupMode(levels, n, id, mode) { const out = copy(levels), g = groupOf(out, n, id); if (g && g.kind === "items" && ["granted", "choice"].includes(mode)) g.mode = mode; return out; }
export function setGroupPick(levels, n, id, pick) { const out = copy(levels), g = groupOf(out, n, id); if (g) g.pick = Math.max(1, Math.min(9, Math.trunc(Number(pick) || 1))); return out; }
/** A card into a group, at a place (-1: the end); refused (unchanged) when the group already holds it. */
export function addToGroup(levels, n, id, uuid, at = -1) {
  const out = copy(levels), g = groupOf(out, n, id);
  if (!g || !uuid || (g.items ??= []).includes(uuid)) return out;
  g.items.splice(at < 0 ? g.items.length : Math.min(at, g.items.length), 0, uuid);
  return out;
}
export function removeFromGroup(levels, n, id, i) { const out = copy(levels), g = groupOf(out, n, id); if (g?.items?.[i] !== undefined) g.items.splice(i, 1); return out; }
/** A card moved: inside its group, or to another group of the same level (refused when that group already holds it). */
export function moveInGroup(levels, n, fromId, fromI, toId, toI) {
  const out = copy(levels), a = groupOf(out, n, fromId), b = groupOf(out, n, toId);
  const u = a?.items?.[fromI];
  if (!b || u === undefined || (a !== b && (b.items ??= []).includes(u))) return out;
  a.items.splice(fromI, 1);
  b.items.splice(Math.max(0, Math.min(toI, b.items.length)), 0, u);
  return out;
}
/** A group moved before another of the same level (its place among every section, so the hidden ones keep theirs). */
export function moveGroup(levels, n, fromId, toId) {
  const out = copy(levels), l = out[n - 1];
  if (!l || fromId === toId || !groupOf(out, n, fromId) || !groupOf(out, n, toId)) return out;
  const [g] = l.sections.splice(l.sections.findIndex(x => x.id === fromId), 1);
  l.sections.splice(l.sections.findIndex(x => x.id === toId), 0, g);
  return out;
}

/*
 * v0.1.13 (question 23; Lucas: "the class-item-sheet should show 'how many paths/school ranks it starts, which are available (usually all), and if it
 * already starts with any by default'"; the mockup's B): the Magic part, after the glance. Read: a row for the Paths, the Schools and the Spells, a column
 * for each question. Edit: how many, and two ticks for each Path and School. A class whose groups open its Paths (the Gates) says so in words: the groups
 * are what decides, so there is no number or tick to set here.
 */
const SETS = { paths: { all: () => TWOD12.paths, from: "pathsFrom", start: "startPaths", n: "pathBudget", fixed: "fixedPaths", one: "Path", many: "Paths" },
  schools: { all: () => TWOD12.schools, from: "schoolsFrom", start: "startSchools", n: "schoolBudget", fixed: "fixedSchools", one: "School", many: "Schools" } };
const join = (l, w) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} ${w} ${l.at(-1)}`);
const spellsOf = sys => (sys?.levels?.[0]?.sections ?? []).find(s => s.kind === "magic");
/** Pure: what the Magic part says, or null (no magic): { plan, spells (known at level 1), gates (null, or { names, n, spells, many }) }. */
export function magicOf(sys = {}) {
  const plan = classMagicPlan(sys), sec = spellsOf(sys), g = (sys.levels ?? []).flatMap(l => (l?.sections ?? []).filter(isGroups))[0];
  if (!plan) return null;
  return { plan, spells: sec ? Math.max(0, Number(sec.pick) || 0) : plan.spellBudget, gates: g ? { title: g.title || "groups", names: (g.groups ?? []).map(x => x.name), n: (g.modes ?? []).map(x => x.groups).join(" or "), spells: pickText(g) } : null };
}
/** Pure: the class's `magic` and `levels` after a click in the Magic part. act: "kind" (value none, both, path), "step" (set, d; set "spells"), "can" or "always" (set, value). */
export function magicClick(sys = {}, { act, set, value, d } = {}) {
  const was = magicOf(sys), plan = was?.plan, lv = copy(sys.levels), S = SETS[set];
  const m = { paths: plan?.pathBudget ?? 0, schools: plan?.schoolBudget ?? 0, pathsFrom: [...(sys.magic?.pathsFrom ?? [])], schoolsFrom: [...(sys.magic?.schoolsFrom ?? [])],
    startPaths: [...(plan?.fixedPaths ?? [])], startSchools: [...(plan?.fixedSchools ?? [])], pathOnly: !!plan?.pathOnly };
  const gates = lv.some(l => (l?.sections ?? []).some(isGroups)), setPick = n => { const s = (padTo(lv, 1).sections).find(x => x.kind === "magic"); if (s) s.pick = n; };
  if (act === "kind") {
    if (value === "none") {
      Object.assign(m, { paths: 0, schools: 0, pathsFrom: [], schoolsFrom: [], startPaths: [], startSchools: [], pathOnly: false });
      if (lv[0]) lv[0].sections = (lv[0].sections ?? []).filter(s => s.kind !== "magic" || (s.items ?? []).length);   // its Spells section goes, unless it holds cards
    } else {
      m.pathOnly = value === "path";
      if (m.pathOnly) Object.assign(m, { schools: 0, startSchools: [] }); else m.schools ||= 1;
      if (!gates) {
        m.paths ||= 1;
        if (!spellsOf({ levels: lv })) padTo(lv, 1).sections.push({ ...newSection("magic"), title: "Spells", pick: m.paths + m.schools });
      }
    }
  } else if (act === "step" && set === "spells") setPick(Math.max(1, Math.min(9, (was?.spells ?? 1) + Number(d))));
  else if (S) {
    const all = Object.keys(S.all()), can = new Set(m[S.from].length ? [...m[S.from], ...m[S.start]] : all), start = new Set(m[S.start]);
    if (act === "step") m[set] += Number(d);
    if (act === "can") { if (!can.has(value)) can.add(value); else if (can.size > 1) { can.delete(value); start.delete(value); } }
    if (act === "always") { if (start.has(value)) start.delete(value); else { start.add(value); can.add(value); } }
    m[S.from] = can.size === all.length ? [] : all.filter(k => can.has(k));   // every one: none named
    m[S.start] = all.filter(k => start.has(k));
    m[set] = Math.min(can.size, Math.max(1, start.size, m[set]));
  }
  return { magic: m, levels: lv };
}
function magicHtml(m) {
  const g = magicOf(m.sys), head = '<h2 class="is-h">Magic</h2>', gates = g?.gates, each = gates && `from its ${gates.title}: ${gates.names.join(", ")}`;
  if (!m.edit) {
    if (!g) return "";
    const tr = (k, a, b, c) => `<tr><th>${k}</th><td><b>${esc(a)}</b></td><td>${esc(b) || "&mdash;"}</td><td class="mg-w">${esc(c) || "&mdash;"}</td></tr>`;
    const row = set => { const S = SETS[set], all = S.all(), n = g.plan[S.n], fixed = g.plan[S.fixed], from = g.plan[S.from], left = n - fixed.length;
      return tr(S.many, `${n} at Affinity 1`, join(fixed.map(k => all[k]), "and"), left > 0 ? `${left}: ${from.length === Object.keys(all).length ? `any ${S.one}` : join(from.filter(k => !fixed.includes(k)).map(k => all[k]), "or")}` : ""); };
    const none = '<tr><th>Schools</th><td colspan="3"><b>none</b>: its spells need only their Path</td></tr>';
    const body = gates ? tr("Paths", `${gates.n} at Affinity 1`, "", each) + (g.plan.pathOnly ? none : "") + tr("Spells", `${gates.spells} known`, "", `from its ${gates.title}`)
      : row("paths") + (g.plan.pathOnly ? none : row("schools")) + tr("Spells", `${g.spells} known`, "", g.plan.pathOnly ? "from its Paths" : "from its Paths and Schools");
    return `${head}<table class="is-st"><thead><tr><th></th><th>Starts with</th><th>Always</th><th>Chooses</th></tr></thead><tbody>${body}</tbody></table>`;
  }
  const hasGates = (m.sys.levels ?? []).some(l => (l?.sections ?? []).some(isGroups)), kind = !g ? "none" : g.plan.pathOnly ? "path" : "both";
  const kinds = seg([["none", "None"], ...(hasGates ? [] : [["both", "Paths and Schools"]]), ["path", "Paths only"]].map(([k, l]) => ({ k, l, on: k === kind })), "magicClick", 'data-act="kind"');
  const step = (set, n, w) => `<span class="is-step">${[[-1, "&minus;", "Fewer"], [1, "+", "More"]].map(([d, sym, t], i) => `${i ? `<span class="n">${n}</span>` : ""}<button type="button" class="is-sb" data-action="magicClick" data-act="step" data-set="${set}" data-d="${d}" aria-label="${t} ${w}">${sym}</button>`).join("")}</span>`;
  const col = set => { const S = SETS[set], all = S.all(), can = g.plan[S.from], always = g.plan[S.fixed];
    const tick = (act, k, on, w) => `<label class="is-chk"><input type="checkbox" data-action="magicClick" data-act="${act}" data-set="${set}" data-value="${k}"${on ? " checked" : ""} aria-label="${esc(all[k])}: ${w}"><i aria-hidden="true"></i></label>`;
    return `<div class="mg-col"><div class="mg-hd"><b>${S.many}</b>${step(set, g.plan[S.n], S.many)}<span class="is-mu">at Affinity 1</span></div><table class="is-st"><thead><tr><th></th><th>Can choose</th><th>Always has</th></tr></thead><tbody>${
      Object.entries(all).map(([k, l]) => `<tr class="${can.includes(k) ? "" : "mg-no"}"><th>${esc(l)}</th><td>${tick("can", k, can.includes(k), "can choose")}</td><td>${tick("always", k, always.includes(k), "always has")}</td></tr>`).join("")}</tbody></table></div>`; };
  const body = !g ? "" : gates ? ruledHtml([{ k: "Paths", html: esc(`${gates.n} at Affinity 1, ${each}`) }, { k: "Spells", html: esc(`${gates.spells} known, from its ${gates.title}`) }], { wide: true })
    : `<div class="mg-cols">${col("paths")}${g.plan.pathOnly ? "" : col("schools")}</div><div class="mg-hd"><b>Spells</b>${step("spells", g.spells, "spells")}<span class="is-mu">known at level 1</span></div>`;
  return `${head}<div class="mg-kind">${kinds}</div>${body}`;
}

/**
 * Pure: the sheet's model. opts: { name, edit, canEdit, level, open (the uuid of the open card), infos ({ uuid: info }), card (the open card's HTML),
 * hookCards ([{ rules }]) }.
 */
export function classModel(sys = {}, { name = "", edit = false, canEdit = false, level = 1, open = "", infos = {}, card = "", hookCards = [], desc = "", code = null } = {}) {
  edit = !!(edit && canEdit);
  level = Math.min(LEVELS, Math.max(1, Math.trunc(Number(level) || 1)));
  return { sys, name, edit, canEdit, code, level, open, infos, card, desc: String(desc ?? "").trim(), hook: hookLine(hookCards), flavor: String(sys.flavor ?? ""), rail: railRows(sys) };
}

const seg = (opts, act, extra = "") => `<span class="is-seg">${opts.map(o => `<button type="button" class="${o.on ? "on" : ""}" data-action="${act}" ${extra} data-value="${esc(o.k)}" aria-pressed="${!!o.on}">${esc(o.l)}</button>`).join("")}</span>`;

function glanceHtml(m) {
  const s = m.sys, cls = m.name || "class";
  if (!m.edit) return `<h2 class="is-h">The ${esc(cls)} at a glance</h2>` + ruledHtml([
    { k: "Attributes", html: esc(attrText(s)) },
    { k: "Health", html: `high ${Number(s.healthHigh) || 0}, low ${Number(s.healthLow) || 0}` },
    { k: "Rally", html: String(Number(s.rallyMod) || 0) },
    { k: "Speed Modifier", html: signed(s.speedMod) },
    { k: "Modifiers", html: esc(modText(s)) },
    ...(m.hook ? [{ k: "Escalation hook", html: esc(m.hook) }] : [])
  ], { wide: true });
  const pairs = attrPairs(s), pairSeg = i => seg(ATTRS.map(k => ({ k, l: A(k), on: [pairs[i]?.a, pairs[i]?.b].includes(k) })), "setPair", `data-pair="${i}"`);
  const order = [{ k: "either", l: "the player's choice" }, { k: "weapon", l: "Arms" }, { k: "power", l: "Power" }].map(o => ({ ...o, on: (s.modOrder || "either") === o.k }));
  return `<h2 class="is-h">The ${esc(cls)} at a glance</h2>` + ruledHtml([
    { k: "Attributes", html: `<span class="is-e">${pairs.map((p, i) => `<span class="is-fld">${i ? "second" : "first"} ${pairSeg(i)}</span>`).join("")}</span>` },
    { k: "Health", html: `<span class="is-e"><label class="is-fld">high ${numHtml("system.healthHigh", s.healthHigh, "High")}</label><label class="is-fld">low ${numHtml("system.healthLow", s.healthLow, "Low")}</label></span>` },
    { k: "Rally", html: stepHtml("system.rallyMod", s.rallyMod, { min: -5, max: 20, label: "Rally" }) },
    { k: "Speed Modifier", html: stepHtml("system.speedMod", s.speedMod, { min: -5, max: 5, label: "Speed Modifier" }) },
    { k: "Modifiers", html: `<span class="is-e">${stepHtml("system.modHigh", s.modHigh, { min: 0, max: 4, label: "the high Modifier" })}${stepHtml("system.modLow", s.modLow, { min: 0, max: 4, label: "the low Modifier" })}<span class="is-fld">the high one is ${seg(order, "setField", `data-field="system.modOrder"`)}</span></span>` },
    ...(m.hook ? [{ k: "Escalation hook", html: esc(m.hook) }] : [])
  ], { wide: true });
}

function stageHtml(m) {
  const s = m.sys, rows = stageRows(s);
  const head = `<tr><th></th>${STAGES.map(st => `<th>Stage ${st.n}<small>levels ${st.from} to ${st.to}</small></th>`).join("")}</tr>`;
  const body = rows.map(r => {
    if (m.edit && r.field) {
      const k = r.field === "High" ? "High" : "Low", base = r.field === "High" ? "healthHigh" : "healthLow";
      return `<tr><th>${esc(r.k)}</th><td><b>${Number(s[base]) || 0}</b></td>${[1, 2, 3].map(n => `<td><span class="is-mu">+</span> <input class="is-in" type="number" step="1" min="0" name="system.step${k}${n}" value="${Number(s[`step${k}${n}`]) || ""}" placeholder="?" aria-label="Health, ${k.toLowerCase()}, Stage ${n} step"></td>`).join("")}</tr>`;
    }
    return `<tr><th>${esc(r.k)}</th>${r.cells.map((c, i) => `<td class="${c === "not written" ? "nw" : ""}">${i === 0 && r.k !== "Stage increases" ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join("")}</tr>`;
  }).join("");
  return `<h2 class="is-h">By Stage</h2><table class="is-st"><thead>${head}</thead><tbody>${body}</tbody></table>`;
}

function railHtml(m) {
  return `<nav class="is-rail" aria-label="Levels">${m.rail.map(st => `<div class="is-stg"><b>Stage ${st.n}</b><span>${st.written ? "written" : "not written"}</span></div>`
    + st.levels.map(l => `<a class="is-lv${l.written ? "" : " nw"}${l.n === m.level ? " sel" : ""}" role="button" tabindex="0" aria-pressed="${l.n === m.level}" data-action="pickLevel" data-level="${l.n}"><b>${l.n}</b><span>${esc(l.line)}</span></a>`).join("")).join("")}</nav>`;
}

function groupEditHtml(m, g) {
  const n = m.level, choose = g.mode !== "granted";
  const mode = g.kind === "items" ? `<span class="is-seg">${[["granted", "every one"], ["choice", "choose"]].map(([k, l]) => `<button type="button" class="${(k === "choice") === choose ? "on" : ""}" data-action="setGroupMode" data-grp="${esc(g.id)}" data-value="${k}" aria-pressed="${(k === "choice") === choose}">${l}</button>`).join("")}</span>` : `<span class="is-mu">choose</span>`;
  const pick = choose ? `<span class="is-step">${[[-1, "&minus;", "Fewer"], [1, "+", "More"]].map(([d, sym, w], i) => `${i ? `<span class="n">${Math.max(1, Number(g.pick) || 1)}</span>` : ""}<button type="button" class="is-sb" data-action="stepGroupPick" data-grp="${esc(g.id)}" data-d="${d}" aria-label="${w} picks in ${esc(g.title)}">${sym}</button>`).join("")}</span>` : "";
  const rows = (g.items ?? []).map((u, i) => {
    const info = m.infos[u] ?? { uuid: u, name: "(missing item)", missing: true }, open = u === m.open;
    return rowHtml(info, { index: i, sel: open, edit: true, list: "lv" }).replace('data-action="pickRow"', `data-action="openCard" data-uuid="${esc(u)}"`).replace('data-action="removeLink"', `data-action="removeFromGroup" data-grp="${esc(g.id)}"`)
      .replace('<li class="is-row edit"', `<li class="is-row edit" data-lv="${n}" data-grp="${esc(g.id)}"`) + (open ? `<li class="is-open">${m.card}</li>` : "");
  }).join("");
  return `<div class="is-egrp" data-lv="${n}" data-grp="${esc(g.id)}"><div class="is-egh"><span class="is-grip" draggable="true" data-grpgrip="${esc(g.id)}" role="img" aria-label="Drag to reorder the group"></span>`
    + `<input class="is-in is-txt is-gname" type="text" value="${esc(g.title)}" data-grp-title="${esc(g.id)}" aria-label="The group's name">${mode}${pick}`
    + `<button type="button" class="is-x" data-action="removeGroup" data-grp="${esc(g.id)}" aria-label="Remove the group ${esc(g.title)}">&times;</button></div>`
    + `<ul class="is-list">${rows}</ul><div class="drop-zone is-drop" data-lv="${n}" data-grp="${esc(g.id)}">Drop an Action or a Feature here</div></div>`;
}

function levelHtml(m) {
  const n = m.level, gs = groupsAt(m.sys, n).filter(g => (g.items ?? []).length || g.kind === "magic" || m.edit);
  // a section of groups to open: its modes, then each group with what it gives and what it offers (read-only, in Edit too)
  const cardRow = (u, i, list) => { const info = m.infos[u] ?? { uuid: u, name: "(missing item)", missing: true }, open = u === m.open;
    return rowHtml(info, { index: i, sel: open, list }).replace('data-action="pickRow"', `data-action="openCard" data-uuid="${esc(u)}"`) + (open ? `<li class="is-open">${m.card}</li>` : ""); };
  const opens = openGroupsAt(m.sys, n).map(s => `<p class="is-grp"><b>${esc(s.title)}</b> <span class="is-mu">${esc((s.modes ?? []).map(x => `${x.name} opens ${x.groups}`).join(", "))}${s.pick ? ` &middot; choose ${pickText(s)} ${esc((s.pickTitle || "cards").toLowerCase())}` : ""}</span></p>`
    + (s.groups ?? []).map(g => `<p class="is-grp sub"><b>${esc(g.name)}</b></p><ul class="is-list">${[...(g.grants ?? []), ...(g.items ?? [])].map((u, i) => cardRow(u, i, `level:${n}:${s.id}:${g.id}`)).join("")}</ul>`).join("")
    + (m.edit ? '<p class="is-mu">Groups are edited in { }.</p>' : "")).join("");
  if (m.edit) {
    return `<div class="is-lvpane"><div class="is-dh"><h3>Level ${n}</h3><span class="is-mu">Stage ${stageOf(n)}</span></div>`
      + (gs.length ? gs.map(g => groupEditHtml(m, g)).join("") : `<p class="is-none">The ${esc(m.name || "class")} gives no card at this level.</p><div class="drop-zone is-drop" data-lv="${n}" data-grp="">Drop an Action or a Feature here to start a group</div>`)
      + opens + `<p class="is-addline"><button type="button" class="is-btn quiet" data-action="addGroup">Add a group</button></p>` + "</div>";
  }
  const groups = gs.map(g => `<p class="is-grp"><b>${esc(g.title)}</b> <span class="is-mu">${esc(modeWords(g))}</span></p><ul class="is-list">${(g.items ?? []).map((u, i) => {
    const info = m.infos[u] ?? { uuid: u, name: "(missing item)", missing: true }, open = u === m.open;
    return rowHtml(info, { index: i, sel: open, list: `level:${n}:${g.id}` }).replace('data-action="pickRow"', `data-action="openCard" data-uuid="${esc(u)}"`) + (open ? `<li class="is-open">${m.card}</li>` : "");
  }).join("")}</ul>`).join("");
  const empty = gs.length || opens ? "" : tbdHtml("Not written yet.", `The ${m.name || "class"}'s own entry for level ${n} isn't written.`);
  return `<div class="is-lvpane"><div class="is-dh"><h3>Level ${n}</h3><span class="is-mu">Stage ${stageOf(n)}</span></div>${empty}${groups}${opens}` + "</div>";
}

/** Pure (v0.0.946, Lucas: "complexity should have golden stars"): a run of stars drawn in the sheet's gold, the empty ones faint. */
export const starsHtml = html => String(html ?? "").replace(/[\u2605\u2606]+/g, run => { const n = (run.match(/\u2605/g) ?? []).length, of = run.length;
  return `<span class="is-stars" role="img" aria-label="${n} of ${of}">${"\u2605".repeat(n)}${of > n ? `<i>${"\u2605".repeat(of - n)}</i>` : ""}</span>`; });
/** Pure: the sheet's HTML (in Edit mode the template adds the Description's editor under it). */
export function classHtml(m) {
  const rules = !m.edit && m.desc ? `<h2 class="is-h">Class rules</h2><div class="is-prose wide">${starsHtml(m.desc)}</div>` : "";
  return `${plateHtml({ name: m.name, kind: "Class", lead: m.flavor, edit: m.edit && !m.code, canEdit: m.canEdit, code: m.code })}${m.code ? CODE_PANE : `<div class="is-pg">${glanceHtml(m)}${magicHtml(m)}${stageHtml(m)}${rules}`
    + `<h2 class="is-h">By level</h2><div class="is-cols lv">${railHtml(m)}${levelHtml(m)}</div></div>`}`;
}
