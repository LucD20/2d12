// v0.0.529 (Lucas, 2026-11-27: "use mockup A"; the mockup foundry/mockups/sit-fixed, rule A): a question asked on the map (an area, the pick bar, a
// Forced Movement, End movement, a Setup's movement, the Charge) is one frame with fixed bands, in one order: a title line (.lb-head), the text
// (.lb-text, a fixed number of lines), what changes (.lb-stat, lines of its own), the options (.lb-opts), the keys (.lb-keys), then one row of
// buttons (.lb-acts): the main ones from the left, the way out (.lb-give: Cancel, Pass, End movement, Give up, Don't move it, Cancel the Action,
// Later) at its right end. A button that can only sometimes be used keeps its place and is shown off (disabled), never hidden.
// In the HUD's Situational tab the bands are a column (styles/hud.css, v0.0.591: the title shown, the sentence and the status keeping their line
// while empty, the buttons last); elsewhere (the floating bar) they fall back into the old row. Pure: no Foundry, no DOM (tests t325, t344).

import { areaWords } from "./linearea.mjs";

/** The lead of a question's text: its first <b> at the very start (and a .lb-tag right after it), the rest the text (its leading ": " dropped). */
export function splitLead(html) {
  const s = String(html ?? "");
  const m = /^\s*<b>([\s\S]*?)<\/b>(?:\s*<span class="lb-tag">([\s\S]*?)<\/span>)?\s*:?\s*/.exec(s);
  if (!m || !m[1].trim()) return { head: "", tag: "", text: capFirst(s.trim()) };
  return { head: m[1], tag: m[2] ?? "", text: capFirst(s.slice(m[0].length)) };
}

/** v0.0.591 (the Situational tab, R6 / P7: "always do the first as capital letter"): a sentence's first letter capitalized, past its leading tags
 *  ("which creature?" -> "Which creature?", '<span class="lb-q">which one' -> '<span class="lb-q">Which one'). */
export function capFirst(html) {
  return String(html ?? "").replace(/^((?:\s*<[^>]+>)*\s*)([a-z])/, (m, pre, c) => pre + c.toUpperCase());
}

/**
 * The frame's HTML (each part already escaped HTML). p = { icon (a Font Awesome class, the floating bar's icon), head, tag, text, lines (the text's
 * lines kept in the Situational tab), note (a muted second line; none when empty), stat (null: no band), statCls, opts (null: no band; its buttons),
 * optsCls, keys (null: no band), left (the buttons at the left), give (the way out, last), acts (false: no button row) }.
 */
export function askHtml(p = {}) {
  const lines = Math.max(1, Math.trunc(Number(p.lines)) || 2);
  // v0.0.591 (the Situational tab's build, step 1; foundry/mockups/sit-review, R1 and R5): the bands in one fixed order: the title line, the
  // sentence (always there: its line is kept while it is empty), the card's note (a muted second line, G1 / P24 B), the status (kept while
  // empty when the question has one), the options, the keys, then the button row, always the last band (acts: false, none: Move back's grid
  // holds its way out among its options)
  return (p.icon ? `<i class="fa-solid ${p.icon} lb-ic"></i>` : "")
    + (p.head ? `<span class="lb-head"><b>${p.head}</b>${p.tag ? ` <span class="lb-tag">${p.tag}</span>` : ""}</span>` : "")
    + `<span class="lb-text" style="--n:${lines}">${p.text ?? ""}</span>`
    + (p.note ? `<span class="lb-note">${p.note}</span>` : "")
    + (p.stat === null || p.stat === undefined ? "" : `<span class="lb-stat${p.statCls ? ` ${p.statCls}` : ""}">${p.stat}</span>`)
    + (p.opts === null || p.opts === undefined ? "" : `<span class="lb-side lb-opts${p.optsCls ? ` ${p.optsCls}` : ""}">${p.opts}</span>`)
    + (p.keys === null || p.keys === undefined ? "" : `<span class="lb-keys">${p.keys}</span>`)
    + (p.acts === false ? "" : `<span class="lb-acts">${p.left ?? ""}<span class="lb-sp"></span>${p.give ?? ""}</span>`);
}

/** The Ties pair (the Line, the Charge): always drawn; with no tie both are off (rule A 4), the side chosen is on. The Tab key is named in the keys' line. */
export const tiesHtml = (tie, side = "left") => `<span class="lb-side lb-ties${tie ? "" : " off"}"><span class="lb-lbl">Ties</span>${["left", "right"].map(s => `<button type="button" data-side="${s}" class="${tie && side === s ? "on" : ""}"${tie ? "" : " disabled"}>${s === "left" ? "Left" : "Right"}</button>`).join("")}<kbd>Tab</kbd></span>`;
/** Sets an existing Ties pair to the state tiesHtml would draw (the bar is not redrawn: the mouse may be on it). */
export function setTies(el, tie, side = "left") {
  if (!el) return;
  el.hidden = false; el.style.display = ""; el.style.visibility = "";
  el.classList.toggle("off", !tie);
  el.querySelectorAll("button").forEach(b => { b.disabled = !tie; b.classList.toggle("on", !!tie && b.dataset.side === side); });
}

/** The area's band of what changes (two lines of its own): "" (nothing under the mouse), the count, or Too far (a warning). */
export function areaStat({ placed = false, far = false, dist = 0, within = 0, count = "", cut = false } = {}) {
  if (!placed) return { stat: "", cls: "two" };
  if (far) return { stat: `Too far (${dist} sq., max ${within}).`, cls: "two lb-warn" };
  return { stat: `${count}${cut ? " · cut by wall" : ""}`, cls: "two" };
}

/** The Charge's buttons by its state (rule A 4): Charge off with no target or too close; the way out filled while it is the only choice.
 *  v0.0.592 (G7): one word in every state, "Charge" (not "Charge anyway" when blocked: the title's tag and the sentence say it), so nothing moves. */
export function chargeButtons({ target = false, short = false, blocked = false } = {}) {
  if (!target) return { goOff: true, goLabel: "Charge", goFill: false, giveFill: true };
  return { goOff: short, goLabel: "Charge", goFill: !blocked && !short, giveFill: blocked };
}

/* ---------------------------------------------------------------- v0.0.592 (the Situational tab's build, step 5: the Charge; decisions.md G7)
   Pure. */

/** P12 C: the Ties as one button that flips; its word names the side ("Tie: Left"); off (an outline, in its place) while the line has no tie. Tab
 *  does the same. The Line's Ties (step 6) share it. */
export const tieLabel = side => `Tie: ${side === "right" ? "Right" : "Left"}`;
export const tieFlipHtml = (tie, side = "left") => `<button type="button" class="lb-tie" data-side="${side === "right" ? "right" : "left"}"${tie ? "" : " disabled"}>${tieLabel(side)}</button>`;
/** Sets an existing tie button to the state tieFlipHtml would draw. */
export function setTieFlip(el, tie, side = "left") {
  if (!el) return;
  el.disabled = !tie; el.dataset.side = side === "right" ? "right" : "left"; el.textContent = tieLabel(side);
}

/** v0.1.6: which square of a larger creature its Line starts at (E takes the next, Q the one before); off while the aim leaves one. */
export const startLabel = s => `Start: ${s.of > 1 ? `${s.at + 1}/${s.of}` : "1/1"}`;
export const lineStartHtml = s => `<button type="button" class="lb-tie lb-start"${s.of > 1 ? "" : " disabled"}>${startLabel(s)}</button>`;

/** P11 B: why an enemy can't be Charged (its reason under its picture), "" when it can. need: the squares to move before it is in Range; line:
 *  a straight line reaches it (on either tie side) moving at least the minimum. */
export function chargeReason({ need = 0, min = 3, max = 6, line = true } = {}) {
  if (need < min) return "Too close";
  if (need > max) return "Too far";
  return line ? "" : "No straight line";
}
/**
 * v0.0.985 (Lucas: a clear line of 2 squares read "No straight line"): the reason read from the Charge's real line, not from the distance minus the
 * Range: every second diagonal costs 2, so the last step can cost more than the square it saves. sides: the line on each tie side: { stopSq: the
 * squares moved, blocked, tooFar (past the maximum), reached: the target in Range where it stops }. need: as chargeReason, for a target no line
 * brings in Range (one in the air). Pure.
 */
export function chargeLineReason(sides, { need = 0, min = 3, max = 6 } = {}) {
  const far = s => s.tooFar || (!s.reached && !s.blocked && need > max), long = s => s.stopSq + 1e-6 >= min;
  if (sides.some(s => long(s) && !far(s))) return sides.some(s => s.reached && long(s)) || need <= max ? "" : "Too far";
  if (need < min) return "Too close";
  if (sides.some(far)) return "Too far";
  return sides.some(s => !s.blocked) ? "Too close" : "No straight line";
}

/**
 * The Charge's title tag and sentence (G7). Before a target: "Which enemy?", its range the tag ("3 to 7 sq., then 1A"); picked and fine: the card's
 * sentence; blocked: "Blocked" and where it stops; too far, too close, or an end chosen out of Range: what happens. name: the target's name (HTML).
 * s = { none (no enemy can be Charged: "No enemy can be Charged."), target, min, max, rw ("Reach" | "Range"), blocked, tooFar, short, inReach, stopSq, name }.
 */
export function chargeWords({ none = false, target = false, min = 3, max = 6, rw = "Reach", blocked = false, tooFar = false, short = false, inReach = true, stopSq = 0, name = "" } = {}) {
  const range = `${min} to ${max} sq., then 1A`, sq = `${stopSq} square${stopSq === 1 ? "" : "s"}`;
  if (!target) return { tag: range, text: none ? "No enemy can be Charged." : "Which enemy?" };
  if (short) return { tag: "Too close", text: `A Charge moves at least ${min} squares.` };
  if (blocked) return { tag: "Blocked", text: inReach ? `You stop after ${sq}, ${name} in ${rw}.` : `You stop after ${sq}, out of ${rw}: the Charge is disrupted (its AP stay spent).` };
  if (tooFar) return { tag: "Too far", text: `You stop after ${sq}, out of ${rw}: the Charge is disrupted (its AP stay spent).` };
  if (!inReach) return { tag: range, text: `You stop after ${sq}, out of ${rw}: the Charge is disrupted (its AP stay spent).` };
  // v0.0.644 (Lucas: "remove the 'Run straight at...' whole text", so the Charge fits the Situational tab): the tag already says it
  return { tag: range, text: "" };
}

/** L2 B: the squares of the Charge's line it may end on, clicked on the map: every legal one from the minimum on (indices into the line; sqs[n]:
 *  the squares moved to reach square n; last: the last legal index). */
export function chargeEnds(sqs, min, last) {
  const out = [];
  for (let n = 1; n <= Math.min(last, (sqs?.length ?? 0) - 1); n++) if (Number(sqs[n]) + 1e-6 >= min) out.push(n);
  return out;
}
/** L2 B: the end a click picks: the end whose space holds the clicked square (its top-left square first, else the farthest whose space holds it);
 *  -1 for none. cells: the line's top-left squares; ends: chargeEnds; w, h: the creature's size in squares. */
export function chargeEndAt(cells, ends, click, w = 1, h = 1) {
  if (!click) return -1;
  const exact = ends.find(n => cells[n]?.i === click.i && cells[n]?.j === click.j);
  if (exact !== undefined) return exact;
  const holds = ends.filter(n => { const c = cells[n]; return c && click.i >= c.i && click.i < c.i + h && click.j >= c.j && click.j < c.j + w; });
  return holds.length ? holds[holds.length - 1] : -1;
}

/**
 * v0.0.530 (Lucas on v0.0.529, sf-area: "hovering over Cancel also lit up 'left' for some reason"): the map's pointermove also fires while the
 * mouse is over the HUD or a window (PIXI listens on the whole document), so the Line was aimed at the map under the Cancel button, found a tie
 * there and lit Left. A question's hover ignores a move whose element is not the map (pure: the event and the canvas element are passed in).
 */
export function offMap(ev, view) {
  const t = (ev?.nativeEvent ?? ev?.data?.originalEvent ?? null)?.target ?? null;
  return !!t && !!view && t !== view && t.id !== "board";
}

/* ---------------------------------------------------------------- v0.0.591 (the Situational tab's build, step 2: the words; decisions.md R6, G1, G3)
   The tab says what is happening and its values, never how to use the mouse. Pure. */

/**
 * A free movement's sentence (G1, Lucas's batch 3): "Evade up to 3 squares." (no rule clause), "Advance up to 6 squares." (no "triggers
 * reactions"), "Crawl 1 square." (a Crawl is not an Advance), a card's "Evade up to 1 square, ending no farther from Orc Warrior (3 sq.)."
 * o = { kind ("evade" | "walk"), n (squares), crawl, free (a card's Advance: "without spending AP"), noFarther: { name, dist }, lineTo (a name) }.
 */
export function freeMoveText({ kind = "walk", n = 0, crawl = false, free = false, noFarther = null, lineTo = "" } = {}) {
  const k = Math.max(0, Number(n) || 0), sq = `${k} square${k === 1 ? "" : "s"}`;
  if (crawl) return `Crawl ${sq}.`;
  const tail = [noFarther?.name ? `ending no farther from ${noFarther.name} (${Number(noFarther.dist) || 0} sq.)` : "", lineTo ? `in a straight line toward ${lineTo}` : ""].filter(Boolean);
  return `${kind === "evade" ? "Evade" : "Advance"} up to ${sq}${free && kind !== "evade" ? " without spending AP" : ""}${tail.length ? `, ${tail.join(", ")}` : ""}.`;
}

/** G1 / P24 B: a movement card's Special as plain text (its own field, else its Special line), its inline tags read as their words ("@Check[appeal|...]
 *  {Appeal Check}" -> "Appeal Check"), no HTML; "" when it has none. The HUD shows it muted, cut at two lines. */
export function specialNote(sys) {
  const raw = String(sys?.special ?? "").trim() || String((sys?.lines ?? []).find(l => /^special$/i.test(String(l?.label ?? "").trim()))?.text ?? "").trim();
  return raw.replace(/@\w+\[([^\]|]*)[^\]]*\](?:\{([^}]*)\})?/g, (m, a, b) => b || a).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

const FORCED_VERB = { push: "Push", pull: "Pull", slid: "Slide", reposition: "Reposition" };
/** G3 / P10 A: a Forced Movement's status, the count only ("Push 3 squares", "Pull 2 squares", "Slide 1 square", "Reposition 5 squares"), never
 *  the Collision's damage (the map's plate shows it); "" for 0 squares. */
export function forcedStat(mode, n) {
  const k = Math.max(0, Math.round(Number(n) || 0));
  return k ? `${FORCED_VERB[mode] ?? "Move"} ${k} square${k === 1 ? "" : "s"}` : "";
}
/** G3: its direction, a sentence (the how-to clauses gone): "Away from X.", "Toward X.", "In any direction.", "Within the area." (name: HTML). */
export function forcedDir(mode, name = "") {
  return { push: `Away from ${name}.`, pull: `Toward ${name}.`, slid: "In any direction.", reposition: "Within the area." }[mode] ?? "";
}
/** The characters one line of the tab holds at 12 px (the mockup's measure, final.mjs). */
export const SIT_LINE = 44;
const plainLen = h => String(h ?? "").replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, "x").length;
/**
 * G3 (Lucas, batch 3: "put the direction in the same line as the pushed if they fit in a single line, otherwise keep as is"): the direction joins the
 * count's line when both fit one line (measured with the longest count, N squares, so it never jumps while the mouse moves); else it is the text.
 * Returns { one, text, stat(n) } (stat(n): the status line for n squares; n 0: the direction alone, or "").
 */
export function forcedLine(mode, dirHtml, N) {
  const dir = String(dirHtml ?? ""), one = !!dir && plainLen(dir) + plainLen(forcedStat(mode, N)) + 3 <= SIT_LINE, d = dir.replace(/\.$/, "");
  return { one, text: one ? "" : dir, stat: n => (one ? [forcedStat(mode, n), d].filter(Boolean).join(" \u00b7 ") : forcedStat(mode, n)) };
}

/* ---------------------------------------------------------------- v0.0.593 (the Situational tab's build, steps 6 to 10; decisions.md G4, G1, G3,
   G9 to G14; Lucas, 2026-12-01: "You too" only on an Emanation around a creature, a Burst keeps the book's rule). Pure. */

/** G4: an area's shape as its title tag: "Line 3", "Cone 5", "3 Burst within 15 sq.", "2 Emanation". */
export function areaTag(shape, n, within = 0) {
  const k = Math.max(1, Number(n) || 1), w = Number(within) || 0;
  return `${areaWords(shape, k)}${w && shape !== "line" && shape !== "cone" ? ` within ${w} sq.` : ""}`;
}

/**
 * G4 (P20, P12 C): the area's bar, while it is placed (or, around its user, confirmed). No apply window any more: everything is asked here.
 * a = { shape ("line" | "cone" | "burst" | "emanation"), n, on (it is around a creature, whatever "around" says), within, act (the Action's name, HTML; else the shape is the title), confirm (an Emanation around
 * its user, shown and confirmed: Apply), placed (the mouse is on a spot), far, dist, count (the count's words), cut, tie, side, around (the
 * Emanation is around a creature: the "You too" toggle), self (that creature is the one using the Action: "You too", else "Target too"), you (the
 * toggle's state), over (an Action's own area: 0 level, 1 over heads, -1 under feet; undefined: not offered), air (undefined: not asked; else { is: the
 * Point of Origin is in empty air, said: the user says something solid is there }), pays (false: no roll and no Save to take the Bane), targets (confirm: the names, HTML, "" for none), noLoE (confirm: the names out of Line of Effect, HTML) }.
 * Returns { head, tag, text, warn, note, tie: { show, on, side }, you: { show, on, off, label }, main: { label, off } }.
 * Book, Chapter 3, Emanation: "If its target is a creature, the origin decides whether that creature is affected too" (the toggle); a Burst affects
 * every creature in it, and a Line or a Cone never holds its user: no toggle for them.
 */
export function areaBarModel(a = {}) {
  const line = a.shape === "line", emanation = a.shape === "emanation";
  const tagW = areaTag(a.shape, a.n, (line && !a.atPoint) || a.confirm ? 0 : a.within);   // v0.0.878 (E5): a Line with a Distance shows it
  const head = a.act ? a.act : tagW, tag = a.act ? tagW : "";
  let text = "", warn = false, note = "";
  // v0.0.961 (book, Chapter 3, Over heads and under feet): one Bane for both, over (under) them and in empty air
  const air = !!a.air?.is && !a.air.said, bane = !!a.over || air, noAir = air && a.pays === false;
  if (a.confirm) {
    text = (a.targets ? `Targets: ${a.targets}.` : "No creature in the area.") + (bane ? " 1 Bane." : "");
    note = a.noLoE ? `No Line of Effect: ${a.noLoE}.` : "";
  } else if (a.atPoint && !a.started) text = `Choose the Point of Origin (within ${Number(a.within) || 0} sq.). Esc goes back.`;   // v0.0.878 (E5, book: Line, With a Distance)
  else if (a.atPoint && a.placed && a.far) { text = `Too far: ${Number(a.inside) || 0} of ${Number(a.total) || 0} squares within ${Number(a.within) || 0} sq. (half needed).`; warn = true; }
  else if (a.placed && a.noOrg) { text = "No Line of Effect to the Point of Origin."; warn = true; }   // v0.0.931 (book, Chapter 3, Areas)
  else if (a.placed && a.far) { text = `Too far: ${Number(a.dist) || 0} sq. (max ${Number(a.within) || 0}).`; warn = true; }
  else if (a.placed && noAir) { text = "In empty air: an Action with no roll and no Save can't."; warn = true; }
  else if (a.placed) text = `${a.count ?? ""}${a.cut ? " · cut by a wall" : ""}${bane ? " · 1 Bane" : ""}`;
  const youShow = emanation && (!!a.confirm ? !!a.around || !!a.over : true), onSquare = emanation && !!a.air && !a.on;   // on a square: "In empty air" stands where "You too" does
  return {
    head, tag, text, warn, note,
    tie: { show: line, on: line && !!a.tie, side: a.side === "right" ? "right" : "left" },
    ...(a.starts === undefined ? {} : { start: { at: Math.max(0, Number(a.startAt) || 0), of: Number(a.starts) || 0 } }),
    you: { show: youShow, on: youShow && !!a.you && !!a.around, off: youShow && !a.around, label: a.self === false ? "Target too" : "You too", ...(onSquare ? { hide: true } : {}) },
    main: { label: a.confirm ? "Apply" : a.atPoint && !a.started ? "Set origin" : "Place", off: !a.confirm && !(a.atPoint && !a.started) && (!a.placed || !!a.far || !!a.noOrg || noAir) },
    ...(a.over === undefined ? {} : { over: a.over }), ...(a.air ? { air: { on: air, off: !a.air.is, hide: emanation && !onSquare, row: line } } : {}),
    ...(a.ht ? { ht: a.ht } : {})   // v0.0.931: the height row { text, down, up (can it go), who (whose height it is, HTML) }
  };
}
/** G4: the "You too" toggle: a small box, filled when on (aria-pressed); off (an outline, in its place) while the area is around no creature. */
export const youTooHtml = (on, label = "You too", off = false) => `<button type="button" class="lb-you${on ? " on" : ""}" aria-pressed="${on ? "true" : "false"}"${off ? " disabled" : ""}><i class="lb-box" aria-hidden="true"></i>${esc_(label)}</button>`;
/** Sets an existing toggle to the state youTooHtml would draw. */
export function setYouToo(el, on, label = "You too", off = false) {
  if (!el) return;
  el.disabled = !!off; el.classList.toggle("on", !!on); el.setAttribute("aria-pressed", on ? "true" : "false");
  el.innerHTML = `<i class="lb-box" aria-hidden="true"></i>${esc_(label)}`;
}
const esc_ = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/** v0.0.931 (Lucas: the live placement): the Point of Origin's height, with its two buttons (Q and E do the same); fixed: a Line's, its user's height. */
export const heightRowHtml = h => h.fixed ? `<span class="lb-lbl">Height</span><b class="lb-z">${h.text}</b>` : `<span class="lb-lbl">Height</span><button type="button" class="lb-dn" aria-label="Lower"${h.down ? "" : " disabled"}>Q &minus;</button><b class="lb-z">${h.text}</b><button type="button" class="lb-up" aria-label="Raise"${h.up ? "" : " disabled"}>+ E</button><span class="lb-who">${h.who ?? ""}</span>`;
/** Sets an existing height row (nothing moves: the mouse may be on a button). */
export function setHeightRow(el, h) {
  if (!el || !h) return;
  if (!h.fixed) { el.querySelector(".lb-dn").disabled = !h.down; el.querySelector(".lb-up").disabled = !h.up; }
  el.querySelector(".lb-z").textContent = h.text; const who = el.querySelector(".lb-who"); if (who) who.innerHTML = h.who ?? "";
}
/** v0.0.961 (book, Chapter 3): Level, Over heads or Under feet (the R key takes the next), the words of the Area height window. */
export const placeRowHtml = over => `<span class="lb-lbl">Where (R)</span>${[[0, "Level"], [1, "Over heads"], [-1, "Under feet"]].map(([v, t]) => `<button type="button" class="lb-ov${v === over ? " fill" : ""}" data-over="${v}" aria-pressed="${v === over}">${t}</button>`).join("")}`;
/** The next one, for the key. */
export const nextOver = v => (v === 0 ? 1 : v > 0 ? -1 : 0);
/** The Point of Origin in empty air: on by itself; the user turns it off when something solid the map doesn't know is there (a tree). */
const airHtml = a => `<button type="button" class="lb-you lb-air${a.on ? " on" : ""}" aria-pressed="${a.on}"${a.off ? " disabled" : ""}${a.hide ? " hidden" : ""}><i class="lb-box" aria-hidden="true"></i>In empty air</button>`;
/** G4: the area bar's HTML from areaBarModel: the title, the sentence (the count, Too far, or the targets), the note, then the Ties (a Line),
 *  "You too" (an Emanation), the main button (Place, Apply) and Cancel. */
export function areaBarHtml(m, icon = "fa-burst") {
  const left = (m.tie.show ? tieFlipHtml(m.tie.on, m.tie.side) : "") + (m.start ? lineStartHtml(m.start) : "") + (m.you.show ? youTooHtml(m.you.on, m.you.label, m.you.off).replace(">", m.you.hide ? " hidden>" : ">") : "") + (m.air && !m.air.row ? airHtml(m.air) : "")
    + `<button type="button" class="lb-main fill"${m.main.off ? " disabled" : ""}>${m.main.label}</button>`;
  return askHtml({ icon, head: m.head, tag: m.tag, text: m.warn ? `<span class="lb-warn">${m.text}</span>` : m.text, note: m.note, lines: 2, ...(m.ht || m.over !== undefined ? { optsCls: "lb-ht",
    opts: (m.ht ? `<span class="lb-hr">${heightRowHtml(m.ht)}${m.air?.row ? airHtml(m.air) : ""}</span>` : "") + (m.over === undefined ? "" : `<span class="lb-hr lb-pr">${placeRowHtml(m.over)}</span>`) } : {}),
    left, give: '<button type="button" class="lb-give">Cancel</button>' });
}
/** Sets an existing area bar to a new model (only what changes: the sentence, the note, the toggles, the main button; nothing moves). */
export function setAreaBar(bar, m) {
  if (!bar) return;
  const tx = bar.querySelector(".lb-text");
  if (tx) tx.innerHTML = m.warn ? `<span class="lb-warn">${m.text}</span>` : m.text;
  const nt = bar.querySelector(".lb-note");
  if (nt) nt.innerHTML = m.note;
  if (m.ht) setHeightRow(bar.querySelector(".lb-ht"), m.ht);
  if (m.over !== undefined) for (const b of bar.querySelectorAll(".lb-ov")) { const on = Number(b.dataset.over) === m.over; b.classList.toggle("fill", on); b.setAttribute("aria-pressed", String(on)); }
  if (m.air) { const b = bar.querySelector(".lb-air"); setYouToo(b, m.air.on, "In empty air", m.air.off); b.hidden = !!m.air.hide; }
  if (m.tie.show) setTieFlip(bar.querySelector(".lb-tie"), m.tie.on, m.tie.side);
  if (m.start) { const b = bar.querySelector(".lb-start"); if (b) { b.disabled = m.start.of < 2; b.textContent = startLabel(m.start); } }
  if (m.you.show) { const b = bar.querySelector(".lb-you:not(.lb-air)"); setYouToo(b, m.you.on, m.you.label, m.you.off); if (b) b.hidden = !!m.you.hide; }
  const mb = bar.querySelector(".lb-main");
  if (mb) { mb.disabled = !!m.main.off; mb.textContent = m.main.label; }
}

/** G1 (P25 A and Lucas's notes): the Evade's swap, one button that goes both ways (Evade -> Advance -> Evade): its word names what it turns the
 *  movement into; on only while no square of the movement is spent (left >= total: before a move, or after an Undo brings it back). */
export function swapState({ mode = "evade", left = 0, total = 0 } = {}) {
  const adv = mode === "advance";
  return { label: adv ? "Evade" : "Advance", icon: adv ? "fa-wind" : "fa-person-running", on: Number(left) >= Number(total) && Number(total) > 0 };
}

/** G3 (L3 B): the Push's path, one button that flips (straight / diagonal: which way the straight line takes its tie); off while the hovered
 *  square has no tie (one straight line). Tab does the same. */
export const pathLabel = pref => `Path: ${pref === "diagonal" ? "diagonal" : "straight"}`;
export const pathFlipHtml = (tie, pref = "straight") => `<button type="button" class="lb-path" data-pref="${pref === "diagonal" ? "diagonal" : "straight"}"${tie ? "" : " disabled"}>${pathLabel(pref)}</button>`;
export function setPathFlip(el, tie, pref = "straight") {
  if (!el) return;
  el.disabled = !tie; el.dataset.pref = pref === "diagonal" ? "diagonal" : "straight"; el.textContent = pathLabel(pref);
}

/** G9 (P27 B): one question at a time. kinds: the waiting bars in order ({ free: a free movement's End move bar, which can stay open while
 *  something else is asked }). The one shown: the first that is not a free movement's, else the first; -1 for none. */
export function shownAsk(kinds = []) {
  if (!kinds.length) return -1;
  const k = kinds.findIndex(x => !x?.free);
  return k < 0 ? 0 : k;
}
/** G9 (P27 B): the line of the next question waiting: "Next: <b>Judge</b>, which creature?" (a question word lowercased after the comma);
 *  more: how many others wait after it. head: HTML; text: plain. */
export function nextLineHtml(head, text = "", more = 0) {
  const t = String(text ?? "").trim().replace(/^(Which|Who|What|Where|How|You)\b/, w => w.toLowerCase());
  return `Next: <b>${head}</b>${t ? `, ${esc_(t)}` : ""}${more > 0 ? ` (+${more})` : ""}`;
}
