// Run with: node tools/tests/run.mjs (or node tools/tests/t442.mjs)
// The Scoundrel's Foundry pass, version 1 (foundry/scoundrel-foundry-plan.md; book, Chapter 8, Staggered (X), Riled, Winded; Chapter 2, Effect Timing):
// E1, a `limit` rule that blocks a Frequency (a Round Reaction too); E2, a `value` rule that changes Attributes (read where they are worked out);
// a card's Effect after the roll runs on every landed Tier (the old Tier 2+ gate gone; a chip names its Tiers with tier:N).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), mergeObject: (a, b) => ({ ...a, ...b }) } };
globalThis.game = { settings: { get: () => false }, user: { id: "u" }, combat: null, items: [], packs: new Map(), actors: [] };
const FX = await import(ROOTURL + "module/fxrules.mjs"), CR = await import(ROOTURL + "module/condrules.mjs"), AM = await import(ROOTURL + "module/attrmods.mjs");
const Q = await import(ROOTURL + "module/rulequery.mjs");
const has = (text, ...bits) => { let i = 0; for (const b of bits) { i = text.indexOf(b, i); if (i < 0) return false; i += b.length; } return true; };   // v0.0.686 (the audit, E1): key names in order, not exact lines
const plain = s => String(s).replace(/⟦\w:([^⟧]*)⟧/g, "$1");

console.log("--- E1: a limit rule blocks a Frequency");
const st = FX.normRule({ ruleType: "limits", blocksActions: true, when: ["action:frequency:round"] });
console.log("stored: the Frequency is a term of its when:", JSON.stringify(FX.sparseRule({ ...st, id: "x" })));
console.log("sentence:", plain(FX.sentence(st, {})));
const fx = (name, rules, value = 1) => ({ name, flags: { twod12: { rules: rules.map(FX.normRule), value } }, statuses: new Set() });
const actor = effects => ({ name: "Brakka", effects, items: [], statuses: new Set(), system: {}, itemTypes: {} });
const a1 = actor([fx("Staggered (Round)", [{ ruleType: "limits", blocksActions: true, when: ["action:frequency:round"] }])]);
const use = (freq, traits = []) => CR.blockingEffect(a1, { traits: new Set(traits), freq })?.name ?? "free";
console.log("a Round Action:", use("round"), "| a Round Reaction (Take the Opening):", use("round", ["weapon"]), "| an At-will Action:", use("atwill"), "| an Encounter Action:", use("encounter"));
const a2 = actor([fx("Staggered ([Spell])", [{ ruleType: "limits", blocksActions: true, when: ["action:trait:spell"] }])]);
console.log("Staggered ([Spell]): a [Spell] Action:", CR.blockingEffect(a2, { traits: new Set(["spell"]) })?.name ?? "free", "| a [Weapon] Action:", CR.blockingEffect(a2, { traits: new Set(["weapon"]) })?.name ?? "free");
console.log("its polarity:", Q.effectPolarity?.({ rules: [st] }) ?? "(n/a)");
console.log("the readers: on use", has(src("module/actions.mjs"), "useBlockedWhy(actor,", "freq: it.frequency"), "| the Reactions prompt", src("module/moment.mjs").includes("useBlockedWhy(actor,"));
console.log("the editor says its When (v0.0.753: as lines, editable):", src("module/fxlines.mjs").includes("export function endsLines(") && src("module/fxsheet.mjs").includes('data-ws="ends.theyUseAction"'));

console.log("--- E2: a value rule changes Attributes");
const riled = FX.normRule({ ruleType: "stats", stat: "attributes", attributes: ["mind", "appeal"], amount: -1, timesValue: true });
console.log("normalized:", riled.stat, JSON.stringify(riled.attributes), riled.amount, riled.timesValue, "| another stat keeps no attributes:", "attributes" in FX.normRule({ ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus" }));
console.log("sentence:", plain(FX.sentence(riled, {})));
console.log("Winded's:", plain(FX.sentence(FX.normRule({ ruleType: "stats", stat: "attributes", attributes: ["body", "instinct"], amount: -1, timesValue: true }), {})));
const a3 = actor([fx("Riled 2", [riled], 2), fx("Winded 1", [{ ruleType: "stats", stat: "attributes", attributes: ["body", "instinct"], amount: -1, timesValue: true }], 1)]);
const mods = AM.attrMods(a3);
console.log("its changes:", JSON.stringify(mods.map(m => [m.name, m.attrs, m.delta])));
console.log("Attributes +1/+2/0/+1 become:", JSON.stringify(AM.applyAttrDeltas({ body: 1, mind: 2, appeal: 0, instinct: 1 }, mods)));
console.log("polarity: Riled harmful", Q.effectPolarity?.({ rules: [riled] }) ?? "(n/a)");
const dm = src("module/data.mjs");
console.log("read where the Attributes are worked out: PC", has(dm, "this.attributesBase = a", "applyAttrDeltas(a, attrMods(this.parent))"), "| NPC", dm.includes("applyAttrDeltas(this.attributesBase, attrMods(this.parent))"), "| the Builder shows the typed ones", src("module/npcbuildertab.mjs").includes("s.attributesBase ?? s.attributes"));
console.log("the editor offers Attributes:", src("module/fxsheet.mjs").includes('["attributes", "Attributes"]'));

console.log("--- a card's Effect after the roll: every landed Tier");
console.log("ccdamage:", src("module/ccdamage.mjs").includes("const afterList = landed;"), "| damage.mjs (the several-creature card):", src("module/damage.mjs").includes("// every landed Tier"));
const tp = src("../../book/cards/stage0/talents-pt.json");
console.log("the cards that name Tier 2 or 3 say so: Rime Strike", (tp.match(/defense:action\|tier:2\]\{Ice Pillar\}/g) ?? []).length, "| Ricochet", tp.includes("@Bounce[2|half|tier:2]{Ricochet}"));
