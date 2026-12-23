// The looks' art (v0.0.926), read by tools/gen-look-icons.mjs. Started as a copy of the approved mockup; this file is the one in use now.
// The Modern damage symbols (mockup only): 14 subjects, three treatments each, on a 24 grid.
//   solid (S): one color, a few cuts of negative space      two (W): a main color and one facet of the same hue      line (L): a 1.7 stroke, small solid fills
// draw(code, treat, c, d) gives the inside of an <svg viewBox="0 0 24 24">; c is the main color, d the facet's.
export const CODES = ["ac", "bl", "co", "el", "fi", "fo", "ho", "pi", "ps", "sl", "th", "un", "v", "r"];
export const NAMES = { ac: "Acid", bl: "Blunt", co: "Cold", el: "Electricity", fi: "Fire", fo: "Force", ho: "Holy", pi: "Pierce", ps: "Psychic", sl: "Slash", th: "Thunder", un: "Unholy", v: "Vigor", r: "Resolve" };
export const SUBJECT = { ac: "a drop over the pit it has eaten in a slab", bl: "a maul, head up", co: "three ice crystals", el: "a bolt that forks", fi: "a ragged flame, three tongues", fo: "an orb and the iron ring it has burst",
  ho: "a sun, its rays uneven", pi: "a spear, point up", ps: "an eye with a slit pupil, three rays over it", sl: "an axe", th: "a storm cloud and the clap bursting under it", un: "a horned head", v: "a heart", r: "a brain from the front" };
// dark ground: TWOD12.subtypeColors; light ground: TWOD12.subtypeInk (module/config.mjs). Vigor and Resolve: --ui-vig-ink and --ui-res-ink (styles/tokens.css).
export const DARK = { ac: "#8bc34a", bl: "#b9a58c", co: "#4fc3e8", el: "#e3cf3b", fi: "#ef6a3a", fo: "#a77ce8", ho: "#e0a83a", pi: "#a9b8a4", ps: "#e07a9e", sl: "#c3c9d1", th: "#6f95c8", un: "#c06ac0", v: "#d9524a", r: "#6f9bf0" };
export const LIGHT = { ac: "#376a0f", bl: "#5a4a36", co: "#116684", el: "#6e5d00", fi: "#a63a17", fo: "#6a35b8", ho: "#805306", pi: "#44513f", ps: "#a3335c", sl: "#4a5058", th: "#1f4f8a", un: "#6e2a6e", v: "#7d2923", r: "#2a4473" };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => "#" + hex(a).map((x, i) => Math.round(x + (hex(b)[i] - x) * t).toString(16).padStart(2, "0")).join("");
// the facet: darker than the main color on the dark ground, lighter on the light one, so it never falls into the ground
export const facet = (code, ground) => (ground === "dark" ? mix(DARK[code], "#16110e", 0.45) : mix(LIGHT[code], "#f4ebd8", 0.42));

const pt = (deg, r, cx = 12, cy = 12) => { const a = deg * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`; };
const arc = (r, a0, a1, push = 0) => { const m = ((a0 + a1) / 2) * Math.PI / 180, cx = 12 + push * Math.cos(m), cy = 12 + push * Math.sin(m); return `M${pt(a0, r, cx, cy)}A${r} ${r} 0 0 1 ${pt(a1, r, cx, cy)}`; };
const cut = (shapes, cuts, c) => `<mask id="m"><rect width="24" height="24" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="0">${cuts}</g></mask><g mask="url(#m)" fill="${c}">${shapes}</g>`;
const ln = (inner, c, w = 1.7) => `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
const p = (d, more = "") => `<path d="${d}"${more ? " " + more : ""}/>`;
const cl = (d, w = 1.25) => `<path d="${d}" fill="none" stroke-width="${w}" stroke-linecap="round"/>`;
const shade = (d, dx, dy, col) => `<mask id="f"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${dx} ${dy})"/></mask><rect width="24" height="24" fill="${col}" mask="url(#f)"/>`;
const mirror = s => `${s}<g transform="translate(24 0) scale(-1 1)">${s}</g>`;

const A = {
  drop: "M12 2C10 5.5 7 9 7 11.8a5 5 0 0 0 10 0C17 9 14 5.5 12 2Z", dropR: "M12 2C14 5.5 17 9 17 11.8a5 5 0 0 1-5 5Z",
  slab: "M2 18H7.5a4.5 3 0 0 0 9 0H22V22.5H2Z", fizz: '<circle cx="19.6" cy="15" r="1.3"/><circle cx="20.6" cy="11.2" r="1"/>'
};
const B = { head: "M5.5 2.5H8.5V3.2H15.5V2.5H18.5V11.5H15.5V10.8H8.5V11.5H5.5Z", capL: "M5.5 2.5H8.5V11.5H5.5Z", capR: "M15.5 2.5H18.5V11.5H15.5Z", mid: "M9.6 3.2H14.4V10.8H9.6Z", haft: "M10.7 10.8H13.3V24.5H10.7Z",
  turn: 'transform="translate(-0.75 0.75) rotate(45 12 12)"' };
const C = { mid: "M12 2L15 7L14.2 21.5H9.6L9 7Z", left: "M2.6 8.5L5.9 10.8L8.2 21.5H3.8L1.8 12.6Z", right: "M21.4 11.5L22.2 15L20.2 21.5H15.6L18.3 13.3Z",
  midR: "M12 2L15 7L14.2 21.5H12Z", leftR: "M2.6 8.5L5.9 10.8L8.2 21.5H6Z", rightR: "M21.4 11.5L22.2 15L20.2 21.5H18Z" };
const E = { all: "M9 2H14.5L11.5 8H17L14.2 12L18.5 13.5L17 16.5L19.5 22L13.5 15.5L14.8 13.9L12.6 13.2L6 22L9 12.5H5Z", fork: "M14.2 12L18.5 13.5L17 16.5L19.5 22L13.5 15.5L14.8 13.9L12.6 13.2Z" };
const F = { out: "M13 1.5C13 5.5 17 7.5 17.2 11.5L19.8 7.5C21 12 21 22.2 12 22.2C6.5 22.2 3.8 18.6 3.8 15C3.8 12 5.5 10.2 5.6 6.5L9.4 10.5C11.5 8.5 13 5 13 1.5Z",
  inn: "M12.2 20.2C9.8 20.2 8.6 18.6 8.6 17C8.6 15 10.6 14.2 11 11.5L13.2 14L14.6 12.5C15.8 14.5 15.8 16 15.8 17C15.8 19 14.2 20.2 12.2 20.2Z" };
// the ring: one long piece still in place, three thrown out toward the upper right, each pushed and turned off the circle
const RING = [[100, 250, 0, 0], [272, 318, 1.8, 20], [344, 392, 2.4, -22], [52, 80, 1.2, 16]];
const ring = (r, w, c) => RING.map(([a, b, k, tilt]) => `<path d="${arc(r, a, b, k)}" fill="none" stroke="${c}" stroke-width="${w}" transform="rotate(${tilt} ${pt((a + b) / 2, r + k).replace(" ", " ")})"/>`).join("");
const ORB = 'cx="12.5" cy="11.5"';
const RAYS = [[270, 10.6], [315, 8.2], [0, 10], [45, 8.6], [90, 10.6], [135, 8.2], [180, 10], [225, 8.6]];
const rays = (r0 = 6.1, half = 15) => RAYS.map(([a, R]) => `<path d="M${pt(a - half, r0)}L${pt(a, R)}L${pt(a + half, r0)}Z"/>`).join("");
const P = { blade: "M12 -1.5L16.6 7.2L13.6 12.4H10.4L7.4 7.2Z", bladeR: "M12 -1.5L16.6 7.2L13.6 12.4H12Z", collar: "M9.5 12.4H14.5V14.3H9.5Z", shaft: "M10.7 14.3H13.3V26.5H10.7Z", turn: 'transform="rotate(45 12 12)"' };
const Y = { eye: "M1.5 13C6 5.5 18 5.5 22.5 13C18 20.5 6 20.5 1.5 13Z", slit: "M12 9C14 11 14 15 12 17C10 15 10 11 12 9Z",
  rays: '<path d="M12 1.2L13.4 5.6H10.6Z"/><path d="M5 2.8L8.6 5.8L6.4 6.8Z"/><path d="M19 2.8L15.4 5.8L17.6 6.8Z"/>' };
const X = { haft: "M10.8 3H13.2V24H10.8Z", blade: "M13.2 5C15.2 5.2 18 4.4 19.6 3C22 7.5 22 12.5 19.6 16.5C18 13.8 15.8 12.6 13.2 12.6Z", poll: "M9 6H10.8V11.6H9Z",
  edge: "M19.6 3C22 7.5 22 12.5 19.6 16.5C18.4 12 18.4 7.5 19.6 3Z", turn: 'transform="translate(-1 1.2) rotate(-45 12 12)"' };
const CLAP = [6, 5.2, 7, 5.4, 7, 5.2, 7, 5.4, 6.4].flatMap((r, k) => [[-90 + k * 40, r], [-70 + k * 40, 3]]);
const T = { cloud: "M6.5 12.5A3.6 3.6 0 0 1 6 5.4A5 5 0 0 1 15.4 4A4.3 4.3 0 0 1 18 12.5Z", clap: "M" + CLAP.map(([a, r]) => { const t = a * Math.PI / 180; return `${(12 + 1.3 * r * Math.cos(t)).toFixed(2)} ${(15.4 + r * Math.sin(t)).toFixed(2)}`; }).join("L") + "Z" };   // wider than tall, so it is not a stem under the cloud
// the cloud behind the clap, a gap kept around the clap
const storm = (cloud, clap, w = 2.5) => `<mask id="k"><rect width="24" height="24" fill="#fff"/><path d="${T.clap}" fill="#000" stroke="#000" stroke-width="${w}" stroke-linejoin="round"/></mask><g mask="url(#k)">${cloud}</g>${clap}`;
const U = { all: "M12 21.5L7.5 17C4 15.5 2 11 3.5 2.5C5 8 7 10 10 11L12 13.5L14 11C17 10 19 8 20.5 2.5C22 11 20 15.5 16.5 17Z", face: "M12 21.5L7.5 17L6.2 14.2L10 11L12 13.5L14 11L17.8 14.2L16.5 17Z",
  eyes: '<path d="M7.8 13.2L11 14.8L8.8 15.8Z"/><path d="M16.2 13.2L13 14.8L15.2 15.8Z"/>' };
const V = { all: "M12 21.5L3.6 12.2C1.2 9.2 2.2 4.2 6.6 3.6C9 3.3 11 4.8 12 7C13 4.8 15 3.3 17.4 3.6C21.8 4.2 22.8 9.2 20.4 12.2Z", right: "M12 21.5V7C13 4.8 15 3.3 17.4 3.6C21.8 4.2 22.8 9.2 20.4 12.2Z", glint: "M5.7 9.8C5 8 5.8 6.3 7.5 5.9" };
const R = { half: "M11.3 4.2C9.8 2.4 6.6 2.6 5.6 5C3 5.4 1.8 8.2 3.1 10.3C1.4 12.4 2.2 15.6 4.8 16.3C5.4 18.9 8.4 19.8 9.9 18.5C10.6 18.9 11.3 18.4 11.3 17.5Z", stem: "M10.6 18.5H13.4L13 22.5H11Z",
  join: "M10.5 15.8H13.5V19H10.5Z", s1: "M11.3 8.5C9.3 8.5 8 7.2 8.4 5.6", s2: "M3.1 10.3C5.6 9.8 7.4 11 7 13.2", s3: "M11.3 13.5C9.6 13.3 8.3 14.4 8.4 16.2" };

export const DRAW = {
  ac: { S: c => cut(p(A.drop) + p(A.slab) + A.fizz, cl("M9.5 11.6a2.6 2.6 0 0 0 2 3"), c),
    W: (c, d) => `<g fill="${c}">${p(A.drop)}${A.fizz}</g><g fill="${d}">${p(A.dropR)}${p(A.slab)}</g>`,
    L: c => ln(p("M12 3.2C10.2 6.2 7.8 9.4 7.8 11.8a4.2 4.2 0 0 0 8.4 0C16.2 9.4 13.8 6.2 12 3.2Z"), c) + `<g fill="${c}">${p(A.slab)}${A.fizz}</g>` },
  bl: { S: c => `<g ${B.turn}>${cut(p(B.head) + p(B.haft), '<path d="M8.5 2H9.7V12H8.5ZM14.3 2H15.5V12H14.3Z"/>', c)}</g>`,
    W: (c, d) => `<g ${B.turn}><g fill="${d}">${p(B.capL)}${p(B.capR)}${p(B.haft)}</g>${p(B.mid, `fill="${c}"`)}</g>`,
    L: c => `<g ${B.turn}>${ln(p("M6.3 3.3H17.7V10.7H6.3Z"), c)}<g fill="${c}">${p("M6.3 3.3H9V10.7H6.3ZM15 3.3H17.7V10.7H15Z")}${p("M11 10.7H13V24.3H11Z")}</g></g>` },
  co: { S: c => cut(p(C.mid) + p(C.left) + p(C.right), cl("M12 7.5V16.5"), c),
    W: (c, d) => `<g fill="${c}">${p(C.mid)}${p(C.left)}${p(C.right)}</g><g fill="${d}">${p(C.midR)}${p(C.leftR)}${p(C.rightR)}</g>`,
    L: c => ln(p("M12 3.3L14.2 7.2L13.5 20.8H10.4L9.8 7.2Z") + p("M3 9.8L5.3 11.3L7.3 20.8H4.5L2.6 12.5Z") + p("M21 13L21.4 15L19.6 20.8H16.7L18.8 14Z"), c, 1.5) + p("M12 3.3L14.2 7.2L13.5 20.8H12Z", `fill="${c}"`) },
  el: { S: c => p(E.all, `fill="${c}"`),
    W: (c, d) => p(E.all, `fill="${c}"`) + p(E.fork, `fill="${d}"`),
    L: c => `<g fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="miter" stroke-miterlimit="6" stroke-linecap="round">${p("M13.5 2L7.5 9.5L13 11.2L7 22")}${p("M13 11.2L18.2 14L15.8 16.8L19 22")}</g>` },
  fi: { S: c => `<path fill-rule="evenodd" fill="${c}" d="${F.out}${F.inn}"/>`,
    W: (c, d) => p(F.out, `fill="${c}"`) + p(F.inn, `fill="${d}"`),
    L: c => ln(p("M13.2 3.6C13.6 7 16.4 8.6 16.6 12.6L19.3 9.2C20.2 13.6 20 21.4 12 21.4C7.2 21.4 4.6 18.2 4.6 15C4.6 12.4 6 10.8 6.3 8.2L9.5 11.6C11.2 9.6 12.6 6.8 13.2 3.6Z"), c, 1.6) + p("M12.1 19.4C10.4 19.4 9.5 18.3 9.5 17.1C9.5 15.6 10.9 15 11.3 13L13.1 15L14.2 13.9C15 15.3 15 16.4 15 17.1C15 18.5 13.7 19.4 12.1 19.4Z", `fill="${c}"`) },
  fo: { S: c => `<circle ${ORB} r="4" fill="${c}"/>${ring(7.4, 2.4, c)}`,
    W: (c, d) => `<circle ${ORB} r="4" fill="${c}"/>${ring(7.4, 2.4, d)}`,
    L: c => `<circle ${ORB} r="3.7" fill="${c}"/>${ring(7.7, 1.7, c)}` },
  ho: { S: c => `<g fill="${c}"><circle cx="12" cy="12" r="4.3"/>${rays()}</g>`,
    W: (c, d) => `<g fill="${d}">${rays()}</g><circle cx="12" cy="12" r="4.3" fill="${c}"/>`,
    L: c => `<circle cx="12" cy="12" r="3.6" fill="none" stroke="${c}" stroke-width="1.7"/><g fill="${c}">${rays(6.3, 13)}</g>` },
  pi: { S: c => `<g ${P.turn}>${cut(p(P.blade) + p(P.collar) + p(P.shaft), cl("M12 3.2V9.8", 1.2), c)}</g>`,
    W: (c, d) => `<g ${P.turn}><g fill="${c}">${p(P.blade)}${p(P.collar)}</g><g fill="${d}">${p(P.bladeR)}${p(P.shaft)}</g></g>`,
    L: c => `<g ${P.turn}>${ln(p("M12 0.3L15.6 7.2L13.1 11.6H10.9L8.4 7.2Z") + p("M12 14.3V26"), c)}<g fill="${c}">${p("M12 0.3L15.6 7.2L13.1 11.6H12Z")}${p(P.collar)}</g></g>` },
  ps: { S: c => `<mask id="m"><rect width="24" height="24" fill="#fff"/><circle cx="12" cy="13" r="4.4" fill="#000"/>${p(Y.slit, 'fill="#fff"')}</mask><g mask="url(#m)" fill="${c}">${p(Y.eye)}${Y.rays}</g>`,
    W: (c, d) => `<g fill="${c}">${p(Y.eye)}</g><g fill="${d}">${Y.rays}<circle cx="12" cy="13" r="4.4"/></g>${p(Y.slit, `fill="${c}"`)}`,
    L: c => ln(p("M2.6 13C6.6 6.8 17.4 6.8 21.4 13C17.4 19.2 6.6 19.2 2.6 13Z"), c) + `<g fill="${c}">${p(Y.slit)}${Y.rays}</g>` },
  sl: { S: c => `<g ${X.turn}>${cut(p(X.haft) + p(X.blade) + p(X.poll), cl("M17.9 6.6C19.2 9 19.2 11.4 18 14", 1.2), c)}</g>`,
    W: (c, d) => `<g ${X.turn}><g fill="${d}">${p(X.haft)}${p(X.poll)}</g>${p(X.blade, `fill="${c}"`)}</g>`,
    L: c => `<g ${X.turn}>${ln(p("M12 3.6V23.6") + p("M12.8 5.8C15 5.9 17.6 5.2 19.2 4C21.2 7.8 21.2 12 19.2 15.4C17.6 13 15.4 12 12.8 12"), c)}${p("M19.2 4C21.2 7.8 21.2 12 19.2 15.4C17.8 11.8 17.8 7.6 19.2 4Z", `fill="${c}"`)}</g>` },
  th: { S: c => storm(p(T.cloud, `fill="${c}"`), p(T.clap, `fill="${c}"`)),
    W: (c, d) => storm(p(T.cloud, `fill="${d}"`), p(T.clap, `fill="${c}"`)),
    L: c => storm(ln(p("M6.8 12.4A3 3 0 0 1 6.4 6.6A4.4 4.4 0 0 1 15 5.2A3.6 3.6 0 0 1 17.6 12.4Z"), c), p(T.clap, `fill="${c}"`), 2.2) },
  un: { S: c => cut(p(U.all), U.eyes, c),
    W: (c, d) => p(U.all, `fill="${c}"`) + p(U.face, `fill="${d}"`) + `<g fill="${c}">${U.eyes}</g>`,
    L: c => ln(p("M12 20.3L8 16.3C5.2 15 3.6 11.6 4 6C5.4 9.4 7.4 11 10.2 11.9L12 14.2L13.8 11.9C16.6 11 18.6 9.4 20 6C20.4 11.6 18.8 15 16 16.3Z"), c, 1.6) + `<g fill="${c}">${U.eyes}</g>` },
  v: { S: c => cut(p(V.all), cl(V.glint, 1.3), c),
    W: (c, d) => p(V.all, `fill="${c}"`) + shade(V.all, -2.6, -2.4, d),
    L: c => ln(p("M12 20.3L4.3 11.7C2.3 9.2 3.2 5 6.8 4.5C8.9 4.2 10.8 5.6 12 8.2C13.2 5.6 15.1 4.2 17.2 4.5C20.8 5 21.7 9.2 19.7 11.7Z") + p("M7 10C6.5 8.8 7 7.6 8.2 7.3"), c) },
  r: { S: c => cut(mirror(p(R.half)) + p(R.join) + p(R.stem), mirror(cl(R.s1, 1.2) + cl(R.s2, 1.2) + cl(R.s3, 1.2)), c),
    W: (c, d) => `<g fill="${c}">${mirror(p(R.half))}${p(R.join)}</g>${p(R.stem, `fill="${d}"`)}<g fill="none" stroke="${d}" stroke-width="1.3" stroke-linecap="round">${mirror(p(R.s1) + p(R.s2) + p(R.s3))}</g>`,
    L: c => ln(mirror(p("M10.9 5C9.6 3.6 7.2 3.8 6.3 5.8C4.1 6.2 3.1 8.5 4.2 10.3C2.8 12.2 3.4 14.8 5.6 15.5C6.1 17.7 8.6 18.5 9.9 17.4C10.4 17.7 10.9 17.3 10.9 16.6Z") + p("M10.9 9C9.4 9 8.4 8 8.6 6.8M4.2 10.3C6 10 7.4 11 7.2 12.8")), c, 1.4) + p("M10.9 17.2H13.1L12.8 22.5H11.2Z", `fill="${c}"`) }
};
export const TREATS = [
  { key: "S", name: "Solid", id: "s" }, { key: "W", name: "Two-tone", id: "w" }, { key: "L", name: "Line", id: "l" }
];
export const svg = (code, treat, ground, size = 24) => { const c = (ground === "dark" ? DARK : LIGHT)[code];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}">${DRAW[code][treat](c, facet(code, ground))}</svg>`; };
export const uri = s => "data:image/svg+xml;base64," + Buffer.from(s).toString("base64");
