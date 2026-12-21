// foundry/to-test.md, n862-elemental-blast (v0.0.862): "Elemental Blast's Gates are Modes".
// Do: With Ragde (level 1), use Elemental Blast on a Goblin Sneak 2 squares away: pick Earth Gate; then on one 6 squares away: pick Fire Gate. Then, on a
// Bloodied goblin, use the Fire Gate until a Tier 3.
// Expect: A pick between Earth Gate and Fire Gate. Earth: Blunt damage, the 6-square goblin is out of range (3). Fire: [Ranged], Fire damage, 4 / 8 / 12.
// The Fire Gate's Tier 3 on a Bloodied goblin pushes nothing.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const r = K.actor("Ragde (level 1)"), eb = K.own(r, "Elemental Blast");
const e = K.version(r, "Elemental Blast", "Earth Gate"), f = K.version(r, "Elemental Blast", "Fire Gate");
check("two Modes: Earth Gate and Fire Gate", JSON.stringify(eb.system.versions.map(v => v.mode)) === '["Earth Gate","Fire Gate"]');
check("Earth: Blunt damage on every Tier, Distance 3", [...e.t1, ...e.t2, ...e.t3].every(p => p.subtype === "Bl") && String(e.modeDistance) === "3", { d: e.modeDistance });
check("Fire: Fire damage, Distance 4 / 8 / 12, [Ranged]", [...f.t1, ...f.t2, ...f.t3].every(p => p.subtype === "Fi") && /4\s*\/\s*8\s*\/\s*12/.test(String(f.modeDistance)) && (f.modeTraits ?? f.traits ?? []).includes?.("ranged") !== false, { d: f.modeDistance, traits: f.modeTraits ?? f.traits });
const bothX3 = [e.x3, f.x3, e.critical, f.critical].join(" | ");
check("no Push on the Fire Gate's Tier 3 (the Earth Gate's Critical pushes; the Fire Gate's places burning ground)", !/pushed/i.test(f.x3 ?? "") && !/pushed/i.test(f.critical ?? ""), bothX3);
needsEyes("The pick window, the out-of-range warning on the 6-square goblin with the Earth Gate, and [Ranged] on the Fire Gate's card.");
done();
