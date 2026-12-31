// Run with: node tools/tests/run.mjs t800 (build the packs first)
// v0.1.45 (Lucas, 2026-12-31: "one break free but takes 2 banes for each extra holder"; book, Chapter 8, Several holders): the roll's Banes, live, for the
// held creature and for an ally who frees it; only holders count; the Banes have no name; one success ends every hold.
import { ash, check, done } from "./checklist/_ash.mjs";
import { installStatuses } from "./checklist/_kit-chain.mjs";
const K = await ash(), A = K.ash; installStatuses();
const AX = await K.mod("actions"), E = await K.mod("effects"), M = await K.mod("move");
game.user.isActiveGM = true;   // one client ends the linked Grabbed
(await K.mod("conditions")).registerConditionRules();
const give = (t, name, by) => E.createEffect(t, K.item(name, "conditions"), { ...E.originInfo(by.uuid), cause: { actionName: name, tier: 2, ap: 1, traits: [] } }, { duration: { until: "endOfEncounter" } });
const hero = K.actor("Tirza (level 1)"), ally = K.actor("Ragde (level 1)"), foes = [0, 1, 2].map(() => K.actor("Orc Warrior"));
await A.fight(hero, ally, ...foes);
const holds = () => [...hero.effects].filter(e => /^(Grabbed|Immobilized)/.test(e.name)).length;
const roll = async (who, target) => {
  A.turnOf(who); if (target) A.target(target); else game.user.targets.clear?.();
  const at = K.messages.length; await AX.useAction(who, K.own(who, "Break Free", "action"), {}); await A.settle();
  const m = A.since(at).find(x => x.flags?.twod12?.ccRoll), s = m?.flags.twod12.cc?.rows?.[0]?.sources ?? [];   // the roll as the card shows it
  return { m, held: s.filter(x => /^Held by/.test(x.name)).map(x => `${x.name}: ${x.banes}${x.bb || ""}`).join() };
};
check("nobody, a web, one holder: no Banes", M.holderBanes(hero) === 0 && (await give(hero, "Immobilized", foes[2]), M.holderBanes(hero)) === 0 && (await give(hero, "Grabbed", foes[0]), M.holderBanes(hero)) === 0);
await give(hero, "Grabbed", foes[0]);
check("the same holder twice is one", M.holderBanes(hero) === 0);
let r = await roll(hero); console.log("one holder:", r.held || "no line");
check("one holder: no line in the roll", !!r.m && !r.held, r.held);
for (const e of [...hero.effects]) await e.delete?.(); 
for (const f of foes.slice(0, 2)) await give(hero, "Grabbed", f);
r = await roll(hero); check("two holders: 2 Banes, with no name", r.held === "Held by 2 creatures: 2", r.held);
for (const e of [...hero.effects]) await e.delete?.();
for (const f of foes) await give(hero, "Grabbed", f);
check("three holders: 4", M.holderBanes(hero) === 4);
{ const d = ally.getActiveTokens()[0]; d.document.x = 100; }   // beside the hero
r = await roll(ally, hero); check("an ally who frees them takes the same", r.held === "Held by 3 creatures: 4", r.held);
await new Promise(q => setTimeout(q, 150));
const t = r.m?.flags.twod12.action?.tier; check("a success ends every hold, a failure none", t >= 2 ? holds() === 0 : holds() === 6, [t, holds()]);
done();
