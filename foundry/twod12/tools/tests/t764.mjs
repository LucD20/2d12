// Run with: node tools/tests/run.mjs t764 (build the packs first)
// v0.1.21 (the rulebook audit; Chapter 2, The End of Your Turn): the Check, the damage, the EoT Effects, the AP, in that order, and what they give lasts
// (R1-006); a Slowed with a time of its own stays (F1-005), two without end together (R2-008); the most AP of a Grunt (X1-007); an Effect that ends with
// its origin's turn (F2-002, Feint's Critical).
import { orderTable } from "./_order-table.mjs";
const log = [];
const T = await import("../../module/turnend.mjs");
const L = await orderTable(), { K, E, R, C, table, now, until, item, put, say, done, names, pause } = L;
const S = await K.mod("fxsheet"), RQ = await K.mod("rulequery"), CO = await K.mod("conditions"); CO.registerConditionRules();
const eot = (name = "Lab Turn") => item(name, { ends: { duration: { until: "endOfTurn" } } });
const four = { A: ["pc", 20], x: ["foe", 18], B: ["pc", 15], y: ["foe", 10] };
const has = (c, n) => names(c.actor).some(x => x.startsWith(n)), slow = K.item("Slowed", "conditions");

console.log("--- the order");
{
  const prior = {}, wait = (n, ms) => async () => { await pause(ms); log.push(n); };
  await Promise.all([T.atTurnEnd(prior, "rounds", wait("rounds", 0)), T.atTurnEnd(prior, "ap", wait("ap", 0)), T.atTurnEnd(prior, "effects", wait("effects", 5)), T.atTurnEnd(prior, "damage", wait("damage", 10)), T.atTurnEnd(prior, "check", wait("check", 30))]);
  say("whatever order the rules give them in", log, ["check", "damage", "effects", "ap", "rounds"]);
  const p2 = {}; T.atTurnEnd(p2, "check", async () => { throw new Error("a rule that fails"); }).catch(() => {}); say("one that fails stops none", await T.atTurnEnd(p2, "ap", async () => "ap"), "ap");
}
{
  // a rule of the damage step that looks at the creature, and gives it an EoT Effect as a Hazardous Terrain does
  const t = await table(four), seen = {}, name = "Lab Vulnerable", vul = eot(name);
  await put(t.A.actor, vul, { origin: t.x.actor }); await put(t.A.actor, slow, { origin: t.x.actor, over: { value: 1 } });
  const old = t.A.actor.effects.find(e => e.name === name).id;
  const id = Hooks.on("combatTurnChange", (c, prior) => { if (T.turnEnder(c, prior)?.id !== t.A.id) return;
    T.atTurnEnd(prior, "damage", async () => { seen.damage = [t.A.actor.effects.has(old), t.A.getFlag("twod12", "apRegained") ?? ""]; await put(t.A.actor, vul, { origin: t.x.actor }); });
    T.atTurnEnd(prior, "ap", async () => { seen.ap = [t.A.actor.effects.has(old)]; }); });
  await t.c.nextTurn(); Hooks.off("combatTurnChange", id);
  say("in the damage step its EoT Effect is still on, its AP not back", seen.damage, [true, ""]);
  say("the AP come back once it is gone", [seen.ap, C.getAP(t.A)], [[false], 3]);
  say("the same Effect gained in that step stays", names(t.A.actor).filter(n => n === name), [name]);
  await until(t.c, "A"); say("through its next turn", has(t.A, name), true);
  await t.c.nextTurn(); say("and ends with it", has(t.A, name), false);
}
{
  // a Check that takes its time: the next turn begins, then the steps go on
  const t = await table(four); await put(t.A.actor, eot(), {}); let over; const slowCheck = new Promise(r => { over = r; });
  const id = Hooks.on("combatTurnChange", (c, prior) => { if (T.turnEnder(c, prior)?.id === t.A.id) T.atTurnEnd(prior, "check", () => slowCheck); });
  await t.c.nextTurn(); say("while a Check waits, nothing after it", [has(t.A, "Lab Turn"), t.A.getFlag("twod12", "apRegained") ?? ""], [true, ""]);
  await pause(2100); say("the next turn has begun all the same", t.x.getFlag("twod12", "apTurn"), `1:${t.x.id}`);
  over(); await pause(60); Hooks.off("combatTurnChange", id);
  say("then the rest", [has(t.A, "Lab Turn"), t.A.getFlag("twod12", "apRegained")], [false, `1:${t.A.id}`]);
}

console.log("--- Slowed");
{
  const t = await table(four); await put(t.A.actor, slow, { origin: t.x.actor, over: { value: 1, duration: { until: "rounds", rounds: 2 } } });
  await t.c.nextTurn(); const one = [C.getAP(t.A), has(t.A, "Slowed")]; await until(t.c, "A"); await t.c.nextTurn();
  say("Slowed 1 (2 rounds), given in A's slot: 1 AP at each regain", [one, C.getAP(t.A)], [[3, true], 3]);
  await until(t.c, "A"); await t.c.nextTurn(); await until(t.c, "A"); await t.c.nextTurn(); say("until its rounds are over", [C.getAP(t.A), has(t.A, "Slowed")], [4, false]);
}
{
  const t = await table(four); await put(t.A.actor, slow, { origin: t.x.actor, over: { value: 2 } }); await put(t.A.actor, slow, { origin: t.y.actor, over: { value: 1 } });
  await put(t.B.actor, slow, { origin: t.x.actor, over: { value: 1 } }); await put(t.B.actor, slow, { origin: t.y.actor, over: { value: 1 } });
  await t.c.nextTurn(); say("Slowed 2 and Slowed 1: 2 AP once, both gone", [C.getAP(t.A), has(t.A, "Slowed")], [2, false]);
  await put(t.x.actor, slow, { origin: t.A.actor, over: { value: 1 } }); await put(t.x.actor, slow, { origin: t.A.actor, over: { value: 1, duration: { until: "rounds", rounds: 2 } } });
  say("a Slowed with no time of its own doesn't cover one of 2 rounds", t.x.actor.effects.filter(e => e.name.startsWith("Slowed")).map(e => e.getFlag("twod12", "duration").until), ["rounds"]);
  await until(t.c, "y"); say("two Slowed 1: 1 AP once, both gone", [C.getAP(t.B), has(t.B, "Slowed")], [3, false]);
}

console.log("--- the most AP");
{
  const t = await table(four); t.x.actor.system.apPerTurn = 3; await C.setAP(t.x, 3, "test", { quiet: true });
  await C.setAP(t.x, 4, "gains 1 AP", { quiet: true }); const full = C.getAP(t.x); await C.setAP(t.x, 1, "spends 2", { quiet: true }); await C.setAP(t.x, 2, "gains 1 AP", { quiet: true });
  say("a creature that regains 3: no fourth, but one it spent", [C.apMax(t.x), full, C.getAP(t.x)], [3, 3, 2]);
}

console.log("--- until the end of its origin's turn");
{
  const e = { duration: { until: "endOfOriginTurn" } };
  say("kept, said, listed", [R.normEnds(e), R.endsSentence(e, { originName: "Durgan" }), R.endsSummaries(e).duration, K.TWOD12.durationTypes.endOfOriginTurn], [e, "Lasts until the end of Durgan's turn.", "Origin's EoT", "End of its origin's turn"]);
  say("Feinted (Critical) uses it", K.item("Feinted (Critical)").system.ends.duration.until, "endOfOriginTurn");
}
const feinted = K.item("Feinted (Critical)");
{
  const t = await table(four); await put(t.x.actor, feinted, { origin: t.A.actor }); say("on the target", has(t.x, "Feinted"), true);
  say("it ends with the encounter too", RQ.endsWithEncounter(t.x.actor.effects.find(e => e.name.startsWith("Feinted"))), true);
  await t.c.nextTurn(); say("over when the feinter's turn ends, before the target's own", [now(t.c), has(t.x, "Feinted")], ["1:x", false]);
}
{
  const t = await table(four); await until(t.c, "x"); await put(t.y.actor, feinted, { origin: t.B.actor });
  await t.c.nextTurn(); say("given in another's turn: that one's end leaves it", [now(t.c), has(t.y, "Feinted")], ["1:B", true]);
  await t.c.nextTurn(); say("its origin's ends it", has(t.y, "Feinted"), false);
}
{
  const t = await table(four); await put(t.x.actor, feinted, { origin: t.A.actor }); await C.performSwap(t.c, t.A.id, t.B.id); await pause(40);
  await t.c.nextTurn(); say("the feinter swapped away: its turn is still to end", [now(t.c), has(t.x, "Feinted")], ["1:x", true]);
  await until(t.c, "y"); say("it ends with it", has(t.x, "Feinted"), false);
}
{
  const t = await table(four); await put(t.y.actor, feinted, { origin: t.A.actor }); t.A.defeated = true; await t.c.nextTurn();
  say("the feinter is Defeated: over with the turn that ends", has(t.y, "Feinted"), false);
}
done();
