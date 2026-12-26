// Run with: node tools/tests/run.mjs t652
// v0.0.971 (Lucas, 2026-12-24: "When this Action rolls: Tier 1 or 2: Give -> Effect to Target: tokenid"): an atMoment rule at actionRoll gives an Effect,
// to the roller against the target (aimUuid) or to the target; Follow-Through uses it.
import { check, done } from "./checklist/_kit.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim, actionOf } from "./checklist/_kit-chain.mjs";
const K = await winKit();
const R = await K.mod("fxrules"), AU = await K.mod("automation"), A = await K.mod("actions"), FL = await K.mod("fxlines");
const err = console.error, warn = console.warn;   // no canvas here: a Shove's or a Grab's movement can't draw, and its trace holds line numbers
for (const k of ["error", "warn"]) console[k] = (...a) => (/a Tier's movement/.test(String(a[0])) ? undefined : (k === "error" ? err : warn)(...a));
const FT = "Follow-Through (Boon)", names = a => a.effects.map(e => e.name), of = a => a.effects.find(e => e.name === FT);
const tick = () => new Promise(r => setTimeout(r, 5));

console.log("--- the rule");
const base = { ruleType: "atMoment", moment: "actionRoll", does: "givesEffect", effect: { uuid: "x", name: "Mark" }, when: ["user:is:self", { atMost: ["action:tier", 2] }] };
const say = o => R.sentence(R.normRule({ ...base, ...o }), { host: "feature" }).replace(/⟦\w:|⟧/g, "");
check("its sentence, to the roller against the target", say({ against: "target", oncePer: "turn" }) === "When they roll a Tier 1 or 2 on an Action: they gain Mark against that target, once a turn.", say({ against: "target", oncePer: "turn" }));
check("its sentence, to the target", say({ givesTo: "target" }) === "When they roll a Tier 1 or 2 on an Action: that creature gains Mark.", say({ givesTo: "target" }));
check("given to the target, it has no Against; after a use the target can gain it too (v0.1.8), at a turn's start not", R.normRule({ ...base, givesTo: "target", against: "target" }).against === undefined && R.normRule({ ...base, moment: "actionUse", givesTo: "target", against: "target" }).against === undefined && R.normRule({ ...base, moment: "actionUse", givesTo: "target" }).givesTo === "target" && R.normRule({ ...base, moment: "turnStart", givesTo: "target" }).givesTo === undefined);
check("no issue; without user:is:self, one", R.ruleIssues({ ...base, against: "target" }, { host: "feature" }).length === 0 && R.ruleIssues({ ...base, when: [{ atMost: ["action:tier", 2] }] }, { host: "feature" }).length === 1);
const keys = o => FL.TYPE_LINES.atMoment.filter(l => l.applies(R.normRule({ ...base, ...o }))).map(l => l.key).join();
check("the editor offers To and Against there, only To once the target gains it; at a use To; anyTarget when it asks of a target", keys({}) === "moment,does,givesTo,against,anyTarget,oncePer" && keys({ givesTo: "target" }) === "moment,does,givesTo,anyTarget,oncePer" && keys({ moment: "actionUse" }) === "moment,does,effectValue,givesTo,oncePer", [keys({}), keys({ givesTo: "target" }), keys({ moment: "actionUse" })]);

const scene = async () => {
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak");
  K.stage([th, 0, 0], [orc, 1, 0], [gob, 0, 1]);
  const c = K.combat(th, orc, gob); for (const x of c.combatants) await x.setFlag("twod12", "ap", 4);
  return { th, orc, gob, c };
};
const use = async (th, name, at, tier) => { aim(th, at); const r = await K.useWin(th, actionOf(th, name), w => { w.st.forceTier = tier; K.press(w, K.rollButtons(w)[0]); }); await tick(); return r.msgs.find(m => m.flags.twod12?.cc) ?? null; };

console.log("--- Follow-Through");
{
  const { th, orc, gob } = await scene();
  await use(th, "Trip", orc, 1);
  check("a Tier 1 gives nothing", !of(th));
  const msg = await use(th, "Trip", orc, 2);
  check("a Tier 2 gives it, against that orc, with its cause", of(th)?.flags.twod12.aimUuid === orc.uuid && of(th)?.flags.twod12.cause?.tier === 2 && of(th)?.flags.twod12.fromRoll === msg.id, of(th)?.flags.twod12);
  const said = game.messages.get(msg.id)?.flags.twod12.cc.tline.applied;
  check("a word beside the orc on the card", said?.["Orc Warrior"] === "Follow-Through", said);
  await use(th, "Shove", gob, 3);
  check("once a turn: a Shove on the goblin gives no second one", th.effects.filter(e => e.name === FT).length === 1 && of(th).flags.twod12.aimUuid === orc.uuid, names(th));
}
{
  const { th, orc, gob } = await scene(), msg = await use(th, "Trip", orc, 2), row = { actor: gob, uuid: gob.uuid, name: "Goblin Sneak", side: "enemy" };
  const item = actionOf(th, "Trip");
  await AU.applyRollMoments(th, item, [{ ...row, tier: 3 }], { traits: ["arms"], msg, again: true });
  check("the card retargeted to the goblin: the orc's goes, the goblin's comes", names(th).filter(n => n === FT).length === 1 && of(th).flags.twod12.aimUuid === gob.uuid, th.effects.map(e => e.flags.twod12.aimUuid));
  await AU.applyRollMoments(th, item, [{ ...row, tier: 1 }], { traits: ["arms"], msg, again: true });
  check("the new target only a Tier 1: none is left", !of(th));
  await AU.applyRollMoments(th, item, [{ ...row, tier: 2 }], { traits: ["arms"], msg: { id: "another" } });
  check("and the turn's use is free again", !!of(th));
}
{
  const { th, orc } = await scene();
  const tech = K.raw.actions.find(a => a.name === "Thwart Cut"); await K.learn(th, tech.name);
  await K.give(th, FT).catch(() => {});
  for (const e of [...th.effects]) await e.delete?.();
  const msg = await use(th, "Thwart Cut", orc, 2);
  if (msg) {
    const parts = Object.values((await A.damageInput(msg)).parts).flat().filter(p => p.name === FT).length;
    check("a Weapon Technique: its own damage has no 1d4!, and the Effect waits for the next one", parts === 0 && !!of(th) && !of(th).flags.twod12.ends?.theyUseAction?.inProgress, [parts, of(th)?.flags.twod12.ends]);
  } else console.log("NOTE Thwart Cut couldn't be used by Thaugrim here (its weapon)");
}
console.log("--- the target gains it, for a future card");
{
  const { th, orc, gob } = await scene(), item = actionOf(th, "Trip"), feat = th.itemTypes.feature.find(i => i.name === "Follow-Through");
  const fx = K.item("Rattled", "effects") ?? K.raw.effects.map(e => K.item(e.name, "effects")).find(e => !e.system.appliedToUser && !e.system.hasValue && !/Zone|Aura/.test(e.name));
  const own = K.item(FT, "effects");
  const rows = tiers => [[orc, "Orc Warrior"], [gob, "Goblin Sneak"]].map(([a, name], i) => ({ actor: a, uuid: a.uuid, name, tier: tiers[i], side: "enemy" }));
  await feat.update({ "system.rules": [{ id: "a", ruleType: "atMoment", moment: "actionRoll", does: "givesEffect", givesTo: "target", effect: { uuid: own.uuid, name: own.name }, when: ["user:is:self", { atMost: ["action:tier", 2] }] }] });
  const gave = await AU.applyRollMoments(th, item, rows([2, 3]), { traits: ["arms"], msg: { id: "m" } });
  check("only the creature that got the Tier gains it, even an Effect made for the user; the roller doesn't", names(orc).includes(FT) && !names(gob).includes(FT) && !names(th).includes(FT) && gave.map(g => g.to).join() === "Orc Warrior", [names(orc), names(gob), names(th)]);
  await AU.applyRollMoments(th, item, rows([1, 2]), { traits: ["arms"], msg: { id: "m2" } });
  check("two that got it: both", names(orc).includes(FT) && names(gob).includes(FT));
}

console.log("--- Hold the Hex extends when it is used");
{
  const t = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior"); K.stage([t, 0, 0], [orc, 3, 0]);
  for (const x of K.combat(t, orc).combatants) await x.setFlag("twod12", "ap", 4);
  const FX = await K.mod("effects"), fx = K.raw.effects.concat(K.raw.conditions ?? []).map(e => K.item(e.name, "effects")).find(e => e?.name === "Frays of Sleep (2 rounds)");
  await FX.createEffect(orc, fx, { actorUuid: t.uuid, round: 1, turn: 0, cause: { originUuid: t.uuid, actionName: "Frays of Sleep", traits: ["witch", "spell"], tier: 1 } });
  const e = [...orc.effects][0], left = () => Number(e.flags.twod12.remaining ?? e.flags.twod12.duration.rounds), was = left();
  aim(t, orc); await A.useAction(t, actionOf(t, "Hold the Hex")); await tick();
  check("no press: 1 more round", left() === was + 1 && e.flags.twod12.extension?.rounds === 1, [was, left(), e.flags.twod12.extension]);
}
done();
