// v0.0.664 (the sheets pass, item 4; the mockup foundry/mockups/creation-window/create-A.html, variation A, Lucas's answers in its brief.md;
// book, Chapter 5 "Making a Character", Chapter 4 (Health), Chapter 11 (Folk, Skills)): the character creation window. Five steps on a step line
// (Folk, Class, Level 1, Skills, Summary), each clickable and showing what was chosen in it; a line of the numbers so far under it; Back / Next,
// Create on the Summary; a Quick build button that makes the chapter's suggested picks. No "final" / "Rest" markers (answer 2). The Health side is
// chosen here and never again (answer 3); the main hand here (answer 5). Level-ups stay in the class window (answer 7). Nothing is applied before
// Create: then the actor is made, the folk (its two Attributes, its Health side, its feature) and the class (applyLevel: the Attribute choices,
// the Modifiers' order, the Health side, the Features, the Hallmarks, the Skill Talent) are given as the Folk and class windows give them.
// The model and the HTML are pure (the tests load them); the window (CreateWindow) gathers the compendium's folks, classes and Skill Talents.
import { gritSplit } from "./healthboxes.mjs";
import { TWOD12, SIZE_NAMES, effectiveFrequency, costsR } from "./config.mjs";
import { esc } from "./util.mjs";
import { healthLine, defensePointsOf } from "./data.mjs";
import { classTrack } from "./modifiers.mjs";
import { levelModel, setAttr, attrList, levelPlan, sectionsAt, pairOpts, isGroups, groupState, groupPick, groupQuick, sectionUuids } from "./classlevels.mjs";
import { olHead, olGroup, olStats, olRow, olMark, olSlot, olGroupsHtml, olPicGuard } from "./outline.mjs";
import { slotLabel } from "./sheetmodel.mjs";
import { skillCap, skillPoints, pointsSpent, stepSkill, KNOWLEDGE_START } from "./skillstab.mjs";
import { costWords } from "./cardmodel.mjs";
import { magicStepPlan, initMagicState, magicBudget, stepMagicRank, toggleMagicSpell, quickMagicState, magicSummaryText, magicPaneHtml, isLearnable, parseSpellRanksFull, formatSpellRanks } from "./magic.mjs";
const { ApplicationV2 } = foundry.applications?.api ?? {};

export const STEPS = ["Folk", "Class", "Level 1", "Skills", "Summary"];
// v0.0.905: a caster has a Magic step after Level 1 (Paths, Schools, then their spells); the Kineticist's Paths are its Gates, in Level 1 (magic.mjs magicStepPlan)
const planOf = c => (c ? magicStepPlan(c.sys) : null);
export const stepsFor = cls => (planOf(cls) ? ["Folk", "Class", "Level 1", "Magic", "Skills", "Summary"] : STEPS);
/** The window's steps: the creation window's follow the class; the Choices window's are its view's. */
const stepsOf = (c, v) => (v?.kind === "choices" ? v.steps : stepsFor(c));
const stepIdx = (cls, v) => { const s = stepsOf(cls, v); return { magic: s.indexOf("Magic"), skills: s.indexOf("Skills"), summary: s.indexOf("Summary"), last: s.length - 1 }; };
const AK = ["body", "mind", "appeal", "instinct"], AN = TWOD12.attributes;
const sg = n => { const v = Math.trunc(Number(n) || 0); return v < 0 ? `−${-v}` : `+${v}`; };
const pr = (k, v) => `<span class="pr">${esc(k)} <b>${esc(v)}</b></span>`;

/** Pure: a list row's data from a document: its picture, its name, its Frequency (a Skill Talent: its Skill). cost is kept for the Summary's line; a row shows none. */
export function rowOf(doc) {
  if (!doc) return null;
  const s = doc.system ?? {};
  if (doc.type === "action") {
    const aps = [...new Set((s.versions ?? []).map(v => v.ap))].sort((a, b) => a - b), fq = effectiveFrequency(s);
    return { uuid: doc.uuid, name: doc.name, type: doc.type, img: doc.img ?? "", cost: aps.length ? costWords(aps.map(a => `${a}${costsR(s) ? "R" : " AP"}`)) : "", fqKey: fq, fq: fq && fq !== "none" ? (TWOD12.frequencies[fq] ?? "") : "" };
  }
  return { uuid: doc.uuid, name: doc.name, type: doc.type, img: doc.img ?? "", cost: "Passive", fqKey: "passive", fq: "", theme: s.theme ?? "", sub: doc.type === "talent" ? (s.theme ?? "") : "" };
}

/** Pure: the state a new window opens with (nothing chosen: the first folk and class shown, a Dwarf and a Paladin when there). */
export function crState(src) {
  return { step: 0, folk: "", hPicks: [], hSide: "", feat: "", cls: "", attrs: {}, healthHigh: "", dp: [], lead: "", hand: "right", picks: {}, magic: null, skills: {}, subjects: ["", ""], talent: "", name: "", open: {}, fold: {} };
}

const folkOf = (src, st) => src.folks.find(f => f.uuid === st.folk) ?? null;
const clsOf = (src, st) => src.classes.find(c => c.uuid === st.cls) ?? null;
const talSec = c => sectionsAt(c?.sys, 1).find(s => s.kind === "talent") ?? null;
const lvModel = (src, st, c, level = 1) => levelModel(c.sys, level, { picks: st.picks, attrs: st.attrs, info: u => src.rows[u] ?? null, owned: src.owned ?? [] });

/** Pure: the character's numbers so far (Chapter 5: the folk's and the class's; Chapter 4: the Health line with its floor of a third, PCs only). */
export function crNumbers(src, st) {
  const f = folkOf(src, st), c = clsOf(src, st), a = { body: 0, mind: 0, appeal: 0, instinct: 0 };
  if (f) { for (const k of AK) a[k] += Number(f.sys.attributes?.[k]) || 0; if (f.sys.pickTwo) for (const k of st.hPicks) if (k in a) a[k] += 1; }
  if (c) for (const k of st.attrList ?? attrList(c.sys, 1, st.attrs)) if (k in a) a[k] += 1;   // attrList: a built character's, as its class copy keeps them
  // v0.0.800 (book, Chapter 5, Defense Points): the class's points, each in Armor Defense (unless placed), Ward Defense, Vigor or Resolve
  const dp = defensePointsOf({ classPoints: c?.sys.defensePoints ?? 0, level: 1, places: { 1: st.dp ?? [] } }), per = TWOD12.healthPerDefensePoint?.[0] ?? 4;
  const hl = healthLine({ high: c?.sys.healthHigh ?? 0, low: c?.sys.healthLow ?? 0, stage: 0, highSide: st.healthHigh || "vigor", bonus: { v: f?.sys.vigor ?? 0, r: f?.sys.resolve ?? 0, pick: !!f?.sys.pickHealth, side: st.hSide }, extra: { v: dp.vigor * per, r: dp.resolve * per } });
  const t = classTrack({ high: c?.sys.modHigh ?? 2, low: c?.sys.modLow ?? 1, order: c?.sys.modOrder ?? "either", lead: st.lead || "weapon", stage: 0 });
  const speed = (Number(f?.sys.speed) || 0) + (Number(c?.sys.speedMod) || 0);
  return { a, dc: Object.fromEntries(AK.map(k => [k, 11 + a[k]])), ...(c ? gritSplit(hl.vigor, hl.resolve) : { vigor: f?.sys.vigor ?? 0, resolve: f?.sys.resolve ?? 0, grit: 0 }), pool: hl.pool, speed,
    reach: Number(f?.sys.reach) || 1, steadiness: Number(f?.sys.steadiness) || 0, size: `${SIZE_NAMES[3]} (3)`, arms: t.weapon, power: t.power, signature: t.signature,
    rally: c ? (Number(c.sys.rallyMod) || 0) + (TWOD12.rallyByStage?.[0] ?? 1) : 0, ward: (TWOD12.wardBase ?? 12) + dp.wd, armor: TWOD12.defenseBase + dp.ad, dp, hasClass: !!c, hasFolk: !!f };
}

/** Pure (v0.0.951): does the player choose which Modifier is the high one? Not in a class that fixes it (Weaponmaster, Sorcerer, Witch). */
const picksLead = sys => (sys?.modOrder || "either") === "either";

/** Pure: what still blocks Create (or the Choices window's Save choices), step by step ([[step, reason]]); empty: complete. */
export function crMissing(src, st, v = CREATE_VIEW) {
  const out = [], f = folkOf(src, st), c = clsOf(src, st), choices = v.kind === "choices", idx = stepIdx(c, v), plan = planOf(c);
  if (!f) { if (!choices) out.push([0, "Choose a folk"]); }
  else {
    if (f.sys.pickTwo && st.hPicks.length < 2) out.push([0, `${f.name}: two Attributes`]);
    if (f.feats.length && !st.feat) out.push([0, "Folk feature"]);
  }
  if (!c) { if (!choices) out.push([1, "Choose a class"]); }
  else {
    const m = lvModel(src, st, c);
    for (const x of m.sections.filter(x => x.kind === "attr" && !x.done)) out.push([1, `${c.name}: ${x.s.title}`]);
    if (!st.healthHigh) out.push([1, "Health: which side is high"]);
    if (!st.lead && picksLead(c.sys)) out.push([1, "Modifiers: which is Arms"]);
    for (const x of m.sections.filter(x => x.kind === "choice" && x.s.kind === "items" && !x.done)) out.push([2, `${x.s.title}: ${x.made} / ${x.need}`]);
    for (const x of m.sections.filter(x => x.kind === "groups")) for (const t of x.missing) out.push([2, t]);
    if (choices && talSec(c) && src.talents.length && !st.talent) out.push([2, "Skill Talent"]);
    if (plan && idx.magic >= 0) {
      const b = magicBudget(plan, initMagicState(plan, st.magic), src.spells ?? []);
      if (b.pathSpent < b.pathMax) out.push([idx.magic, `Paths ${b.pathSpent} / ${b.pathMax}`]);
      if (!plan.pathOnly && b.schoolSpent < b.schoolMax) out.push([idx.magic, `Schools ${b.schoolSpent} / ${b.schoolMax}`]);
      if (b.spellMax > 0 && (src.spells?.length ?? 0) > 0 && b.spellSpent < b.spellMax) out.push([idx.magic, `Spells ${b.spellSpent} / ${b.spellMax}`]);
    }
    if (!choices && talSec(c) && src.talents.length && !st.talent) out.push([idx.skills, "Skill Talent"]);
  }
  if (choices) return out;
  const spent = pointsSpent({ skills: st.skills, knowledge: { value: KNOWLEDGE_START } }), have = skillPoints(1);
  if (spent < have) out.push([idx.skills, `Skill points ${spent} / ${have}`]);
  if (st.subjects.filter(x => String(x).trim()).length < 2) out.push([idx.skills, "Knowledge: two subjects"]);
  if (!String(st.name).trim()) out.push([idx.summary, "Name"]);
  return out;
}

/** Pure: the chapter's Quick build (Chapter 5 and each class's "Quick build"): the choices still open are made, the ones made stay. */
export function crQuick(src, st) {
  const n = JSON.parse(JSON.stringify(st));
  if (!n.folk) n.folk = (src.folks.find(f => f.name === "Human") ?? src.folks[0])?.uuid ?? "";
  const f = folkOf(src, n);
  if (f?.sys.pickTwo && n.hPicks.length < 2) n.hPicks = [...new Set([...n.hPicks, ...AK])].slice(0, 2);
  if (f && !n.feat) n.feat = f.feats[0]?.uuid ?? "";
  if (!n.cls) n.cls = src.classes[0]?.uuid ?? "";
  const c = clsOf(src, n);
  if (c) {
    for (const s of sectionsAt(c.sys, 1).filter(s => s.kind === "attr")) (s.pairs ?? []).forEach((p, i) => { if (!n.attrs[s.id]?.[i]) n.attrs = setAttr(n.attrs, sectionsAt(c.sys, 1), s.id, i, p.a); });
    if (!n.healthHigh) n.healthHigh = "vigor";
    if (!n.lead) n.lead = "weapon";
    for (const s of sectionsAt(c.sys, 1).filter(isGroups)) n.picks = groupQuick(n.picks, s);
    for (const s of sectionsAt(c.sys, 1).filter(s => s.kind === "items" && s.mode === "choice")) if (!(n.picks[s.id] ?? []).length) n.picks[s.id] = [...(s.quick?.length ? s.quick : s.items)].slice(0, Math.max(1, s.pick ?? 1));
    const plan = planOf(c);
    if (plan) n.magic = quickMagicState(plan, n.magic, src.spells ?? []);
    if (talSec(c) && !n.talent) n.talent = src.talents[0]?.uuid ?? "";
  }
  // skill points: 1 each in the skills with the best totals (the Attributes chosen so far), until the points are spent
  const a = crNumbers(src, n).a, best = Object.entries(TWOD12.skills).map(([k, s]) => [k, Math.max(...s.attrs.map(x => a[x] ?? 0))]).sort((x, y) => y[1] - x[1]).map(x => x[0]);
  for (const k of best) { if (pointsSpent({ skills: n.skills }) >= skillPoints(1)) break; if (!n.skills[k]) { const v = stepSkill({ skills: n.skills }, k, 1, 1); if (v != null) n.skills[k] = v; } }
  return n;
}

/** Pure: a click's new state (the window's actions). */
export function crAct(src, st, act, v = "", w = "", x = "") {
  const n = JSON.parse(JSON.stringify(st)), c = clsOf(src, n), last = n.kind === "choices" ? n.last ?? 2 : stepIdx(c).last;
  switch (act) {
    case "step": n.step = Math.max(0, Math.min(last, Number(v) || 0)); break;
    case "fold": n.fold = { ...(n.fold ?? {}), [v]: !n.fold?.[v] }; break;
    case "fopen": n.open.folk = v; break;
    case "back": n.step = Math.max(0, n.step - 1); break;
    case "next": n.step = Math.min(last, n.step + 1); break;
    case "folk": if (n.folk !== v) { n.folk = v; n.hPicks = []; n.hSide = ""; n.feat = ""; } break;
    case "hpick": { const at = n.hPicks.indexOf(v); if (at >= 0) n.hPicks.splice(at, 1); else { n.hPicks.push(v); while (n.hPicks.length > 2) n.hPicks.shift(); } break; }
    case "hside": n.hSide = v; break;
    case "feat": n.feat = v; n.open.folk = v; break;
    case "cls": if (n.cls !== v) { n.cls = v; n.attrs = {}; n.picks = {}; n.dp = []; n.open.l1 = ""; n.open.magic = ""; const nc = src.classes.find(y => y.uuid === v); const plan = planOf(nc); n.magic = plan ? initMagicState(plan) : null; n.step = Math.min(n.step, stepIdx(nc).last); } break;
    case "dp": { const i = Math.trunc(Number(v)) || 0, cnt = Math.max(0, Math.trunc(Number(c?.sys.defensePoints)) || 0); if (i < cnt && ["ad", "wd", "vigor", "resolve"].includes(w)) { n.dp = Array.from({ length: cnt }, (_, j) => n.dp?.[j] || "ad"); n.dp[i] = w; } break; }
    case "attr": if (c) n.attrs = setAttr(n.attrs, sectionsAt(c.sys, 1), v, Number(w) || 0, x); break;
    case "hh": n.healthHigh = v; break;
    case "lead": n.lead = v; break;
    case "hand": n.hand = v; break;
    case "open": n.open.l1 = v; break;
    // a list where one is chosen: the row chooses it (another replaces it) and opens its card; where several are: the mark chooses or drops
    // (past the count the oldest goes), and the row ("rowpick") opens the card and chooses it while there is room
    case "pick": case "rowpick": if (c) {
      const s = sectionsAt(c.sys, 1).find(y => y.id === v), only = act === "rowpick";
      if (s && isGroups(s)) n.picks = groupPick(n.picks, s, "item", w, { only });
      else if (s) {
        const cur = [...(n.picks[s.id] ?? [])], at = cur.indexOf(w), max = Math.max(1, s.pick ?? 1);
        if (only) { if (at < 0 && cur.length < max) cur.push(w); }
        else if (at >= 0 && max > 1) cur.splice(at, 1); else if (at < 0) { if (max <= 1) cur.length = 0; cur.push(w); while (cur.length > max) cur.shift(); }
        n.picks[s.id] = cur;
      }
      n.open.l1 = w; break;
    }
    case "gmode": case "ggroup": if (c) { const s = sectionsAt(c.sys, 1).find(y => y.id === v); if (s && isGroups(s)) n.picks = groupPick(n.picks, s, act === "gmode" ? "mode" : "group", w); if (!cardShown(src, n, c)) n.open.l1 = ""; } break;
    case "mrank": { const plan = planOf(c); if (plan) n.magic = stepMagicRank(plan, n.magic, v, w, Number(x) || 0, src.spells ?? []); break; }
    case "mspell": { const plan = planOf(c); if (plan) { n.magic = toggleMagicSpell(plan, n.magic, v, src.spells ?? []); n.open.magic = v; } break; }
    case "skill": { const nv = stepSkill({ level: 1, skills: n.skills }, v, Number(w) || 0, 1); if (nv != null) n.skills[v] = nv; break; }
    case "tal": n.talent = v; if (n.kind === "choices") n.open.l1 = v; break;
    case "quick": return crQuick(src, n);
  }
  return n;
}

/** Pure: is the card opened in the Level step still in its lists (a group closed takes its cards away)? */
function cardShown(src, st, c) {
  const u = st.open.l1;
  if (!u) return true;
  return lvModel(src, st, c).sections.some(x => (x.kind === "groups" ? x.open.some(g => [...(g.grants ?? []), ...(g.items ?? [])].includes(u)) : (x.list ?? []).includes(u))) || src.talents.some(t => t.uuid === u);
}

/* ------------------------------------------------------------------ the HTML (the mockups' markup: creation-window, then build-choices) */
/**
 * What a window shows of the steps (the creation window, and choiceswin.mjs's Choices window, which is this window with three steps and one folk
 * and class): steps: the step line's labels; level: the level of the "Level N" step; rail: the list of folks and classes at the left; talent:
 * the Skill Talent in the Level step (creation has it in Skills); see: the class's and the level's choices are text and see-only rows; folkSee /
 * featSee: the same for the folk's choices and its feature.
 */
export const CREATE_VIEW = { kind: "create", level: 1, steps: STEPS, rail: true, talent: false, see: false, folkSee: false, featSee: false };
const btn = (act, v, on, inner, extra = "") => `<button type="button" data-cr="${act}" data-v="${esc(v)}"${extra} aria-pressed="${!!on}">${inner}</button>`;
const seg = opts => `<span class="seg">${opts.map(o => btn(o.act, o.v, o.on, o.html ?? esc(o.l), o.extra ?? "")).join("")}</span>`;
const rl = (rows, cls = "") => `<dl class="rl${cls ? ` ${cls}` : ""}">${rows.filter(Boolean).map(([k, v, wide]) => `<div${wide ? ' class="wide"' : ""}><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const mark = '<i class="mark" aria-hidden="true"></i>';
const vr = (v, r, g = 0) => `<span><span class="vig">Vigor ${v}</span>, <span class="res">Resolve ${r}</span>${g ? `, Grit ${g}` : ""}</span>`;
const cr = (act, v = "", w = "") => `data-cr="${act}" data-v="${esc(v)}"${w !== "" ? ` data-w="${esc(w)}"` : ""}`;
// a list's rows (outline.mjs): one that only opens its card; one of a choose-one list (the row chooses and opens; its diamond before the picture);
// one of a choose-several list (the mark chooses or drops; the row opens and chooses while there is room)
const seeRow = (r, act, v, sel, mk = "") => olRow(r, { attrs: `${cr(act, v)} aria-current="${!!sel}"`, sel, mark: mk });
const oneRow = (r, act, v, w, on, sel) => olRow(r, { attrs: `${cr(act, v, w)} aria-pressed="${!!on}"`, sel, mark: on ? "on" : "off" });
const manyRow = (r, v, w, on, sel) => olRow(r, { attrs: `${cr("rowpick", v, w)} aria-current="${!!sel}"`, sel, lead: olMark(on, r.name, cr("pick", v, w)) });
const foldHead = (st, key, o) => olHead({ ...o, open: !st.fold?.[key], attrs: cr("fold", key) });
const card = html => `<div class="ol-card">${html ?? ""}</div>`;

function stepsHtml(src, st, miss, v) {
  const f = folkOf(src, st), c = clsOf(src, st), names = u => src.rows[u]?.name ?? "";
  // the Level step says what was chosen in it: an open group's name (Earth, Fire), a chosen card's
  const l1 = c ? sectionsAt(c.sys, v.level).flatMap(s => (isGroups(s) ? groupState(s, st.picks).open.map(g => g.name) : s.kind === "items" && s.mode === "choice" ? (st.picks[s.id] ?? []).map(names) : [])).filter(Boolean).join(", ") : "";
  const spent = pointsSpent({ skills: st.skills, knowledge: { value: KNOWLEDGE_START } });
  const plan = planOf(c), steps = stepsOf(c, v);
  const sub = { Folk: f?.name ?? "", Class: c?.name ?? "", Magic: plan ? magicSummaryText(initMagicState(plan, st.magic), plan) : "", Skills: `${spent} / ${skillPoints(1)}${st.talent ? ` · ${names(st.talent)}` : ""}`, Summary: st.name };
  return `<nav class="steps" style="--n:${steps.length}" aria-label="Steps">${steps.map((l, i) => `<button type="button" data-cr="step" data-v="${i}"${i === st.step ? ' aria-current="step"' : ""} class="${miss.some(m => m[0] === i) ? "" : "done"}"><b>${i + 1}</b><span class="sl">${esc(l)}</span><span class="sv">${esc(sub[l] ?? l1)}</span></button>`).join("")}</nav>`;
}

function tallyHtml(n) {
  const at = AK.map(k => `<span>${esc(AN[k])} <b>${sg(n.a[k])}</b></span>`).join("");
  return `<div class="tally">${at}<i></i><span class="vig">Vigor <b>${n.vigor}</b></span><span class="res">Resolve <b>${n.resolve}</b></span>${n.grit ? `<span>Grit <b>${n.grit}</b></span>` : ""}<i></i><span>Speed <b>${n.speed}</b></span><i></i><span>Arms <b>${sg(n.arms)}</b></span><span>Power <b>${sg(n.power)}</b></span></div>`;
}

function folkPane(src, st, n, v) {
  const f = folkOf(src, st) ?? null, two = html => (v.rail ? `<div class="two-c">${rail}${html}</div>` : html);
  const rail = v.rail ? `<div class="rail">${src.folks.map(x => btn("folk", x.uuid, x.uuid === st.folk, `<b>${mark}${esc(x.name)}</b><span>${esc(x.sys.pickTwo ? `+${Math.max(x.sys.vigor, x.sys.resolve)} and +${Math.min(x.sys.vigor, x.sys.resolve)}` : `Vigor +${x.sys.vigor}, Resolve +${x.sys.resolve}`)} · Speed ${esc(x.sys.speed)}</span>`)).join("")}</div>` : "";
  if (!f) return two(`<p class="mu">${v.rail ? "Choose a folk." : "No folk yet: drop one on the sheet."}</p>`);
  const s = f.sys, got = s.pickTwo ? st.hPicks.map(k => `${AN[k]} +1`).join(", ") : AK.filter(k => Number(s.attributes?.[k])).map(k => `${AN[k]} ${sg(s.attributes[k])}`).join(", ");
  const attrs = s.pickTwo ? `${seg(AK.map(k => ({ act: "hpick", v: k, on: st.hPicks.includes(k), l: AN[k] })))}<span class="mu">+1 to two different Attributes</span>` : esc(got || "none");
  const big = Math.max(s.vigor, s.resolve), small = Math.min(s.vigor, s.resolve), side = st.hSide || st.healthHigh || "";
  const health = s.pickHealth ? seg(["vigor", "resolve"].map(k => ({ act: "hside", v: k, on: side === k, html: k === "vigor" ? `<span class="vig">Vigor +${big}</span>, <span class="res">Resolve +${small}</span>` : `<span class="vig">Vigor +${small}</span>, <span class="res">Resolve +${big}</span>` })))
    : `<span><span class="vig">Vigor +${s.vigor}</span>, <span class="res">Resolve +${s.resolve}</span></span>`;
  const hv = s.pickHealth ? (side === "resolve" ? [small, big] : [big, small]) : [s.vigor, s.resolve];
  const fixed = [["Speed", String(s.speed)], ["Reach", String(s.reach)], ["Size", SIZE_NAMES[s.size ?? 3] ?? SIZE_NAMES[3]], ["Steady", String(Number(s.steadiness) || 0)]];
  const open = st.open.folk || st.feat || f.feats[0]?.uuid || "";
  // what is a choice stays a line of buttons and only what is fixed goes in the columns; once it can't change, everything is in the heading and the columns
  const top = v.folkSee ? olStats([["Vigor", `+${hv[0]}`, "v"], ["Resolve", `+${hv[1]}`, "r"], ...fixed]) : `${rl([["Attributes", attrs], ["Health", health]])}${olStats(fixed)}`;
  const feats = f.feats.map(r => (v.featSee ? seeRow(r, "fopen", r.uuid, open === r.uuid, r.uuid === st.feat ? "on" : "pad") : oneRow(r, "feat", r.uuid, "", r.uuid === st.feat, open === r.uuid))).join("");
  return two(`<div><div class="hd"><h2>${esc(f.name)}${v.folkSee && got ? ` <small class="at">${esc(got)}</small>` : ""}</h2>${s.flavor ? `<p class="lead">${esc(s.flavor)}</p>` : ""}</div>${top}
    ${olHead({ n: "Folk feature", as: v.featSee ? "" : "choose one", flat: true })}${f.always?.length ? `<p class="mu">Every ${esc(f.name)} also has ${esc(f.always.map(a => a.name).join(", "))}.</p>` : ""}<div class="cols"><div class="left">${feats || '<p class="mu">No features.</p>'}</div>${card(src.cards[open])}</div></div>`);
}

function classPane(src, st, n, v) {
  const c = clsOf(src, st), two = html => (v.rail ? `<div class="two-c">${rail}${html}</div>` : html);
  const rail = v.rail ? `<div class="rail">${src.classes.map(x => btn("cls", x.uuid, x.uuid === st.cls, `<b>${mark}${esc(x.name)}</b><span>Health ${esc(x.sys.healthHigh)} and ${esc(x.sys.healthLow)}</span>`)).join("")}</div>` : "";
  if (!c) return two(`<p class="mu">${v.rail ? "Choose a class." : "No class yet: drop one on the sheet."}</p>`);
  const s = c.sys, secs = sectionsAt(s, 1).filter(x => x.kind === "attr");
  const per = TWOD12.healthPerDefensePoint?.[0] ?? 4, dpN = Math.max(0, Math.trunc(Number(s.defensePoints)) || 0), DP = { ad: "AD +1", wd: "WD +1", vigor: `Vigor +${per}`, resolve: `Resolve +${per}` };
  const hd = at => `<div class="hd"><h2>${esc(c.name)}${at ? ` <small class="at">${esc(at)}</small>` : ""}</h2>${s.flavor ? `<p class="lead">${esc(s.flavor)}</p>` : ""}</div>`;
  const dps = Array.from({ length: dpN }, (_, i) => st.dp?.[i] || "ad");
  if (v.see) {
    const side = st.healthHigh === "resolve" ? [s.healthLow, s.healthHigh] : [s.healthHigh, s.healthLow];
    return two(`<div>${hd((st.attrList ?? attrList(s, 1, st.attrs)).map(k => `${AN[k] ?? k} +1`).join(", "))}${olStats([["Vigor", String(side[0]), "v"], ["Resolve", String(side[1]), "r"], ["Arms", sg(n.arms)], ["Power", sg(n.power)], ["Rally", String(s.rallyMod ?? 0)]])}
      ${rl([dpN ? ["Defense points", `<span>${esc(dps.map(k => DP[k]).join(", "))}</span><span class="mu">AD ${n.armor}, WD ${n.ward}</span>`] : null, ["Speed Modifier", `${sg(s.speedMod)} <span class="mu">Speed ${n.speed}</span>`], ["Main hand", st.hand === "left" ? "Left" : "Right"]])}</div>`);
  }
  const attrs = secs.flatMap(x => (x.pairs ?? []).map((p, i) => `${seg(pairOpts(p).map((k, _j, o) => ({ act: o.length === 1 ? "" : "attr", v: x.id, on: o.length === 1 || st.attrs[x.id]?.[i] === k, l: AN[k] ?? k, extra: o.length === 1 ? " disabled" : ` data-w="${i}" data-x="${esc(k)}"` })))}<span class="mu">+1</span><span class="gap"></span>`)).join("");
  const f = folkOf(src, st), hv = side => healthLine({ high: s.healthHigh, low: s.healthLow, stage: 0, highSide: side, bonus: { v: f?.sys.vigor ?? 0, r: f?.sys.resolve ?? 0, pick: !!f?.sys.pickHealth, side: st.hSide } });
  const health = `<span class="mu">high ${esc(s.healthHigh)}, low ${esc(s.healthLow)}</span>${seg(["vigor", "resolve"].map(k => { const l = hv(k), h = gritSplit(l.vigor, l.resolve); return { act: "hh", v: k, on: st.healthHigh === k, html: vr(h.vigor, h.resolve, h.grit) }; }))}`;
  // v0.0.800 (book, Chapter 5, Defense Points): one choice a point
  const dpHtml = dps.map((cur, i) => `${seg(Object.entries(DP).map(([k, l]) => ({ act: "dp", v: String(i), on: cur === k, l, extra: ` data-w="${k}"` })))}<span class="gap"></span>`).join("")
    + `<span class="mu">AD ${n.armor}, WD ${n.ward}</span>`;
  const mods = picksLead(s) ? seg(["weapon", "power"].map(k => { const t = classTrack({ high: s.modHigh, low: s.modLow, lead: k }); return { act: "lead", v: k, on: st.lead === k, l: `Arms ${sg(t.weapon)}, Power ${sg(t.power)}` }; })) : esc(`Arms ${sg(n.arms)}, Power ${sg(n.power)}`);
  return two(`<div>${hd("")}${olStats([["Rally", String(s.rallyMod ?? 0)], ["Speed Modifier", sg(s.speedMod)]])}
    ${rl([["Attributes", attrs], ["Health", health], ["Modifiers", mods], dpN ? ["Defense points", dpHtml] : null,
      ["Main hand", seg([["right", "Right"], ["left", "Left"]].map(([k, l]) => ({ act: "hand", v: k, on: st.hand === k, l })))]])}</div>`);
}

function levelPane(src, st, n, v) {
  const c = clsOf(src, st);
  if (!c) return `<p class="mu">${v.rail ? "Choose a class first." : "No class yet: drop one on the sheet."}</p>`;
  const L = v.level, m = lvModel(src, st, c, L), names = us => us.map(u => src.rows[u]?.name ?? "").filter(Boolean).join(" and "), R = u => src.rows[u];
  const feature = x => slotLabel(x.s.title) === "Feature";
  // the card shown: the one opened, else the first chosen, else the first the class gives
  let open = st.open.l1 || "";
  if (!open) open = m.sections.flatMap(x => (x.kind === "choice" || x.kind === "groups" || (x.kind === "magic" && v.see) ? x.chosen : [])).find(R) ?? m.sections.find(x => x.kind === "granted")?.list.find(R) ?? "";
  const see = (u, mk = "") => (R(u) ? seeRow(R(u), "open", u, open === u, mk) : "");
  const sect = (x, as, body) => foldHead(st, x.s.id, { n: slotLabel(x.s.title), as }) + olGroup(body, { indent: true, hidden: !!st.fold?.[x.s.id] });
  const flush = m.sections.filter(x => x.kind === "granted" && feature(x)).flatMap(x => x.list).map(u => see(u)).join("");
  const parts = m.sections.filter(x => x.kind !== "attr" && !(x.kind === "granted" && feature(x))).map(x => {
    if (x.kind === "granted") return sect(x, "", x.list.map(u => see(u)).join(""));
    if (x.kind === "magic") return v.see ? sect(x, "", x.chosen.filter(R).map(u => see(u)).join("") || olSlot("Not chosen")) : "";   // chosen in the Magic step
    if (x.kind === "groups") {
      const as = v.see ? esc(x.open.map(g => g.name).join(", ")) : x.full && x.needItems ? `${esc(x.word)} <b>${x.chosen.length} / ${x.needItems}</b>` : "";
      return sect(x, as, olGroupsHtml(x, { see: v.see, seg: (what, opts) => seg(opts.map(o => ({ act: what === "mode" ? "gmode" : "ggroup", v: x.s.id, on: o.on, l: o.l, extra: ` data-w="${esc(o.v)}"` }))),
        grant: u => see(u, v.see ? "" : "pad"), item: (u, on) => (!R(u) ? "" : v.see ? see(u) : manyRow(R(u), x.s.id, u, on, open === u)),
        head: (key, name, hue) => foldHead(st, key, { n: name, hue }), folded: key => !!st.fold?.[key] }));
    }
    if (x.s.kind === "talent") {
      // the Skill Talent of level 1 is chosen here in the Choices window (creation has it in its Skills step); any other Talent slot is filled on the sheet
      const skill = L === 1 && x.s === talSec(c);
      if (v.kind === "create" && skill) return "";
      if (!v.see && skill && v.talent) return sect(x, "choose one", src.talents.map(r => oneRow(r, "tal", r.uuid, "", r.uuid === st.talent, open === r.uuid)).join(""));
      const got = (skill && st.talent ? [st.talent] : st.picks[x.s.id] ?? []).filter(R);
      return sect(x, "", got.map(u => see(u)).join("") || olSlot("Not chosen"));
    }
    const need = Math.max(1, x.s.pick ?? 1), chosen = (st.picks[x.s.id] ?? []).filter(R), q = names(x.s.quick ?? []);
    if (v.see) return sect(x, "", chosen.map(u => see(u)).join("") || olSlot("Not chosen"));
    const rows = x.list.filter(R).map(u => (need === 1 ? oneRow(R(u), "pick", x.s.id, u, chosen.includes(u), open === u) : manyRow(R(u), x.s.id, u, chosen.includes(u), open === u))).join("");
    return sect(x, need === 1 ? "choose one" : `<b>${x.made} / ${x.need}</b>`, `${q && v.kind === "create" ? `<p class="ol-t">Quick build: ${esc(q)}</p>` : ""}${rows}`);
  }).join("");
  const list = foldHead(st, "cls", { k: "Class", n: c.name }) + olGroup(flush, { hidden: !!st.fold?.cls }) + parts;
  return `<div class="hd"><h2>${esc(c.name)} <small>Level ${L}</small></h2></div><div class="cols lv"><div class="left">${list}</div>${card(src.cards[open])}</div>`;
}

function magicPane(src, st) {
  const c = clsOf(src, st), plan = planOf(c);
  if (!c || !plan) return `<p class="mu">Choose a spellcasting class first.</p>`;
  const mst = initMagicState(plan, st.magic);
  return magicPaneHtml(plan, mst, src.spells ?? [], src.cards ?? {}, { attr: "data-cr", openUuid: st.open?.magic ?? "", className: c.name });
}

function skillsPane(src, st, n) {
  const sys = { level: 1, skills: st.skills, knowledge: { value: KNOWLEDGE_START } }, have = skillPoints(1), spent = pointsSpent(sys), cap = skillCap(1);
  const rows = Object.entries(TWOD12.skills).map(([k, s]) => {
    const p = Math.max(0, Number(st.skills[k]) || 0), up = spent < have && p < cap, down = p > 0;
    const step = `<span class="sk-step"><button type="button" data-cr="skill" data-v="${k}" data-w="-1"${down ? "" : " disabled"} aria-label="1 less in ${esc(s.label)}">&minus;</button><b>${p}</b><button type="button" data-cr="skill" data-v="${k}" data-w="1"${up ? "" : " disabled"} aria-label="1 more in ${esc(s.label)}">+</button></span>`;
    return `<div class="sk-r${p ? " has" : ""}"><span class="sk-n">${esc(s.label)}</span><span class="sk-p">${step}</span>${s.attrs.map(a => `<span class="sk-t"><span>${esc(AN[a])}</span><b>${sg(p + n.a[a])}</b></span>`).join("")}</div>`;
  }).join("");
  const kn = `<div class="sk-r sk-kn has"><span class="sk-n">Knowledge</span><span class="sk-p"><b>${KNOWLEDGE_START}</b></span>${["mind", "instinct"].map(a => `<span class="sk-t"><span>${esc(AN[a])}</span><b>${sg(KNOWLEDGE_START + n.a[a])}</b></span>`).join("")}<span class="sk-subj">${[0, 1].map(i => `<input type="text" data-crf="subject${i}" value="${esc(st.subjects[i] ?? "")}" placeholder="Subject ${i + 1}" aria-label="Knowledge subject ${i + 1}">`).join("")}</span></div>`;
  const table = `<h3 class="sec-h">Skills <span class="aside">Skill points <b>${spent} / ${have}</b><i>&middot;</i>Cap <b>+${cap}</b></span></h3><div class="sk-tbl"><div class="sk-r sk-hd"><span>Skill</span><span class="sk-p">Points</span><span class="sk-c">Check</span></div>${rows}${kn}</div>`;
  const c = clsOf(src, st), open = st.talent || src.talents[0]?.uuid || "";
  const tal = c && !talSec(c) ? `<p class="mu">The ${esc(c.name)} gives no Skill Talent at level 1.</p>`
    : `${src.talents.map(r => oneRow(r, "tal", r.uuid, "", r.uuid === st.talent, r.uuid === open)).join("")}<div class="tcard">${src.cards[open] ?? ""}</div>`;
  return `<div class="two-s"><div>${table}</div><div>${olHead({ n: "Skill Talent", as: c && !talSec(c) ? "" : "choose one", flat: true })}${tal}</div></div>`;
}

function summaryPane(src, st, n) {
  const f = folkOf(src, st), c = clsOf(src, st), nm = u => src.rows[u]?.name ?? "", plan = planOf(c);
  const m = c ? lvModel(src, st, c) : { sections: [] };
  const left = rl([["Attributes", AK.map(k => pr(AN[k], sg(n.a[k]))).join("")], ["Attribute DCs", AK.map(k => pr(AN[k], n.dc[k])).join("")],
    ["Health", `<span class="pr"><b>${n.vigor + n.resolve + (n.grit || 0)}</b></span><span class="pr vig">Vigor ${n.vigor}</span><span class="pr res">Resolve ${n.resolve}</span>${n.grit ? `<span class="pr">Grit ${n.grit}</span>` : ""}`], ["Rally Points", `<b>${n.rally}</b>`],
    ["Speed", `<b>${n.speed}</b><span class="gap"></span>${pr("Reach", n.reach)}${pr("Steadiness", n.steadiness)}${pr("Size", n.size)}`], ["Modifiers", `${pr("Arms", sg(n.arms))}${pr("Power", sg(n.power))}${pr("Signature", sg(n.signature))}`],
    ["Defenses", `${pr("Armor", n.armor)}${pr("Ward", n.ward)}<span class="mu">no armor: Armor −2</span>`], ["Main hand", st.hand === "left" ? "Left" : "Right"]]);
  const feat = f?.feats.find(r => r.uuid === st.feat);
  const picks = m.sections.flatMap(x => (x.kind === "choice" && x.s.kind === "items" ? [[x.s.title, `<b>${esc((st.picks[x.s.id] ?? []).map(nm).join(", "))}</b>`]]
    : x.kind === "groups" ? [[x.s.title, `<b>${esc(x.open.map(g => g.name).join(", "))}</b> <span class="mu">${esc(x.mode?.name ?? "")}</span>`], [x.word, `<b>${esc(x.chosen.map(nm).join(", "))}</b>`]] : []));
  const mst = plan ? initMagicState(plan, st.magic) : null;
  const magicRow = plan ? [["Magic", `<b>${esc(magicSummaryText(mst, plan))}</b>${mst.spells.length ? ` <span>${esc(mst.spells.map(nm).filter(Boolean).join(", "))}</span>` : ""}`]] : [];
  const sk = Object.entries(TWOD12.skills).filter(([k]) => st.skills[k] > 0).map(([k, s]) => `<span>${esc(s.label)} <b>${sg(st.skills[k])}</b> <span class="mu">${s.attrs.map(a => `${AN[a]} ${sg(st.skills[k] + n.a[a])}`).join(", ")}</span></span>`).join("<br>");
  const right = rl([["Folk feature", feat ? `<b>${esc(feat.name)}</b> <span class="mu">${esc([feat.fq, feat.cost].filter(Boolean).join(" · "))}</span>` : ""], ["Features", esc(m.sections.flatMap(x => (x.kind === "granted" ? x.list : x.kind === "groups" ? x.grants.map(g => g.uuid) : [])).map(nm).join(", "))], ...picks, ...magicRow,
    ["Skills", sk], ["Knowledge", `<b>+${KNOWLEDGE_START}</b><span>${esc(st.subjects.filter(Boolean).join(" · "))}</span>`], ["Skill Talent", `<b>${esc(nm(st.talent))}</b>`]]);
  return `<div class="sum"><div class="plate"><input type="text" class="name" data-crf="name" value="${esc(st.name)}" placeholder="Name" aria-label="Name"><span class="who">${esc([f?.name, c?.name].filter(Boolean).join(" "))} · Level 1 · Stage 0</span></div><div class="sum-b">${left}${right}</div></div>`;
}

/** Pure: the whole window's HTML. v: what the window shows (CREATE_VIEW; choiceswin.mjs gives the Choices window's, with its footer). */
export function crHtml(src, st, v = CREATE_VIEW) {
  const n = v.numbers ?? crNumbers(src, st), miss = crMissing(src, st, v);
  const steps = stepsOf(clsOf(src, st), v), panes = { Folk: folkPane, Class: classPane, Magic: magicPane, Skills: skillsPane, Summary: summaryPane };
  const pane = (panes[steps[st.step]] ?? levelPane)(src, st, n, v);
  const last = v.kind === "create" && st.step === steps.length - 1;
  const foot = v.foot ? v.foot(miss) : `<footer class="foot"><span class="msg">${esc(last ? miss.map(x => x[1]).join(" · ") : (miss.find(x => x[0] === st.step)?.[1] ?? ""))}</span><span class="btns"><button type="button" class="cw-btn" data-cr="quick">Quick build</button><button type="button" class="cw-btn" data-cr="back"${st.step ? "" : " disabled"}>Back</button>${last ? `<button type="button" class="cw-btn primary" data-cr="create"${miss.length ? ' aria-disabled="true"' : ""}>Create</button>` : `<button type="button" class="cw-btn primary" data-cr="next">Next</button>`}</span></footer>`;
  return `<div class="crw">${stepsHtml(src, st, miss, v)}${last ? "" : tallyHtml(n)}<div class="stage${last ? " last" : ""}">${pane}</div>${foot}</div>`;
}

/** Pure: what Create gives the class (the class window's result, for classwindow.mjs applyLevel). */
export function crClassResult(src, st) {
  const c = clsOf(src, st), m = lvModel(src, st, c), ts = talSec(c);
  const grant = levelPlan(c.sys, 1, m);
  if (ts && st.talent) grant.push({ uuid: st.talent, section: ts.id, kind: "talent", title: ts.title, slot: 0 });
  return { grant, attrs: attrList(c.sys, 1, st.attrs), attrMap: st.attrs, picks: st.picks, ...(planOf(c) ? { magic: initMagicState(planOf(c), st.magic) } : {}), priority: st.lead || "weapon", stage2: "", choices: {}, healthHigh: st.healthHigh || "vigor", defense: Array.from({ length: Math.max(0, Math.trunc(Number(c.sys.defensePoints)) || 0) }, (_, i) => st.dp?.[i] || "ad") };
}

/* ------------------------------------------------------------------ the window */
/** Every Item of a type in the Item compendiums and the world (one a name). */
export async function docsOfType(type, pred = () => true) {
  const out = [];
  for (const p of game.packs.filter(p => p.documentName === "Item")) {
    const idx = await p.getIndex({ fields: ["type", "system.group"] });
    for (const e of idx) if (e.type === type && pred(e)) { const d = await p.getDocument(e._id).catch(() => null); if (d) out.push(d); }
  }
  for (const d of game.items.filter(i => i.type === type && pred(i))) out.push(d);
  return out.filter((d, i, a) => a.findIndex(x => x.name === d.name) === i);
}
/**
 * What a window draws from (the creation window: every folk and class; the Choices window: the character's own): the folks (their features), the
 * classes (their levels), the Skill Talents, and each card's list row and HTML by uuid. levels: the class levels whose cards are needed; more:
 * [[uuid, doc]] to add (a character's own copies, when the compendium's card is gone).
 */
export async function gatherSrc({ folkDocs = [], classDocs = [], talentDocs = [], spellDocs = [], levels = [1], more = [] } = {}) {
  const { buildSoloCard } = await import("./actioncard.mjs");
  const rows = {}, cards = {};
  const put = async (u, d) => { rows[u] = { ...rowOf(d), uuid: u }; cards[u] = await buildSoloCard(d).catch(() => ""); return rows[u]; };
  const add = async u => { if (!u || rows[u]) return rows[u]; const d = await fromUuid(u).catch(() => null); return d ? put(u, d) : null; };
  const folks = [];
  for (const d of folkDocs) folks.push({ uuid: d.uuid, name: d.name, sys: d.toObject().system, feats: (await Promise.all((d.system.features ?? []).map(add))).filter(Boolean), always: (await Promise.all((d.system.always ?? []).map(add))).filter(Boolean) });
  const classes = [];
  for (const d of classDocs) {
    const sys = d.toObject().system;
    for (const L of levels) for (const s of sectionsAt(sys, L)) for (const u of sectionUuids(s)) await add(u);
    classes.push({ uuid: d.uuid, name: d.name, sys });
  }
  const talents = [];
  for (const d of talentDocs) { const r = await add(d.uuid); if (r) talents.push(r); }
  talents.sort((a, b) => a.name.localeCompare(b.name));
  const spells = [];   // the Magic step's list: every [Spell] with its Paths and Schools
  for (const d of spellDocs) { const r = await add(d.uuid), parsed = parseSpellRanksFull(d.system?.ranks ?? ""); if (r) spells.push({ ...r, parsed, ranks: formatSpellRanks(parsed) || String(d.system?.ranks ?? "").trim() }); }
  spells.sort((a, b) => a.name.localeCompare(b.name));
  for (const [u, d] of more) if (u && !rows[u] && !(await add(u)) && d) await put(u, d);
  return { folks, classes, talents, spells, rows, cards };
}
/** The compendium's folks, classes (with levels) and Skill Talents, their list rows and their cards. */
export async function gatherCreate() {
  const order = n => ({ Human: 0, Dwarf: 1, Elf: 2, Paladin: 0, Archer: 1 })[n] ?? 9;
  return gatherSrc({ folkDocs: (await docsOfType("folk")).sort((a, b) => order(a.name) - order(b.name)),
    classDocs: (await docsOfType("class")).filter(d => d.system.levels?.length).sort((a, b) => order(a.name) - order(b.name)),
    talentDocs: await docsOfType("talent", e => e.system?.group === "skill"), spellDocs: (await docsOfType("action")).filter(isLearnable) });
}

/** Create: the actor, then its folk and its class as the Folk and class windows give them. Returns the actor. */
export async function createFromWindow(src, st) {
  const { grantFolkFeature, grantFolkAlways } = await import("./grants.mjs");
  const { applyLevel } = await import("./classwindow.mjs");
  const f = folkOf(src, st), c = clsOf(src, st);
  const actor = await Actor.create({ name: String(st.name).trim(), type: "character", system: { level: 1, skills: Object.fromEntries(Object.entries(st.skills).filter(([, v]) => v > 0)), knowledge: { value: KNOWLEDGE_START, subjects: st.subjects.map(x => String(x).trim()) }, healthHigh: st.healthHigh || "vigor", folkHigh: f?.sys.pickHealth ? (st.hSide || "") : "", mainHand: st.hand } });
  if (!actor) return null;
  const copy = async (u, sys = {}) => { const d = (await fromUuid(u)).toObject(); delete d._id; foundry.utils.setProperty(d, "flags.twod12.sourceUuid", u); Object.assign(d.system, sys); return (await actor.createEmbeddedDocuments("Item", [d]))[0]; };
  await copy(f.uuid, { chosen: f.sys.pickTwo ? [...st.hPicks] : [] });
  await grantFolkAlways(actor, await fromUuid(f.uuid));
  if (st.feat) await grantFolkFeature(actor, st.feat);
  await copy(c.uuid, { chosenA: "", chosenB: "", chosenAttrs: [], chosenWeapon: "", chosenMagic: "" });
  await applyLevel(actor, 1, crClassResult(src, st));
  return actor;
}

export class CreateWindow extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = { id: "twod12-create", classes: ["twod12", "crwin"], window: { title: "New character", resizable: true }, position: { width: 860, height: "auto" } };
  constructor(src, opts = {}) { super(opts); this.src = src; this.st = crState(src); this.busy = false; }
  async _renderHTML() { const div = document.createElement("div"); div.innerHTML = crHtml(this.src, this.st); return div.firstElementChild; }
  _replaceHTML(result, content) {
    const f = content.querySelector(":focus")?.dataset?.crf;
    content.replaceChildren(result);
    if (f) { const el = content.querySelector(`[data-crf="${f}"]`); el?.focus(); if (el?.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length); }
  }
  _onFirstRender(ctx, opts) {
    super._onFirstRender?.(ctx, opts);
    olPicGuard(this.element);
    this.element.addEventListener("click", ev => this._click(ev));
    this.element.addEventListener("input", ev => {
      const f = ev.target.closest("[data-crf]"); if (!f) return;
      const k = f.dataset.crf;
      if (k === "name") this.st.name = f.value; else this.st.subjects[Number(k.slice(-1))] = f.value;
      // the footer and the step line follow without a redraw that would lose the caret
      const miss = crMissing(this.src, this.st), msg = this.element.querySelector(".foot .msg"), last = stepIdx(clsOf(this.src, this.st)).last;
      if (msg) msg.textContent = this.st.step === last ? miss.map(x => x[1]).join(" · ") : (miss.find(x => x[0] === this.st.step)?.[1] ?? "");
      const cr = this.element.querySelector('[data-cr="create"]'); if (cr) cr.setAttribute("aria-disabled", String(miss.length > 0));
    });
  }
  async _click(ev) {
    const b = ev.target.closest("[data-cr]");
    if (!b || b.disabled || this.busy) return;
    if (b.dataset.cr === "create") {
      // v0.0.673 (Lucas's checklist on v0.0.672: "I couldn't click on create"): Create always answers; incomplete, it goes to the first step left and says what
      const miss = crMissing(this.src, this.st);
      if (miss.length) { ui.notifications.warn(`Not yet: ${miss.map(x => x[1]).join(", ")}.`); this.st = { ...this.st, step: miss[0][0] }; this.render(); return; }
      this.busy = true;
      try { const a = await createFromWindow(this.src, this.st); if (a) { ui.notifications.info(`${a.name} created.`); a.sheet?.render(true); } await this.close(); }
      catch (e) { console.error("twod12 | the creation window", e); ui.notifications.error(`The character could not be created: ${e.message}`); }
      finally { this.busy = false; }
      return;
    }
    this.st = crAct(this.src, this.st, b.dataset.cr, b.dataset.v ?? "", b.dataset.w ?? "", b.dataset.x ?? "");
    this.render();
  }
}

/** Open the creation window (the Actors directory's "New character" button; game.twod12.newCharacter()). */
export async function openCreateWindow() {
  if (!game.user?.can?.("ACTOR_CREATE")) return ui.notifications.warn("You can't create actors in this world.");
  const src = await gatherCreate();
  if (!src.folks.length || !src.classes.length) return ui.notifications.warn("No folk or class with levels was found in the compendiums.");
  return new CreateWindow(src).render({ force: true });
}
