// Run with: node tools/tests/run.mjs (or node tools/tests/t375.mjs)
// v0.0.612 (the merge of the Effects line into the Sorcerer line; Sorcerer S31, Lucas: "A for both"; docs/EFFECTS-PROTOCOL.md step 3): the two
// extensions of the canonical model the Sorcerer's port needed, each through every layer:
//   1. a `moment` rule's trigger "afterAction" (the Action's filter, its least AP, once a turn; "Grant Effect" with a value set or raised, a cap,
//      "not when a release went into it"): fxrules.mjs, rulequery.mjs afterActionRules, automation.mjs applyAfterActionMoments, fxsheet.mjs;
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
const keys = r => Object.keys(r).filter(k => ["filter", "minAp", "oncePerTurn", "valMode", "valMax", "notOnRelease", "own"].includes(k)).join(",") || "none";

console.log("--- 1. the model: a moment rule's trigger \"afterAction\"");
const after = R.normRule({ id: "a1", kind: "moment", trigger: "afterAction", do: "grantEffect", fx: "Item.heat", fxName: "Heat", filter: { all: ["fire", "spell", "bogus"] }, minAp: 9, oncePerTurn: 1, valMode: "increase", val: 0, valMax: 99, notOnRelease: 1 });
console.log("normalized:", JSON.stringify({ trigger: after.trigger, filter: after.filter, minAp: after.minAp, oncePerTurn: after.oncePerTurn, valMode: after.valMode, val: after.val, valMax: after.valMax, notOnRelease: after.notOnRelease }));
console.log("its fields stay off the other triggers:", keys(R.normRule({ kind: "moment", trigger: "turnEnd", filter: { all: ["fire"] }, minAp: 2, valMax: 3 })), "| an unknown trigger falls back:", R.normRule({ kind: "moment", trigger: "whenever" }).trigger);
const gain = R.normRule({ id: "a2", kind: "moment", trigger: "afterAction", do: "grantEffect", fx: "Item.heat", fxName: "Heat", filter: { all: ["fire", "spell"] }, minAp: 2, oncePerTurn: true, valMode: "increase", val: 1, valMax: 3, notOnRelease: true });
console.log("sentence:", R.plainText(R.sentence(gain)));
console.log("label:", R.ruleLabel(gain), "| empty with no Effect:", R.isEmptyRule({ kind: "moment", trigger: "afterAction", do: "grantEffect" }), "| with one:", R.isEmptyRule(gain));
console.log("a plain one:", R.plainText(R.sentence({ kind: "moment", trigger: "afterAction", do: "grantEffect", fxName: "Poised", filter: { any: ["melee", "ranged"], not: ["spell"] } })), "|", R.ruleLabel({ kind: "moment", trigger: "afterAction", do: "grantEffect", fxName: "Poised", val: 2 }));
console.log("hover card:", R.hoverCardText([gain], {}, { host: "feature" }).replace(/\s*Lasts until removed\.$/, ""));
console.log("matches: [Fire, Spell] 2 AP", R.afterActionMatches(gain, { traits: ["fire", "spell", "power"], ap: 2 }), "| 1 AP", R.afterActionMatches(gain, { traits: new Set(["fire", "spell"]), ap: 1 }), "| [Fire] only", R.afterActionMatches(gain, { traits: ["fire"], ap: 3 }), "| another trigger", R.afterActionMatches({ kind: "moment", trigger: "turnEnd" }, { traits: ["fire", "spell"], ap: 3 }));
console.log("the value granted: raise from 0/2/3", R.grantedValue(gain, 0), R.grantedValue(gain, 2), R.grantedValue(gain, 3), "| a value above the cap stays:", R.grantedValue(gain, 5), "| set to 2 from 0/1/4:", [0, 1, 4].map(n => R.grantedValue({ valMode: "set", val: 2, valMax: 0 }, n)).join("/"), "| no cap:", R.grantedValue({ valMode: "increase", val: 2, valMax: 0 }, 7));

console.log("--- 2. the model: a Resistance / Weakness / Immunity limited to the bearer's own Actions");
const own = R.normRule({ id: "u1", kind: "value", stat: "resist", rw: "immune", rwSub: "Fi", own: { on: true, traits: ["fire", "spell", "bogus"] } });
console.log("normalized:", JSON.stringify(own.own), "| off: the field is gone:", keys(R.normRule({ kind: "value", stat: "resist", rw: "immune", rwSub: "Fi", own: { on: false, traits: ["fire"] } })), "| only on resist:", keys(R.normRule({ kind: "value", stat: "defense", own: { on: true } })));
console.log("sentence:", R.plainText(R.sentence(own)), "| label:", R.ruleLabel(own));
console.log("a Resistance, any own Action:", R.plainText(R.sentence({ kind: "value", stat: "resist", rw: "resist", rwSub: "Co", rwVal: 3, own: { on: true, traits: [] } })));
console.log("applies: own [Fire, Spell]", R.resistApplies(own, { own: true, traits: ["fire", "spell", "area"] }), "| own [Fire]", R.resistApplies(own, { own: true, traits: ["fire"] }), "| another's", R.resistApplies(own, { own: false, traits: ["fire", "spell"] }), "| no damage in hand", R.resistApplies(own, null), "| an unlimited rule always", R.resistApplies({ rw: "immune", rwSub: "Fi" }, null));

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
const gated = { ...gain, id: "a3", gate: { minEsc: 2 } };
const pyra = mkActor("Pyra", [feat("f1", "Kindling", [gain]), feat("f2", "Banked Fire", [gated], { type: "talent" }), feat("f3", "Ember Skin", [own])]);
const useFS = { traits: ["fire", "spell"], ap: 2 };
console.log("afterAction rules at Escalation 1:", RQ.afterActionRules(pyra, useFS).map(x => x.effect.name).join(", "), "| a 1 AP use:", RQ.afterActionRules(pyra, { ...useFS, ap: 1 }).length);
pyra.system.escalation = 2;
console.log("at Escalation 2 (the Talent's gate opens):", RQ.afterActionRules(pyra, useFS).map(x => x.effect.name).join(", "));
pyra.system.escalation = 1;
const robe = { id: "w1", uuid: "Item.w1", name: "Salamander Robe", type: "armor", system: { worn: false, rules: [{ ...own, id: "u2", rwSub: "Co", own: { on: true, traits: [] } }] }, getFlag: () => undefined };
const ilsa = mkActor("Ilsa", [robe]);
const mine = a => ({ originUuid: a.uuid, traits: ["fire", "spell"] });
console.log("resist rules: own damage", RQ.resistRulesFor(pyra, mine(pyra)).length, "| another's", RQ.resistRulesFor(pyra, { originUuid: "Actor.Orc", traits: ["fire", "spell"] }).length, "| none in hand", RQ.resistRulesFor(pyra).length, "| armor not worn", RQ.resistRulesFor(ilsa, mine(ilsa)).length);
robe.system.worn = true;
console.log("armor worn (any own Action):", RQ.resistRulesFor(ilsa, { originUuid: ilsa.uuid, traits: ["arms"] }).map(x => `${x.rule.rw} ${x.rule.rwSub}`).join(", "));

console.log("--- 4. the readers: automation.mjs applyAfterActionMoments");
const heat = { uuid: "Item.heat", name: "Heat", img: "icons/svg/fire.svg", type: "effect", system: { rulesOn: true, valued: true, rules: [], ends: R.normEnds({ time: { on: true, mode: "encounter" } }), lifecycle: R.normLifecycle({}) } };
const poised = { uuid: "Item.poised", name: "Poised", img: "icons/svg/aura.svg", type: "effect", system: { rulesOn: true, valued: false, rules: [], ends: R.normEnds({ time: { on: true, mode: "eot" } }), lifecycle: R.normLifecycle({}) } };
globalThis.fromUuid = async u => ({ "Item.heat": heat, "Item.poised": poised }[u] ?? null);
const act = (name, traits) => ({ name, system: { traits: new Set(traits) }, getFlag: () => undefined });
const fight = { started: true, id: "c1", round: 1, turn: 0, combatant: null, combatants: Object.assign([], { find: () => null, get: () => null }) };
const fx = a => a.effects.map(e => e.name).join(", ") || "none";
const run = async (a, item, ap, opt = {}) => (await AU.applyAfterActionMoments(a, item, ap, { combat: fight, ...opt })).map(x => `${x.name}${x.value !== undefined ? ` ${x.value}` : ""}`).join(", ") || "nothing";
globalThis.game.combat = fight;
console.log("outside an encounter (once a turn has no turn):", (await AU.applyAfterActionMoments(pyra, act("Flame Lash", ["fire", "spell"]), 2, { combat: null })).length, "|", fx(pyra));
console.log("first use:", await run(pyra, act("Flame Lash", ["fire", "spell"]), 2), "|", chat.at(-1));
console.log("again the same turn:", await run(pyra, act("Flame Lash", ["fire", "spell"]), 2), "| a 1 AP use:", await run(pyra, act("Spark", ["fire", "spell"]), 1), "| a [Strike]:", await run(pyra, act("Slash", ["melee", "strike"]), 2));
fight.round = 2;
console.log("a release went into it:", await run(pyra, act("Flame Lash", ["fire", "spell"]), 2, { released: true }), "| then a second use that turn (the gain wasn't spent):", await run(pyra, act("Flame Lash", ["fire", "spell"]), 2));
for (const r of [3, 4, 5]) { fight.round = r; await run(pyra, act("Flame Lash", ["fire", "spell"]), 2); }
console.log("at the cap:", fx(pyra), "| once-a-turn is spent at the cap too:", JSON.stringify(Object.values(pyra.getFlag("twod12", "afterOnce"))));
pyra.system.escalation = 2; fight.round = 6;
const twice = await run(pyra, act("Flame Lash", ["fire", "spell"]), 2);
console.log("two rules for one Effect (the Talent's gate open), each once a turn, never past the cap:", twice, "|", fx(pyra));
const sly = mkActor("Sly", [feat("f4", "Footwork", [{ id: "p1", kind: "moment", trigger: "afterAction", do: "grantEffect", fx: "Item.poised", fxName: "Poised", filter: { all: ["strike"] } }])]);
console.log("an Effect with no value, every time, in or out of an encounter:", await run(sly, act("Slash", ["melee", "strike"]), 1), "/", (await AU.applyAfterActionMoments(sly, act("Slash", ["melee", "strike"]), 1, { combat: null })).length, "|", fx(sly), "|", chat.at(-1));

console.log("--- 5. the readers: ccdamage.mjs (the damage card), the Lingering an Action gives");
const comps = [{ pool: "B", sub: "Fi", total: 6 }, { pool: "B", sub: "Pi", total: 2 }];
const im = (a, s) => CCD.dmgModsOf(a, s).immune.join(",") || "none";
console.log("dmgModsOf: own", im(pyra, mine(pyra)), "| another's", im(pyra, { originUuid: "Actor.Orc", traits: ["fire", "spell"] }), "| the sheet's lines:", CCD.creatureDamageLines(pyra).length, "| with the damage in hand:", CCD.creatureDamageLines(pyra, mine(pyra)).map(l => `${l.kind} ${l.code}`).join(", "));
console.log("the row: own [Fire, Spell] (6 Fi + 2 Pi)", JSON.stringify(CCD.rowPreview(comps, pyra, mine(pyra)).mods.map(m => [m.kind, m.sub, m.v])), "| only its Fire is spared; another's:", JSON.stringify(CCD.rowPreview(comps, pyra, { originUuid: "Actor.Orc", traits: ["fire", "spell"] }).mods));
console.log("wired: the card's state carries the source and its traits:", src("module/ccdamage.mjs").includes("modsOf(actor, { originUuid: s.originUuid ?? \"\", traits: s.traits ?? [] })"),
  "| the effects it gives keep them:", src("module/ccdamage.mjs").includes("{ traits: [...s.traits] }") && src("module/effects.mjs").includes("srcTraits: [...origin.traits]"),
  "| a Lingering's own damage reads them:", src("module/conditions.mjs").includes('traits: e.getFlag?.("twod12", "srcTraits") ?? []'),
  "| a Zone's Hazardous Terrain reads the placing Action's:", src("module/areafx.mjs").includes("traits: area.zone?.srcTraits ?? []") && src("module/template.mjs").includes("srcTraits: [...(srcItem?.system?.traits ?? [])]"));

console.log("--- 6. the editor: fxsheet.mjs renders and saves both");
const tab = rules => FS.fxTabHtml({ host: "feature", name: "Kindling", rules, ends: {}, sel: rules[0].id, names: {}, items: { "Item.heat": { name: "Heat", type: "effect" } } });
const h1 = tab([gain]);
console.log("afterAction pane: the trigger", h1.includes('<option value="afterAction" selected>After it uses an Action</option>'), "| the filter", h1.includes('data-fr-trait="filter.all"'), "| least AP", h1.includes('data-f="minAp"'), "| once a turn", h1.includes('data-f="oncePerTurn"'), "| value", h1.includes('data-f="valMode"') && h1.includes('data-f="val"'), "| cap", h1.includes('data-f="valMax"'), "| release", h1.includes('data-f="notOnRelease"'), "| clean:", !/\b(NaN|undefined)\b/.test(h1));
const h0 = tab([R.normRule({ id: "t1", kind: "moment", trigger: "turnEnd", do: "damage" })]);
console.log("another trigger shows none of them:", !h0.includes('data-f="minAp"') && !h0.includes('data-f="valMax"') && !h0.includes('data-f="notOnRelease"'));
const h2 = tab([own]), h3 = tab([R.normRule({ id: "u3", kind: "value", stat: "resist", rw: "resist", rwSub: "Fi" })]);
console.log("resist pane: the switch", h2.includes('data-f="own.on"') && h3.includes('data-f="own.on"'), "| its traits only when on:", h2.includes('data-fr-trait="own.traits"'), !h3.includes('data-fr-trait="own.traits"'), "| clean:", !/\b(NaN|undefined)\b/.test(h2 + h3));
const saved = FS.saveUpdate([gain, own], {}, "feature", { "Item.heat": "Heat" });
const back = saved["system.rules"].map(R.normRule);
console.log("save round trip:", JSON.stringify(back[0]) === JSON.stringify(gain) && JSON.stringify(back[1]) === JSON.stringify(own), "| rulesOn:", saved["system.rulesOn"], "| hover:", saved["system.autoHover"]);
const zEnds = R.normEnds({ time: { on: true, mode: "rounds", rounds: 2 }, recast: { on: true } });
const hz = FS.fxTabHtml({ host: "effect", name: "Embers", where: "map", rules: [], ends: zEnds, zone: R.zoneDefault(), names: {}, items: {} });
console.log("the Zone Ends \"recast\" row:", hz.includes('data-f="ends.recast.on"'), "| on:", /class="fr-tog on" data-fr="tog" data-f="ends\.recast\.on"/.test(hz), "| says:", R.zoneEndsSentence(zEnds, { originName: "Pyra" }));

console.log("--- 7. nothing retired came back");
const mods = fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs"));
const code = f => src("module/" + f).split("\n").filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).map(l => l.replace(/\s+\/\/ .*$/, "")).join("\n");   // the code, without its comments
console.log("activeHooks in the modules' code:", mods.filter(f => /\bactiveHooks\b/.test(code(f))).join(", ") || "none", "| bloodHook / ownImmune / bloodDown:", mods.filter(f => /\b(bloodHook|ownImmune|bloodDown)\b/.test(code(f))).join(", ") || "none");
console.log("the 7 retired files:", ["module/appliedflags.mjs", "module/hazard.mjs", "module/fxdetails.mjs", "module/condnum.mjs", "module/settingsmigrate.mjs", "templates/parts/settings.hbs", "templates/parts/preds.hbs"].filter(f => fs.existsSync(ROOT + f)).join(", ") || "none here");
const cards = JSON.parse(fs.readFileSync(ROOT + "../../book/cards/stage0/sorcerer.json", "utf8")).cards;
console.log("the Sorcerer's cards: a \"hooks\" or \"settings\" list:", cards.filter(c => c.foundry?.hooks || c.foundry?.settings).map(c => c.name).join(", ") || "none", "| with rules:", cards.filter(c => c.foundry?.rules).map(c => `${c.name} (${c.foundry.rules.map(r => r.kind).join(", ")})`).join("; "));
const names = cards.map(c => c.name);
console.log("a Sorcerer card's name in blood.mjs's code:", names.filter(n => code("blood.mjs").includes(n)).join(", ") || "none", "| in automation.mjs / ccdamage.mjs / actions.mjs:", names.filter(n => ["automation.mjs", "ccdamage.mjs", "actions.mjs"].some(f => new RegExp(`["'\`(> ]${n}[ "'\`(<:]`).test(code(f)))).join(", ") || "none");
