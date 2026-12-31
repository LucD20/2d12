// foundry/to-test.md, n879-borrowed-pace (v0.0.879): "Borrowed Pace: the Speed cap, the copied Prone, the +1 Speed". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const EC = await K.mod("effectcopy");
const t = K.actor("Tirza (level 1)"), wolf = K.actor("Wolf"), v = K.version(t, "Borrowed Pace");
const given = x => [...String(x ?? "").matchAll(/@Effect\[([^|\]]+)/g)].map(m => K.byUuid(m[1])), [bound, pace] = given(v.x1), t2 = given(v.x2).map(f => f?.name);   // v0.1.65: links in the Tier's text
check("Tiers 1 and 2: Borrowed Pace on the target and Borrowed Pace (Pace) on Tirza; Tier 3: nothing", bound?.name === "Borrowed Pace" && pace?.name === "Borrowed Pace (Pace)" && JSON.stringify(t2) === '["Borrowed Pace","Borrowed Pace (Pace)"]' && !given(v.x3).length, { t1: [bound?.name, pace?.name], t2 });
check("the target's Speed can't exceed Tirza's; on a Tier 1 it also copies her Prone and Hindered", bound.system.rules.some(r => r.stat === "speed" && r.amount === "@origin.speed" && r.countsAs === "atMost") && bound.system.rules.some(r => r.does === "copiesApplied" && JSON.stringify(r.when).includes("applied:condition:prone") && JSON.stringify(r.when).includes("applied:condition:hindered")));
check("Pace: +1 Speed (Support) only while the target is faster than her", pace.system.rules.some(r => r.stat === "speed" && r.amount === 1 && r.when.includes("self:outpaced:aim")));
check("all of them end when Tirza becomes Down or Strained", [bound, pace].every(x => ["down", "strained"].every(s => x.system.ends.originBecomes.includes(s))));
const ws = wolf.system.moveSpeed;
await (await K.mod("effects")).createEffect(wolf, bound, { ...(await K.mod("effects")).originInfo(t.uuid), cause: { tier: 1 } });
const from = n => { [...wolf.effects].find(e => e.name.startsWith("Borrowed Pace")).flags.twod12.cause.tier = n; };
check(`the Wolf (Speed ${ws}) is capped at Tirza's Speed (${t.system.moveSpeed}) (data.mjs + speedmods.mjs)`, wolf.system.moveSpeed === Math.min(ws, t.system.moveSpeed), { wolf: wolf.system.moveSpeed, tirza: t.system.moveSpeed });
const prone = K.item("Prone", "conditions");
const E = await K.mod("effects");
const copies = EC.copiesFor([wolf], t, E.gainView(prone));
check("when Tirza gains Prone (its gain as effects.mjs gainView describes it), the Wolf's Borrowed Pace, from a Tier 1, copies it (effectcopy.mjs copiesFor)", copies.length === 1 && copies[0].holder === wolf, copies.map(c => c.holder.name));
from(2);
check("from a Tier 2, nothing is copied", EC.copiesFor([wolf], t, E.gainView(prone)).length === 0);
from(1);
check("a condition other than Prone or Hindered isn't copied", EC.copiesFor([wolf], t, E.gainView(K.item("Dazed", "conditions"))).length === 0);
needsEyes("Tirza's +1 Speed against the faster Wolf and none against the Orc (it reads who she is aimed at, on the live combat), and the copies' durations matching hers.");
done();
