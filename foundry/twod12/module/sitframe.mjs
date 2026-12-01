// v0.0.529 (Lucas, 2026-11-27: "use mockup A"; the mockup foundry/mockups/sit-fixed, rule A): a question asked on the map (an area, the pick bar, a
// Forced Movement, End movement, a Setup's movement, the Charge) is one frame with fixed bands, in one order: a title line (.lb-head), the text
// (.lb-text, a fixed number of lines), what changes (.lb-stat, lines of its own), the options (.lb-opts), the keys (.lb-keys), then one row of
// buttons (.lb-acts): the main ones from the left, the way out (.lb-give: Cancel, Pass, End movement, Give up, Don't move it, Cancel the Action,
// Later) at its right end. A button that can only sometimes be used keeps its place and is shown off (disabled), never hidden.
// In the HUD's Situational tab the bands are a column (styles/hud.css, v0.0.591: the title shown, the sentence and the status keeping their line
// while empty, the buttons last); elsewhere (the floating bar) they fall back into the old row. Pure: no Foundry, no DOM (tests t325, t344).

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

/** P11 B: why an enemy can't be Charged (its reason under its picture), "" when it can. need: the squares to move before it is in Range; line:
 *  a straight line reaches it (on either tie side) moving at least the minimum. */
export function chargeReason({ need = 0, min = 3, max = 6, line = true } = {}) {
  if (need < min) return "Too close";
  if (need > max) return "Too far";
  return line ? "" : "No straight line";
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
  return { tag: range, text: `Run straight at it (${min} to ${max} squares), then a Basic Attack (1A).` };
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
