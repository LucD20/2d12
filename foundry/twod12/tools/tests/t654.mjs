// Run with: node tools/tests/run.mjs t654
// v0.0.976 (Lucas: "Add lowest Defense"): a rollChoice rule with `lowest` makes a roll face the target's lowest Defense without asking (hooks.mjs
// rollsLowest, defense.mjs computeDC); Quick Study uses it after its free Assess.
import { check, done } from "./checklist/_kit.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim, actionOf } from "./checklist/_kit-chain.mjs";
const K = await winKit();
const R = await K.mod("fxrules"), H = await K.mod("hooks"), D = await K.mod("defense"), FL = await K.mod("fxlines"), A = await K.mod("actions");
const tick = () => new Promise(r => setTimeout(r, 5)), LOW = "Quick Study (Lowest Defense)";
const PW = (await K.mod("pickwindow")).PickWindow; let asked = 0;
PW.prototype.render = function () { asked++; queueMicrotask(() => { this.done = true; this.o.resolve(this.o.options?.[0]?.k ?? null); }); return this; };   // the Assess's "which group": its first
const names = a => a.effects.map(e => e.name), of = a => a.effects.find(e => e.name === LOW);

console.log("--- the rule");
const base = { ruleType: "changesAction", what: "rollChoice", defense: "lowest" }, n = R.normRule(base);
check("it keeps lowest, with no Modifier and no Always", n.defense === "lowest" && n.modifier === undefined && n.always === undefined, n);
const say = r => R.sentence(R.normRule(r), { host: "effect" }).replace(/⟦\w:|⟧/g, "");
check("its sentence", /^Their Action rolls against the lowest Defense of the target\./.test(say(base)), say(base));
check("no issue", R.ruleIssues({ ...base, when: ["target:is:aim"] }, { host: "effect" }).length === 0, R.ruleIssues({ ...base, when: ["target:is:aim"] }, { host: "effect" }));
const line = FL.TYPE_LINES.changesAction.find(l => l.key === "against");
check("the editor's line", line.words(n) === "the target's lowest Defense, without asking", line.words(n));

const scene = async () => {
  const t = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak");
  K.stage([t, 0, 0], [orc, 1, 0], [gob, 0, 1]);
  const c = K.combat(t, orc, gob); for (const x of c.combatants) await x.setFlag("twod12", "ap", 4);
  return { t, orc, gob, cb: [...c.combatants].find(x => x.actor === t) };
};
const press = tier => w => { w.st.forceTier = tier; K.press(w, K.rollButtons(w)[0]); };
const study = async (t, at, tier) => { aim(t, at); const r = await K.useWin(t, actionOf(t, "Quick Study"), press(tier)); await tick(); return r; };
const six = (t, item, a) => ["armor", "ward", "body", "mind", "appeal", "instinct"].map(k => D.computeDC(item, a, "", { ...H.rollSourceFor(t, item), against: k }).dc);

console.log("--- the DC");
{
  const { t, orc } = await scene(), ba = actionOf(t, "Basic Attack"), src = H.rollSourceFor(t, ba), low = D.computeDC(ba, orc, "", { ...src, lowest: true }), all = six(t, ba, orc);
  check("the lowest of the six, and which one", low.dc === Math.min(...all) && low.lowest && low.dc < D.computeDC(ba, orc, "", src).dc, [low, all]);
  orc.system.attributes.body = orc.system.attributes.mind = orc.system.attributes.appeal = orc.system.attributes.instinct = 9;
  const tie = D.computeDC(ba, orc, "", { ...src, lowest: true });
  check("high Attributes: its Armor or Ward Defense", ["armor", "ward"].includes(tie.defense) && tie.dc === Math.min(...six(t, ba, orc)), tie);
  check("with no target there is nothing to compare", !D.computeDC(ba, null, "", { ...src, lowest: true }).lowest);
}

console.log("--- Quick Study");
{
  const { t, orc, cb } = await scene(), ap0 = cb.flags.twod12.ap;
  const r = await study(t, orc, 1);
  check("its use opens one window, the Assess, for 0 AP", r.windows.length === 1 && /Assess/.test(r.windows[0].html) && cb.flags.twod12.ap === ap0, [r.windows.length, cb.flags.twod12.ap]);
  check("a Tier 1 gives nothing", !of(t), names(t));
}
{
  const { t, orc, gob } = await scene(), ba = actionOf(t, "Basic Attack");
  await study(t, orc, 2);
  check("the Assess asked which group to learn", asked === 1, asked);
  check("a Tier 2 gives it, against the orc", of(t)?.flags.twod12.aimUuid === orc.uuid, t.effects.map(e => [e.name, e.flags.twod12.aimUuid]));
  if (of(t)) {
    check("the rule holds against the orc, not the goblin", H.rollsLowest(t, ba, orc) && !H.rollsLowest(t, ba, gob));
    check("it is no choice beside the Roll button", !H.rollAgainstFor(t, ba, [orc]).length);
    const min = Math.min(...six(t, ba, orc));
    aim(t, gob); await K.useWin(t, ba, press(1)); await tick();
    check("an attack on the goblin leaves it", !!of(t));
    aim(t, orc); const x = await K.useWin(t, ba, press(1)), msg = x.msgs.find(m => m.flags.twod12?.cc), model = msg?.flags.twod12;
    await tick();
    check("the window and the card show the lowest DC", x.windows[0].inp.creatures?.[0]?.dc === min || x.windows[0].inp.dc === min || model?.cc.rows[0].dc === min, [min, x.windows[0].inp.dc, model?.cc.rows]);
    check("the card's row names that Defense", /^(Bo|Mi|Ap|In|WD)$/.test(model?.cc.rows[0].dcLabel ?? ""), [model?.cc.rows[0], model?.cc.title]);
    check("the roll used it up", !of(t), names(t));
    check("the card keeps it for a retarget back to the orc", model?.ccRoll?.lowest?.length === 1, model?.ccRoll?.lowest);
  }
}
done();
