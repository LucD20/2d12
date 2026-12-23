// Run with: node tools/tests/run.mjs (or node tools/tests/t337.mjs)
// v0.0.545 (Phase 2.5 De-Rigging Pass): verifies global --s-* -> --ui-* token bridge in tokens.css,
// universal renderApplicationV2 & themePortals sync in module/theme.mjs, UI_HEX registry in config.mjs,
// gallery.html modular stylesheet parity, and readAllStyles() helper.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { readAllStyles, styleFiles } from "./_css.mjs";

const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");

console.log("--- 1. Global --s-* -> --ui-* token bridge in tokens.css");
const tok = src("styles/tokens.css");
console.log(
  "dark & light bridge present:",
  tok.includes("--s-stamp: var(--ui-btn-primary-bg);") &&
  tok.includes("--s-ta-3: var(--ui-t3-bg);") &&
  tok.includes("--s-ta-ci: var(--ui-crit-ink);") &&
  (tok.match(/--s-pg: var\(--ui-panel\);/g) ?? []).length === 2
);

console.log("--- 2. Universal ApplicationV2 & portal theme sync in theme.mjs");
const thm = src("module/theme.mjs");
console.log(
  "renderApplicationV2 hook & themePortals:",
  thm.includes('Hooks.on("renderApplicationV2"') &&
  thm.includes("ensureWindowTheme(el)") &&
  thm.includes("export function themePortals") &&
  thm.includes("#twod12-stack")
);

console.log("--- 3. Central UI_HEX palette registry in config.mjs");
const CFG = await import(ROOTURL + "module/config.mjs");
console.log(
  "UI_HEX exported with fq & rank & tiers:",
  !!CFG.UI_HEX?.fq?.encounter && !!CFG.UI_HEX?.rank?.elite && CFG.UI_HEX?.t3 === "#275380" && CFG.UI_HEX?.rx === "#523466"
);

console.log("--- 4. gallery.html loads all system.json stylesheets");
const gal = src("../gallery/gallery.html");
const styles = styleFiles(ROOT);
console.log("all system.json styles linked in gallery.html:", styles.every(s => gal.includes(`../twod12/${s}`)));
console.log("readAllStyles loads all stylesheets:", readAllStyles(ROOT).includes("--ui-btn-primary-bg") && readAllStyles(ROOT).includes(".twod12.chat.rxr"));

console.log("--- 5. All --ui-* token references in modular CSS are defined in tokens.css");
const definedTokens = new Set([...tok.matchAll(/(--ui-[a-z0-9-]+)\s*:/g)].map(m => m[1]));
const undefinedTokens = [...new Set(
  styles
    .filter(s => !["styles/system.css", "styles/theme.css", "styles/tokens.css", "styles/look-classic-tokens.css"].includes(s))
    .flatMap(s => [...src(s).matchAll(/var\((--ui-[a-z0-9-]+)/g)].map(m => m[1]))
    .filter(t => !definedTokens.has(t))
)];
console.log("zero undefined --ui-* token references:", undefinedTokens.length === 0, undefinedTokens.join(","));

console.log("--- 6. CSS hygiene guards (zero !important in actor-sheets.css; retired legacy blocks stay deleted)");
const noComments = s => s.replace(/\/\*[\s\S]*?\*\//g, "");
const sysCss = noComments(src("styles/system.css"));
const thmCss = noComments(src("styles/theme.css"));
const sheetCss = src("styles/actor-sheets.css");
const retiredRe = /\.chat\.cc\b|\.chat\.rx2\b|\.chat\.sysline\b|\.chat\.action\.sysmsg\b|\.rolldlg\b|\.rd-tiers\b|\.application\.ckwin\b|\.acard\.d2\b|\.twod12-hud\b|#twod12-carousel\b|#twod12-apfloat\b|\.twod12-dock\b|#twod12-dock\b|\.twod12\.chat\.turnend\b|\.twod12-hphud\b|\.twod12-statuspal\b|\.twod12-toolbox\b|#twod12-effects\b|\.twod12-zonetip\b|\.twod12-timebar\b|#twod12-lightlevel\b|#twod12-lightpop\b|#twod12-targeting\b|#twod12-movebar\b|#twod12-movetag\b|\.twod12-linebar\b/;
const modularStyles = styles.filter(s => !["styles/system.css", "styles/theme.css", "styles/tokens.css", "styles/look-classic-tokens.css"].includes(s));
const hexRe = /(?<!&)#[0-9a-fA-F]{3,8}\b/;
const hbsFiles = fs.readdirSync(ROOT + "templates").filter(f => f.endsWith(".hbs")).map(f => `templates/${f}`);
const hexFree = modularStyles.every(s => !hexRe.test(noComments(src(s)))) && hbsFiles.every(f => !hexRe.test(src(f)));
console.log(
  "actor-sheets.css !important-free:",
  !sheetCss.includes("!important") && hexFree,
  "| system.css & theme.css free of retired Phase 2-6 rules:",
  !retiredRe.test(sysCss) && !retiredRe.test(thmCss) && !/\.application\.pickwin\b/.test(thmCss)
);
