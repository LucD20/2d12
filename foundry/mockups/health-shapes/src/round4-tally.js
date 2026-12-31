// Round 4: the Nonlethal tally, drawn on top of the game's own Health bar. build4.mjs puts this file and the patches of PATCHES (build4.mjs) into a copy of
// foundry/twod12/module/healthshape.mjs, so it uses that file's helpers (cham, inset, facets, pts, n2, clamp, BRASS...). Never loaded by the game.
// o.tally: "n1" | "n2" | "n3"; o.nl: the Nonlethal damage taken. The full value it is read against is Grit's (h.gm).
const EM = { d: 0.528, s: 0.339 };   // Source Sans 3 Bold: a digit, the slash
const lenOf = str => [...String(str)].reduce((n, c) => n + (c === "/" ? EM.s : EM.d), 0);
// the digits as outlines (Source Sans 3 Bold, 100 to the em): a token's picture is an SVG file and can't use the page's fonts
const GLYPH = { 0: "M26 1Q16 1 10-7Q4-16 4-32Q4-48 10-56Q16-65 26-65Q37-65 43-56Q49-48 49-32Q49-16 43-7Q37 1 26 1ZM26-10Q29-10 31-12Q33-14 34-19Q35-23 35-32Q35-41 34-45Q33-50 31-52Q29-53 26-53Q24-53 22-52Q20-50 19-45Q18-41 18-32Q18-23 19-19Q20-14 22-12Q24-10 26-10Z", 1: "M7 0V-12H21V-49H9V-58Q14-59 18-60Q21-61 25-64H36V-12H47V0Z", 2: "M4 0V-9Q12-16 18-22Q24-29 28-34Q31-39 31-44Q31-48 29-51Q26-53 22-53Q19-53 16-51Q13-49 11-47L3-54Q8-59 13-62Q18-65 24-65Q31-65 35-62Q40-60 43-55Q45-51 45-45Q45-39 42-33Q39-28 34-23Q29-17 24-12Q26-12 29-12Q32-12 34-12H48V0Z", 3: "M24 1Q19 1 15 0Q11-1 8-3Q5-5 2-8L9-17Q12-14 15-12Q19-11 23-11Q28-11 30-13Q33-15 33-18Q33-21 32-23Q30-25 27-26Q23-27 16-27V-38Q22-38 25-39Q28-40 30-42Q31-44 31-46Q31-50 29-51Q27-53 23-53Q20-53 17-52Q14-50 11-48L4-57Q8-60 13-63Q18-65 24-65Q31-65 35-63Q40-61 43-57Q46-53 46-47Q46-42 43-39Q40-35 35-33V-33Q39-32 42-30Q45-28 46-24Q48-21 48-17Q48-11 45-7Q41-3 36-1Q31 1 24 1Z", 4: "M29 0V-37Q29-40 30-44Q30-48 30-51H30Q28-48 27-46Q26-43 24-40L16-26H50V-15H2V-25L25-64H43V0Z", 5: "M25 1Q20 1 15 0Q11-1 8-3Q5-5 2-8L9-17Q12-14 15-13Q19-11 23-11Q26-11 28-12Q31-13 32-15Q33-17 33-21Q33-25 31-28Q28-30 23-30Q21-30 19-30Q17-29 14-27L7-31L9-64H45V-51H22L21-39Q23-40 24-40Q26-41 28-41Q33-41 38-39Q42-36 45-32Q48-28 48-21Q48-14 45-9Q42-4 36-1Q31 1 25 1Z", 6: "M28 1Q23 1 19-1Q15-2 12-6Q8-10 6-16Q4-22 4-30Q4-39 6-46Q8-52 12-56Q16-61 20-63Q25-65 30-65Q36-65 41-62Q45-60 48-57L41-48Q39-50 36-51Q33-53 31-53Q27-53 24-51Q21-49 19-44Q17-39 17-30Q17-22 19-18Q20-13 23-12Q25-10 28-10Q30-10 32-11Q34-12 35-14Q36-17 36-20Q36-23 35-25Q34-27 32-28Q30-29 27-29Q25-29 22-28Q20-26 18-22L17-32Q19-36 23-38Q27-40 30-40Q36-40 40-38Q44-36 47-31Q49-27 49-20Q49-13 46-9Q43-4 39-1Q34 1 28 1Z", 7: "M15 0Q15-8 17-15Q18-21 20-27Q22-33 25-39Q28-45 33-51H4V-64H49V-54Q43-48 39-42Q36-36 34-30Q32-24 31-16Q30-9 30 0Z", 8: "M26 1Q20 1 15-1Q10-3 7-7Q4-11 4-16Q4-20 6-23Q7-26 10-28Q12-30 15-32V-32Q11-35 9-39Q6-42 6-47Q6-53 9-57Q12-60 16-63Q21-65 27-65Q36-65 41-60Q46-55 46-47Q46-44 45-42Q44-39 42-37Q40-35 38-33V-33Q41-31 43-29Q46-27 47-24Q49-21 49-16Q49-11 46-7Q43-3 38-1Q33 1 26 1ZM30-37Q32-39 33-42Q34-44 34-46Q34-49 33-51Q32-52 31-53Q29-54 26-54Q24-54 21-53Q19-51 19-47Q19-45 21-43Q22-41 25-40Q27-38 30-37ZM27-9Q29-9 31-10Q33-11 34-12Q35-14 35-17Q35-20 33-22Q32-23 29-25Q26-26 22-28Q20-26 18-23Q17-21 17-18Q17-15 18-13Q19-11 22-10Q24-9 27-9Z", 9: "M23 1Q17 1 12-1Q7-3 4-6L12-15Q14-13 16-12Q19-11 22-11Q26-11 29-13Q32-15 33-20Q35-25 35-33Q35-41 34-46Q32-50 30-52Q28-54 25-54Q23-54 21-53Q19-52 18-49Q17-47 17-43Q17-40 18-38Q19-36 21-35Q23-34 25-34Q28-34 30-36Q33-37 35-41L36-31Q33-28 29-26Q25-24 22-24Q17-24 13-26Q8-28 6-32Q3-37 3-43Q3-50 6-55Q9-60 14-62Q19-65 25-65Q29-65 33-63Q38-61 41-57Q45-54 47-48Q49-42 49-33Q49-24 46-18Q44-11 41-7Q37-3 32-1Q28 1 23 1Z", "/": "M1 16 21-71H31L11 16Z" };
/** A number, its left end at x: text on the page, outlines in a token's picture. */
const numAt = (str, x, y, fs, cls, map) => { let at = 0; return map ? [...String(str)].map(c => { const p = `<path class="${cls}" d="${GLYPH[c]}" transform="translate(${n2(x + at * fs)} ${n2(y)}) scale(${n2(fs * 10) / 1000})"/>`; at += c === "/" ? EM.s : EM.d; return p; }).join("") : `<text class="hs-t ${cls}" x="${n2(x)}" y="${n2(y)}" font-size="${fs}">${str}</text>`; };
/** The moon: a ring, lit from the right by the share q (its area is exact); at 1 a full disc. */
const moonAt = (x, y, r, q, cls, ring = 0.2) => {
  if (q >= 1) return `<circle class="${cls}" cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}"/>`;
  const i = r * (1 - ring), circ = (R, s) => `M${n2(x)} ${n2(y - R)}A${n2(R)} ${n2(R)} 0 1 ${s} ${n2(x)} ${n2(y + R)}A${n2(R)} ${n2(R)} 0 1 ${s} ${n2(x)} ${n2(y - R)}Z`;
  return `<path class="${cls}" fill-rule="evenodd" d="${circ(r, 1)}${circ(i, 0)}"/>` + (q > 0 ? `<path class="${cls}" d="M${n2(x)} ${n2(y - r)}A${n2(r)} ${n2(r)} 0 0 1 ${n2(x)} ${n2(y + r)}A${n2(r * Math.abs(1 - 2 * q))} ${n2(r)} 0 0 ${q < 0.5 ? 0 : 1} ${n2(x)} ${n2(y - r)}Z"/>` : "");
};
// the tally's own sizes. fs: its number (0: the moon alone); r: the moon; pw: N2's plate, pr, pf its moon and number; br: N3's bead
const TALLY = {
  sheet: { fs: 13, r: 4.7, pw: 42, pr: 6, pf: 12.5, br: 5.2 }, hud: { fs: 10, r: 3.7, pw: 31, pr: 4.6, pf: 10, br: 4 }, row: { fs: 9, r: 3, pw: 27, pr: 3, pf: 8.5, br: 3.4 },
  t100: { fs: 9, r: 3, pw: 14, pr: 3.3, pf: 9.5, br: 3.4 }, t50: { fs: 0, r: 3.4, pw: 9, pr: 3.7, pf: 0, br: 3.4 }
};
/** N2 gives the plate its room: the three boxes keep their shares of a slightly shorter line. */
const plateRoom = (size, o) => (o.tally === "n2" && nn(o.nl) ? TALLY[size].pw : 0);
/** What the tally adds: under (in the frame), words (on Grit's line, in its two inks), over. */
function tallyOf(size, h, o, e) {
  const nl = nn(o.nl); if (!nl || !o.tally) return { under: "", words: () => "", over: "" };
  const { z, l, C, map, metal, kase, box, x1, yt, yb, f, st, c } = e, q = TALLY[size], full = nn(h.gm), hit = full > 0 && nl >= full, share = full ? Math.min(1, nl / full) : 0, g = l.g, cy = g.y + g.h / 2, ink = hit ? "hs-nlo" : "", none = () => "";
  const gEnd = z.an ? g.x + g.w - z.an * (0.35 + lenOf(`${nn(h.g)}/${full}`)) : g.x + g.w;   // where Grit's own numbers start
  const plate = (x, y, w, ht) => box("hs-nlp", x, y, w, ht);
  if (o.tally === "n1") {   // in Grit's line, before its numbers
    const w = q.r * 2 + (q.fs ? q.fs * (0.22 + lenOf(nl)) : 0), x = gEnd - w - (z.an ? z.an * 1.05 : hit ? 2.6 : 1.8), y = cy + q.fs * 0.33;
    const draw = cls => moonAt(x + q.r, cy, q.r, share, cls) + (q.fs ? numAt(nl, x + q.r * 2 + q.fs * 0.22, y, q.fs, cls, map) : "");
    if (!hit) return { under: "", words: draw, over: "" };
    const p = z.an ? z.an * 0.35 : 1.8, up = z.an ? 0 : size === "t50" ? 0.4 : 0.9;
    return { under: "", words: none, over: plate(x - p, g.y - up, w + p * 2, g.h + up * 2) + draw(ink) };
  }
  if (o.tally === "n2") {   // a plate at the frame's right end
    const x = x1 + st - f * 0.8, P = cham(x, yt - f * 0.5, e.W - x - 0.6, yb - yt + f * 0.5, c), m = x + (e.W - x - 0.6) / 2, cls = hit ? ink : C || map ? "hs-pt" : "hs-t off";
    const face = hit ? `<path class="hs-nlp" d="M${pts(inset(P, z.b1 + (C ? 0.4 : 0.6)))}Z"/>` : "", str = size === "t100" ? `${nl}` : `${nl}/${full}`;
    const my = q.pf ? l.v.y + l.v.h / 2 : (yt + yb) / 2 - f * 0.2;
    return { under: kase(P) + metal(P, z.b1) + face, words: none, over: moonAt(m, my, q.pr, share, cls) + (q.pf ? numAt(str, m - (lenOf(str) * q.pf) / 2, cy + q.pf * 0.33 - (z.an ? 0 : 0.8), q.pf, cls, map) : "") };
  }
  // N3: a bead on the frame's lower rail, at the tally's place on Grit's own scale; its number over it (sheet, HUD), kept off Grit's word and numbers
  const bx = g.x + g.w * share, by = Math.min(g.y + g.h + f * 0.62, map ? e.H + 1.4 - q.br : 999), hw = (q.fs * lenOf(nl)) / 2, lo = g.x + hw + (z.an ? z.an * 2.5 : 1), hi = gEnd - hw - (z.an ? z.an * 0.8 : hit ? 5 : 1.2);
  const side = z.an ? 0 : (bx + q.br + hw * 2 + 2 < g.x + g.w ? 1 : -1) * (q.br + hw + 0.7), nx = clamp(bx + side, lo, hi);   // a thin line has no room over the bead: the number stands beside it
  const draw = cls => (q.fs ? numAt(nl, nx - hw, cy + q.fs * 0.33, q.fs, cls, map) : "");
  const bead = `<circle class="hs-nlb" cx="${n2(bx)}" cy="${n2(by)}" r="${q.br}"/>${moonAt(bx, by, q.br - 0.9, share, "hs-nll", 0.22)}`;
  const p = z.an ? z.an * 0.3 : 1.6, up = z.an ? 0 : 0.9;
  return { under: "", words: hit ? none : draw, over: (hit && q.fs ? plate(nx - hw - p, g.y - up, hw * 2 + p * 2, g.h + up * 2) + draw(ink) : "") + bead };
}
