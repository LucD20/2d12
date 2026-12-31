// The Play buttons: the system's own rollaudio.mjs and riffs.mjs, with stand-ins for the few things they ask Foundry. Nothing plays by itself.
let mode = "steel";
globalThis.game = { settings: { get: (s, k) => (k === "rollSounds" ? mode : k === "globalInterfaceVolume" ? 0.6 : true) }, actors: { get: () => null }, scenes: { get: () => null } };
globalThis.foundry = { utils: { getRoute: p => new URL(`../${p.replace("systems/twod12/", "")}`, import.meta.url).href } };
globalThis.fromUuidSync = u => ({ uuid: u, type: u === "enemies" ? "npc" : "character", prototypeToken: { disposition: u === "enemies" ? -1 : 1 } });
const RA = await import("./rollaudio.mjs"), RF = await import("./riffs.mjs");
const wait = ms => new Promise(r => setTimeout(r, ms));
let turn = 0;
/** A copy of hud.mjs chime(): two strikes of a small bronze hand bell. */
function chime() {
  const ctx = RA.sharedAudioContext(); if (!ctx) return;
  const t = ctx.currentTime, base = 392, out = ctx.createGain(); out.gain.value = 0.16 * RA.interfaceVolume(); out.connect(ctx.destination);
  const strike = (at, k) => [[0.5, 0.35, 2.4], [1, 0.6, 1.8], [1.2, 0.3, 1.4], [1.5, 0.22, 1.1], [2, 0.4, 0.9], [2.74, 0.12, 0.5], [4.2, 0.06, 0.3]].forEach(([r, a, d]) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = base * k * r;
    g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(a, t + at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d);
    o.connect(g).connect(out); o.start(t + at); o.stop(t + at + d + 0.05);
  });
  strike(0, 1); strike(0.32, 1.335);
}
/** what: steel | heroes | enemies (one roll: two dice, the Modifier, a Boon, a Critical), hit (three dice of damage), chime. Resolves when it has ended. */
export async function play(what) {
  const me = ++turn, live = () => me === turn;
  if (what === "chime") { chime(); return wait(1500); }
  if (what === "hit") { for (const step of [0, 1, 2]) { if (!live()) return; RA.playRollCue("dmgTick", { step, pool: "body" }); await wait(230); } if (live()) RA.playRollCue("dmgTotal"); return wait(500); }
  mode = what === "steel" ? "steel" : "guitar"; if (mode === "guitar") await RF.loadRiffs();
  const v = RF.rollVoice({ actorUuid: what });
  for (const [cue, ms] of [["detach", 260], ["detach", 260], ["merge", 420], ["boon", 420]]) { if (!live()) return; v.cue(cue); await wait(ms); }
  if (live()) { const ms = v.result({ tier: 3, crit: true }); await wait(ms || 900); }
}
export const stop = () => { turn++; };
