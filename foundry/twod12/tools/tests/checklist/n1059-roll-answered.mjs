// foundry/tested-by-code.md, n1059-roll-answered (v0.1.70): Swing and a Miss deals its damage by itself, and Follow-Through adds 1 + the Escalation. On the
// whole system started (_x-d.mjs): the real roll windows, the damage card, and a player's client that doesn't own the creature.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, AU = await K.mod("automation"), FR = await K.mod("fxrules"), FM = await K.mod("formula");
const esc = a => Number(a.system.escalation), feature = async (a, name) => { if (!await K.learn(a, name, "feature")) throw new Error(`no Feature ${name}`); };
const cardsOf = r => r.msgs.filter(m => m.getFlag(F, "ccDmg") && !m.getFlag(F, "action")).map(m => { const s = m.getFlag(F, "ccDmg"), c = s.groups[0].comps[0]; return { on: s.rows.map(x => x.name).join(), die: String(c.formula).replace(/\s/g, ""), pool: c.pool, sub: c.sub }; });
const swing = async (who, name, tier) => { await game.combat.combatant.setFlag(F, "ap", 4); await who.unsetFlag(F, "usage"); return T.use(who, name, w => T.roll(w, tier)); };
const fresh = async (from = 2) => { const si = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"); await feature(si, "Swing and a Miss"); await T.fight([orc, 3, 2], [si, 2, 2]); await si.update({ "system.escalation": from }); T.aim(orc, si); return { si, orc }; };

console.log("--- 1. an enemy's miss");
{
  const { si, orc } = await fresh();
  const hit = await swing(orc, "Basic Attack", 2); check("a Tier 2: nothing", esc(si) === 2 && !cardsOf(hit).length, [esc(si), cardsOf(hit)]);
  const miss = await swing(orc, "Basic Attack", 1), c = cardsOf(miss);
  check("a Tier 1: the Escalation rises first, 2 to 3", esc(si) === 3, esc(si));
  check("then the orc takes [R] 1d6 Ps, the die of the new Escalation", c.length === 1 && c[0].on === orc.name && c[0].die === "1d6" && c[0].pool === "M" && c[0].sub === "Ps", c);
  const again = await swing(orc, "Basic Attack", 1); check("once an encounter, both", esc(si) === 3 && !cardsOf(again).length, [esc(si), cardsOf(again)]);
}
console.log("--- 2. at Escalation 6");
{
  const { si, orc } = await fresh(6), miss = await swing(orc, "Basic Attack", 1), c = cardsOf(miss);
  check("the damage is still dealt, 1d12", esc(si) === 6 && c.length === 1 && c[0].die === "1d12", [esc(si), c]);
  await si.update({ "system.escalation": 4 }); const next = await swing(orc, "Basic Attack", 1);
  check("the raise wasn't used up at 6; the damage was", esc(si) === 5 && !cardsOf(next).length, [esc(si), cardsOf(next)]);
}
console.log("--- 3. a player who doesn't own the creature");
{
  const { si, orc } = await fresh(), sent = [], emit = game.socket.emit; game.socket.emit = (ch, d) => { sent.push(d); };
  Object.defineProperty(si, "isOwner", { configurable: true, value: false });
  const use = { traits: ["strike", "weapon"] }; await AU.answerRoll(si, orc, { side: "enemy", tier: 1, use });
  delete si.isOwner; game.socket.emit = emit; const d = sent.find(x => x.type === "answerRoll");
  check("nothing is written here: the GM is asked, once", sent.length === 1 && d?.actorUuid === si.uuid && d.userUuid === orc.uuid && d.keys.length === 1 && esc(si) === 2, sent);
  const n = await AU.answerNow(si, orc, d); check("the GM raises it, then rolls the damage", esc(si) === 3 && n === 1, [esc(si), n]);
  check("asked again: nothing", !await AU.answerNow(si, orc, d) && esc(si) === 3, esc(si));
}
{
  const { si, orc } = await fresh(), roll = { side: "enemy", tier: 1, use: { traits: ["strike", "weapon"] } }, n = await Promise.all([AU.answerRoll(si, orc, roll), AU.answerRoll(si, orc, roll)]);
  check("two misses at the same moment: dealt once, raised once", n.reduce((a, x) => a + (x ?? 0), 0) === 1 && esc(si) === 3, [n, esc(si)]);
}
{
  const { si, orc } = await fresh(), was = game.settings.get(F, "autoApplyDamage"); await game.settings.set(F, "autoApplyDamage", true);
  await swing(orc, "Basic Attack", 1); await T.pause(60); await game.settings.set(F, "autoApplyDamage", was);
  const log = (await K.mod("enclog")).logOf(game.combat).map(e => e.k), a = log.indexOf("act"), d = log.indexOf("dmg");
  check("applied by itself, the damage is in the Encounter Log after the Attack", a >= 0 && d > a, log);
}
console.log("--- 4. Follow-Through: 1 + the Escalation, on the Attack's own damage");
const A = await K.mod("actions");
for (const [e, more] of [[1, "2"], [3, "4"], [6, "7"]]) {
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"); await T.fight([th, 2, 2], [orc, 3, 2]); T.aim(th, orc);
  await swing(th, "Trip", 2); await th.update({ "system.escalation": e });
  const r = await swing(th, "Basic Attack", 2), i = await A.damageInput(r.msgs.find(m => m.getFlag(F, "action"))), got = Object.values(i.parts).flat().filter(p => p.name === "Follow-Through (Boon)").map(p => p.t).join();
  check(`Escalation ${e}: ${more} more`, got === more, got);
}
console.log("--- 5. the writing");
{
  const rule = { ruleType: "atMoment", moment: "actionRoll", does: "damage", dice: "1dE", pool: "M", subtype: "Ps", givesTo: "user", when: ["user:enemy", "target:is:self"] };
  check("the rule is written right; without target:is:self it is refused", !FR.ruleIssues(rule).length && FR.ruleIssues({ ...rule, when: ["user:enemy"] }).length > 0, [FR.ruleIssues(rule), FR.ruleIssues({ ...rule, when: ["user:enemy"] })]);
  check("givesTo user stays here alone", FR.normRule(rule).givesTo === "user" && FR.normRule({ ...rule, moment: "actionUse" }).givesTo === undefined, FR.normRule(rule));
  const X = await K.mod("fxlines"), l = X.lineOf("atMoment", "givesTo"), { givesTo, ...bare } = rule, added = { ...bare, ...l.seed(bare) };
  check("the editor's line writes it, says it, and is offered here alone", added.givesTo === "user" && FR.normRule(added).givesTo === "user" && l.applies(bare) && !l.applies({ ...bare, moment: "actionUse" }) && /creature that rolled/.test(l.words(added)), [added, l.words(added)]);
  check("dE never explodes, and a creature with no Escalation rolls a d4", !FM.diceText("1dE!", {}).ok && FM.diceText("2dE", { origin: { escalation: 0 } }).value === "2d4", FM.diceText("1dE!", {}));
}
done(); process.exit();
