// Direction E, "Pen marks": each type in two or three strokes of a broad pen held at one angle, as a scribe would mark a margin. One color.
import { fill, stroke, dot, poly, line, nib, bez, arc, spiral, mirror, move } from "./lib.mjs";
const N = (pts, w, min) => nib(pts, w, 38, min);
const closed = a => [...a, a[0]];
const drop = [...bez([12, 2.4], [9, 7], [5.4, 11.4], [5.4, 15.4], 10), ...arc(12, 15.4, 6.6, 180, 360, 14), ...bez([18.6, 15.4], [18.6, 11.4], [15, 7], [12, 2.4], 10)];
const flame = [...bez([12.6, 2], [13.6, 6.4], [18.6, 8.8], [18.6, 14.6], 10), ...bez([18.6, 14.6], [18.6, 18.9], [15.7, 22], [12, 22], 8), ...bez([12, 22], [8.3, 22], [5.4, 19.2], [5.4, 15.5], 8), ...bez([5.4, 15.5], [5.4, 12.6], [6.9, 10.5], [8.4, 9.1], 6)];
const hornL = bez([10.2, 19.6], [3.2, 18], [2.6, 9.6], [7.8, 2.6], 18);
export default {
  key: "E", name: "Pen marks", viewBox: "0 0 24 24",
  idea: "Each type in two or three strokes of a broad pen held at one angle, thick one way and thin the other, like a scribe's mark in a margin.",
  weak: "Thin strokes are near one pixel at 14 px (Electricity, Pierce). Slash's two arcs can recall a feed sign. Acid and Fire are both an open teardrop (E1, E5).",
  build: "One color. Icon font or SVG masks, as A.",
  print: "Yes: it is drawn the way the book's ink would be.",
  icons: {
    Ac: N(drop, 3) + dot(12, 15.6, 2.1),
    Bl: move(N([[3.4, 21], [11.4, 13]], 3, 2.6) + dot(15.2, 8.8, 5.2) + N([[15.2, 2.6], [15.2, 1.2]], 3.4) + N([[21.4, 8.8], [22.8, 8.8]], 3.4) + N([[19.8, 4.2], [20.8, 3.2]], 3.4), -0.6, 0.6, 0.95),
    Co: N([[12, 1.8], [12, 22.2]], 3.4) + N([[3.2, 6.9], [20.8, 17.1]], 2.4) + N([[3.2, 17.1], [20.8, 6.9]], 3.4) + stroke("M9.4 2.6L12 5.2L14.6 2.6M9.4 21.4L12 18.8L14.6 21.4", 1.5),
    El: N([[15.6, 1.8], [7.6, 11.8], [15.6, 10.4], [8, 22.2]], 3.4),
    Fi: N(flame, 3) + N(bez([12.2, 13.4], [9.6, 16.4], [10, 19], [12.4, 19.6], 8), 2.6),
    Fo: N(closed([[12, 2.2], [21.2, 12], [12, 21.8], [2.8, 12]]), 3.2) + fill(poly([[12, 8.6], [15.2, 12], [12, 15.4], [8.8, 12]])),
    Ho: move(N(closed(arc(12, 12, 3.9, 0, 360, 24)), 2.4) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return N([[12 + 7.4 * Math.cos(r), 12 - 7.4 * Math.sin(r)], [12 + 10.4 * Math.cos(r), 12 - 10.4 * Math.sin(r)]], 2.6, 1.7); }).join(""), 0, 0, 0.93),
    Pi: N([[20.4, 3.6], [8, 16]], 2, 1.9) + fill(poly([[3, 21], [4.6, 12.6], [11.4, 19.4]])) + N([[17.4, 2.2], [16.6, 7.4], [21.8, 6.6]], 2.6),
    Ps: move(N(spiral(12, 12, 1, 9.4, 160, -1.75), 3.2), -1.3, -1.3, 1.15),
    Sl: N(bez([3, 3.4], [10.6, 4.4], [17.6, 11], [21, 20.6], 18), 3.8) + N(bez([3.4, 10.4], [6, 13.4], [9.6, 17.6], [11.6, 21.8], 12), 3),
    Th: dot(12, 12, 2.2) + N(arc(12, 12, 5.6, -48, 48, 12), 2.6) + N(arc(12, 12, 9.6, -42, 42, 12), 2.6) + N(arc(12, 12, 5.6, 132, 228, 12), 2.6) + N(arc(12, 12, 9.6, 138, 222, 12), 2.6),
    Un: N(hornL, 3.6) + N(mirror(hornL), 3.6) + fill(poly([[12, 16.6], [14.4, 19.6], [12, 22.6], [9.6, 19.6]]))
  }
};
