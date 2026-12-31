// Round 5: five other symbols for Grit, each painted (Classic) with the game's own paint() and drawn flat (Modern, dark and light ground), beside the anvil
// as it is in icons/health/. Used by build5.mjs. A symbol: all (its outline, drawn dark behind it on the map), parts (painted), extra; flat: Modern's drawing.
import fs from "node:fs";
import path from "node:path";
export async function gritIcons(SYS) {
  const src = fs.readFileSync(path.join(SYS, "tools/damage-icon-art.mjs"), "utf8"), at = src.indexOf("export const DAMAGE_ART");
  const { paint, MATS, poly, fill, taper, bez } = await import("data:text/javascript," + encodeURIComponent(src.slice(0, at) + "\nexport { paint, MATS, poly, fill, taper, bez };"));
  MATS.grit = ["#b3a88f", "#f1e8d2", "#71664f", "#1a130a"]; MATS.gritlo = ["#857a62", "#b3a88f", "#544a37", "#1a130a"];
  const M = { l: 1, d: 1.5, k: 2.8 }, S = { l: 0.8, d: 0.9, k: 1.6 }, INK = "#1a130a";
  const line = (d, w, col = INK) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const D = {};
  { // the backbone: three vertebrae, each a thick block with a short wing at each side, the discs between them
    const v = (y, k = 1) => { const X = a => +(12 + a * k).toFixed(2), Y = b => +(y + b * k).toFixed(2); return `M${X(-4.6)} ${Y(0)}Q${X(0)} ${Y(1.1)} ${X(4.6)} ${Y(0)}Q${X(4.3)} ${Y(1.4)} ${X(4.8)} ${Y(1.9)}L${X(8.6)} ${Y(1)}Q${X(10.4)} ${Y(1.2)} ${X(10.2)} ${Y(2.8)}Q${X(9.8)} ${Y(4)} ${X(4.9)} ${Y(4.5)}Q${X(4.2)} ${Y(5.2)} ${X(4.8)} ${Y(6.2)}Q${X(0)} ${Y(5)} ${X(-4.8)} ${Y(6.2)}Q${X(-4.2)} ${Y(5.2)} ${X(-4.9)} ${Y(4.5)}Q${X(-9.8)} ${Y(4)} ${X(-10.2)} ${Y(2.8)}Q${X(-10.4)} ${Y(1.2)} ${X(-8.6)} ${Y(1)}L${X(-4.8)} ${Y(1.9)}Q${X(-4.3)} ${Y(1.4)} ${X(-4.6)} ${Y(0)}Z`; };
    const a = v(1.2, 0.88), b = v(8.3, 1), c = v(16, 1.08), disc = "M8.6 5H15.4V18H8.6Z";
    D.spine = { all: a + b + c + disc, art: paint("sp", [[fill(disc), "gritlo", S], [fill(a), "grit", M], [fill(b), "grit", M], [fill(c), "grit", M]]), flat: `<g transform="translate(0 -.2)">${fill(a) + fill(b) + fill(c)}</g>` };
  }
  { // clenched teeth, the lips drawn back: four above, four below, the front ones wider
    const lips = "M1.2 5.4C4.6 3.4 8 2.8 12 2.8C16 2.8 19.4 3.4 22.8 5.4C23.8 9.6 23.8 14.4 22.8 18.6C19.4 20.6 16 21.2 12 21.2C8 21.2 4.6 20.6 1.2 18.6C.2 14.4 .2 9.6 1.2 5.4Z";
    const rr = (x, y, w, h, a, b) => `M${x + a} ${y}H${x + w - a}Q${x + w} ${y} ${x + w} ${y + a}V${y + h - b}Q${x + w} ${y + h} ${x + w - b} ${y + h}H${x + b}Q${x} ${y + h} ${x} ${y + h - b}V${y + a}Q${x} ${y} ${x + a} ${y}Z`;
    const T = [[2.6, 6.2, 3.3, 5.2, 1.4, .5], [6.9, 5, 4.6, 6.4, 1.6, .5], [12.5, 5, 4.6, 6.4, 1.6, .5], [18.1, 6.2, 3.3, 5.2, 1.4, .5], [2.6, 12.6, 3.3, 5.2, .5, 1.4], [6.9, 12.6, 4.6, 6.2, .5, 1.6], [12.5, 12.6, 4.6, 6.2, .5, 1.6], [18.1, 12.6, 3.3, 5.2, .5, 1.4]].map(t => rr(...t));
    D.teeth = { all: lips, art: paint("te", [[fill(lips), "gritlo", { l: 0.9, d: 1, k: 1.7 }]]) + `<path d="${T.join("")}" fill="${INK}" stroke="${INK}" stroke-width="1.3"/>` + T.map((t, i) => `<clipPath id="tk${i}"><path d="${t}"/></clipPath><path d="${t}" fill="#f1e8d2"/><g clip-path="url(#tk${i})"><path d="${t}" fill="none" stroke="#a2957a" stroke-width="1.6" transform="translate(-.5 -.5)"/></g>`).join(""),
      flat: `<mask id="tm"><rect width="24" height="24" fill="#fff"/><path d="${T.join("")}" fill="none" stroke="#000" stroke-width="2.2"/><path d="M3 12H21" stroke="#000" stroke-width="1.6"/></mask><path mask="url(#tm)" d="${lips}"/>${fill(T.join(""))}` };
  }
  { // a mountain: a high peak before a lower one, the sunlit side cut from the dark one
    const A = [[0.8, 21], [9.6, 2.4], [12.4, 5.8], [14, 9.4], [16.4, 13], [20, 21]], B = [[10, 21], [17, 8], [19.4, 11.4], [23.4, 21]];
    D.peak = { all: poly(A) + poly(B), art: paint("pk", [[fill(poly(B)), "gritlo", S], [fill(poly(A)), "grit", { l: 1, d: 0.6, k: 1 }]], `<path d="M9.6 2.4L12.4 5.8L14 9.4L16.4 13L20 21H12.6L10.6 16L12 11.6L9.4 7.4Z" fill="#71664f"/><path d="M15.4 14.4L17.6 21H20L16.4 13Z" fill="${INK}" opacity=".55"/><path d="M4.4 21L7.4 14.4L8.4 21Z" fill="#8d8169"/>`),
      flat: `<mask id="pm"><rect width="24" height="24" fill="#fff"/><path d="${poly(A)}" fill="#000" stroke="#000" stroke-width="2.4"/></mask><g mask="url(#pm)">${fill(poly(B))}</g>${fill(poly(A))}`, cut: "M9.8 7L12 11.6L10.4 15.4L12 19" };
  }
  { // a reef knot: two loops of rope, the ends of each drawn through the other
    const w = () => 3.5, W = pts => fill(taper(pts, w));
    const L = [bez([0.8, 9.5], [6, 9.5], [8.6, 9.4], [11, 7]), bez([11, 7], [14.6, 3.6], [19.6, 4.6], [19.6, 12]), bez([19.6, 12], [19.6, 19.4], [14.6, 20.4], [11, 17]), bez([11, 17], [8.6, 14.6], [6, 14.5], [0.8, 14.5])].flatMap((a, i) => i ? a.slice(1) : a), R = L.map(([x, y]) => [24 - x, y]);
    const over = "M15.4 0H24V24H15.4ZM9 0H15.4V12H9Z", under = "M0 0H9V24H0ZM9 12H15.4V24H9Z";   // where the first rope is on top; where the second is
    const cut = (id, a, b, on) => `<clipPath id="${id}c"><path d="${on}"/></clipPath><mask id="${id}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"/><path clip-path="url(#${id}c)" d="${taper(b, w)}" fill="#000" stroke="#000" stroke-width="1.7"/></mask><g mask="url(#${id})">${W(a)}</g>`;
    D.knot = { all: taper(L, w) + taper(R, w), art: paint("ka", [[W(L), "grit", S]]) + paint("kb", [[W(R), "grit", S]]) + `<clipPath id="kc"><path d="${over}"/></clipPath><g clip-path="url(#kc)">${paint("kd", [[W(L), "grit", S]])}</g>`, flat: cut("k0", L, R, under) + cut("k1", R, L, over) };
  }
  { // a flexed arm, the fist and the elbow apart
    const A = "M4 2.6C5 1.3 9.6 1.1 10.8 2.6C11.8 4 11.4 6.4 10.2 7.6C9.8 9.6 10 11.4 10.6 12.6C12 9.4 14.6 7.8 17 8.2C20.4 8.8 22.8 12.6 22.8 16.6V21.4C17 23 8.6 23 4 21.4C1.4 20.4 1 17.6 1.6 14.6C2.2 11.8 3.4 9.6 4 7.4C2.8 6 2.8 3.8 4 2.6Z";
    D.arm = { all: A, art: paint("ar", [[fill(A), "grit", { l: 1.1, d: 1.8, k: 3.2 }]], line("M4.6 7.4h5M6.2 2.2v2.6M8.6 2.1v2.7M4 5h6.6", 0.8) + line("M10.6 12.6c.2 2.4 1.2 4.2 2.8 5.4", 1) + line("M14.4 11c1.2-1 2.6-1 3.8-.2", 0.9, "#f1e8d2")), flat: fill(A), cut: "M4.8 7.6H9.4M10.6 12.8C10.8 15.2 12 17.2 14 18.2" };
  }
  const uri = s => "data:image/svg+xml;base64," + Buffer.from(s).toString("base64"), svg = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96">${s}</svg>`;
  const mod = (d, col, cut) => svg(`<g fill="${col}">${d.flat}</g>${d.cut ? line(d.cut, 1.3, cut) : ""}`), H = f => uri(fs.readFileSync(path.join(SYS, "icons/health", f), "utf8")), out = {};
  out.anvil = { classic: H("grit-classic.svg"), dark: H("grit-dark.svg"), light: H("grit-light.svg"), all: null };
  for (const [k, d] of Object.entries(D)) out[k] = { classic: uri(svg(d.art)), dark: uri(mod(d, "#d8ccae", "#1f1813")), light: uri(mod(d, "#6b5c3c", "#f4ebd8")), all: d.all };
  return out;
}
