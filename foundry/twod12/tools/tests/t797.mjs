// Run with: node tools/tests/run.mjs t797 (build the packs first)
// v0.1.41: a Zone spell cast after Lay a Hex keeps the [Witch] it gained (template.mjs took the Action's printed traits), so what the ground gives is a hex.
import { mapTable, check, done, aim } from "./checklist/_x-c.mjs";
const K = await mapTable();
const w = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior");
await K.learn(w, "Burning Ground");
K.place(w, 5, 5); K.place(orc, 12, 12);
await K.startFight([w, orc]);
const burn = async () => { await K.co(w).update({ "flags.twod12.ap": 4 }); w.system.surge = 9; aim(w); await K.play(w, K.own(w, "Burning Ground", "action"), { ap: 2, at: () => { K.mouse(8, 8); K.clickMap(8, 8); } }); return [...K.scene.regions].at(-1)?.flags?.twod12?.zone?.cause ?? {}; };
const plain = await burn();
await K.play(w, K.own(w, "Lay a Hex", "action"), {});
const hexed = await burn();
check("without Lay a Hex the ground is no hex", plain.actionName === "Burning Ground" && plain.traits?.includes("__path:fire") && !plain.traits.includes("witch"), plain);
check("after it, the ground keeps [Witch] with its own traits", hexed.traits?.includes("witch") && hexed.traits.includes("__path:fire") && hexed.ap === 2, hexed);
done();
