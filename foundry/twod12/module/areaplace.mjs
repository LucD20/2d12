// v0.0.931 (Lucas, 2026-12-23: "when someone is placing it, if they increase height, it changes the shape automatically, shows a little window with
// the height calculation in real time"; the mockup foundry/mockups/area-height-live, side view A): height while an area is placed. The geometry is the
// Area Height Calculator's (areageom.mjs), so the window, the map and the targets always agree. Heights are in squares.
// Pure but for the two readers of a token (zOf, creatureOf) and the side view's place on the screen (sideViewEl).
import { esc } from "./util.mjs";
import { withHeight } from "./light.mjs";
import { cellIn2D, coneRow, coneSquares, cubeInArea, evaluateCreature, ownHeight } from "./areageom.mjs";
import { inLineHeight } from "./linearea.mjs";

export const HEIGHT_MAX = 6;   // squares above the ground (more when a creature you see is higher)
const unit = () => Number(globalThis.canvas?.scene?.grid?.distance ?? globalThis.canvas?.dimensions?.distance) || 1;
const cost = (a, b) => Math.max(Math.abs(a), Math.abs(b)) + Math.floor(Math.min(Math.abs(a), Math.abs(b)) / 2);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

/** A token's height in squares (its elevation). */
export const zOf = t => Math.round((Number((t?.document ?? t)?.elevation) || 0) / unit()) || 0;
/** The scene's grid units of a height in squares. */
export const elevationOf = z => z * unit();
/** The ground: the bottom of the Scene Level the creature is on (Foundry V14), else 0. */
export function groundLevel(levelId = null, scene = globalThis.canvas?.scene) {
  const lv = levelId ? scene?.levels?.get?.(levelId) : null, b = lv?.elevation?.bottom;
  return b === null || b === undefined || !Number.isFinite(Number(b)) ? 0 : Math.round(Number(b) / unit()) || 0;
}
/** A creature for the geometry: { x, y (its top-left square), z, size }. cells: its squares (template.mjs tokenCells). */
export function creatureOf(t, cells) {
  const x = Math.min(...cells.map(c => c.j)), y = Math.min(...cells.map(c => c.i));
  return { x, y, z: zOf(t), size: Math.max(1, Math.round(Number(t?.document?.width) || 1)), fly: t?.document?.movementAction === "fly" };
}

/**
 * The area for the geometry. a = { shape, n, z (the Point of Origin's height; around a creature, its own), corner ({ i, j }: a Burst's, the square whose
 * top-left corner it is), base (an Emanation's squares), cells (a Line's), height (a Line's), dir and tall (a Cone's: its direction, its user's height in
 * squares; base: the square it starts at) }.
 */
export function areaState({ shape, n, z = 0, corner = null, base = [], cells = [], height = 1, dir = null, tall = 1 } = {}) {
  if (shape === "burst") return { shape, radius: n, cx: corner.j, cy: corner.i, cz: z };
  if (shape === "line") return { shape, radius: n, cx: cells[0]?.j ?? 0, cy: cells[0]?.i ?? 0, cz: z, lineHeight: Math.max(1, Number(height) || 1), cells };
  if (shape === "cone") return { shape, radius: n, cx: base[0].j, cy: base[0].i, cz: z, dir, tall };
  const js = base.map(c => c.j), is = base.map(c => c.i), x = Math.min(...js), y = Math.min(...is);
  return { shape: "emanation", radius: n, cx: x, cy: y, cz: z, originSize: Math.max(Math.max(...js) - x, Math.max(...is) - y) + 1 };
}
const lineSet = st => (st.shape === "line" ? new Set(st.cells.map(c => `${c.j},${c.i}`)) : null);

/** The squares it covers at one height, of its squares seen from above. A Line stays level: its own squares (over heads or under feet: at that height). */
export const cellsAtLevel = (st, cells, level = 0) => (!st || (st.shape === "line" && !st.over) ? cells : cells.filter(c => cubeInArea(c.j, c.i, level, st, lineSet(st))));

/** Is this creature (creatureOf) in it: "hit", "above" or "below" (over or under it), "out" (not in its squares). */
export function heightVerdict(c, st) {
  if (st.shape === "line") {
    const set = lineSet(st);
    let over = false;
    for (let a = 0; a < c.size && !over; a++) for (let b = 0; b < c.size && !over; b++) over = set.has(`${c.x + b},${c.y + a}`);
    if (!over) return "out";
    if (st.over) { const at = st.over > 0 ? st.cz + st.lineHeight : st.cz - 1; return inLineHeight(at, c.z, c.size, 1) ? "hit" : c.z > at ? "above" : "below"; }
    return inLineHeight(st.cz, c.z, c.size, st.lineHeight) ? "hit" : c.z > st.cz ? "above" : "below";
  }
  const e = evaluateCreature(c, st);
  return e.hit ? "hit" : e.missedByHeight ? (e.reason === "Below blast" ? "below" : "above") : "out";
}

/** The lowest and the highest the Point of Origin goes, from the ground and the creatures this user sees. */
export function heightLimits(ground, creatures = []) {
  return { min: Math.min(ground, ...creatures.map(c => c.z)), max: Math.max(ground + HEIGHT_MAX, ...creatures.map(c => c.z + c.size + 1)) };
}
/** "ground", "2 sq. up", "1 sq. down". */
export const heightWord = (z, ground = 0) => (z === ground ? "ground" : z > ground ? `${z - ground} sq. up` : `${ground - z} sq. down`);

/** Book, Chapter 3, Over heads and under feet: an area over creatures' heads (1) or under their feet (-1). */
export const overName = v => (v > 0 ? "over heads" : v < 0 ? "under feet" : "level");
/** What its 1 Bane is for, on the roll: "Over heads", "In empty air", "Under feet, in empty air"; "" for none (one Bane, however many reasons). */
export function baneName(over = 0, air = false) {
  const t = [over ? overName(over) : "", air ? "in empty air" : ""].filter(Boolean).join(", ");
  return t && t[0].toUpperCase() + t.slice(1);
}
/** Where an area's Point of Origin is, in squares: { x0, x1, y0, y1, z0, z1 }: a corner (a Burst's), else a whole square. */
export function originBox(st) {
  const w = st.shape === "burst" ? 0 : 1;
  return { x0: st.cx, x1: st.cx + w, y0: st.cy, y1: st.cy + w, z0: st.cz, z1: st.cz + w };
}
const NEAR = 0.2;   // a wall drawn a little off the grid still touches the square's edge or corner
/** Pure: does a wall's segment ({ x1, y1, x2, y2 }, in squares) touch this Point of Origin (originBox)? */
export function wallTouches(b, w) {
  let lo = 0, hi = 1;
  for (const [p, d, a, z] of [[w.x1, w.x2 - w.x1, b.x0 - NEAR, b.x1 + NEAR], [w.y1, w.y2 - w.y1, b.y0 - NEAR, b.y1 + NEAR]]) {
    if (Math.abs(d) < 1e-9) { if (p < a || p > z) return false; continue; }
    const s = (a - p) / d, t = (z - p) / d;
    lo = Math.max(lo, Math.min(s, t)); hi = Math.min(hi, Math.max(s, t));
  }
  return lo <= hi;
}
/**
 * Pure (book, Chapter 3, In empty air): is the Point of Origin of an area with a Distance in empty air: not in or touching the space of a creature the user
 * perceives (creatures: creatureOf's), nor anything solid (the ground: solid true: a wall or a solid object touches it).
 */
export function inEmptyAir(st, { ground = 0, creatures = [], solid = false } = {}) {
  if (!st || solid) return false;
  const b = originBox(st), meet = (a0, a1, c0, c1) => a0 <= c1 + 0.01 && c0 <= a1 + 0.01;
  if (b.z0 <= ground) return false;
  return !creatures.some(c => meet(b.x0, b.x1, c.x, c.x + c.size) && meet(b.y0, b.y1, c.y, c.y + c.size) && meet(b.z0, b.z1, c.z, c.z + c.size));
}

/** Does the side view open: the height was changed, the area is over heads or under feet, or a creature in the area's squares (or the one it is around) isn't on the ground. */
export const sideOpens = ({ z, ground = 0, locked = false, list = [], aroundZ = null, over = 0 }) =>
  !!over || (!locked && z !== ground) || list.some(c => c.z !== ground) || (aroundZ !== null && aroundZ !== ground);

/** How far to the side of the Point of Origin a creature is drawn: { d (its nearest edge), right }. */
function sideOf(c, st) {
  let best = null;
  if (st.shape === "cone") {   // the nearest of its rows the creature is in (areageom.mjs coneRow)
    let d = Infinity;
    for (let a = 0; a < c.size; a++) for (let b = 0; b < c.size; b++) if (cellIn2D(c.x + b, c.y + a, st)) d = Math.min(d, coneRow(c.x + b - st.cx, c.y + a - st.cy, st.dir));
    return { d: Number.isFinite(d) ? d : 1, right: true };
  }
  if (st.shape === "line") {
    const k = st.cells.findIndex(q => q.j >= c.x && q.j < c.x + c.size && q.i >= c.y && q.i < c.y + c.size);
    return { d: Math.max(0, k), right: true };
  }
  const o = st.shape === "burst" ? 1 : st.originSize;
  for (let a = 0; a < c.size; a++) for (let b = 0; b < c.size; b++) {
    if (st.shape === "burst") {
      const dx = c.x + b + 0.5 - st.cx, d = Math.hypot(dx, c.y + a + 0.5 - st.cy) - 0.5;
      if (!best || d < best.d - 1e-9) best = { d, right: dx >= 0 };
    } else for (let p = 0; p < o; p++) for (let q = 0; q < o; q++) {
      const d = cost(c.y + a - st.cy - p, c.x + b - st.cx - q);
      if (!best || d < best.d) best = { d, right: c.x + c.size / 2 >= st.cx + o / 2 };
    }
  }
  return best;
}
/**
 * The side view's boxes: each creature at its real distance from the Point of Origin and its real height. Creatures at the same place, height, size and
 * result share one box and one row; one that would cover another goes to the other side, else a little farther out.
 * list: [{ name, x, y, z, size, fly, status }]. Returns [{ num, x, w, z, status, fly, names }].
 */
export function sideBoxes(list, st) {
  const o = st.shape === "emanation" ? st.originSize : 0, out = [];
  const at = (s, size, right) => {
    if (st.shape === "burst") return right ? s.d : -s.d - size;
    if (st.shape === "line" || st.shape === "cone") return s.d;
    return s.d === 0 ? 0 : right ? o - 1 + s.d : -s.d - size + 1;
  };
  const hits = (x, c) => out.find(b => x < b.x + b.w - 0.1 && b.x < x + c.size - 0.1 && c.z < b.z + b.w && b.z < c.z + c.size);
  for (const { c, s } of list.map(c => ({ c, s: sideOf(c, st) })).sort((a, b) => a.s.d - b.s.d || a.c.z - b.c.z)) {
    let x = at(s, c.size, s.right), hit = hits(x, c);
    if (hit && !(hit.z === c.z && hit.w === c.size && hit.status === c.status)) {
      const m = at(s, c.size, !s.right);
      if (st.shape !== "line" && st.shape !== "cone" && !hits(m, c)) { x = m; hit = null; } else for (const dir = x >= 0 ? 0.25 : -0.25; hit && !(hit.z === c.z && hit.w === c.size && hit.status === c.status);) { x += dir; hit = hits(x, c); }
    }
    if (hit) { hit.names.push(c.name); continue; }
    out.push({ x, w: c.size, z: c.z, status: c.status, fly: !!c.fly, names: [c.name] });
  }
  return out.sort((a, b) => a.x - b.x || a.z - b.z).map((b, k) => ({ num: k + 1, ...b }));
}

/**
 * Pure (v0.0.964): a Cone from the side, by its rows (1: beside its creature): [{ x (the row), z, part (only some of the row's squares reach that height) }],
 * over heads and under feet too.
 */
export function coneSide(st) {
  const rows = new Map(), own = ownHeight(st), out = [];
  for (const c of coneSquares({ x: st.cx, y: st.cy }, st.dir, st.radius)) { const r = coneRow(c.x - st.cx, c.y - st.cy, st.dir); rows.set(r, [...(rows.get(r) ?? []), c]); }
  for (const [x, cells] of rows) for (let z = own.lo - st.radius; z <= own.hi + st.radius; z++) {
    const k = cells.filter(c => cubeInArea(c.x, c.y, z, st)).length;
    if (k) out.push({ x, z, part: k < cells.length });
  }
  return out;
}

const ROWS = 8;
const WORD = { hit: "Hit", above: "Above", below: "Below" };
const MARK = { hit: '<rect x="1" y="1" width="7" height="7"/>', above: '<path d="M4.5 1 8.5 8H.5Z"/>', below: '<path d="M.5 1h8L4.5 8Z"/>' };
/**
 * The side view (HTML). a = { st, ground, list (sideBoxes'; none when it can't be placed), bad (it can't be placed here), dist: { total, flat, up, down, max, far } or null }.
 * The colors are the stylesheet's (overlays.css .twod12-areaside).
 */
export function sideViewHtml({ st, ground = 0, list = [], bad = false, dist = null } = {}) {
  const n = st.radius, em = st.shape === "emanation", cone = st.shape === "cone" ? coneSide(st) : null, o = em ? st.originSize : 1, boxes = sideBoxes(list, st);
  const span = st.shape === "burst" ? [-(n + 1), n + 1] : em ? [-(n + 1), o + n + 1] : cone ? [-st.tall, Math.max(...cone.map(c => c.x)) + 2] : [-1, Math.max(1, st.cells.length) + 1];
  const x0 = Math.min(span[0], ...boxes.map(b => Math.floor(b.x))), x1 = Math.max(span[1], ...boxes.map(b => Math.ceil(b.x + b.w)));
  const lo = Math.min(ground, st.cz - (st.over < 0 ? 1 : 0), ...boxes.map(b => b.z));
  const top = Math.max(ground + 3, st.cz + (st.shape === "line" ? st.lineHeight + (st.over > 0 ? 1 : 0) : em ? o + n : cone ? st.tall : n), ...(cone ?? []).map(c => c.z + 1), ...boxes.map(b => b.z + b.w));
  const U = Math.max(8, Math.min(14, Math.floor(140 / (top - lo)), Math.floor(212 / (x1 - x0))));
  const AX = 20, PT = 8, W = AX + (x1 - x0) * U + 4, H = PT + (top - lo) * U + 7;
  const X = x => +(AX + (x - x0) * U).toFixed(1), Y = z => +(PT + (top - z) * U).toFixed(1), step = Math.max(2, Math.ceil(14 / U));
  let g = "";
  for (let z = lo; z <= top; z++) {
    g += `<path class="sv-lv" d="M${AX} ${Y(z)}H${W - 4}"/>`;
    if ((z - ground) % step === 0) g += `<text class="sv-ax" x="${AX - 5}" y="${Y(z) + 4}" text-anchor="end">${z - ground}</text>`;
  }
  const cls = `sv-area${bad ? " bad" : ""}`;
  const own = ownHeight(st), one = (x, z, w = 1) => `<rect class="${cls}" x="${X(x)}" y="${Y(z + 1)}" width="${w * U}" height="${U}"/>`;
  if (cone) { for (const c of cone) if (c.z >= lo) g += c.part ? one(c.x, c.z).replace('class="', 'class="part ') : one(c.x, c.z); }   // fainter: only some of that row's squares reach there
  else if (st.over && st.shape !== "line") {   // over heads or under feet: the squares it reaches there, seen from the middle row
    for (let z = lo; z < top; z++) for (let x = -n; x < (em ? o : 0) + n; x++) if (cubeInArea(st.cx + x, st.cy, z, st)) g += one(x, z);
  } else if (st.shape === "burst") g += `<svg x="${AX}" y="${PT}" width="${W - 4 - AX}" height="${(top - lo) * U}"><circle class="${cls}" cx="${X(0) - AX}" cy="${Y(st.cz) - PT}" r="${n * U}"/></svg>`;
  else if (em) {
    for (let z = lo; z < top; z++) for (let x = -n; x < o + n; x++) {
      const d = x < 0 ? -x : x >= o ? x - o + 1 : 0, dz = z < st.cz ? st.cz - z : z >= st.cz + o ? z - st.cz - o + 1 : 0;
      if (withHeight(d, dz) <= n) g += `<rect class="${cls}" x="${X(x)}" y="${Y(z + 1)}" width="${U}" height="${U}"/>`;
    }
  } else if (st.over) g += one(0, st.over > 0 ? own.hi + 1 : own.lo - 1, st.cells.length);
  else g += `<rect class="${cls}" x="${X(0)}" y="${Y(st.cz + st.lineHeight)}" width="${st.cells.length * U}" height="${st.lineHeight * U}"/>`;
  g += `<path class="sv-gr" d="M${AX} ${Y(ground)}H${W - 4}"/>`;
  for (const b of boxes) {
    const x = X(b.x), y = Y(b.z + b.w), s = b.w * U, h = Y(ground) - y - s;
    if (h > 0) g += b.fly ? `<path class="sv-fly" d="M${x + s / 2} ${y + s}V${Y(ground)}"/>` : `<rect class="sv-prop" x="${x}" y="${y + s}" width="${s}" height="${h}"/>`;
    g += `<rect class="sv-box ${b.status}" x="${x + 1}" y="${y + 1}" width="${s - 2}" height="${s - 2}"/><text class="sv-num ${b.status}" x="${x + s / 2}" y="${y + s / 2 + 4}" text-anchor="middle">${b.num}</text>`;
  }
  if (st.shape === "burst") g += `<rect class="sv-org" x="${X(0) - 4}" y="${Y(st.cz) - 4}" width="8" height="8" transform="rotate(45 ${X(0)} ${Y(st.cz)})"/>`;
  else if (em) g += `<rect class="sv-src" x="${X(0)}" y="${Y(st.cz + o)}" width="${o * U}" height="${o * U}"/>`;
  else if (cone) g += `<rect class="sv-src" x="${X(1 - st.tall)}" y="${Y(st.cz + st.tall)}" width="${st.tall * U}" height="${st.tall * U}"/>`;
  const rows = boxes.slice(0, ROWS).map(b => `<div class="sv-row ${b.status}"><i>${b.num}</i><span class="nm">${esc(b.names.join(", "))}</span><span class="at">${heightWord(b.z, ground)}</span>`
    + `<span class="st"><svg width="9" height="9" aria-hidden="true">${MARK[b.status]}</svg>${WORD[b.status]}</span></div>`).join("");
  const more = boxes.length > ROWS ? `<div class="sv-dist">and ${boxes.length - ROWS} more</div>` : "";
  const head = st.shape === "line" || cone ? `${cone ? "Cone" : "Line"} ${st.cz === ground ? "on the ground" : heightWord(st.cz, ground)}` : `Origin ${st.cz === ground ? "on the ground" : heightWord(st.cz, ground)}`;
  const how = st.over ? `, ${overName(st.over)}` : "";
  const d = dist && dist.up > 0 ? `<div class="sv-dist${dist.far ? " warn" : ""}">Distance ${dist.total} sq. (${dist.flat} flat, ${dist.up} ${dist.down ? "down" : "up"}; max ${dist.max})</div>` : "";
  return `<div class="sv-head"><b>Side view</b><span>${head}${how}</span></div><svg class="sv-pic" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}</svg>${rows}${more}${d}`;
}

/** The count's words for the creatures over and under it, and the squares when it reaches none. */
export const missWords = (above, below) => [above ? `${above} above` : "", below ? `${below} below` : ""].filter(Boolean);
export const groundWords = n => `${plural(n, "square")} at ground level`;

/** Foundry: the side view's element, over the bar (over the whole HUD when the bar is in it). It takes no clicks: the map under it still works. */
export function sideViewEl(bar) {
  const el = document.createElement("div");
  el.className = "twod12-areaside"; el.hidden = true;
  document.body.append(el);
  import("./theme.mjs").then(m => m.themePortals(el)).catch(() => { /* no theme */ });   // not at the top: it needs Foundry's windows
  let was = "";
  return {
    set(html) {
      if (html !== was) { was = html; el.innerHTML = html; el.hidden = !html; }
      if (!html) return;
      const b = bar.getBoundingClientRect(), box = (bar.closest(".hb-bar-wrap, .hud-ask") ?? bar).getBoundingClientRect(), w = el.offsetWidth;
      el.style.left = `${Math.round(Math.max(4, Math.min(window.innerWidth - w - 4, b.left)))}px`;
      el.style.bottom = `${Math.round(window.innerHeight - box.top + 4)}px`;
    },
    remove() { el.remove(); }
  };
}
