// foundry/tested-by-code.md, n1013-quick-shots (v0.1.6): Quick Shots at 3 AP gives Hindered with the damage of every Tier (Lucas, 2026-12-26: written once as its Effect).
import { mapKit, check, done } from "./_a-map.mjs";
import * as F from "./_b-table.mjs";
const K = await mapKit(); await F.table();
const syl2 = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"); K.place(syl2, 1, 1); K.place(orc, 5, 1);
await F.fight(K, [syl2, orc]);
const A = await K.mod("actions"), log = console.log;
for (const tier of [1, 2, 3]) {
  console.log = () => {};
  F.aim(syl2, orc); const r = await F.use(K, syl2, K.own(syl2, "Quick Shots", "action"), { tier, state: st => { st.ap = 3; } });
  await A.rollDamage(r.msgs.at(-1)); await F.pause(150); console.log = log;
  const conds = JSON.stringify(r.msgs.at(-1).flags?.twod12 ?? {}).match(/"conds":\["@Condition\[hindered\|eot\]"\]/g) ?? [];
  check(`Quick Shots at 3 AP, Tier ${tier}: its damage card gives Hindered once`, conds.length === 1, conds);
}
done();
