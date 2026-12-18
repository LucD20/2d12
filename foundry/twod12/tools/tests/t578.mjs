// Run with: node tools/tests/run.mjs (or node tools/tests/t578.mjs)
// v0.0.855 (the Picks; book, Chapter 15, 2026-12-18): the Nadziak and the Mattock replace the Greatpick, group Picks; the Relocate property serves
// the Relocate Basic Action as Shove and Trip do; Unassuming is text; Hammer Then Beak's @Use keys subtype: and weapon:card (the roll window's
// subtype, a count of its own each); Raven's Beak's Requirement "The target is Prone" read from its text and asked of the target's facts.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href, src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), mergeObject: (a, b) => ({ ...a, ...b }) } };
globalThis.game = { settings: { get: () => false }, user: { id: "u", targets: new Set() }, combat: null, items: [], packs: new Map(), actors: [] };
const { TWOD12, requirementTargetCondition } = await import(ROOTURL + "module/config.mjs");
const G = await import(ROOTURL + "module/gen.mjs");
const show = t => { const w = G.parseWeaponText(t); return `${w.name}: ${[...w.traits].sort().join(",")} | ${w.subtypes.join("/")} | ${JSON.stringify(w.puncture ?? null)} | ${w.problems.length}`; };
const c = src("tools/content.mjs"), line = n => c.match(new RegExp(`"(${n}: [^"]+)"`))?.[1] ?? "";
console.log(show(line("nadziak")));
console.log(show(line("mattock")));
console.log("no Greatpick left:", !/"greatpick:/i.test(c), !/greatpick/i.test(src("module/checkrecipes.mjs")), !/weapon: "Greatpick"/.test(src("tools/party1-playtest.mjs")));
console.log("groups:", Object.values(TWOD12.weaponGroups).filter((v, i, a) => a.indexOf(v) === i).length, TWOD12.weaponGroupOf.nadziak, TWOD12.weaponGroupOf.mattock, "greatpick" in TWOD12.weaponGroupOf);
console.log("properties:", TWOD12.weaponTraits.relocate, TWOD12.weaponTraits.unassuming, !!TWOD12.traitTips?.relocate || /relocate: "You can use the Relocate/.test(src("module/config.mjs")));
const H = await import(ROOTURL + "module/hands.mjs");
const actor = traits => ({ itemTypes: { weapon: [{ system: { wielded: true, traits } }] } }), basic = k => ({ getFlag: () => k });
console.log("Relocate property:", H.hasWeaponManeuverProp(actor(["relocate"]), basic("relocate")), H.hasWeaponManeuverProp(actor(["relocate"]), basic("shove")), H.hasWeaponManeuverProp(actor(["trip"]), basic("trip")), H.hasWeaponManeuverProp(actor([]), basic("relocate")));
const IN = await import(ROOTURL + "module/inline.mjs"), FU = await import(ROOTURL + "module/freeuse.mjs");
const u1 = IN.parseInline("Use", "Basic Attack|subtype:blunt|weapon:card|label:Basic Attack (Blunt)"), u2 = IN.parseInline("Use", "Basic Attack|subtype:Pi|weapon:card"), u0 = IN.parseInline("Use", "Basic Attack|subtype:nonsense");
console.log("@Use keys:", u1.weaponSub, u1.weaponFrom, u2.weaponSub, u0.weaponSub ?? "(none)", "| counts:", JSON.stringify([FU.subKey(u1), FU.subKey(u2), FU.subKey(u0)]));
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const inp = { weaponSubs: [{ key: "Pi" }, { key: "Bl" }] };
console.log("roll window subtype:", RD.newState({}, { weaponSub: "Bl" }).weaponSub, RD.subChosen(inp, { weaponSub: "Bl" }), RD.subChosen(inp, { weaponSub: "Sl" }), RD.subChosen(inp, {}), JSON.stringify(RD.subChosen({ weaponSubs: [] }, { weaponSub: "Bl" })));
console.log("Requirement:", JSON.stringify([requirementTargetCondition({ requirements: "The target is Prone." }), requirementTargetCondition({ requirements: "The target is adjacent to you." }), requirementTargetCondition({ requirements: "You have at least one hand free." })]));
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const mk = st => ({ name: "Orc", statuses: new Set(st), effects: [], items: [], itemTypes: {}, system: {} });
const me = { name: "Thaugrim", statuses: new Set(), effects: [], items: [], itemTypes: {}, system: {} };
console.log("target Prone:", RQ.targetMeets(me, mk(["prone"]), ["strike", "weapon"], ["target:condition:prone"]), RQ.targetMeets(me, mk([]), ["strike", "weapon"], ["target:condition:prone"]));
const g = JSON.parse(src("../../book/cards/stage0/gear.json")), cards = Array.isArray(g) ? g : g.cards, card = n => cards.find(x => x.name === n);
console.log("cards:", card("Hammer Then Beak").weapon, card("Hammer Then Beak").foundry.automation, (JSON.stringify(card("Hammer Then Beak").foundry).match(/weapon:card/g) ?? []).length, card("Raven's Beak").weapon, card("Raven's Beak").foundry.automation);
