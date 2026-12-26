// Run with: node tools/tests/run.mjs t700 (build the packs first)
// v0.1.3 (Effects review R2): the light a creature's Effects shed. The book, Chapter 3, Light: "Light never makes a square darker: where several lights
// reach, use the brightest one." The token shows the brightest one its Effects shed now, and its own light again when none does, in whatever order they
// end. Before, each Effect kept "the light before me": the last one put on won, and ending them out of order left a light nothing shed.
import { lab } from "./fxlab.mjs";
const { K, E, R, rule, item, put, say, done, pause } = await lab();
const F = "twod12";
E.registerEffectHooks(); (await K.mod("states")).registerStateHooks();
const lit = (bright, dim, o = {}) => ({ rules: [rule("senses", { light: { bright, dim, ...o } })], ends: { duration: { until: "endOfEncounter" } } });
const TORCH = item("Lab Torch", lit(4, 4, { color: "#ff8800" })), GLOW = item("Lab Glow", lit(1, 1)), HAZE = item("Lab Haze", lit(1, 6)), LAMP = lit(1, 1, { color: "#aabbcc" });
let col = 0;
/** A creature whose token has its own light (none, unless said). */
function creature(name = "Durgan (level 1)", own = {}) {
  const a = K.actor(name), t = K.place(a, col++, 0);
  t.light = { bright: 0, dim: 0, color: null, alpha: 0.5, animation: { type: null, speed: 5, intensity: 5 }, ...own };
  a.getActiveTokens = (linked, asDocs) => [asDocs ? t : t.object];   // as Foundry's: the documents when they are asked for
  return { a, t, now: () => [t.light.bright, t.light.dim] };
}
const end = async e => { await e.delete(); await pause(20); };

console.log("--- 1. two lights, ended in either order ([bright, dim] of the token)");
for (const [label, first, second] of [["the Glow first", 1, 0], ["the Torch first", 0, 1]]) {
  const { a, t, now } = creature("Durgan (level 1)", { bright: 0, dim: 1, color: "#112233" });   // its own light: dim 1
  const fx = [await put(a, TORCH, { origin: a })], seen = [now()];
  fx.push(await put(a, GLOW, { origin: a })); seen.push(now());
  await end(fx[first]); seen.push(now()); await end(fx[second]); seen.push(now());
  say(`Torch 4/4, then Glow 1/1; ${label}`, seen, [[4, 8], [4, 8], first === 1 ? [4, 8] : [1, 2], [0, 1]]);
  say("its own light is back, whole, and no longer kept", [t.light.color, t.getFlag(F, "ownLight") ?? null], ["#112233", null]);
}
{
  const { a, t, now } = creature(); await put(a, GLOW, { origin: a }); const dim = now(); await put(a, TORCH, { origin: a });
  say("the brighter one comes second", [dim, now(), t.light.color], [[1, 2], [4, 8], "#ff8800"]);
}

console.log("--- 2. the brightest: the most Bright squares, and Dim as far as any of them reaches");
const L = (bright, dim) => ({ bright, dim });
say("4/0 and 1/9: squares 5 to 10 stay Dim", E.brightestLight([L(1, 9), L(4, 0)]), L(4, 6));
say("1/1 and 1/6", E.brightestLight([L(1, 1), L(1, 6)]), L(1, 6));
say("0/2 alone; 0/0; none", [E.brightestLight([L(0, 2)]), E.brightestLight([L(0, 0)]), E.brightestLight([])], [L(0, 2), null, null]);
{ const { a, now } = creature(); await put(a, GLOW, { origin: a }); await put(a, HAZE, { origin: a }); say("Glow 1/1 and Haze 1/6 on one creature", now(), [1, 7]); }

console.log("--- 3. an applied Effect's light edited, taken out, and the Effect switched off and on");
{
  const { a, now } = creature(), e = await put(a, item("Lab Edited", lit(4, 4)), { origin: a }), edit = async rules => { await e.update({ [`flags.${F}.rules`]: rules.map(R.normRule) }); await E.refreshLight(a); };
  await edit(lit(1, 0).rules); say("edited from 4/4 to 1/0: it stays lit", now(), [1, 1]);
  await e.update({ disabled: true }); await pause(20); say("switched off", now(), [0, 0]);
  await e.update({ disabled: false }); await pause(20); say("switched on", now(), [1, 1]);
  await edit([]); say("the rule taken out", now(), [0, 0]);
}

console.log("--- 4. 'while they're Bloodied': the light follows the state");
{
  const { a, now } = creature(), rage = item("Lab Rage", { rules: [{ ...lit(2, 2).rules[0], when: ["self:bloodied"] }] });
  say("the sentence", R.sentence(R.normRule(rage.system.rules[0])), "They shed Bright light in a 2 Emanation and Dim light 2 squares further, while they're Bloodied.");
  await put(a, rage, { origin: a }); const seen = [now()];
  await a.update({ system: { damage: { bodyLethal: a.system.bdt } } }); await pause(30); seen.push(now());
  await a.update({ system: { damage: { bodyLethal: 0 } } }); await pause(30); seen.push(now());
  say("healthy, Bloodied, healed", seen, [[0, 0], [2, 4], [0, 0]]);
}

console.log("--- 5. a recast, a light replaced at once, another scene, an unlinked token");
{
  const { a, now } = creature(), e = await put(a, item("Lab Lamp", LAMP), { origin: a });
  const both = [e.delete(), put(a, item("Lab Lamp 2", lit(3, 0)), { origin: a })]; await Promise.all(both); await pause(20);
  say("one ends while another comes: the new one's light", now(), [3, 3]);
}
{
  const { a, t, now } = creature(), e = await put(a, TORCH, { origin: a });
  a.getDependentTokens = () => [t]; a.getActiveTokens = () => [];   // the GM looks at another scene
  await end(e); say("it ends while the GM looks at another scene: its token goes dark there too", now(), [0, 0]);
}
{
  const gob = creature("Goblin Sneak"), world = K.actor("Goblin Sneak"); await put(gob.a, TORCH, { origin: gob.a });
  world.getActiveTokens = () => [gob.t];   // the goblin of the sidebar: Foundry gives it its unlinked tokens too
  await E.refreshLight(world); say("the sidebar's goblin has no light: its unlinked token keeps its own creature's", gob.now(), [4, 8]);
}
done();
