// Run with: node tools/tests/run.mjs (or node tools/tests/t84.mjs)
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
// Linked conditions: Prone brings Hindered, and Hindered goes when Prone goes (but never one that came from somewhere else).
const hooks = {};
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, statusEffects: [{ id: "prone" }, { id: "hindered" }, { id: "immobilized" }, { id: "empowered" }, { id: "enfeebled" }] };
globalThis.Hooks = { on: (h, f) => (hooks[h] ??= []).push(f), once() {} };
const fire = (h, ...args) => (hooks[h] ?? []).forEach(f => f(...args));
globalThis.ChatMessage = { create: async () => {}, getSpeaker: () => ({}) };
globalThis.ui = { notifications: { info() {}, error() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async h => h } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const mkItem = (name, system = {}) => { const it = { uuid: `Item.${name}`, name, type: "effect", img: "i", system: { description: "", appliedToUser: false, rules: [], ends: {}, ...system }, toObject() { return { system: { name } }; } }; return it; };
const prone = mkItem("Prone", { rules: [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 } }, { ruleType: "grants", effect: { name: "Hindered" } }] });
const hindered = mkItem("Hindered", { rules: [{ ruleType: "stats", stat: "speed", amount: 0, countsAs: "increase" }] });
const stand = mkItem("Stand Up", { rules: [{ ruleType: "grants", effect: { name: "Prone" } }, { ruleType: "grants", effect: { name: "Nothing" } }, { ruleType: "grants", effect: { name: "Stand Up" } }] });   // a loop and a name that doesn't exist
const items = [prone, hindered, stand];
globalThis.game = { settings: { get: () => true, register() {} }, time: { worldTime: 0 }, user: { isActiveGM: true, isGM: true, id: "u1" }, items, packs: new Map(), combat: null, socket: { emit() {}, on() {} }, actors: [] };
globalThis.fromUuid = async u => items.find(i => i.uuid === u) ?? (u === "Actor.kai" ? kai : null);
let nextId = 1;
const mkActor = () => { const a = { uuid: "Actor.kai", documentName: "Actor", type: "character", isOwner: true, system: {}, effects: [], getFlag() {}, getActiveTokens: () => [],
  async createEmbeddedDocuments(t, docs) { const out = []; for (const d of docs) { const e = { ...d, id: "fx" + nextId++, parent: a, statuses: new Set(d.statuses), getFlag: (s, k) => d.flags?.[s]?.[k], setFlag: async (s, k, v) => { (d.flags[s] ??= {})[k] = v; }, update: async u => { for (const [k, v] of Object.entries(u)) { if (k === "name") e.name = v; else if (k.startsWith("flags.twod12.")) (d.flags.twod12 ??= {})[k.slice(13)] = v; } } }; a.effects.push(e); out.push(e); } return out; },
  async deleteEmbeddedDocuments(t, ids) { for (const id of ids) { const e = a.effects.find(x => x.id === id); if (!e) continue; a.effects = a.effects.filter(x => x !== e); fire("deleteActiveEffect", e, {}, "u1"); } } }; return a; };
let kai = mkActor();
const E = await import(ROOTURL + "module/effects.mjs");
E.registerEffectHooks();
const origin = { actorUuid: "Actor.kai" };
const list = () => kai.effects.map(e => e.name + (e.getFlag("twod12", "linkedTo") ? ` (linked to ${kai.effects.find(x => x.id === e.getFlag("twod12", "linkedTo"))?.name})` : "")).join(", ") || "none";
await E.applyEffects(["Item.Prone"], ["Actor.kai"], origin); console.log("apply Prone:", list(), "| statuses:", kai.effects.flatMap(e => [...e.statuses]).join(", "));
const p = kai.effects.find(e => e.name === "Prone");
await kai.deleteEmbeddedDocuments("ActiveEffect", [p.id]); console.log("Prone removed:", list());
await E.applyEffects(["Item.Prone"], ["Actor.kai"], origin); await E.applyEffects(["Item.Prone"], ["Actor.kai"], origin); console.log("Prone applied twice:", list());
await kai.deleteEmbeddedDocuments("ActiveEffect", [kai.effects.find(e => e.name === "Hindered").id]); console.log("only the linked Hindered removed by hand: Prone stays:", list());
kai = mkActor(); await E.applyEffects(["Item.Hindered"], ["Actor.kai"], origin); await E.applyEffects(["Item.Prone"], ["Actor.kai"], origin);
console.log("Hindered already there, then Prone:", list());
await kai.deleteEmbeddedDocuments("ActiveEffect", [kai.effects.find(e => e.name === "Prone").id]); console.log("Prone removed: their own Hindered stays:", list());
kai = mkActor(); await E.applyEffects(["Item.Stand Up"], ["Actor.kai"], origin); console.log("a loop and an unknown name are harmless:", list());
// the condition's own duration is shared by its linked ones
kai = mkActor(); await E.applyEffects(["Item.Prone"], ["Actor.kai"], origin, { duration: { until: "rounds", rounds: 3 } });
console.log("a 3-round Prone: the linked Hindered lasts the same:", kai.effects.map(e => `${e.name} ${e.flags.twod12.duration.until} ${e.flags.twod12.duration.rounds}`).join(" | "));
// ---------------------------------------------------------------- the same effect again keeps the longer duration (it doesn't stack)
console.log("\n--- the same effect applied again");
const rage = mkItem("Rage", { rules: [{ ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 2 } }] });
items.push(rage);
const remainingOf = () => kai.effects.filter(e => e.name === "Rage").map(e => `${e.flags.twod12.duration.until} ${e.flags.twod12.remaining}`).join(" | ") || "none";
kai = mkActor(); await E.applyEffects(["Item.Rage"], ["Actor.kai"], origin, { duration: { until: "rounds", rounds: 3 } });
console.log("a 3-round Rage:", remainingOf());
kai.effects[0].flags.twod12.remaining = 1; console.log("two rounds pass:", remainingOf());
await E.applyEffects(["Item.Rage"], ["Actor.kai"], origin, { duration: { until: "rounds", rounds: 2 } }); console.log("applied again for 2 rounds (longer than the 1 left):", remainingOf(), "| effects:", kai.effects.length);
await E.applyEffects(["Item.Rage"], ["Actor.kai"], origin, { duration: { until: "rounds", rounds: 1 } }); console.log("applied again for 1 round (shorter than the 2 left):", remainingOf(), "| effects:", kai.effects.length);
await E.applyEffects(["Item.Rage"], ["Actor.kai"], origin, { duration: { until: "rounds", rounds: 5 } }); console.log("applied again for 5 rounds:", remainingOf(), "| effects:", kai.effects.length);
await E.applyEffects(["Item.Rage"], ["Actor.kai"], origin, { duration: { until: "endOfTurn", rounds: 1 } }); console.log("applied again until the end of the turn (v0.0.779: its 5 rounds cover it, nothing is made):", remainingOf());
console.log("--- Empowered and Enfeebled values on an effect");
const mod = e => { const r = e.flags.twod12.rules[0]; return `empowered ${JSON.stringify(r?.empowered?.amount ?? 0)}`; };   // v0.0.750: Enfeebled is gone (v0.0.407), and so is a rule's emp.enf
kai = mkActor(); await E.applyEffects(["Item.Rage"], ["Actor.kai"], origin); console.log("Rage (written 2; v0.1.FX: Empowered is a switch):", mod(kai.effects[0]));
const dread = mkItem("Dread", { rules: [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 } }] }); items.push(dread);
kai = mkActor(); await E.applyEffects(["Item.Dread"], ["Actor.kai"], origin); console.log("Dread (no Empowered):", mod(kai.effects[0]));
const oldFx = mkItem("Old Bloodlust", { rules: [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, empowered: { amount: 1 }, when: ["action:trait:melee", "action:trait:weapon"] }] }); items.push(oldFx);
kai = mkActor(); await E.applyEffects(["Item.Old Bloodlust"], ["Actor.kai"], origin); console.log("an older effect that stored true:", mod(kai.effects[0]));
const junk = mkItem("Junk", { rules: [{ ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 1 } }] }); items.push(junk);
kai = mkActor(); await E.applyEffects(["Item.Junk"], ["Actor.kai"], origin); console.log("negative and garbage values are cleaned:", mod(kai.effects[0]));
const dsteps = E.damageSteps({ effects: [{ name: "Rage (4 rounds)", getFlag: (s, k) => (k === "rules" ? [{ ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 2 }, when: ["action:trait:melee"] }, { ruleType: "rolls", whoseRolls: "againstThem", empowered: { amount: 5 } }] : undefined) }, { name: "Dread", getFlag: (s, k) => (k === "rules" ? [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 } }] : undefined) }] }, new Set(["melee", "weapon"]));
console.log("damageSteps for a [Melee] Action:", JSON.stringify(dsteps), "| for a [Ranged] one:", JSON.stringify(E.damageSteps({ effects: [{ name: "Rage", getFlag: (s, k) => (k === "rules" ? [{ ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 2 }, when: ["action:trait:melee"] }] : undefined) }] }, new Set(["ranged"]))), "| nobody:", JSON.stringify(E.damageSteps(null, new Set())));
// ---------------------------------------------------------------- conditions with a value, and the conditions an effect applies (riders)
console.log("\n--- conditions with a value, and an effect that applies conditions");
const empowered = mkItem("Empowered", { isCondition: true, hasValue: true }), enfeebled = mkItem("Enfeebled", { isCondition: true, hasValue: true });
items.push(empowered, enfeebled);
const valuesOf = () => kai.effects.map(e => `${e.name}${e.flags.twod12.value != null ? " " + e.flags.twod12.value : ""}${e.getFlag("twod12", "linkedTo") ? " (rider)" : ""}${e.statuses.size ? " [" + [...e.statuses].join(",") + "]" : ""}`).join(", ") || "none";
kai = mkActor(); await E.applyEffects(["Item.Empowered"], ["Actor.kai"], origin); console.log("Empowered applied without a value:", valuesOf());
await E.applyEffects(["Item.Empowered"], ["Actor.kai"], origin, { value: 3 }); console.log("applied again with 3 (higher):", valuesOf(), "| effects:", kai.effects.length);
await E.applyEffects(["Item.Empowered"], ["Actor.kai"], origin, { value: 2 }); console.log("applied again with 2 (lower, no stacking):", valuesOf(), "| effects:", kai.effects.length);
kai = mkActor(); await E.applyEffects(["Item.Enfeebled"], ["Actor.kai"], origin, { value: 0 }); console.log("a value of 0 counts as 1:", valuesOf());
kai = mkActor(); await E.applyEffects(["Item.Enfeebled"], ["Actor.kai"], origin, { value: -4 }); console.log("a negative value counts as 1:", valuesOf());
kai = mkActor(); await E.applyEffects(["Item.Prone"], ["Actor.kai"], origin, { value: 5 }); console.log("a condition without a value ignores it:", kai.effects.map(e => e.name + (e.flags.twod12.value != null ? " " + e.flags.twod12.value : "")).join(", "));
const rider = (name, conditions, extra = {}) => { const it = mkItem(name, { rules: conditions.map(c => ({ ruleType: "grants", effect: { uuid: c.uuid, name: c.name }, ...(c.valued ? { effectValue: { how: c.mode === "increase" ? "raiseBy" : "raiseTo", amount: c.value } } : {}) })), ...extra }); items.push(it); return it; };
rider("Dreadful Presence", [{ uuid: "Item.Enfeebled", name: "Enfeebled", value: 2, valued: true }]);
rider("Battle Fervor", [{ uuid: "Item.Empowered", name: "Empowered", value: 1, valued: true }, { uuid: "Item.Prone", name: "Prone", value: 1, valued: false }]);
rider("Broken Link", [{ uuid: "Item.Nothing", name: "Nothing", value: 1, valued: true }, { uuid: "Item.Broken Link", name: "itself", value: 1, valued: false }, { uuid: "", name: "", value: 1, valued: false }]);
kai = mkActor(); await E.applyEffects(["Item.Dreadful Presence"], ["Actor.kai"], origin, { duration: { until: "rounds", rounds: 3 } }); console.log("an effect that applies Enfeebled 2:", valuesOf());
console.log("the rider has the effect's duration:", kai.effects.map(e => `${e.name} ${e.flags.twod12.duration.until} ${e.flags.twod12.duration.rounds}`).join(" | "));
await kai.deleteEmbeddedDocuments("ActiveEffect", [kai.effects.find(e => e.name === "Dreadful Presence").id]); console.log("the effect ends, the rider goes with it:", valuesOf());
kai = mkActor(); await E.applyEffects(["Item.Battle Fervor"], ["Actor.kai"], origin); console.log("an effect with two riders (one valued, one not):", valuesOf());
kai = mkActor(); await E.applyEffects(["Item.Empowered"], ["Actor.kai"], origin, { value: 3 }); await E.applyEffects(["Item.Battle Fervor"], ["Actor.kai"], origin); console.log("Empowered 3 is already there: the rider (1) adds no copy:", valuesOf());
kai = mkActor(); await E.applyEffects(["Item.Empowered"], ["Actor.kai"], origin, { value: 1 }); await E.applyEffects(["Item.Dreadful Presence", "Item.Battle Fervor"], ["Actor.kai"], origin); console.log("Empowered 1 is there, a rider of 1: stays 1:", valuesOf());
const rider3 = rider("Great Fervor", [{ uuid: "Item.Empowered", name: "Empowered", value: 3, valued: true }]);
kai = mkActor(); await E.applyEffects(["Item.Empowered"], ["Actor.kai"], origin, { value: 1 }); await E.applyEffects(["Item.Great Fervor"], ["Actor.kai"], origin); console.log("Empowered 1 is there, a rider of 3 (v0.0.779: the rider's 3 covers it, the 1 goes):", valuesOf());
kai = mkActor(); await E.applyEffects(["Item.Broken Link"], ["Actor.kai"], origin); console.log("a rider that doesn't exist, itself, or empty is harmless:", valuesOf());
console.log("--- the Token HUD");
const protoCalls = []; const proto = { statuses: new Set(), effects: [], uuid: "Actor.kai", async toggleStatusEffect(id, o) { protoCalls.push(`own ${id}`); return null; } };
E.wrapConditions(proto, { find: async id => ({ empowered, enfeebled }[id] ?? null), apply: async (uu, ta, org, over) => { protoCalls.push(`apply ${uu[0]} with ${JSON.stringify(over)}`); } });
await proto.toggleStatusEffect("empowered", { active: true }); await proto.toggleStatusEffect("enfeebled", { active: true }); await proto.toggleStatusEffect("prone", { active: true });
console.log("the HUD applies a valued condition at 1:", protoCalls.join(" | "));
console.log("valued helpers:", E.isValued({ getFlag: () => 2 }), E.isValued({ getFlag: () => null }), E.isValued(null));
let valueNow = 2; const fx = { name: "Empowered 2", getFlag: (s, k) => (k === "value" ? valueNow : k === "baseName" ? "Empowered" : undefined), update: async u => { valueNow = u["flags.twod12.value"]; fx.name = u.name; }, delete: async () => { valueNow = "deleted"; } };
await E.bumpValued(fx, 1); const up = valueNow; await E.bumpValued(fx, -1); await E.bumpValued(fx, -1); const down = valueNow; await E.bumpValued(fx, -1);
console.log("click +1:", up, "| right-click twice:", down, "| at 1, right-click:", valueNow);
// ---------------------------------------------------------------- the Token HUD clicks on a condition with a value (like Exhausted)
console.log("\n--- the Token HUD: clicking a condition that is already on");
const mkValued = (id, v) => { const d = { value: v, gone: false }, base = id[0].toUpperCase() + id.slice(1); const fx = { name: `${base} ${v}`, statuses: new Set([id]), getFlag: (s, k) => (k === "value" ? d.value : k === "baseName" ? base : undefined), setFlag: async (s, k, val) => { d.value = val; }, update: async u => { if (u.name) fx.name = u.name; if ("flags.twod12.value" in u) d.value = u["flags.twod12.value"]; }, delete: async () => { d.gone = true; }, d, sheet: { render: () => { d.sheet = true; } } }; return fx; };
const hudActor = (fx, owner = true) => { const a = { isOwner: owner, uuid: "Actor.kai", statuses: new Set(), effects: [], async toggleStatusEffect(id, o) { hudCalls.push(`own ${id}`); return null; } }; a.effects.push(...fx); const find = a.effects.find.bind(a.effects); a.effects = Object.assign(a.effects, { find }); return a; };
const hudCalls = [];
const applied = []; const protoH = { effects: [], isOwner: true, uuid: "Actor.kai", async toggleStatusEffect(id, o) { hudCalls.push(`own ${id}`); return null; } };
E.wrapConditions(protoH, { find: async id => ({ empowered, enfeebled }[id] ?? null), apply: async (uu, ta, org, over) => { applied.push(`${uu[0]} ${JSON.stringify(over)}`); } });
const act2 = (fx, owner = true) => { const o = Object.create(protoH); o.effects = [...fx]; o.isOwner = owner; o.uuid = "Actor.kai"; return o; };
const state = fx => fx.d.gone ? "removed" : `${fx.d.value} (the effect is named "${fx.name}")`;
let fxA = mkValued("empowered", 1), a1 = act2([fxA]);
await a1.toggleStatusEffect("empowered", { active: false }); console.log("a click on Empowered 1 (the HUD says active: false):", state(fxA));
await a1.toggleStatusEffect("empowered", { active: true }); console.log("another click:", state(fxA));
await a1.toggleStatusEffect("empowered", { active: false, overlay: true }); console.log("a right-click:", state(fxA));
await a1.toggleStatusEffect("empowered", { overlay: true }); await a1.toggleStatusEffect("empowered", { overlay: true }); console.log("two more right-clicks (at 1 it goes):", state(fxA));
fxA = mkValued("enfeebled", 3); a1 = act2([fxA]); globalThis.game = { ...globalThis.game, keyboard: { downKeys: new Set(["ControlLeft"]) } };
await a1.toggleStatusEffect("enfeebled", { active: false }); console.log("Ctrl+click on Enfeebled 3:", state(fxA));
fxA = mkValued("enfeebled", 3); a1 = act2([fxA]); globalThis.game.keyboard.downKeys = new Set(["ShiftLeft"]);
await a1.toggleStatusEffect("enfeebled", { active: false }); console.log("Shift+click opens the settings, the value stays:", state(fxA), "| sheet opened:", !!fxA.d.sheet);
globalThis.game.keyboard.downKeys = new Set();
fxA = mkValued("empowered", 2); a1 = act2([fxA], false); await a1.toggleStatusEffect("empowered", { active: false }); console.log("someone who doesn't own the creature can't change it:", state(fxA));
hudCalls.length = 0; applied.length = 0;
const a2 = act2([]); await a2.toggleStatusEffect("empowered", { active: true }); console.log("not on: a click applies it at 1:", applied.join(" | "), "| Foundry's own toggle:", hudCalls.length);
applied.length = 0; await a2.toggleStatusEffect("empowered", { overlay: true, active: true }); console.log("not on: a right-click does nothing:", applied.length, "applied,", hudCalls.length, "own toggles");
const plain = { name: "Prone", statuses: new Set(["prone"]), getFlag: () => undefined }; const a3 = act2([plain]); hudCalls.length = 0;
await a3.toggleStatusEffect("prone", { active: false }); console.log("a condition without a value: Foundry's own toggle:", hudCalls.join(", "));

// ---------------------------------------------------------------- "increase your value by N": a rider can stack
console.log("\n--- a rider that increases the value");
const ridersInc = [rider("Stoke", [{ uuid: "Item.Empowered", name: "Empowered", value: 2, valued: true, mode: "increase" }]), rider("Fan the Flames", [{ uuid: "Item.Empowered", name: "Empowered", value: 1, valued: true, mode: "increase" }]), rider("Steady", [{ uuid: "Item.Empowered", name: "Empowered", value: 2, valued: true, mode: "set" }]), rider("Stoke Prone", [{ uuid: "Item.Prone", name: "Prone", value: 3, valued: false, mode: "increase" }])];
const empOf = () => kai.effects.filter(e => e.name.startsWith("Empowered")).map(e => e.name).join(", ") || "none";
kai = mkActor(); await E.applyEffects(["Item.Stoke"], ["Actor.kai"], origin); console.log("increase by 2, the creature has none:", empOf());
kai = mkActor(); await E.applyEffects(["Item.Empowered"], ["Actor.kai"], origin, { value: 1 }); await E.applyEffects(["Item.Stoke"], ["Actor.kai"], origin); console.log("Empowered 1 and an increase of 2:", empOf());
await E.applyEffects(["Item.Fan the Flames"], ["Actor.kai"], origin); console.log("then another effect that increases by 1:", empOf(), "| effects:", kai.effects.length);
await E.applyEffects(["Item.Steady"], ["Actor.kai"], origin); console.log("then 'the highest counts' with 2 (lower): stays", empOf());
kai = mkActor(); await E.applyEffects(["Item.Stoke"], ["Actor.kai"], origin); await E.applyEffects(["Item.Stoke"], ["Actor.kai"], origin); console.log("the same effect applied twice doesn't stack (it is replaced):", empOf());
kai = mkActor(); await E.applyEffects(["Item.Stoke Prone"], ["Actor.kai"], origin); console.log("increase on a condition without a value is ignored:", kai.effects.map(e => e.name).join(", "));
kai = mkActor(); await E.applyEffects(["Item.Empowered"], ["Actor.kai"], origin, { value: 5 }); await E.applyEffects(["Item.Stoke"], ["Actor.kai"], origin); const eff = kai.effects.find(e => e.name.startsWith("Stoke")); await kai.deleteEmbeddedDocuments("ActiveEffect", [eff.id]); console.log("the effect ends: a condition that was already there stays:", empOf());
// ---------------------------------------------------------------- shadowedEffects over both compendiums
console.log("\n--- world copies that shadow the compendium (Conditions and Effects)");
const mkDoc = (name, system) => ({ name, _id: name.replace(/\W/g, ""), system });
const mkPack = docs => ({ getIndex: async () => docs.map(d => ({ name: d.name, _id: d._id })), getDocument: async id => docs.find(d => d._id === id) });
const base = { description: "<p>a</p>", rules: [], ends: {}, appliedToUser: false, hasValue: false, isCondition: true };
const condPack = mkPack([mkDoc("Prone", base), mkDoc("Empowered", { ...base, hasValue: true }), mkDoc("Vulnerable", { ...base, hasValue: true })]);
const effPack = mkPack([mkDoc("Rage", { ...base, isCondition: false })]);
const wItem = (name, system) => ({ name, uuid: "Item." + name, type: "effect", system });
const keepItems = game.items; globalThis.game.items = [wItem("Prone", base), wItem("Empowered", { ...base, hasValue: false }), wItem("Rage", { ...base, isCondition: false, description: "<p>changed</p>" }), wItem("Own Effect", base), { name: "Sword", type: "weapon", system: {} }];
globalThis.game.packs = new Map([["twod12.conditions", condPack], ["twod12.effects", effPack]]);
const tableKeep = console.table; console.table = () => {}; const sh = await E.shadowedEffects(); console.table = tableKeep;
console.log(sh.map(o => `${o.name}: ${o.differs.join(", ") || "(same)"}`).join(" | "));
globalThis.game.packs = new Map([["twod12.effects", effPack]]); console.table = () => {}; const sh2 = await E.shadowedEffects(); console.table = tableKeep; console.log("only the Effects compendium there:", sh2.map(o => o.name).join(", "));
globalThis.game.packs = new Map(); console.log("no compendiums:", JSON.stringify(await E.shadowedEffects())); globalThis.game.items = keepItems;
// ---------------------------------------------------------------- the effect editor window: the value
console.log("\n--- the effect editor window");
const X = await import(ROOTURL + "module/fxeditor.mjs");
const mkFx = (name, flags) => { const f = { name, flags: { twod12: { ...flags } }, parent: { type: "character", system: { exhausted: 0 } }, getFlag: (s, k) => f.flags.twod12[k], async update(u) { for (const [k, v] of Object.entries(u)) { if (k === "name") f.name = v; else if (k.startsWith("flags.twod12.-=")) delete f.flags.twod12[k.slice(15)]; else if (k.startsWith("flags.twod12.")) f.flags.twod12[k.slice(13)] = v; } } }; return f; };
const valuedFx = mkFx("Empowered 2", { value: 2, baseName: "Empowered", duration: { rounds: 1 } }), plainFx = mkFx("Prone", { duration: { rounds: 1 } });
const html = fx => X.fxTabHtml(fx); const field = fx => /name="twod12Value"[^>]*value="(\d+)"/.exec(html(fx))?.[1] ?? "(no field)";
console.log("a condition with a value shows a field:", field(valuedFx), "| label:", /<label>([^<]*value)<\/label>/.exec(html(valuedFx))?.[1], "| one without:", field(plainFx));
const json = fx => JSON.stringify(fx.flags.twod12);
await X.saveFx(valuedFx, json(valuedFx), "5"); console.log("save 5:", valuedFx.name, "| flag:", valuedFx.flags.twod12.value);
await X.saveFx(valuedFx, json(valuedFx), "5"); console.log("save 5 again (no change):", valuedFx.name);
for (const v of ["0", "-3", "x", "", null]) { const before = valuedFx.name; await X.saveFx(valuedFx, json(valuedFx), v); console.log(`save ${JSON.stringify(v)}:`.padEnd(14), valuedFx.name === before ? "unchanged" : "CHANGED to " + valuedFx.name); }
await X.saveFx(valuedFx, json(valuedFx), "2.9"); console.log("save 2.9:", valuedFx.name);
await X.saveFx(plainFx, json(plainFx), "7"); console.log("a plain effect ignores a value:", plainFx.name, "| flags:", Object.keys(plainFx.flags.twod12).join(", "));
