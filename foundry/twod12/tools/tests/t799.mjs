// Run with: node tools/tests/run.mjs t799 (build the packs first)
// v0.1.43 (Lucas, 2026-12-31: "Add it yes"): a rule's `oneTarget`: a once-a-round extra damage goes to one of the Action's targets, picked in the damage
// window (Feed on Misery: "one such target of your choice"). A Retarget asks again whom it fits. Without it every target takes its own (Dirty Fighting).
import { ash, check, done } from "./checklist/_ash.mjs";
import { installStatuses } from "./checklist/_kit-chain.mjs";
const K = await ash(), A = K.ash; installStatuses();
const AX = await K.mod("actions"), B = await K.mod("bonus"), D = await K.mod("dmgdlg"), E = await K.mod("effects"), R = await K.mod("fxrules"), I = await K.mod("inline"), ON = await K.mod("once");
const by = a => ({ ...E.originInfo(a.uuid), cause: { actionName: "Hexing Stare", tier: 2, ap: 1, traits: ["spell", "witch"] } });
const hex = (a, w) => E.createEffect(a, K.item("Riled", "conditions"), by(w), { value: 1, duration: { until: "rounds", rounds: 2 } });

console.log("--- the rule");
const base = { id: "r1", ruleType: "rolls", whoseRolls: "theirs", oncePer: "round", oneTarget: true, when: ["action:trait:spell"], extraDamage: [{ dice: "1d8!", asAction: true, tiers: [1, 2, 3] }] };
check("kept with a once-a-round extra damage, dropped anywhere else", R.normRule(base).oneTarget === true && [{ oncePer: "" }, { extraDamage: undefined }, { whoseRolls: "againstThem" }].every(o => !R.normRule({ ...base, ...o }).oneTarget));
check("a part it doesn't limit gets a warning", R.ruleIssues({ ...base, boonsAndBanes: { boons: 1 } }, { host: "feature" }).some(x => /oneTarget/.test(x)) && !R.ruleIssues(base, { host: "feature" }).some(x => /oneTarget/.test(x)));

console.log("--- the damage window");
const inp = one => ({ name: "Blast", multi: true, targets: ["a", "b", "c"].map(u => ({ uuid: u, name: u.toUpperCase(), tier: 2 })), parts: Object.fromEntries(["a", "b", "c"].map(u => [u, [{ kind: "fixed", pool: "M", sub: "Ps", t: "2d6!", name: "Blast" }]])), notes: {},
  extras: [{ id: "x:k", kind: "once", key: "k", name: "Feed", pool: "M", sub: "Ps", t: "1d8!", per: { a: "", b: "1d8!", c: "1d8!" }, one, cost: "once a round", warn: "", text: "" }], emp: null, subs: [] });
const taken = (i, st) => i.targets.filter(t => D.contributions(i, st, t).some(c => c.name === "Feed")).map(t => t.uuid).join();
{
  const i = inp(true), st = D.newDmgState(i); D.dmgClick(i, st, "x", { id: "x:k" });
  const pick = () => D.dmgLedger(i, st).find(g => g.id === "extras").lines[0].pick;
  check("ticked: the first it fits, and the line asks which of the two", taken(i, st) === "b" && pick()?.opts.map(o => `${o.v}${o.on ? "*" : ""}`).join() === "b*,c", [taken(i, st), pick()]);
  D.dmgClick(i, st, "pick", { k: pick().k, v: "c" });
  check("the other picked: the damage, its block and the roll follow", taken(i, st) === "c" && D.dmgChoices(i, st).to.k === "c" && pick().opts[1].on && D.dmgHtml(i, st).includes('data-k="to:x:k"'), D.dmgChoices(i, st));
  const e = inp(false), s2 = D.newDmgState(e); D.dmgClick(e, s2, "x", { id: "x:k" });
  check("without the setting: each it fits, and nothing to pick", taken(e, s2) === "b,c" && !D.dmgLedger(e, s2).find(g => g.id === "extras").lines[0].pick && !Object.keys(D.dmgChoices(e, s2).to).length);
}
{
  const h = { once: "k", dmg: "1d8!", oneTarget: true }, rows = [{ uuid: "a", tier: 2, held: [] }, { uuid: "b", tier: 2, held: [h] }, { uuid: "c", tier: 0, held: [h] }, { uuid: "d", tier: 1, held: [h] }];
  check("whom it goes to: the pick; one that is gone, unhexed or missed is the first it fits", [["d", "d"], ["a", "b"], ["c", "b"], ["zz", "b"], [undefined, "b"]].every(([w, r]) => B.chosenTo(rows, ["k"], { k: w }).k === r) && !Object.keys(B.chosenTo(rows, [], {})).length);
}

console.log("--- a spell against several creatures, live");
const w = K.actor("Tirza (level 1)"), foes = [0, 1, 2].map(() => K.actor("Orc Warrior"));
await K.learn(w, "Mind Needle"); await A.fight(w, ...foes); A.turnOf(w);
for (const k of [1, 2]) await hex(foes[k], w);
A.target(foes[1]); const n0 = K.messages.length;
await AX.useAction(w, K.own(w, "Mind Needle", "action"), {}); await A.settle();
const m = A.since(n0).find(x => x.flags?.twod12?.action), f = m.flags.twod12.action, v = K.own(w, "Mind Needle", "action").system.versions.find(x => x.ap === f.ap);
const tk = a => a.getActiveTokens()[0].document.uuid;
m.setFlag = async (_s, k, x) => { const ks = k.split("."), l = ks.pop(); ks.reduce((o, n) => (o[n] ??= {}), m.flags.twod12)[l] = x; return m; };   // a dotted key is a path, as in Foundry
f.tier = 2; f.held = []; f.bonuses = [];
f.targets = foes.map(a => ({ uuid: tk(a), name: a.name })); f.results = foes.map(a => ({ uuid: tk(a), name: a.name, tier: 2, crit: false, bonuses: [], held: B.splitOnce(B.collectBonuses(w, new Set(f.igTraits), 2, { target: a, version: v, keepUsed: true })).held }));
const key = f.results[1].held[0]?.once;
check("held for the two hexed ones", !f.results[0].held.length && f.results[1].held[0]?.oneTarget && !!f.results[2].held.length && !!key, f.results.map(r => r.held));
const fed = () => { const d = m.flags.twod12.ccDmg; return d.rows.map(r => ((d.groups[r.g ?? 0].comps ?? []).some(c => /1d8/.test(c.formula ?? "") && /Feed/.test(`${c.label ?? ""}${c.src ?? ""}${c.name ?? ""}`)) ? 1 : 0)).join(""); };
await AX.rollDamage(m, { win: { off: [], hand: [], extras: [key], to: { [key]: tk(foes[2]) }, steady: false, crit: null, emp: null } }); await A.settle();
check("only the picked one takes the 1d8!", fed() === "001", m.flags.twod12.ccDmg.groups.map(g => g.comps));
check("the use names that creature alone", ON.onceTargets(w, key).join() === foes[2].uuid, ON.onceTargets(w, key));
await AX.rollDamage(m, { again: true }); await A.settle();
check("rolled again: the same one", fed() === "001", [fed(), m.flags.twod12.action.chosen, m.flags.twod12.action.chosenTo, m.flags.twod12.ccDmg.groups.map(g => g.comps)]);
A.target(foes[0], foes[1]); await AX.retargetAction(m); await A.settle();
{ const r = m.flags.twod12.action.results; console.log(JSON.stringify(r.map(x => [x.tier, x.held.length]))); check("a Retarget asks again: the unhexed creature holds none, the hexed one does", r.length === 2 && !r[0].held.length && r[1].held.length === (r[1].tier > 0 ? 1 : 0), r); check("the damage rolled again goes to the one it still fits", r[1].tier < 1 || fed().endsWith("1") && !fed().startsWith("1"), fed()); }

console.log("--- a Save: without the setting, each it fits");
{
  const rule = { id: "x1", ruleType: "rolls", whoseRolls: "theirs", oncePer: "round", when: ["action:name:frays-of-sleep"], extraDamage: [{ dice: "1d10", pool: "M", tiers: [1, 2, 3] }] };
  for (const [oneTarget, want, late] of [[false, 2], [true, 1], [false, 2, true], [true, 1, true]]) {
    const u = K.actor("Tirza (level 1)"), two = [0, 1].map(() => K.actor("Ash Acolyte"));
    await K.learn(u, "Frays of Sleep"); await A.fight(u, ...two); A.turnOf(u); await u.update({ "system.surge": 9 }); u.system.surge = 9;
    await u.createEmbeddedDocuments("ActiveEffect", [{ name: "Bite", flags: { twod12: { slug: "bite", rules: [{ ...rule, ...(oneTarget ? { oneTarget } : {}) }], ends: {} } } }]);
    A.target(...two); const at = K.messages.length;
    await AX.useAction(u, K.own(u, "Frays of Sleep", "action"), {}); await A.settle();
    const c = A.since(at).find(x => x.flags?.twod12?.saveCard); c.flags.twod12.saveCard.cfg.dc = 60; await I.saveRollAll(c); await A.settle();
    const page = globalThis.document; globalThis.document = undefined; try {
      const rows = () => c.flags.twod12.saveCard.rows, kept = rows()[1].result; if (late) rows()[1].result = null;   // the second creature saves after the first took its damage
      await I.saveDamage(c); await A.settle();
      if (late) { rows()[1].result = kept; await I.saveDamage(c); await A.settle(); }
    } finally { globalThis.document = page; }   // no page: used, on the first when it is for one
    const d = c.flags.twod12.ccDmg, n = d.rows.filter(r => d.groups[r.g ?? 0].comps.some(x => /1d10/.test(x.formula))).length;
    if (late) check("the same dice for the creature that came later", oneTarget || new Set(d.groups.flatMap(g => g.comps).filter(x => /1d10/.test(x.formula)).map(x => x.total)).size === 1);
    check(`${late ? "its Saves dealt one at a time, " : ""}${oneTarget ? "with it: one creature" : "both creatures"}`, n === want, n);
  }
}
done();
