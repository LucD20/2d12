// Run with: node tools/tests/run.mjs (or node tools/tests/t151.mjs)
// v0.0.186 (pack C-a): general automation. The cards that were automated by code testing their name are settings on their items now:
// once per round (Killer's Focus, Radiant Zeal, Elusive), only against the marked target (Marked Quarry, Hunter's Focus), Ignore a Bane
// (Long Draw, Steady Nerves, Sharpshooter), Rally Points (Font of Mercy). This test reads the compendium's own settings (tools/content.mjs).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const emitted = [];
globalThis.game = { settings: { get: () => true }, time: { worldTime: 0 }, user: { id: "u" }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit: (n, d) => emitted.push(d) } };
const { allDocs: docs0, uuidOf , MADE_UP_MORE } = await import(ROOTURL + "tools/tests/_made-up.mjs");
const docs = [...docs0, ...MADE_UP_MORE];   // v0.0.411 (pack F3): pack R's class cards (MADE_UP_MORE) after the compendium's
globalThis.game = { settings: { get: () => true }, time: { worldTime: 0 }, user: { id: "u" }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit: (n, d) => emitted.push(d) } };   // (content.mjs puts its own stand-in)
const E = await import(ROOTURL + "module/effects.mjs"), B = await import(ROOTURL + "module/bonus.mjs"), AU = await import(ROOTURL + "module/automation.mjs");
const F = "twod12";
// v0.0.409 (pack F2): pack R's Paladin Features (Font of Mercy, Radiant Zeal) left the compendium; their settings still test the machinery, built from
// the old card file the ruler keeps (book/cards/paladin.json, cardgen featureSystem)
const { resolveRefs } = await import(ROOTURL + "tools/tests/_made-up.mjs"), G0 = await import(ROOTURL + "tools/cardgen.mjs"), L0 = await import(ROOTURL + "../../book/cards/load.mjs");
const oldFeature = name => { const c = L0.loadCards().find(x => x.name === name && x._file === "paladin.json" && !G0.isAction(x)); return c ? { name, type: "feature", system: G0.featureSystem(c, resolveRefs) } : undefined; };
const card = name => docs.find(d => d.name === name && ["feature", "talent"].includes(d.type)) ?? oldFeature(name) ?? docs.find(d => d.name === name && d.type === "effect") ?? docs.find(d => d.name === name && d.type === "action" && d.system.rules?.length);   // v0.0.360: an Action that holds rules
const rulesOf = name => card(name)?.system.rules ?? [];

/** A creature with these Features (their compendium rules) and applied effects; its flags are kept in memory. */
let nid = 0;
function creature(name, features = [], { escalation = 0, effects = [], owner = true, system = {} } = {}) {
  const flags = {};
  const items = features.map(n => ({ id: `it${++nid}`, name: n, type: "feature", system: { rules: rulesOf(n), description: "" } }));
  const a = {
    name, uuid: `Actor.${name}`, isOwner: owner, statuses: new Set(), items,
    itemTypes: { feature: items, talent: [], weapon: [], action: [] },
    system: { escalation, powerMod: 3, weaponMod: 2, signatureMod: 3, attributes: {}, level: 1, ...system },
    getFlag: (s, k) => flags[k], setFlag: async (s, k, v) => { flags[k] = JSON.parse(JSON.stringify(v)); }, unsetFlag: async (s, k) => { delete flags[k]; },
    getActiveTokens: () => [{ document: { uuid: `Scene.s.Token.${name}` } }], type: "character"
  };
  a.effects = effects.map(n => { const sys = card(n)?.system ?? {}; const fl = { rules: RQ.itemRules(sys, "effect"), ends: RQ.itemEnds(sys) }; return { id: `fx${++nid}`, name: n, disabled: false, statuses: new Set(), flags: { [F]: fl }, getFlag: (s, k) => fl[k] }; });
  return a;
}
const RQ = await import(ROOTURL + "module/rulequery.mjs"), FX = await import(ROOTURL + "module/fxrules.mjs");
const T = (...t) => new Set(t);
const shot = T("ranged", "projectile", "strike", "weapon");
const show = list => list.map(b => `${b.effect} +${b.dmg}${b.sub ? " " + b.sub : ""} [${b.pool}]${b.once ? " (once)" : ""}`).join(", ") || "none";

console.log("--- the cards carry rules (no code tests their names)");
for (const n of ["Test Card 45", "Test Card 93", "Test Card 64", "Test Card 71", "Test Card 114", "Test Card 108", "Test Card 74", "Test Card 60"]) {   // v0.0.360: Test Card 75's rules are on the Test Card 74 Action
  const sys = card(n)?.system ?? {};
  const text = RQ.itemRules(sys).map(r => FX.plainText(FX.sentence(r))).join(" | ");
  console.log((n === "Test Card 74" ? "Test Card 75" : n).padEnd(15), text);
}
const src = f => fs.readFileSync(ROOT + f, "utf8");
const code = ["module/actions.mjs", "module/mark.mjs", "module/rally.mjs", "module/effects.mjs", "module/bonus.mjs"].map(src).join("\n");
console.log("no hasFeature(name) left:", !/hasFeature\(/.test(code), "| paladin.mjs gone:", !fs.existsSync(ROOT + "module/paladin.mjs"), "| Test Card 74 marks by its box:", docs.find(d => d.name === "Test Card 74").system.marksTarget === true);

console.log("--- once per round (the engine; no compendium card uses it on its own bonus now)");
const onceFx = { id: "fxonce", name: "Test Focus", disabled: false, statuses: new Set(), flags: {}, getFlag: (s, k) => ({ rules: [{ ruleType: "rolls", whoseRolls: "theirs", oncePer: "round", extraDamage: [{ dice: "1d6", pool: "B", subtype: "Pi", tiers: [1, 2, 3] }], when: ["action:trait:projectile"] }] })[k] };
const arc = creature("Lana", [], { escalation: 2 }); arc.effects = [onceFx];
game.combat = { id: "C", started: true, round: 2, turn: 1, turns: [{ actor: {} }, { actor: arc }] };
const kf = B.collectBonuses(arc, shot, 2)[0];
console.log("first:", show(B.collectBonuses(arc, shot, 2)));
await AU.markOnce(arc, [kf.once]);
console.log("used this turn-cycle:", show(B.collectBonuses(arc, shot, 2)), "| next round, before its turn:", (game.combat.round = 3, game.combat.turn = 0, show(B.collectBonuses(arc, shot, 2))), "| at its turn:", (game.combat.turn = 1, show(B.collectBonuses(arc, shot, 2))));
game.combat = null;

console.log("--- v0.0.187: Test Card 64 and Test Card 93 give an Effect at the start of each turn, used up by the Action");
const effectDoc = name => docs.find(d => d.name === name && d.type === "effect");
globalThis.fromUuid = async u => { const d = docs.find(x => x.type === "effect" && uuidOf("effects", x.name) === u); return d ? { uuid: u, name: d.name, img: d.img, type: "effect", system: { duration: { rounds: 1 }, conditions: [], linked: "", minEscalation: 0, expireOn: [], expireAll: false, ...d.system, expireOn: new Set(d.system.expireOn ?? []) }, toObject: () => ({ system: d.system }) } : null; };
const live = a => {   // applied effects that behave like Foundry's (created, read, deleted)
  a.effects = [];
  a.createEmbeddedDocuments = async (k, list) => list.map(d => { const fx = { id: `ae${++nid}`, name: d.name, disabled: false, statuses: new Set(d.statuses ?? []), flags: d.flags, getFlag: (s, key) => d.flags?.[F]?.[key] }; a.effects.push(fx); return fx; });
  a.deleteEmbeddedDocuments = async (k, ids) => { a.effects = a.effects.filter(e => !ids.includes(e.id)); };
  return a;
};
console.log("the Features:", ["Test Card 64", "Test Card 93"].map(n => `${n}: ${(card(n)?.system.rules ?? []).map(x => `${x.ruleType} at ${x.moment} Escalation ${(x.when ?? []).find(t => t?.atLeast?.[0] === "self:escalation")?.atLeast[1]}`).join(", ")} | Escalation Passive ${card(n)?.system.escalationPassive}`).join(" ; "));
console.log("the Effects:", ["Test Card 64", "Test Card 93"].map(n => { const d = effectDoc(n).system; const exp = (d.ends?.theyUseAction?.when ?? []).map(t => String(t).replace(/^action:trait:/, "")), esc = (d.rules ?? []).flatMap(r => r.when ?? []).find(t => t?.atLeast?.[0] === "self:escalation")?.atLeast[1] ?? 0; return `${n}: ends after ${exp.join(" + ")}, works at Escalation ${esc}`; }).join(" ; "));
const kfa = live(creature("Lonny", ["Test Card 64"], { escalation: 1 }));
console.log("its turn at Escalation 1:", await AU.applyTurnStartEffects(kfa), "Effect(s)", kfa.effects.map(e => e.name));
kfa.system.escalation = 2;
console.log("at Escalation 2:", await AU.applyTurnStartEffects(kfa), "| again next turn (replaced, not stacked):", await AU.applyTurnStartEffects(kfa), kfa.effects.map(e => e.name), "| from Escalation (ends with the encounter):", kfa.effects[0]?.getFlag(F, "fromEscalation"));
console.log("its bonus:", show(B.collectBonuses(kfa, shot, 2)), "| Escalation spent to 1:", (kfa.system.escalation = 1, show(B.collectBonuses(kfa, shot, 2))), (kfa.system.escalation = 2, ""));
console.log("unticked in the dialog: the effect stays:", await B.expireOnUse(kfa, shot, new Set([kfa.effects[0].id])), kfa.effects.length, "| used: it ends:", await B.expireOnUse(kfa, shot), kfa.effects.length);
const rza = live(creature("Abe", ["Test Card 93"], { escalation: 1 }));
await AU.applyTurnStartEffects(rza);
console.log("Test Card 93: a Strike:", show(B.collectBonuses(rza, T("strike", "weapon", "melee"), 1)), "| not a Strike:", show(B.collectBonuses(rza, T("self"), 1)));
const pal = creature("Ivo2", ["Test Card 93"], { escalation: 1 });
const dlg = src("module/actions.mjs");
console.log("roll dialog: Bonus chips", dlg.includes('name="bonusOn"'), "| unticked ones left out", dlg.includes("!bonusOff.has(bonusKey(b))"), "| their effect kept", dlg.includes("await expireOnUse(actor, rollTraits(useTraits, src, item.name), kept);"), "| turn start wired", src("module/combat.mjs").includes("await applyTurnStartEffects(c.actor);"));
console.log("--- Test Card 75 and Test Card 60: only against the marked creature");
const lana = creature("Krysta", ["Test Card 74"], { effects: ["Test Card 60"] });
const orc = creature("Orc"), gob = creature("Goblin");
await lana.setFlag(F, "quarry", { uuid: "Scene.s.Token.Orc", name: "Orc" });
const boonsVs = t => E.modifierList(lana, shot, [t]).filter(m => m.boons).map(m => `${m.name} ${m.boons}`).join(", ") || "none";
console.log("boons vs the Orc:", boonsVs(orc), "| vs the Goblin:", boonsVs(gob));
console.log("Tier 1 vs the Orc (Modifier +2):", show(B.collectBonuses(lana, shot, 1, { target: orc, mod: 2 })), "| Tier 2:", show(B.collectBonuses(lana, shot, 2, { target: orc, mod: 2 })), "| vs the Goblin:", show(B.collectBonuses(lana, shot, 1, { target: gob, mod: 2 })), "| Modifier 0:", show(B.collectBonuses(lana, shot, 1, { target: orc, mod: 0 })));
console.log("Empowered vs the Orc:", JSON.stringify(E.damageSteps(lana, shot, orc).empowered), "| vs the Goblin:", JSON.stringify(E.damageSteps(lana, shot, gob).empowered));
console.log("the mark matches a token too:", AU.isMarked(lana, { document: { uuid: "Scene.s.Token.Orc" } }), "| v0.0.207 its reminders are settings:", AU.messagesFor(lana, "encounter").map(m => m.action).join(","), "| the Orc has none:", AU.messagesFor(orc, "encounter").length);
console.log("[Mod] in a Bonus Damage:", ["[Mod]", "1d6 + [Mod]", "1d4"].map(d => `${d} -> ${JSON.stringify(B.modDamage(d, 3))}`).join(" | "), "| [Mod] with -1:", JSON.stringify(B.modDamage("[Mod]", -1)), JSON.stringify(B.modDamage("1d6 + [Mod]", -1)));

// Pack R-classes (v0.0.235): Elusive is gone from the Archer (its "once per round" Bane on the attacker was tested here); the once-per-round mechanic stays tested by Killer's Focus above.

console.log("--- Ignore a Bane: Test Card 71, Test Card 114 (now a Talent: no Escalation), Test Card 108");
const ign = creature("Lonny", ["Test Card 71", "Test Card 114", "Test Card 108"], { escalation: 0 });
console.log("range Bane less, a Shot:", JSON.stringify(AU.ignoredBy(ign, "rangeBane", shot)), "| a thrown dagger:", JSON.stringify(AU.ignoredBy(ign, "rangeBane", T("ranged", "strike", "weapon"))));
console.log("Engaged (you), Escalation 0:", JSON.stringify(AU.ignoredBy(ign, "engagedSelf", shot)), "| Escalation 2:", (ign.system.escalation = 2, JSON.stringify(AU.ignoredBy(ign, "engagedSelf", shot))));
console.log("Engaged target, a Shot:", JSON.stringify(AU.ignoredBy(ign, "engagedTarget", shot)), "| a Power Action:", JSON.stringify(AU.ignoredBy(ign, "engagedTarget", T("power", "ranged", "strike"))));

console.log("--- Rally Points: Test Card 45 (power + 2, allies within 5, Escalation 1)");
console.log("formulas:", ["power + 2", "signature", "ceil(level/2)", "3", "alert(1)"].map(f => `${f} = ${AU.evalStat(f, pal)}`).join(" | "));
console.log("a Paladin without Test Card 45, Escalation 1:", JSON.stringify(await AU.rallyBonusFor(pal)), "| Escalation 0:", (pal.system.escalation = 0, JSON.stringify(await AU.rallyBonusFor(pal))));
const fom = creature("Ivo", ["Test Card 45"], { escalation: 1 });
console.log("Test Card 45, Escalation 1:", JSON.stringify(await AU.rallyBonusFor(fom)));

console.log("--- the editor's sentences");
const S = x => RQ.itemRules({ rules: [x] }).map(r => FX.plainText(FX.sentence(r))).join(" ; ");
console.log(S({ ruleType: "rolls", whoseRolls: "theirs", oncePer: "round", extraDamage: [{ dice: "1d6", pool: "B", subtype: "Pi", tiers: [1, 2, 3] }], when: ["action:trait:projectile", "action:trait:strike", "target:mark:marked"] }));
console.log(S({ ruleType: "rolls", whoseRolls: "againstThem", oncePer: "round", boonsAndBanes: { banes: 1 }, when: ["action:trait:strike"] }));
console.log(S({ ruleType: "rolls", whoseRolls: "theirs", ignores: { engagedTargetBane: true }, when: ["action:trait:projectile"] }));
console.log(S({ ruleType: "stats", stat: "rally", amount: "power + 2", alliesWithin: 5 }));
const fxs = src("module/fxsheet.mjs"), ihbs = (src("templates/item-sheet.hbs") + src("module/actionsheet.mjs"));
console.log("editor: once", (fxs + src("module/fxlines.mjs")).includes('"Once a round"'), "| the when, read (v0.0.750: \"against the marked one\" is a term of it)", src("module/fxlines.mjs").includes("termWords("), "| ignore", fxs.includes('tog(`ignores.${k}`'), "| rally", fxs.includes('["rally", "Rally Points"]'), "| Action: Marks the target", ihbs.includes('tog("system.marksTarget"'));
