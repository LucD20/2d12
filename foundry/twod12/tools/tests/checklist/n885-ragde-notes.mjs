// foundry/to-test.md, n885-ragde-notes (v0.0.885): "Channel Elements at the start, the Gate lock, the Stone Slab, the burning square".
// (Do / Expect: see foundry/to-test.md.) Checked here: Heat Haze refused without the Fire Gate (and Heat Shimmer not), the Critical's button words, and
// the Earth Blast's Tier 2 card without "On Tier 3, Pushed 1". The start list's ticking, the wrapping, the kept Stone Slab button and the Special's
// place are looks and stay Lucas's.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const RQ = await K.mod("rulequery"), FA = await K.mod("facts");
const r = K.actor("Ragde (level 1)");

const lock = [...r.items].flatMap(i => (i.system.rules ?? []).filter(x => x.ruleType === "limits" && x.blocksActions && JSON.stringify(x.when).includes("action:name:heat-haze")).map(x => ({ from: i.name, x })));
check("a limit on Ragde blocks Heat Haze while he has no Fire Gate", lock.length === 1 && JSON.stringify(lock[0].x.when) === '["action:name:heat-haze",{"not":"self:effect:fire-gate"}]', lock);
const holds = () => FA.testWhen([{ not: "self:effect:fire-gate" }], RQ.standingFacts(r)).answer;
const before = holds();
await K.put(r, K.byUuid(K.version(r, "Channel Elements", "Fire Gate").fx.all[0].uuid), r);
check("with the Fire Gate the lock no longer holds (facts.mjs on his Effects)", before === "holds" && holds() === "fails", { before, after: holds() });
check("nothing blocks Heat Shimmer", !lock.some(l => JSON.stringify(l.x.when).includes("heat-shimmer")));
const cr = K.version(r, "Elemental Blast", "Fire Gate").critical;
check('the Fire Gate Critical\'s button reads "[HT: Turn]: [V] 2 Fi"', /\]\{\[HT: Turn\]: \[V\] 2 Fi\}/.test(cr), cr);
const e = K.version(r, "Elemental Blast", "Earth Gate");
check("the Earth Blast pushes only on a Critical, so a Tier 2 card has no Push line", !/push/i.test(`${e.x2} ${e.x3} ${e.effects}`) && /pushed/.test(e.critical), { x2: e.x2, x3: e.x3, crit: e.critical });
needsEyes("The Start of the Encounter list ticking its row by itself, long text wrapping with \"More\" under it, the Stone Slab button kept on the settled card, and Channel Elements' Special on its own line.");
done();
