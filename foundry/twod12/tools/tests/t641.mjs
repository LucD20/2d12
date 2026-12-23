// Run with: node tools/tests/run.mjs (or node tools/tests/t641.mjs)
// v0.0.954 (Lucas's pick, the second mockup): the Action rows' sizes have one place, and the automation diamond of a row is Designer mode's.
import fs from "node:fs";
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const own = src("styles/actor-sheets.css"), old = src("styles/system.css"), rule = (css, end) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => m[1].trim().endsWith(end)).map(m => m[2]).join(" ");
const st = rule(own, ".sheet.pcs.ps2 .ps2-st"), nm = rule(own, ".ps2-bar .ps-nm");
console.log("the stamp:", ["min-width: 36px", "padding: 1px 5px", "font-size: 11.5px"].every(x => st.includes(x)), "| the name:", nm.includes("font-size: 13.5px") && nm.includes("font-weight: 600"), "| the distance:", rule(own, ".ps2 .ps2-dv").includes("var(--ui-mute)"));
console.log("no second size in system.css:", !/font-size|font:|min-width|padding/.test(rule(old, ".ps2 .ps2-st")) && !/font-size|font-weight/.test(rule(old, ".ps2-bar .ps-nm")));
console.log("the row's diamond only in Designer mode:", src("module/pcsheet.mjs").includes('auto: designerOn() ? autoChip('), "| the setting redraws the sheets:", /"designerMode", \{[\s\S]{0,400}?onChange: [\s\S]{0,160}?a\.render\(\)/.test(src("module/twod12.mjs")));
