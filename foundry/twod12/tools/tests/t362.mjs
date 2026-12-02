// Playtest 23 Batch 3 (Roll Dialog):
// 1. Multi-target target rows (.rd-copen) are left-aligned (justify-content: flex-start) with dice pushed right (.rd-cdice)
// 2. Critical row (.rdc-l.rdc-tier.crit) renders as a non-wrapping subtitle header above indented text with crit tint & accent border
import fs from "node:fs";

const css = fs.readFileSync(new URL("../../styles/items-dialogs.css", import.meta.url), "utf8");
const copenBlock = css.match(/\.rd-copen\s*\{[^}]*\}/)?.[0] ?? "";
const critBlock = css.match(/\.rdc-l\.rdc-tier\.crit\s*\{[^}]*\}/)?.[0] ?? "";
const critB = css.match(/\.rdc-l\.rdc-tier\.crit\s*>\s*b\s*\{[^}]*\}/)?.[0] ?? "";
const critSpan = css.match(/\.rdc-l\.rdc-tier\.crit\s*>\s*span\s*\{[^}]*\}/)?.[0] ?? "";

console.log("1. multi-target left-aligned:", copenBlock.includes("justify-content: flex-start") && css.includes(".rd-cdice { margin-left: auto;"));
console.log("2. critical subtitle:", critBlock.includes("flex-direction: column") && critBlock.includes("var(--ui-crit-tint)") && critBlock.includes("var(--ui-crit-border)") && critB.includes("white-space: nowrap") && critSpan.includes("padding-left: 12px"));
