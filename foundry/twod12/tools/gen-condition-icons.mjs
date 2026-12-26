// v0.0.623 (Lucas, on mockup foundry/mockups/condition-icons: his picks "A, A, B, B, A, B, A, A, A, B, B, A, A, B, B, B, B", Empowered A;
// "make the margin smaller, so the icon image is bigger"): the conditions' icons, one line on a 24 grid (1.7 wide, round ends, no fill), in the
// Effect dock card's style. Each file is the line alone, in the light ink: a token draws it on Foundry's dark backing, and the system's own
// surfaces draw it as a mask filled with the theme's ink (util.mjs condGlyphHtml), so it reads in dark and light. The viewBox is cropped to
// 1..23 (a smaller margin, a bigger picture). Writes foundry/twod12/icons/conditions/<id>.svg.
// Run: node foundry/twod12/tools/gen-condition-icons.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const OUT = fileURLToPath(new URL("../icons/conditions", import.meta.url));
export const INK = "#efe6d5";
export const VIEWBOX = "1 1 22 22";
export const ICONS = {
  "lingering": "<path d=\"M4 5.5c5 0 12 3 16 8M7.5 9.5v2.5M12 11.5V17M16.5 14.5V18\"/><circle cx=\"7.5\" cy=\"14.5\" r=\".7\"/><circle cx=\"12\" cy=\"19.5\" r=\".7\"/><circle cx=\"16.5\" cy=\"20.5\" r=\".7\"/>",
  "blinded": "<path d=\"M2.5 12c2.6-4.2 5.8-6.3 9.5-6.3s6.9 2.1 9.5 6.3c-2.6 4.2-5.8 6.3-9.5 6.3S5.1 16.2 2.5 12z\"/><circle cx=\"12\" cy=\"12\" r=\"2.6\"/><path d=\"M4.5 20.5l15-17\"/>",
  "bloodied": "<path d=\"M12 3c3.2 4.3 6 7.4 6 11a6 6 0 0 1-12 0c0-3.6 2.8-6.7 6-11z\"/><path d=\"M9.2 14.2a2.8 2.8 0 0 0 2.4 2.7\"/>",
  "daunted": "<path d=\"M5 3c0 3.5 1 5 2.5 6-1 1.5-1.5 3.2-1.5 5 0 3.8 2.5 6.5 6 6.5s6-2.7 6-6.5c0-1.8-.5-3.5-1.5-5C18 8 19 6.5 19 3\"/><path d=\"M8.5 12.5l2.5 1.5M15.5 12.5L13 14M10 17.5h4\"/>",
  "dazed": "<path d=\"M12 12a1.5 1.5 0 0 1 3 0a3 3 0 0 1-6 0a4.5 4.5 0 0 1 9 0a6 6 0 0 1-12 0a7.5 7.5 0 0 1 13.5-4.5\"/>",
  "dead": "<path d=\"M5.5 11a6.5 6.5 0 0 1 13 0c0 2.3-.9 3.7-2.2 4.7V19.5H7.7v-3.8C6.4 14.7 5.5 13.3 5.5 11z\"/><circle cx=\"9.5\" cy=\"11.5\" r=\"1.4\"/><circle cx=\"14.5\" cy=\"11.5\" r=\"1.4\"/><path d=\"M10.5 19.5v-2M13.5 19.5v-2\"/>",
  "desperate": "<circle cx=\"9\" cy=\"5.5\" r=\"2\"/><path d=\"M9 8v6.5l4.5 1v5M9 14.5l-2 6H3.5M9 10.5l4-1.5M12.3 7.3l2 2M13.7 8.3l5.8-5.8\"/>",
  "dying": "<path d=\"M12 20.5C6 16 3.5 12.8 3.5 9.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8.5 1.6c0 3.6-2.5 6.8-8.5 11.3z\"/><path d=\"M12 7.6l-1.8 3.2 3 1.7-1.7 3\"/>",
  "empowered": "<rect x=\"3.5\" y=\"8.5\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M6.5 17.5v.010M9.5 14.5v.010M12.5 11.5v.010M19 2v6M16 5h6\"/>",
  "exhausted": "<circle cx=\"16\" cy=\"6.5\" r=\"2.2\"/><path d=\"M14 8.6c-3.5 1-5.5 3.4-5.5 6.9v6M8.5 15.5l3.5 2.3v3.7M13.2 9.5l1.3 7M20.3 2.3l.6 1.5M22 6.8l-1.6-.3\"/>",
  "grabbed": "<path d=\"M8 12V6a1.5 1.5 0 0 1 3 0v5M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V7a1.5 1.5 0 0 1 3 0v8c0 4-2 6-5 6s-4-1-6-5l-1-3c0-1 2-2 3 0z\"/>",
  // v0.1.4 (Chapter 8): an ear, crossed out as Blinded's eye is
  "deafened": "<path d=\"M6.8 9.6a5.2 5.2 0 0 1 10.4 0c0 3.4-3 4.2-3.2 7a3 3 0 0 1-5.6 1.5\"/><path d=\"M9.6 10a2.4 2.4 0 0 1 4.8 0c0 1.4-1.7 1.7-1.7 3.3\"/><path d=\"M4.5 20.5l15-17\"/>",
  "half-blinded": "<path d=\"M2.5 12.5c3-1.7 6-2.5 9.5-2.5s6.5.8 9.5 2.5c-2.6 3.8-5.8 5.7-9.5 5.7s-6.9-1.9-9.5-5.7z\"/><path d=\"M9.5 10.4a2.6 2.6 0 1 0 5 0M4 8.5c2.6-1.7 5.2-2.5 8-2.5s5.4.8 8 2.5\"/>",
  "hidden": "<path d=\"M12 2.5c-4.2 0-7 3.2-7 8V21h14V10.5c0-4.8-2.8-8-7-8z\"/><path d=\"M8.5 21v-9.5a3.5 3.5 0 0 1 7 0V21\"/>",
  "hindered": "<path d=\"M7 3h5v8.5l4.2 1.8c1.2.5 1.8 1.5 1.8 3.2V17H7z\"/><path d=\"M3 20.5c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0\"/>",
  "immobilized": "<path d=\"M7 3h5v8.5l4.2 1.8c1.2.5 1.8 1.5 1.8 3.2V17H7z\"/><path d=\"M3 21L21 3\"/>",
  "imperiled": "<path d=\"M2.5 6.5H11v15\"/><circle cx=\"17.6\" cy=\"10.5\" r=\"2\"/><path d=\"M11.5 6.5l3.3 5.3.4 5.2-1.7 4M15.2 17l2.6 3.5M13.5 6.5l1.3 5.3\"/>",
  "leaning": "<path d=\"M4 3h8v8H4zM4 7l4-4M4 11l8-8M8 11l4-4\"/><path d=\"M4 11v9h8v-9\"/><circle cx=\"12\" cy=\"11\" r=\"1.3\"/><path d=\"M13.5 9.5l6.5-6.5M16.5 3h3.5v3.5\"/>",
  "obscured": "<circle cx=\"12\" cy=\"7.5\" r=\"3.6\"/><path d=\"M4 14.5c1.7-1.2 3.3-1.2 5 0s3.3 1.2 5 0M8 17.5c1.7-1.2 3.3-1.2 5 0s3.3 1.2 5 0 1.7-.6 2.5-.6M3.5 20.5c1.7-1.2 3.3-1.2 5 0s3.3 1.2 5 0\"/>",
  "pressed": "<circle cx=\"12\" cy=\"12\" r=\"2.2\"/><path d=\"M12 2.5v4.5M9.8 5l2.2 2.2L14.2 5M2.5 12H7M5 9.8L7.2 12 5 14.2M21.5 12H17M19 9.8L16.8 12l2.2 2.2M12 21.5V17M9.8 19l2.2-2.2 2.2 2.2\"/>",
  "prone": "<circle cx=\"5\" cy=\"15.5\" r=\"2.2\"/><path d=\"M8 16h12.5M2.5 20h19M13.5 4v6.5M10.5 8l3 3 3-3\"/>",   // v0.0.624 (Lucas: "fix the prone picture"): a figure lying flat, an arrow down to the ground
  "quickened": "<path d=\"M12 3.5l8.5 8.5-8.5 8.5L3.5 12z\"/><path d=\"M8.5 12h7M12 8.5v7\"/>",
  "shattered": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M11 11l1.6-3.6-1.2-3.8M11 11l4.2 1.6 5.2-1.2M11 11l-2.4 3.2.8 6M11 11l-3.6-1.6-3.8.8M15.2 12.6l1.6 5.4\"/>",
  // the Scoundrel's Foundry pass (2026-12-05; Chapter 8): Riled (a burst of temper) and Winded (the breath knocked out)
  "riled": "<path d=\"M12 3.5l1.9 4.3 4.6-.9-2.9 3.7 3.6 3-4.7.4.5 4.7L12 16.3l-3 2.4.5-4.7-4.7-.4 3.6-3-2.9-3.7 4.6.9z\"/>",
  "slowed": "<path d=\"M12 3.5l8.5 8.5-8.5 8.5L3.5 12z\"/><path d=\"M8.5 12h7\"/>",
  "squeezing": "<path d=\"M4 3v18M20 3v18\"/><circle cx=\"12\" cy=\"6.5\" r=\"2\"/><path d=\"M12 9v11M6.5 9.5l2.2 2.5-2.2 2.5M17.5 9.5L15.3 12l2.2 2.5\"/>",
  "winded": "<path d=\"M3 8.5h10a3 3 0 1 0-3-3M3 12.5h14.5a3 3 0 1 1-3 3M3 16.5h6\"/>",
  "staggered": "<path d=\"M9.5 13.5L5 9l4.5-4.5M5 9h8.5a5.5 5.5 0 0 1 0 11H11M4 21L20.5 3.5\"/>",
  "strained": "<path d=\"M8.5 10.3H4.2a1.7 1.7 0 0 0 0 3.4h4.3M15.5 10.3h4.3a1.7 1.7 0 0 1 0 3.4h-4.3M8.5 12h7M8.5 10.3l2.2-2.6M8.5 13.7l2 2.4M15.5 10.3l-1.8-2.4M15.5 13.7l-2.2 2.6\"/>",
  "provoked": "<circle cx=\"12\" cy=\"12\" r=\"6\"/><path d=\"M12 2.5v4.5M12 17v4.5M2.5 12H7M17 12h4.5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>",
  "unconscious": "<path d=\"M4 6h8l-8 11h8M15 11h5.5L15 18.5h5.5\"/>",
  "unsensed": "<circle cx=\"12\" cy=\"12\" r=\"8.5\" stroke-dasharray=\"0.1 3.460\"/><path d=\"M9.6 9.7a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.9M12 16.7v.1\"/>",
  "vulnerable": "<path d=\"M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z\"/><path d=\"M13 7l-3 4 3 2-2 4\"/>",
};
// v0.0.626 (Lucas picked mockup token-icons "D with A"): a second set for the token, icons/conditions/token/<id>.svg: the same line (1.9 wide, the
// ink) on its own opaque dark plate with a thin bronze edge, so it reads on any map; the token lays them out (module/tokenfx.mjs)
export const PLATE = { fill: "#16110e", edge: "#8a7558", ink: "#f5ecd8" };
export const tokenSvgOf = d => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="64" height="64" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x=".6" y=".6" width="22.8" height="22.8" rx="2.6" fill="${PLATE.fill}" stroke="${PLATE.edge}" stroke-width="0.9"/><g stroke="${PLATE.ink}" stroke-width="1.9">${d}</g></svg>\n`;
export const svgOf = d => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" width="64" height="64" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>\n`;
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync(OUT, { recursive: true });
  mkdirSync(join(OUT, "token"), { recursive: true });
  for (const [id, d] of Object.entries(ICONS)) { writeFileSync(join(OUT, `${id}.svg`), svgOf(d)); writeFileSync(join(OUT, "token", `${id}.svg`), tokenSvgOf(d)); }
  console.log(`${Object.keys(ICONS).length} condition icons (and their token set) written to ${OUT}`);
}
