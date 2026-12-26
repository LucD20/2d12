// Run with: node tools/tests/run.mjs t713
// v0.1.FX (the Effects review, R17, M4, H3): "at the start of each of its turns / of each encounter, it gains Rage 3" gives 3. Only the Effect's name
// reached the giver, so it gave 1, "raised by 1" and "half its level" too. Through the readers combat.mjs and mark.mjs call.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { fight, endTurn, pause, until } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H, AU = await K.mod("automation"); await winKit();
const rage = H.effect("HB Rage", [], { hasValue: true, ends: R.normEnds({ duration: { until: "endOfEncounter" } }) }), brief = H.effect("HB Brief", [], { hasValue: true, ends: R.normEnds({ duration: { until: "rounds", rounds: 2 } }) }), plain = H.effect("HB Calm", []);
const J = JSON.stringify, ref = x => ({ uuid: x.uuid, name: x.name }), of = (a, x) => a.effects.filter(e => e.flags.twod12.effectUuid === x.uuid), values = (a, x) => of(a, x).map(e => e.flags.twod12.value ?? "none").join();
const three = { how: "raiseTo", amount: 3 }, own = m => (m === "turnStart" ? ["user:is:self"] : []);
/** A creature with these rules, in a fight that has started. */
const someone = async rules => {
  const a = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([a, 0, 0], [orc, 5, 0]);
  for (const r of rules) { const bad = R.ruleIssues(r, { host: "feature" }); if (bad.length) check(`the check accepts ${J(r)}`, false, bad); }
  H.own(a, "feature", "HB Rule", { rules });
  const c = await fight(K, [a, orc]); await pause(20); for (const e of [...of(a, rage), ...of(a, brief), ...of(a, plain)]) await e.delete();
  return { a, orc, c };
};
const START = { turnStart: a => AU.applyTurnStartEffects(a), encounterStart: a => AU.applyEncounterStartEffects(a) };

for (const m of ["turnStart", "encounterStart"]) for (const type of ["atMoment", "grants"]) {
  const mk = (fx, ev, extra = []) => H.rule(type, { moment: m, ...(type === "atMoment" ? { does: "givesEffect" } : {}), effect: ref(fx), ...(ev ? { effectValue: ev } : {}), ...(own(m).length + extra.length ? { when: [...own(m), ...extra] } : {}) });
  console.log(`--- ${type}, ${m}`);
  console.log(`  ${R.plainText(R.sentence(mk(rage, three)))} | ${R.plainText(R.sentence(mk(rage, { how: "raiseBy", amount: 1, max: 3 })))} | ${R.plainText(R.sentence(mk(rage, { how: "halfLevel" })))}`);
  const { a } = await someone([mk(rage, three)]);
  await START[m](a); check("a value of 3 is 3", values(a, rage) === "3", values(a, rage));
  await START[m](a); check("again: one Effect, still 3", values(a, rage) === "3", values(a, rage));
  const b = (await someone([mk(rage, { how: "raiseBy", amount: 1, max: 3 })])).a, got = [];
  for (let i = 0; i < 4; i++) { await START[m](b); got.push(values(b, rage)); }
  check("raised by 1, at most 3, four times: 1, 2, 3, 3", got.join(" ") === "1 2 3 3", got);
  const h = (await someone([mk(rage, { how: "halfLevel" })])).a; await h.update({ "system.level": 5 });
   await START[m](h);  check("half its level, at level 5: 3", values(h, rage) === "3", values(h, rage));
  const n = (await someone([mk(rage), mk(plain)])).a;
  await START[m](n); check("no value said: 1, as before; an Effect with none has none", values(n, rage) === "1" && values(n, plain) === "none", [values(n, rage), values(n, plain)]);
  const w = (await someone([mk(rage, three, ["self:bloodied"])])).a;
  await START[m](w); check("while Bloodied, and it isn't: nothing", !of(w, rage).length);
}

console.log("--- a turn's start renews it");
{
  (await K.mod("combat")).registerCombatHooks();
  const { a, c } = await someone([H.rule("atMoment", { moment: "turnStart", does: "givesEffect", effect: ref(brief), effectValue: three, when: ["user:is:self"] })]);
  await START.turnStart(a); const first = of(a, brief)[0];
  await endTurn(c); await endTurn(c); await until(() => of(a, brief)[0] !== first);   // the turn's own hook (combat.mjs)
  const now = of(a, brief);
  check("the next turn: a new one, 3, for 2 rounds", now.length === 1 && now[0] !== first && values(a, brief) === "3" && now[0].flags.twod12.remaining === 2, now.map(e => e.flags.twod12));
}
console.log("--- the Escalation reaches a rung");
{
  const { a } = await someone([H.rule("atMoment", { moment: "turnStart", does: "givesEffect", effect: ref(rage), effectValue: three, when: ["user:is:self", { atLeast: ["self:escalation", 2] }] })]);
  a.system.escalation = 1; await AU.applyReachedEffects(a); check("not yet", !of(a, rage).length);
  a.system.escalation = 2; const n = await AU.applyReachedEffects(a); check("reached: 3 at once", n === 1 && values(a, rage) === "3", [n, values(a, rage)]);
  check("it has it: not again", await AU.applyReachedEffects(a) === 0);
}
console.log("--- another creature's turn");
{
  const r = H.rule("atMoment", { moment: "turnStart", does: "givesEffect", effect: ref(rage), when: ["user:enemy"] }), a = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
  K.stage([a, 0, 0], [orc, 5, 0]); H.own(a, "feature", "HB Rule", { rules: [r] });
  await START.turnStart(a); check("\"when an enemy's turn starts\" doesn't run at its own (the check refuses that rule)", !of(a, rage).length && R.ruleIssues(r, { host: "feature" }).length > 0);
}
console.log("--- in the editor");
{
  const L = await K.mod("fxlines"), r = H.rule("atMoment", { moment: "turnStart", does: "givesEffect", effect: ref(rage), effectValue: { how: "halfLevel" }, when: ["user:is:self"] }), line = L.lineOf("atMoment", "effectValue");
  check("a value written in { } stays when the rule is changed there, with its words", L.tidyRule(structuredClone(r)).effectValue?.how === "halfLevel" && line.words(r) === "becomes half their level", [L.tidyRule(structuredClone(r)), line.words(r)]);
  const { effectValue, ...bare } = r;
  check("\"+ Add\" offers it after an Action only, as before", !L.partLines(bare).offered.includes(line) && L.partLines({ ...bare, moment: "actionUse" }).offered.includes(line));
}
done();
