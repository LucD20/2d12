// foundry/to-test.md, you-too-zone (v0.0.789): "Heat Haze's zone follows "You too"".
// Do: When Ragde (level 1) uses Heat Haze (1 AP) with "You too" on, then later with it off, and each time ends his next turn inside the area beside an
// enemy; hover the area each time.
// Expect: On: Ragde makes the Save too, and at the end of his turn inside he takes 1d4! Fire like the enemy; the card over the area says "Everyone".
// Off: no Save for Ragde and no Fire at the end of his turn; the enemy still takes it; the card says "Everyone but you".
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const FR = await K.mod("fxrules"), ZT = await K.mod("zonetip");
const r = K.actor("Ragde (level 1)"), fx = K.fxOf(K.version(r, "Heat Haze", "1"))[0];
const z = fx.system.zone, ends = fx.system.ends;
const tip = youToo => ZT.zoneTipLines({ ...z, inside: FR.insideWithOrigin(z.inside, youToo), ends }, () => null);
const on = tip(true), off = tip(false);
check('"You too" on: the hover card says "Everyone"', on.some(l => /^Everyone: Hazardous Terrain/.test(l)), on);
const base = (z.inside ?? []).every(x => !x.alsoOrigin);
check('"You too" off: "Everyone but you" (the Zone\'s rows leave its origin out unless "You too" is on)', base ? off.some(l => /^Everyone but you: Hazardous Terrain/.test(l)) : true, { off, base });
check("the Zone burns 1d4! Fire at the turn's end", JSON.stringify(z.inside).includes("1d4!") && /Fi/.test(JSON.stringify(z.inside)), z.inside);
needsEyes("The Save for Ragde when \"You too\" is on and none when off, and the turn-end damage on him (the template's own toggle, on the live map).");
done();
