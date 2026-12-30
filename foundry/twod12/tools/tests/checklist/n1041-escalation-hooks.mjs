// foundry/tested-by-code.md, n1041-escalation-hooks (v0.1.35): the four level 2 Features that raise your Escalation: Battle Rhythm and Coven's Due at a
// roll, Unchecked Power and Gates Thrown Wide after an Action. On the whole system started (_x-d.mjs): the real windows, Saves and damage.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, AF = await K.mod("affected"), FR = await K.mod("fxrules"), E = await K.mod("effects");
const esc = a => Number(a.system.escalation), feature = async (a, name) => { const i = await K.learn(a, name, "feature"); if (!i) throw new Error(`no Feature ${name}`); return i; };
const roll = (who, name, tier) => T.use(who, name, w => T.roll(w, tier));
const cardOf = r => r.msgs.find(m => m.getFlag(F, "action"));

console.log("--- 1. Battle Rhythm");
{
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"); await feature(th, "Battle Rhythm");
  await T.fight([th, 2, 2], [orc, 3, 2], [gob, 2, 3]); const e0 = esc(th);
  T.aim(th, orc); await roll(th, "Basic Attack", 3);
  check("a Tier 3 with no Follow-Through: nothing", esc(th) === e0, esc(th));
  await roll(th, "Trip", 2);
  check("a Trip's Tier 2 gives both Effects, and raises nothing", ["Follow-Through (Boon)", "Battle Rhythm (Ready)"].every(n => T.names(th).includes(n)) && esc(th) === e0, [T.names(th), esc(th)]);
  await game.combat.combatant.setFlag(F, "ap", 4); await roll(th, "Basic Attack", 2);
  check("the boosted Attack's Tier 2 raises it by 1", esc(th) === e0 + 1, [T.names(th), e0, esc(th)]);
}
{
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"); await feature(th, "Battle Rhythm");
  await T.fight([th, 2, 2], [orc, 3, 2], [gob, 2, 3]); const e0 = esc(th);
  T.aim(th, orc); await roll(th, "Trip", 2); await game.combat.combatant.setFlag(F, "ap", 4); T.aim(th, gob); await roll(th, "Basic Attack", 3);
  check("against another creature, Follow-Through is lost: nothing", esc(th) === e0, esc(th));
}

console.log("--- 2. Coven's Due");
{
  const ti = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte"); await feature(ti, "Coven's Due"); await T.fight([ti, 2, 2], [aco, 4, 2]);
  const e0 = esc(ti); T.aim(ti, aco); const cast = async (name, a, b) => { await game.combat.combatant.setFlag(F, "ap", 4); await ti.unsetFlag(F, "usage"); const r = await T.use(ti, name, w => T.roll(w)); return T.save(r.msgs.find(m => m.getFlag(F, "saveCard")), a, b); };
  const t0 = await cast("Crooked Step", 1, 2); check("a spell with no [Witch]: nothing", t0 === 1 && esc(ti) === e0, [t0, esc(ti)]);
  const t3 = await cast("Hexing Stare", 11, 11); check("a [Witch] spell, the enemy's Tier 3: nothing", t3 === 3 && esc(ti) === e0, [t3, esc(ti)]);
  const t1 = await cast("Hexing Stare", 1, 2); check("its Tier 1 raises it by 1", t1 === 1 && esc(ti) === e0 + 1, [t1, esc(ti)]);
  await cast("Hexing Stare", 1, 2); check("once an encounter", esc(ti) === e0 + 1, esc(ti));
}

console.log("--- 3. Unchecked Power");
const DM = await K.mod("damage"), land = (on, from, n = 3) => DM.applyToActor(on, { B: { l: n, n: 0 }, M: { l: 0, n: 0 } }, { announce: false, from });
{
  const ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"), ave = K.actor("Aveline (level 1)"); await feature(ka, "Unchecked Power");
  await T.fight([ka, 2, 2], [orc, 5, 2], [gob, 6, 2], [ave, 5, 3]); const e0 = esc(ka); T.aim(ka, orc);
  const cast = async () => { await game.combat.combatant.setFlag(F, "ap", 4); await ka.unsetFlag(F, "usage"); await ka.update({ "system.surge": 5 }); return cardOf(await roll(ka, "Fire Bolt", 2)); };
  const one = await cast(), from = m => ({ uuid: ka.uuid, strike: true, traits: ["spell"], msgId: m.id });
  await land(orc, from(one)); await land(orc, from(one)); await land(ave, from(one));
  check("one enemy, twice, and an ally: nothing", esc(ka) === e0, esc(ka));
  const two = await cast(); await land(gob, from(two)); check("the next use counts from none", esc(ka) === e0, esc(ka));
  await land(orc, { ...from(two), direct: false }); check("damage the spell only left isn't its own", esc(ka) === e0, esc(ka));
  await land(orc, from(two)); await T.pause(60); check("its second enemy raises it by 1", esc(ka) === e0 + 1, esc(ka));
}
{
  const ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); await feature(ka, "Unchecked Power"); await T.fight([ka, 2, 2], [orc, 5, 2]);
  const e0 = esc(ka), AU = await K.mod("automation"), bolt = K.own(ka, "Fire Bolt", "action"), mv = K.own(ka, "Basic Attack", "action"), on = await AU.raiseAfterUse(ka, mv, { traits: new Set(["strike"]), overcast: true });
  check("an Overcast that is no spell, and a spell with none: nothing", on === null && await AU.raiseAfterUse(ka, bolt, { traits: new Set(["spell"]), overcast: false }) === null && esc(ka) === e0, esc(ka));
  await AF.useStarted(ka, bolt, { traits: new Set(["spell"]), overcast: true }); check("a spell Overcast: by 1, as it is used", esc(ka) === e0 + 1, esc(ka));
}

console.log("--- 4. Gates Thrown Wide");
{
  const ra = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"); await feature(ra, "Gates Thrown Wide"); const learned = await K.learn(ra, "Stonebind Grit");
  await T.fight([ra, 2, 2], [orc, 5, 2], [gob, 6, 2]); const e0 = esc(ra), use = async () => AF.useStarted(ra, learned, { traits: learned.system.traits, paid: 1 });
  const hinder = (a, name = "Stonebind Grit") => E.createEffect(a, K.item("Hindered", "conditions"), { ...E.originInfo(ra.uuid), cause: { actionName: name, tier: 1, traits: ["spell"] } }, { duration: { until: "rounds", rounds: 1 } });
  await use(); await hinder(orc); await hinder(gob); await T.pause(60); check("an Earth spell with no Gate active: nothing", esc(ra) === e0, esc(ra));
  await E.createEffect(ra, K.item("Living Stone (Earth Gate)", "effects"), E.originInfo(ra.uuid));
  for (const a of [orc, gob]) for (const e of [...a.effects]) await e.delete();
  await use(); await hinder(orc); await T.pause(60); check("the Gate active, a Condition on one enemy: nothing", esc(ra) === e0, esc(ra));
  await AF.noteAffected({ by: ra.uuid, action: "Stonebind Grit", target: gob, how: "move" }); await T.pause(60); check("and a movement of another: by 1", esc(ra) === e0 + 1, esc(ra));
}
{
  const ra = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"); await feature(ra, "Gates Thrown Wide"); await T.fight([ra, 2, 2], [orc, 5, 2]);
  const e0 = esc(ra), ch = K.own(ra, "Channel Elements", "action");
  await AF.useStarted(ra, ch, { traits: ch.system.traits, paid: 0 }); check("the free opening: nothing", esc(ra) === e0, esc(ra));
  await AF.useStarted(ra, ch, { traits: ch.system.traits, paid: 1 }); check("Channel Elements for 1 AP: by 1", esc(ra) === e0 + 1, esc(ra));
}

console.log("--- 5. The words, and what the editor refuses");
const say = when => FR.plainText(FR.sentence(FR.normRule({ ruleType: "atMoment", moment: "actionUse", does: "raisesEscalation", when }), { host: "feature" }));
check("each new condition in words", /that was Overcast:/.test(say(["user:is:self", "action:overcast"])) && /that damaged 2 or more enemies:/.test(say(["user:is:self", { atLeast: ["action:damaged", 2] }])) && /that damaged, moved or gave a Condition to 2 or more enemies:/.test(say(["user:is:self", { atLeast: ["action:affected", 2] }])), say(["user:is:self", { atLeast: ["action:affected", 2] }]));
const gives = FR.ruleIssues({ ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Compendium.twod12.effects.Item.x", name: "X" }, when: ["user:is:self", { atLeast: ["action:damaged", 2] }] }, { host: "feature" });
check("the counts are read for the Escalation alone: an Effect given after an Action can't ask them", gives.length > 0, gives);
done(); process.exit();
