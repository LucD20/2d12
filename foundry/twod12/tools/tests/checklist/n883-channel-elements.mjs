// foundry/to-test.md, n883-channel-elements (v0.0.883): "Channel Elements names no Gate; the class window by Gate".
// Do: When Ragde (level 1) is in a combat, open Channel Elements' card, use it for 1 AP and pick the Fire Gate, then again for the Earth Gate. Open the
// Kineticist's class window.
// Expect: The card's Effect reads "One of your Gates becomes your active Gate (EoE)." and no Effect names a Gate; the pick still offers Earth Gate and
// Fire Gate, each gives its Gate and ends the other. The class window has Features (Channel Elements, Elemental Blast), Earth Gate (Living Stone) and
// Fire Gate (Heat Haze).
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const r = K.actor("Ragde (level 1)"), ce = K.own(r, "Channel Elements");
const card = await K.card(r, "Channel Elements");
check('the card\'s Effect reads "One of your Gates becomes your active Gate (EoE)."', /One of your Gates becomes your active Gate \(EoE\)\./.test(card), card.slice(0, 400));
check("no Version's Effect names a Gate", ce.system.versions.every(v => !/Earth Gate|Fire Gate/.test(v.effects)));
check("the pick offers Earth Gate and Fire Gate (its Modes)", JSON.stringify(ce.system.versions.map(v => v.mode)) === '["Earth Gate","Fire Gate"]');
const fx = m => K.byUuid(K.version(r, "Channel Elements", m).fx.all[0].uuid);
await K.put(r, fx("Fire Gate"), r); const a = r.effects.map(e => e.name);
await K.put(r, fx("Earth Gate"), r); const b = r.effects.map(e => e.name);
check("each gives its Gate and ends the other", a.some(n => n.startsWith("Fire Gate")) && !a.some(n => n.startsWith("Living Stone")) && b.some(n => n.startsWith("Living Stone")) && !b.some(n => n.startsWith("Fire Gate")), { a, b });
const cls = K.own(r, "Kineticist", "class"), CL = await K.mod("classlevels");
const sec = (cls.system.levels?.[0]?.sections ?? []).map(s => [s.title, (s.items ?? []).map(u => K.byUuid(u)?.name ?? u)]);
const gates = (cls.system.levels?.[0]?.sections ?? []).find(s => s.id === "kin1gates")?.groups ?? [];
const gNames = Object.fromEntries(gates.map(g => [g.name, (g.grants ?? []).map(u => K.byUuid(u)?.name ?? u)]));
check("the class window's level 1 has Features (Channel Elements, Gate Spells), Earth (Elemental Blast (Earth), Bedrock Fist, Living Stone) and Fire (Elemental Blast (Fire), Heat Haze)",
  sec.some(([st, sl]) => st === "Features" && JSON.stringify(sl) === '["Channel Elements","Gate Spells"]')
  && JSON.stringify(gNames.Earth) === '["Elemental Blast (Earth)","Bedrock Fist","Living Stone"]'
  && JSON.stringify(gNames.Fire) === '["Elemental Blast (Fire)","Heat Haze"]', { sec, gNames });
needsEyes("The class window drawing those sections, and the pick window when used.");
done();
