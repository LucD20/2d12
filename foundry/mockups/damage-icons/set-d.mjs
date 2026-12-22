// Direction D, "Seals": a small shape in the type's color with the mark cut out of it. The shape says the family (my grouping, not a rule of the
// game): a shield for weapons, a roundel for the elements, a lozenge-sided hexagon for the rest. One color; the mark is a hole.
import { fill, stroke, dot, circ, poly, line, taper, ray, bez, spiral, mirror } from "./lib.mjs";
const SHIELD = "M2.6 2H21.4V11C21.4 16.6 17.4 20.8 12 23C6.6 20.8 2.6 16.6 2.6 11Z", ROUND = circ(12, 12, 10.8), HEX = poly([[12, 0.8], [21.8, 6.4], [21.8, 17.6], [12, 23.2], [2.2, 17.6], [2.2, 6.4]]);
const seal = (k, shape, mark) => `<defs><mask id="D-${k}-m"><rect width="24" height="24" fill="#fff"/><g fill="#000" color="#000">${mark}</g></mask></defs><path d="${shape}" mask="url(#D-${k}-m)"/>`;
const horn = bez([10.4, 17], [5.6, 15.6], [5.2, 10], [8.6, 5.6], 16);
export default {
  key: "D", name: "Seals", viewBox: "0 0 24 24",
  idea: "A small filled shape in the type's color with the mark cut out of it: a shield for weapons, a roundel for the elements, a hexagon for the rest.",
  weak: "The mark gets about 9 of the 14 pixels, so it must stay very plain, and two marks in the same shape are close without color (Acid and Fire, D1 and D5). Twelve filled shapes in a row are heavy, and they are the nearest to a set of app badges.",
  build: "One color (the mark is a hole). Icon font or SVG masks, as A. The three shapes are my grouping; the rules name no families.",
  print: "Yes, as solid stamps; they print dark.",
  icons: {
    Sl: seal("Sl", SHIELD, fill(taper([[21.6, 0.4], [3.4, 20.6]], t => 1.4 + 2.4 * Math.sin(Math.PI * t)))),
    Pi: seal("Pi", SHIELD, fill(poly([[12, 3.8], [15.4, 8.8], [12, 19.6], [8.6, 8.8]]))),
    Bl: seal("Bl", SHIELD, stroke("M13.6 0.6L9.4 8.2L14.2 11.4L10.2 17.4L12.6 23.6", 2.3, 'stroke-linejoin="miter"') + stroke("M14.2 11.4L19.6 13.6M9.4 8.2L4.4 7", 1.7, 'stroke-linecap="butt"')),
    Ac: seal("Ac", ROUND, fill("M11 3.8C11 3.8 6 10 6 13.8a5 5 0 0 0 10 0C16 10 11 3.8 11 3.8Z") + dot(17.4, 8, 1.7)),
    Co: seal("Co", ROUND, fill(poly([[12, 3], [14.4, 7.4], [13.6, 19.6], [10.4, 19.6], [9.6, 7.4]]) + poly([[6.6, 9.4], [8.6, 11.8], [9, 19.6], [6.2, 19.6], [4.6, 13]]) + poly([[17.4, 10.6], [19.4, 13.6], [17.8, 19.6], [15, 19.6], [15.4, 12.8]]))),
    El: seal("El", ROUND, fill(poly([[13.8, 2.8], [6.6, 13.2], [11, 13.2], [9.4, 21.2], [17.6, 10.4], [13, 10.4], [15.8, 2.8]]))),
    Fi: seal("Fi", ROUND, fill("M12.5 3.2C13.3 6.6 17.2 8.6 17.2 13.2C17.2 16.8 14.9 19.6 12 19.6C9.1 19.6 6.8 17.2 6.8 14C6.8 11.6 8 10 9.2 8.8C9.5 10.4 10.1 11.2 11 11.5C10.6 8.2 11 5.4 12.5 3.2Z")),
    Th: seal("Th", ROUND, dot(12, 12, 1.9) + stroke("M15.4 8.8A4.6 4.6 0 0 1 15.4 15.2M18.2 6.6A8 8 0 0 1 18.2 17.4M8.6 8.8A4.6 4.6 0 0 0 8.6 15.2M5.8 6.6A8 8 0 0 0 5.8 17.4", 1.9, 'stroke-linecap="butt"')),
    Fo: seal("Fo", HEX, fill(poly([[12, 8.6], [15.4, 12], [12, 15.4], [8.6, 12]])) + stroke(poly([[12, 4.2], [19.8, 12], [12, 19.8], [4.2, 12]]), 1.9, 'stroke-linejoin="miter"')),
    Ho: seal("Ho", HEX, dot(12, 12, 2.9) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => fill(ray(12, 12, a, 4.6, a % 90 ? 7 : 8.2, 2, 1.1))).join("")),
    Ps: seal("Ps", HEX, fill(taper(spiral(12, 12, 0.6, 7.2, 200, -1.45), t => 1.5 + 1 * t))),
    Un: seal("Un", HEX, [horn, mirror(horn)].map(h => fill(taper(h, t => 3.2 * (1 - t) ** 0.8 + 0.3))).join("") + fill(poly([[9.6, 16], [14.4, 16], [13.2, 19.4], [12, 18.2], [10.8, 19.4]])))
  }
};
