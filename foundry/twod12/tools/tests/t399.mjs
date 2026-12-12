// Run with: node tools/tests/run.mjs (or node tools/tests/t399.mjs)
// v0.0.616 (pack 614: the checklist on v0.0.615 and Lucas's notes, C1 to C22; foundry-backlog.md): the pure pieces of the pack, and its wiring.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {};
let tol = 15;
globalThis.game = { settings: { get: (ns, k) => (k === "wallTolerance" ? tol : false) }, user: { id: "u", isGM: true }, users: [], combat: null, items: [], packs: new Map(), actors: [] };
globalThis.ui = { notifications: { warn() {}, info() {} } };

console.log("--- C1: a creature out of the combat triggers no Reaction (moment.mjs partyIn / eventSubjectsIn)");
const M = await import(ROOTURL + "module/moment.mjs");
const kai = { id: "kai" }, orc = { id: "orc" }, lana = { id: "lana" };
const tk = (id, actor) => ({ id, actor, document: { id } });
const combat = { started: true, combatants: [{ tokenId: "t-kai", actor: kai, actorId: "kai" }, { tokenId: "t-orc", actor: orc, actorId: "orc" }] };
const inK = { actor: kai, token: tk("t-kai", kai) }, inO = { actor: orc, token: tk("t-orc", orc) }, outL = { actor: lana, token: tk("t-lana", lana) };
console.log("Kai in:", M.partyIn(combat, inK), "| Lana out:", M.partyIn(combat, outL), "| an actor with no token, in:", M.partyIn(combat, { actor: orc }), "| nothing:", M.partyIn(combat, null));
console.log("Lana (out) moves past the Orc:", M.eventSubjectsIn(combat, { source: outL, subjects: [inO] }), "| the Orc hits Lana (out):", M.eventSubjectsIn(combat, { source: inO, subjects: [outL] }),
  "| the Orc hits Kai and Lana: kept", (M.eventSubjectsIn(combat, { source: inO, subjects: [inK, outL] }) ?? []).length, "| no subject:", JSON.stringify(M.eventSubjectsIn(combat, { source: inO, subjects: [] })));
console.log("wired: collectReactions reads it:", src("module/moment.mjs").includes("const inSubjects = eventSubjectsIn(combat, ev);"));

console.log("--- C2: the release's dice before rolling (blood.mjs releaseTiers / bloodTiers)");
const B = await import(ROOTURL + "module/blood.mjs");
const v = { diceRule: "heat", t1: [{ subtype: "Fi" }], t2: [{ subtype: "Fi" }], t3: [] };
const show = o => JSON.stringify(Object.fromEntries(Object.entries(o).map(([t, l]) => [t, l.map(i => `${i.dice} ${i.subtype} ${i.source}`)])));
console.log("released 3 into a 2-Tier Version:", show(B.releaseTiers(3, v, "Stoke")), "| none:", show(B.releaseTiers(0, v)), "| heat 2 + no release:", show(B.bloodTiers({ heat: 2, release: 0 }, v)), "| both:", show(B.bloodTiers({ heat: 0, release: 2, name: "Stoke" }, v)));
console.log("actions.mjs passes them to the dialog and the card:", (src("module/actions.mjs").match(/extraTiers: bloodTiers\(bloodPv, (?:v|version)\)/g) ?? []).length);

console.log("--- C4 / C5: a Version's area size reaches the roll; a zone with a time ends with the combat");
console.log("rollinput keeps areaSize:", src("module/rollinput.mjs").includes("areaSize: Number(v.areaSize) || 0"));
const AF = await import(ROOTURL + "module/areafx.mjs");
console.log("zone 2 rounds:", AF.zoneEndsWithEncounter({ ends: { duration: { until: "rounds", rounds: 2 } } }), "| untimed:", AF.zoneEndsWithEncounter({ ends: {} }), "| none:", AF.zoneEndsWithEncounter(null));

console.log("--- C7: Prone blocks a drag that starts an Advance (move.mjs advanceBlockedBy)");
const MV = await import(ROOTURL + "module/move.mjs");
const lim = (name, when) => ({ rule: { ruleType: "limits", blocksActions: true, when }, effect: { name } });
console.log("Prone (Move blocked, Crawl and Stand not):", JSON.stringify(MV.advanceBlockedBy([lim("Prone", ["action:trait:move", { not: { or: ["action:name:crawl", "action:name:stand"] } }])])),
  "| the Advance excepted:", JSON.stringify(MV.advanceBlockedBy([lim("Hobbled", ["action:trait:move", { not: "action:name:advance" }])])),
  "| the Advance itself:", JSON.stringify(MV.advanceBlockedBy([lim("Pinned (2)", ["action:name:advance"])])), "| off:", JSON.stringify(MV.advanceBlockedBy([{ rule: { ruleType: "limits", when: ["action:trait:move"] }, effect: { name: "X" } }])), "| none:", JSON.stringify(MV.advanceBlockedBy([])));
console.log("wired in preMoveToken:", src("module/move.mjs").includes("const blockedBy = dragBlockedBy(rulesOfType(doc.actor, \"limits\"), doc.actor, { inFight, crawlLeft });"), "| C8: the push's save is the Check card:", /rollCheck\(\{ actor: origin\.actor/.test(src("module/move.mjs")));

console.log("--- C12: a docked question keeps its own key (hud.mjs askKeyOf)");
const H = await import(ROOTURL + "module/hud.mjs");
console.log("the key:", H.askKeyOf({ dataset: { askKey: "move-3" } }), "| a child's:", H.askKeyOf({ dataset: {}, querySelector: () => ({ dataset: { askKey: "move-4" } }) }), "| the text:", H.askKeyOf({ dataset: {}, querySelector: () => null, textContent: "  End movement  " }));

console.log("--- C13: one Guard (the kept AP's Guard is gone)");
console.log("no apGuard in data / damage / combat / the sheets:", ["module/data.mjs", "module/damage.mjs", "module/combat.mjs", "module/actor-sheets.mjs", "module/pcsheet.mjs", "module/hud.mjs", "module/healthbar.mjs", "module/ccdamage.mjs" ].filter(f => src(f).split("\n").some(l => l.includes("apGuard") && !/^\s*(\/\/|\*|\/\*)/.test(l))).join(", ") || "none",
  "| the SIM's helpers stay:", src("module/guard.mjs").includes("export function absorbGuard") && src("module/roundrules.mjs").includes("unusedApGuard"));

console.log("--- C15: an Effect already deleted is skipped (effects.mjs gone); deletes queue per creature");
const E = await import(ROOTURL + "module/effects.mjs");
const coll = new Map([["a", 1]]);
console.log("still there:", E.gone({ id: "a", collection: coll }), "| deleted:", E.gone({ id: "b", collection: coll }), "| no collection:", E.gone({ id: "b" }));
console.log("util.mjs chains the deletes:", src("module/util.mjs").includes("deleteChains"), "| mark.mjs no longer ends them a second time:", !src("module/mark.mjs").includes("endEncounterEffects("), "| escalation ends both kinds:", src("module/escalation.mjs").includes("endsWithEncounter(e) || noDuration(e)"));

console.log("--- C16 / C17: the log keeps the last turn; a Guard Effect shows what is left");
console.log("enclog stores the turn before the combat goes:", src("module/enclog.mjs").includes("preDeleteCombat") && src("module/enclog.mjs").includes("openTurnNow"), "| the panel shows the Guard left:", src("module/effects.mjs").includes("const gl = effectGuardLeft(e); if (gl > 0)"));

console.log("--- C18: the checklist names only what exists (release-check.mjs checklistNames)");
const RC = await import(ROOTURL + "tools/release-check.mjs");
const md = "## g\nDo: with **Aveline**, use **Dirty Trick** on the **Orc**, open **Conditions**.\nExpect: **Nothing** here.";
console.log("unknown:", JSON.stringify(RC.checklistNames(md, ["Aveline (Human Paladin)", "Orc"])));

console.log("--- C19: an Effect's At most (fxrules.mjs capValue)");
const R = await import(ROOTURL + "module/fxrules.mjs");
console.log("5 at most 3:", R.capValue(5, 3), "| 2 at most 3:", R.capValue(2, 3), "| no cap:", R.capValue(7, 0), "| the field:", src("module/data.mjs").includes("maxValue: int(0, 0)"), "| the editor row:", src("module/fxsheet.mjs").includes('step("@maxValue"'));
const C = await import(ROOTURL + "tools/content.mjs");
const doc = (t, n) => C.docs.find(d => d.type === t && d.name === n);
globalThis.game.settings = { get: (ns, k) => (k === "wallTolerance" ? tol : false) };   // content.mjs sets its own game
console.log("Fireblood at most:", doc("effect", "Fireblood").system.maxValue);

console.log("--- C20: the Stoked Effect");
const st = doc("effect", "Stoked"), stoke = doc("action", "Stoke");
console.log("Stoked:", !!st, "| ends:", JSON.stringify(st?.system?.ends?.duration?.until), "| Stoke's Version gives it:", JSON.stringify(stoke.system.versions[0].fx?.all?.map(x => (x.uuid === C.uuidOf("effects", "Stoked") ? "Stoked" : x.uuid))));
const kaela = { effects: [{ disabled: false, flags: { twod12: { effectUuid: "U", appliedRound: 2, appliedTurn: 1 } } }], items: [{ type: "action", name: "Stoke", system: { bloodRelease: true, versions: [{ fx: { all: [{ uuid: "U" }] } }] } }] };
console.log("readied in round 2, turn 1:", JSON.stringify((({ stoked, name }) => ({ stoked, name }))(B.stokedState(kaela, { started: true, id: "c", round: 2, turn: 1 }))), "| none:", B.stokedState({ effects: [], items: [] }).stoked === "", "| no actor flag left:", !src("module/blood.mjs").includes('getFlag(F, "blood")') && !src("module/blood.mjs").includes('"blood")'));

console.log("--- C21 / C22: the Turn button shows its state; walls near an edge (cover.mjs cornerInset)");
console.log("the Turn button's two looks:", src("styles/chrome.css").includes('.twod12-turnbtn[aria-pressed="false"]') && src("styles/chrome.css").includes('.twod12-turnbtn[aria-pressed="true"]'));
const CV = await import(ROOTURL + "module/cover.mjs");
console.log("the setting (15):", CV.cornerInset(), "| 4:", (tol = 4, CV.cornerInset()), "| 30 (clamped):", (tol = 30, CV.cornerInset()), "| unset:", (tol = false, CV.cornerInset()), "| given:", CV.cornerInset(15));
console.log("registered and in the Combat group:", src("module/twod12.mjs").includes('"wallTolerance"') && src("module/settingsui.mjs").includes('"wallTolerance"'));
