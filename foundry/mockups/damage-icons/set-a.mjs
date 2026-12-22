// Direction A, "Wounds": solid silhouettes of what the damage does to the thing it hits. One color (currentColor), no stroke thinner than 2 of 24.
import { fill, hole, stroke, dot, circ, poly, line, taper, ray, bez, spiral, arc, mirror, move } from "./lib.mjs";
const horn = bez([9.6, 19.6], [2.2, 17.5], [1.6, 9], [7.4, 2.2], 24);
export default {
  key: "A", name: "Wounds", viewBox: "0 0 24 24",
  idea: "A solid silhouette of what the damage does: Blunt is a stone cracked through, Pierce a point going through a surface, Slash the cut alone.",
  weak: "Blunt (A2), a slab broken in two, is the least clear: at 14 px it is a square with a cut. Pierce (A8) needs its surface line to read as a puncture. Force is a geometric pulse, since a push leaves no wound. Thunder's rings still look a little like a signal mark.",
  build: "One color. Ships as a small icon font or as SVG masks, and the markup stays an <i> that takes currentColor.",
  print: "Yes: one ink, no change.",
  icons: {
    Ac: hole("M10 1.8C10 1.8 3.4 9.6 3.4 14.6a6.6 6.6 0 0 0 13.2 0C16.6 9.6 10 1.8 10 1.8Z" + circ(8.2, 13.6, 1.9) + circ(12.2, 17.4, 1.3)) + dot(19.4, 9.2, 2.4) + dot(18, 3.4, 1.5) + dot(20.6, 15.4, 1.4),
    Bl: fill(poly([[2.4, 3.4], [18.4, 2.2], [12.6, 8.8], [14.8, 11], [3, 19.4]])) + fill(poly([[21.6, 4.6], [21.4, 21.4], [6.4, 21.8], [18.2, 12.8], [16, 10.6]])),
    Co: fill("M1.8 2.2H22.2V6.6H20.6L18.6 15L16.6 6.6H15L12 22.4L9 6.6H7.6L5.6 18L3.6 6.6H1.8Z"),
    El: fill(poly([[14.6, 1.4], [5.6, 11.2], [10.8, 12.4], [7.2, 22.6], [18.6, 9.8], [13.2, 8.6], [17.6, 1.4]])),
    Fi: hole("M12.6 1.4C13.6 6 18.8 8.6 18.8 14.6C18.8 19.2 15.7 22.6 12 22.6C8.3 22.6 5.2 19.6 5.2 15.5C5.2 12.4 6.8 10.3 8.4 8.8C8.7 10.8 9.5 11.9 10.6 12.3C10 7.9 10.6 4.4 12.6 1.4Z" + "M12.1 20.8C10.3 20.8 9.1 19.5 9.1 17.8C9.1 15.9 10.8 14.7 11.8 12.9C13.5 14.7 15.1 16 15.1 18C15.1 19.6 13.8 20.8 12.1 20.8Z"),
    Fo: move(fill(poly([[12, 7.2], [16.8, 12], [12, 16.8], [7.2, 12]])) + stroke("M14.3 3.9L20.1 9.7M20.1 14.3L14.3 20.1M9.7 20.1L3.9 14.3M3.9 9.7L9.7 3.9", 2.5, 'stroke-linecap="butt"'), 0, 0, 1.13),
    Ho: fill("M6.4 19.8a5.6 5.6 0 0 1 11.2 0Z") + fill("M1.8 20.4H22.2V22.4H1.8Z") + [[90, 17.8], [52, 14.4], [128, 14.4], [18, 10.6], [162, 10.6]].map(([a, r]) => fill(ray(12, 19.8, a, 7.6, r, 2.6, 1.3))).join(""),
    Pi: fill(poly([[7.4, 1.6], [16.6, 1.6], [12, 22.6]])) + stroke("M2.6 13.4H6.2L8.2 17.4M21.4 13.4H17.8L15.8 17.4", 2.4),
    Ps: move(fill(taper(spiral(12, 12, 0.8, 9.6, 200, -1.7), t => 1.2 + 2.2 * Math.sin(Math.PI * Math.min(1, t * 1.25) / 2) - (t > 0.86 ? (t - 0.86) * 20 : 0))), -1, 0.8, 1.12),
    Sl: fill("M21.6 1.6C10.4 2.8 3.4 9.8 2.2 21.6C7.6 12.6 13.2 6.6 21.6 1.6Z") + fill("M22 10C16 11.6 11.6 15.6 9.6 22C13.8 17.6 17.6 14.2 22 10Z"),
    Th: dot(12, 12, 2.3) + stroke("M16 8.4A5.4 5.4 0 0 1 16 15.6M19.4 5.8A9.6 9.6 0 0 1 19.4 18.2M8 8.4A5.4 5.4 0 0 0 8 15.6M4.6 5.8A9.6 9.6 0 0 0 4.6 18.2", 2.3),
    Un: [horn, mirror(horn)].map(h => fill(taper(h, t => 5.4 * (1 - t) ** 0.8 + 0.3))).join("") + fill(poly([[7.4, 17.6], [16.6, 17.6], [14.4, 22.4], [12, 20.6], [9.6, 22.4]]))
  }
};
