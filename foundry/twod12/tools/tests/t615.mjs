// Run with: node tools/tests/run.mjs (or node tools/tests/t615.mjs)
// v0.0.921 (Lucas: "Clicking tabs expand the sheet, resizing it"; the Builder's Preview by a toggle; the Effects rows; "Organize the basic actions by
// alphabetical order"): the sheet keeps its scrollbar's place, no tab resizes the window, the stat block is hidden until Preview is on.
import fs from "node:fs";
globalThis.foundry = { utils: {} };
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const { TWOD12 } = await import("../../module/config.mjs");
for (const k of ["basicGroups", "hudBasicGroups"]) console.log(`${k}, each group by name:`, TWOD12[k].every(g => g.names.join() === [...g.names].sort((a, b) => a.localeCompare(b)).join()));
const css = src("styles/actor-sheets.css"), js = src("module/actor-sheets.mjs"), tpl = src("templates/actor-sheet-pc.hbs");
console.log("the scrollbar's place is kept:", /\.sheet\.pcs\.ps2 \{[^}]*overflow-y: auto;[^}]*scrollbar-gutter: stable;/.test(css));
const tab = js.slice(js.indexOf("static switchTab("), js.indexOf("static async rollAttr("));
console.log("a tab never resizes the window:", tab.length > 0 && !tab.includes("setPosition"));
console.log("Preview: the button", /data-action="nbPreview" aria-pressed=/.test(tpl), "| its action", js.includes("nbPreview: NpcSheet.nbPreview") && js.includes("static nbPreview("), "| kept over a redraw", src("module/pcsheet.mjs").includes("pv: !!sheet?._nbPrev"),
  "| hidden until on", /\.nbr \.nbr-prev \{[^}]*display: none; \}/.test(css) && css.includes(".nbr.pv .nbr-prev { display: block; }"), "| in the form's place", css.includes(".nbr.pv .nbr-form { display: none; }"));
console.log("an Effects row's text takes the second line:", /\.ps-erow \.ps-etext \{ grid-column: 2 \/ -1; grid-row: 2; \}/.test(css));
