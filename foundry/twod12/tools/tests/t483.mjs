// Run with: node tools/tests/run.mjs (or node tools/tests/t483.mjs)
// v0.0.728 (Lucas on v0.0.727): a Check's chat card ends on its outcome (no "No target" foot, no empty outcome box: "too horizontal lines at the
// bottom"), for the inline chip and the sheet's Check alike (chatcards.mjs checkCardContent); a folded card line repeats its Check chips under it
// (Tumble: "doesnt have a button to roll and you need to open the description").
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.Hooks = { on() {} };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.game = { settings: { get: () => false } };
const CC = await import(ROOTURL + "module/chatcards.mjs");
const row = { name: "Orc Warrior", uuid: "", total: 17, tier: 2, dc: 15, dcLabel: "Appeal DC", rolls: [], dice: [9, 8], mod: 0, chip: "Appeal" };
const h = CC.checkCardContent({ kind: "attack", name: "Appeal roll vs Orc Warrior", freq: "", cost: "", traitsHtml: "", flavor: "", hasDamage: false, outcomes: {}, rows: [row], locked: true });
console.log("the Check card: no foot:", !/cc-foot"/.test(h), "| no empty outcome box:", !/<div class="cc-outcome">\s*<\/div>/.test(h), "| no rule at its end:", !/<hr class="cc-hr">\s*(<\/div>\s*)*$/.test(h));
const chip = k => `<a class="twod12-inline" data-twod12-inline="Check" data-cfg="{}">${k} roll</a>`;
const long = { label: "Special", html: `You can move through enemies' spaces (never ending in one). Before you move, make an ${chip("Appeal")} or ${chip("Instinct")} against the same Attribute's DC of the creatures whose spaces your path crosses (the highest).` };
const lh = CC.cardLinesHtml([long]);
console.log("a long line folds:", /cc-fade/.test(lh), "| its Check chips under it:", (lh.match(/<div class="cc-chkrow">([\s\S]*?)<\/div>/)?.[1].match(/data-twod12-inline="Check"/g) ?? []).length);
const short = CC.cardLinesHtml([{ label: "Effect", html: `Make an ${chip("Body")}.` }]);
console.log("a short line (written whole) has no extra row:", !/cc-chkrow/.test(short));
