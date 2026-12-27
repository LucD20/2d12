// Run with: node tools/tests/run.mjs (or node tools/tests/t639.mjs)
// v0.0.951 (Lucas, 2026-12-23: "Fix them"): the bugs the headless checklist tests found (their own tests: n936-classes, n936-gate-spells,
// n938-zero-ap, n936-weaponmaster, n937-overcast-cap, all under t637). Here: what those don't reach.
import { check, done } from "./checklist/_kit.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim, actionOf } from "./checklist/_kit-chain.mjs";
const K = await winKit();
const CW = await K.mod("createwin"), FX = await K.mod("effects"), B = await K.mod("bonus");

console.log("--- New character: only a class that lets the player choose asks which Modifier is Arms");
const src = await CW.gatherCreate();
for (const c of src.classes) {
  const st = CW.crAct(src, CW.crState(src), "cls", c.uuid);
  const asks = CW.crMissing(src, st).some(m => m[1] === "Modifiers: which is Arms"), fixed = ["weapon", "power"].includes(c.sys.modOrder);
  check(`${c.name}: ${fixed ? "fixed, not asked" : "asked"}`, asks === !fixed, c.sys.modOrder);
}

console.log("--- one use of an Action: its Effects on two creatures are one spell, two on the same creature are two uses");
{
  const r = K.actor("Ragde (level 1)"), o = { actorUuid: r.uuid, round: 1, turn: 0, cause: { actionName: "Channel Elements" } };
  K.stage([r, 0, 0]); K.combat(r);
  await FX.createEffect(r, K.item("Living Stone (Earth Gate)", "effects"), o); await FX.createEffect(r, K.item("Fire Gate", "effects"), o);
  check("two Gates put on in one turn: the first ends", r.effects.map(e => e.name).join() === "Fire Gate", r.effects.map(e => e.name));
}

console.log("--- an Effect that lasts through its Action, once that Action is used");
const used = async () => {
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior");
  K.stage([th, 0, 0], [orc, 1, 0]); for (const c of K.combat(th, orc).combatants) await c.setFlag("twod12", "ap", 3);
  await FX.createEffect(th, K.item("Follow-Through (Boon)", "effects"), { actorUuid: th.uuid, round: 1, turn: 0, cause: { actionName: "Trip" }, aimUuid: orc.uuid });
  const e = th.effects[0] ?? [...th.effects][0]; await e.setFlag("twod12", "aimUuid", orc.uuid);
  const tr = new Set(["weapon", "strike", "melee"]);
  const see = n => ({ boon: FX.modifierList(th, tr, [orc], null, { newAction: n }).some(m => m.match && /Follow-Through/.test(m.name)), dice: B.collectBonuses(th, tr, 2, { target: orc, newAction: n }).length });
  const before = [see(false), see(true)];
  await B.expireOnUse(th, tr, new Set(), { rolled: true, use: true, targetUuids: [orc.uuid] });
  return { th, orc, before, after: [see(false), see(true)] };
};
{
  const { th, orc, before, after } = await used();
  check("before: a new Action's window has its Boon and its dice", before.every(x => x.boon && x.dice === 1), before);
  check("after: a new Action's window has neither; the Action still in progress keeps both", after[0].boon && after[0].dice === 1 && !after[1].boon && after[1].dice === 0, after);
  aim(th, orc);
  const lines = async opts => { let l = []; await K.useWin(th, actionOf(th, "Basic Attack"), w => { l = K.ledger(w).flatMap(g => g.lines ?? []).filter(x => x.name === "Follow-Through (Boon)" && x.state === "on"); }, opts); return l.length; };
  const seen = [await lines({}), await lines({ free: true, ap: 0 })];
  check("the real window: a new use doesn't show it, a use the same card grants does", seen[0] === 0 && seen[1] > 0, seen);
}
{
  const r = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior");
  K.stage([r, 0, 0], [orc, 3, 0]); for (const c of K.combat(r, orc).combatants) await c.setFlag("twod12", "ap", 3);
  const o = { actorUuid: r.uuid, round: 1, turn: 0 };
  await FX.createEffect(r, K.item("Living Stone (Earth Gate)", "effects"), o);
  const blast = r.itemTypes.action.find(a => a.name === "Elemental Blast (Earth)"), dist = [];
  await K.useWin(r, blast, w => { dist.push(w.inp.versions[0].meta.dist); });
  await FX.createEffect(r, K.item("Weapon Infusion (Thrown)", "effects"), o);
  // v0.1.22: the player is asked which Distance it has
  const asked = []; let answer = "own"; globalThis.__twod12Pick = p => { asked.push(p.title); return answer; };
  aim(r, orc); await K.useWin(r, blast, w => { dist.push(w.inp.versions[0].meta.dist); }); check("asked, and its own Distance kept", asked.length === 1 && /its Distance$/.test(asked[0]) && dist.pop() === dist[0], [asked, dist]);
  answer = "other";
  for (let i = 0; i < 2; i++) { aim(r, orc); await K.useWin(r, blast, w => { dist.push(w.inp.versions[0].meta.dist); w.st.forceTier = 2; K.press(w, K.rollButtons(w)[0]); }); }
  check("Weapon Infusion (Thrown): the next Blast has its Distance, the one after has its own again", dist[1] === "4/8/12" && dist[2] === dist[0] && dist[0] !== dist[1], dist);
}
done();
