// Run with: node tools/tests/run.mjs (or node tools/tests/t570.mjs)
// Lucas's checklist on v0.0.835 (n811-ask-panel: "the squares should likely show an area on the map on hover, to see the distance"): a pick bar's
// option can carry an area (squares), drawn on the map while its button is hovered or focused; Seek's "How far?" gives each option its 5 or 10
// squares around the seeker (template.mjs emanationCells, the same count as the candidates' distance).
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
globalThis.foundry = { utils: {}, applications: { api: {} } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = {};
globalThis.game = { user: { isGM: true }, settings: { get: () => null } };
globalThis.canvas = { ready: true, grid: { isSquare: true, size: 100 }, tokens: { placeables: [] } };
const PB = await import(new URL("module/pickbar.mjs", ROOTURL));
const html = PB.pickBarHtml({ icon: "fa-eye", text: "<b>Seek</b>: how far?", options: [{ id: "1", label: "1 AP: 5 squares", area: [{ i: 0, j: 0 }] }, { id: "2", label: "2 AP: 10 squares", area: [{ i: 0, j: 0 }] }], cancel: "Cancel" });
console.log("the buttons stay words (no area in the markup):", (html.match(/class="lb-opt" data-id="\d"/g) ?? []).length, !/area/.test(html));
const T = await import(new URL("module/template.mjs", ROOTURL));
const one = [{ i: 5, j: 5 }];
console.log("a Medium creature's 5 squares:", T.emanationCells(one, 5).length, "squares | 10 squares:", T.emanationCells(one, 10).length, "| its own square in it:", T.emanationCells(one, 5).some(c => c.i === 5 && c.j === 5));
const pb = src("module/pickbar.mjs"), ac = src("module/actions.mjs");
console.log("pickBar draws an option's area on hover and focus, clears it on leave and at the end:", pb.includes("showArea(b?.dataset?.id ?? null)"), pb.includes('bar.addEventListener("focusin"'), pb.includes("hover(null); showArea(null);"), pb.includes("agfx?.destroy()"));
console.log("the area is gold, faint, and takes no click:", pb.includes("AT.fillCells(agfx, x.area, MAPMARK.GOLD, 0.12)"), pb.includes('agfx.eventMode = "none"'));
console.log("Seek's options carry their squares:", ac.includes("area: TM.emanationCells(mine, Number(v.ap) >= 2 ? 10 : 5)"));
