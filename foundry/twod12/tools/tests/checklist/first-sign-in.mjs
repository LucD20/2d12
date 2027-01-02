// foundry/to-test.md, first-sign-in (v0.1.52): "The first sign in window".
// Do: Load the world. Expect: The window opens by itself about 2 seconds after the world is ready, after any question about updating the sheets. The three loops play. The level picked fits your present settings.
// Do: Switch AP off, then Movement off. Expect: The example at the right changes to that switch, on its Off side. "2 changed" shows above the list.
// Do: Press Next, pick Classic, then play each sound. Expect: The whole interface turns Classic at once, and each Play button is heard (none at Foundry's Interface volume 0).
// Do: Press Finish and load the world again. Expect: It doesn't open. 2d12 Settings shows what you picked.
// Do: In a fight, use an Action, then drag a token through an enemy's space. Expect: The Action takes no AP. The drag goes through and spends nothing: v150-by-hand.mjs.
// The real window in the real elements, its real "ready" hook; the waits it asks for are counted, and run ten times faster. t801 has its texts, its pictures and who is asked what.
import fs from "node:fs";
import { check, needsEyes, note, done } from "./_kit.mjs";
import { switches } from "./_x-g.mjs";
const B = await switches(), { K, $, $$, text, El, Ev } = B, F = "twod12", ID = "twod12-first";
const FS = await K.mod("firstsignin"), AL = await K.mod("autolevel"), RF = await K.mod("riffs"), RA = await K.mod("rollaudio"), RE = await K.mod("refresh");
El.prototype.play = async function () { this.playing = true; }; El.prototype.pause = function () { this.playing = false; };
const inst = foundry.applications.instances, win = () => inst.get(ID), el = () => win()?.element, get = k => game.settings.get(F, k), root = document.documentElement;
const turned = async (box, how = !box.checked) => { if (box.type === "radio") for (const o of $$(`input[name="${box.name}"]`, el())) o.checked = false; box.checked = how; box.dispatchEvent(new Ev("change")); await B.pause(20); };
/** What the module does at "ready", taken from its own registration. */
const ready = () => { const once = Hooks.once, reg = game.settings.register, got = []; try { Hooks.once = (h, f) => { if (h === "ready") got.push(f); }; game.settings.register = () => {}; FS.registerFirstSignIn(); } finally { Hooks.once = once; game.settings.register = reg; } return got; };
const real = globalThis.setTimeout; let asked = []; const fast = on => { globalThis.setTimeout = on ? (f, ms = 0, ...a) => { asked.push(ms); return real(f, ms >= 200 ? ms / 10 : ms, ...a); } : real; };
const pause = ms => new Promise(r => real(r, ms));

// ---- 1: the world is loaded for the first time
check("it was not over this world, whose first sign in is done", !win());
K.setting("signedInTable", false); K.setting("signedInMe", false); const go = ready();
check("it hangs on \"ready\", once", go.length === 1, go.length);
fast(true); asked = []; let over = go[0](); await pause(100); const early = !!win(); await over; fast(false); await pause(30);
check("it opens by itself, 1.5 seconds after the world is ready (and the time a window takes to draw)", !early && !!win() && asked.filter(ms => ms >= 500).join() === "1500", { early, open: !!win(), asked: asked.filter(ms => ms >= 500) });
check("a GM's has both steps", $$(".sw-tab", el()).map(text).join() === "Table,Me", $$(".sw-tab", el()).map(text));
const films = $$(".fs-level video", el()); check("the three levels' loops are asked to play, muted, again and again", films.length === 3 && films.every(v => v.playing && v.muted && v.hasAttribute("loop")), films.map(v => [v.getAttribute("src"), v.playing]));
check("their files are films (WebM) of some length", films.every(v => { const b = fs.readFileSync(new URL(`../../../${v.getAttribute("src").split("systems/twod12/")[1]}`, import.meta.url)); return b.length > 10000 && b.readUInt32BE(0) === 0x1a45dfa3; }));
await win().close();
fast(true); over = go[0](); RE.askRefresh("The 2d12 system was updated.").catch(() => {}); await pause(20); const ask = $(".pickwin"); await pause(700);
check("while the question about updating the sheets is up, it waits", /Update from the compendium/.test(text(ask)) && ask.isConnected && !win(), { ask: text(ask).slice(0, 60), open: !!win() });
await B.press($("[data-cancel]", ask)); await over; fast(false); await pause(30); check("the question answered, it opens", !!win() && !$(".pickwin")); await win().close();
const picked = async set => { for (const [k, v] of Object.entries(set)) K.setting(k, v); FS.openFirstSignIn(); await pause(30); const r = $$('input[name="fs-level"]', el()).filter(x => x.checked).map(x => x.value).join(); await win().close(); return r; };
const L = Object.fromEntries(AL.LEVELS.map(l => [l.id, l.set])), fits = {}; for (const id of ["none", "partial", "full"]) fits[id] = await picked(L[id]); const near = await picked({ ...L.partial, autoAp: false }); await picked(L.full);
check("the level picked is the world's own, and the nearest one when a switch differs", fits.none === "none" && fits.partial === "partial" && fits.full === "full" && near === "partial", { ...fits, near });

// ---- 2: two switches off
FS.openFirstSignIn(); await pause(30);
const ex = () => ({ name: text($(".fs-ex .fs-h3", el())), side: $$(".fs-tab.on", el()).map(text).join(), film: $(".fs-ex video", el())?.getAttribute("src").split("/").at(-1), says: text($(".fs-ex .fs-cap", el())), plays: $(".fs-ex video", el())?.playing });
const off = k => FS.SWITCHES.flatMap(g => g.list).find(s => s.key === k).off, box = k => $(`input[data-sw="${k}"]`, el());
await turned(box("autoAp"), false); const e1 = ex(), n1 = text($(".fs-status .sw-mark b", el())); await turned(box("autoMovement"), false); const e2 = ex(), n2 = text($(".fs-status .sw-mark b", el()));
check("AP off: the example is AP's, on its Off side, and plays", e1.name === "AP" && e1.side === "Off" && e1.film === "ap-off.webm" && e1.says === off("autoAp") && e1.plays, e1);
check("then Movement off: Movement's", e2.name === "Movement" && e2.side === "Off" && e2.film === "movement-off.webm" && e2.says === off("autoMovement") && e2.plays, e2);
const list = $(".fs-list", el()); check("\"1 changed\", then \"2 changed\", above the list of switches", n1 === "1 changed" && n2 === "2 changed" && list.children[0].classList.contains("fs-status"), [n1, n2, list.children[0].className]);

// ---- 3: Next, Classic, the sounds
await B.press($('.sw-foot [data-act="next"]', el())); await pause(20); check("Next goes to the Me step, on the look, Modern picked", text($(".fs-stage h2", el())) === text($('.fs-merow[data-me="look"]', el())).replace(/Modern$/, "") && $('input[data-me-key="look"][value="modern"]', el()).checked, text($(".fs-stage h2", el())));
const classic = () => root.classList.contains("look-classic"), was = classic(); $('input[data-me-key="look"][value="classic"]', el()).checked = true; $('input[data-me-key="look"][value="classic"]', el()).dispatchEvent(new Ev("change")); const now = classic();
check("picking Classic turns the whole page Classic in the same moment, with nothing saved", !was && now && get("look") === "modern", { was, now, saved: get("look") });
await pause(20); await win().close(); check("closed unsaved, it is Modern again", !classic());
// each Play: what starts, and reaches the speakers
const heard = []; { const ramp = v => ({ value: v, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} }), node = (c, o) => ({ to: [], connect(x) { this.to.push(x); return x; }, disconnect() {}, ...o }), out = (c, n, seen = new Set()) => n === c.destination || (!seen.has(n) && !!seen.add(n) && (n.to ?? []).some(x => out(c, x, seen))), src = (c, o) => { const n = node(c, o); n.start = () => { if (out(c, n)) heard.push(1); }; n.stop = () => {}; return n; };
  globalThis.AudioContext = class { state = "running"; sampleRate = 44100; currentTime = 0; destination = {}; resume() { return Promise.resolve(); } createBuffer(c, n) { return { getChannelData: () => new Float32Array(Math.min(n, 64)) }; } createGain() { return node(this, { gain: ramp(1) }); } createBiquadFilter() { return node(this, { frequency: ramp(0), Q: ramp(0) }); } createBufferSource() { return src(this, {}); } createOscillator() { return src(this, { frequency: ramp(0), detune: ramp(0) }); } }; }
game.settings.set("core", "globalInterfaceVolume", 0.5); const old = RA.sharedAudioContext(); if (old && !(old instanceof AudioContext)) old.state = "closed";
K.setting("combatSfx", false); FS.openFirstSignIn(); await pause(30); await B.press($('.sw-tab[data-step="me"]', el())); await pause(20); fast(true); const rows = [];
for (const key of ["heroSounds", "enemySounds", "combatSfx", "rxChime"]) { await B.press($(`[data-me="${key}"]`, el())); await pause(15); for (const p of $$(".fs-stage [data-play]", el()).map(b => b.dataset.play)) { heard.length = 0; const b = $(`[data-play="${p}"]`, el()); B.press(b, { wait: 5 }); await pause(5); const lit = b.classList.contains("playing"); await B.until(() => !b.classList.contains("playing"), 4000); rows.push({ p, lit, n: heard.length }); } }
fast(false); const sets = Object.keys(RF.SOUND_SETS), want = [...sets.map(s => `${s}/heroes`), ...sets.map(s => `${s}/enemies`), "hit", "chime"];
check("there are 12 Play buttons, one a sound set and a side, the hit and the chime", rows.map(r => r.p).join() === want.join() && want.length === 12, rows.map(r => r.p));
check("each lights up and sends sound out, though this browser's own sounds are off", rows.every(r => r.lit && r.n > 0), rows); K.setting("combatSfx", true);
const { chime } = await K.mod("hud"), rings = async v => { await game.settings.set("core", "globalInterfaceVolume", v); heard.length = 0; chime(); await pause(60); return heard.length; }, loud = await rings(0.5), mute = await rings(0); await game.settings.set("core", "globalInterfaceVolume", 0.5);
check("with Foundry's Interface volume at 0 the chime makes no sound", loud > 0 && mute === 0, { at50: loud, at0: mute });
const files = sets.filter(s => s !== "steel").flatMap(s => RF.SIDES.flatMap(d => RF.RIFFS.map(n => `sounds/riffs/${s}/${d}/${n}.ogg`))), bad = files.filter(f => { try { return fs.readFileSync(new URL(`../../../${f}`, import.meta.url)).toString("latin1", 0, 4) !== "OggS"; } catch (e) { return true; } }); check(`the ${files.length} recorded sounds are there, and are Ogg files`, !bad.length, bad);

// ---- 4: Finish, and the next load
await B.press($('.sw-tab[data-step="table"]', el())); await pause(20); await turned(box("autoAp"), false); await turned(box("autoMovement"), false); await B.press($('.sw-foot [data-act="next"]', el())); await B.press($('[data-me="look"]', el())); await pause(20); await turned($('input[data-me-key="look"][value="classic"]', el()), true);
const last = $(".sw-foot .go", el()); check("the last step's button is Finish", text(last) === "Finish", text(last)); await B.press(last); await pause(60);
check("Finish saves what was picked, and closes it", !win() && get("autoAp") === false && get("autoMovement") === false && get("autoTurns") === true && get("look") === "classic" && classic(), { open: !!win(), ap: get("autoAp"), move: get("autoMovement"), look: get("look") });
check("and notes both steps as done", get("signedInTable") === true && get("signedInMe") === true); fast(true); await ready()[0](); await pause(300); fast(false); check("the world loaded again: it doesn't open", !win());
(await K.mod("settingswin")).openSettingsWindow(); await pause(40); const W = inst.get("twod12-settings").element;
const shown = async (tab, key) => { await B.press($(`.sw-tab[data-tab="${tab}"]`, W)); await pause(10); for (const g of $$(".sw-grp", W).map(b => b.dataset.group)) { await B.press($(`.sw-grp[data-group="${g}"]`, W)); await pause(10); const c = $(`.sw-pane [data-k="${key}"]`, W); if (c) return c.type === "checkbox" ? text(c.closest(".sw-tog")) : c.value; } return "not there"; };
const S = { ap: await shown("world", "autoAp"), move: await shown("world", "autoMovement"), turns: await shown("world", "autoTurns"), look: await shown("client", "look") };
check("2d12 Settings shows what was picked", S.ap === "Off" && S.move === "Off" && S.turns === "On" && S.look === "classic", S);
note("Step 5 (no AP, no squares, through an enemy's space) is v150-by-hand.mjs's.");
needsEyes("the reload itself, the films as they play, how the Classic page looks, the sounds by ear (live-tests/recipes-g.mjs)");
done();
