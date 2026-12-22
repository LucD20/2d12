// Run with: node tools/tests/run.mjs (or node tools/tests/t614.mjs)
// v0.0.919 (mockup build-dividers, A; Lucas: "Build A at 24 px"): a line between two rows of the outline, drawn only as the lower block's top
// edge so two never meet; 24 px pictures; the class window's hidden rows (the Talent filter) stay hidden and take no line.
import fs from "node:fs";
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const prim = src("styles/primitives.css"), sheet = src("styles/actor-sheets.css"), win = src("styles/items-dialogs.css");
const lines = css => css.split("\n").filter(l => l.includes(".ol-") && /border-(top|bottom): 1px/.test(l));
for (const [n, css] of [["shared", prim], ["sheet", sheet], ["class window", win]]) console.log(`${n}:`, lines(css).length, "rule | only a top edge:", lines(css).every(l => !/border-bottom/.test(l)), "| the hairline:", lines(css).every(l => l.includes("var(--ui-hairline)")), "| after a block, never the first:", lines(css).every(l => / [+~] /.test(l)));
console.log("no line against a heading's band:", !lines(prim).some(l => /\.ol-h\b|\.lv-h\b/.test(l)));
console.log("picture:", prim.match(/\.ol-pic \{[^}]*width: (\d+px); height: (\d+px)/).slice(1).join(" x "), "| in the HTML:", src("module/outline.mjs").match(/class="ol-pic"[^>]*width="(\d+)" height="(\d+)"/).slice(1).join(" x "));
console.log("a filtered row is hidden:", /\.cw-tile\[hidden\] \{ display: none; \}/.test(win), "| and gives no line:", /\.cw-tile:not\(\[hidden\]\) ~ /.test(win));
