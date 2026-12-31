// Round 5: the Nonlethal tally as a fill on Grit's line. build5.mjs puts this file and its PATCHES into a copy of foundry/twod12/module/healthshape.mjs, so it
// uses that file's helpers. Never loaded by the game. o.tally: "f1" | "f2" | "f3"; o.nl: the Nonlethal damage taken, read against Grit's full value (h.gm).
const EM = { d: 0.528, s: 0.339 };   // Source Sans 3 Bold: a digit, the slash
const lenOf = str => [...String(str)].reduce((n, c) => n + (c === "/" ? EM.s : EM.d), 0);
// p, lw: F1's stripes, how far apart and how wide; sh: F2's strip; ln: the line round a full tally
const TALLY = {
  sheet: { p: 6, lw: 2.2, sh: 4.6, ln: 1.8 }, hud: { p: 5, lw: 1.8, sh: 3.6, ln: 1.5 }, row: { p: 3.6, lw: 1.3, sh: 2.4, ln: 1.2 },
  t100: { p: 3.8, lw: 1.4, sh: 2.5, ln: 1.3 }, t50: { p: 3.6, lw: 1.5, sh: 3, ln: 1.4 }
};
/** What the tally adds. under: in the frame, below the windows; fill: on Grit's line, over its fill; up: how far Grit's words move up; word: the tally in words. */
function tallyOf(size, h, o, e) {
  const nl = nn(o.nl), full = nn(h.gm); if (!nl || !o.tally || !full) return { under: "", fill: "", up: 0, word: () => "", halo: "" };
  const { z, l, C, box, x0, x1, ym, yb, st, c, id0 } = e, q = TALLY[size], hit = nl >= full, g = l.g, gw = g.w * clamp(nn(h.g) / full, 0, 1), xg = g.x + gw;
  const w = hit ? g.w : Math.min(g.w * nl / full, g.w - 2.4), P = grow(g, z.hb);   // one short of full always leaves a gap
  const ring = hit ? `<path class="hs-nlr" d="M${pts(grow(g, q.ln * 0.35))}Z" stroke-width="${q.ln}"/>` : "";
  // the word, before Grit's own numbers
  const wx = () => { const x = g.x + g.w - z.an * (0.35 + lenOf(`${nn(h.g)}/${full}`) + 1.1), len = z.an * (4.55 + lenOf(nl)), free = xg - z.an * 0.6; return xg > x - len - 2 && xg < x + z.an * 0.4 && free - len > g.x + z.an * 3 ? free : x; };   // never across Grit's edge
  const word = cls => (z.an ? `<text class="hs-t ${cls}" x="${n2(wx())}" y="@y" font-size="${z.an}" text-anchor="end">Nonlethal ${nl}</text>` : "");
  if (o.tally === "f1") {   // hatching over the line, from the right end; its stripes change ink at Grit's edge
    const x = g.x + g.w - w, cut = clamp(xg, x, g.x + g.w), pat = (n, cls) => `<pattern id="${id0}${n}" width="${q.p}" height="${q.p}" patternUnits="userSpaceOnUse" patternTransform="translate(${n2(g.x + g.w)} ${n2(g.y)}) rotate(40)"><rect class="${cls}" width="${q.lw}" height="${q.p}"/></pattern>`;
    const on = xg > x + 0.1, lane = (a, b, n) => (b > a ? box("", a, g.y, b - a, g.h, ` fill="url(#${id0}${n})"`) : "");
    return { under: "", up: 0, word, halo: " hl", fill: `<defs>${pat("ha", "hs-nlg")}${pat("hb", "hs-nl")}</defs>${lane(x, cut, "ha")}${lane(cut, g.x + g.w, "hb")}${hit ? "" : box(on ? "hs-nlg" : "hs-nl", x, g.y, Math.max(1.1, q.lw * 0.7), g.h)}${ring}` };
  }
  if (o.tally === "f2") {   // a strip in a groove of its own, along the foot of the line, from the left end
    const y = g.y + g.h - q.sh, k = small5(size) ? 0.8 : 1.2;
    return { under: "", up: z.an ? q.sh / 2 + 0.2 : 0, word, halo: "", fill: box("hs-nlt", g.x, y - k, g.w, q.sh + k) + box(hit ? "hs-nlu" : "hs-nl", g.x, y, w, q.sh) + ring };
  }
  // F3: the frame's metal round Grit's line changes, from the right end; the line itself stays as it is
  const xR = x1 + st, xL = x0 - st, xf = hit ? xL - 2 : g.x + g.w - w, cls = hit ? "hs-nlmu" : "hs-nlm", R = [[xL, ym], [xR, ym], [xR, yb - c], [xR - c, yb], [xL + c, yb], [xL, yb - c]];
  const cutIn = `M${pts([[g.x, g.y], [g.x, g.y + g.h], [g.x + g.w, g.y + g.h], [g.x + g.w, g.y]])}Z`, lit = C && !small5(size) ? `<path class="hs-nlmh" d="M${pts([[xL, ym + 0.5], [xR, ym + 0.5]])}M${pts([[g.x, g.y + g.h + 0.5], [g.x + g.w, g.y + g.h + 0.5]])}"/><path class="hs-nlms" d="M${pts([[xR - 0.5, ym], [xR - 0.5, yb - c], [xR - c, yb - 0.5], [xL + c, yb - 0.5]])}M${pts([[g.x, g.y - 0.5], [g.x + g.w + 0.5, g.y - 0.5]])}"/>` : "";
  return { under: "", up: 0, word, halo: "", fill: `<clipPath id="${id0}f3">${box("", xf, ym - 2, xR + 2 - xf, yb - ym + 4)}</clipPath><g clip-path="url(#${id0}f3)"><path class="${cls}" fill-rule="evenodd" d="M${pts(R)}Z${cutIn}"/>${lit}</g>${hit ? "" : box("hs-nlmf", xf - 1, ym, 1, g.y - ym) + box("hs-nlmf", xf - 1, g.y + g.h, 1, yb - g.y - g.h)}` };
}
const small5 = s => s[0] === "t" || s === "row";
/** The new colors over a token (the same as round5.css has for the dark theme). */
const NL_MAP = ".hs-nl{fill:#a27fe0}.hs-nlg{fill:#45227f}.hs-loud .hs-nlg{fill:#6f47c0}.hs-nlu{fill:#d3bcff}.hs-nlt{fill:#0b0a09}.hs-nlr{fill:none;stroke:#d3bcff}.hs-nlm{fill:#8a5fd6}.hs-nlmu{fill:#d3bcff}.hs-nlmf{fill:#1b0d33}.hs-nlmh{fill:none;stroke:#fff;stroke-width:.8;opacity:.45}.hs-nlms{fill:none;stroke:#1b0d33;stroke-width:.8;opacity:.7}";
