// foundry/to-test.md, n885-stonebind (v0.0.885): "Stonebind Grit's Steadiness −2 below 0".
// Do: When Ragde (level 1) lands Stonebind Grit on the Ash Templar (Steadiness 1) at Tier 1, open its sheet, then Push it 1.
// Expect: Steadiness reads −1; the Push moves it 2 squares.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const D = await K.mod("defense"), FM = await K.mod("forcedmove");
const r = K.actor("Ragde (level 1)");
await K.learn(r, "Stonebind Grit");   // v0.0.937: not one of its spells or Talents any more
const tem = K.actor("Ash Templar");
check("the Ash Templar has Steadiness 1", D.steadinessOf(tem).total === 1, D.steadinessOf(tem));
const t1 = K.version(r, "Stonebind Grit").x1, uuid = t1.match(/@Effect\[([^|\]]+)\|[^\]]*value:2/)?.[1];
check("Stonebind Grit's Tier 1 gives its Steadiness Effect at value 2 (Steadiness −2)", !!uuid, t1);
await K.put(tem, K.byUuid(uuid), r, { value: 2 });
const st = D.steadinessOf(tem);
check("Steadiness reads −1 (defense.mjs steadinessOf)", st.total === -1, st);
check("a Push 1 moves it 2 squares (forcedmove.mjs steadyValue: a negative Steadiness adds to Forced Movement)", FM.steadyValue(1, st.total, "push") === 2, FM.steadyValue(1, st.total, "push"));
needsEyes("The sheet's Steadiness box showing −1, and the Push's picker offering 2 squares on the map.");
done();
