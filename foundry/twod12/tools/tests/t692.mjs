// Run with: node tools/tests/run.mjs t692 (build the packs first)
// v0.1.FX (Effects review R13): an Attribute changed by "@value" (the Effect's own value) reads it, as a Defense or a Speed does. No other name
// reads there: an Attribute worked out from an Attribute could loop.
import { lab } from "./fxlab.mjs";
const { K, rule, item, put, say, done } = await lab();
const orc = K.actor("Orc Warrior"), kaela = K.actor("Kaela (level 1)");
K.place(orc, 0, 0); K.place(kaela, 1, 0);
const attr = (amount, o = {}) => rule("stats", { stat: "attributes", attributes: ["body"], amount, ...o });
const body = Number(orc.system.attributes.body);
const change = async (label, r, value, want) => {
  const e = await put(orc, item("Lab", { rules: [r], hasValue: value > 1 }), { origin: kaela, over: { value } });
  orc.prepare(); say(label, orc.system.attributes.body - body, want);
  await e.delete();
};
await change("'Body +@value', an Effect of value 2", attr("@value"), 2, 2);
await change("'Body −@value', value 3", attr("-@value"), 3, -3);
await change("'Body +@value + 1', no value (it counts as 1)", attr("@value + 1"), 1, 2);
await change("a plain number, times the value (Riled's way)", attr(-1, { timesValue: true }), 2, -2);
await change("a number typed as text", attr("2"), 1, 2);
await change("'Body +@origin.pow' reads nothing", attr("@origin.pow"), 1, 0);
await change("'Body +body' reads nothing", attr("body"), 1, 0);
say("its Body when none is left", (orc.prepare(), orc.system.attributes.body), body);
done();
