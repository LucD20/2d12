// Run with: node tools/tests/run.mjs t796 (build the packs first)
// v0.1.41 (Lucas, 2026-12-31: "foundry shouldn't delete old conditions, but keep them in there by faded [...] so we also know its origin"): the same
// Condition from two creatures, or from two Actions of one, stays twice, each with its own giver and time; the one that doesn't apply is faint. And
// Feed on Misery on a spell with a Save, the cause of a raised Condition and of an @Boon button (a Zone's: t797).
import { ash, check, done } from "./checklist/_ash.mjs";
import { installStatuses } from "./checklist/_kit-chain.mjs";
const K = await ash(), A = K.ash; installStatuses();
const I = await K.mod("inline"), AX = await K.mod("actions"), E = await K.mod("effects"), RQ = await K.mod("rulequery"), H = await K.mod("helpally"), CB = await K.mod("combat"), MK = await K.mod("mark");
const Flat = globalThis.Roll; let turns = 0;
globalThis.Roll = class extends Flat { async evaluate() { A.face = 1 + (++turns % 2); return super.evaluate(); } };
const by = (a, actionName = "", traits = []) => ({ ...E.originInfo(a.uuid), cause: { actionName, tier: 2, ap: 1, traits } });
const on = (a, name) => [...a.effects].filter(e => e.name.startsWith(name)), faint = a => [...RQ.shadowed(a).keys()].map(id => a.effects.get(id));
const give = (a, name, value, rounds, origin) => E.createEffect(a, K.item(name, "conditions"), origin, { ...(value ? { value } : {}), duration: rounds ? { until: "rounds", rounds } : { until: "endOfEncounter" } });

console.log("--- the same Condition from two givers");
{
  const w = K.actor("Tirza (level 1)"), ally = K.actor("Ragde (level 1)"), foe = K.actor("Orc Warrior"); await A.fight(w, ally, foe);
  await give(foe, "Riled", 1, 2, by(w, "Hexing Stare", ["spell", "witch"]));
  await give(foe, "Riled", 1, 2, by(ally, "Demoralize"));
  check("an ally's equal Riled 1 leaves the Witch's: two, one faint", on(foe, "Riled").length === 2 && faint(foe).length === 1, on(foe, "Riled").map(e => e.origin));
  check("each knows who gave it", on(foe, "Riled").map(e => e.flags.twod12.cause.actionName).join() === "Hexing Stare,Demoralize" && on(foe, "Riled").filter(e => MK.isHexEffect(e.flags.twod12)).length === 1);
  await give(foe, "Riled", 1, 2, by(w, "Hexing Stare", ["spell", "witch"]));
  check("the same Action of the same creature renews its own, no pile", on(foe, "Riled").length === 2);
  await give(foe, "Riled", 1, 2, by(w, "Mind Needle", ["spell"]));
  check("another Action of the same creature is another one", on(foe, "Riled").length === 3 && faint(foe).length === 2);
  await give(foe, "Riled", 2, 1, by(ally, "Roar"));
  const strong = RQ.appliesOf(on(foe, "Riled"));
  check("a stronger one applies, the others wait", strong.name === "Riled 2" && faint(foe).length === 3);
  await strong.delete();
  check("it ends: one of the others applies", RQ.appliesOf(on(foe, "Riled")).name === "Riled 1" && faint(foe).length === 2);
}
{
  const a = K.actor("Tirza (level 1)"), b = K.actor("Ragde (level 1)"), foe = K.actor("Orc Warrior"); await A.fight(a, b, foe);
  await give(foe, "Vulnerable", 1, 1, by(a, "Feint"));
  await give(foe, "Grabbed", 0, 0, by(b, "Grab"));
  check("a Grab brings its own Vulnerable beside another creature's", on(foe, "Vulnerable").length === 2 && on(foe, "Vulnerable").some(e => e.flags.twod12.linkedTo), on(foe, "Vulnerable").map(e => e.flags.twod12.linkedTo));
  await give(foe, "Grabbed", 0, 0, by(a, "Grab"));
  check("a Condition with a source: the new one replaces it (Chapter 8)", on(foe, "Grabbed").length === 1 && on(foe, "Grabbed")[0].origin === a.uuid);
  await give(foe, "Grabbed", 0, 0, by(a, "Seizing Cut"));
  check("a second Action of the same holder: one hold, so letting go frees them", on(foe, "Grabbed").length === 1 && on(foe, "Grabbed")[0].flags.twod12.cause.actionName === "Seizing Cut");
  await give(foe, "Prone", 0, 0, by(a, "Trip")); await give(foe, "Prone", 0, 0, by(b, "Shove"));
  const two = on(foe, "Prone").length; await H.endCore(foe, "lowPosture");
  check("Prone twice; standing up ends both", two === 2 && !on(foe, "Prone").length);
}
{
  const a = K.actor("Tirza (level 1)"), b = K.actor("Ragde (level 1)"), foe = K.actor("Orc Warrior"); await A.fight(a, b, foe); A.turnOf(foe);
  const c = game.combat.combatants.find(x => x.actor === foe); await CB.setAP(c, 0, "test");
  await give(foe, "Dazed", 2, 0, by(a, "Smash")); await A.settle(); const first = on(foe, "Dazed").length;
  await give(foe, "Dazed", 1, 0, by(b, "Bash")); await A.settle();
  check("Dazed takes its AP at once: a weaker one from someone else takes nothing more", first === 1 && on(foe, "Dazed").length === 1 && on(foe, "Dazed")[0].flags.twod12.value === 2, on(foe, "Dazed").map(e => [e.name, e.flags.twod12.dazeRest]));
}

console.log("--- Feed on Misery on a spell with a Save");
const frays = async ({ hexes = [0], n = 2, twice = false } = {}) => {
  const w = K.actor("Tirza (level 1)"), foes = Array.from({ length: n }, () => K.actor("Ash Acolyte"));
  await K.learn(w, "Frays of Sleep"); await A.fight(w, ...foes); A.turnOf(w); await w.update({ "system.surge": 9 }); w.system.surge = 9;
  for (const k of hexes) await give(foes[k], "Riled", 1, 2, by(w, "Hexing Stare", ["spell", "witch"]));
  const out = [];
  for (let i = 0; i < (twice ? 2 : 1); i++) {
    A.target(...foes); const at = K.messages.length;
    await AX.useAction(w, K.own(w, "Frays of Sleep", "action"), {}); await A.settle();
    const m = A.since(at).find(x => x.flags?.twod12?.saveCard); if (!m) { out.push(null); continue; }
    m.flags.twod12.saveCard.cfg.dc = 60; await I.saveRollAll(m); await A.settle(); { const page = globalThis.document; globalThis.document = undefined; try { await I.saveDamage(m); await A.settle(); } finally { globalThis.document = page; } }   // no page: the first creature that can take it
    const d = m.flags.twod12.ccDmg; out.push(d.rows.map(r => (d.groups[r.g ?? 0].comps ?? []).map(c => `${c.label ?? ""}${c.formula}${c.pool}${c.sub}`)));
  }
  return { w, foes, out };
};
{
  const one = await frays(), rows = one.out[0]; console.log(JSON.stringify(rows));
  const fed = l => l.filter(x => /^Feed on Misery/.test(x));
  check("the hexed one takes 1d8! more, in the spell's pool and subtype; the other doesn't", fed(rows[0]).length === 1 && /1d8/.test(fed(rows[0])[0]) && fed(rows[0])[0].slice(-3) === rows[0][0].slice(-3) && !fed(rows[1]).length, rows);
  const both = (await frays({ hexes: [0, 1] })).out[0]; check("both hexed: one of them, not both", both.filter(l => fed(l).length).length === 1, both);
  check("no hex: nobody", !(await frays({ hexes: [] })).out[0].some(l => fed(l).length));
  const again = (await frays({ twice: true })).out; console.log(JSON.stringify(again));
  check("a second cast in the round: not again", again[1] && !again[1].some(l => fed(l).length), again);
}
{
  const w = K.actor("Tirza (level 1)"), t = K.actor("Ash Acolyte"), rows = [{ uuid: t.uuid, tier: 1, comps: [{ pool: "M", sub: "Ps", formula: "1d6" }] }];
  await give(t, "Riled", 1, 2, by(w, "Hexing Stare", ["witch"]));
  const cfg = { saveAction: true, actionTraits: ["spell"], actorUuid: w.uuid }, f = (c, r = rows) => I.saveExtras(w, c, r, () => t)[0].length;
  const own = { id: "x1", ruleType: "rolls", whoseRolls: "theirs", when: ["action:name:frays-of-sleep"], extraDamage: [{ dice: "1d6 + [Mod]", pool: "M", tiers: [1, 2, 3] }] };
  await w.createEmbeddedDocuments("ActiveEffect", [{ name: "Named", flags: { twod12: { slug: "named", rules: [own], ends: {} } } }]);
  const named = I.saveExtras(w, { ...cfg, source: "Frays of Sleep", mod: 2 }, rows, () => t)[0].find(b => b.effect === "Named");
  check("a rule that names the Action, with its Modifier", named?.dmg === "1d6 + 2" && f(cfg) === 1, named);
  check("a Save Action only, and only where it deals damage", f(cfg) === 1 && f({ ...cfg, saveAction: false }) === 0 && f(cfg, [{ ...rows[0], comps: [] }]) === 0 && f({ ...cfg, actionTraits: ["strike"] }) === 0);
}

console.log("--- what gave it, kept");
{
  const w = K.actor("Tirza (level 1)"), t = K.actor("Orc Warrior"); await A.fight(w, t);
  await give(t, "Riled", 1, 2, by(w, "Hexing Stare", ["spell", "witch"]));
  await I.applyConditionChip("@Condition[riled|add:1|max:3]{Riled}", { targets: [{ uuid: t.token.uuid, name: t.name }], actor: w }); await A.settle();
  check("a raised Condition is still the hex it was", on(t, "Riled").length === 1 && on(t, "Riled")[0].name === "Riled 2" && MK.isHexEffect(on(t, "Riled")[0].flags.twod12), on(t, "Riled").map(e => [e.name, e.flags.twod12.cause]));
  await E.applyBoonEffect(t, { n: -1, next: "roll" }, by(w, "Hexing Stare", ["spell", "witch"]));
  check("an @Boon button's Banes say what gave them", [...t.effects].at(-1).flags.twod12.cause.actionName === "Hexing Stare" && [...t.effects].at(-1).flags.twod12.cause.traits.includes("witch"));
}
done();
