// Run with: node tools/tests/run.mjs (or node tools/tests/t610.mjs)
// v0.0.911 (Lucas's pick, foundry/mockups/color-headings): the headings that fade from a color. Each hue has its class and its token in both
// themes, each surface names the right one, and what has no hue stays plain.
import fs from "node:fs";
import { WASHES, wash } from "../../module/util.mjs";
import { TWOD12 } from "../../module/config.mjs";
globalThis.Combat = class {}; globalThis.CONFIG = {};
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => s } };
globalThis.game = { settings: { get: () => false }, user: { id: "u1" }, messages: { contents: [] } }; globalThis.Hooks = { on() {}, once() {} };
const { olHead, olGroupsHtml } = await import("../../module/outline.mjs");
const { headHtml } = await import("../../module/chatcards.mjs");
const { soloTitle } = await import("../../module/actioncard.mjs");
const { colsHtml, barHtml } = await import("../../module/hudview.mjs");
const { magicPaneHtml } = await import("../../module/magic.mjs");
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const prim = src("styles/primitives.css"), tok = src("styles/tokens.css"), cut = tok.indexOf("\n.theme-light {"), light = tok.slice(cut), dark = tok.slice(0, cut);
const of = h => [...h.matchAll(/ wh-([a-z]+)/g)].map(m => m[1]).join(", ") || "plain";
const bad = WASHES.filter(k => { const v = prim.match(new RegExp(`\\.wh-${k} \\{ --wh: var\\((--ui-[a-z0-9-]+)\\)`))?.[1]; return !v || !dark.includes(`  ${v}:`) || !light.includes(`  ${v}:`); });
console.log("hues:", WASHES.length, "| without a class or a token in both themes:", bad.join(", ") || "none");
console.log("every Attribute and Path has one:", [...Object.keys(TWOD12.attributes), ...Object.keys(TWOD12.paths)].every(k => wash(k)));
console.log("no hue:", JSON.stringify([undefined, "", "none", "granted", "apex", "abjuration"].map(k => wash(k))));
console.log("chat:", of(headHtml({ name: "Fireball", freq: "round", cost: "2 AP" })), "|", of(headHtml({ name: "Feature" })));
console.log("card:", of(soloTitle("Smite", "Encounter · 2 AP", "encounter")), "|", of(soloTitle("Opening")));
console.log("HUD, a second column with no word stays plain:", of(colsHtml([{ key: "round", label: "Round", lines: [] }, { key: "round", label: "", lines: [] }, { key: "feature", label: "Features", lines: [] }])));
const g = (id, name) => ({ id, name, grants: [], items: [] }), x = { s: { id: "gates", modes: [], groups: [] }, open: [g("earth", "Earth"), g("fire", "Fire"), g("north", "North")], chosen: [] };
console.log("Gates:", of(olGroupsHtml(x, { see: true, grant: () => "", item: () => "", head: (key, name, hue) => olHead({ n: name, flat: true, hue }) })));
console.log("Paths, only the ones with a rank, no School:", of(magicPaneHtml({ paths: 2, schools: 1, spells: 2, pathMax: 2, schoolMax: 1, spellMax: 2 }, { paths: { fire: 1, water: 1 }, schools: { evocation: 1 }, spells: [] }, [])));
const cw = src("module/checkwindow.mjs"), dd = src("module/dmgdlg.mjs"), rd = src("module/rolldlg.mjs"), hbs = src("templates/actor-sheet-pc.hbs");
console.log("windows and sheet:", [cw.split("rdc-head${wash(st.attrKey)}").length === 3, rd.includes("rdc-head${wash(inp.freq)}"), dd.includes('wash(x.pool === "M" ? "resolve" : "vigor")'), hbs.includes('ps2-band{{wash}}"'), hbs.includes("ps-bh wh-cond"), hbs.includes("ps-bh wh-fx")].join(" "));
// v0.0.912: a HUD bar's words change ink where the fill ends (they were light on the light theme's empty part)
const bw = b => barHtml({ cls: "v", name: "Vigor", ...b }).match(/class="hb-bw" style="--f:([^"]+)"/)?.[1];
console.log("the ink changes at:", bw({ left: 10, max: 16 }), bw({ left: 0, max: 8 }), bw({ left: -4, max: 16 }), "| both inks:", /\.hb-bw \{[^}]*--ui-btn-ink-light\) var\(--f, 0%\), var\(--ui-ink\) var\(--f, 0%\)/.test(src("styles/hud.css")));
// v0.0.913: the NPC Builder's chips set their own ground and ink (the old stylesheet's dark ground showed under the light theme's dark ink)
console.log("the Builder's chips have their own ground and ink:", /\.nbr \.nb-chip \{[^}]*background: var\(--ui-panel-2\); color: var\(--ui-ink\);/.test(src("styles/actor-sheets.css")));
