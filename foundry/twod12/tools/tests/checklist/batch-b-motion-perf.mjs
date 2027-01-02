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
await game.settings.set("core", "globalInterfaceVolume", 0.5);   // Foundry's own default: the chime follows it, 0 included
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

// ---- v0.1.25 (Lucas: the words over the tokens "ficaram movendo um em cima do outro e piscando" while the map pans and zooms)
// A PIXI whose objects have a place, a size and words (a letter is half as wide as it is high), so that two plates can be told to be one over another
const was = { PIXI: globalThis.PIXI, host: canvas.interface }; Hooks.callAll("canvasTearDown", canvas);
{
  const pt = (x, y) => ({ x, y, set(a, b2 = a) { this.x = a; this.y = b2; } });
  class Box { constructor() { this.children = []; this.position = pt(0, 0); this.scale = pt(1, 1); this.anchor = pt(0, 0); this.alpha = 1; this.destroyed = false; this.rect = null; } addChild(...a) { for (const c of a) { this.children.push(c); c.parent = this; } return a[0]; } addChildAt(c) { this.children.unshift(c); c.parent = this; return c; } removeChild(c) { this.children = this.children.filter(x => x !== c); c.parent = null; return c; } removeChildren() { return this.children.splice(0); } destroy() { this.destroyed = true; }
    get area() { return this.rect ?? this.children.map(c => c.area).reduce((a, c) => [Math.max(a[0], c[0]), Math.max(a[1], c[1])], [0, 0]); } get width() { return this.area[0] * this.scale.x; } get height() { return this.area[1] * this.scale.y; } getLocalBounds() { return { width: this.area[0], height: this.area[1] }; } }
  class Graphics extends Box { drawRect(x, y, w, h) { this.rect ??= [w, h]; return this; } } for (const k of ["clear", "lineStyle", "beginFill", "endFill", "drawCircle", "drawPolygon", "moveTo", "lineTo", "closePath", "quadraticCurveTo"]) Graphics.prototype[k] = function () { return this; };
  class Text extends Box { constructor(t, st) { super(); this.text = t; this.rect = [t.length * st.fontSize * 0.5, st.fontSize * 1.2]; } }
  globalThis.PIXI = { Container: Box, Graphics, Text, Sprite: { from: () => new Box() } }; canvas.interface = new Box();
}
(await K.mod("fearline")).registerFearLine();
const MK = await K.mod("mapmark"), words = l => all(l).filter(x => typeof x.text === "string" && x.text).map(x => x.text);
/** The plates over the tokens now: [{ words, left, right, top, bottom }], their place on the map. */
const plates = () => canvas.interface.children.flatMap(l => all(l)).filter(b => words(b).length && !all(b).some(c => c !== b && words(c).length)).map(b => { const w = b.width, h = b.height; return { words: words(b).join(" / "), left: b.position.x - w / 2, right: b.position.x + w / 2, top: b.position.y - h, bottom: b.position.y }; }).filter(p => /[a-z]/.test(p.words));
const cross = () => { const l = plates(), out = []; l.forEach((a, i) => l.slice(i + 1).forEach(b => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.push(`${a.words} x ${b.words}`); })); return out; };
const spots = () => plates().map(p => `${p.words}@${Math.round((p.left + p.right) / 2)},${Math.round(p.bottom)}`).sort().join(" | ");
await K.give(ally, "Provoked", { origin: orc }); await zoom(1); ally.token.object.controlled = true; Hooks.callAll("controlToken", ally.token.object, true); await pause(60);
const both = plates().map(p => p.words).join(" | ");
check("the Reaction's words and the Provoked plate are on the map together", /Shield of Faith\?/.test(both) && /held/.test(both) && / by Orc/.test(both), both);
const seenAt = {}, over = []; let drawings = 0, top = null;
for (let k = 0; k <= 120; k++) {   // the zoom of the live look: 0.6 to 1.8 and back
  const z = 1.2 + 0.6 * Math.sin(k / 20); canvas.stage.scale = { x: z, y: z }; Hooks.callAll("canvasPan", canvas, { x: 300, y: 200, scale: z }); await pause(3);
  if (layer()?.children[0] !== top) { top = layer().children[0]; drawings++; } over.push(...cross()); (seenAt[MK.zoomScale()] ??= new Set()).add(spots());
}
check("never one over another while the map zooms", !over.length, [...new Set(over)]);
check("one place for each at each step of the zoom, and drawn again only at a step (6 steps, there and back)", Object.values(seenAt).every(s => s.size === 1) && drawings <= 12, [Object.entries(seenAt).map(([k, s]) => [k, s.size]), drawings]);
await K.give(ally, "Provoked", { origin: orc }); await zoom(1); ally.token.object.controlled = false; Hooks.callAll("controlToken", orc.token.object, false);
const dim = () => all(layer()).filter(x => x.alpha > 0 && x.alpha < 0.3).length; Hooks.callAll("canvasPan", canvas, { x: 400, y: 200, scale: 1 }); Hooks.callAll("hoverToken", orc.token.object, true); await pause(40); const passing = dim();
await pause(200); Hooks.callAll("hoverToken", orc.token.object, true); await pause(40); const pointed = dim(); Hooks.callAll("hoverToken", orc.token.object, false); await pause(40);
check("a token that passes under a mouse at rest while the map pans dims nothing; one pointed at still does", passing === 0 && pointed > 0, [passing, pointed]);
globalThis.PIXI = was.PIXI; canvas.interface = was.host; Hooks.callAll("canvasTearDown", canvas);

// ---- the setting
await MO.rxClick(offer(), pageOf(offer().content).querySelector('[data-twod12="rxPass"]'), {}); await first.landed;
await game.settings.set("twod12", "combatSfx", false); const mute = await trigger(), silent = notes.length;
await MO.rxClick(offer(), pageOf(offer().content).querySelector('[data-twod12="rxPass"]'), {}); await mute.landed;
await game.settings.set("twod12", "combatSfx", true); const loud = await trigger();
check('"Hit and collision sounds" off: the Reaction is offered with no chime (on again, it plays)', mute.offered && silent === 0 && loud.offered && notes.length === rung.length, [silent, notes.length]);
needsEyes("In Foundry: the chime heard; the pan, the hover and the zoom smooth with the discs, the light levels and the arrow on.");
done();
