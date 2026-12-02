// v0.0.613 (playtest 24, I1 and I2; the decided mockup foundry/mockups/pt24/hud): the .h3-meta words more legible (no icons), and Surge without
// the permanent "+X": the value alone at rest, the change shown when it happens (option B, in place), still under reduced motion.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [] }; globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { user: { isGM: true }, settings: { get: () => true } };
const { tokenBarHtml } = await import(ROOTURL + "module/hudview.mjs");
const HU = await import(ROOTURL + "module/hud.mjs");
const css = src("styles/hud.css");
const rule = sel => css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\{([^}]*)\\}"))?.[1] ?? "";

console.log("--- I1");
const html = tokenBarHtml({ h3: true, npc: false, name: "Sylwen", sub: "Elf Archer 1", img: "", guard: 0, surge: { value: 3, log: [{ d: 1, why: "Round 2 start", val: 3, rd: 2 }] },
  meta: { speed: 6, speedChg: false, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 0, steadinessChg: false },
  bars: [{ name: "Vigor", cls: "v", left: 20, max: 20 }], defs: [{ key: "ad", word: "AD", value: 12 }], tabs: [{ k: "act", label: "Actions", count: 1 }], tab: "act", cols: [], right: { view: "sit" } });
console.log("the words kept:", ["Spd", "Rch", "Size", "Stdy"].every(w => html.includes(`<span class="k">${w}</span>`)), "| no icons:", !/h3-mc[^"]*ic|<svg/.test(html.match(/<div class="h3-meta">[\s\S]*?<\/div><\/div>/)?.[0] ?? ""));
const k = rule(".twod12-hud .h3-mc .k"), b = rule(".twod12-hud .h3-mc b"), cell = rule(".twod12-hud .h3-mc");
console.log("the word:", ["font-size: 10px", "font-weight: 600", "letter-spacing: 0", "color: var(--ui-mute)"].every(x => k.includes(x)), "| no small capitals:", !k.includes("uppercase"), "| not faint:", !k.includes("--ui-faint"),
  "| the value 11.5px:", b.includes("font-size: 11.5px"), "| the cell still 18px, centred:", cell.includes("height: 18px") && cell.includes("align-items: center"));

console.log("--- I2");
const badge = html.match(/<button type="button" class="h3-surge"[\s\S]*?<\/button>/)?.[0] ?? "";
console.log("at rest the value alone:", badge.includes("<b>3</b></span>") && !badge.includes('class="d'), "| the amount's place, hidden from readers:", badge.includes('<span class="fx" aria-hidden="true"></span>'), "| label:", /aria-label="Surge 3: click to edit and view history"/.test(badge));
let s = HU.surgeStep(null, "A", 3, 0);
const show = (w, x) => console.log(`${w}:`, JSON.stringify(x), "| live:", HU.surgeLive(x, x.at + 100));
show("first drawing", s);
s = HU.surgeStep(s, "A", 4, 1000); show("+1", s);
s = HU.surgeStep(s, "A", 4, 1200); show("redrawn, the same value", s);
s = HU.surgeStep(s, "A", 6, 1300); show("+2 while the +1 shows (one sum)", s);
console.log("   after 1.9 s:", HU.surgeLive(s, 1300 + HU.SURGE_MS));
s = HU.surgeStep(s, "A", 4, 5000); show("−2 later", s);
s = HU.surgeStep(s, "B", 1, 5100); show("another creature", s);
s = HU.surgeStep(s, "B", null, 5200); show("no badge (out of combat)", s);
console.log("words:", HU.surgeDelta(2), HU.surgeDelta(-1));
const go = rule(".twod12-hud .h3-surge.go .fx"), bl = rule(".twod12-hud .h3-surge.go::after"), ink = rule(".twod12-hud .h3-surge.go b");
console.log("blinks once (0.7s):", bl.includes("twod12-surge-blink 0.7s"), "| the amount holds then fades (1.9s):", go.includes("twod12-surge-hold 1.9s"), "| the value in the gain / spend ink:", ink.includes("twod12-surge-pos") && css.includes(".twod12-hud .h3-surge.go.neg b { animation-name: twod12-surge-neg; }"),
  "| the inks:", /twod12-surge-pos \{[^}]*--ui-ok-ink/.test(css) && /twod12-surge-neg \{[^}]*--ui-bane/.test(css), "| a redraw continues it:", go.includes("var(--surge-t, 0ms)"));
const rm = css.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/)?.[1] ?? "";
console.log("reduced motion: still, then gone:", rm.includes(".twod12-hud .h3-surge.go .fx { animation: twod12-surge-still 1.8s") && rm.includes("animation: none"), "| the setting mapMotion off too:", css.includes(".twod12-hud .h3-surge.go.still .fx { animation: twod12-surge-still"),
  "| no hex, no !important in the new rules:", !/#[0-9a-f]{3,6}\b/i.test(css.slice(css.indexOf("v0.0.613 (playtest 24, I2"), css.indexOf("Compact Core Traits Row"))) && !css.slice(css.indexOf("v0.0.613 (playtest 24, I2"), css.indexOf("Compact Core Traits Row")).includes("!important"));
console.log("painted after each draw:", src("module/hud.mjs").includes("surgeSeen = surgeStep(surgeSeen, cur.actor.uuid, m.surge ? m.surge.value : null);\n  paintSurge(main);"));
