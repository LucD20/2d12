// Run with: node tools/tests/run.mjs (or node tools/tests/t485.mjs)
// v0.0.730 (Lucas: "Lets fix the hotbar"; after creating a macro the docked bar kept its page arrows and lost its slots): the HUD draws its own
// ten slots from Foundry's data (hudhotbar.mjs) and never moves Foundry's element; Foundry's bar is hidden while docked, shown with no HUD.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Hooks = { on() {} };
const H = await import(ROOTURL + "module/hudhotbar.mjs");
const m = H.hotbarModel([{ slot: 12, macro: { id: "a", name: "Smite", img: "s.png" } }, { slot: 3, macro: { id: "b", name: "Page one" } }], 2);
console.log("page 2:", m.page, "| slots:", m.slots.map(s => s.n).join(","), "| keys:", m.slots.map(s => s.key).join(""), "| full:", m.slots.filter(s => s.macro).map(s => `${s.n}=${s.macro.name}`).join(","));
console.log("a page out of range:", H.hotbarModel([], 9).page, H.hotbarModel([], 0).page, "| empty:", H.hotbarModel([], 1).slots.every(s => !s.macro));
const h = H.hotbarHtml(m);
console.log("ten slots:", (h.match(/<li class="slot/g) ?? []).length, "| one full, draggable, its picture:", (h.match(/slot full/g) ?? []).length, /data-macro-id="a" draggable="true"/.test(h), h.includes('src="s.png"'),
  "| the page row:", /data-thb="prev"[\s\S]*page-number">2<[\s\S]*data-thb="next"/.test(h), "| no hover text:", !/data-tooltip|title=/.test(h));
const hud = src("module/hud.mjs"), css = src("styles/hud.css");
console.log("Foundry's element never moved:", !hud.includes("slot.append(hb)") && !hud.includes("ui?.hotbar?.element"), "| hidden while docked:", css.includes("body.twod12-hot-docked #hotbar { display: none !important; }"),
  "| shown with no HUD:", hud.includes('root.hidden = true; document.body?.classList?.remove("twod12-hot-docked")'), "| no rule left on #hotbar in the HUD:", !/\.h3-hot, \.hud-hot\) #hotbar/.test(css));
