// v0.0.664 (the sheets pass, item 4; the mockup foundry/mockups/creation-window/create-A.html, variation A, Lucas's answers in its brief.md;
// book, Chapter 5 "Making a Character", Chapter 4 (Health), Chapter 11 (Folk, Skills)): the character creation window. Five steps on a step line
// (Folk, Class, Level 1, Skills, Summary), each clickable and showing what was chosen in it; a line of the numbers so far under it; Back / Next,
// Create on the Summary; a Quick build button that makes the chapter's suggested picks. No "final" / "Rest" markers (answer 2). The Health side is
// chosen here and never again (answer 3); the main hand here (answer 5). Level-ups stay in the class window (answer 7). Nothing is applied before
// Create: then the actor is made, the folk (its two Attributes, its Health side, its feature) and the class (applyLevel: the Attribute choices,
// the Modifiers' order, the Health side, the Features, the Hallmarks, the Skill Talent) are given as the Folk and class windows give them.
// The model and the HTML are pure (the tests load them); the window (CreateWindow) gathers the compendium's folks, classes and Skill Talents.
import { TWOD12, SIZE_NAMES, effectiveFrequency, costsR } from "./config.mjs";
import { esc } from "./util.mjs";
import { healthLine, defensePointsOf } from "./data.mjs";
import { classTrack } from "./modifiers.mjs";
import { levelModel, setAttr, attrList, levelPlan, sectionsAt, pairOpts } from "./classlevels.mjs";
import { skillCap, skillPoints, pointsSpent, stepSkill, KNOWLEDGE_START } from "./skillstab.mjs";
import { costWords } from "./cardmodel.mjs";
import { classMagicPlan, initMagicState, magicBudget, stepMagicRank, toggleMagicSpell, quickMagicState, magicSummaryText, magicPaneHtml, isSpellAction, parseSpellRanksFull, formatSpellRanks } from "./magic.mjs";
const { ApplicationV2 } = foundry.applications?.api ?? {};

export const STEPS = ["Folk", "Class", "Level 1", "Skills", "Summary"];
export const stepsFor = cls => (classMagicPlan(cls) ? ["Folk", "Class", "Level 1", "Magic", "Skills", "Summary"] : STEPS);
const stepIdx = cls => (classMagicPlan(cls) ? { magic: 3, skills: 4, summary: 5, last: 5 } : { magic: -1, skills: 3, summary: 4, last: 4 });
const AK = ["body", "mind", "appeal", "instinct"], AN = TWOD12.attributes;
const sg = n => { const v = Math.trunc(Number(n) || 0); return v < 0 ? `−${-v}` : `+${v}`; };
const pr = (k, v) => `<span class="pr">${esc(k)} <b>${esc(v)}</b></span>`;
const ARMOR = { none: "None", light: "Light", medium: "Medium", heavy: "Heavy" };

/** Pure: a list row's data from a document (the class window's tile in short): its cost, its Frequency, or Passive. */
export function rowOf(doc) {
  if (!doc) return null;
  const s = doc.system ?? {};
  if (doc.type === "action") {
    const aps = [...new Set((s.versions ?? []).map(v => v.ap))].sort((a, b) => a - b), fq = effectiveFrequency(s);
    return { uuid: doc.uuid, name: doc.name, type: doc.type, cost: aps.length ? costWords(aps.map(a => `${a}${costsR(s) ? "R" : " AP"}`)) : "", fqKey: fq, fq: fq && fq !== "none" ? (TWOD12.frequencies[fq] ?? "") : "" };
  }
  return { uuid: doc.uuid, name: doc.name, type: doc.type, cost: "Passive", fqKey: "passive", fq: "", theme: s.theme ?? "" };
}

/** Pure: the state a new window opens with (nothing chosen: the first folk and class shown, a Dwarf and a Paladin when there). */
export function crState(src) {
  return { step: 0, folk: "", hPicks: [], hSide: "", feat: "", cls: "", attrs: {}, healthHigh: "", dp: [], lead: "", hand: "right", picks: {}, magic: null, skills: {}, subjects: ["", ""], talent: "", name: "", open: {} };
}

const folkOf = (src, st) => src.folks.find(f => f.uuid === st.folk) ?? null;
const clsOf = (src, st) => src.classes.find(c => c.uuid === st.cls) ?? null;
const talSec = c => sectionsAt(c?.sys, 1).find(s => s.kind === "talent") ?? null;
const lvModel = (src, st, c) => levelModel(c.sys, 1, { picks: st.picks, attrs: st.attrs, info: u => src.rows[u] ?? null });

/** Pure: the character's numbers so far (Chapter 5: the folk's and the class's; Chapter 4: the Health line with its floor of a third, PCs only). */
export function crNumbers(src, st) {
  const f = folkOf(src, st), c = clsOf(src, st), a = { body: 0, mind: 0, appeal: 0, instinct: 0 };
  if (f) { for (const k of AK) a[k] += Number(f.sys.attributes?.[k]) || 0; if (f.sys.pickTwo) for (const k of st.hPicks) if (k in a) a[k] += 1; }
  if (c) for (const k of attrList(c.sys, 1, st.attrs)) if (k in a) a[k] += 1;
  // v0.0.800 (book, Chapter 5, Defense Points): the class's points, each in Armor Defense (unless placed), Ward Defense, Vigor or Resolve
  const dp = defensePointsOf({ classPoints: c?.sys.defensePoints ?? 0, level: 1, places: { 1: st.dp ?? [] } }), per = TWOD12.healthPerDefensePoint?.[0] ?? 4;
  const hl = healthLine({ high: c?.sys.healthHigh ?? 0, low: c?.sys.healthLow ?? 0, stage: 0, highSide: st.healthHigh || "vigor", bonus: { v: f?.sys.vigor ?? 0, r: f?.sys.resolve ?? 0, pick: !!f?.sys.pickHealth, side: st.hSide }, extra: { v: dp.vigor * per, r: dp.resolve * per } });
  const t = classTrack({ high: c?.sys.modHigh ?? 2, low: c?.sys.modLow ?? 1, order: c?.sys.modOrder ?? "either", lead: st.lead || "weapon", stage: 0 });
  const speed = (Number(f?.sys.speed) || 0) + (Number(c?.sys.speedMod) || 0);
  return { a, dc: Object.fromEntries(AK.map(k => [k, 11 + a[k]])), vigor: c ? hl.vigor : f?.sys.vigor ?? 0, resolve: c ? hl.resolve : f?.sys.resolve ?? 0, pool: hl.pool, speed,
    reach: Number(f?.sys.reach) || 1, steadiness: Number(f?.sys.steadiness) || 0, size: `${SIZE_NAMES[3]} (3)`, arms: t.weapon, power: t.power, signature: t.signature,
    rally: c ? (Number(c.sys.rallyMod) || 0) + (TWOD12.rallyByStage?.[0] ?? 1) : 0, ward: (TWOD12.wardBase ?? 12) + dp.wd, armor: TWOD12.defenseBase + dp.ad, dp, hasClass: !!c, hasFolk: !!f };
}

/** Pure: what still blocks Create, step by step ([[step, reason]]); empty: the character is complete. */
export function crMissing(src, st) {
  const out = [], f = folkOf(src, st), c = clsOf(src, st), idx = stepIdx(c), plan = classMagicPlan(c);
  if (!f) out.push([0, "Choose a folk"]);
  else {
    if (f.sys.pickTwo && st.hPicks.length < 2) out.push([0, `${f.name}: two Attributes`]);
    if (f.feats.length && !st.feat) out.push([0, "Folk feature"]);
  }
  if (!c) out.push([1, "Choose a class"]);
  else {
    const m = lvModel(src, st, c);
    for (const x of m.sections.filter(x => x.kind === "attr" && !x.done)) out.push([1, `${c.name}: ${x.s.title}`]);
    if (!st.healthHigh) out.push([1, "Health: which side is high"]);
    if (!st.lead) out.push([1, "Modifiers: which is Arms"]);
    for (const x of m.sections.filter(x => x.kind === "choice" && x.s.kind === "items" && !x.done)) out.push([2, `${x.s.title}: ${x.made} / ${x.need}`]);
    if (plan) {
      const b = magicBudget(plan, initMagicState(plan, st.magic));
      if (b.pathSpent < b.pathMax) out.push([idx.magic, `Paths ${b.pathSpent} / ${b.pathMax}`]);
      if (!plan.pathOnly && b.schoolSpent < b.schoolMax) out.push([idx.magic, `Schools ${b.schoolSpent} / ${b.schoolMax}`]);
      if (b.spellMax > 0 && (src.spells?.length ?? 0) > 0 && b.spellSpent < b.spellMax) out.push([idx.magic, `Spells ${b.spellSpent} / ${b.spellMax}`]);
    }
    if (talSec(c) && src.talents.length && !st.talent) out.push([idx.skills, "Skill Talent"]);
  }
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
    for (const s of sectionsAt(c.sys, 1).filter(s => s.kind === "items" && s.mode === "choice")) if (!(n.picks[s.id] ?? []).length) n.picks[s.id] = [...(s.quick?.length ? s.quick : s.items)].slice(0, Math.max(1, s.pick ?? 1));
    const plan = classMagicPlan(c);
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
  const n = JSON.parse(JSON.stringify(st)), c = clsOf(src, n), last = stepIdx(c).last;
  switch (act) {
    case "step": n.step = Math.max(0, Math.min(last, Number(v) || 0)); break;
    case "back": n.step = Math.max(0, n.step - 1); break;
    case "next": n.step = Math.min(last, n.step + 1); break;
    case "folk": if (n.folk !== v) { n.folk = v; n.hPicks = []; n.hSide = ""; n.feat = ""; } break;
    case "hpick": { const at = n.hPicks.indexOf(v); if (at >= 0) n.hPicks.splice(at, 1); else { n.hPicks.push(v); while (n.hPicks.length > 2) n.hPicks.shift(); } break; }
    case "hside": n.hSide = v; break;
    case "feat": n.feat = v; n.open.folk = v; break;
    case "cls": if (n.cls !== v) { n.cls = v; n.attrs = {}; n.picks = {}; n.dp = []; n.open.l1 = ""; n.open.magic = ""; const nc = src.classes.find(y => y.uuid === v); const plan = classMagicPlan(nc); n.magic = plan ? initMagicState(plan) : null; n.step = Math.min(n.step, stepIdx(nc).last); } break;
    case "dp": { const i = Math.trunc(Number(v)) || 0, cnt = Math.max(0, Math.trunc(Number(c?.sys.defensePoints)) || 0); if (i < cnt && ["ad", "wd", "vigor", "resolve"].includes(w)) { n.dp = Array.from({ length: cnt }, (_, j) => n.dp?.[j] || "ad"); n.dp[i] = w; } break; }
    case "attr": if (c) n.attrs = setAttr(n.attrs, sectionsAt(c.sys, 1), v, Number(w) || 0, x); break;
    case "hh": n.healthHigh = v; break;
    case "lead": n.lead = v; break;
    case "hand": n.hand = v; break;
    case "open": n.open.l1 = v; break;
    case "pick": if (c) {
      const s = sectionsAt(c.sys, 1).find(y => y.id === v);
      if (s) { const cur = [...(n.picks[s.id] ?? [])], at = cur.indexOf(w); if (at >= 0 && (s.pick ?? 1) > 1) cur.splice(at, 1); else if (at < 0) { if ((s.pick ?? 1) <= 1) cur.length = 0; cur.push(w); while (cur.length > Math.max(1, s.pick ?? 1)) cur.shift(); } n.picks[s.id] = cur; }
      n.open.l1 = w; break;
    }
    case "mrank": { const plan = classMagicPlan(c); if (plan) n.magic = stepMagicRank(plan, n.magic, v, w, Number(x) || 0, src.spells ?? []); break; }
    case "mspell": { const plan = classMagicPlan(c); if (plan) { n.magic = toggleMagicSpell(plan, n.magic, v, src.spells ?? []); n.open.magic = v; } break; }
    case "skill": { const nv = stepSkill({ level: 1, skills: n.skills }, v, Number(w) || 0, 1); if (nv != null) n.skills[v] = nv; break; }
    case "tal": n.talent = v; break;
    case "quick": return crQuick(src, n);
  }
  return n;
}

/* ------------------------------------------------------------------ the HTML (the mockup's markup) */
const btn = (act, v, on, inner, extra = "") => `<button type="button" data-cr="${act}" data-v="${esc(v)}"${extra} aria-pressed="${!!on}">${inner}</button>`;
const seg = opts => `<span class="seg">${opts.map(o => btn(o.act, o.v, o.on, o.html ?? esc(o.l), o.extra ?? "")).join("")}</span>`;
const rl = (rows, cls = "") => `<dl class="rl${cls ? ` ${cls}` : ""}">${rows.filter(Boolean).map(([k, v, wide]) => `<div${wide ? ' class="wide"' : ""}><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const mark = '<i class="mark" aria-hidden="true"></i>';
const abar = (r, act, v, on, extra = "", cls = "") => `<button type="button" class="abar${cls}${on ? " sel" : ""}" data-cr="${act}" data-v="${esc(v)}"${extra} aria-pressed="${!!on}"><span class="cost">${esc(r.cost)}</span><span class="nm">${mark}${esc(r.name)}</span>${r.fq ? `<span class="fq fq-${esc(r.fqKey)}"><i aria-hidden="true"></i>${esc(r.fq)}</span>` : ""}</button>`;
const vr = (v, r) => `<span><span class="vig">Vigor ${v}</span>, <span class="res">Resolve ${r}</span></span>`;

function stepsHtml(src, st, miss) {
  const f = folkOf(src, st), c = clsOf(src, st), names = u => src.rows[u]?.name ?? "", plan = classMagicPlan(c);
  const l1 = c ? sectionsAt(c.sys, 1).filter(s => s.kind === "items" && s.mode === "choice").flatMap(s => st.picks[s.id] ?? []).map(names).join(", ") : "";
  const spent = pointsSpent({ skills: st.skills, knowledge: { value: KNOWLEDGE_START } });
  const magicSub = plan ? magicSummaryText(initMagicState(plan, st.magic), plan) : "";
  const sub = plan
    ? [f?.name ?? "", c?.name ?? "", l1, magicSub, `${spent} / ${skillPoints(1)}${st.talent ? ` · ${names(st.talent)}` : ""}`, st.name]
    : [f?.name ?? "", c?.name ?? "", l1, `${spent} / ${skillPoints(1)}${st.talent ? ` · ${names(st.talent)}` : ""}`, st.name];
  return `<nav class="steps">${stepsFor(c).map((l, i) => `<button type="button" data-cr="step" data-v="${i}"${i === st.step ? ' aria-current="step"' : ""} class="${miss.some(m => m[0] === i) ? "" : "done"}"><b>${i + 1}</b><span class="sl">${esc(l)}</span><span class="sv">${esc(sub[i])}</span></button>`).join("")}</nav>`;
}

function tallyHtml(n) {
  const at = AK.map(k => `<span>${esc(AN[k])} <b>${sg(n.a[k])}</b></span>`).join("");
  return `<div class="tally">${at}<i></i><span class="vig">Vigor <b>${n.vigor}</b></span><span class="res">Resolve <b>${n.resolve}</b></span><i></i><span>Speed <b>${n.speed}</b></span><i></i><span>Arms <b>${sg(n.arms)}</b></span><span>Power <b>${sg(n.power)}</b></span></div>`;
}

function folkPane(src, st) {
  const f = folkOf(src, st) ?? null;
  const rail = `<div class="rail">${src.folks.map(x => btn("folk", x.uuid, x.uuid === st.folk, `<b>${mark}${esc(x.name)}</b><span>${esc(x.sys.pickTwo ? `+${Math.max(x.sys.vigor, x.sys.resolve)} and +${Math.min(x.sys.vigor, x.sys.resolve)}` : `Vigor +${x.sys.vigor}, Resolve +${x.sys.resolve}`)} · Speed ${esc(x.sys.speed)}</span>`)).join("")}</div>`;
  if (!f) return `<div class="two-c">${rail}<p class="mu">Choose a folk.</p></div>`;
  const s = f.sys, attrs = s.pickTwo ? `${seg(AK.map(k => ({ act: "hpick", v: k, on: st.hPicks.includes(k), l: AN[k] })))}<span class="mu">+1 to two different Attributes</span>`
    : esc(AK.map(k => `${AN[k]} ${sg(s.attributes?.[k])}`).join(", "));
  const big = Math.max(s.vigor, s.resolve), small = Math.min(s.vigor, s.resolve), side = st.hSide || st.healthHigh || "";
  const health = s.pickHealth ? seg(["vigor", "resolve"].map(k => ({ act: "hside", v: k, on: side === k, html: k === "vigor" ? `<span class="vig">Vigor +${big}</span>, <span class="res">Resolve +${small}</span>` : `<span class="vig">Vigor +${small}</span>, <span class="res">Resolve +${big}</span>` })))
    : `<span><span class="vig">Vigor +${s.vigor}</span>, <span class="res">Resolve +${s.resolve}</span></span>`;
  const open = st.open.folk || st.feat || f.feats[0]?.uuid || "";
  const feats = f.feats.map(r => abar(r, "feat", r.uuid, r.uuid === st.feat)).join("");
  return `<div class="two-c">${rail}<div><div class="hd"><h2>${esc(f.name)}</h2>${s.flavor ? `<p class="lead">${esc(s.flavor)}</p>` : ""}</div>
    ${rl([["Attributes", attrs], ["Health", health]])}${rl([["Speed", esc(s.speed)], ["Reach", esc(s.reach)], ["Steadiness", esc(s.steadiness)], ["Size", esc(`${SIZE_NAMES[3]} (3)`)]], "two")}
    <h3 class="sec-h">Folk feature <span class="aside">choose one</span></h3><div class="cols"><div class="left">${feats || '<p class="mu">No features.</p>'}</div><div>${src.cards[open] ?? ""}</div></div></div></div>`;
}

function classPane(src, st, n) {
  const c = clsOf(src, st);
  const rail = `<div class="rail">${src.classes.map(x => btn("cls", x.uuid, x.uuid === st.cls, `<b>${mark}${esc(x.name)}</b><span>Health ${esc(x.sys.healthHigh)} and ${esc(x.sys.healthLow)} · ${esc(ARMOR[x.sys.armorTraining] ?? x.sys.armorTraining ?? "")}</span>`)).join("")}</div>`;
  if (!c) return `<div class="two-c">${rail}<p class="mu">Choose a class.</p></div>`;
  const s = c.sys, secs = sectionsAt(s, 1).filter(x => x.kind === "attr");
  const attrs = secs.flatMap(x => (x.pairs ?? []).map((p, i) => `${seg(pairOpts(p).map((k, _j, o) => ({ act: o.length === 1 ? "" : "attr", v: x.id, on: o.length === 1 || st.attrs[x.id]?.[i] === k, l: AN[k] ?? k, extra: o.length === 1 ? " disabled" : ` data-w="${i}" data-x="${esc(k)}"` })))}<span class="mu">+1</span><span class="gap"></span>`)).join("");
  const f = folkOf(src, st), hv = side => healthLine({ high: s.healthHigh, low: s.healthLow, stage: 0, highSide: side, bonus: { v: f?.sys.vigor ?? 0, r: f?.sys.resolve ?? 0, pick: !!f?.sys.pickHealth, side: st.hSide } });
  const health = `<span class="mu">high ${esc(s.healthHigh)}, low ${esc(s.healthLow)}</span>${seg(["vigor", "resolve"].map(k => { const h = hv(k); return { act: "hh", v: k, on: st.healthHigh === k, html: vr(h.vigor, h.resolve) }; }))}`;
  // v0.0.800 (book, Chapter 5, Defense Points): one choice a point
  const per = TWOD12.healthPerDefensePoint?.[0] ?? 4, dpN = Math.max(0, Math.trunc(Number(s.defensePoints)) || 0);
  const dpHtml = Array.from({ length: dpN }, (_, i) => { const cur = st.dp?.[i] || "ad"; return `${seg([["ad", "AD +1"], ["wd", "WD +1"], ["vigor", `Vigor +${per}`], ["resolve", `Resolve +${per}`]].map(([k, l]) => ({ act: "dp", v: String(i), on: cur === k, l, extra: ` data-w="${k}"` })))}<span class="gap"></span>`; }).join("")
    + `<span class="mu">AD ${n.armor}, WD ${n.ward}</span>`;
  const mods = s.modOrder === "either" || !s.modOrder ? seg(["weapon", "power"].map(k => { const t = classTrack({ high: s.modHigh, low: s.modLow, lead: k }); return { act: "lead", v: k, on: st.lead === k, l: `Arms ${sg(t.weapon)}, Power ${sg(t.power)}` }; })) : esc(`Arms ${sg(n.arms)}, Power ${sg(n.power)}`);
  return `<div class="two-c">${rail}<div><div class="hd"><h2>${esc(c.name)}</h2>${s.flavor ? `<p class="lead">${esc(s.flavor)}</p>` : ""}</div>
    ${rl([["Attributes", attrs], ["Health", health], ["Modifiers", mods], ["Defense points", dpHtml], ["Rally Points", esc(n.rally)], ["Speed Modifier", `${sg(s.speedMod)} <span class="mu">Speed ${n.speed}</span>`], ["Armor Training", esc(ARMOR[s.armorTraining] ?? s.armorTraining ?? "")],
      ["Main hand", seg([["right", "Right"], ["left", "Left"]].map(([k, l]) => ({ act: "hand", v: k, on: st.hand === k, l })))]])}</div></div>`;
}

function levelPane(src, st) {
  const c = clsOf(src, st);
  if (!c) return `<p class="mu">Choose a class first.</p>`;
  const m = lvModel(src, st, c), names = us => us.map(u => src.rows[u]?.name ?? "").filter(Boolean).join(" and ");
  let open = st.open.l1 || "";
  const parts = m.sections.filter(x => x.kind !== "attr").map(x => {
    if (x.kind === "granted") return `<p class="grp"><b>${esc(x.s.title)}</b></p>${x.list.map(u => src.rows[u] ? abar(src.rows[u], "open", u, open === u, "", " see") : "").join("")}`;
    if (x.s.kind !== "items") return "";
    const n = Math.max(1, x.s.pick ?? 1), q = names(x.s.quick ?? []);
    if (!open) open = (st.picks[x.s.id] ?? [])[0] ?? "";
    return `<p class="grp"><b>${esc(x.s.title)}</b><span>choose ${n === 1 ? "one" : n}</span>${q ? `<span class="r">Quick build: ${esc(q)}</span>` : ""}</p>${x.list.map(u => src.rows[u] ? abar(src.rows[u], "pick", x.s.id, (st.picks[x.s.id] ?? []).includes(u), ` data-w="${esc(u)}"`) : "").join("")}`;
  }).join("");
  open ||= m.sections.find(x => x.kind === "granted")?.list[0] ?? "";
  return `<div class="hd line"><h2>${esc(c.name)} <small>Level 1</small></h2></div><div class="cols lv" style="--left: 338px"><div class="left">${parts}</div><div>${src.cards[open] ?? ""}</div></div>`;
}

function magicPane(src, st) {
  const c = clsOf(src, st), plan = classMagicPlan(c);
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
    : `${src.talents.map(r => `<button type="button" class="abar tal${r.uuid === st.talent ? " sel" : ""}" data-cr="tal" data-v="${esc(r.uuid)}" aria-pressed="${r.uuid === st.talent}"><span class="nm">${mark}${esc(r.name)}</span><span class="fq">${esc(r.theme)}</span></button>`).join("")}<div class="tcard">${src.cards[open] ?? ""}</div>`;
  return `<div class="two-s"><div>${table}</div><div><h3 class="sec-h">Skill Talent <span class="aside">choose one</span></h3>${tal}</div></div>`;
}

function summaryPane(src, st, n) {
  const f = folkOf(src, st), c = clsOf(src, st), nm = u => src.rows[u]?.name ?? "", plan = classMagicPlan(c);
  const m = c ? lvModel(src, st, c) : { sections: [] };
  const left = rl([["Attributes", AK.map(k => pr(AN[k], sg(n.a[k]))).join("")], ["Attribute DCs", AK.map(k => pr(AN[k], n.dc[k])).join("")],
    ["Health", `<span class="pr"><b>${n.vigor + n.resolve}</b></span><span class="pr vig">Vigor ${n.vigor}</span><span class="pr res">Resolve ${n.resolve}</span>`], ["Rally Points", `<b>${n.rally}</b>`],
    ["Speed", `<b>${n.speed}</b><span class="gap"></span>${pr("Reach", n.reach)}${pr("Steadiness", n.steadiness)}${pr("Size", n.size)}`], ["Modifiers", `${pr("Arms", sg(n.arms))}${pr("Power", sg(n.power))}${pr("Signature", sg(n.signature))}`],
    ["Defenses", `${pr("Armor", n.armor)}${pr("Ward", n.ward)}<span class="mu">no armor: Armor −2</span>`], ["Armor Training", esc(ARMOR[c?.sys.armorTraining] ?? "")], ["Main hand", st.hand === "left" ? "Left" : "Right"]]);
  const feat = f?.feats.find(r => r.uuid === st.feat);
  const picks = m.sections.filter(x => x.kind === "choice" && x.s.kind === "items").map(x => [x.s.title, `<b>${esc((st.picks[x.s.id] ?? []).map(nm).join(", "))}</b>`]);
  const mst = plan ? initMagicState(plan, st.magic) : null;
  const magicRow = plan ? [["Magic", `<b>${esc(magicSummaryText(mst, plan))}</b>${mst.spells.length ? `<br><span class="mu">${esc(mst.spells.map(nm).filter(Boolean).join(", "))}</span>` : ""}`]] : [];
  const sk = Object.entries(TWOD12.skills).filter(([k]) => st.skills[k] > 0).map(([k, s]) => `<span>${esc(s.label)} <b>${sg(st.skills[k])}</b> <span class="mu">${s.attrs.map(a => `${AN[a]} ${sg(st.skills[k] + n.a[a])}`).join(", ")}</span></span>`).join("<br>");
  const right = rl([["Folk feature", feat ? `<b>${esc(feat.name)}</b> <span class="mu">${esc([feat.fq, feat.cost].filter(Boolean).join(" · "))}</span>` : ""], ["Features", esc(m.sections.filter(x => x.kind === "granted").flatMap(x => x.list).map(nm).join(", "))], ...picks, ...magicRow,
    ["Skills", sk], ["Knowledge", `<b>+${KNOWLEDGE_START}</b><span>${esc(st.subjects.filter(Boolean).join(" · "))}</span>`], ["Skill Talent", `<b>${esc(nm(st.talent))}</b>`]]);
  return `<div class="sum"><div class="plate"><input type="text" class="name" data-crf="name" value="${esc(st.name)}" placeholder="Name" aria-label="Name"><span class="who">${esc([f?.name, c?.name].filter(Boolean).join(" "))} · Level 1 · Stage 0</span></div><div class="sum-b">${left}${right}</div></div>`;
}

/** Pure: the whole window's HTML. */
export function crHtml(src, st) {
  const c = clsOf(src, st), idx = stepIdx(c), n = crNumbers(src, st), miss = crMissing(src, st);
  const panes = classMagicPlan(c) ? [folkPane, classPane, levelPane, magicPane, skillsPane, summaryPane] : [folkPane, classPane, levelPane, skillsPane, summaryPane];
  const pane = (panes[st.step] ?? panes[0])(src, st, n);
  const last = st.step === idx.last;
  const foot = `<footer class="foot"><span class="msg">${esc(last ? miss.map(x => x[1]).join(" · ") : (miss.find(x => x[0] === st.step)?.[1] ?? ""))}</span><span class="btns"><button type="button" class="cw-btn" data-cr="quick">Quick build</button><button type="button" class="cw-btn" data-cr="back"${st.step ? "" : " disabled"}>Back</button>${last ? `<button type="button" class="cw-btn primary" data-cr="create"${miss.length ? ' aria-disabled="true"' : ""}>Create</button>` : `<button type="button" class="cw-btn primary" data-cr="next">Next</button>`}</span></footer>`;
  return `<div class="crw">${stepsHtml(src, st, miss)}${last ? "" : tallyHtml(n)}<div class="stage${last ? " last" : ""}">${pane}</div>${foot}</div>`;
}

/** Pure: what Create gives the class (the class window's result, for classwindow.mjs applyLevel). */
export function crClassResult(src, st) {
  const c = clsOf(src, st), m = lvModel(src, st, c), ts = talSec(c);
  const grant = levelPlan(c.sys, 1, m);
  if (ts && st.talent) grant.push({ uuid: st.talent, section: ts.id, kind: "talent", title: ts.title, slot: 0 });
  return { grant, attrs: attrList(c.sys, 1, st.attrs), attrMap: st.attrs, picks: st.picks, priority: st.lead || "weapon", stage2: "", choices: {}, healthHigh: st.healthHigh || "vigor", defense: Array.from({ length: Math.max(0, Math.trunc(Number(c.sys.defensePoints)) || 0) }, (_, i) => st.dp?.[i] || "ad") };
}

/* ------------------------------------------------------------------ the window */
/** The compendium's folks, classes (with levels) and Skill Talents, their list rows and their cards. */
export async function gatherCreate() {
  const { buildSoloCard } = await import("./actioncard.mjs");
  const docsOf = async (type, pred = () => true) => {
    const out = [];
    for (const p of game.packs.filter(p => p.documentName === "Item")) {
      const idx = await p.getIndex({ fields: ["type", "system.group"] });
      for (const e of idx) if (e.type === type && pred(e)) { const d = await p.getDocument(e._id).catch(() => null); if (d) out.push(d); }
    }
    for (const d of game.items.filter(i => i.type === type && pred(i))) out.push(d);
    return out.filter((d, i, a) => a.findIndex(x => x.name === d.name) === i);
  };
  const rows = {}, cards = {};
  const add = async u => { if (!u || rows[u]) return rows[u]; const d = await fromUuid(u).catch(() => null); if (!d) return null; rows[u] = rowOf(d); cards[u] = await buildSoloCard(d).catch(() => ""); return rows[u]; };
  const order = n => ({ Human: 0, Dwarf: 1, Elf: 2, Paladin: 0, Archer: 1 })[n] ?? 9;
  const folks = [];
  for (const d of (await docsOf("folk")).sort((a, b) => order(a.name) - order(b.name))) folks.push({ uuid: d.uuid, name: d.name, sys: d.toObject().system, feats: (await Promise.all((d.system.features ?? []).map(add))).filter(Boolean) });
  const classes = [];
  for (const d of (await docsOf("class")).filter(d => d.system.levels?.length).sort((a, b) => order(a.name) - order(b.name))) {
    const sys = d.toObject().system;
    for (const s of sectionsAt(sys, 1)) for (const u of s.items ?? []) await add(u);
    classes.push({ uuid: d.uuid, name: d.name, sys });
  }
  const talents = [];
  for (const d of await docsOf("talent", e => e.system?.group === "skill")) { const r = await add(d.uuid); if (r) talents.push(r); }
  talents.sort((a, b) => a.name.localeCompare(b.name));
  const spells = [];
  for (const d of await docsOf("action")) {
    if (!isSpellAction(d)) continue;
    const r = await add(d.uuid);
    if (!r) continue;
    const parsed = parseSpellRanksFull(d.system?.ranks ?? "");
    spells.push({ ...r, parsed, ranks: formatSpellRanks(parsed) || String(d.system?.ranks ?? "").trim() });
  }
  spells.sort((a, b) => a.name.localeCompare(b.name));
  return { folks, classes, talents, spells, rows, cards };
}

/** Create: the actor, then its folk and its class as the Folk and class windows give them. Returns the actor. */
export async function createFromWindow(src, st) {
  const { grantFolkFeature } = await import("./grants.mjs");
  const { applyLevel } = await import("./classwindow.mjs");
  const f = folkOf(src, st), c = clsOf(src, st), plan = classMagicPlan(c);
  const mst = plan ? initMagicState(plan, st.magic) : null;
  const actor = await Actor.create({ name: String(st.name).trim(), type: "character", system: { level: 1, skills: Object.fromEntries(Object.entries(st.skills).filter(([, v]) => v > 0)), knowledge: { value: KNOWLEDGE_START, subjects: st.subjects.map(x => String(x).trim()) }, healthHigh: st.healthHigh || "vigor", folkHigh: f?.sys.pickHealth ? (st.hSide || "") : "", mainHand: st.hand, ...(mst ? { magic: { paths: mst.paths, schools: mst.schools } } : {}) } });
  if (!actor) return null;
  const copy = async (u, sys = {}) => { const d = (await fromUuid(u)).toObject(); delete d._id; foundry.utils.setProperty(d, "flags.twod12.sourceUuid", u); Object.assign(d.system, sys); return (await actor.createEmbeddedDocuments("Item", [d]))[0]; };
  await copy(f.uuid, { chosen: f.sys.pickTwo ? [...st.hPicks] : [] });
  if (st.feat) await grantFolkFeature(actor, st.feat);
  await copy(c.uuid, { chosenA: "", chosenB: "", chosenAttrs: [], chosenWeapon: "", chosenMagic: "" });
  await applyLevel(actor, 1, crClassResult(src, st));
  for (const u of mst?.spells ?? []) {
    if (actor.items.some(i => i.getFlag?.("twod12", "sourceUuid") === u)) continue;
    await copy(u);
  }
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
