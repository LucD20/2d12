// foundry/to-test.md, batch-b-motion-perf (v0.0.773): "Smooth pan with Reactions/Conditions/Light overlay & unified Reaction chime".
// Setup: Put 3 conditions on Orc Warrior (with Condition discs on), turn on the Light levels overlay, and trigger Shield of Faith on Aveline (level 1)
// so the Reaction arrow is live.
// Do: Listen as the Reaction triggers.  Expect: The bronze Reaction chime plays.
// Do: Pan the canvas and hover tokens.  Expect: It stays smooth, without the Reaction arrows flickering or the Light levels stuttering.
// Do: Zoom.  Expect: The Reaction pin rescales cleanly.
// Do: Turn "Hit and collision sounds" off and trigger a Reaction.  Expect: No chime.
// Here: the notes the browser is asked to play (an AudioContext that writes them down), and what the Reaction's marks on the map are asked to do on a
// pan and on a zoom. How it sounds, and how smooth it is, are for the eyes and ears.
import { mapTable, pageOf, check, needsEyes, done, pause, until, aim } from "./_x-c.mjs";
const K = await mapTable();
const MO = await K.mod("moment"), A = await K.mod("actions");
const aveline = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior"), ally = K.actor("Durgan (level 1)"); K.place(aveline, 7, 5); K.place(orc, 5, 5); K.place(ally, 6, 5);
const notes = [], param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }), link = x => x;
globalThis.AudioContext = class { currentTime = 0; state = "running"; destination = {}; createGain() { return { gain: param(), connect: link }; } createOscillator() { const w = { frequency: param(), connect: link, start: at => notes.push({ hz: Math.round(w.frequency.value), at }), stop() {} }; return w; } };
(await K.mod("impactfx")).registerImpactFx(); (await K.mod("rxoverlay")).registerOverlaySetting();
await K.startFight([aveline, orc, ally]); MO.registerMomentHooks(); await K.openHud(aveline);
for (const h of ["createChatMessage", "updateChatMessage"]) Hooks.on(h, m => MO.rxRender(m, pageOf(m.content)));   // Foundry draws the message: twod12.mjs hands it to rxRender
await K.own(aveline, "Shield of Faith", "action").unsetFlag("twod12", "offer");
aim(aveline, orc); await K.play(aveline, K.own(aveline, "Judge", "action"));
game.combat.turn = game.combat.turns.findIndex(c => c.actor === orc);
const offer = () => K.messages.findLast(m => m.flags.twod12?.rx && !m.flags.twod12.rx.done && /Shield of Faith/.test(m.content));
/** The orc's Strike would damage Durgan: Shield of Faith is offered, and the damage waits. */
const trigger = async () => {
  await K.co(orc).update({ "flags.twod12.ap": 4 }); aim(orc, ally); notes.length = 0;
  const card = (await K.play(orc, K.own(orc, "Basic Attack", "action"))).msgs.find(m => m.getFlag("twod12", "action")); await A.openDamage(card, { shift: true });
  const landed = K.apply(card); await until(offer); await until(() => notes.length, 600); await pause(50); return { offered: !!offer(), landed };
};

const first = await trigger(), rung = [...notes], hum = rung.filter(n => n.hz === 392 || n.hz === 523);
check("the Reaction is offered and the chime plays: the bronze bell, struck twice (G4, then C5)", first.offered && hum.length === 2 && hum[1].at > hum[0].at, rung);

// ---- its marks on the map
const layer = () => canvas.interface.children.find(c => c.name === "twod12-rxoverlay"), all = c => (c?.children ?? []).flatMap(x => [x, ...all(x)]);
const zoom = async z => { canvas.stage.scale = { x: z, y: z }; Hooks.callAll("canvasPan", canvas, { x: 300, y: 200, scale: z }); await pause(60); };
/** The marks drawn now: how many, which objects, and the sizes other than 1 (the pins' and plates'). */
const marks = () => { const l = all(layer()); return { n: l.length, top: layer()?.children[0], sizes: [...new Set(l.map(x => x.scale.x).filter(x => x !== 1))] }; };
await zoom(1); await until(() => marks().n); const still = marks();
for (const x of [500, 900, 1300]) { Hooks.callAll("canvasPan", canvas, { x, y: 200, scale: 1 }); await pause(30); }
const panned = marks();
check("a pan leaves the Reaction's marks as they are drawn (they are not drawn again)", still.n > 0 && panned.top === still.top && !still.top.destroyed, [still.n, panned.n]);
await zoom(0.8); const out = marks(); await zoom(1.25); const near = marks();
check("a zoom draws them again at the size that keeps the pin the same on the screen, and the old ones are gone", still.top.destroyed && out.top.destroyed && out.n === still.n && near.n === still.n && !still.sizes.length && out.sizes.join() === "1.25" && near.sizes.join() === "0.8", [still.sizes, out.sizes, near.sizes, still.n, out.n, near.n]);

// ---- the setting
await MO.rxClick(offer(), pageOf(offer().content).querySelector('[data-twod12="rxPass"]'), {}); await first.landed;
await game.settings.set("twod12", "combatSfx", false); const mute = await trigger(), silent = notes.length;
await MO.rxClick(offer(), pageOf(offer().content).querySelector('[data-twod12="rxPass"]'), {}); await mute.landed;
await game.settings.set("twod12", "combatSfx", true); const loud = await trigger();
check('"Hit and collision sounds" off: the Reaction is offered with no chime (on again, it plays)', mute.offered && silent === 0 && loud.offered && notes.length === rung.length, [silent, notes.length]);
needsEyes("In Foundry: the chime heard; the pan, the hover and the zoom smooth with the discs, the light levels and the arrow on.");
done();
