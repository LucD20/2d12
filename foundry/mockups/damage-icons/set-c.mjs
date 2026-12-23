// Direction C, "Painted": the icon-style.md idea at text size. A subject in the type's color with a light edge at the top left and a dark edge
// opposite, cut hard (three flat tones, no gradient). The tones are white and black laid over currentColor, so one color still drives it.
import { fill, hole, dot, circ, poly, taper, ray, bez, arc, turn, mirror, move } from "./lib.mjs";
/** s: the silhouette (drawn in currentColor); extra: marks laid over it. The two edges are the silhouette minus itself, moved 1.5 down-right or up-left. */
const paint = (k, s, extra = "") => `<defs><g id="C-${k}-s">${s}</g><mask id="C-${k}-l"><use href="#C-${k}-s" fill="#fff"/><use href="#C-${k}-s" fill="#000" transform="translate(1.5 1.5)"/></mask><mask id="C-${k}-d"><use href="#C-${k}-s" fill="#fff"/><use href="#C-${k}-s" fill="#000" transform="translate(-1.7 -1.7)"/></mask></defs><use href="#C-${k}-s"/><rect width="24" height="24" fill="#fff" opacity=".5" mask="url(#C-${k}-l)"/><rect width="24" height="24" fill="#000" opacity=".38" mask="url(#C-${k}-d)"/>${extra}`;
const lite = d => `<path d="${d}" fill="#fff" opacity=".55"/>`, dark = d => `<path d="${d}" fill="#000" opacity=".4"/>`;
const maul = turn([[4.4, 2], [19.6, 2], [19.6, 11], [13.5, 11], [13.5, 23], [10.5, 23], [10.5, 11], [4.4, 11]], 38, 12, 12.5);
const wing = "M12 9.4C14 8.4 16 6.2 17.8 3C20 5 21.9 7.8 22.6 11.6C21.1 10.7 19.9 10.9 19.1 12.1C19.4 13.7 19.4 15.3 18.9 17C17.9 15.6 16.7 15.2 15.5 15.8C15.1 17.4 14.1 19 12 21Z";
const blade = bez([7.4, 15.4], [12.5, 17.2], [18.6, 13], [21.8, 3.2], 24);
const HORN = bez([3, 19.4], [9.5, 21.6], [15.5, 18], [17, 9.2], 24), HORNW = t => 1.4 + 6 * t ** 1.5 + (t > 0.86 ? (t - 0.86) * 24 : 0);
export default {
  key: "C", name: "Painted", viewBox: "0 0 24 24",
  idea: "The card pictures' look at text size: a thing you can pick up or see, in the type's color, with a light edge at the top left and a dark one opposite.",
  weak: "The light and dark edges are one pixel at 14 px, so the paint only shows from about 18 px. Smaller, it is a silhouette with a soft rim, and the narrow ones (Pierce, Slash, Thunder) get small. The flask can read as a potion, the gem as treasure, the wings as a bat or, in one ink, a heart.",
  build: "Three tones from one color. It can't be a font or a mask: each icon becomes inline <svg> (or a <use> from one sprite) with currentColor.",
  print: "Only as a flat silhouette, or with a second, grey plate for the dark edge.",
  icons: {
    Ac: move(paint("Ac", fill("M8.6 1.6H15.4V4H14.2V8C17.3 9 19.4 11.8 19.4 15.2A7.4 7.4 0 0 1 4.6 15.2C4.6 11.8 6.7 9 9.8 8V4H8.6Z") + dot(19.6, 4.6, 1.5) + dot(21, 8.8, 1.1), lite(circ(9.6, 16.6, 1.5) + circ(13.6, 14.2, 1.1) + circ(13.2, 18.6, 0.9)) + dark("M5 13.2H19A7.4 7.4 0 0 1 19.4 15.2H4.6A7.4 7.4 0 0 1 5 13.2Z")), -1.4, -0.1, 1),
    Bl: move(paint("Bl", fill(poly(maul)), dark(poly(turn([[10.5, 11], [13.5, 11], [13.5, 12.6], [10.5, 12.6]], 38, 12, 12.5)))), -1.9, 1, 0.9),
    Co: paint("Co", fill(poly([[12, 1.4], [15.2, 6.6], [14.2, 22], [9.8, 22], [8.8, 6.6]])) + fill(poly([[5.2, 8.4], [8, 11.6], [8.6, 22], [4.6, 22], [2.4, 13]])) + fill(poly([[19, 10.6], [21.6, 14.6], [19.6, 22], [15.4, 22], [16, 13.4]])), dark(poly([[12, 1.4], [15.2, 6.6], [14.2, 22], [12, 22]]) + poly([[19, 10.6], [21.6, 14.6], [19.6, 22], [17.8, 22]]) + poly([[5.2, 8.4], [8, 11.6], [8.6, 22], [6.4, 22]]))),
    El: paint("El", fill(poly([[14.6, 1.4], [4.8, 13.4], [10.6, 13.4], [8, 22.6], [19.2, 9.8], [13.2, 9.8], [17, 1.4]]))),
    Fi: paint("Fi", fill("M12.6 1.4C13.6 6 18.8 8.6 18.8 14.6C18.8 19.2 15.7 22.6 12 22.6C8.3 22.6 5.2 19.6 5.2 15.5C5.2 12.4 6.8 10.3 8.4 8.8C8.7 10.8 9.5 11.9 10.6 12.3C10 7.9 10.6 4.4 12.6 1.4Z"), lite("M12.1 21C10.3 21 9.1 19.7 9.1 18C9.1 16.1 10.8 14.9 11.8 13.1C13.5 14.9 15.1 16.2 15.1 18.2C15.1 19.8 13.8 21 12.1 21Z")),
    Fo: paint("Fo", fill(poly([[12, 1.4], [21.2, 12], [12, 22.6], [2.8, 12]])), dark(poly([[12, 12], [21.2, 12], [12, 22.6]])) + lite(poly([[12, 12], [2.8, 12], [12, 1.4]])) + `<path d="${poly([[12, 12], [2.8, 12], [12, 22.6]])}" fill="#000" opacity=".16"/>`),
    Ho: paint("Ho", dot(12, 12, 5.4) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => fill(ray(12, 12, a, 6.9, 10.8, 3.4, 0.5))).join(""), lite(circ(10.4, 10.4, 2))),
    Pi: paint("Pi", fill("M12 22.8C9.4 18.2 6.8 13.6 7.2 10C7.5 7.4 9.8 6 10.5 4.8V1.2H13.5V4.8C14.2 6 16.5 7.4 16.8 10C17.2 13.6 14.6 18.2 12 22.8Z"), dark("M12 22.8V4.8H13.5C14.2 6 16.5 7.4 16.8 10C17.2 13.6 14.6 18.2 12 22.8Z")),
    Ps: paint("Ps", hole("M1.4 12C5.6 4.6 18.4 4.6 22.6 12C18.4 19.4 5.6 19.4 1.4 12Z" + circ(12, 12, 4.6)) + dot(12, 12, 2.7), lite(circ(11, 11, 0.9))),
    Sl: paint("Sl", fill(taper(blade, t => 0.4 + 4.6 * Math.sin(Math.PI * (1 - t) ** 0.75) ** 0.8 * (0.55 + 0.45 * t) + (t < 0.08 ? 1.6 : 0))) + fill(poly(turn([[5.4, 11.6], [7.6, 11.6], [7.6, 19.4], [5.4, 19.4]], -18, 6.5, 15.5))) + fill(poly([[6.4, 14.4], [7.4, 16.4], [3.4, 19.6], [1.8, 18]]))),
    Th: move(paint("Th", fill(taper(HORN, HORNW)) + fill(ray(17.3, 8.6, 82, 2.6, 6.2, 2.2, 1.2) + ray(17.3, 8.6, 42, 2.8, 6, 2.2, 1.2) + ray(17.3, 8.6, 122, 2.8, 6, 2.2, 1.2))), -0.5, 0.3, 1),
    Un: paint("Un", fill(wing) + `<path d="${wing}" transform="translate(24 0) scale(-1 1)"/>`, dark("M12 9.4L13.6 8.6V19.4L12 21L10.4 19.4V8.6Z"))
  }
};
