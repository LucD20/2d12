// foundry/to-test.md, n935-guitar (v0.1.56): "Recorded sounds on the rolls".
// Setup: As the GM, with a second client open: on both, 2d12 Settings, Me, Sound, set Players' roll sounds and Enemies' roll sounds to Guitar and save. Turn on the roll animation.
// Do: Attack an Orc Warrior with Aveline (level 1) a few times and roll the damage.   Expect: Both clients hear a guitar note on each number and a riff on
//   the result. The tally stays until the riff fades, and the riff isn't cut off.
// Do: Have the orc attack her.                                                        Expect: Its notes and riff are a darker set.
// Do: Turn the roll animation off and attack again.                                   Expect: Only the result plays, after the 3D dice stop.
// Do: On the second client, turn off Hit and collision sounds, then attack again.     Expect: The second client is silent.
// Do: On the GM's client only, set Players' roll sounds back to Steel and leather. Turn the second client's Hit and collision sounds on again, then attack.
//   Expect: The GM hears the old sounds and the second client the guitar.
// Do: On the GM's client, set Players' roll sounds to Arcade and Enemies' roll sounds to Town drums. Attack, then have the orc attack.
//   Expect: The GM hears Arcade for Aveline and Town drums for the orc.
// Two clients (_x-f.mjs). The browser's audio is a stand-in: it writes down which file (read from sounds/riffs) or made-up cue ("steel") is started, and
// when. A file isn't decoded: each is given 1.7 s of sound, longer than the tally's own hold, so what waits for the riff shows.
import { check, needsEyes, done } from "./_kit.mjs";
import { seats } from "./_x-f.mjs";
const RING = 1700;   // on the clients' clock, which runs three times as fast as the wall's (options.speed)
const T = await seats({
  users: [{ id: "gm", isGM: true }, { id: "p2", name: "Second client" }],
  world: async (K, X) => { const a = K.actor("Aveline (level 1)"), o = K.actor("Orc Warrior"); K.place(a, 5, 5); K.place(o, 6, 5); for (const x of K.scene.tokens) x.displayName = 50; K.combat(a, o); },
  options: { speed: 3 }
});
const both = (fn, ...a) => T.all(fn, ...a);
await both(async (K, X, ring) => { CONFIG.sounds = { dice: "sounds/dice.wav" }; X.audio({ rings: ring / 1000 }); await game.settings.set("twod12", "autoApplyDamage", false).catch(() => {}); for (const [k, v] of [["rollAnim", true], ["heroSounds", "guitar"], ["enemySounds", "guitar"]]) await game.settings.set("twod12", k, v); await (await K.mod("riffs")).loadRiffs(); }, RING);
await T.gm(async (K, X) => { await game.combat.startCombat(); await X.pause(120); });
/** Every client's diary of one roll: the sounds in order, when its tally bar began to fade and when it was gone. */
const listen = async (go, ...args) => {
  await both((K, X) => { X.log.length = 0; X.tally = { shown: 0, fade: 0, gone: 0 }; clearInterval(X.eye); X.eye = setInterval(() => { const a = document.querySelector(".ra-anchor"), t = X.tally; if (a && !t.shown) t.shown = X.at(); if (a?.classList.contains("fade-out") && !t.fade) t.fade = X.at(); if (!a && t.shown && !t.gone) t.gone = X.at(); }, 8); });
  await T.gm(go, ...args);
  return both(async (K, X) => { const l = () => X.log.filter(x => ["riff", "steel"].includes(x.what)); await X.until(() => (X.tally.shown ? X.tally.gone : l().length), game.settings.get("twod12", "combatSfx") === false ? 700 : 9000); await X.pause(80); return { riffs: l().filter(x => x.what === "riff").map(x => x.riff), at: l().filter(x => x.what === "riff").map(x => x.at), steel: l().filter(x => x.what === "steel").length, foundry: X.log.filter(x => x.what === "foundry").length, fades: X.log.filter(x => x.what === "fade").map(x => x.at), landed: X.log.filter(x => x.what === "landed").map(x => x.at), ...X.tally }; });
};
const attack = async (K, X, by, on, faces) => { const a = X.actor(by), l = a.items.filter(i => i.name === "Basic Attack" && i.type === "action"); for (let i = 0; i < 2 && game.combat.combatant !== X.c(by); i++) { await game.combat.nextTurn(); await X.pause(60); } await X.use(a, l[0], [X.actor(on).token], faces); };
const eachOf = (o, ask) => ["gm", "p2"].every(id => ask(o[id]));

const r1 = await listen(attack, "Aveline", "Orc Warrior", [7, 9]);
check("Foundry's own dice sound isn't heard under the guitar (v0.1.25: it was, in the first live run)", eachOf(r1, d => d.foundry === 0), [r1.gm.foundry, r1.p2.foundry]);
const nums = await T.gm(K => K.messages.findLast(m => m.getFlag("twod12", "rollAnim")).getFlag("twod12", "rollAnim"));
check("both clients play the same guitar, all of it the heroes' set, no steel cue", eachOf(r1, d => d.riffs.length > 2 && d.riffs.every(f => f.startsWith("guitar/heroes/")) && d.steel === 0) && r1.gm.riffs.join() === r1.p2.riffs.join(), r1);
check("a note for each number: each die, their sum, each modifier", eachOf(r1, d => d.riffs.filter(f => /step/.test(f)).length === nums.dice.length + 1 + nums.mods.length && d.riffs.slice(0, 3).join() === "guitar/heroes/step1,guitar/heroes/step2,guitar/heroes/step3"), { r1: r1.gm.riffs, dice: nums.dice.length, mods: nums.mods });
check("a riff on the result, the Tier's own, last", nums.tier === 2 && eachOf(r1, d => d.riffs.at(-1) === "guitar/heroes/tier2" && d.riffs.filter(f => /tier/.test(f)).length === 1), r1.gm.riffs);
check("the tally stays until the riff has rung out", eachOf(r1, d => d.fade - d.at.at(-1) >= RING - 40), { gm: r1.gm.fade - r1.gm.at.at(-1), p2: r1.p2.fade - r1.p2.at.at(-1) });
check("the riff isn't cut off: nothing turns it down while it rings", eachOf(r1, d => !d.fades.some(f => f > d.at.at(-1) - 5 && f < d.at.at(-1) + RING)), r1.gm.fades);

const rd = await listen(async (K, X) => { const e = page => page, m = K.messages.findLast(x => x.getFlag("twod12", "rollAnim")), b = X.el(m).querySelector('[data-twod12="damage"], [data-twod12="ccDamage"]') ?? X.el(m).querySelectorAll("button").find(b => X.words(b) === "Damage"); b.click(); await X.until(() => X.windows().length || X.tally.shown || X.log.length, 1500); const w = X.windows()[0]; w?.element.querySelectorAll("button").findLast(b => /^(Roll|Damage)/.test(X.words(b)))?.click(); });
check("the damage: its total is a riff of the heroes' set, on both clients", eachOf(rd, d => d.riffs.at(-1) === "guitar/heroes/damage"), rd);

const r2 = await listen(attack, "Orc Warrior", "Aveline", [6, 9]);
check("the orc's notes and riff are the enemies' set, on both clients", eachOf(r2, d => d.riffs.length > 2 && d.riffs.every(f => f.startsWith("guitar/enemies/")) && /guitar\/enemies\/tier\d/.test(d.riffs.at(-1)) && d.steel === 0), r2);

// the roll animation off, and 3D dice that take 300 ms to stop
await both(async (K, X) => { X.dsn(300); await game.settings.set("twod12", "rollAnim", false); });
const r3 = await listen(attack, "Aveline", "Orc Warrior", [10, 11]);
check("with the roll animation off only the result plays: one riff, no notes, no tally", eachOf(r3, d => d.riffs.length === 1 && /^guitar\/heroes\/tier\d$/.test(d.riffs[0]) && d.steel === 0 && !d.shown), r3);
check("it plays after the 3D dice stop", eachOf(r3, d => d.landed.length === 1 && d.at[0] >= d.landed[0]), r3);

await T.p2(() => game.settings.set("twod12", "combatSfx", false));
const r4 = await listen(attack, "Aveline", "Orc Warrior", [7, 9]);
check("with Hit and collision sounds off the second client is silent, the GM's still plays", r4.p2.riffs.length === 0 && r4.p2.steel === 0 && r4.p2.foundry === 0 && r4.gm.riffs.length === 1, r4);

await T.p2(() => game.settings.set("twod12", "combatSfx", true)); await T.gm(() => game.settings.set("twod12", "heroSounds", "steel"));
const r5 = await listen(attack, "Aveline", "Orc Warrior", [7, 9]);
check("the GM back on Steel and leather hears the old cue and no guitar, the second client the guitar", r5.gm.steel > 0 && r5.gm.riffs.length === 0 && r5.p2.riffs.join() === "guitar/heroes/tier2" && r5.p2.steel === 0, r5);
check("with Steel and leather Foundry's dice sound stays, for that player alone", r5.gm.foundry === 1 && r5.p2.foundry === 0, [r5.gm.foundry, r5.p2.foundry]);
// v0.1.56: a set for each side
await T.gm(async K => { await game.settings.set("twod12", "heroSounds", "arcade"); await game.settings.set("twod12", "enemySounds", "town"); await (await K.mod("riffs")).loadRiffs(); });
const r7 = await listen(attack, "Orc Warrior", "Aveline", [6, 9]), r6 = await listen(attack, "Aveline", "Orc Warrior", [7, 9]);   // the orc first: Aveline has spent her AP
check("Arcade for the players' rolls and Town drums for the enemies', on the GM's client alone", /^arcade\/heroes\/tier\d$/.test(r6.gm.riffs.join()) && /^town\/enemies\/tier\d$/.test(r7.gm.riffs.join()) && [r6, r7].every(r => r.gm.steel === 0 && r.p2.riffs.every(f => f.startsWith("guitar/"))), [r6.gm.riffs, r7.gm.riffs, r6.p2.riffs, r7.p2.riffs]);
needsEyes("How it sounds: the enemies' set darker, the riff's end not cut, on the real speakers.");
await T.stop(); done();
