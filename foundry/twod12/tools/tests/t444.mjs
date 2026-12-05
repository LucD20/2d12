// Run with: node tools/tests/run.mjs (or node tools/tests/t444.mjs)
// v0.0.676 (Lucas on v0.0.675, sheet-dark: "All of the PCs sheets begin light, while NPCs are dark", Interface and Applications on Dark): an actor
// sheet's scheme is forced on each render (module/theme.mjs forceSheetTheme): the document's own sheet theme first, then Foundry's Applications
// setting, then the Interface's. The folk sheet's checkbox (folk-sheet-edit: "The toggle box is above the text"): its words in their own span.
globalThis.foundry ??= { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
const ROOTURL = new URL("../../", import.meta.url).href;
const T = await import(ROOTURL + "module/theme.mjs");
for (const [w, o] of [["Applications Dark", { applications: "dark" }], ["Applications Light", { applications: "light" }], ["Default, Interface dark", { iface: "dark" }], ["Default, Interface light", { iface: "light" }], ["its own Light under Dark", { docTheme: "light", applications: "dark" }], ["nothing known", {}]])
  console.log(`${w}: ${T.sheetSchemeOf(o)}`);
const cls = new Set(["application", "twod12", "themed", "theme-light"]);
const el = { classList: { [Symbol.iterator]: () => cls[Symbol.iterator](), contains: c => cls.has(c), remove: (...c) => c.forEach(x => cls.delete(x)), add: (...c) => c.forEach(x => cls.add(x)) } };
globalThis.game = { settings: { get: () => ({ colorScheme: { applications: "dark" } }) } };
globalThis.document ??= { body: { classList: { contains: () => false } } };
const log = console.log; let said = ""; console.log = (...a) => { said += a.join(" "); };
const got = T.forceSheetTheme(el, { document: { name: "Aveline (level 1)", uuid: "Actor.a", getFlag: () => "" }, options: {} });
console.log = log;
console.log("a PC sheet drawn light on Dark:", got, [...cls].filter(c => c.startsWith("theme")).join(), "| the console names it:", /Aveline \(level 1\) came drawn light; set to dark/.test(said));
const V = await import(ROOTURL + "module/itemview.mjs");
console.log("the checkbox:", V.checkHtml("system.pickTwo", true, "The player chooses"));
const fs = await import("node:fs");
console.log("the sheets use it:", /forceSheetTheme\(this\.element, this\)/.test(fs.readFileSync(new URL("module/actor-sheets.mjs", ROOTURL), "utf8")));
