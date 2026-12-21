// foundry/to-test.md, merge-ot-zone (v0.0.786): "Heat Shimmer places an [OT: Obscured] Zone that Sight reads".
// Do: With Ragde (level 1), use Heat Shimmer on a square between him and a Goblin Sneak in bright light; hover the placed area, then target the goblin.
// Expect: A 2 Burst Zone for 1 round whose card says "Everyone: [OT: Obscured]"; Ragde perceives the goblin as Obscured (the reason names Heat Shimmer
// [OT]); a line that only touches the area's corner is still Clear.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const ZT = await K.mod("zonetip");
const r = K.actor("Ragde (level 1)"), hs = K.own(r, "Heat Shimmer"), fx = K.fxOf(K.version(r, "Heat Shimmer"))[0];
check("Heat Shimmer: a 2 Burst, kept on the map for 1 round", hs.system.areaCfg.shape === "burst" && hs.system.areaCfg.size === 2 && hs.system.areaCfg.keep && fx.system.ends.duration.rounds === 1, { area: hs.system.areaCfg, ends: fx.system.ends });
const lines = ZT.zoneTipLines({ ...fx.system.zone, ends: fx.system.ends }, u => ({ name: K.byUuid(u)?.name ?? "" }));
check('its hover card says "Everyone: [OT: Obscured]" and 1 round', lines.includes("Everyone: [OT: Obscured]") && lines.includes("1 round"), lines);
needsEyes("Sight through the Zone on the live map: the goblin seen as Obscured with Heat Shimmer [OT] as the reason, and a line touching only the corner still Clear.");
done();
