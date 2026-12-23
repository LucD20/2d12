// Run with: node tools/tests/run.mjs (or node tools/tests/t611.mjs)
// v0.0.914 (mockup sheet-tabs, A; Lucas: "A but no mouse hover tooltips"): each tab of the PC and NPC sheets has its own symbol and its page,
// every count its box, and no tab a hover name.
import fs from "node:fs";
import { TAB_SYM } from "../../module/statsyms.mjs";
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const m = src("module/pcsheet.mjs"), hbs = src("templates/actor-sheet-pc.hbs"), css = src("styles/actor-sheets.css");
const icons = TAB_SYM;   // v0.0.955: the system draws them
const list = m.match(/const tabs = \[\["favorites", "Favorites"\], \.\.\.\(npc \?([\s\S]*?)\)\]\s*\.map/)[1], [npc, pc] = list.split(/\n\s*: /).map(t => ["favorites", ...[...t.replace(/\bfx\b/, '["effects", "Effects"]').matchAll(/\["(\w+)", "([^"]+)"/g)].map(x => x[1])]);
for (const [who, tabs] of [["PC", pc], ["NPC", npc]]) console.log(`${who}:`, tabs.join(", "), "| no symbol:", tabs.filter(k => !icons[k]).join(", ") || "none", "| shared symbol:", new Set(tabs.map(k => icons[k])).size !== tabs.length, "| no page:", tabs.filter(k => !hbs.includes(`data-tab="${k}"`)).join(", ") || "none");
const nav = hbs.slice(hbs.indexOf('<nav class="ps-tabs"'), hbs.indexOf("</nav>", hbs.indexOf('<nav class="ps-tabs"')));
console.log("hover names:", /data-tooltip|title=/.test(nav), "| a name for screen readers:", (nav.match(/aria-label="\{\{aria\}\}"/g) ?? []).length === 1);
const rule = s => css.match(new RegExp(`\\.ps-tabs ${s.replace(/\./g, "\\.")} \\{([^}]*)\\}`))?.[1] ?? "";
console.log("a count is a box:", /border: 1px solid/.test(rule(".tabcount")), "| Build's in the warning's colors:", /--ui-warn-border/.test(rule(".tabcount.open")), "| only the selected tab shows its name:", /display: none/.test(rule(".tabname")) && /display: inline/.test(rule(".tabbtn.active .tabname")));
