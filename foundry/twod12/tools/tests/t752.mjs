// Run with: node tools/tests/run.mjs t752 (build the packs first)
// v0.1.5 (the Effects review, pack 1; Lucas's answers of 2026-12-26): what a rule means. The numbers are the questions' of foundry/effects-review.md.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { fight, endTurn } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R, E } = H; await winKit();
const [RQ, SP, HK, CR, IN, TR, D, C, LO, INV, HA] = await Promise.all(["rulequery", "speedmods", "hooks", "condrules", "inline", "triggers", "defense", "config", "loadout", "inventory", "hands"].map(m => K.mod(m)));
const speed = (...rules) => { const a = K.actor("Orc Warrior"); rules.forEach((r, i) => H.own(a, "feature", `HB S${i}`, { rules: [H.rule("stats", { stat: "speed", ...r })] })); const p = SP.speedModParts(a, 6); return [SP.applySpeedMods(a, 6), p]; };
const sp = (...r) => speed(...r)[0];

console.log("--- 19, 20: a Speed that is set, and limits");
const set = n => ({ amount: n, countsAs: "setTo" }), cap = n => ({ amount: n, countsAs: "atMost" }), up = n => ({ amount: n, countsAs: "increase" }), half = set("floor(speed/2)");
check("Speed 6 becomes 10, and 3", sp(set(10)) === 10 && sp(set(3)) === 3, [sp(set(10)), sp(set(3))]);
check("it takes the place of the increases; reductions, halving and limits still apply", sp(set(8), up(2)) === 8 && sp(set(8), up(-2)) === 6 && sp(set(8), half) === 4 && sp(set(8), cap(5)) === 5, [sp(set(8), up(2)), sp(set(8), up(-2)), sp(set(8), half), sp(set(8), cap(5))]);
check("of two set, and of two limits, the lower", sp(set(8), set(4)) === 4 && sp(cap(5), cap(3)) === 3 && sp(cap(9)) === 6, [sp(set(8), set(4)), sp(cap(5), cap(3)), sp(cap(9))]);
check("set to 0, nothing raises it", sp(set(0), up(3)) === 0);
check("Hindered twice halves once; with +2: 4", sp(half, half) === 3 && sp(half, up(2)) === 4);
check("the breakdown: only what counts", JSON.stringify(speed(up(2), set(8), up(-1))[1].map(p => p.set ?? p.delta)) === "[8,-1]", speed(up(2), set(8), up(-1))[1]);

console.log("--- 17: two costs of one Action");
{
  const a = K.actor("Kaela (level 1)"), act = H.own(a, "action", "HB Lash", { traits: ["strike"], versions: [{ ap: 3 }] });
  const cost = n => H.own(a, "feature", `HB Cheap ${n}`, { rules: [H.rule("changesAction", { what: "apCost", toAp: n, when: ["action:trait:strike"] })] });
  cost(2); cost(1); cost(2); check("the lowest", HK.effectiveAp(a, act, { ap: 3 }) === 1, HK.effectiveAp(a, act, { ap: 3 }));
}

console.log("--- 18: the same effect from two creatures, about its origin");
{
  const me = K.actor("Kaela (level 1)"), a = K.actor("Orc Warrior"), b = K.actor("Goblin Sneak"), c = K.actor("Durgan (level 1)"); K.stage([me, 0, 0], [a, 1, 0], [b, 2, 0], [c, 3, 0]);
  const fx = H.effect("HB Rattled", [H.rule("limits", { cantReactToOrigin: true }), H.rule("rolls", { whoseRolls: "theirs", when: ["target:is:origin"], boonsAndBanes: { banes: 1 } }), H.rule("rolls", { whoseRolls: "theirs", when: [{ not: "action:targets:origin" }], boonsAndBanes: { banes: 1 } }),
    H.rule("stats", { stat: "defense", defense: "armor", amount: -1, countsAs: "bonus" })], { ends: { duration: { until: "rounds", rounds: 2 } } });
  await H.put(me, fx, a); await H.put(me, fx, b);
  const no = x => CR.reactionsOffVs(me, x.uuid), banes = (...t) => E.modifierList(me, new Set(["strike", "__action"]), t).filter(m => m.match && /^HB/.test(m.name)).reduce((n, m) => n + m.banes, 0);
  check("both are kept, and neither is drawn off", me.effects.size === 2 && !RQ.shadowed(me).size, [me.effects.size]);
  check("no Reactions against either; against a third, yes", no(a) && no(b) && !no(c));
  check("a roll against one of them: 1 Bane for it, 1 for the other's \"not against me\"", banes(a) === 2 && banes(b) === 2, [banes(a), banes(b)]);
  check("a roll against neither: the same rule once", banes(c) === 1, banes(c));
  check("its other rule (-1 AD) counts once", D.defenseBonus(me, "armor", new Set()).total === -1, D.defenseBonus(me, "armor", new Set()));
  await H.put(me, fx, a); check("again from the same one: still one of its", me.effects.size === 2);
  const d = K.actor("Durgan (level 1)"); await K.give(d, "Daunted", { origin: a }); await K.give(d, "Daunted", { origin: b });
  check("a Condition with a source: one source at a time", d.effects.filter(e => /^Daunted/.test(e.name)).length === 1);
}

console.log("--- 12: dealing and taking damage");
{
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([me, 0, 0], [orc, 1, 0]);
  const gives = H.effect("HB Marked", []), taken = H.effect("HB Angry", []);
  const rule = (e, who) => H.rule("atMoment", { moment: "damage", does: "givesEffect", when: [who], effect: { uuid: e.uuid } });
  H.own(me, "feature", "HB Deals", { rules: [rule(gives, "user:is:self")] }); H.own(me, "feature", "HB Takes", { rules: [rule(taken, "target:is:self")] });
  const goes = (s, t) => TR.matchingTriggers(s, t, [{ sub: "Fi", total: 3, pool: "B" }]).map(x => x.source).join() || "nothing";
  check("to the orc: deals", goes(me, orc) === "HB Deals", goes(me, orc)); check("from the orc: takes", goes(orc, me) === "HB Takes", goes(orc, me));
  check("to herself: takes only", goes(me, me) === "HB Takes", goes(me, me)); check("with no creature behind it: takes", goes(null, me) === "HB Takes", goes(null, me));
  await TR.runDamageTriggers(null, me, me.token.uuid, [{ sub: "Fi", total: 3, pool: "B" }]); check("... and the Effect comes", me.effects.some(e => e.name === "HB Angry"), me.effects.map(e => e.name));
}

console.log("--- 15, 16: Shake Off, and the origin's DC");
{
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([me, 0, 0], [orc, 1, 0]);
  const webbed = H.effect("HB Webbed", [], { ends: { save: { attribute: "body", dc: "origin", rolled: "withShakeOff", onTier2: "nothing" } } });
  const dc = async o => { const e = await H.put(orc, webbed, o); const n = CR.shakenOf(e).dc; await e.delete(); return n; }, from = E.originInfo(me.uuid);
  check("an Action with Modifier 5: 16", await dc({ ...from, mod: 5, srcName: "Hex" }) === 16); check("no Action behind it: 13", await dc(from) === 13);
  const e = await H.put(orc, webbed, from), s = CR.shakenOf(e);
  check("what Shake Off rolls against it", s.attrs.join() === "body" && s.label === "HB Webbed" && !s.lingering, s);
  check("its Tiers: 1 nothing, 2 what it says, 3 ends", [1, 2, 3].map(t => IN.shakeOffResult(t, s)).join() === "none,none,ends" && IN.shakeOffResult(2, { ...s, onTier2: "ends" }) === "ends" && IN.shakeOffResult(2, { lingering: true }) === "half");
  check("an Effect that doesn't say so: not", CR.shakenOf(await H.put(orc, H.effect("HB Plain", []), me)) === null);
}

console.log("--- 11: a Defense isn't set to a number");
{
  const bad = { rules: [H.rule("stats", { stat: "defense", defense: "armor", amount: 15, countsAs: "setTo" })] }, a = K.actor("Kaela (level 1)"); H.own(a, "feature", "HB Fifteen", bad);
  check("the check refuses it, and it does nothing", /can't be set/.test(H.issues(bad, "feature").join()) && D.defenseBonus(a, "armor", new Set()).parts.every(p => !/^HB/.test(p.name)), H.issues(bad, "feature"));
}

console.log("--- 2: gear counts while it is worn or held");
{
  const a = K.actor("Kaela (level 1)"), rules = [H.rule("stats", { stat: "speed", amount: 1, countsAs: "increase" })], base = SP.applySpeedMods(a, 6), with_ = () => { a.prepare(); return SP.applySpeedMods(a, 6) - base; };
  const g = H.own(a, "gear", "HB Boots", { rules, use: "worn" }), was = with_(); await g.update({ "system.inUse": true }); const on = with_(); await g.update({ "system.quantity": 0 });
  check("carried: no; worn: yes; none left: no", was === 0 && on === 1 && with_() === 0, [was, on, with_()]);
  check("the check asks how it is used", /worn or held/.test(H.issues({ rules }, "gear").join()) && !H.issues({ rules, use: "held" }, "gear").length, H.issues({ rules }, "gear"));
  const hands = C.handsUsed(a), t = H.own(a, "gear", "HB Torch", { use: "held", inUse: true }); check("a held one takes a hand", C.handsUsed(a) === hands + 1);
  check("Release offers it, and puts it away", HA.releaseOptions(a).some(o => o.label === "Put away HB Torch") && await HA.applyRelease(a, `drop:${t.id}`) && t.system.inUse === false && C.handsUsed(a) === hands);
  const m = INV.gearMenuModel(t).groups[0][0]; check("its Where menu", m.label === "Hold it" && m.key === `place:${t.id}:held` && LO.gearWhere(t) === "carried", m);
  check("the row has the button only when it can be used", /inv-row g u/.test(INV.inventoryHtml(a)) && (H.own(a, "gear", "HB Rope", {}), (INV.inventoryHtml(a).match(/inv-row g u/g) ?? []).length === 2));
}

console.log("--- 14: rounds outside an encounter, 10 seconds each");
{
  check("the rounds that pass, from when it began", [[10, 10, 0], [9, 9, 0], [14, 5, 4], [13, 4, 4], [3600, 3600, 0], [5, -5, 0]].map(x => E.roundsPassed(...x, 10)).join() === "1,0,1,0,360,0", [[10, 10, 0], [9, 9, 0], [14, 5, 4], [13, 4, 4], [3600, 3600, 0], [5, -5, 0]].map(x => E.roundsPassed(...x, 10)));
  check("Fading: its value goes down by 1 a round, then it ends", JSON.stringify([2, 3].map(n => E.passRounds({ value: 3, duration: { until: "fading" } }, n))) === '[{"step":"tick","rem":1},{"step":"end"}]');
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([me, 0, 0], [orc, 1, 0]); game.combat = null; game.time ??= {}; game.time.worldTime = 1000;
  const fx = (n, d) => H.effect(n, [], { ends: { duration: d } }), left = n => { const e = orc.effects.find(x => x.name.startsWith(n)); return e ? e.getFlag("twod12", "remaining") : "gone"; };
  await H.put(orc, fx("HB Three", { until: "rounds", rounds: 3 }), me); await H.put(orc, fx("HB Turn", { until: "endOfTurn" }), me); await H.put(orc, fx("HB Fight", { until: "endOfEncounter" }), me);
  const move = async s => { game.time.worldTime += s; await E.clockRounds(game.time.worldTime, s); };
  await move(6); check("6 seconds: nothing", left("HB Three") === 3 && left("HB Turn") !== "gone", left("HB Three"));
  await move(4); check("10 seconds: 1 round; the EoT one ends; the encounter's stays", left("HB Three") === 2 && left("HB Turn") === "gone" && left("HB Fight") !== "gone", [left("HB Three"), left("HB Turn")]);
  const c = await fight(K, [me, orc]); await move(10); check("in an encounter the clock takes nothing", left("HB Three") === 2);
  const turns = []; for (let i = 0; i < 4 && left("HB Three") !== "gone"; i++) { await endTurn(c); turns.push(left("HB Three")); }
  check("when Initiative is rolled, what is left counts at its origin's turns: Kaela's first, then her second", turns.join() === "1,1,gone", turns);
}
done();
