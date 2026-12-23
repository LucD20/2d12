// v0.0.933 (Lucas, 2026-12-23: "Build by column"; the mockup foundry/mockups/area-height-window): the Area height window's pictures and list, pure.
// R is areaheight.mjs evalState's answer, in the frame's own squares: x to the right, y down, heights from the ground. Two maps at one square size: from
// above, and from the side right under it, so a creature is straight below its place on the map. The pictures keep the map's dark colors in both themes.
import { esc } from "./util.mjs";
import { cubeInArea } from "./areageom.mjs";
import { heightWord } from "./areaplace.mjs";

export const COLS = 16, ROWS = 10, CELL = 28, AXIS = 22, STRIP = 16, ZROWS = 10, ZCAP = 18;
const INK = "#efe6d5", DARK = "#16110e", BOARD = "#2b2722", VEIL = "#0b0908", WALL = "#8a7b62", STONE = "#4a4136", BADGE = "#171411", PALE = "#cdbb9d";
const SIDE = { ally: "#2e5c6b", foe: "#7a2c29", neutral: "#5c5344" };
export const WORD = { hit: "Hit", above: "Above", below: "Below", blocked: "Blocked" };
const MARK = { hit: '<rect x="1" y="1" width="7" height="7" fill="currentColor"/>', above: '<path d="M4.5 1 8.5 8H.5Z" fill="currentColor"/>', below: '<path d="M.5 1h8L4.5 8Z" fill="currentColor"/>',
  blocked: '<path d="M1.5 1.5l6 6m0-6l-6 6" stroke="currentColor" stroke-width="2" fill="none"/>' };
const LIT = { hit: "#e6c67c", blocked: "#f0a59d", above: INK, below: INK };
const RING = { hit: `stroke="${LIT.hit}" stroke-width="3"`, blocked: `stroke="${LIT.blocked}" stroke-width="2" stroke-dasharray="5 4"`, above: `stroke="${PALE}" stroke-width="2" stroke-dasharray="5 4"`, below: `stroke="${PALE}" stroke-width="2" stroke-dasharray="5 4"` };
const tint = ok => ({ col: ok ? "#a88540" : "#d9534a", edge: ok ? "#e6c67c" : "#f0776d", op: ok ? 0.45 : 0.3 });
const fix = n => +Number(n).toFixed(1);
/** A Line and a Cone start at a creature and are aimed. */
export const aimed = shape => shape === "line" || shape === "cone";
export const shapeName = shape => ({ burst: "Burst", emanation: "Emanation", line: "Line", cone: "Cone" })[shape];
/** v0.0.958 (book, Chapter 3): an area over creatures' heads (1) or under their feet (-1). */
export const overName = v => (v > 0 ? "over heads" : v < 0 ? "under feet" : "level");
/** Is a cube of the frame in the area (a Line's squares ride in st.set). */
export const cube = (x, y, k, st) => cubeInArea(x, y, k, st, st.set ?? null);

function token(c, cx, cy, { dim = false } = {}) {
  const r = c.size * CELL / 2;
  const face = c.heard
    ? `<circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="${BADGE}" stroke="${PALE}" stroke-width="1.5" stroke-dasharray="3 3"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">?</text>`
    : `<circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="${SIDE[c.side] ?? SIDE.neutral}" stroke="${c.eye ? INK : "#120f0c"}" stroke-width="2"/><text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${esc(c.abbr)}</text>`;
  return `<g data-ah-cre="${esc(c.id)}"><g${dim ? ' opacity=".5"' : ""}>${face}</g>${c.num ? `<circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="none" ${RING[c.status]}/>` : ""}</g>`;
}
/**
 * The words over the tokens: each creature's number and result (with its height, on the map from above: plate), and its name. A label goes where it hides
 * no token and no other label: over its token, else at its right, its left, or higher. A name with no such place is left out (the list has it).
 * items: [{ c, cx, cy, dim, plate }].
 */
function labels(items, maxW, maxH) {
  const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const toks = items.map(({ c, cx, cy }) => { const r = c.size * CELL / 2 - 4; return { c, x: cx - r, y: cy - r, w: 2 * r, h: 2 * r }; }), placed = [];
  const fits = (q, own = null) => q.x >= 0 && q.y >= 0 && q.x + q.w <= maxW && q.y + q.h <= maxH && !placed.some(p => over(q, p)) && !toks.some(t => t.c !== own && over(q, t));
  let g = "", names = "";
  for (const { c, cx, cy, plate } of items) {
    const nw = c.num ? (c.num > 9 ? 36 : 29) : 0, w = nw + (plate ? 26 : 0), r = c.size * CELL / 2;
    if (!w) continue;
    const spots = [[cx - w / 2, cy - r - 14], [cx + r + 1, cy - 8], [cx - r - 1 - w, cy - 8], [cx - w / 2, cy - r - 31], [cx + r - 6, cy - r - 14], [cx - r + 6 - w, cy - r - 14], [cx - w / 2, cy + r - 2]].map(([x, y]) => ({ x: fix(x), y: fix(y), w, h: 16 }));
    const q = spots.find(z => fits(z, c)) ?? spots.find(z => z.x >= 0 && z.y >= 0 && !placed.some(p => over(z, p))) ?? { ...spots[0], x: Math.max(0, Math.min(maxW - w, spots[0].x)), y: Math.max(0, spots[0].y) };
    placed.push(q);
    if (nw) g += `<g class="ah-bdg" color="${LIT[c.status]}" pointer-events="none"><rect x="${q.x}" y="${q.y}" width="${nw}" height="16" fill="${BADGE}" stroke="${LIT[c.status]}"/><text x="${q.x + (nw - 13) / 2}" y="${q.y + 12}" text-anchor="middle" font-size="11" font-weight="700" fill="${LIT[c.status]}">${c.num}</text><svg x="${q.x + nw - 13}" y="${q.y + 3.5}" width="9" height="9">${MARK[c.status]}</svg></g>`;
    if (plate) g += `<g pointer-events="none"><rect x="${q.x + nw}" y="${q.y}" width="26" height="16" fill="${BADGE}" stroke="#6b5d45"/><text x="${q.x + nw + 13}" y="${q.y + 12}" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}">${c.z > 0 ? "+" : "\u2212"}${Math.abs(c.z)}</text></g>`;
  }
  for (const { c, cx, cy, dim } of items) {
    const text = c.heard ? "Heard" : c.name, w = text.length * 6.4 + 4, r = c.size * CELL / 2;
    const q = [cy + r + 11, cy - r - 4].map(y => ({ x: cx - w / 2, y: y - 9, w, h: 11, at: y })).find(z => fits(z, c));
    if (!q) continue;
    placed.push(q);
    names += `<text x="${cx}" y="${q.at}" text-anchor="middle" font-size="12" font-weight="600" fill="${c.heard ? PALE : INK}" stroke="${DARK}" stroke-width="3" paint-order="stroke" pointer-events="none"${dim ? ' opacity=".6"' : ""}>${esc(text)}</text>`;
  }
  return names + g;
}
function outline(cells, attrs) {
  const set = new Set(cells.map(c => `${c.x},${c.y}`)), has = (x, y) => set.has(`${x},${y}`);
  let d = "";
  for (const c of cells) {
    const x = c.x * CELL, y = c.y * CELL;
    if (!has(c.x, c.y - 1)) d += `M${x} ${y}h${CELL}`;
    if (!has(c.x, c.y + 1)) d += `M${x} ${y + CELL}h${CELL}`;
    if (!has(c.x - 1, c.y)) d += `M${x} ${y}v${CELL}`;
    if (!has(c.x + 1, c.y)) d += `M${x + CELL} ${y}v${CELL}`;
  }
  return d ? `<path d="${d}" fill="none" ${attrs}/>` : "";
}
const squares = (cells, attrs) => (cells.length ? `<path d="${cells.map(c => `M${c.x * CELL} ${c.y * CELL}h${CELL}v${CELL}h${-CELL}z`).join("")}" ${attrs}/>` : "");
const lines = (cols, rows) => { let d = ""; for (let j = 1; j < cols; j++) d += `M${j * CELL} 0v${rows * CELL}`; for (let i = 1; i < rows; i++) d += `M0 ${i * CELL}h${cols * CELL}`; return `<path d="${d}" stroke="${INK}" stroke-opacity=".08" fill="none"/>`; };
const diamond = (x, y, ok) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="${ok ? INK : tint(false).edge}" stroke="${DARK}" transform="rotate(45 ${x} ${y})" pointer-events="none"/>`;

/** The map from above: the squares out of sight are covered, and nothing in them is drawn. */
export function mapSvg(R) {
  const W = COLS * CELL, H = ROWS * CELL, T = tint(R.ok), st = R.st;
  const area = st ? squares(R.ground, `fill="${T.col}" fill-opacity="${T.op}"`) + (R.reach.length !== R.ground.length ? outline(R.reach, `stroke="${T.edge}" stroke-width="2" stroke-dasharray="7 5"`) : "") + outline(R.ground, `stroke="${T.edge}" stroke-width="2"`) : "";
  let g = `<rect width="${W}" height="${H}" fill="${BOARD}"/>${lines(COLS, ROWS)}${R.ok ? area : ""}${squares(R.veil, `fill="${VEIL}"`)}`;
  if (R.walls.length) g += `<path d="${R.walls.map(w => `M${fix(w.x1 * CELL)} ${fix(w.y1 * CELL)}L${fix(w.x2 * CELL)} ${fix(w.y2 * CELL)}`).join("")}" stroke="${WALL}" stroke-width="5" stroke-linecap="square" fill="none"/>`;
  if (!R.ok) g += area;
  let out = "";
  if (st && R.row >= 0 && R.row < ROWS) {   // the row the side view cuts
    const y = (R.row + 0.5) * CELL;
    g += `<path d="M0 ${y}H${W}" stroke="${INK}" stroke-opacity=".6" pointer-events="none"/>`;
    out = `<path d="M${AXIS - 12} ${y - 5}l8 5-8 5z" fill="var(--ui-ink)"/>`;
  }
  if (st && !aimed(st.shape) && !R.around) g += diamond(R.origin.x * CELL, R.origin.y * CELL, R.ok);
  const items = [];
  for (const c of R.creatures) {
    const cx = (c.x + c.size / 2) * CELL, cy = (c.y + c.size / 2) * CELL;
    if (cx < -CELL || cx > W + CELL || cy < -CELL || cy > H + CELL) continue;
    g += token(c, cx, cy);
    items.push({ c, cx, cy, plate: !!c.z });
  }
  g += labels(items, W, H);
  return `<svg class="ah-map" width="${W + AXIS}" height="${H}" viewBox="0 0 ${W + AXIS} ${H}" role="img" aria-label="The map from above">${out}<svg x="${AXIS}" width="${W}" height="${H}">${g}</svg></svg>`;
}

/**
 * The side view, by the map's columns: filled, the cut through one row of the map (R.row); dashed, the widest the area is over every row. A creature on
 * another row can stand inside the outline and still be missed: its ring and its mark give the real result.
 */
export function sideSvg(R) {
  const lo = R.lo, hi = R.hi, W = COLS * CELL, H = (hi - lo) * CELL, T = tint(R.ok), st = R.st, row = R.row, Y = z => (hi - z) * CELL;
  let ax = "", inner = "", over = "";
  for (let k = lo; k < hi; k++) ax += `<text class="ah-ax" x="${AXIS - 6}" y="${Y(k) + 4}" text-anchor="end" font-size="11">${k < 0 ? "\u2212" : ""}${Math.abs(k)}</text>`;
  // the front ones: on the cut row, then whoever is in the area; one that would hide another is moved a little aside
  const far = c => (row >= c.y && row < c.y + c.size ? 0 : Math.min(Math.abs(row - c.y), Math.abs(row - c.y - c.size + 1)) + (c.num ? 0 : 0.5));
  const cs = R.creatures.filter(c => c.x + c.size > 0 && c.x < COLS).map(c => ({ c, far: far(c) })).sort((a, b) => a.far - b.far), put = [];
  for (const t of cs) {
    t.off = 9 * put.filter(p => t.c.x < p.x + p.size && p.x < t.c.x + t.c.size && t.c.z < p.z + p.size && p.z < t.c.z + t.c.size).length;
    put.push(t.c);
  }
  for (const { c, off } of cs) if (c.z > 0 && !c.fly) inner += `<rect x="${c.x * CELL + off}" y="${Y(c.z)}" width="${c.size * CELL}" height="${c.z * CELL}" fill="${STONE}" stroke="#120f0c"/>`;   // what it stands on
  if (st) {
    const cut = [], wide = [], o = st.shape === "emanation" ? st.originSize : 1;
    for (let k = lo; k < hi; k++) for (let x = 0; x < COLS; x++) {
      if (cube(x, row, k, st)) cut.push({ x, y: hi - 1 - k });
      let any = false;
      if (st.shape === "line") any = st.cells.some(c => c.j === x && cube(x, c.i, k, st));
      else for (let y = st.cy - st.radius; y < st.cy + o + st.radius && !any; y++) any = cube(x, y, k, st);
      if (any) wide.push({ x, y: hi - 1 - k });
    }
    inner += squares(cut, `fill="${T.col}" fill-opacity="${T.op}"`) + outline(wide, `stroke="${T.edge}" stroke-width="1.5" stroke-dasharray="7 5"`);
    if (st.shape === "burst" && st.over) { inner += outline(cut, `stroke="${T.edge}" stroke-width="2"`); over += diamond(st.cx * CELL, Y(st.cz), R.ok); }
    else if (st.shape === "burst") {   // the sphere's own curve in this row
      const dy = row + 0.5 - st.cy, r2 = st.radius * st.radius - dy * dy;
      if (r2 > 0) inner += `<circle cx="${st.cx * CELL}" cy="${Y(st.cz)}" r="${fix(Math.sqrt(r2) * CELL)}" fill="none" stroke="${T.edge}" stroke-width="1.5"/>`;
      over += diamond(st.cx * CELL, Y(st.cz), R.ok);
    } else {
      inner += outline(cut, `stroke="${T.edge}" stroke-width="2"`);
      if (st.shape === "emanation") over += `<rect x="${st.cx * CELL}" y="${Y(st.cz + o)}" width="${o * CELL}" height="${o * CELL}" fill="none" stroke="${R.ok ? INK : T.edge}" stroke-width="2" pointer-events="none"/>`;
    }
  }
  const mid = row + 0.5;
  for (const w of R.walls) {   // the walls in sight that this row meets
    if (Math.min(w.y1, w.y2) > mid || Math.max(w.y1, w.y2) <= mid || w.y1 === w.y2) continue;
    const x = fix((w.x1 + (w.x2 - w.x1) * (mid - w.y1) / (w.y2 - w.y1)) * CELL);
    inner += `<path d="M${x} 0V${H}" stroke="${WALL}" stroke-width="5"/>`;
  }
  const items = [];
  for (const { c, far, off } of cs.reverse()) {
    const s = c.size * CELL, cx = c.x * CELL + off + s / 2, cy = Y(c.z + c.size) + s / 2, dim = far > 0 && !c.num;
    if (c.fly && c.z > 0) over += `<path d="M${cx} ${cy + s / 2}V${Y(0)}" stroke="${PALE}" stroke-dasharray="3 3"${dim ? ' opacity=".5"' : ""}/>`;
    over += token(c, cx, cy, { dim });
    items.unshift({ c, cx, cy, dim });
  }
  return `<svg class="ah-side" width="${W + AXIS}" height="${H + STRIP}" viewBox="0 0 ${W + AXIS} ${H + STRIP}" role="img" aria-label="The side view">${ax}<svg x="${AXIS}" width="${W}" height="${H + STRIP}">`
    + `<rect width="${W}" height="${H + STRIP}" fill="${BOARD}"/><rect y="${Y(0)}" width="${W}" height="${H + STRIP - Y(0)}" fill="#211d19"/>${lines(COLS, hi - lo)}<svg width="${W}" height="${H}">${inner}</svg>`
    + `<path d="M0 ${Y(0)}H${W}" stroke="${INK}" stroke-width="2"/>${over}${labels(items, W, H + STRIP)}</svg></svg>`;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** "2 enemies, 1 ally hit. 1 above." */
export function totalText(R) {
  if (!R.st) return R.say ?? "";
  if (!R.ok) return "No Line of Effect to the Point of Origin.";
  const n = (st, side) => R.creatures.filter(c => c.status === st && (!side || (c.heard ? "unseen" : c.side) === side)).length;
  const hit = [["foe", "enemy", "enemies"], ["ally", "ally", "allies"], ["neutral", "neutral", "neutral"], ["unseen", "unseen", "unseen"]].map(([s, a, b]) => (n("hit", s) ? plural(n("hit", s), a, b) : "")).filter(Boolean);
  const rest = ["above", "below", "blocked"].map(s => (n(s) ? `${n(s)} ${s}` : "")).filter(Boolean);
  return `${hit.length ? `${hit.join(", ")} hit.` : "Nobody hit."}${rest.length ? ` ${rest.join(", ")}.` : ""}${R.cut ? " The Line stops at a wall." : ""}`;
}
export function listHtml(R) {
  const list = R.creatures.filter(c => c.num).sort((a, b) => a.num - b.num);
  const rows = list.map(c => `<button type="button" class="ah-row ${c.status}" data-ah-cut="${esc(c.id)}"><i>${c.num}</i><span class="nm">${c.heard ? "? (heard, not seen)" : esc(c.name)}</span><span class="at">${heightWord(c.z)}</span><span class="st"><svg width="9" height="9" aria-hidden="true">${MARK[c.status]}</svg>${WORD[c.status]}</span></button>`).join("");
  return `<div class="ah-lh">Who is hit</div><div class="ah-total${R.st && !R.ok ? " warn" : ""}" role="status">${totalText(R)}</div><div class="ah-rows">${rows}</div>`
    + (list.some(c => c.status === "blocked") ? '<div class="ah-note">Blocked: a wall stands between it and the Point of Origin.</div>' : "");
}

/** The whole window. u = { shape, n, side }; R = null: say why (msg). */
export function areaHeightHtml(u, R, msg = "") {
  if (!R) return `<div class="ah"><p class="ah-empty">${esc(msg)}</p></div>`;
  const isLine = u.shape === "line", z = R.z, [min, max] = sizes(u.shape);
  const b = (act, text, { off = false, on = null, label = "", cls = "ah-btn" } = {}) => `<button type="button" class="${cls}${on ? " on" : ""}" data-ah-act="${act}"${label ? ` aria-label="${label}"` : ""}${on === null ? "" : ` aria-pressed="${on}"`}${off ? " disabled" : ""}>${text}</button>`;
  const seg = (list, key, now) => `<span class="ah-seg">${list.map(([k, t]) => b(`${key}:${k}`, t, { on: now === k, cls: "" })).join("")}</span>`;
  const bar = `<div class="ah-bar">${seg([["burst", "Burst"], ["emanation", "Emanation"], ["line", "Line"], ["cone", "Cone"]], "shape", u.shape)}`
    + `<span class="ah-grp">Size ${b("n-", "&minus;", { off: u.n <= min, label: "Smaller" })}<b class="n">${u.n}</b>${b("n+", "+", { off: u.n >= max, label: "Larger" })}</span>`
    + `<span class="ah-grp">Height ${b("z-", "Q &minus;", { off: !!R.locked || z <= R.min, label: "Lower" })}<b class="h">${heightWord(z)}</b>${b("z+", "+ E", { off: !!R.locked || z >= R.max, label: "Raise" })}<span class="who">${R.locked ? `${esc(R.locked)}'s` : ""}</span></span>`
    + `<span class="ah-grp">Place ${seg([["0", "Level"], ["1", "Over heads"], ["-1", "Under feet"]], "over", String(u.over ?? 0))}${u.over ? "1 Bane" : ""}</span>`
    + (isLine ? `<span class="ah-grp">Ties ${seg([["left", "Left"], ["right", "Right"]], "side", u.side)}</span>` : "") + "</div>";
  const heard = R.creatures.some(c => c.heard), hidden = R.veil.length > 0;
  const by = `${R.eye ? `<b>Seen by ${esc(R.eye)}.</b>` : "<b>Seen by the GM:</b> everyone."}${heard ? " A creature only heard is a \"?\"." : hidden ? " The dark squares are out of sight." : ""}${!R.eye && R.st && aimed(u.shape) ? ` Drag from a creature to start the ${shapeName(u.shape)} at it.` : ""} Right-drag moves the map.`;
  const cut = R.st ? `<div class="ah-cut"><span><b>Side view</b>, under the map: the cut through ${R.row === R.mid ? (R.st.shape === "cone" ? "the middle of the Cone" : "the Point of Origin's row") : `the row of ${esc(R.cutName || "another creature")}`}.</span>${b("center", "Center", { off: R.centered })}</div>` : "";
  return `<div class="ah">${bar}<div class="ah-seen"><span>${by}</span>${b("snap", "Snapshot", { off: !R.st || !R.ok })}</div>`
    + `<div class="ah-cols"><div class="ah-stack"><div class="ah-pic" data-ah-pic="map">${mapSvg(R)}</div><div class="ah-pic" data-ah-pic="side">${sideSvg(R)}</div></div><div class="ah-right">${cut}${listHtml(R)}</div></div></div>`;
}
/** The sizes the window offers. */
export const sizes = shape => (shape === "line" ? [2, 12] : [1, 10]);
