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
// with extras (v0.0.711, option A of round 2: the extras left of Damage in one group, cc-fbtns; the footer cc-xfoot, the shared bar cc-xshared)
const ex = [{ once: "fx1~b0", effect: "Dirty Fighting", label: "+ Dirty Fighting" }], ex2 = [...ex, { once: "fx9~b0", effect: "A <b>name</b>", label: "+ A <b>name</b>" }];
const one = single("Orc Warrior", { extras: ex });
console.log("one target, one extra: the extra left of Damage in the footer's group:", /<div class="cc-foot cc-xfoot">[\s\S]*?<span class="cc-ftgt">[\s\S]*?<\/span><span class="cc-fbtns"><button type="button" class="cc-btn small cc-xbtn" data-twod12="rollDamageExtra" data-once="fx1~b0">\+ Dirty Fighting<\/button><button type="button" class="cc-btn small primary" data-twod12="rollDamage">/.test(one));
console.log("  the rest of the card unchanged:", h(one.replace('<div class="cc-foot cc-xfoot">', '<div class="cc-foot">').replace(/<span class="cc-fbtns"><button[^>]*cc-xbtn[^>]*>[^<]*<\/button>([\s\S]*?)<\/span><\/div>/, "$1</div>")) === h(single("Orc Warrior")));
const m2 = many({ extras: ex2 });
console.log("several targets, two extras: in the shared bar's group:", /<div class="cc-shared cc-xshared">[\s\S]*?<span class="cc-fbtns">(<button[^>]*cc-xbtn[^>]*>[^<]*<\/button>){2}<button type="button" class="cc-btn small primary" data-twod12="rollDamage">/.test(m2), "| two buttons:", (m2.match(/rollDamageExtra/g) ?? []).length, "| the name escaped:", m2.includes("+ A &lt;b&gt;name&lt;/b&gt;"));
console.log("no Damage button (a Tier with nothing to roll): no extra:", !single("Orc Warrior", { extras: ex, hasDamage: false }).includes("rollDamageExtra"));
console.log("the player sees it too:", single("Orc Warrior", { extras: ex }, P).includes("rollDamageExtra"));
