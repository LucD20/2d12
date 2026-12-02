// Run with: node tools/tests/run.mjs (or node tools/tests/t394.mjs)
// v0.0.613 (pack 613; playtest 24, I7: "a card has either Apply Effect or the button in its text, never an extra one"): one button for one thing.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), mergeObject: (a, b) => ({ ...a, ...b }) } };
globalThis.game = { settings: { get: () => false }, user: { id: "u" }, combat: null, items: [], packs: new Map(), actors: [] };
const NR = await import(ROOTURL + "module/noroll.mjs");
const use = (t, label) => `<a class="twod12-inline" data-twod12-inline="Use" data-cfg="{&quot;target&quot;:&quot;${t}&quot;}"><i class="fa-solid fa-bolt"></i> ${label}</a>`;
const shriek = `<p>The goblin uses ${use("Jeer", "Jeer (1A)")} against the target.</p>`;
console.log("Goblin Shriek's no-roll card: the button stays in its sentence:", NR.inlineUse(shriek) === shriek);
console.log("the same Action twice in a text: once:", (NR.inlineUse(`<p>Make ${use("Jeer", "Jeer (1A)")}. Then ${use("Jeer", "Jeer (1A)")}.</p>`).match(/data-twod12-inline/g) ?? []).length,
  "| another Action kept:", (NR.inlineUse(`<p>${use("Jeer", "Jeer")} and ${use("Shiv", "Shiv")}</p>`).match(/data-twod12-inline/g) ?? []).length);
console.log("out of reach: its name off, with the reason:", NR.inlineUse(`<p>Make a ${use("Weapon Attack", "Weapon Attack (1A)")}.</p>`, { off: "Bandit Thug is 3 sq. away", name: "Weapon Attack" }));
console.log("no Granted Action row on the card:", src("module/chatcards.mjs").includes('const grant = "";'), "| the card's text keeps it:", src("module/actions.mjs").includes('effectHtml: NR.inlineUse(vHtml, { off: useOff, name: useName }), useHtml: ""'));
const AU = await import(ROOTURL + "module/automation.mjs");
console.log("--- the trigger card (Judge (0R) when its Judged creature goes Down)");
console.log("text with the Action's button:", AU.textHasButton(`<p>Judge another: ${use("Judge", "Judge (0R)")}</p>`, "Judge"), "| another Action's:", AU.textHasButton(`<p>${use("Smite", "Smite")}</p>`, "Judge"),
  "| an Apply chip:", AU.textHasButton('<p><a class="twod12-inline" data-twod12-inline="Mark" data-cfg="{}">Apply effect</a></p>', "Judge"), "| plain text (Judge's description):", AU.textHasButton("<p><b>Judged:</b> Judged is not a condition.</p>", "Judge"));
const both = AU.triggerCardHtml({ actorName: "Aveline", title: "Judge", cost: "0R", isRx: true, descHtml: `<p>${use("Judge", "Judge (0R)")}</p>`, useHtml: "", inText: true });
const foot = AU.triggerCardHtml({ actorName: "Aveline", title: "Judge", cost: "0R", isRx: true, descHtml: "<p>Judged.</p>", useHtml: use("Judge", "Judge (0R)") });
console.log("in its text: no foot button, Skip kept:", (both.match(/data-twod12-inline="Use"/g) ?? []).length === 1 && /data-trig-act="skip">Skip</.test(both), "| not in its text: one foot button:", (foot.match(/data-twod12-inline="Use"/g) ?? []).length === 1);
console.log("the card settles on its Use (the enriched chip; the old .twod12-use matched nothing):", src("module/automation.mjs").includes(`a[data-twod12-inline="Use"]').forEach(b => b.addEventListener("click"`));
