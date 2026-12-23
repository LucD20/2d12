// Mockup only (damage-icons): the small helpers the five sets draw with. Every icon is on a 24 x 24 grid and takes its color from currentColor.
export const TYPES = [["Ac", "Acid"], ["Bl", "Blunt"], ["Co", "Cold"], ["El", "Electricity"], ["Fi", "Fire"], ["Fo", "Force"], ["Ho", "Holy"], ["Pi", "Pierce"], ["Ps", "Psychic"], ["Sl", "Slash"], ["Th", "Thunder"], ["Un", "Unholy"]];
// config.mjs subtypeColors (dark grounds) and subtypeInk (light grounds), copied 2026-12-22; build.mjs checks them against the file.
export const DARK = { Ac: "#8bc34a", Bl: "#b9a58c", Co: "#4fc3e8", El: "#e3cf3b", Fi: "#ef6a3a", Fo: "#a77ce8", Ho: "#e0a83a", Pi: "#a9b8a4", Ps: "#e07a9e", Sl: "#c3c9d1", Th: "#6f95c8", Un: "#c06ac0" };
export const INK = { Ac: "#376a0f", Bl: "#5a4a36", Co: "#116684", El: "#6e5d00", Fi: "#a63a17", Fo: "#6a35b8", Ho: "#805306", Pi: "#44513f", Ps: "#a3335c", Sl: "#4a5058", Th: "#1f4f8a", Un: "#6e2a6e" };

export const f = n => +n.toFixed(2);
const rad = d => d * Math.PI / 180;
export const line = a => "M" + a.map(p => `${f(p[0])} ${f(p[1])}`).join("L");
export const poly = a => line(a) + "Z";
export const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`;
export const fill = (d, extra = "") => `<path d="${d}"${extra ? " " + extra : ""}/>`;
export const hole = d => `<path fill-rule="evenodd" d="${d}"/>`;
export const stroke = (d, w, extra = 'stroke-linecap="round" stroke-linejoin="round"') => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" ${extra}/>`;
export const dot = (cx, cy, r) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}"/>`;
/** Points on a cubic curve. */
export const bez = (a, b, c, d, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
/** Points on a circle's arc; degrees, counted the way a compass is not: 0 is right, 90 is up. */
export const arc = (cx, cy, r, a0, a1, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + (a1 - a0) * i / n); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; });
export const spiral = (cx, cy, r0, r1, a0, turns, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = rad(a0) + t * turns * 2 * Math.PI, r = r0 + (r1 - r0) * t; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; });
export const mirror = a => a.map(([x, y]) => [24 - x, y]);
export const turn = (a, deg, cx = 12, cy = 12) => a.map(([x, y]) => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; });
/** A band along a line whose width changes: w(t) is the full width at t (0 to 1). */
export const taper = (pts, w) => {
  const L = [], R = [], n = pts.length - 1;
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], k = (w(i / n) / 2) / (Math.hypot(dx, dy) || 1);
    L.push([p[0] - dy * k, p[1] + dx * k]); R.push([p[0] + dy * k, p[1] - dx * k]); });
  return poly([...L, ...R.reverse()]);
};
/** A ray from a centre: a band from r0 to r1 at an angle, w0 wide at its foot and w1 at its tip. */
export const ray = (cx, cy, deg, r0, r1, w0, w1) => { const c = Math.cos(rad(deg)), s = -Math.sin(rad(deg)), p = (r, w) => [[cx + r * c - s * w / 2, cy + r * s + c * w / 2], [cx + r * c + s * w / 2, cy + r * s - c * w / 2]]; const [a, b] = p(r0, w0), [d, e] = p(r1, w1); return poly([a, b, e, d]); };
/** A stroke of a broad pen held at an angle: thick across the nib, thin along it, never thinner than `min`. */
export const nib = (pts, w = 3.2, deg = 38, min = 1.5) => {
  const nx = Math.cos(rad(deg)) * w / 2, ny = -Math.sin(rad(deg)) * w / 2; let d = "";
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; d += poly([[a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny]]); }
  return `<path d="${d}"/>` + stroke(line(pts), min);
};
/** Moves and scales a finished drawing about the tile's centre: the centering pass (check.mjs says which need it). */
export const move = (markup, dx, dy, s = 1) => `<g transform="translate(${f(12 + dx - 12 * s)} ${f(12 + dy - 12 * s)}) scale(${s})">${markup}</g>`;
