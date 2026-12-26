// Run with: node tools/tests/run.mjs t714
// v0.1.3 (the Effects review, R18, M6, H14): "once an encounter" after an Action. The editor offers it beside "once a turn" and the sentence left it
// out; the reader asked "turn" only, so the rule ran after every Action. Where nothing keeps a "once", the editor doesn't offer it and the check says so.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { fight, endTurn, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H, AU = await K.mod("automation"), L = await K.mod("fxlines"); await winKit();
const flow = H.effect("HB Flow", [], { hasValue: true }), said = r => R.plainText(R.sentence(r));
const mk = (oncePer, o = {}) => H.rule("atMoment", { moment: "actionUse", does: "givesEffect", effect: { uuid: flow.uuid, name: flow.name }, effectValue: { how: "raiseBy", amount: 1 }, when: ["user:is:self", "action:trait:strike"], ...(oncePer ? { oncePer } : {}), ...o });
const strike = { name: "Slash", system: { traits: new Set(["melee", "strike"]), versions: [{ ap: 1 }] }, getFlag: () => undefined };
/** The value after each of four uses, two a turn; then after one in another encounter. */
const played = async oncePer => {
  const a = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([a, 0, 0], [orc, 1, 0]);
  H.own(a, "feature", "HB Rule", { rules: [mk(oncePer)] });
  const out = [], use = async () => { await AU.applyAfterActionMoments(a, strike, 1, { traits: ["melee", "strike"] }); out.push(a.effects.find(e => e.flags.twod12.effectUuid === flow.uuid)?.flags.twod12.value ?? 0); };
  let c = await fight(K, [a, orc]);
  await use(); await use(); await endTurn(c); await endTurn(c); await use(); await use();
  c = await fight(K, [a, orc]); await pause(5); await use();
  return out.join(" ");
};
for (const [once, want] of [["encounter", "1 1 1 1 2"], ["turn", "1 1 2 2 3"], ["", "1 2 3 4 5"]]) { const got = await played(once); check(`${once ? `once a${once === "turn" ? " turn" : "n encounter"}` : "every time"}: ${want}`, got === want, got); }
{
  const a = K.actor("Kaela (level 1)"); H.own(a, "feature", "HB Rule", { rules: [mk("encounter")] }); globalThis.game.combat = null;
  check("outside an encounter, a \"once\" waits", !(await AU.applyAfterActionMoments(a, strike, 1, { traits: ["strike"] })).length);
}
{
  const a = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), CD = await K.mod("ccdamage"); K.stage([a, 0, 0], [orc, 1, 0]); await fight(K, [a, orc]);
  H.own(a, "feature", "HB Burn", { rules: [H.rule("atMoment", { moment: "actionUse", does: "damage", dice: "2", pool: "B", subtype: "Fi", oncePer: "encounter", when: ["user:is:self"] })] });
  const dealt = []; for (let i = 0; i < 3; i++) dealt.push(await AU.applyAfterActionDamage(a, strike, 1, { traits: ["strike"] }));
  check("the damage it deals after an Action too: 1, 0, 0", dealt.join() === "1,0,0" && !!CD, dealt);
}
console.log("--- the words");
for (const once of ["encounter", "turn"]) { const r = mk(once); console.log(`  ${said(r)}\n  ${R.plainText(R.hoverCardText([r], {}, {}))}`); }
check("both sentences say it", /once an encounter/.test(said(mk("encounter"))) && /once an encounter/.test(R.plainText(R.hoverCardText([mk("encounter")], {}, {}))));
console.log("--- where nothing keeps it");
const at = (moment, o = {}) => H.rule("atMoment", { moment, does: "givesEffect", effect: { uuid: flow.uuid, name: flow.name }, oncePer: "turn", when: ["user:is:self"], ...o });
const refused = r => R.ruleIssues(r, { host: "feature" }).some(x => /nothing reads "once"/.test(x));
check("the check refuses it at a turn's start and an encounter's start", ["turnStart", "encounterStart"].every(m => refused(at(m))));
check("not after an Action, at a roll, at damage (v0.1.7) nor at a state change", !refused(at("damage")) && !refused(at("stateChange", { when: ["target:enemy"] })) && !refused(at("actionUse")) && !refused(at("actionRoll")));
check("nor for a rise of the Escalation, once an encounter by itself", !refused(H.rule("atMoment", { moment: "stateChange", does: "raisesEscalation", oncePer: "encounter", when: ["target:enemy", "target:becomes:down"] })));
const line = L.lineOf("atMoment", "oncePer");
check("the editor offers its line where it is counted", !!line && line.applies(at("actionUse")) && line.applies(at("actionRoll")) && line.applies(at("damage")) && !line.applies(at("turnStart")), line);
done();
