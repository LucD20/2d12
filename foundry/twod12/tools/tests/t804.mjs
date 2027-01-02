// Run with: node tools/tests/run.mjs (or node tools/tests/t804.mjs)
// v0.1.60 (Lucas, 2026-12-31: "let's build the full foundry UI, modern and classic"): Foundry's own interface, styles/core.css. It paints and never moves,
// it is the first sheet, it stops at our windows, the GM can switch it off, and a plain message gets Foundry's own scheme back when he does.
import fs from "node:fs";
import * as TH from "../../module/theme.mjs";
import { unknownNames, PARTS } from "../../module/coreui.mjs";
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"), bare = s => s.replace(/\/\*[\s\S]*?\*\//g, "");
const css = bare(src("styles/core.css")), classic = bare(src("styles/look-classic.css"));
const decls = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, sel, body]) => body.split(/;(?![^(]*\))/).map(d => d.trim()).filter(Boolean).map(d => ({ sel: sel.trim(), p: d.slice(0, d.indexOf(":")).trim(), v: d.slice(d.indexOf(":") + 1).trim() })));
const none = l => (l.length ? `NO: ${l.slice(0, 6).join("; ")}` : "yes");

console.log("--- 1. The sheet");
const VISUAL = /^(--[a-z0-9-]+|color|background(-color)?|border(-bottom)?-color|border-radius|box-shadow|text-shadow|font-family|accent-color)$/;
console.log("colors, fonts and corners only:", none(decls.filter(d => !VISUAL.test(d.p) && !(d.p === "font-weight" && d.sel.endsWith(":not(:checked, :disabled)::before")) && !(d.p === "padding-inline" && d.sel === ".application nav.tabs.vertical [data-tab]")).map(d => `${d.sel.slice(-40)} { ${d.p} }`)));
console.log("no !important, no hex:", !/!important|#[0-9a-f]{3,8}\b(?![\w-]*[\s.:{,])/i.test(css));
console.log("it never sets one of our own tokens:", none(decls.filter(d => /^--(ui|s|look|art|cl|clr)-/.test(d.p)).map(d => d.p)));
console.log("our token names are none of Foundry's:", none(["--ui-scale", "--ui-fade-delay", "--ui-fade-duration", "--ui-fade-opacity"].filter(k => src("styles/tokens.css").includes(`${k}:`))));
const styles = JSON.parse(src("system.json")).styles;
console.log("first of the sheets, a plain entry (Foundry puts it in the system layer):", styles[0] === "styles/core.css");
const scope = css.match(/@scope \((.*?)\) to \((.*)\) \{/);
console.log("waits for its class:", scope?.[1], "| stops at our windows, cards and bars:", [".twod12,", ".twod12-actor", '[id^="twod12-"]'].every(k => scope?.[2].includes(k)), "| nothing outside the scope:", !css.slice(0, css.indexOf("@scope")).trim());
const inside = css.slice(css.indexOf(" {", css.indexOf("@scope")) + 2, css.search(/\n}\s*\n\s*html\.twod12-core #players/)); console.log("no selector in the scope names <html>, which would reach nothing (v0.1.89):", none([...inside.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim()).filter(s => /(^|[\s,>+~])(html|:root)\b/.test(s.replace(/\([^()]*\)/g, "")))));
const paint = [...classic.matchAll(/([^{}]+)\{/g)].flatMap(m => m[1].split(/,(?![^(]*\))/)).map(s => s.trim()).filter(s => s.includes("twod12-core"));
console.log("Classic paints Foundry's parts too:", paint.length > 0, "| never one of our framed cards:", none(paint.filter(s => /\.tw-framed/.test(s) && !/:not\([^)]*\.tw-framed/.test(s))));

console.log("--- 2. The switch");
const el = (cls, o = {}) => { const set = new Set(cls.split(" ").filter(Boolean)); return { set, classList: { contains: c => set.has(c), add: (...c) => c.forEach(x => set.add(x)), remove: (...c) => c.forEach(x => set.delete(x)), toggle: (c, on) => (on ? set.add(c) : set.delete(c)) }, matches: s => s === ".chat-message", closest: () => (o.popped ? {} : null) }; };
const root = el("twod12-type"); TH.applyCoreUi(true, root); const on = [...root.set].join(" "); TH.applyCoreUi(false, root); console.log("on:", on, "| off:", [...root.set].join(" "));
const reg = src("module/twod12.mjs").match(/"styleFoundry", \{[^\n]*/)[0];
console.log("the GM's, on unless changed, at once:", /scope: "world"/.test(reg) && /default: true/.test(reg) && /coreUiChanged\(v\)/.test(reg), "| in 2d12 Settings:", src("module/settingsui.mjs").includes('"styleFoundry"'));
globalThis.game = { settings: { get: (n, k) => (k === "styleFoundry" ? false : "") } }; const off = TH.coreUiOn(); globalThis.game = { settings: { get() { throw new Error("not registered"); } } };
console.log("reads the setting:", off === false, "| before it is registered:", TH.coreUiOn());

console.log("--- 3. A plain message: Foundry draws it light; ours is the Interface's scheme, and it goes back");
const m = el("chat-message themed theme-light"), say = () => [...m.set].sort().join(" ");
TH.themeCoreMessages(m, true, "dark"); console.log("dark table:", say()); TH.themeCoreMessages(m, true, "light"); console.log("light table:", say());
TH.themeCoreMessages(m, true, "dark"); TH.themeCoreMessages(m, false); console.log("switched off:", say());
const plain = el("chat-message"); TH.themeCoreMessages(plain, false); TH.themeCoreMessages(plain, true, "dark"); TH.themeCoreMessages(plain, false); console.log("one with no scheme gets none back:", [...plain.set].join(" "));
const pop = el("chat-message themed theme-light", { popped: true }); TH.themeCoreMessages(pop, true, "dark"); console.log("a popped-out one stays:", [...pop.set].join(" "));

console.log("--- 4. game.twod12.coreUi()");
console.log("names Foundry doesn't have:", unknownNames("a { --button-text-color: var(--ui-ink); --gone-color: red; }", "button { --button-text-color: #fff; color: var(--button-text-color); }").join(), "| parts looked for:", Object.keys(PARTS).length);
console.log("variables core.css sets:", new Set(decls.filter(d => d.p.startsWith("--")).map(d => d.p)).size);

console.log("--- 5. What Lucas's V14 showed (v0.1.69)");
console.log("the players' box is styled past the scope, for the HUD carries it:", /html\.twod12-core #players > /.test(css), "| each rule there waits for the switch:", none([...css.slice(css.search(/\n}\s*\n\s*html\.twod12-core #players/) + 2).matchAll(/([^{}]+)\{/g)].map(m => m[1].trim()).filter(x => !x.startsWith("html.twod12-core #players"))));
console.log("the writing tools:", /\.editor-menu \{ background: var\(--ui-band\)/.test(css), "| Classic's well is the part written in:", classic.includes(":is(#chat-message:not(prose-mirror), #chat-message > .editor-container)"));
console.log("Classic's line only beside a list:", none(paint.filter(s => /#sidebar-content/.test(s) && !/\.expanded:not\(\.active-chat\)/.test(s))));
console.log("a control that is on is solid bronze with a light icon (v0.1.71), a toggle too:", ["control", "toggle"].every(k => css.includes(`--${k}-active-bg-color: var(--ui-btn-primary-bg)`)) && css.includes("--control-active-icon-color: var(--ui-btn-primary-ink)"));
console.log("a tab is plain, only the chosen one is filled, no glow (v0.1.74):", /nav\.tabs \[data-tab\] \{ background: none; border-color: transparent; box-shadow: none; text-shadow: none;/.test(css) && /nav\.tabs \[data-tab\]\.active \{[^}]*background-color: var\(--ui-band\)/.test(css));
