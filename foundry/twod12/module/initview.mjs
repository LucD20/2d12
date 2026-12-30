// The Initiative windows' HTML, from initmodel.mjs. Pure (the tests load it). v0.1.12 (Lucas: "useful but too big, and for new players might be confusing", then
// "Build A short list"; the mockup foundry/mockups/init-window, design A): one short row per creature or squad, its settings under it on a click; Build Squad's
// bar; the players' window. Every control is a button or a select with data-act (initwindow.mjs reads the clicks). No hover texts.
//   data-ids: the creatures an element stands for (initmap.mjs lights them on the map). data-set: the creatures its settings change.
import { ATTRS, ATTR_NAMES, SIDES, sideOf, whoOf, attrOf, isRolled, goesLast, rollOf, sgn, count, squadsOf, unitsOf, unitOf, alike, nameOf, nameText, cannot, canPair, warnsOf, marksOf, ownCheck, planOf, sayOf, restOf } from "./initmodel.mjs";
import { MINION_SQUAD } from "./roundrules.mjs";
import { esc } from "./util.mjs";

const PATHS = { chev: "M4 6l4 4 4-4", x: "M4 4l8 8M12 4l-8 8", warn: "M8 2.5 14.5 13.5H1.5zM8 6.5v3.5M8 12v.01", squad: "M5.5 7.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM10.8 7.5a2.2 2.2 0 1 0 0-4.4M1.8 13c0-2.2 1.6-3.6 3.7-3.6S9.2 10.8 9.2 13M11.2 9.5c1.8.2 3 1.5 3 3.5", undo: "M3.5 8a4.5 4.5 0 1 0 1.3-3.2M3.5 3v3h3" };
const ic = k => `<svg class="ix-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="${PATHS[k]}"/></svg>`;
const idsOf = ms => esc(ms.map(m => m.id).join(","));
const pressed = on => `aria-pressed="${on ? "true" : "false"}"`;
const face = (c, cls = "") => `<img class="iw-pic ix-pic${cls ? ` ${cls}` : ""}" src="${esc(c.img || "icons/svg/mystery-man.svg")}" alt="">`;
const btn = (act, label, { v = "", cls = "iw-btn2", off = false, ico = "" } = {}) => `<button type="button" class="${cls}" data-act="${act}"${v ? ` data-v="${esc(v)}"` : ""}${off ? " disabled" : ""}>${ico ? ic(ico) : ""}${esc(label)}</button>`;
/** A place in a squad: "1st", "2nd"... */
export const ordinal = n => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const then = '<span class="ix-then">then</span>';
function nameHtml(ms) {
  const n = nameOf(ms);
  if (n.names) return `<span class="ix-nm">${n.names.map(x => `<span data-ids="${esc(x.id)}">${esc(x.n)}</span>`).join(then)}</span>`;
  return `<span class="ix-nm">${esc(n.root)}</span>${n.nums.length ? `<span class="ix-nos">${n.nums.map(x => `<span class="ix-no" data-ids="${esc(x.id)}">${esc(x.n)}</span>`).join(then)}</span>` : ""}`;
}

/* ---------------------------------------------------------------- a creature's settings */

const canSquad = xs => xs.filter(c => !cannot(c)).length > 1;
const field = (label, html, cls) => `<div class="ix-f ${cls}">${label ? `<span class="ix-l">${label}</span>` : ""}${html}</div>`;
const seg = (act, opts, cls = "") => `<div class="iw-seg${cls}">${opts.map(([v, label, on, extra = ""]) => `<button type="button" data-act="${act}"${v ? ` data-v="${esc(v)}"` : ""} ${pressed(on)}${extra}>${esc(label)}</button>`).join("")}</div>`;

/** Every setting of the unit a creature is in (scope "one"), or of all the creatures alike ("all"). */
export function settingsHtml(list, call, id, scope = "one") {
  const unit = unitOf(list, id), c = unit[0];
  if (!c) return "";
  const kin = alike(list, c), wide = kin.length > unit.length, all = scope === "all" && wide, ms = all ? kin : unit, r = rollOf(c, call), sq = unit.length > 1;
  const box = html => `<div class="ix-set" data-set="${idsOf(ms)}">${html}</div>`;
  const side = field("Side", `<select class="iw-sel ix-side" data-act="side" aria-label="Side of ${esc(nameText(unit))}">${SIDES.map(s => `<option value="${s.key}"${s.key === sideOf(c) ? " selected" : ""}>${s.name}</option>`).join("")}</select>`, "f-side");
  const last = field("", seg("last", [["", "Goes Last", goesLast(c)]]), "f-last");
  if (isRolled(c)) return box(`${field("Result", `<span class="iw-res">${esc(c.rolled)}</span><span class="ix-t">with ${ATTR_NAMES[c.rolledAttr] ?? ATTR_NAMES[attrOf(c, call)]}${c.rolledBy && c.rolledBy !== "GM" ? `, by ${esc(c.rolledBy)}` : ""}</span>${btn("reroll", "Reroll")}`, "f-res")}${side}`);
  if (goesLast(c)) return box(`${last}<p class="ix-t f-note">No roll: placed after everyone${c.dying ? `, because ${esc(c.name)} is ${esc(c.dying)}` : ""}.</p>${side}`);
  const same = g => ms.every(x => g(x) === g(ms[0]));
  const toggle = (k, label) => { const on = ms.every(x => x.set?.[k] || x.fx?.[k]), locked = ms.every(x => x.fx?.[k]); return `<button type="button" class="iw-tg ${k}${on ? " on" : ""}" data-act="${k}" ${pressed(on)}${locked ? " disabled" : ""}>${label}</button>`; };
  const step = (k, word) => {
    const total = x => (Number(x.fx?.[k]) || 0) + (Number(x.set?.[k]) || 0), n = same(total) ? total(ms[0]) : "·";
    return field(`${word}s`, `<div class="iw-step ${k}${n ? " on" : ""}"><button type="button" data-act="${k}-" aria-label="One ${word} less"${ms.some(x => Number(x.set?.[k]) > 0) ? "" : " disabled"}>&minus;</button><span>${n}</span><button type="button" data-act="${k}+" aria-label="One ${word} more">+</button></div>`, `f-${k}`);
  };
  const attr = same(x => attrOf(x, call)) ? attrOf(ms[0], call) : "", who = same(whoOf) ? whoOf(ms[0]) : "";
  const check = field("Check", seg("attr", ATTRS.map(a => [a, `${ATTR_NAMES[a]} ${sgn(Number(c.mods?.[a]) || 0)}`, a === attr])), "f-check");
  const roll = field("Roll", `<div class="iw-seg tg">${toggle("fav", "Favored")}${toggle("doom", "Doomed")}</div>`, "f-roll");
  const rolls = field("Rolled by", seg("who", [["gm", "GM", who === "gm"], ["wait", c.pc ? c.owner || "Player" : "Wait", who === "wait"]]), "f-who");
  const notes = [r.favored && r.doomed ? "Favored and Doomed together are a normal roll." : "",
    ...unit.flatMap(m => (m.fx?.chips ?? []).map(t => `${sq ? `${m.num || m.name}: ` : ""}${t} is counted already.`)),
    !c.pc && who === "wait" ? "Wait: Roll skips this creature for now." : ""].filter(Boolean);
  const squad = sideOf(c) === "friendly" ? "" : field("Squad", sq
    ? `<span class="ix-mem">${unit.map((m, i) => `<span class="ix-m" data-ids="${esc(m.id)}"><span class="ix-ord">${ordinal(i + 1)}</span><span>${esc(m.num && nameOf(unit).root ? m.num : m.name)}</span><button type="button" data-act="sqRemove" data-v="${esc(m.id)}" aria-label="Take ${esc(m.name)} out of the squad">${ic("x")}</button></span>`).join("")}</span>${btn("swap", "Swap", { v: c.id })}${btn("add", "Add", { v: c.id })}${btn("ungroup", "Ungroup", { v: c.id })}`
    : `<span class="ix-t">none</span>${canSquad(list.filter(x => sideOf(x) === sideOf(c))) ? btn("partner", "Pick Partner", { v: c.id }) : ""}`, "f-squad");
  const change = wide ? field("Change", `<div class="iw-seg"><button type="button" data-act="scope" data-v="one" ${pressed(!all)}>${sq ? "This squad" : "This one"}</button><button type="button" data-act="scope" data-v="all" data-ids="${idsOf(kin)}" ${pressed(all)}>All ${kin.length}</button></div><span class="ix-t">${esc(c.base)}</span>`, "f-scope") : "";
  return box(`${check}${roll}${side}${step("boons", "Boon")}${step("banes", "Bane")}${rolls}${last}${change}${squad}${notes.length ? `<p class="ix-t f-note">${esc(notes.join(" "))}</p>` : ""}${warnsOf(unit).map(w => `<p class="ix-warn">${ic("warn")}<span>${esc(w)}.</span></p>`).join("")}`);
}

/* ---------------------------------------------------------------- the GM's window */

const checkText = (c, call) => `${ATTR_NAMES[attrOf(c, call)]} ${sgn(rollOf(c, call).mod)}`;
const marksHtml = (ms, call) => { const xs = marksOf(ms, call); return xs.length ? `<span class="ix-marks">${xs.map(m => `<span class="ix-mk${m.q ? " q" : ""}${m.w ? " w" : ""}">${m.w ? ic("warn") : ""}${esc(m.t)}</span>`).join("")}</span>` : ""; };
function rowHtml(ms, list, call, ui) {
  const c = ms[0], open = ms.some(m => m.id === ui.sel);
  const right = isRolled(c) ? `<span class="iw-res">${esc(c.rolled)}</span>` : goesLast(c) ? "" : `<span class="ix-ck${ownCheck(c, call) ? " own" : ""}">${checkText(c, call)}</span>`;
  return `<div class="ix-row${open ? " open" : ""}${isRolled(c) || goesLast(c) ? " done" : ""}" data-unit data-ids="${idsOf(ms)}"><button type="button" class="ix-line" data-act="sel" data-v="${esc(c.id)}" aria-expanded="${open}"><span class="ix-pics">${ms.map(m => face(m)).join("")}</span><span class="ix-who">${nameHtml(ms)}${marksHtml(ms, call)}</span>${right}${ic("chev")}</button>${open ? settingsHtml(list, call, ui.sel, ui.scope) : ""}</div>`;
}
/** The GM's window: what Roll will do, the Check for everyone, a row per creature or squad by side, Roll. */
export function gmHtml(list, call, ui = {}) {
  list = list ?? []; call = { attr: ATTRS.includes(call?.attr) ? call.attr : "instinct" };
  const p = planOf(list, call), foes = list.filter(c => sideOf(c) !== "friendly");
  const squadTools = () => (canSquad(foes) ? `${btn("build", "Build Squad", { ico: "squad", cls: "iw-btn2 ix-main" })}${foes.some(canPair) ? btn("auto", "Auto-Squad") : ""}${btn("ungroupAll", "Ungroup All", { off: !squadsOf(foes).some(ms => !isRolled(ms[0])) })}` : "");
  let placed = false;   // the squads' buttons serve every side but the Heroes': on the first one's header
  const sides = SIDES.map(s => {
    const xs = list.filter(c => sideOf(c) === s.key);
    if (!xs.length) return "";
    const heroes = s.key === "friendly", shut = !!ui.shut?.[s.key], tools = heroes ? (p.theirs.length ? btn("gmAll", "GM Rolls All") : "") : placed ? "" : squadTools();
    if (!heroes) placed = true;
    return `<section class="iw-sec ix-sec"><div class="iw-sh iw-s-${s.key} ix-sh"><button type="button" class="iw-shfold" data-act="fold" data-v="${s.key}" aria-expanded="${!shut}">${ic("chev")}<b>${s.name}</b><span>${xs.length}</span></button><span class="ix-tools">${tools}</span></div>${shut ? "" : unitsOf(xs).map(ms => rowHtml(ms, list, call, ui)).join("")}</section>`;
  }).join("");
  const everyone = `<div class="iw-seg ix-call" role="group" aria-label="Check for everyone">${ATTRS.map(a => `<button type="button" data-act="call" data-v="${a}" ${pressed(a === call.attr)}>${ATTR_NAMES[a]}</button>`).join("")}</div>`;
  const foot = `<footer class="iw-foot ix-foot"><p class="ix-ties">Ties: higher Modifier, then the Heroes</p><div class="ix-fb">${btn("cancel", "Cancel", { cls: "iw-btn2 big" })}<button type="button" class="iw-go" data-act="roll"${p.n ? "" : " disabled"}>${p.n ? `Roll ${p.n}` : p.theirs.length ? "Waiting" : "Roll"}</button></div></footer>`;
  return `<div class="iw ix ixA"><div class="ix-top"><p class="ix-say">${esc(sayOf(list, call))}</p><div class="ix-callrow"><span class="ix-l">Check for everyone</span>${everyone}</div></div><div class="iw-body ix-body">${sides}</div>${foot}</div>`;
}

/* ---------------------------------------------------------------- Build Squad's bar */

/** b: the building (initmodel.mjs startBuild). */
export function barHtml(b, list) {
  const by = id => list.find(c => c.id === id), membersOf = s => (s ?? []).map(by).filter(Boolean);
  const cur = b.open >= 0 ? membersOf(b.sqs[b.open]) : [], full = b.sqs.filter(s => s.length > 1), last = b.last >= 0 ? membersOf(b.sqs[b.last]) : [], rest = restOf(b, list), alone = rest.filter(c => !cur.includes(c)).length;
  const say = cur.length ? (cur.length >= MINION_SQUAD ? `Click a creature to add to ${esc(nameText(cur))}.` : `<b>${esc(cur[0].name)}</b> acts 1st. Click the creature that acts 2nd.`) : full.length ? "Click a creature to start another squad, or a member to replace it." : "Click the creature that acts 1st.";
  const warns = [...new Set(b.sqs.flatMap(s => warnsOf(membersOf(s))))], warn = t => `<span class="ix-warn">${ic("warn")}<span>${esc(t)}.</span></span>`;
  const note = b.msg ? warn(b.msg) : warns.length ? warn(warns.join(". ")) : last.length ? `<span class="ix-t">${esc(nameText(last))} joined. Shift and click adds a 3rd.</span>` : `<span class="ix-t">${count(full.length, "squad")}${alone ? `, ${count(alone, "Minion")} alone` : ""}.</span>`;
  return `<div class="ix-bl">${ic("squad")}<span class="lb-head"><b>Build Squad</b></span><span class="ix-bt">${say}</span></div><div class="ix-bn" aria-live="polite">${note}</div>
    <div class="ix-bb">${btn("bUndo", "Undo", { cls: "", ico: "undo", off: !b.hist.length })}${btn("bPair", "Pair the Rest", { cls: "", off: rest.length < 2 })}${btn("bClear", "Ungroup All", { cls: "", off: !b.sqs.length })}<span class="ix-sp"></span>${btn("bCancel", "Cancel", { cls: "" })}${btn("bDone", "Done", { cls: "lb-go" })}</div>`;
}

/* ---------------------------------------------------------------- the players' window */

/** Pure: what this player may see: hidden creatures and those out of their sight are left out (their own and their party stay); a name they may not read is
 *  "Creature", and those creatures are never counted together. */
export const forPlayer = list => (list ?? []).filter(c => !c.hidden && (c.mine || sideOf(c) === "friendly" || c.seen !== false)).map(c => (c.nameHidden ? { ...c, name: "Creature", root: "Creature", num: "", base: `Creature ${c.id}` } : c));
/** opts: { npcMode: "visible" | "afterStart" (the setting), started }. ui: { foes: the creatures in sight are unfolded }. */
export function playerHtml(list, call, opts = {}, ui = {}) {
  call = { attr: ATTRS.includes(call?.attr) ? call.attr : "instinct" };
  const vis = forPlayer(list), mine = vis.filter(c => c.mine);
  const card = c => {
    const r = rollOf(c, call), s = c.set ?? {}, odd = r.favored !== r.doomed, need = !isRolled(c) && !goesLast(c), why = [];
    if (ownCheck(c, call) && s.attrBy !== "player") why.push(`The GM asks you for ${/^[aeiou]/i.test(ATTR_NAMES[r.attr]) ? "an" : "a"} ${ATTR_NAMES[r.attr]} Check`);
    if (r.favored && r.doomed) why.push("Favored and Doomed together: a normal roll");
    else if (odd) why.push(`${r.favored ? "Favored" : "Doomed"}${(r.favored ? s.fav : s.doom) ? " by the GM" : ""}: roll 3d12 and keep the two ${r.favored ? "highest" : "lowest"}`);
    if (Number(s.boons) > 0) why.push(`${count(Number(s.boons), "Boon")} from the GM: +${s.boons}`);
    if (Number(s.banes) > 0) why.push(`${count(Number(s.banes), "Bane")} from the GM: −${s.banes}`);
    why.push(...(c.fx?.chips ?? []));
    // v0.1.30 (Lucas): the player picks the Attribute of their own roll, and the GM's row shows it; a Check the GM asked of this creature alone holds
    const pick = need && whoOf(c) === "wait" && !(ownCheck(c, call) && s.attrBy !== "player") ? `<div class="iw-seg ix-pat" role="group" aria-label="Attribute of ${esc(c.name)}">${ATTRS.map(a => `<button type="button" data-act="pattr" data-v="${esc(c.id)}:${a}" ${pressed(a === r.attr)}>${ATTR_NAMES[a]} ${sgn(Number(c.mods?.[a]) || 0)}</button>`).join("")}</div>` : "";
    const act = isRolled(c) ? `<div class="ix-prs"><span class="iw-res">${esc(c.rolled)}</span><span class="ix-t">Your initiative</span></div>` : goesLast(c) ? '<p class="ix-pm">You go last: no roll.</p>' : whoOf(c) === "gm" ? '<p class="ix-pm">The GM rolls for you.</p>' : `<button type="button" class="iw-go ix-pgo" data-act="proll" data-v="${esc(c.id)}">Roll</button>`;
    return `<div class="ix-you" data-unit data-ids="${esc(c.id)}"><div class="ix-yh">${face(c, "xl")}<div><b class="ix-yn">${esc(c.name)}</b>${need ? `<span class="ix-yc">${ATTR_NAMES[r.attr]} Check: ${odd ? "3d12" : "2d12"} ${r.mod < 0 ? "−" : "+"} ${Math.abs(r.mod)}</span>` : ""}</div></div>${need && why.length ? `<ul class="ix-why">${why.map(w => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}${pick}${act}</div>`;
  };
  const status = c => (isRolled(c) ? "rolled" : goesLast(c) ? "goes last" : whoOf(c) === "gm" ? "" : "still to roll");
  const line = (cs, text) => `<div class="ix-pl" tabindex="0" data-unit data-ids="${idsOf(cs)}">${face(cs[0])}<span class="ix-nm">${esc(cs.length > 1 ? `${cs[0].root ?? cs[0].name} ×${cs.length}` : cs[0].name)}</span><span class="ix-t">${text}</span></div>`;
  const party = vis.filter(c => sideOf(c) === "friendly" && !c.mine), hold = opts.npcMode === "afterStart" && !opts.started, foes = new Map();
  for (const c of vis) if (sideOf(c) !== "friendly" && !c.mine) { const k = `${c.base}|${c.root ?? c.name}`; foes.set(k, [...(foes.get(k) ?? []), c]); }
  const n = [...foes.values()].flat().length;
  // v0.1.12 (the mockup's I7): what the other sides have rolled is not said
  const sight = !n ? "" : hold ? '<p class="ix-t ix-hold">The other creatures show when combat starts.</p>' : `<button type="button" class="ix-more" data-act="foes" aria-expanded="${!!ui.foes}">${ic("chev")}<span>In sight: ${count(n, "creature")}</span></button>${ui.foes ? `<div class="ix-party">${[...foes.values()].map(cs => line(cs, "")).join("")}</div>` : ""}`;
  return `<div class="iw ix ixP"><div class="iw-body ix-body">${mine.map(card).join("") || '<p class="ix-pm ix-none">You have no creature in this encounter.</p>'}${party.length ? `<div class="ix-party">${party.map(c => line([c], status(c))).join("")}</div>` : ""}${sight}</div></div>`;
}
