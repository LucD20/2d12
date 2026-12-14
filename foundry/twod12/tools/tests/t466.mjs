// Run with: node tools/tests/run.mjs (or node tools/tests/t466.mjs)
// v0.0.710 (Lucas, 2026-12-07: option C, "C ye"; the mockup foundry/mockups/df-button/): the attack card's once-a-round extra damage (Dirty
// Fighting) is a button on its own line under Damage (a second .cc-foot.cc-dfoot). A card with no extra is byte-identical to before (the hashes
// below were taken before the change); with extras, the line comes after the footer (one target) or the shared bar (several).
import crypto from "node:crypto";
const SYS = new URL("../../", import.meta.url).href;
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u", isGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
const CC = await import(SYS + "module/chatcards.mjs");
const V = CC.viewOf({ gm: true }), P = CC.viewOf({ gm: false, author: true });
const row = (name, tier, total) => ({ uuid: "t-" + name, name, total, dc: 13, dcLabel: "AD", d1: [5], d2: [7], boonFaces: [9], baneFaces: [], sources: [], mods: [{ v: 3, label: "Agility" }], tier, base: tier, crit: false, doubles: false });
const outcomes = { 1: { parts: [{ pool: "B", t: "1[W] + [Mod]", sub: "Pi" }], riders: [] }, 2: { parts: [{ pool: "B", t: "1[W] + [Mod]", sub: "Pi" }], riders: [] }, 3: { parts: [{ pool: "B", t: "2[W] + [Mod]", sub: "Pi" }], riders: [] } };
const base = { kind: "attack", name: "Basic Attack", freq: "none", cost: "1 AP", traitsHtml: "", hasDamage: true, outcomes };
const single = (tgt, x = {}, v = V) => CC.attackCardHtml({ ...base, ...x, tline: { targets: "One creature", dist: "Weapon", names: [tgt] }, rows: [row(tgt, 2, 17)] }, v);
const many = (x = {}, v = V) => CC.attackCardHtml({ ...base, ...x, tline: { targets: "Two creatures", dist: "Weapon", names: ["Orc Warrior", "Goblin"] }, rows: [row("Orc Warrior", 2, 17), row("Goblin", 1, 11)], shared: { d: [[5], [7], [9]], mod: 3 } }, v);
const h = s => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);
console.log("no extra, one target (GM):", h(single("Orc Warrior")));
console.log("no extra, one target (player):", h(single("Orc Warrior", {}, P)));
console.log("no extra, several targets (GM):", h(many()));
console.log("no extra, several targets (player):", h(many({}, P)));
// v0.0.764 (Lucas, 2026-12-14, the damage window): the extra buttons left the card: a model with extras draws the card it draws without them
// (the foot is the target and Damage; Damage opens the window, where the extras are ticked)
const ex = [{ once: "fx1~b0", effect: "Dirty Fighting", label: "+ Dirty Fighting" }], ex2 = [...ex, { once: "fx9~b0", effect: "Steady Draw", label: "+ Steady Draw" }];
console.log("one target, an extra: the same card:", h(single("Orc Warrior", { extras: ex })) === h(single("Orc Warrior")), "| the player's:", h(single("Orc Warrior", { extras: ex }, P)) === h(single("Orc Warrior", {}, P)));
console.log("several targets, two extras: the same card:", h(many({ extras: ex2 })) === h(many()), "| no extra button anywhere:", ![single("Orc Warrior", { extras: ex }), many({ extras: ex2 })].some(x => /rollDamageExtra|cc-xbtn|cc-fbtns/.test(x)));
