// The three GM windows, Build Squad's bar, the players' window and the turn order, as HTML. Every control is a button or select with data-act
// (init-window.mjs reads the clicks), as in initview.mjs, whose classes (iw-seg, iw-step, iw-sel, iw-go, iw-btn2, iw-res, iw-sh) are reused.
// data-ids: the creatures an element stands for (the hover). data-set: the creatures its settings change.
import { ATTRS, ATTR_NAMES, SIDES, sideOf, whoOf, attrOf, isRolled, goesLast, rollOf, sgn, count, and, numOf, squadsOf, unitsOf, unitOf, alike, nameOf, nameText, cannot, warnsOf, marksOf, ownCheck, phraseOf, plan, sayOf, SIZE } from "./model.mjs";
export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PATHS = { chev: "M4 6l4 4 4-4", x: "M4 4l8 8M12 4l-8 8", warn: "M8 2.5 14.5 13.5H1.5zM8 6.5v3.5M8 12v.01", squad: "M5.5 7.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM10.8 7.5a2.2 2.2 0 1 0 0-4.4M1.8 13c0-2.2 1.6-3.6 3.7-3.6S9.2 10.8 9.2 13M11.2 9.5c1.8.2 3 1.5 3 3.5", undo: "M3.5 8a4.5 4.5 0 1 0 1.3-3.2M3.5 3v3h3" };
export const ic = k => `<svg class="ix-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="${PATHS[k]}"/></svg>`;
const ids = ms => esc(ms.map(m => m.id).join(","));
const pressed = on => `aria-pressed="${on ? "true" : "false"}"`;
const face = (c, cls = "") => `<img class="iw-pic ix-pic ${cls}" src="${esc(c.img)}" alt="">`;
const btn = (act, label, { v = "", cls = "iw-btn2", off = false, ico = "", extra = "" } = {}) => `<button type="button" class="${cls}" data-act="${act}"${v ? ` data-v="${esc(v)}"` : ""}${off ? " disabled" : ""}${extra}>${ico ? ic(ico) : ""}${esc(label)}</button>`;
const nameHtml = ms => { const n = nameOf(ms), then = `<span class="ix-then">then</span>`;
  return n.names ? `<span class="ix-nm">${n.names.map(x => `<span data-ids="${x.id}">${esc(x.n)}</span>`).join(then)}</span>`
    : `<span class="ix-nm">${esc(n.base)}</span>${n.nums.length ? `<span class="ix-nos">${n.nums.map(x => `<span class="ix-no" data-ids="${x.id}">${x.n}</span>`).join(then)}</span>` : ""}`; };

/* ---------------------------------------------------------------- shared pieces */
const callSeg = call => `<div class="iw-seg ix-call" role="group" aria-label="Check for everyone">${ATTRS.map(a => `<button type="button" data-act="call" data-v="${a}" ${pressed(a === call.attr)}>${ATTR_NAMES[a]}</button>`).join("")}</div>`;
const gmAll = (list, call) => (plan(list, call).theirs.length ? btn("gmAll", "GM Rolls All") : "");
const canSquadHere = xs => xs.filter(c => !cannot(c)).length > 1;
const squadBtns = (list, xs = list) => {
  const some = squadsOf(xs).some(ms => !isRolled(ms[0]));
  return canSquadHere(xs) ? `${btn("build", "Build Squad", { ico: "squad", cls: "iw-btn2 ix-main" })}${xs.some(c => c.minion && !cannot(c)) ? btn("auto", "Auto-Squad") : ""}${btn("ungroupAll", "Ungroup All", { off: !some })}` : "";
};
const foot = (list, call, { say = false, ties = true } = {}) => {
  const p = plan(list, call), wait = !p.n && p.theirs.length;
  return `<footer class="iw-foot ix-foot"><div class="ix-fl">${say ? `<p class="ix-say">${esc(sayOf(list, call))}</p>` : ""}${ties ? '<p class="ix-ties">Ties: higher Modifier, then the Heroes</p>' : ""}</div>
    <div class="ix-fb">${btn("cancel", "Cancel", { cls: "iw-btn2 big" })}<button type="button" class="iw-go" data-act="roll"${p.n ? "" : " disabled"}>${wait ? "Waiting" : p.n ? `Roll ${p.n}` : "Roll"}</button></div></footer>`;
};
/** Every setting of a unit (or of all the creatures alike). */
export function settingsHtml(list, call, id, scope) {
  const unit = unitOf(list, id), c = unit[0]; if (!c) return "";
  const kin = alike(list, c), wide = kin.length > unit.length, ms = scope === "all" && wide ? kin : unit, r = rollOf(c, call), f = (label, html, cls) => `<div class="ix-f ${cls}">${label ? `<span class="ix-l">${label}</span>` : ""}${html}</div>`;
  const side = f("Side", `<select class="iw-sel ix-side" data-act="side" aria-label="Side of ${esc(nameText(unit))}">${SIDES.map(s => `<option value="${s.key}"${s.key === sideOf(c) ? " selected" : ""}>${s.name}</option>`).join("")}</select>`, "f-side");
  const last = f("", `<div class="iw-seg"><button type="button" data-act="last" ${pressed(goesLast(c))}>Goes Last</button></div>`, "f-last");
  if (isRolled(c)) return `<div class="ix-set" data-set="${ids(ms)}">${f("Result", `<span class="iw-res">${c.rolled}</span><span class="ix-t">with ${ATTR_NAMES[c.rolledAttr]}${c.rolledBy !== "GM" ? `, by ${esc(c.rolledBy)}` : ""}</span>${btn("reroll", "Reroll")}`, "f-res")}${side}</div>`;
  if (goesLast(c)) return `<div class="ix-set" data-set="${ids(ms)}">${last}<p class="ix-t f-note">No roll: placed after everyone${c.dying ? `, because ${esc(c.name)} is ${c.dying}` : ""}.</p>${side}</div>`;
  const same = g => ms.every(x => g(x) === g(ms[0])), tog = (k, label, fx, by) => { const on = ms.every(x => x.set[k] || x.fx[fx]), lock = ms.every(x => x.fx[fx]); return `<button type="button" class="iw-tg ${k}${on ? " on" : ""}" data-act="${k}" ${pressed(on)}${lock ? " disabled" : ""}>${label}</button>`; };
  const step = (k, word) => { const tot = x => (x.fx[k] || 0) + (x.set[k] || 0), n = same(tot) ? tot(ms[0]) : "·"; return f(`${word}s`, `<div class="iw-step ${k}${n ? " on" : ""}"><button type="button" data-act="${k}-" aria-label="One ${word} less"${ms.some(x => x.set[k] > 0) ? "" : " disabled"}>&minus;</button><span>${n}</span><button type="button" data-act="${k}+" aria-label="One ${word} more">+</button></div>`, `f-${k}`); };
  const attr = same(x => attrOf(x, call)) ? attrOf(ms[0], call) : "", who = same(whoOf) ? whoOf(ms[0]) : "";
  const check = f("Check", `<div class="iw-seg">${ATTRS.map(a => `<button type="button" data-act="attr" data-v="${a}" ${pressed(a === attr)}>${ATTR_NAMES[a]} ${sgn(c.mods[a])}</button>`).join("")}</div>`, "f-check");
  const roll = f("Roll", `<div class="iw-seg tg">${tog("fav", "Favored", "fav")}${tog("doom", "Doomed", "doom")}</div>`, "f-roll");
  const rolls = f("Rolled by", `<div class="iw-seg"><button type="button" data-act="who" data-v="gm" ${pressed(who === "gm")}>GM</button><button type="button" data-act="who" data-v="wait" ${pressed(who === "wait")}>${c.pc ? esc(c.owner) : "Wait"}</button></div>`, "f-who");
  const notes = [r.favored && r.doomed ? "Favored and Doomed together are a normal roll." : "", ...unit.flatMap(m => (m.fx.chips ?? []).map(t => `${unit.length > 1 ? `${numOf(m)}: ` : ""}${t} is counted already.`)), !c.pc && who === "wait" ? "Wait: Roll skips this creature for now." : ""].filter(Boolean);
  const warns = warnsOf(unit), sq = unit.length > 1;
  const squad = sideOf(c) === "friendly" ? "" : f("Squad", sq
    ? `<span class="ix-mem">${unit.map((m, i) => `<span class="ix-m" data-ids="${m.id}"><span class="ix-ord">${ORD[i]}</span><span>${esc(numOf(m) && nameOf(unit).base ? numOf(m) : m.name)}</span><button type="button" data-act="sqRemove" data-v="${m.id}" aria-label="Take ${esc(m.name)} out of the squad">${ic("x")}</button></span>`).join("")}</span>${btn("swap", "Swap")}${btn("add", "Add", { v: c.id })}${btn("ungroup", "Ungroup", { v: c.id })}`
    : `<span class="ix-t">none</span>${canSquadHere(list.filter(x => sideOf(x) === sideOf(c))) ? btn("partner", "Pick Partner", { v: c.id }) : ""}`, "f-squad");
  const scopeHtml = wide ? f("Change", `<div class="iw-seg"><button type="button" data-act="scope" data-v="one" ${pressed(ms === unit)}>${sq ? "This squad" : "This one"}</button><button type="button" data-act="scope" data-v="all" data-ids="${ids(kin)}" ${pressed(ms === kin)}>All ${kin.length}</button></div><span class="ix-t">${esc(c.base)}</span>`, "f-scope") : "";
  return `<div class="ix-set" data-set="${ids(ms)}">${check}${roll}${side}${step("boons", "Boon")}${step("banes", "Bane")}${rolls}${last}${scopeHtml}${squad}${notes.length ? `<p class="ix-t f-note">${esc(notes.join(" "))}</p>` : ""}${warns.map(w => `<p class="ix-warn">${ic("warn")}<span>${esc(w)}.</span></p>`).join("")}</div>`;
}
export const ORD = ["1st", "2nd", "3rd", "4th", "5th", "6th"];
const checkText = (c, call) => `${ATTR_NAMES[attrOf(c, call)]} ${sgn(rollOf(c, call).mod)}`;
const marksHtml = (ms, call) => { const xs = marksOf(ms, call); return xs.length ? `<span class="ix-marks">${xs.map(m => `<span class="ix-mk${m.q ? " q" : ""}${m.w ? " w" : ""}">${m.w ? ic("warn") : ""}${esc(m.t)}</span>`).join("")}</span>` : ""; };

/* ---------------------------------------------------------------- A. The short list */
export function listHtml(list, call, ui) {
  const row = ms => { const c = ms[0], open = ms.some(m => m.id === ui.sel);
    return `<div class="ix-row${open ? " open" : ""}${isRolled(c) || goesLast(c) ? " done" : ""}" data-unit data-ids="${ids(ms)}"><button type="button" class="ix-line" data-act="sel" data-v="${c.id}" aria-expanded="${open}">
      <span class="ix-pics">${ms.map(m => face(m)).join("")}</span><span class="ix-who">${nameHtml(ms)}${marksHtml(ms, call)}</span>${isRolled(c) ? `<span class="iw-res">${c.rolled}</span>` : goesLast(c) ? "" : `<span class="ix-ck${ownCheck(c, call) ? " own" : ""}">${checkText(c, call)}</span>`}${ic("chev")}</button>
      ${open ? settingsHtml(list, call, ui.sel, ui.scope) : ""}</div>`; };
  let tools = true;
  const secs = SIDES.map(s => { const xs = list.filter(c => sideOf(c) === s.key); if (!xs.length) return ""; const shut = ui.shut[s.key], sq = s.key === "friendly" ? gmAll(list, call) : tools ? squadBtns(list, xs) : ""; if (s.key !== "friendly" && sq) tools = false;
    return `<section class="iw-sec ix-sec"><div class="iw-sh iw-s-${s.key} ix-sh"><button type="button" class="iw-shfold" data-act="fold" data-v="${s.key}" aria-expanded="${!shut}">${ic("chev")}<b>${s.name}</b><span>${xs.length}</span></button><span class="ix-tools">${sq}</span></div>${shut ? "" : unitsOf(xs).map(row).join("")}</section>`; }).join("");
  return `<div class="iw ix ixA"><div class="ix-top"><p class="ix-say">${esc(sayOf(list, call))}</p><div class="ix-callrow"><span class="ix-l">Check for everyone</span>${callSeg(call)}</div></div><div class="iw-body ix-body">${secs}</div>${foot(list, call)}</div>`;
}

/* ---------------------------------------------------------------- B. Portraits */
export function portraitsHtml(list, call, ui) {
  const cap = ms => { const c = ms[0], m = marksOf(ms, call).filter(x => !x.q), own = ownCheck(c, call);
    const l1 = isRolled(c) ? `<span class="iw-res">${c.rolled}</span>` : goesLast(c) ? '<span class="ix-c1">Last</span>' : `<span class="ix-c1${own ? " own" : ""}">${own ? `${ATTR_NAMES[attrOf(c, call)]} ` : ""}${sgn(rollOf(c, call).mod)}</span>`;
    const rest = goesLast(c) ? m.filter(x => x.t !== "Goes last") : m, w = rest.some(x => x.w);
    return `${l1}<span class="ix-c2${w ? " w" : ""}">${rest.length > 1 ? `${rest.length} changes` : rest.length ? esc(rest[0].t.replace(/^(?:\d+: )?(Exhausted).*/, "$1").replace("Favored and Doomed", "Normal")) : ""}</span>`; };
  const cell = ms => { const on = ms.some(m => m.id === ui.sel);
    return `<button type="button" class="ix-cell${ms.length > 1 ? " sq" : ""}${on ? " open" : ""}${isRolled(ms[0]) || goesLast(ms[0]) ? " done" : ""}" data-unit data-ids="${ids(ms)}" data-act="sel" data-v="${ms[0].id}" ${pressed(on)} aria-label="${esc(nameText(ms))}: ${esc(phraseOf(ms, call) || checkText(ms[0], call))}"><span class="ix-faces">${ms.map(m => `<span class="ix-fc" data-of="${m.id}">${face(m)}${numOf(m) ? `<span class="ix-no">${numOf(m)}</span>` : ""}</span>`).join("")}</span>${cap(ms)}</button>`; };
  const sides = SIDES.map(s => { const xs = list.filter(c => sideOf(c) === s.key); return xs.length ? `<section class="iw-sec ix-group g-${s.key}" style="--n:${unitsOf(xs).reduce((n, u) => n + u.length, 0)}"><div class="iw-sh iw-s-${s.key} ix-sh"><b>${s.name}</b><span>${xs.length}</span></div><div class="ix-cells">${unitsOf(xs).map(cell).join("")}</div></section>` : ""; }).join("");
  const u = unitOf(list, ui.sel);
  const strip = u.length ? `<div class="ix-strip one" data-ids="${ids(u)}"><div class="ix-sthd"><b class="ix-stn">${nameHtml(u)}</b>${btn("sel", "Everyone", { v: u[0].id })}</div>${settingsHtml(list, call, ui.sel, ui.scope)}</div>`
    : `<div class="ix-strip"><div class="ix-sthd"><b class="ix-stn">Everyone</b></div><div class="ix-set"><div class="ix-f"><span class="ix-l">Check</span>${callSeg(call)}</div>${gmAll(list, call)}<span class="ix-brk"></span>${squadBtns(list, list.filter(c => sideOf(c) !== "friendly"))}<span class="ix-brk"></span><p class="ix-t">Click a portrait to change its roll; click it again to come back here.</p></div></div>`;
  return `<div class="iw ix ixB"><div class="iw-body ix-body"><div class="ix-sides">${sides}</div></div>${strip}${foot(list, call, { say: true })}</div>`;
}

/* ---------------------------------------------------------------- C. Guided */
export function guidedHtml(list, call, ui) {
  const p = plan(list, call), sq = squadsOf(list).filter(ms => !isRolled(ms[0])), span = ms => `<span class="ix-w" data-unit data-ids="${ids(ms)}">${esc(nameText(ms))}</span>`;
  const sides = SIDES.map(s => [s, list.filter(c => sideOf(c) === s.key)]).filter(([, xs]) => xs.length);
  const kinds = xs => { const m = new Map(); for (const c of xs) m.set(c.base, [...(m.get(c.base) ?? []), c]); return [...m.values()]; };
  const diff = unitsOf(list).filter(u => !isRolled(u[0]) && phraseOf(u, call)), lone = list.filter(c => c.minion && !cannot(c) && !sq.flat().includes(c)), some = (us, n) => `${us.slice(0, n).map(span).join(", ")}${us.length > n ? ` and ${us.length - n} more` : ""}`;
  const part = (n, key, q, answer, body) => { const open = ui.part === key; return `<section class="ix-part${open ? " open" : ""}" data-part="${key}"><button type="button" class="ix-q" data-act="part" data-v="${key}" aria-expanded="${open}"><span class="ix-n">${n}</span><span class="ix-qa"><b>${q}</b><span class="ix-a">${answer}</span></span>${ic("chev")}</button>${open ? `<div class="ix-pb">${body}</div>` : ""}</section>`; };
  const sqNames = us => (us.length <= 4 && new Set(us.flat().map(c => c.base)).size === 1 && us.flat().every(numOf) ? `${esc(us[0][0].base)} ${us.map(u => `<span class="ix-w" data-unit data-ids="${ids(u)}">${u.map(numOf).join(" + ")}</span>`).join(", ")}` : count(us.length, "squad"));
  const who = part(1, "who", "Who is fighting?", sides.map(([s, xs]) => `<span class="ix-w" data-ids="${ids(xs)}">${xs.length} ${s.name}</span>`).join(" against "),
    `${sides.map(([s, xs]) => `<div class="ix-kinds"><b>${s.name}</b>${kinds(xs).map(k => `<div class="ix-kind" data-ids="${ids(k)}">${face(k[0])}<span class="ix-nm">${esc(k.length > 1 ? k[0].base : k[0].name)}</span>${k.length > 1 ? `<span class="ix-nos">${k.map(c => `<button type="button" class="ix-no" data-act="sidePick" data-v="${c.id}" data-unit data-ids="${c.id}" ${pressed(ui.side === c.id)} aria-label="${esc(c.name)}">${numOf(c)}</button>`).join("")}</span>` : `<button type="button" class="iw-btn2" data-act="sidePick" data-v="${k[0].id}" ${pressed(ui.side === k[0].id)}>Move</button>`}</div>`).join("")}</div>`).join("")}
    ${ui.side && list.some(c => c.id === ui.side) ? (c => `<div class="ix-f ix-move" data-set="${c.id}" data-ids="${c.id}"><span>${esc(c.name)} fights with</span><select class="iw-sel ix-side" data-act="side" aria-label="Side of ${esc(c.name)}">${SIDES.map(s => `<option value="${s.key}"${s.key === sideOf(c) ? " selected" : ""}>${s.name}</option>`).join("")}</select></div>`)(list.find(c => c.id === ui.side)) : '<p class="ix-t">Click a number or Move to change a creature\'s side.</p>'}`);
  const check = part(2, "check", "What do they roll?", `${ATTR_NAMES[call.attr]} Checks`, `${callSeg(call)}<p class="ix-t">Instinct is the usual Check. Your choice here is for everyone; part 4 can change it for one creature.</p>${p.theirs.length ? `<p class="ix-t">${esc(and(p.theirs.map(u => u[0].owner)))} ${p.theirs.length > 1 ? "roll" : "rolls"} on their own screen. Playing without them? ${gmAll(list, call)}</p>` : ""}`);
  const squads = part(3, "squads", "Which Minions act together?", sq.length ? `${sqNames(sq)}${lone.length ? `, ${count(lone.length, "Minion")} alone` : ""}` : list.some(c => c.minion) ? "None: each rolls alone" : "No Minions here",
    `<p class="ix-t">A squad is up to ${SIZE} Minions. It rolls once and has one place in the order; its members take their turns one after the other.</p>${sq.map(ms => `<div class="ix-sq" data-unit data-ids="${ids(ms)}" data-set="${ids(ms)}"><span class="ix-pics">${ms.map(m => face(m)).join("")}</span><span class="ix-who">${nameHtml(ms)}</span>${btn("swap", "Swap")}<button type="button" class="iw-btn2 ix-sqx" data-act="ungroup" data-v="${ms[0].id}" aria-label="Ungroup ${esc(nameText(ms))}">${ic("x")}</button>${warnsOf(ms).map(w => `<p class="ix-warn">${ic("warn")}<span>${esc(w)}.</span></p>`).join("")}</div>`).join("")}<div class="ix-btns">${squadBtns(list, list.filter(c => sideOf(c) !== "friendly"))}</div>`);
  const line = u => { const open = u.some(m => m.id === ui.sel); return `<div class="ix-row${open ? " open" : ""}" data-unit data-ids="${ids(u)}"><button type="button" class="ix-line" data-act="sel" data-v="${u[0].id}" aria-expanded="${open}"><span class="ix-pics">${u.map(m => face(m)).join("")}</span><span class="ix-who"><b>${esc(nameText(u))}</b> ${esc(phraseOf(u, call) || "rolls as usual")}</span>${ic("chev")}</button>${open ? settingsHtml(list, call, ui.sel, ui.scope) : ""}</div>`; };
  const seen = [...diff, ...p.rolled], sel = unitOf(list, ui.sel), rest = unitsOf(list).filter(u => !seen.includes(u) && !seen.some(x => x[0].id === u[0].id));
  const special = part(4, "special", "Does anyone roll differently?", `${diff.length ? some(diff, 3) : "Nobody"}${p.rolled.length ? `. Rolled already: ${some(p.rolled, 3)}` : ""}`,
    `${seen.map(line).join("")}${sel.length && !seen.some(u => u[0].id === sel[0].id) ? line(sel) : ""}${rest.length ? `<div class="ix-f ix-pick"><select class="iw-sel" data-act="selPick" aria-label="Choose a creature"><option value="">Another creature…</option>${rest.map(u => `<option value="${u[0].id}">${esc(nameText(u))}</option>`).join("")}</select><span class="ix-t">or click it on the map</span></div>` : ""}`);
  return `<div class="iw ix ixC"><div class="iw-body ix-body">${who}${check}${squads}${special}</div>${foot(list, call, { say: true })}</div>`;
}

/* ---------------------------------------------------------------- Build Squad's bar */
export function barHtml(b, list) {
  const by = id => list.find(c => c.id === id), cur = b.open >= 0 ? b.sqs[b.open].map(by) : null, done = b.sqs.filter(s => s.length > 1), last = b.last >= 0 ? b.sqs[b.last]?.map(by) : null;
  const free = list.filter(c => c.minion && !cannot(c) && !b.sqs.some(s => s.length > 1 && s.includes(c.id)) && !(cur ?? []).includes(c)).length;
  const say = cur ? (cur.length >= SIZE ? `Click a creature to add to ${nameText(cur)}.` : `<b>${esc(cur[0].name)}</b> acts 1st. Click the creature that acts 2nd.`) : done.length ? "Click a creature to start another squad, or a member to replace it." : "Click the creature that acts 1st.";
  const w = [...new Set(b.sqs.flatMap(s => warnsOf(s.map(by))))];
  const note = b.msg ? `<span class="ix-warn">${ic("warn")}<span>${esc(b.msg)}.</span></span>` : w.length ? `<span class="ix-warn">${ic("warn")}<span>${esc(w.join(". "))}.</span></span>` : last ? `<span class="ix-t">${esc(nameText(last))} joined. Shift and click adds a 3rd.</span>` : `<span class="ix-t">${count(done.length, "squad")}${free ? `, ${count(free, "Minion")} alone` : ""}.</span>`;
  return `<div class="ix-bl">${ic("squad")}<span class="lb-head"><b>Build Squad</b></span><span class="ix-bt">${say}</span></div><div class="ix-bn">${note}</div>
    <div class="ix-bb">${btn("bUndo", "Undo", { cls: "", ico: "undo", off: !b.hist.length })}${btn("bPair", "Pair the Rest", { cls: "", off: free + (cur?.length === 1 && cur[0].minion ? 1 : 0) < 2 })}${btn("bClear", "Ungroup All", { cls: "", off: !b.sqs.length })}<span class="ix-sp"></span>${btn("bCancel", "Cancel", { cls: "" })}${btn("bDone", "Done", { cls: "lb-go" })}</div>`;
}

/* ---------------------------------------------------------------- the players' window */
/** What this player may see: hidden creatures left out; a token whose name is hidden is "Creature", its base name too. */
export const forPlayer = list => list.filter(c => !c.hidden).map(c => (c.nameHidden ? { ...c, name: "Creature", base: `Creature ${c.id}`, unknown: true } : c));
export function playerHtml(list, call, me, ui) {
  const vis = forPlayer(list), mine = vis.filter(c => c.pc && c.owner === me);
  const card = c => { const r = rollOf(c, call), s = c.set, fx = c.fx, odd = r.favored !== r.doomed, why = [];
    if (ownCheck(c, call)) why.push(`The GM asks you for ${/^[aeiou]/i.test(ATTR_NAMES[r.attr]) ? "an" : "a"} ${ATTR_NAMES[r.attr]} Check`);
    if (r.favored && r.doomed) why.push("Favored and Doomed together: a normal roll"); else if (odd) why.push(`${r.favored ? "Favored" : "Doomed"}${(r.favored ? s.fav : s.doom) ? " by the GM" : ""}: roll 3d12 and keep the two ${r.favored ? "highest" : "lowest"}`);
    if (s.boons) why.push(`${count(s.boons, "Boon")} from the GM: +${s.boons}`); if (s.banes) why.push(`${count(s.banes, "Bane")} from the GM: −${s.banes}`); why.push(...fx.chips);
    const act = isRolled(c) ? `<div class="ix-prs"><span class="iw-res">${c.rolled}</span><span class="ix-t">Your initiative</span></div>` : goesLast(c) ? '<p class="ix-pm">You go last: no roll.</p>' : whoOf(c) === "gm" ? '<p class="ix-pm">The GM rolls for you.</p>' : `<button type="button" class="iw-go ix-pgo" data-act="proll" data-v="${c.id}">Roll</button>`;
    const need = !isRolled(c) && !goesLast(c);
    return `<div class="ix-you" data-unit data-ids="${c.id}"><div class="ix-yh">${face(c, "xl")}<div><b class="ix-yn">${esc(c.name)}</b>${need ? `<span class="ix-yc">${ATTR_NAMES[r.attr]} Check: ${odd ? "3d12" : "2d12"} ${r.mod < 0 ? "−" : "+"} ${Math.abs(r.mod)}</span>` : ""}</div></div>${need && why.length ? `<ul class="ix-why">${why.map(w => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}${act}${need && whoOf(c) === "wait" ? '<p class="ix-t">Initiative sets the turn order: a higher total acts sooner.</p>' : ""}</div>`; };
  const st = c => (isRolled(c) ? "rolled" : goesLast(c) ? "goes last" : whoOf(c) === "gm" ? "the GM rolls" : "still to roll");
  const party = vis.filter(c => sideOf(c) === "friendly" && !mine.includes(c)), foes = new Map(); for (const c of vis.filter(x => sideOf(x) !== "friendly")) foes.set(c.base, [...(foes.get(c.base) ?? []), c]);
  const pl = (cs, text) => `<div class="ix-pl" tabindex="0" data-unit data-ids="${ids(cs)}">${face(cs[0])}<span class="ix-nm">${esc(cs.length > 1 ? `${cs[0].base} ×${cs.length}` : cs[0].name)}</span><span class="ix-t">${text}</span></div>`;
  return `<div class="iw ix ixP"><div class="iw-body ix-body">${mine.map(card).join("") || '<p class="ix-pm">You have no creature in this fight.</p>'}<div class="ix-party">${party.map(c => pl([c], st(c))).join("")}</div>
    ${foes.size ? `<button type="button" class="ix-more" data-act="foes" aria-expanded="${!!ui.foes}">${ic("chev")}<span>In sight: ${count([...foes.values()].flat().length, "creature")}</span></button>${ui.foes ? `<div class="ix-party">${[...foes.values()].map(cs => pl(cs, "")).join("")}</div>` : ""}` : ""}</div></div>`;
}

/* ---------------------------------------------------------------- the order after the roll (a stand-in for the Combat Tracker) */
export function orderHtml(us, player) {
  const vis = us.map(u => (player ? forPlayer(u) : u)).filter(u => u.length);
  return `<div class="ix ixO"><p class="ix-t">Stand-in for the Combat Tracker. The sides alternate.</p><ol class="ix-ol">${vis.map((u, i) => `<li class="ix-pl" tabindex="0" data-unit data-ids="${ids(u)}"><span class="ix-n">${i + 1}</span><span class="ix-pics">${u.map(m => face(m)).join("")}</span><span class="ix-nm">${esc(nameText(u).replace(/ \+ /g, ", then "))}</span>${player ? "" : `<span class="iw-res">${goesLast(u[0]) ? "last" : u[0].rolled}</span>`}</li>`).join("")}</ol>${btn("again", "Start Over")}</div>`;
}
