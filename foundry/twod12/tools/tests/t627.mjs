// Run with: node tools/tests/run.mjs (or node tools/tests/t627.mjs; build the packs first)
// v0.0.937 (the class pages' sync, 2 of 3: Chapter 10): the Path Veil, one spell for each rank, the ranks Mastery gives, the Overcast (its cap, Carry and
// Echo more than once, a Path-only caster), Surge outside an encounter and an NPC caster's, one [Woven] spell at a time, [Spell] brings [Magical].
import { rag, check, done } from "./checklist/_rag.mjs";
const K = await rag();
const M = await K.mod("magic"), R = await K.mod("roundrules"), E = await K.mod("escalation"), MA = await K.mod("mastery"), FX = await K.mod("effects"), C = await K.mod("config"), RQ = await K.mod("rulequery"), RI = await K.mod("rollinput"), CL = await K.mod("classlevels"), H = await K.mod("hooks");

// 1. Paths and spells known
check("the Path is Veil, not Glamour", C.TWOD12.paths.veil === "Veil" && !C.TWOD12.paths.glamour);
check("spells known: Sorcerer 2, Witch 3, Kineticist 2 at most", ["Sorcerer: Fire Bloodline", "Witch", "Kineticist"].map(n => M.classMagicPlan(n).spellBudget).join() === "2,3,2");
check("as many as the ranks", ["Sorcerer", "Witch", "Kineticist"].every(n => { const p = M.classMagicPlan(n); return p.pathBudget + p.schoolBudget === p.spellBudget; }));
const kin = K.rawItem("Kineticist").system.levels[0].sections.find(s => s.kind === "groups");
const pick = (mode, groups) => CL.groupState(kin, { [CL.modeKey(kin.id)]: [mode], [CL.groupsKey(kin.id)]: groups });
check("Dual Gate asks for 2 spells, Single Gate for 1, and gives its Gate's Single Gate Feature", pick("dual", ["earth", "fire"]).need === 2 && pick("single", ["earth"]).need === 1 && pick("single", ["earth"]).grants.length === pick("dual", ["earth"]).grants.length + 1);

// 2. the ranks Mastery gives
check("Mastery 0, 9, 10, 20, 30, 45, 60: ranks 1, 1, 2, 3, 4, 5, 6", [0, 9, 10, 20, 30, 45, 60].map(R.rankOfMastery).join() === "1,1,2,3,4,5,6");
const ka = K.actor("Kaela (level 1)");
check("Kaela: Fire 1, Evocation 1", M.actorMagicRanks(ka).paths.fire === 1 && M.actorMagicRanks(ka).schools.evocation === 1);
await MA.setMastery(ka, "path-fire", 10, "Path: Fire");
await MA.setMastery(ka, "path-water", 30, "Path: Water");
check("10 Mastery with Fire: Fire 2; a Path not opened stays closed", M.actorMagicRanks(ka).paths.fire === 2 && M.actorMagicRanks(ka).paths.water === 0, M.actorMagicRanks(ka));
check("the Mastery tab lists her Path and School with the ranks", MA.masteryRows(ka).some(r => r.key === "path-fire" && r.nextText === "Fire rank 3") && MA.masteryRows(ka).some(r => r.key === "school-evocation" && r.nextText === "Evocation rank 2"));
check("the words when a rank is reached", MA.reachedText("path-fire", 9, 10) === ": <b>Fire rank 2</b>! Choose a new spell whose ranks you meet." && MA.reachedText("dirk", 9, 10) === ": <b>Weapon Technique</b> unlocked!" && MA.reachedText("dirk", 3, 4) === ".");
const orc = K.actor("Orc Warrior");
K.place(ka, 0, 0); K.place(orc, 3, 0); const combat = K.combat(ka, orc);
await MA.masteryAfterCast(ka, K.own(ka, "Fire Bolt", "action"));
check("a spell cast notes its Path and its School, once", MA.strikesIn(ka.getFlag("twod12", "masteryStrikes"), combat.id).map(x => x.key).join() === "path-fire,school-evocation");

// 3. the Overcast
const ov = M.parseOvercast("Carry, Echo, Safe. **+1 Surge:** one more target.");
const elig = (f, e, o) => M.spellEligibility({ paths: { fire: f }, schools: { evocation: e } }, "Fire 1 • Evocation 1", o);
const st = (el, o) => M.overcastState(ov, el, { surgeHave: 9, ...o }), rows = s => s.rows.map(r => `${r.id}${r.on ? "+" : r.disabled ? `(${r.why})` : ""}`).join(" ");
console.log("  Evocation 3, Carry once:", rows(st(elig(1, 3), { pickedSchool: ["carry"] })));
check("Carry can be bought again with one more rank", st(elig(1, 3), { pickedSchool: ["carry"] }).rows.some(r => r.id === "carry:2" && !r.disabled) && !st(elig(1, 2), { pickedSchool: ["carry"] }).rows.some(r => r.id === "carry:2"));
const twice = st(elig(1, 3), { pickedSchool: ["carry", "carry:2"] });
check("twice: 2 Surge, +4 squares", twice.carry === 2 && twice.extraSurge === 2 && M.applyCarryDistance("6 / 12 / 18 sq.", twice.carry) === "10 / 16 / 22 sq.");
check("Safe is bought once", !st(elig(1, 3), { pickedSchool: ["safe"] }).rows.some(r => r.id.startsWith("safe:")));
check("the cap: Escalation minus 1; an NPC the round minus 1; none outside", R.stretchCap({ encounter: true, escalation: 3 }) === 2 && R.stretchCap({ encounter: true, escalation: 1 }) === 0 && R.stretchCap({ encounter: true, npc: true, round: 4 }) === 3 && R.stretchCap({}) === null);
const lana = c => st(elig(2, 2), { pickedSchool: ["carry"], cap: c }).rows.find(r => r.kind === "path");
check("the book's example (Fire 2, Evocation 2): both at Escalation 3, one at 2", !lana(2).disabled && lana(1).why === "At most 1 Surge on stretches now", [lana(2), lana(1)]);
const kinE = M.spellEligibility({ paths: { earth: 2 }, schools: {} }, "Earth 1 • Alteration 1", { pathOnly: true });
check("the Kineticist: one spare Path rank buys one stretch, Echo or the spell's own", kinE.ok && !st(kinE).rows.find(r => r.id === "echo").disabled && st(kinE, { pickedSchool: ["echo"] }).rows.find(r => r.kind === "path").disabled);
const two = M.spellEligibility({ paths: { fire: 1, earth: 2 }, schools: {} }, { paths: [{ key: "fire", label: "Fire", rank: 1 }, { key: "earth", label: "Earth", rank: 1 }], schools: [] });
check("a spell of two Paths: a rank above in either will do", two.pathSlots === 1, two);

// 4. Surge
check("outside: a gain brings it back, a loss caps it", R.surgeOutside(0, 3, { gained: true }) === 3 && R.surgeOutside(3, 2) === 2 && R.surgeOutside(1, 2) === 1);
const tir = K.actor("Tirza (level 1)");
let mom = 2; const get0 = game.settings.get;
game.settings.get = (s, k) => (k === "momentum" ? mom : get0.call(game.settings, s, k)); game.settings.set = async (s, k, v) => { if (k === "momentum") mom = v; };
game.user.isGM = game.user.isActiveGM = true;
const actors0 = game.actors; game.actors = [ka, tir];
await ka.update({ "system.surge": 4 }); await tir.update({ "system.surge": 0 });
await E.setMomentum(3, "", { quiet: true });
check("the party gains Momentum: Tirza, outside, has 3 Surge; Kaela, in the encounter, keeps hers", tir.system.surge === 3 && ka.system.surge === 4, [tir.system.surge, ka.system.surge]);
mom = 4; await tir.update({ "system.surge": 1 }); await E.momentumEvent({ overcome: 1 });
check("at 4 already, an encounter overcome still brings it back", tir.system.surge === 4 && mom === 4);
await E.momentumEvent({ rest: true });
check("a Rest: Momentum 0, Surge 0", tir.system.surge === 0);
game.actors = actors0;
const pri = K.actor("Ash Priest"), noSpell = E.hasSurge(orc);
await pri.createEmbeddedDocuments("Item", [JSON.parse(JSON.stringify(K.rawItem("Fire Bolt")))]);
check("an NPC with a [Spell] Action has Surge, another doesn't", E.hasSurge(pri) && !noSpell);
K.place(pri, 6, 0); combat.add(pri); mom = 1;
await E.startAtOne(combat);
check("the start: Kaela 2 (1 + Momentum 1), the Priest 1", ka.system.surge === 2 && pri.system.surge === 1 && !orc.system.surge, [ka.system.surge, pri.system.surge]);
combat.round = 2; await E.gainForRound(combat);
check("round 2: 1 more each", ka.system.surge === 3 && pri.system.surge === 2, [ka.system.surge, pri.system.surge]);
await E.resetAfterCombat(combat);
check("the end: Kaela has the party's Momentum, the Priest none", ka.system.surge === 1 && pri.system.surge === 0, [ka.system.surge, pri.system.surge]);
check("Single Gate starts with 1 more", H.startSurgeOf({ type: "character", name: "R", effects: [], items: [{ id: "s", type: "feature", name: "Single Gate (Fire)", system: K.rawItem("Single Gate (Fire)").system, flags: {}, getFlag() {} }], itemTypes: { feature: [{ id: "s", type: "feature", name: "Single Gate (Fire)", system: K.rawItem("Single Gate (Fire)").system, flags: {}, getFlag() {} }] }, statuses: new Set(), system: {}, flags: {}, getFlag() {} }, 1).surge === 2);

// 5. outside an encounter: what lasts
const lasts = n => M.lastsInTurns(K.rawItem(n));
check("spells that last turns or rounds are told apart", ["Burning Ground", "Crooked Step", "Frays of Sleep", "Fault Line"].every(lasts) && !lasts("Fire Bolt"), ["Burning Ground", "Crooked Step", "Frays of Sleep", "Fault Line", "Fire Bolt"].map(lasts));

// 6. [Woven]
const a = K.actor("Orc Warrior"), b = K.actor("Goblin Sneak"); K.place(a, 1, 2); K.place(b, 2, 2); combat.add(tir); combat.add(a); combat.add(b);
const cast = async (target, turn) => { const o = { actorUuid: tir.uuid, round: 2, turn, cause: { actionName: "Borrowed Pace" } };
  await FX.createEffect(target, K.item("Borrowed Pace (Bound)", "effects"), o); await FX.createEffect(tir, K.item("Borrowed Pace (Pace)", "effects"), { ...o, aimUuid: target.uuid }); };
const has = x => [...x.effects].filter(e => e.name.startsWith("Borrowed Pace")).length;
await cast(a, 1);
check("Borrowed Pace: its two Effects stand together (one spell)", has(a) === 1 && has(tir) === 1, [has(a), has(tir)]);
await cast(b, 4);
check("cast again on another creature: the first ends", has(a) === 0 && has(b) === 1 && has(tir) === 1, [has(a), has(b), has(tir)]);

// 7. [Spell] brings [Magical]
check("[Spell] brings [Magical], for the rules", C.effectiveActionTraits(["spell"]).has("magical") && !C.effectiveActionTraits(["divine"]).has("magical"));
check("Sustained is a trait", C.TWOD12.actionTraits.sustained === "Sustained");
done();
