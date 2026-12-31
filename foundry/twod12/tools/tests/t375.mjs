// Run with: node tools/tests/run.mjs (or node tools/tests/t375.mjs)
// v0.0.612 (the merge of the Effects line into the Sorcerer line; Sorcerer S31, Lucas: "A for both"; docs/EFFECTS-PROTOCOL.md step 3): the two
// extensions of the canonical model the Sorcerer's port needed, each through every layer:
//   1. a `moment` rule's trigger "actionUse" (the Action's filter, its least AP, once a turn; "Grant Effect" with a value set or raised, a cap,
//      "not when a release went into it"): fxrules.mjs, automation.mjs afterUseRules and applyAfterActionMoments, fxsheet.mjs;
//   2. a `value` -> `resist` rule's `own` (only the damage of the bearer's own Actions with these traits): fxrules.mjs resistApplies,
//      rulequery.mjs resistRulesFor, ccdamage.mjs dmgModsOf / creatureDamageLines / rowPreview, the Lingering an Action gives, fxsheet.mjs;
//   3. the Zone Ends "recast" has its row in the editor; 4. the retired pieces stay retired (no activeHooks, no Feature.hooks, no card name).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) }, applications: { api: { ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [] }; globalThis.Hooks = { on() {}, once() {}, callAll() {} };
globalThis.game = { combat: null, user: { id: "u", isGM: true, isActiveGM: true }, users: [], items: [], packs: new Map(), actors: [], settings: { get: () => false }, socket: { emit() {} } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const chat = [];
globalThis.ChatMessage = { create: async d => { chat.push(String(d.content ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()); return {}; }, getSpeaker: () => ({}) };
globalThis.fromUuidSync = () => null;
const R = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const FS = await import(ROOTURL + "module/fxsheet.mjs");
const CCD = await import(ROOTURL + "module/ccdamage.mjs");
const facts = (traits, ap, released = false, ranks = "") => RQ.useFacts({ uuid: "Actor.me", name: "Me", system: {}, statuses: new Set(), items: [], itemTypes: {} }, traits, { paid: ap, released, ranks, point: "U2" });
const holds = (r, traits, ap, released, ranks = "") => RQ.ruleHolds(r, facts(traits, ap, released, ranks), null, ["roll", "target"]);

console.log("--- 1. the model: an atMoment rule's moment \"afterAction\" (v0.0.750: the filter, the least AP and the release are terms of its `when`)");
const after = R.normRule({ id: "a1", ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Item.heat", name: "Heat" }, effectValue: { how: "raiseBy", amount: 1, max: 20 }, oncePer: "turn", when: ["user:is:self", "action:path:fire", "action:trait:spell", { atLeast: ["action:paid", 4] }, { not: "action:with-release" }] });
console.log("stored:", JSON.stringify(R.sparseRule(after)));
console.log("another moment keeps none of its fields:", JSON.stringify(R.sparseRule(R.normRule({ id: "t0", ruleType: "atMoment", moment: "turnEnd", does: "damage", dice: "1d6", pool: "B" }))));
const gain = R.normRule({ id: "a2", ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Item.heat", name: "Heat" }, effectValue: { how: "raiseBy", amount: 1, max: 3 }, oncePer: "turn", when: ["user:is:self", "action:path:fire", "action:trait:spell", { atLeast: ["action:paid", 2] }, { not: "action:with-release" }] });
console.log("sentence:", R.plainText(R.sentence(gain)));
console.log("label:", R.ruleLabel(gain), "| empty with no Effect:", R.isEmptyRule({ ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: {} }), "| with one:", R.isEmptyRule(gain), "| issues:", JSON.stringify(R.ruleIssues(gain)));
console.log("a plain one:", R.plainText(R.sentence({ ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { name: "Poised" }, when: [{ or: ["action:trait:melee", "action:trait:ranged"] }, { not: "action:trait:spell" }] })), "|", R.ruleLabel({ ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { name: "Poised" }, effectValue: { how: "raiseTo", amount: 2 } }));
console.log("hover card:", R.hoverCardText([gain], {}, { host: "feature" }).replace(/\s*Lasts until removed\.$/, ""));
console.log("holds: [Fire, Spell] 2 AP", holds(gain, ["spell", "power"], 2, false, "Fire 1 • Evocation 1"), "| 1 AP", holds(gain, new Set(["spell"]), 1, false, "Fire 1 • Evocation 1"), "| [Fire] only", holds(gain, [], 3, false, "Fire 1 • Evocation 1"), "| a release went into it", holds(gain, ["spell"], 3, true, "Fire 1 • Evocation 1"));
console.log("the value granted: raise from 0/2/3", R.grantedValue(gain, 0), R.grantedValue(gain, 2), R.grantedValue(gain, 3), "| a value above the cap stays:", R.grantedValue(gain, 5), "| raise to 2 from 0/1/4:", [0, 1, 4].map(n => R.grantedValue({ effectValue: { how: "raiseTo", amount: 2 } }, n)).join("/"), "| no cap:", R.grantedValue({ effectValue: { how: "raiseBy", amount: 2 } }, 7));

console.log("--- 2. the model: a Resistance / Weakness / Immunity limited to the bearer's own Actions (source and user terms)");
const own = R.normRule({ id: "u1", ruleType: "stats", stat: "immunity", subtype: "Fi", when: ["source:path:fire", "source:trait:spell", "user:is:self"] });
console.log("stored:", JSON.stringify(R.sparseRule(own)), "| issues:", JSON.stringify(R.ruleIssues(own)));
console.log("sentence:", R.plainText(R.sentence(own)), "| label:", R.ruleLabel(own));
console.log("a Resistance, any own Action:", R.plainText(R.sentence({ ruleType: "stats", stat: "resistance", subtype: "Co", amount: 3, when: ["user:is:self"] })));
const dmg = (src) => RQ.ruleHolds(own, RQ.damageFacts({ uuid: "Actor.Me" }, src), null, ["roll", "target"]);
console.log("holds: own [Fire, Spell]", dmg({ originUuid: "Actor.Me", traits: ["spell", "area"], ranks: "Fire 1 • Evocation 1" }), "| own [Fire]", dmg({ originUuid: "Actor.Me", traits: [], ranks: "Fire 1 • Evocation 1" }), "| another's", dmg({ originUuid: "Actor.Orc", traits: ["spell"], ranks: "Fire 1 • Evocation 1" }));

console.log("--- 3. rulequery.mjs: the gate and the hosts");
const feat = (id, name, rules, extra = {}) => ({ id, uuid: `Item.${id}`, name, type: extra.type ?? "feature", system: { rules, ...(extra.system ?? {}) }, getFlag: () => undefined });
const mkActor = (name, items, sys = {}) => {
  const effs = []; let seq = 1; const flags = {};
  const wrap = d => { const e = { ...d, id: `e${seq++}`, disabled: false, getFlag: (ns, k) => e.flags?.[ns]?.[k], update: async u => { for (const [k, v] of Object.entries(u)) { if (k === "name") e.name = v; else if (k.startsWith("flags.twod12.")) e.flags.twod12[k.slice(13)] = v; } }, delete: async () => { const i = effs.indexOf(e); if (i >= 0) effs.splice(i, 1); } }; return e; };
  const itemTypes = {}; for (const it of items) (itemTypes[it.type] ??= []).push(it);
  return { id: name, uuid: `Actor.${name}`, name, type: "character", isOwner: true, system: { escalation: 1, powerMod: 2, attributes: {}, ...sys }, statuses: new Set(), items, itemTypes,
    get effects() { return Object.assign(effs, { get: id => effs.find(x => x.id === id) }); },
    getFlag: (ns, k) => flags[k], setFlag: async (ns, k, v) => { flags[k] = v; },
    async createEmbeddedDocuments(type, docs) { const made = docs.map(d => wrap(JSON.parse(JSON.stringify(d)))); effs.push(...made); return made; },
    async deleteEmbeddedDocuments(type, ids) { for (const id of ids) { const i = effs.findIndex(x => x.id === id); if (i >= 0) effs.splice(i, 1); } } };
};
const gated = { ...gain, id: "a3", when: [...gain.when, { atLeast: ["self:escalation", 2] }] };
const pyra = mkActor("Pyra", [feat("f1", "Kindling", [gain]), feat("f2", "Banked Fire", [gated], { type: "talent" }), feat("f3", "Ember Skin", [own])]);
const useFS = { traits: ["spell"], ranks: "Fire 1 • Evocation 1", paid: 2, released: false }, afterUse = (a, use) => AU.afterUseRules(a, null, "givesEffect", use);
console.log("afterAction rules at Escalation 1:", afterUse(pyra, useFS).map(x => x.effect.name).join(", "), "| a 1 AP use:", afterUse(pyra, { ...useFS, paid: 1 }).length);
pyra.system.escalation = 2;
console.log("at Escalation 2 (the Talent's gate opens):", afterUse(pyra, useFS).map(x => x.effect.name).join(", "));
pyra.system.escalation = 1;
const robe = { id: "w1", uuid: "Item.w1", name: "Salamander Robe", type: "armor", system: { worn: false, rules: [{ ...own, id: "u2", subtype: "Co", when: ["user:is:self"] }] }, getFlag: () => undefined };
const ilsa = mkActor("Ilsa", [robe]);
const mine = a => ({ originUuid: a.uuid, traits: ["spell"], ranks: "Fire 1 • Evocation 1" });
console.log("resist rules: own damage", RQ.resistRulesFor(pyra, mine(pyra)).length, "| another's", RQ.resistRulesFor(pyra, { originUuid: "Actor.Orc", traits: ["spell"], ranks: "Fire 1 • Evocation 1" }).length, "| none in hand", RQ.resistRulesFor(pyra).length, "| armor not worn", RQ.resistRulesFor(ilsa, mine(ilsa)).length);
robe.system.worn = true;
console.log("armor worn (any own Action):", RQ.resistRulesFor(ilsa, { originUuid: ilsa.uuid, traits: ["arms"] }).map(x => `${x.rule.stat} ${x.rule.subtype}`).join(", "));

console.log("--- 4. the readers: automation.mjs applyAfterActionMoments");
const heat = { uuid: "Item.heat", name: "Heat", img: "icons/svg/fire.svg", type: "effect", system: { hasValue: true, rules: [], ends: R.normEnds({ duration: { until: "endOfEncounter" } }) } };
const poised = { uuid: "Item.poised", name: "Poised", img: "icons/svg/aura.svg", type: "effect", system: { hasValue: false, rules: [], ends: R.normEnds({ duration: { until: "endOfTurn" } }) } };
globalThis.fromUuid = async u => ({ "Item.heat": heat, "Item.poised": poised }[u] ?? null);
const act = (name, traits, ranks = "") => ({ name, system: { traits: new Set(traits), ranks }, getFlag: () => undefined });
const fight = { started: true, id: "c1", round: 1, turn: 0, combatant: null, combatants: Object.assign([], { find: () => null, get: () => null }) };
const fx = a => a.effects.map(e => e.name).join(", ") || "none";
const run = async (a, item, ap, opt = {}) => (await AU.applyAfterActionMoments(a, item, ap, { combat: fight, ...opt })).map(x => `${x.name}${x.value !== undefined ? ` ${x.value}` : ""}`).join(", ") || "nothing";
globalThis.game.combat = fight;
console.log("outside an encounter (once a turn has no turn):", (await AU.applyAfterActionMoments(pyra, act("Flame Lash", ["spell"], "Fire 1 • Evocation 1"), 2, { combat: null })).length, "|", fx(pyra));
console.log("first use:", await run(pyra, act("Flame Lash", ["spell"], "Fire 1 • Evocation 1"), 2), "|", chat.at(-1));
console.log("again the same turn:", await run(pyra, act("Flame Lash", ["spell"], "Fire 1 • Evocation 1"), 2), "| a 1 AP use:", await run(pyra, act("Spark", ["spell"], "Fire 1 • Evocation 1"), 1), "| a [Strike]:", await run(pyra, act("Slash", ["melee", "strike"]), 2));
fight.round = 2;
console.log("a release went into it:", await run(pyra, act("Flame Lash", ["spell"], "Fire 1 • Evocation 1"), 2, { released: true }), "| then a second use that turn (the gain wasn't spent):", await run(pyra, act("Flame Lash", ["spell"], "Fire 1 • Evocation 1"), 2));
for (const r of [3, 4, 5]) { fight.round = r; await run(pyra, act("Flame Lash", ["spell"], "Fire 1 • Evocation 1"), 2); }
console.log("at the cap:", fx(pyra), "| once-a-turn is spent at the cap too:", JSON.stringify(Object.values(pyra.getFlag("twod12", "once")).map(x => x.at)));
pyra.system.escalation = 2; fight.round = 6;
const twice = await run(pyra, act("Flame Lash", ["spell"], "Fire 1 • Evocation 1"), 2);
console.log("two rules for one Effect (the Talent's gate open), each once a turn, never past the cap:", twice, "|", fx(pyra));
const sly = mkActor("Sly", [feat("f4", "Footwork", [{ id: "p1", ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Item.poised", name: "Poised" }, when: ["action:trait:strike"] }])]);
console.log("an Effect with no value, every time, in or out of an encounter:", await run(sly, act("Slash", ["melee", "strike"]), 1), "/", (await AU.applyAfterActionMoments(sly, act("Slash", ["melee", "strike"]), 1, { combat: null })).length, "|", fx(sly), "|", chat.at(-1));

console.log("--- 5. the readers: ccdamage.mjs (the damage card), the Lingering an Action gives");
const comps = [{ pool: "B", sub: "Fi", total: 6 }, { pool: "B", sub: "Pi", total: 2 }];
const im = (a, s) => CCD.dmgModsOf(a, s).immune.join(",") || "none";
console.log("dmgModsOf: own", im(pyra, mine(pyra)), "| another's", im(pyra, { originUuid: "Actor.Orc", traits: ["spell"], ranks: "Fire 1 • Evocation 1" }), "| the sheet's lines:", CCD.creatureDamageLines(pyra).length, "| with the damage in hand:", CCD.creatureDamageLines(pyra, mine(pyra)).map(l => `${l.kind} ${l.code}`).join(", "));
console.log("the row: own [Fire, Spell] (6 Fi + 2 Pi)", JSON.stringify(CCD.rowPreview(comps, pyra, mine(pyra)).mods.map(m => [m.kind, m.sub, m.v])), "| only its Fire is spared; another's:", JSON.stringify(CCD.rowPreview(comps, pyra, { originUuid: "Actor.Orc", traits: ["spell"], ranks: "Fire 1 • Evocation 1" }).mods));
console.log("wired: the card's state carries the source and its traits:", src("module/ccdamage.mjs").includes("modsOf(actor, damageSrc({ ...s, tier: r.tier }, comps))"),
  "| the effects it gives keep them:", src("module/ccdamage.mjs").includes("traits: [...(s.traits ?? [])] }") && src("module/effects.mjs").includes("cause: causeFrom(origin)"),
  "| a Lingering's own damage reads them:", src("module/conditions.mjs").includes('traits: e.getFlag?.("twod12", "cause")?.traits ?? []'),
  "| a Zone's Hazardous Terrain reads the placing Action's:", src("module/areafx.mjs").includes("traits: area.zone?.cause?.traits ?? []") && src("module/template.mjs").includes("traits: ctx?.traits ? [...ctx.traits] : [...(srcItem?.system?.traits ?? []), ...spellMarks(ctx?.ranks ?? srcItem?.system?.ranks)] }"));

console.log("--- 6. the editor: fxsheet.mjs renders and saves both");
const tab = (rules, line = "") => FS.fxTabHtml({ host: "feature", name: "Kindling", rules, ends: {}, sel: rules[0].id, line, names: {}, items: { "Item.heat": { name: "Heat", type: "effect" } } });
const h1 = ["p:effectValue", "p:oncePer"].map(l => tab([gain], l)).join("");   // v0.0.752: a line's fields open under it
const whenSaid = [...tab([gain]).matchAll(/data-ln="w:[^"]*"[^>]*><span class="fl-kw">([^<]*)<\/span><span class="fl-wd">([^<]*)</g)].map(x => `${x[1] || "·"} ${x[2]}`).join(" / ");
console.log("afterAction pane: the value", h1.includes('data-f="effectValue.how"') && h1.includes('data-f="effectValue.amount"'), "| cap", h1.includes('data-f="effectValue.max"'), "| once a turn", h1.includes('data-f="oncePer"'), "| its when lines:", whenSaid || "none");
const h0 = tab([R.normRule({ id: "t1", ruleType: "atMoment", moment: "turnEnd", does: "damage", dice: "1d6", pool: "B" })], "p:effectValue");
console.log("another moment shows no value:", !h0.includes('data-f="effectValue.max"'));
const h2 = tab([own], "p:subtype");
console.log("immunity pane: the subtype", h2.includes('data-fr-in="subtype"'), "| clean:", !/\b(NaN|undefined)\b/.test(h1 + h2));
const saved = FS.saveUpdate([gain, own], {}, "feature", { "Item.heat": "Heat" });
const back = saved["system.rules"].map(R.normRule);
console.log("save round trip:", R.sameData(back[0], gain) && R.sameData(back[1], own), "| no rulesOn:", !("system.rulesOn" in saved), "| hover:", saved["system.autoHover"]);
const zEnds = R.normEnds({ duration: { until: "rounds", rounds: 2 }, originPlacesAgain: true });
const hz = FS.fxTabHtml({ host: "effect", name: "Embers", where: "onMap", rules: [], ends: zEnds, zone: R.zoneDefault(), names: {}, items: {} });
console.log("the Zone Ends \"places it again\" row:", FS.fxTabHtml({ host: "effect", name: "Embers", where: "onMap", rules: [], ends: {}, zone: R.zoneDefault(), add: "@ends" }).includes('data-f="ends.originPlacesAgain"'), "| on:", hz.includes('data-ln="e:originPlacesAgain"'), "| says:", R.zoneEndsSentence(zEnds, { originName: "Pyra" }));

console.log("--- 7. nothing retired came back");
const mods = fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs"));
const code = f => src("module/" + f).split("\n").filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).map(l => l.replace(/\s+\/\/ .*$/, "")).join("\n");   // the code, without its comments
console.log("activeHooks in the modules' code:", mods.filter(f => /\bactiveHooks\b/.test(code(f))).join(", ") || "none", "| bloodHook / ownImmune / bloodDown:", mods.filter(f => /\b(bloodHook|ownImmune|bloodDown)\b/.test(code(f))).join(", ") || "none");
console.log("the 7 retired files:", ["module/appliedflags.mjs", "module/hazard.mjs", "module/fxdetails.mjs", "module/condnum.mjs", "module/settingsmigrate.mjs", "templates/parts/settings.hbs", "templates/parts/preds.hbs"].filter(f => fs.existsSync(ROOT + f)).join(", ") || "none here");
const cards = JSON.parse(fs.readFileSync(ROOT + "../../book/cards/stage0/sorcerer.json", "utf8")).cards;
console.log("the Sorcerer's cards: a \"hooks\" or \"settings\" list:", cards.filter(c => c.foundry?.hooks || c.foundry?.settings).map(c => c.name).join(", ") || "none", "| with rules:", cards.filter(c => c.foundry?.rules).map(c => `${c.name} (${c.foundry.rules.map(r => r.ruleType).join(", ")})`).join("; "));
const names = cards.map(c => c.name);
console.log("a Sorcerer card's name in blood.mjs's code:", names.filter(n => code("blood.mjs").includes(n)).join(", ") || "none", "| in automation.mjs / ccdamage.mjs / actions.mjs:", names.filter(n => ["automation.mjs", "ccdamage.mjs", "actions.mjs"].some(f => new RegExp(`["'\`(> ]${n}[ "'\`(<:]`).test(code(f)))).join(", ") || "none");
