// foundry/to-test.md, n934-classic-hit (v0.0.959): "The hit and the numbers in Classic".
// Do: With Look on Classic, have Aveline (level 1) hit an Orc Warrior with Smite and Apply the damage.
// Expect: A painted cut in a few held pictures; the token jolts and returns to its exact place; the number has a heart and breaks up at the end.
// Do: Do it again with a Critical.
// Expect: The number is gold and larger.
// Do: Have damage go to the Resolve of Aveline (level 1).
// Expect: The number has a brain.
// Do: Give the orc Hindered.
// Expect: Its text rises well clear of the token and there is time to read it.
// Do: Set Look to Modern and repeat one hit and one Critical.
// Expect: The Critical is gold and larger here too, and the token returns to its exact place.
//
// The system's own drawing runs on a recording surface: a clock the test turns (10 ms a frame), PIXI objects and canvases that keep what is done to them.
import { npcKit, recorder, check, needsEyes, pause, done } from "./_x-e.mjs";
const K = await npcKit();
const ave = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior");
await K.start([ave, 4, 5], [orc, 5, 5]);
K.setting("combatSfx", false); K.setting("rollAudio", false);

// ---- the recording surface
const film = { look: "classic", t: 1000, steps: new Set(), sprites: [], texts: [] };
Object.defineProperty(performance, "now", { value: () => film.t, configurable: true });
const { Thing, Sprite, Text, Graphics } = recorder(film);
const brush = c => new Proxy({ font: "", fillStyle: "" }, { get: (o, k) => (k in o ? o[k] : k === "measureText" ? s => ({ width: s.length * (parseInt(o.font.replace(/^900 /, "")) || 20) * 0.5 }) : k === "getImageData" || k === "createImageData" ? (...a) => ({ data: new Uint8ClampedArray(4 * (a.length > 2 ? a[2] * a[3] : a[0] * a[1])) })
  : (...a) => { c.did.push([k, o.fillStyle, o.font, ...a]); }), set: (o, k, v) => { o[k] = v; return true; } });
const page = { documentElement: { classList: { contains: c => c === "look-classic" && film.look === "classic" }, dataset: {}, style: {} }, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, addEventListener() {}, removeEventListener() {},
  createElement: () => { const c = { width: 0, height: 0, did: [] }, x = brush(c); c.getContext = () => x; return c; } };
globalThis.Image = class { set src(v) { this._src = v; setTimeout(() => this.onload?.(), 0); } get src() { return this._src; } };
globalThis.PIXI = { Sprite, Graphics, Container: Thing, Text, Texture: { from: c => ({ canvas: c, baseTexture: {}, destroyed: false, destroy() { this.destroyed = true; } }) }, SCALE_MODES: { NEAREST: 0 } };
foundry.canvas = { containers: { PreciseText: Text } };
canvas.interface = new Thing();
canvas.app.ticker = { add: f => film.steps.add(f), remove: f => film.steps.delete(f) };
const C0 = await K.mod("classicfx"), FT = await K.mod("floattext"); FT.registerFloatText();
for (const a of [ave, orc]) { const m = { x: a.token.x + 50, y: a.token.y + 50, destroyed: false, scale: { x: 1, y: 1, set() {} }, position: { set(x, y) { m.x = x; m.y = y; } } }; a.token.object.mesh = m; }
globalThis.document = page; C0.preloadNumberIcons(); await pause(10); globalThis.document = undefined;   // as floattext.mjs does when the canvas is ready
/** `fn`, then the clock until everything drawn is gone: { strike, number, jolts, still, texts } of what it drew over that creature. */
async function shoot(who, fn) {
  FT.clearColumns(); film.sprites.length = film.texts.length = 0;   // what the test's own healing queued isn't part of the shot
  const mesh = who.token.object.mesh, home = [mesh.x, mesh.y], jolts = new Set(), tracks = new Map(), t0 = film.t;
  globalThis.document = page;
  try {
    await fn(); await pause(20);
    for (let i = 0; i < 500 && film.steps.size; i++) { film.t += 10; for (const f of film.steps) f(); if (i < 3) await pause(2); if (mesh.x !== home[0] || mesh.y !== home[1]) jolts.add(Math.round((mesh.x - home[0]) * 10) / 10); for (const o of [...film.sprites, ...film.texts]) if (!o.destroyed) o.track.push({ at: film.t - t0, x: o.position.x, y: o.position.y, s: o.scale.x, a: o.alpha ?? 1 }); }
  } finally { globalThis.document = undefined; }
  const strike = film.sprites.find(s => s.width > 0), numbers = film.sprites.filter(s => s !== strike);
  return { strike, numbers, texts: [...film.texts], jolts: [...jolts], back: mesh.x === home[0] && mesh.y === home[1], left: canvas.interface.children.length, ran: film.steps.size === 0 };
}
/** What a painted number's first whole picture says: its words, its size, its ink, the icon drawn in it. */
const read = s => { const whole = s?.pics.at(-3)?.tx.canvas ?? s?.pics[0]?.tx.canvas, words = whole?.did.find(d => d[0] === "strokeText"), icon = whole?.did.map(d => d[3]?.src).find(Boolean) ?? ""; return { text: words?.[3] ?? "", size: parseInt((words?.[2] ?? "").replace(/^900 /, "")) || 0, icon }; };
const smite = async tier => { await orc.update({ "system.damage.bodyLethal": 0 }); K.ash.turnOf(ave); await K.fresh(ave); const [m] = await K.act(ave, "Smite", [orc], tier); return K.rollDamage(m); };
/** The hit's picture changes: how long each was held (ms). */
const holds = s => s.pics.map((p, i) => (s.pics[i + 1]?.at ?? s.gone) - p.at);

// ---- 1: Classic, a hit
let d = await smite(2);
const hit = await shoot(orc, () => K.applyAll(d)), n1 = hit.numbers[0], r1 = read(n1), lost = K.vigorLost(orc);
check("the cut is a few held pictures, then gone (v0.0.959's numbers: 7, 60 ms each)", hit.strike?.pics.length === 7 && new Set(hit.strike.pics.map(p => p.tx)).size === 7 && holds(hit.strike).every(h => h === 60) && hit.strike.destroyed, hit.strike && holds(hit.strike));
check("it stands on the orc's center", hit.strike?.track.every(p => p.x === 550 && p.y === 550), hit.strike?.track[0]);
check("the token jolts and is back in its exact place (v0.0.959's numbers: 5 px, then 3 back, then 1)", hit.jolts.join() === "5,-3,1" && hit.back, hit.jolts);
check("the number is the Vigor lost, with a heart", r1.text === `−${lost}` && /damage\/v\.svg$/.test(r1.icon), { r1, lost, all: hit.numbers.map(read) });
const parts = n1.pics.slice(-3).map(p => p.tx.canvas.did.filter(x => x[0] === "clearRect").length);
check("at its end it breaks up in two steps (its last fifth), and never fades", n1.pics.length >= 3 && n1.pics.at(-3).tx !== n1.pics.at(-2).tx && n1.pics.at(-2).tx !== n1.pics.at(-1).tx && parts[0] === 0 && n1.gone - n1.pics.at(-2).at < 0.25 * (n1.gone - n1.born) && n1.track.every(p => p.a === 1), { parts, holds: holds(n1) });
needsEyes("Whether the cut reads as painted.");

// ---- 2: Classic, a Critical
d = await smite(4);
check("(the hit is a Critical)", K.dmgOf(d).rows[0].crit === true, K.dmgOf(d).rows[0]);
const crit = await shoot(orc, () => K.applyAll(d)), n2 = crit.numbers[0], r2 = read(n2);
/** The colors a number is painted with, its layers' too. */
const NUMS = { gold: "#f0bc36", red: "#ff8a6e" }, inks = s => s.pics.length ? [...new Set(s.pics[0].tx.canvas.did.flatMap(x => (x[0] === "drawImage" && x[3]?.did ? x[3].did.map(y => y[1]) : [x[1]])))] : [];
check("a Critical's number is gold (a plain hit's is red)", inks(n2).includes(NUMS.gold) && !inks(n2).includes(NUMS.red) && inks(n1).includes(NUMS.red) && !inks(n1).includes(NUMS.gold), { crit: inks(n2), hit: inks(n1) });
check("and larger (v0.0.959's numbers: 28 px letters, not 23)", r2.size === 28 && r1.size === 23, { crit: r2.size, hit: r1.size });
check("its token returns to its exact place too", crit.jolts.length > 0 && crit.back, crit.jolts);

// ---- 3: Classic, damage to Aveline's Resolve
K.ash.turnOf(orc); await K.fresh(orc);
const { postCcDamage } = await K.mod("ccdamage"), blow = await postCcDamage({ actor: orc, title: "A Resolve hit", originUuid: orc.token.uuid, strike: false, traits: ["power"], groups: [{ tier: 2, comps: [{ pool: "M", sub: "Ps", total: 6, formula: "6" }] }], targets: [{ uuid: ave.token.uuid, name: ave.name, tier: 2, g: 0 }] });
const mind = await shoot(ave, () => K.applyAll(blow)), r3 = mind.numbers.map(read).find(x => /^−/.test(x.text)) ?? {};
check("damage to Resolve: the number has a brain", K.resolveLost(ave) > 0 && r3.text === `−${K.resolveLost(ave)}` && /damage\/r\.svg$/.test(r3.icon), { r3, lost: K.resolveLost(ave) });

// ---- 4: Classic, Hindered on the orc
const fx = await shoot(orc, () => K.give(orc, "Hindered", { origin: ave })), name = fx.numbers.find(s => /Hindered/.test(read(s).text)), end = name?.track.at(-1), h = Math.round(23 * 1.25);
check("Hindered's text ends clear above the orc: its lower edge over the token's top", !!name && end.y + h / 2 < orc.token.y && name.track[0].y > end.y, { from: name?.track[0].y, to: end?.y, top: orc.token.y });
check("it stays almost three times as long as a number (v0.0.959's numbers: 2.8 seconds, 0.98)", name?.gone - name?.born === 2800 && n1.gone - n1.born === 980, { fx: name?.gone - name?.born, number: n1.gone - n1.born });
needsEyes("Whether 2.8 seconds is time enough to read it.");

// ---- 5: Modern
film.look = "modern";
d = await smite(2); const plain = await shoot(orc, () => K.applyAll(d)), a = plain.texts[0];
d = await smite(4); const gold = await shoot(orc, () => K.applyAll(d)), b = gold.texts[0];
check("Modern: no painted pictures; a Critical's number is gold and a hit's isn't", !plain.numbers.length && !plain.strike && b?.style.fill === "#f0d48a" && a?.style.fill === "#f0a099", { hit: a?.style.fill, crit: b?.style.fill });
check("Modern: the Critical's is larger (v0.0.959's numbers: 28 px, not 23)", b?.style.fontSize === 28 && a?.style.fontSize === 23, { hit: a?.style.fontSize, crit: b?.style.fontSize });
check("Modern: the token jolts and returns to its exact place, both times", plain.jolts.length > 0 && gold.jolts.length > 0 && plain.back && gold.back, { plain: plain.jolts.length, gold: gold.jolts.length });
done();
