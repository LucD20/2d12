// Direction B, "Charges": the things a herald would paint on a shield, cut as a woodcut: one even line, a few solid blacks. One color.
import { fill, stroke, dot, poly, line, taper, ray, bez, arc, mirror, move } from "./lib.mjs";
const W = 2.2;
const drop = (x, y, s) => fill(`M${x} ${y}c0 0 ${-3.4 * s} ${4.6 * s} ${-3.4 * s} ${7.4 * s}a${3.4 * s} ${3.4 * s} 0 0 0 ${6.8 * s} 0c0 ${-2.8 * s} ${-3.4 * s} ${-7.4 * s} ${-3.4 * s} ${-7.4 * s}Z`);
const arm = a => { const r = a * Math.PI / 180, c = Math.cos(r), s = -Math.sin(r), p = (d, o = 0) => [12 + d * c - o * s, 12 + d * s + o * c]; return line([p(-10), p(10)]) + line([p(9.4, 0), p(6.2, 0)]) + line([p(9.6, 2.8), p(6.6, 0), p(9.6, -2.8)]) + line([p(-9.6, 2.8), p(-6.6, 0), p(-9.6, -2.8)]); };
const hornL = bez([9.4, 19.8], [3, 17.6], [2.4, 9.6], [7.6, 2.6], 24);
const HORN = bez([3, 19.4], [9.5, 21.6], [15.5, 18], [17, 9.2], 24), HORNW = t => 1.4 + 6 * t ** 1.5 + (t > 0.86 ? (t - 0.86) * 24 : 0);
export default {
  key: "B", name: "Charges", viewBox: "0 0 24 24",
  idea: "The weapon or the sign a herald would put on a shield, drawn in one even line with a few solid blacks, like a woodcut beside the serif titles.",
  weak: "The thinnest set at 14 px: Holy, Psychic, Thunder and Unholy lose their small parts, and the outlined horns turn faint. Slash and Blunt are both a tool on a slant.",
  build: "One color. Icon font or SVG masks, as A.",
  print: "Yes: it is the closest to an old printed book.",
  icons: {
    Ac: stroke("M12 2.2C12 2.2 5.2 10 5.2 15a6.8 6.8 0 0 0 13.6 0C18.8 10 12 2.2 12 2.2Z", W) + fill("M5.5 16.2H18.5A6.8 6.8 0 0 1 5.5 16.2Z") + dot(12, 12.2, 1.3),
    Bl: move(stroke("M3.2 20.8L11.4 12.6", 2.8) + dot(15.4, 8.6, 5) + [90, 45, 0, -45, 135].map(a => fill(ray(15.4, 8.6, a, 4.4, 7.8, 3.2, 0.8))).join(""), -0.5, 0.4, 0.93),
    Co: stroke(arm(90) + arm(30) + arm(150), 2),
    El: stroke("M13.6 2L5.4 13.2H10.8L8.8 22L18.6 10H13L16.2 2Z", W),
    Fi: stroke("M12.6 2C13.6 6.4 18.6 8.8 18.6 14.6C18.6 18.9 15.7 22 12 22C8.3 22 5.4 19.2 5.4 15.5C5.4 12.6 6.9 10.5 8.4 9.1C8.7 11 9.5 12 10.6 12.4C10 8.2 10.6 4.9 12.6 2Z", W) + fill("M12.1 19.6C10.8 19.6 10 18.7 10 17.6C10 16.2 11.2 15.4 11.9 14C13.1 15.4 14.2 16.3 14.2 17.7C14.2 18.8 13.3 19.6 12.1 19.6Z"),
    Fo: stroke(poly([[12, 2], [21.4, 12], [12, 22], [2.6, 12]]), W) + fill(poly([[12, 7.6], [16.2, 12], [12, 16.4], [7.8, 12]])),
    Ho: move(stroke("M12 7.6a4.4 4.4 0 1 0 .01 0Z", W) + stroke([0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), r1 = i % 2 ? 9.6 : 10.6; return `M${(12 + 7.2 * c).toFixed(2)} ${(12 + 7.2 * s).toFixed(2)}L${(12 + r1 * c).toFixed(2)} ${(12 + r1 * s).toFixed(2)}`; }).join(""), W), 0, 0, 0.92),
    Pi: fill(poly([[12, 22.4], [5.6, 10.4], [12, 13.4], [18.4, 10.4]])) + stroke("M12 13V2.4M8.6 1.8L12 5.2L15.4 1.8M8.6 5.6L12 9L15.4 5.6", W),
    Ps: move(stroke("M1.8 12C6 5.6 18 5.6 22.2 12C18 18.4 6 18.4 1.8 12Z", W) + dot(12, 12, 3.3) + stroke("M12 1.8V4.2M5.6 3.6L6.8 5.6M18.4 3.6L17.2 5.6M12 22.2V19.8M5.6 20.4L6.8 18.4M18.4 20.4L17.2 18.4", 2), 0, 0, 0.95),
    Sl: move(fill(poly([[21.4, 2.6], [20.3, 5.9], [11.4, 14.8], [9.2, 12.6], [18.1, 3.7]])) + stroke("M7 10.4L13.6 17M10 14L6.4 17.6", 2.3) + dot(5.2, 18.8, 2), -0.3, 0.2, 1.1),
    Th: move(stroke(taper(HORN, HORNW), 2.1) + stroke("M17.6 5.8L18.2 2.6M19.2 6.8L21.6 4.6M15.9 6.2L14.4 3.4", 1.9), -0.6, 0.1, 0.94),
    Un: move([hornL, mirror(hornL)].map(h => stroke(taper(h, t => 5 * (1 - t) ** 0.8 + 0.2), 2)).join("") + stroke("M9.2 21C10.8 19.4 13.2 19.4 14.8 21", 1.9), 0, -0.4, 0.95)
  }
};
