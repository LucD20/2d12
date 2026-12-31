// The Rally Point symbols, drawn on a 24 x 24 grid. A part: [path, material, cut lines]. Materials: "c" the choice's color, "b" bronze.
// Modern: flat fills. Classic: the four flat tones of twod12/icons/health/grit-classic.svg (base, lit upper left, dark lower right, outline).
(() => {
const f = n => +n.toFixed(2), rad = d => d * Math.PI / 180;
const poly = a => "M" + a.map(p => `${f(p[0])} ${f(p[1])}`).join("L") + "Z";
const circ = (x, y, r) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`;
const bez = (a, b, c, d, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]); });
const taper = (pts, w) => { const L = [], R = [], n = pts.length - 1; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], k = w(i / n) / 2 / (Math.hypot(dx, dy) || 1); L.push([p[0] - dy * k, p[1] + dx * k]); R.push([p[0] + dy * k, p[1] - dx * k]); }); return poly([...L, ...R.reverse()]); };
const ray = (cx, cy, deg, r0, r1, w0, w1) => { const c = Math.cos(rad(deg)), s = -Math.sin(rad(deg)), p = (r, w) => [[cx + r * c - s * w / 2, cy + r * s + c * w / 2], [cx + r * c + s * w / 2, cy + r * s - c * w / 2]], [a, b] = p(r0, w0), [d, e] = p(r1, w1); return poly([a, b, e, d]); };
const horn = bez([2.6, 20.4], [10, 21.4], [15, 16.6], [17.4, 8.4]);
const feather = (a, b, w) => taper([[0, 0], ...bez(a, [a[0] + (b[0] - a[0]) * .35, a[1] + (b[1] - a[1]) * .35 - 1], [a[0] + (b[0] - a[0]) * .7, a[1] + (b[1] - a[1]) * .7 - .8], b)].slice(1), t => t > .7 ? w * Math.sqrt(Math.max(0, 1 - ((t - .7) / .3) ** 2)) * .98 + .02 : w * (.55 + .45 * t / .7));
const SYM = {
  banner: [["M3 3.2A1.9 1.9 0 0 1 6.8 3.2V22.6H3Z", "b"], ["M6.8 3.6C10.5 1.2 14.5 5.8 22.8 3.2L18.9 9.4L22.8 15.6C14.5 18 10.5 13.6 6.8 16Z", "c"]],
  horn: [[taper(horn, t => 3 + 8 * t ** 1.7), "c"], [poly([[10.8, 7], [11.6, 2.4], [24, 6], [22, 10.4]]), "b"], [poly([[.8, 18.4], [3.8, 18], [4, 22.6], [1, 22.6]]), "b"]],
  sunrise: [["M2.6 19.2H21.4V22.4H2.6Z", "b"], ["M4.6 17.4A7.4 7.4 0 0 1 19.4 17.4Z", "c"], ...[90, 42, 138].map(a => [ray(12, 17.4, a, 9.4, a === 90 ? 15.8 : 14.2, 3.4, 3.4), "c"])],
  wing: [[feather([6, 17.6], [15.4, 20.4], 5), "c"], [feather([5, 14], [19.4, 15.4], 5.2), "c"], [feather([5, 10], [21.8, 9.8], 5.4), "c"], [feather([5.2, 6.4], [23, 3.8], 5.2), "c"], ["M1.6 22.8C.4 14 1.6 6 8.6 2.4C10 4.6 9.4 7 8 9C6 12 5.6 17 5.4 22.8Z", "b"]],
  sprout: [["M4.2 22.6C5 18.6 19 18.6 19.8 22.6Z", "b"], ["M10.8 20.2V12H13.2V20.2Z", "c"], ["M12.4 15.4C4.4 16.4 .9 11.6 1.2 6.2C8 5.6 12.4 9 12.4 15.4Z", "c"], ["M11.8 12.6C11.4 5.2 15.8 1.4 22.6 1.4C23 8.4 19 12.8 11.8 12.6Z", "c"]],
  flame: [["M12.6 1C13.4 6 20.4 8.6 20.4 15.4C20.4 20 16.6 23 12 23C7.4 23 3.6 20 3.6 15.2C3.6 11.8 5.4 9.6 7.2 8C7.4 10 8.2 11.2 9.6 11.6C9 7.6 10.2 3.6 12.6 1Z", "c"], ["M12.4 13C12.8 15 15.6 16 15.6 18.8C15.6 21 14 22 12 22C10 22 8.4 21 8.4 18.8C8.4 16.6 11 15.6 12.4 13Z", "b"]],
  fist: [["M7.6 16H17.4V22.8H7.6Z", "b"], ["M4 6C4 3.8 6.6 3.6 7.4 4.6C7.6 2 11 2 11.6 3.8C12.2 1.8 15.4 2 15.8 4.2C17 3 20 3.6 20 6.4V11.6C20 14 18.6 16 17 17H8C5.6 15.8 4 13.4 4 11Z", "c", ["M8 5V9.4M12 4.6V9.4M16 5V9.4", "M4.6 11.4C8 9.6 12 9.8 13.6 11.2"]]],
  arrow: [["M2.4 19.4H21.6V22.6H2.4Z", "b"], ["M12 1.2L22 11.6H16.2V17.6H7.8V11.6H2Z", "c"]],
  laurel: [...[0, 1].flatMap(m => [[20, 4.6], [62, 4.6], [104, 4.4], [146, 4.2]].map(([a, r]) => { const t = 250 - a, cx = 12 + 8 * Math.cos(rad(t)), cy = 11.6 - 8 * Math.sin(rad(t)), d = t - 90 - 28, p = [[-r, 0], [0, -2.4], [r, 0], [0, 2.4]].map(([x, y]) => [cx + x * Math.cos(rad(d)) + y * Math.sin(rad(d)), cy - x * Math.sin(rad(d)) + y * Math.cos(rad(d))]); return [poly(p.map(([x, y]) => [m ? 24 - x : x, y])), "c"]; })), ["M8.6 19.6H15.4V23H8.6Z", "b"]]
};
const wrap = (inner, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96"${extra}>${inner}</svg>`;
const p = (d, a) => `<path d="${d}" ${a}/>`;
let uid = 0;
/** Flat. tone: { c, b, ground } */
function modern(k, t) { return wrap(SYM[k].map(([d, m, cuts]) => { const id = `m${++uid}`; return cuts ? `<mask id="${id}"><rect x="-4" y="-4" width="32" height="32" fill="#fff"/>${cuts.map(c => p(c, 'fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round"')).join("")}</mask>${p(d, `fill="${t[m]}" mask="url(#${id})"`)}` : p(d, `fill="${t[m]}"`); }).join("")); }
/** Painted. tone: { c: [base, lit, dark], b: [...], k: outline } */
function classic(k, t) {
  const all = SYM[k], out = all.map(([d]) => p(d, `transform="translate(.5 .5)" fill="${t.k}" stroke="${t.k}" stroke-width="2" stroke-linejoin="round"`)).join("");
  return wrap(out + all.map(([d, m, cuts]) => { const i = ++uid, [b, l, dk] = t[m], mk = (n, x, y) => `<mask id="${n}${i}"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${x} ${y})"/></mask>`;
    return mk("l", .9, .9) + mk("d", -1.2, -1.4) + p(d, `fill="${t.k}" stroke="${t.k}" stroke-width=".9" stroke-linejoin="round"`) + p(d, `fill="${b}"`) + `<rect width="24" height="24" fill="${dk}" mask="url(#d${i})"/><rect width="24" height="24" fill="${l}" mask="url(#l${i})"/>` + (cuts ?? []).map(c => p(c, `fill="none" stroke="${t.k}" stroke-width="1.1" stroke-linecap="round"`)).join(""); }).join(""));
}
/** Spent: an empty seat, the symbol's outer line round a hollow. t: { bed, line } */
const seat = (k, t) => { const d = SYM[k].map(x => x[0]); return wrap(d.map(x => p(x, `fill="${t.line}" stroke="${t.line}" stroke-width=".8" stroke-linejoin="round"`)).join("") + hollow(d, 2.4, `<rect x="-4" y="-4" width="32" height="32" fill="${t.bed}"/>`)); };
// what is drawn inside the outer line: each part with its edge eaten by w / 2
const hollow = (d, w, inner) => d.map(x => { const i = ++uid; return `<mask id="h${i}"><path d="${x}" fill="#fff" stroke="#000" stroke-width="${w}" stroke-linejoin="round"/></mask><g mask="url(#h${i})">${inner}</g>`; }).join("");
/** Being spent now: a line in the "spending" color round stripes of the symbol's own (the window's bars draw the Health that comes back in stripes too). t: { bed, line, c, k: outline or "" } */
const going = (k, t) => { const d = SYM[k].map(x => x[0]), st = [-16, -10, -4, 2, 8, 14, 20, 26].map(x => `<path d="M${x} 25L${x + 26} -1" stroke="${t.c}" stroke-width="3"/>`).join("");
  return wrap((t.k ? d.map(x => p(x, `fill="${t.k}" stroke="${t.k}" stroke-width="2.6" stroke-linejoin="round"`)).join("") : "") + d.map(x => p(x, `fill="${t.line}" stroke="${t.line}" stroke-width="${t.k ? .8 : 1}" stroke-linejoin="round"`)).join("") + hollow(d, 2.2, `<rect x="-4" y="-4" width="32" height="32" fill="${t.bed}"/>${st}`)); };
globalThis.RP = { seat, going,  SYM, modern, classic, wrap, p, poly, circ };
})();
