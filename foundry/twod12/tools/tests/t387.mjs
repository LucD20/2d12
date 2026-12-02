// Run with: node tools/tests/run.mjs (or node tools/tests/t387.mjs)
// Playtest 24, B13 (Stoke's "[V] 1dE" too red on the roll dialog, "why does this keep happening?"): the rule of which part takes which color is
// written once (STYLE-MAP.md 4.F); the roll dialog uses the shared highlight classes (config.mjs colorToken) with only its pool inks given
// (--c-body / --c-mind), no bold of its own; the gallery draws every surface with the modular CSS (.twod12-type on <html>), the roll dialog included.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url)), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) }, applications: { api: { ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } } };
globalThis.game = { settings: { get: () => true } }; globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { statusEffects: [] };
const CFG = await import(new URL("../../module/config.mjs", import.meta.url).href);
const css = src("styles/items-dialogs.css");
console.log("the dialog has no pool rule of its own:", !/\.pool-[bm]\s*\{/.test(css), "| no bold on the pool classes:", !/\.pool-[bm][^{]*\{[^}]*font-weight/.test(css), "| it gives the shared classes its inks:", css.includes(".twod12-type .twod12.rolldlg { --c-body: var(--ui-vig-ink); --c-mind: var(--ui-res-ink); }"));
console.log("the shared classes:", /\.twod12 \.pool-b \{ color: var\(--c-body\); \}/.test(src("styles/system.css")));
const h = CFG.highlightText("The next [Fire, Spell] Action deals [V] 1dE Fi more.");
console.log("Stoke's text: the pool's expression", (h.match(/<span class="pool-b">([^<]*)<\/span>/) ?? [])[1], "| the code in its type's color:", /class="dtamt dcode" style="color:[^"]+">Fi</.test(h));
const sm = src("styles/STYLE-MAP.md");
console.log("the rule is written:", sm.includes("### F. Damage Text Colors") && sm.includes("**the surrounding text's** (no bold of its own)"));
const g = fs.readFileSync(ROOT + "../gallery/gallery.mjs", "utf8"), shoot = src("tools/gallery/shoot.mjs");
console.log("the gallery has the modular CSS (.twod12-type on <html>):", g.includes('document.documentElement.classList.add("twod12-type")'), "| and shoots the roll dialog:", shoot.includes('["roll", ["dialog"]]') && g.includes("application twod12 rolldlg"));
