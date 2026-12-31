// v0.0.653 (Lucas, 2026-12-04, the mockup foundry/mockups/pt26/check-window/, his answers: 520 px, the DC a field, notes as lines, the roll mode,
// no Cancel, "The roll" open at first, the card's head, Tumble's Bane named with an "Against" line, a Target button): the window a creature rolls its
// own Check or Save in, in the roll dialog's option D: the card part (the name line with the roller, "Against", the Tiers), the ledger's "The roll"
// (the fixed row, a line a source, the notes), the result box (the sum row with the DC field, the Tier bar), the bar (roll mode, Target, Roll).
// A Check is the roll dialog's own input (rolldlg.mjs): one creature "none" holding the DC, the sources as chips, so the sums, the limits of the
// names and the Tier bar are the roll dialog's code. It answers askRoll's result as before ({ dc, mod, boons, banes, favored, doomed, fx }) and the
// roll mode, the creatures it was against (vs) and the extra sources (extraMods) now.
import { boonsAuto } from "./autolevel.mjs";   // v0.1.54
import { esc, wash } from "./util.mjs";
import { TWOD12, highlightText } from "./config.mjs";
import * as RD from "./rolldlg.mjs";
const { ApplicationV2 } = foundry.applications?.api ?? {};

export function showOddsEnabled() {
  try { return !!game.settings?.get?.("twod12", "rollDialogStats"); } catch (e) { return false; }
}

/**
 * Pure (v0.0.501, Lucas on v0.0.500: "the @Move still shows as @Move"): a text's chips as the words they stand for ("@Move[pushed|distance:1]"
 * is "Pushed 1", "@Condition[vulnerable|value:1|eot]" is "Vulnerable 1", a chip with a label is its label).
 *
 * Pure (v0.0.500, Lucas on v0.0.499: the Save dialog "shows the tiers effect as 3d6[mind,holy] etc instead of just the descriptions"): a Tier
 * written in the @Save chip's code ("3d6+2[mind,holy], \"Pushed 1.\"") as the card writes it ("[R] 3d6 + 2 Ho; Pushed 1."). Plain text is kept.
 */
export function chipWords(text) {
  const MOVE = { push: "Pushed", pushed: "Pushed", pull: "Pulled", pulled: "Pulled", slid: "Slid", slide: "Slid", reposition: "Reposition", advance: "Advance", evade: "Evade", shift: "Shift" };
  const cap = w => String(w ?? "").split("-").map(x => (x ? x[0].toUpperCase() + x.slice(1) : x)).join("-");
  return String(text ?? "").replace(/@(\w+)\[((?:[^\[\]]|\[[^\[\]]*\])*)\](?:\{([^}]*)\})?/g, (_m, kind, args, label) => {
    if (label) return label;
    const seg = String(args).split("|").map(x => x.trim()), opt = k => seg.find(x => x.toLowerCase().startsWith(`${k}:`))?.slice(k.length + 1).trim() ?? "";
    const lab = opt("label"); if (lab) return lab;
    const head = seg[0] ?? "";
    if (kind === "Move") { const d = opt("distance"); return `${MOVE[head.toLowerCase()] ?? cap(head)}${d ? ` ${d}` : ""}`; }
    if (kind === "Condition") { const v = opt("value"); return `${cap(head)}${v ? ` ${v}` : ""}`; }
    return cap(head);
  });
}
/** (the Tier's text, its chips as words: chipWords) */
export function saveTierWords(text) {
  const t = String(text ?? "").trim();
  if (!t || t === "0") return "No effect.";
  if (!/\[(?:body|mind)(?:,[^\]]*)?\]|^"/i.test(t)) return chipWords(t);
  const codeOf = name => Object.entries(TWOD12.subtypes ?? {}).find(([k, v]) => k && String(v).toLowerCase() === String(name ?? "").trim().toLowerCase())?.[0] ?? "";
  const parts = [], re = /"((?:[^"]|"")*)"|((?:\[[^\]]*\]|[^,\["])+)/g;
  let m;
  while ((m = re.exec(t))) {
    if (m[1] !== undefined) { const x = chipWords(m[1]).trim(); if (x) parts.push({ text: x }); continue; }
    const p = m[2].trim(), d = p.match(/^(.*?)\[(body|mind)(?:,([^\]]*))?\]$/i);
    if (!d) { if (p && p !== "0") parts.push({ text: p }); continue; }
    const amt = d[1].replace(/\s*\+\s*/g, " + ").trim(), sub = codeOf(d[3]);
    parts.push({ dmg: `[${d[2].toLowerCase() === "mind" ? "R" : "V"}] ${amt}${sub ? ` ${sub}` : ""}` });
  }
  const dmg = parts.filter(x => x.dmg).map(x => x.dmg).join(" + "), txt = parts.filter(x => x.text).map(x => x.text).join(" ");
  return [dmg, txt].filter(Boolean).join("; ").replace(/([^.!?])$/, "$1.") || "No effect.";
}

/** A source's kind on a line: Favored / Doomed alone, else a Boon or a Bane (the larger side). */
const kindOf = m => {
  const fav = !!m.favored && !(m.boons || m.banes), doom = !!m.doomed && !(m.boons || m.banes);
  if (fav && !doom) return ["fav", 1];
  if (doom && !fav) return ["doom", 1];
  const boon = (Number(m.boons) || 0) >= (Number(m.banes) || 0) && Number(m.boons) > 0;
  return [boon ? "boon" : "bane", boon ? Number(m.boons) || 0 : Number(m.banes) || 0];
};
const stateName = l => String(l ?? "").replace(/\s*\((?:Doomed|Favored)\)\s*$/, "").trim();
/**
 * Pure: the roll dialog's input for a Check or a Save. st: { attrKey, baseMod, dc, adj, adjLabel, boons, banes, bbSource, favored, favoredLabel,
 * favoredWhy, doomed, doomedLabel, doomedWhy, mods: [{ id, name, boons, banes, favored, doomed, bb, match, naWhy, predicate, text, where, lasts, info }],
 * notices: [{ text, why }], showOdds }.
 */
export function checkInput(st) {
  const chips = [];
  // what the roll was asked with: Doomed (Unconscious) and Favored with their reason; the card's Boons, Banes and Modifier
  if (st.doomed) chips.push({ id: "def:doom", scope: "shared", row: "banes", kind: "doom", n: 1, label: stateName(st.doomedLabel) || "Doomed", where: "on you", text: st.doomedWhy ?? "", start: "on" });
  if (st.favored) chips.push({ id: "def:fav", scope: "shared", row: "boons", kind: "fav", n: 1, label: stateName(st.favoredLabel) || "Favored", text: st.favoredWhy ?? "", start: "on" });
  if (Number(st.boons) > 0) chips.push({ id: "def:boon", scope: "shared", row: "boons", kind: "boon", n: Number(st.boons), label: st.bbSource || "The card", start: "on" });
  if (Number(st.banes) > 0) chips.push({ id: "def:bane", scope: "shared", row: "banes", kind: "bane", n: Number(st.banes), label: st.bbSource || "The card", start: "on" });
  const adj = Math.trunc(Number(st.adj) || 0);
  if (adj) chips.push({ id: "def:adj", scope: "shared", row: "flat", kind: adj > 0 ? "plus" : "minus", n: Math.abs(adj), label: st.adjLabel || "The card", srcName: st.adjLabel || "The card", start: "on" });
  // P1b (C2): a vs: Check against two creatures or more is split (checkSplit): each creature its own DC, and a creature's rules in its own scope
  const split = checkSplit(st), creatures = split ? splitCreatures(st) : null;
  for (const m of st.mods ?? []) {
    if (m.info || !(m.boons || m.banes || m.favored || m.doomed)) continue;
    const [kind, n] = kindOf(m);
    chips.push({ id: m.id, fx: m.id, scope: split ? RD.scopeOfId(m.id, creatures) : "shared", row: kind === "boon" || kind === "fav" ? "boons" : "banes", kind, n, bb: m.bb ?? "", label: m.name, start: m.match === false ? "na" : boonsAuto() ? "on" : "off",
      force: m.match === false, why: m.naWhy || m.predicate || "", text: m.text ?? "", where: m.where ?? "", lasts: m.lasts ?? "" });
  }
  // v0.0.854 (book, Chapter 2, Willing and Unwilling: "a Save or a Check that you want to fail is Doomed", chosen before the dice): off until ticked
  if (!st.noFail) chips.push({ id: "def:fail", scope: "shared", row: "banes", kind: "doom", n: 1, label: "I want to fail", start: "off" });
  return { name: st.heading ?? "", roll: { mod: Number(st.baseMod) || 0, name: TWOD12.attributes?.[st.attrKey] ?? "Modifier" }, chips, multi: split, showOdds: st.showOdds ?? showOddsEnabled(),
    creatures: creatures ?? [{ uuid: "none", name: "", def: "DC", dc: Math.max(1, Math.trunc(Number(st.dc) || 13)) }], versions: [{ ap: 0, traits: [], meta: {}, tiers: {} }] };
}
/** Pure (P1b): a Check against each of two creatures or more (vs: with st.vs.each): one roll, each creature's own DC, rules and Tier. */
export const checkSplit = st => (st?.vs?.each?.length ?? 0) > 1;
/** Pure (P1b, C2): the split Check's creatures as the roll dialog's: its uuid, name, picture and its "<Attribute> DC". */
export const splitCreatures = st => (st.vs.each ?? []).map(e => ({ uuid: e.uuid, name: e.name, img: e.img ?? "", def: `${TWOD12.attributes?.[st.vs.attr] ?? TWOD12.attributes?.[st.attrKey] ?? ""} DC`.trim(), dc: Math.max(1, Math.trunc(Number(e.dc) || 13)) }));
/** The window's state on top of the roll dialog's (rolldlg newState), "The roll" open at first (Lucas: "Open at first, different from the other dialog"). */
export function checkState(st) {
  const rst = RD.newState(checkInput(st));
  rst.noTargetDc = Math.max(1, Math.trunc(Number(st.dc) || 13));
  rst.rollMode = st.rollMode ?? "publicroll";
  return rst;
}
const sgnSp = n => (n < 0 ? `− ${-n}` : `+ ${n}`);
/** Pure (Ch. 18 Routine): 11 + total >= DC, not Doomed, and not a Skill Talent Check. */
export function canTakeRoutine({ total = 0, dc = 13, doomed = false, isSkillTalent = false } = {}) {
  return !doomed && !isSkillTalent && (11 + (Number(total) || 0) >= (Number(dc) || 13));
}
/** Pure (P1b; Lucas, 2026-12-16, "Build mockup B"): one creature's row of a split Check: its name (a click opens its add row and lines), what counts
 *  on it alone as words, its DC, its ×; under it its dice, its total and the short Tier bar. Its open state: rst.fold["ckc:<uuid>"]. */
function splitRowHtml(inp, rst, c) {
  const k = RD.creatureCalc(inp, rst, c.uuid), s = RD.sumTerms(inp, rst, c.uuid), open = !!rst.fold?.[`ckc:${c.uuid}`];
  const shared = RD.chipsOf(inp, rst, "shared"), mine = RD.chipsOf(inp, rst, c.uuid), less = RD.lessOf([...shared, ...mine], rst);
  const lines = mine.map(x => ({ ...RD.lineOf(x, rst, less), more: !!rst.more?.[x.id] }));
  const counted = lines.filter(l => l.state === "on" || l.state === "less" || l.state === "fixed");
  const own = counted.map(l => `<span class="ckm-own1"><span class="rd-amt ${l.cls}">${esc(l.amount)}</span> ${esc(l.name)}</span>`).join("") || `<span class="ckm-none">nothing of its own</span>`;
  const diceW = k.cancel || !k.state ? (RD.anyThree(inp, rst) ? "First 2d12" : "2d12") : k.state === "doomed" ? "3d12, two lowest" : "3d12, two highest";
  const sum = `<span class="ckm-sum"><span class="ckm-dice">${diceW}</span> <b>${sgnSp(s.total)}</b></span>`;
  const body = open ? `<div class="ckm-more">${RD.addRowHtml(RD.addRow(rst, c.uuid, ["boon", "bane", "fav", "doom"]))}${lines.map(RD.lineHtml).join("")}</div>` : "";
  const head = `<button type="button" class="ckm-h" data-act="grp" data-key="ckc:${esc(c.uuid)}" aria-expanded="${open}" aria-label="${esc(c.name)}: ${open ? "hide" : "show"} its lines">${RD.rdChevSvg}${RD.cImg(c)}<b>${esc(c.name)}</b></button>`;
  const rm = `<button type="button" class="rd-cx rm" data-act="rmc" data-id="${esc(c.uuid)}" aria-label="Remove ${esc(c.name)} from the roll">×</button>`;
  return `<div class="ckm-row${open ? " open" : ""}"><div class="ckm-top">${head}<span class="ckm-own">${own}</span><span class="ckm-dc">${esc(c.def)} ${c.dc}</span>${rm}</div><div class="ckm-res">${sum}${RD.ladderHtml(c.dc, false, null, true)}</div>${body}</div>`;
}
/** Pure (P1b, C3): a split Check's "Each creature" list (mockup B). */
export function splitListHtml(inp, rst) {
  const live = RD.liveCreatures(inp, rst);
  const rows = live.length ? live.map(c => splitRowHtml(inp, rst, c)).join("") : `<div class="rd-lnone">No creature left: Target them again.</div>`;
  return `<div class="ckm"><div class="ckm-head"><b>Each creature</b><span>their own DC, lines and Tier</span></div>${rows}</div>`;
}
/** Pure: the window's HTML. */
export function checkRollHtml(st, rst = checkState(st)) {
  const inp = checkInput(st), attr = TWOD12.attributes?.[st.attrKey] ?? "";
  if (inp.multi) return splitRollHtml(st, rst, inp, attr);
  const dc = RD.liveCreatures(inp, rst)[0]?.dc ?? 13;
  // the card part: the name line with the roller at its right, "Against" (a DC from creatures), the Tiers (a Save with Tier texts)
  const who = `<span class="ckd-who">${st.actorImg ? `<img class="rd-cimg" src="${esc(st.actorImg)}" alt="">` : ""}${esc(st.actorName ?? "")}</span>`;
  // v0.0.751 (vs:<attribute>): the DC of another Attribute (st.vs.attr), each creature's own (st.vs.each: one roll, a Tier for each)
  const vsA = TWOD12.attributes?.[st.vs?.attr] ?? attr;
  const vs = st.vs?.names ? `<div class="rdc-l"><b>Against</b><span>${esc(st.vs.names)}: ${st.vs.count > 1 ? (st.vs.each ? `each one's ${esc(vsA)} DC` : `the highest ${esc(vsA)} DC`) : `${esc(vsA)} DC`}${st.vs.banes ? `, 1 Bane per creature past the first` : ""}</span></div>` : "";
  const tiers = st.tiers && [1, 2, 3].some(n => String(st.tiers[`t${n}`] ?? "").trim()) ? `<div class="rdc-tiers">${[1, 2, 3].map(n => `<div class="rdc-l rdc-tier t${n}"><b>Tier ${n}</b><span>${highlightText(esc(saveTierWords(st.tiers[`t${n}`])))}</span></div>`).join("")}</div>` : "";
  const card = `<div class="rd-card${vs || tiers ? "" : " bare"}"><div class="rdc-head${wash(st.attrKey)}"><h1 class="rd-name">${esc(st.heading || st.title || "")}</h1>${who}</div>${vs}${tiers}</div>`;
  // "The roll": the fixed row, a line a source (Effects, what the roll was asked with), the notices, the notes
  const all = RD.chipsOf(inp, rst, "shared"), less = RD.lessOf(all, rst), k = RD.creatureCalc(inp, rst, "none");
  const notes = (st.notes ?? []).map((n, i) => ({ id: `cknote:${i}`, state: "note", amount: "Note", cls: "", name: n.title, where: n.title !== n.name && n.name ? n.name : "", lasts: "", text: n.text ?? "" }));
  const notices = (st.notices ?? []).map((n, i) => ({ id: `ckinfo:${i}`, state: "fixed", amount: "", cls: "", name: n.text, where: "", lasts: "", text: n.why ?? "" }));
  const lines = [...all.filter(c => !c.manual).map(c => ({ ...RD.lineOf(c, rst, less), more: !!rst.more?.[c.id] })), ...notices, ...notes.map(l => ({ ...l, more: !!rst.more?.[l.id] }))];
  const open = !rst.fold?.["ck:roll"];
  const dice = k.cancel || !k.state ? "2d12" : "3d12";
  const fold = `${RD.bbShort(k)}${notes.length ? `, ${notes.length === 1 ? "note" : "notes"}: ${notes.map(n => n.name).join(", ")}` : ""}`;
  const head = `<button type="button" class="rd-gh" data-act="grp" data-key="ck:roll" aria-expanded="${open}">${RD.rdChevSvg}<b>The roll</b><span class="rd-gd">${esc(open ? `${dice} ${sgnSp(Number(st.baseMod) || 0)} ${attr}` : `· ${fold}`)}</span></button>`;
  const body = open ? `${RD.addRowHtml(RD.addRow(rst, "shared", ["boon", "bane", "fav", "doom", "plus", "minus"]))}${lines.map(RD.lineHtml).join("")}` : "";
  const ledger = `<section class="rd-roll rd-ledger"><div class="rd-grp${open ? " open" : ""}">${head}${body}</div></section>`;
  // the result box: the sum row (the DC a field in its last term) and the Tier bar; the bar: the roll mode, Target, what is rolled, Roll
  const res = RD.resultHtml(inp, rst, {});
  const modes = (st.rollModes ?? []).length ? `<select class="rd-mode" data-field="rollMode" aria-label="Roll mode">${st.rollModes.map(([v, l]) => `<option value="${esc(v)}"${v === rst.rollMode ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>` : "";
  const tgt = st.canTarget ? `<button type="button" class="rd-tgtbtn" data-act="targetmode" aria-label="Retarget selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i> Target</button>` : "";
  const routineOk = !!st.allowRoutine && canTakeRoutine({ total: k.total ?? ((Number(st.baseMod) || 0) + (Number(st.adj) || 0) + (Number(k.net) || 0)), dc, doomed: k.state === "doom" && !k.cancel, isSkillTalent: !!st.isSkillTalent });
  const routineBtn = routineOk ? `<button type="button" class="rd-tgtbtn" data-act="routine" aria-label="11 + total ≥ DC: succeed with Tier 2 without rolling (Ch. 18)">Routine (Tier 2)</button>` : "";
  // v0.0.865 (Lucas, 2026-12-19): the bar's "One roll against DC N" is gone (the sum row says it)
  const bar = `<footer class="rd-bar">${modes}${tgt}<span class="rd-bar-act">${routineBtn}<button type="button" class="rd-go" data-act="roll">Roll</button></span></footer>`;
  return `<div class="rd-body rd-cardbody">${card}${ledger}${res}</div>${bar}`;
}
/** Pure (P1b, C3; mockup B): the window of a split Check: the card part, "The roll" (yours, on every creature), the "Each creature" list, the bar
 *  (roll mode, Target, "3d12, one roll for 3 creatures", Roll). No DC field (each creature's DC is its own), no result box, no Routine button. */
function splitRollHtml(st, rst, inp, attr) {
  const who = `<span class="ckd-who">${st.actorImg ? `<img class="rd-cimg" src="${esc(st.actorImg)}" alt="">` : ""}${esc(st.actorName ?? "")}</span>`;
  const vsA = TWOD12.attributes?.[st.vs?.attr] ?? attr, live = RD.liveCreatures(inp, rst);
  const card = `<div class="rd-card"><div class="rdc-head${wash(st.attrKey)}"><h1 class="rd-name">${esc(st.heading || st.title || "")}</h1>${who}</div><div class="rdc-l"><b>Against</b><span>${esc(live.map(c => c.name).join(", "))}: each one's ${esc(vsA)} DC</span></div></div>`;
  const all = RD.chipsOf(inp, rst, "shared"), less = RD.lessOf(all, rst), t = RD.tally(all, rst), k = { ...t, ...RD.bbState(t), bbAdd: RD.bbState(t).add };
  const notes = (st.notes ?? []).map((n, i) => ({ id: `cknote:${i}`, state: "note", amount: "Note", cls: "", name: n.title, where: n.title !== n.name && n.name ? n.name : "", lasts: "", text: n.text ?? "" }));
  const notices = (st.notices ?? []).map((n, i) => ({ id: `ckinfo:${i}`, state: "fixed", amount: "", cls: "", name: n.text, where: "", lasts: "", text: n.why ?? "" }));
  const lines = [...all.filter(c => !c.manual).map(c => ({ ...RD.lineOf(c, rst, less), more: !!rst.more?.[c.id] })), ...notices, ...notes.map(l => ({ ...l, more: !!rst.more?.[l.id] }))];
  const open = !rst.fold?.["ck:roll"], dice = RD.anyThree(inp, rst) ? "3d12" : "2d12";
  const head = `<button type="button" class="rd-gh" data-act="grp" data-key="ck:roll" aria-expanded="${open}">${RD.rdChevSvg}<b>The roll</b><span class="rd-gd">${esc(open ? `${dice} ${sgnSp(Number(st.baseMod) || 0)} ${attr}, on every creature` : `· on every creature: ${RD.bbShort(k)}`)}</span></button>`;
  // mockup B (as the roll dialog's several targets): Favored and Doomed by hand are each creature's, in its own row; "The roll" adds Boons, Banes, +1, −1
  const body = open ? `${RD.addRowHtml(RD.addRow(rst, "shared", ["boon", "bane", "plus", "minus"]))}${lines.map(RD.lineHtml).join("")}` : "";
  const ledger = `<section class="rd-roll rd-ledger"><div class="rd-grp${open ? " open" : ""}">${head}${body}</div></section>`;
  const modes = (st.rollModes ?? []).length ? `<select class="rd-mode" data-field="rollMode" aria-label="Roll mode">${st.rollModes.map(([v, l]) => `<option value="${esc(v)}"${v === rst.rollMode ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>` : "";
  const tgt = st.canTarget ? `<button type="button" class="rd-tgtbtn" data-act="targetmode" aria-label="Retarget selected tokens"><i class="fa-solid fa-crosshairs" aria-hidden="true"></i> Target</button>` : "";
  const liveW = `<span class="rd-foot-live" role="status">${dice}, one roll for <b>${live.length} ${live.length === 1 ? "creature" : "creatures"}</b></span>`;
  const bar = `<footer class="rd-bar">${modes}${tgt}${liveW}<span class="rd-bar-act"><button type="button" class="rd-go" data-act="roll"${live.length ? "" : " disabled"}>Roll</button></span></footer>`;
  return `<div class="rd-body rd-cardbody">${card}${ledger}${splitListHtml(inp, rst)}</div>${bar}`;
}
/** Pure: what the window answers (askRoll's result as before, and the roll mode, vs, extraMods). */
export function checkResult(st, rst) {
  if (checkSplit(st)) return splitResult(st, rst);
  const inp = checkInput(st), all = RD.chipsOf(inp, rst, "shared"), on = id => { const c = all.find(x => x.id === id); return !!c && RD.chipOn(c, rst); };
  const man = rst.manual?.shared ?? {}, adj = Math.trunc(Number(st.adj) || 0);
  const mod = (Number(man.plus) || 0) - (Number(man.minus) || 0) + (on("def:adj") ? adj : 0);
  return {
    dc: String(RD.liveCreatures(inp, rst)[0]?.dc ?? 13),
    mod: String(mod),
    boons: String((Number(man.boon) || 0) + (on("def:boon") ? Number(st.boons) || 0 : 0)),
    banes: String((Number(man.bane) || 0) + (on("def:bane") ? Number(st.banes) || 0 : 0)),
    ...(man.fav || on("def:fav") ? { favored: "on" } : {}),
    ...(man.doom || on("def:doom") ? { doomed: "on" } : {}),
    ...(st.adjLabel && on("def:adj") ? { adjLabel: st.adjLabel, adjDefault: String(adj) } : {}),
    fx: all.filter(c => c.fx && RD.chipOn(c, rst)).map(c => c.fx),
    bonusOn: [], removed: [], rollMode: rst.rollMode, vs: st.vs ?? null, extraMods: (st.mods ?? []).filter(m => String(m.id).startsWith("syn:"))
  };
}

/**
 * Pure (P1b, C4): a split Check's answer: what is yours (shared) as checkResult's, plus each creature's own (perTarget: its Favored / Doomed, its
 * Boons, Banes and flat number added by hand), every chip that is on (yours and each creature's: fx), the creatures taken out (removed) and the
 * creatures left (vs.each). No DC: each creature's is its own.
 */
export function splitResult(st, rst) {
  const inp = checkInput(st), live = RD.liveCreatures(inp, rst), shared = RD.chipsOf(inp, rst, "shared");
  const on = id => { const c = shared.find(x => x.id === id); return !!c && RD.chipOn(c, rst); };
  const man = rst.manual?.shared ?? {}, adj = Math.trunc(Number(st.adj) || 0);
  const mine = c => RD.chipsOf(inp, rst, c.uuid), byHand = (list, k) => list.filter(x => x.manual && x.kind === k && RD.chipOn(x, rst)).reduce((a, x) => a + x.n, 0);
  const perTarget = {};
  for (const c of live) { const own = mine(c), t = RD.tally(own, rst); perTarget[c.uuid] = { favored: !!t.fav, doomed: !!t.doom, boons: byHand(own, "boon"), banes: byHand(own, "bane"), flat: Number(t.flat) || 0 }; }
  const keep = new Set(live.map(c => c.uuid));
  return {
    dc: "", mod: String((Number(man.plus) || 0) - (Number(man.minus) || 0) + (on("def:adj") ? adj : 0)),
    boons: String((Number(man.boon) || 0) + (on("def:boon") ? Number(st.boons) || 0 : 0)),
    banes: String((Number(man.bane) || 0) + (on("def:bane") ? Number(st.banes) || 0 : 0)),
    ...(man.fav || on("def:fav") ? { favored: "on" } : {}),
    ...(man.doom || on("def:doom") ? { doomed: "on" } : {}),
    ...(st.adjLabel && on("def:adj") ? { adjLabel: st.adjLabel, adjDefault: String(adj) } : {}),
    fx: [...new Set([...shared, ...live.flatMap(mine)].filter(c => c.fx && RD.chipOn(c, rst)).map(c => c.fx))],
    bonusOn: [], removed: [...(rst.removed ?? [])], perTarget, rollMode: rst.rollMode,
    vs: { ...st.vs, each: st.vs.each.filter(e => keep.has(e.uuid)), names: st.vs.each.filter(e => keep.has(e.uuid)).map(e => e.name).join(", "), count: keep.size },
    extraMods: (st.mods ?? []).filter(m => String(m.id).startsWith("syn:"))
  };
}

/** A selector for the focused control, to give the focus back after a redraw. */
const keyOf = el => {
  const b = el.closest("[data-act], [data-field], [data-more]");
  if (!b) return "";
  return ["data-act", "data-id", "data-k", "data-key", "data-field", "data-more"].filter(k => b.hasAttribute(k)).map(k => `[${k}="${CSS.escape(b.getAttribute(k))}"]`).join("");
};

export class CheckRollWindow extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = { classes: ["twod12", "rolldlg", "ckd"], window: { resizable: true }, position: { width: 520, height: "auto" } };

  constructor(st, resolve) {
    super({ window: { title: st.title } });
    this.st = st; this.rst = checkState(st); this.resolve = resolve; this.done = false;
  }

  async _renderHTML() {
    const div = document.createElement("div");
    div.className = "rd";
    div.innerHTML = checkRollHtml(this.st, this.rst);
    return div;
  }

  _replaceHTML(result, content) {
    const key = document.activeElement && content.contains(document.activeElement) ? keyOf(document.activeElement) : "";
    content.replaceChildren(result);
    // a description taller than its 2 lines fades with "more" and opens on a click (rollwindow.mjs's way)
    for (const d of content.querySelectorAll(".rd-l2")) {
      const open = d.classList.contains("open"), inner = d.firstElementChild, cut = !open && inner.scrollHeight > inner.clientHeight + 1;
      d.classList.toggle("cut", cut);
      if (cut || open) { d.setAttribute("role", "button"); d.tabIndex = 0; d.setAttribute("aria-expanded", String(open)); }
    }
    if (key) content.querySelector(key)?.focus({ preventScroll: true });
  }

  _chip(id) { const inp = checkInput(this.st); return [{ uuid: "shared" }, ...(inp.multi ? inp.creatures : [])].flatMap(c => RD.chipsOf(inp, this.rst, c.uuid)).find(c => c.id === id); }

  async _retarget() {
    // Lucas (2026-12-04, question 9: "Yes, it need a target"): the creatures targeted now give the DC and the Banes again (inline.mjs targetsCheckDc)
    const { mods, ...r } = (await this.st.retarget?.()) ?? {};
    this.st.vs = r?.names ? r : null;
    // P1b (C5): the creatures now are the roll's again: none removed, and what was added by hand for a creature that left goes with it
    const now = new Set((this.st.vs?.each ?? []).map(e => e.uuid));
    this.rst.removed = [];
    for (const k of Object.keys(this.rst.manual ?? {})) if (k !== "shared" && !now.has(k)) delete this.rst.manual[k];
    this.rst.noTargetDc = r?.dc ?? this.st.baseDc ?? this.rst.noTargetDc;
    // v0.0.771 (P1, C6): the caller rebuilt the list for the creatures now (their rules on rolls against them); else only the "second creature" Bane moves
    this.st.mods = Array.isArray(mods) ? mods : [...(this.st.mods ?? []).filter(m => m.id !== "syn:vs"), ...(r?.banes ? [{ id: "syn:vs", name: r.banes === 1 ? "A second creature" : `${r.banes} more creatures`, boons: 0, banes: r.banes, match: true, where: this.st.heading ?? "", text: "" }] : [])];
    this.render();
  }

  _submit(routine = false) {
    if (this.done) return;
    if (checkSplit(this.st) && !RD.liveCreatures(checkInput(this.st), this.rst).length) return;   // P1b: every creature taken out: nothing to roll against
    this.done = true;
    this.resolve({ ...checkResult(this.st, this.rst), ...(routine ? { routine: true } : {}) });
    return this.close();
  }

  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    const el = this.element, rst = this.rst;
    el.addEventListener("click", ev => {
      const lt = RD.lineTarget(ev.target), more = lt?.more != null ? { dataset: { more: lt.more } } : null;   // v0.0.654: the whole line switches
      if (more) { ev.preventDefault(); rst.more ??= {}; rst.more[more.dataset.more] = !rst.more[more.dataset.more]; return this.render(); }
      const b = lt?.btn ?? ev.target.closest("button[data-act]");
      if (!b || b.disabled) return;
      ev.preventDefault();
      const a = b.dataset.act;
      if (a === "roll") return this._submit(false);
      if (a === "routine") return this._submit(true);
      if (a === "targetmode") return this._retarget();
      const sc = b.dataset.scope || "shared";   // P1b: a creature's own add row (its open row in a split Check)
      if (a === "quick") RD.addManual(rst, sc, b.dataset.k);
      else if (a === "unq") RD.stepManual(rst, sc, b.dataset.k);
      else if (a === "qtog") { if (rst.manual?.[sc]?.[b.dataset.k]) RD.removeManual(rst, sc, b.dataset.k); else RD.addManual(rst, sc, b.dataset.k); }
      else if (a === "rmc") { rst.removed = [...new Set([...(rst.removed ?? []), b.dataset.id])]; }
      else if (a === "grp") rst.fold[b.dataset.key] = !rst.fold[b.dataset.key];
      else if (a === "chip") RD.toggleChip(rst, this._chip(b.dataset.id));
      else return;
      this.render();
    });
    el.addEventListener("contextmenu", ev => {
      const qb = ev.target.closest('button[data-act="quick"]');   // a right-click on Boon or Bane takes one away, as "−" does
      if (!qb) return;
      ev.preventDefault(); RD.stepManual(rst, qb.dataset.scope || "shared", qb.dataset.k); this.render();
    });
    el.addEventListener("change", ev => {
      const f = ev.target.closest("[data-field]");
      if (!f) return;
      if (f.dataset.field === "noTargetDc") { const v = Math.trunc(Number(f.value)); if (v > 0) rst.noTargetDc = v; return this.render(); }
      rst[f.dataset.field] = f.value;
    });
    el.addEventListener("keydown", ev => {
      const mk = ev.target.closest?.(".rd-l2[role=button]");
      if (mk && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); rst.more ??= {}; rst.more[mk.dataset.more] = !rst.more[mk.dataset.more]; return this.render(); }
      if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); return this.close(); }
      if (ev.key === "Enter" && !ev.target.closest?.("button, select")) {
        ev.preventDefault();
        const f = ev.target.closest?.('[data-field="noTargetDc"]'); if (f) { const v = Math.trunc(Number(f.value)); if (v > 0) rst.noTargetDc = v; }
        return this._submit();
      }
    });
    setTimeout(() => this.element?.querySelector(".rd-go")?.focus({ preventScroll: true }), 0);
  }

  async close(options) {
    if (!this.done) { this.done = true; this.resolve(null); }
    return super.close(options);
  }
}

export function openCheckRoll(opts) {
  return new Promise(resolve => new CheckRollWindow(opts, resolve).render({ force: true }));
}
