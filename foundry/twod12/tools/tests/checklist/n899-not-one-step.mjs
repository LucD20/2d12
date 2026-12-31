// foundry/to-test.md, n899-not-one-step (v0.0.899): "The Pyre Guard: a movement that stops, burning pitch".
// Setup: In combat, put Tirza (level 1) 2 squares from a Pyre Guard.
// Do: Advance her 4 squares past it and use Not One Step, with a Spear Thrust of Tier 1 or 2.
// Expect: Nothing more happens: Tirza keeps her square and the movement she has left.
// Do: Do it again on later turns until the Spear Thrust lands a Tier 3.
// Expect: She goes back to the square where Not One Step came. The chat says "Tirza's movement is disrupted by Not One Step: it ends here". She has
// no movement left (a new Advance costs AP).
// Do: Have the Guard hit Thaugrim (level 1) with Pitch Pot until a Tier 3.
// Expect: It also puts Lingering [V] 1d4 Fi (Bo/In) on him.
// Do: Do that with Anoint in Ash's Ash Catches already on him.
// Expect: The two Fire Lingerings shouldn't both run: note whether they do.
// (Since v0.1.20 the card is an Interrupt, "an enemy within 2 squares of the guard would move": the square is the last one within 2 that she was about to leave.)
import { npcKit, check, note, pause, until, done } from "./_x-e.mjs";
const K = await npcKit();
const pg = K.actor("Pyre Guard"), tz = K.actor("Tirza (level 1)"), th = K.actor("Thaugrim (level 1)"), aco = K.actor("Ash Acolyte");
await K.start([tz, 4, 5], [pg, 4, 7], [th, 9, 12], [aco, 9, 14]);
const f = k => Number(K.flag(tz, k)) || 0, at = () => `${tz.token.col},${tz.token.row}`, speed = tz.system.moveSpeed ?? tz.system.speed;

/** On a turn of hers, from 2 squares away, Tirza Advances 4 squares along the row: she leaves (4, 5) and (5, 5), within 2 of the Guard, then (6, 5) and (7, 5), which aren't. */
async function walk(tier) {
  await tz.token.update({ x: 400, y: 500 }, { twod12Move: "undo" }); K.ash.turnOf(tz); game.combat.round += 1; await K.fresh(tz, pg);
  await game.combat.combatants.find(c => c.actor === tz).update({ "flags.twod12.moveLeft": 0, "flags.twod12.freeMove": 0 });
  const n = K.messages.length, why = await K.drag(tz, [[4, 5], [8, 5]]);
  const st = await until(() => K.live()[0], 1500), row = st?.rows.find(r => r.itemName === "Not One Step");
  const out = { why, offered: !!row && row.actorUuid === pg.uuid && row.kind === "interrupt", before: { at: at(), left: f("moveLeft"), ap: f("ap") } };
  K.ash.tier = tier;
  const thrust = () => K.messages.slice(n).find(m => K.ccOf(m)?.name === "Spear Thrust");
  if (row) { K.rxClick(st, "rxUse", row.i); await until(thrust, 1500); }
  const spear = thrust(); if (K.ccOf(spear)?.hasDamage) await K.applyAll(await K.rollDamage(spear));   // the stack waits for that damage
  await until(() => !K.live().length, 1500); await pause(100); K.ash.tier = 0;
  const said = K.messages.slice(n);
  return { ...out, tier: K.ccOf(spear)?.rows?.[0]?.tier, vs: K.ccOf(spear)?.rows?.[0]?.name, after: { at: at(), left: f("moveLeft"), ap: f("ap") }, line: said.map(m => K.text(m.content)).find(t => /movement is disrupted by/.test(t)) ?? "" };
}
note("older than the code: since v0.1.20 Not One Step is an Interrupt (\"an enemy within 2 squares of the guard would move\"), not an answer to a movement already made; the square is the last one within 2 that she left");
const same = r => JSON.stringify(r.before) === JSON.stringify(r.after);

// ---- 1: Tier 1, Tier 2
const one = await walk(1), two = await walk(2);
check("she Advances 4 squares for 1 AP, and Not One Step is offered to the Guard", one.why === "" && one.offered && one.before.at === "8,5" && one.before.ap === 3 && one.before.left === speed - 4, one);
check("used, the Guard's Spear Thrust is rolled against Tirza", one.tier === 1 && /Tirza/.test(one.vs ?? "") && two.offered && two.tier === 2, { one, two });
check("on a Tier 1 she keeps her square, and no line says otherwise", one.after.at === "8,5" && !one.line, one);
check("on a Tier 2 too", two.after.at === "8,5" && !two.line, two);
check("and she keeps the movement she has left, and her AP", same(one) && same(two) && speed - 4 > 0, { one, two });

// ---- 2: Tier 3
const three = await walk(3);
check("on a Tier 3 she goes back to the last square within 2 of the Guard that she was leaving, 3 squares behind", three.tier === 3 && three.before.at === "8,5" && three.after.at === "5,5", three);
check('the chat says "Tirza\'s movement is disrupted by Not One Step: it ends here."', three.line.replace(/ (?='s)/, "") === "Tirza's movement is disrupted by Not One Step: it ends here.", three.line);
check("she has no movement left", three.after.left === 0 && f("freeMove") === 0 && three.after.ap === 3, three);
for (const st of K.live()) for (const r of st.rows) if (r.state === "wait") await K.rxClick(st, "rxPass", r.i);
const why = await K.drag(tz, [[5, 5], [6, 5]]); await K.passAll();
check("moving again buys a new Advance, 1 AP", why === "" && f("ap") === 2 && f("moveLeft") === tz.system.moveSpeed - 1,   // the spear left her Bloodied: Speed −1 (v0.1.79)
  { why, ap: f("ap"), left: f("moveLeft") });

// ---- 3: Pitch Pot
const pot = async tier => { K.ash.turnOf(pg); await K.fresh(pg); const [m] = await K.act(pg, "Pitch Pot", [th], tier); await K.applyAll(await K.rollDamage(m)); await K.passAll(); };
await tz.token.update({ x: 2000, y: 2000 }, { twod12Move: "undo" }); await pg.token.update({ x: 900, y: 1000 }, { twod12Move: "undo" });
await pot(2);
check("Pitch Pot's Tier 2 puts nothing on Thaugrim", !K.fx(th, "Lingering"), th.effects.map(e => e.name));
await pot(3);
const ling = th.effects.filter(e => e.name.startsWith("Lingering")), l = ling[0]?.flags.twod12 ?? {}, burnRule = l.rules?.[0] ?? {};
check("its Tier 3 puts Lingering on him: [V] 1d4 Fire, ended by a Save with Body or Instinct", ling.length === 1 && ling[0].name === "Lingering [V] 1d4 Fi (Bo/In)" && burnRule.moment === "turnEnd" && burnRule.dice === "1d4" && burnRule.pool === "B" && burnRule.subtype === "Fi" && l.ends?.save?.attribute === "betterOfBodyInstinct", { fx: ling.map(e => e.name), rule: burnRule, ends: l.ends });
/** Thaugrim ends a turn: the Lingering damage cards it posts. */
const burn = async () => { K.ash.turnOf(th); const n = K.messages.length; await K.endTurn(); await pause(150); return K.messages.slice(n).filter(m => K.dmgOf(m)).map(m => K.dmgOf(m)); };
let cards = await burn();
check("it burns him for 1d4 Fire on Vigor when his turn ends", cards.length === 1 && cards[0].groups[0].comps.every(c => c.sub === "Fi" && c.pool === "B" && /1d4/.test(c.formula)), cards.map(c => [c.name, c.groups[0].comps]));

// ---- 4: with Ash Catches on him, given as the Acolyte's Anoint in Ash gives it: a Tier 1 Save, then Fire damage
await th.deleteEmbeddedDocuments("ActiveEffect", th.effects.map(e => e.id));
K.ash.turnOf(aco); await K.fresh(aco); await aco.token.update({ x: 900, y: 1100 }, { twod12Move: "undo" });
const [an] = await K.act(aco, "Anoint in Ash", [th], 2); await K.save(an, th, 1);
await pot(2);
check("Anoint in Ash, then the Guard's Fire: Thaugrim has Ash Catches", !!K.fx(th, "Ash Catches"), th.effects.map(e => e.name));
await pot(3);
const both = th.effects.map(e => e.name);
cards = await burn();
note(`on him: ${both.join(", ")}; his turn's end posts ${cards.length} burning card(s): ${cards.map(c => c.name).join(", ")}`);
check("the two Fire Lingerings don't both run: one burns him at his turn's end", both.filter(x => x === "Ash Catches" || x.startsWith("Lingering")).length === 1 && cards.length === 1, { both, cards: cards.map(c => [c.name, c.groups[0].comps.map(x => x.formula)]) });
done();
