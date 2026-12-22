// Today's icons: Font Awesome 6 Free solid glyphs (CC BY 4.0), the same paths the book keeps in book/rules-assets/dtype-icons.json. Read from there, not redrawn.
import fs from "node:fs";
const J = JSON.parse(fs.readFileSync(new URL("../../../book/rules-assets/dtype-icons.json", import.meta.url), "utf8"));
const NAMES = { Ac: "Acid", Bl: "Blunt", Co: "Cold", El: "Electricity", Fi: "Fire", Fo: "Force", Ho: "Holy", Pi: "Pierce", Ps: "Psychic", Sl: "Slash", Th: "Thunder", Un: "Unholy" };
const box = g => { const s = Math.max(g.w, g.h) * 1.0; return { viewBox: `${(g.w - s) / 2} ${(g.h - s) / 2 - 16} ${s} ${s}`, body: `<path d="${g.d}"/>` }; };
export const POOL = { heart: box(J.Body), brain: box(J.Mind) };
export default { key: "T", name: "Today", glyphs: Object.fromEntries(Object.entries(NAMES).map(([k, n]) => [k, box(J[n])])) };
