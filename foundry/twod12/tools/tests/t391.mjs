// Run with: node tools/tests/run.mjs (or node tools/tests/t391.mjs)
// v0.0.613 (pack 613, sheets/chat; playtest 24): B3 the start-of-the-encounter card; B1 the open row's AP stamp; settings-org-auto; I3 the Lingering entry.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.game = { settings: { get: () => undefined } };
const SS = await import(ROOTURL + "module/startstack.mjs");
const st = SS.newStack([{ actorUuid: "Actor.a", name: "Aveline", img: "", disp: 1, source: "Rally", action: "Rally", ap: 0, itemId: "x", text: "", desc: "<p><b>Judged:</b> text</p>" }]);
const h = SS.stackHtml(st);
console.log("--- B3: the row's text is HTML, not escaped:", h.includes("<p><b>Judged:</b> text</p>") && !h.includes("&lt;p&gt;"), "| no fade toggle of its own:", !src("module/startstack.mjs").includes('querySelectorAll("[data-ss-fade]")'));
const css = src("styles/cards-chat.css");
console.log("the row a block (text under it), the title wraps:", css.includes(".startstack .ss-it") && /\.startstack[^{]*\.ss-it[^{]*\{[^}]*display:\s*block/.test(css), "|", /\.startstack[^{]*\.cc-head[^{]*\{[^}]*flex-wrap:\s*wrap/.test(css));
console.log("--- B1: the open row's AP stamp keeps the row's ink:", /\.ar\.open > \.ps-brow \.ps-pill\.ps2-ink \{\s*--s-ink: currentColor;\s*color: inherit;\s*\}/.test(src("styles/actor-sheets.css")), "| no !important:", !src("styles/actor-sheets.css").includes("!important"));
console.log("--- B5: the trigger card has no toggle of its own:", !src("module/automation.mjs").includes("[data-trig-fade]\").forEach"));
console.log("--- settings-org-auto: rows found by their keys at any depth, also on renderApplicationV2:", src("module/settingsui.mjs").includes("export function findSettingsRows(root)"), src("module/settingsui.mjs").includes("renderApplicationV2"));
console.log("--- I3: the Lingering entry (mockup C)");
const HV = await import(ROOTURL + "module/hudview.mjs");
const li = HV.sitItemHtml({ lead: "Lingering", tag: "Condition", text: "", rows: [{ text: "[V] 1d6 Fi (Bo/In)", x: { hud: "lingend", data: { effect: "e1" }, label: "End Lingering [V] 1d6 Fi" } }, { text: "[R] 2 Ps", x: null }],
  btns: [{ label: "Shake Off", hud: "shake" }, { label: "Add", q: true, hud: "lingadd", aria: "Add another Lingering" }] });
console.log("one line a Lingering:", (li.match(/h3-lg-r/g) ?? []).length, "| a ✕ with its aria-label, no hover text:", /data-hud="lingend" data-effect="e1" aria-label="End Lingering \[V\] 1d6 Fi"/.test(li) && !/data-tooltip|title=/.test(li),
  "| a player's line has none:", (li.match(/h3-hd-x/g) ?? []).length === 1, "| Add last, labelled:", /aria-label="Add another Lingering"[^>]*>Add<\/button><\/div><\/div>$/.test(li));
