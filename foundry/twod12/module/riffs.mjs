// v0.0.935 (Lucas: "Build Heroes Grit. It shouldnt replace old sounds, it should be an option for GMs to pick"): the roll's sounds are a choice; v0.0.959 (Lucas: "Sound should be in the "me" tab"): each player's own.
// v0.1.56 (Lucas: "armory becomes classic, the other two keep their names as extra options"; "an option you can choose which is for players and which is for enemies"): two settings, one a side.
// "steel": the cues made in code (rollaudio.mjs). The others are recorded (sounds/riffs/<set>/<side>/): a sound for each number and one for each result,
// with a heroes' and an enemies' version. The player's own "Hit and collision sounds" and Foundry's Interface volume rule all. A file not loaded (yet) or
// a browser that can't read it: the steel cue plays instead.
import { playRollCue, sharedAudioContext, interfaceVolume } from "./rollaudio.mjs";

const F = "twod12";
export const SIDES = ["heroes", "enemies"];
export const RIFFS = ["step1", "step2", "step3", "step4", "step5", "step6", "bane", "explode", "tier1", "tier2", "tier3", "crit", "crit2", "damage"];
/** The choices, by the folder of each; steel has none. */
export const SOUND_SETS = { steel: "Steel and leather", guitar: "Guitar", classic: "Classic", town: "Town drums", arcade: "Arcade" };
/** Whose rolls each setting is for. */
export const SOUND_KEYS = { heroes: "heroSounds", enemies: "enemySounds" };
const buffers = new Map(), rings = new Map(), critTurn = {}, loading = new Map();
let sounding = null;

/** The recorded set this player hears for a side; null: steel. */
export const setOf = side => { try { const v = game.settings.get(F, SOUND_KEYS[side]); return v !== "steel" && Object.hasOwn(SOUND_SETS, v) ? v : null; } catch (e) { return null; } };
/** The recorded set this player hears for a roll; null: steel. */
export const recordedFor = (anim, msg = null) => setOf(sideOfAnim(anim, msg));

/** Pure: whose set a creature's roll takes: a PC or a friendly token is a hero; any other NPC is an enemy; a roll with no creature is a hero's. */
export function sideOf(actor, token = null) {
  if (!actor || actor.type === "character") return "heroes";
  const d = token?.disposition ?? actor.token?.disposition ?? actor.prototypeToken?.disposition;
  return d === (globalThis.CONST?.TOKEN_DISPOSITIONS?.FRIENDLY ?? 1) ? "heroes" : "enemies";
}
/** The side of an animation: the creature it names, else its message's speaker. */
export function sideOfAnim(anim, msg = null) {
  try {
    const sp = msg?.speaker, tok = sp?.token ? game.scenes?.get?.(sp.scene)?.tokens?.get?.(sp.token) : null;
    const named = anim?.actorUuid ? fromUuidSync(anim.actorUuid) : null;
    return sideOf(named ?? tok?.actor ?? game.actors?.get?.(sp?.actor), !named || tok?.actor?.uuid === named.uuid ? tok : null);
  } catch (e) { return "heroes"; }
}

/** Pure: the file for a cue. n: which number of this roll it is (1 for the first). Null: nothing plays. */
export function riffFor(cue, { n = 1, tier = 0, crit = false, second = false } = {}) {
  if (cue === "result") return crit ? (second ? "crit2" : "crit") : tier >= 1 && tier <= 3 ? `tier${tier}` : "damage";   // no DC (Initiative, several targets): a short chord
  if (cue === "dmgTotal") return "damage";
  if (cue === "bane" || cue === "explode") return cue;
  return `step${Math.max(1, Math.min(6, n))}`;
}
/** Pure: the second after which a sound stays 20 dB under its loudest 20 ms (it has mostly rung out). */
export function rungOut(data, rate) {
  const w = Math.max(1, Math.round(rate * 0.02)), lv = [];
  for (let i = 0; i + w <= data.length; i += w) { let e = 0; for (let k = i; k < i + w; k++) e += data[k] * data[k]; lv.push(e); }
  const top = lv.reduce((a, b) => Math.max(a, b), 0);
  let last = lv.length - 1;
  while (last > 0 && lv[last] < top / 100) last--;
  return (last + 1) * 0.02;
}

/** Load what this player chose, or one side of a set (a sample): about 130 KB a side, once each. */
export function loadRiffs(list = SIDES.map(side => [setOf(side), side])) {
  if (typeof OfflineAudioContext === "undefined") return Promise.resolve();
  return Promise.all(list.filter(([set]) => set).map(([set, side]) => {
    const of = `${set}/${side}`;
    if (!loading.has(of)) loading.set(of, loadSide(of));
    return loading.get(of);
  }));
}
function loadSide(of) {
  const dec = new OfflineAudioContext(2, 1, 44100), route = p => foundry.utils?.getRoute?.(p) ?? `/${p}`;
  return Promise.all(RIFFS.map(async name => {
    try {
      const res = await fetch(route(`systems/twod12/sounds/riffs/${of}/${name}.ogg`));
      if (!res.ok) throw new Error(`${res.status}`);
      const b = await dec.decodeAudioData(await res.arrayBuffer());
      buffers.set(`${of}/${name}`, b);
      rings.set(`${of}/${name}`, rungOut(b.getChannelData(0), b.sampleRate));
    } catch (e) { console.warn(`twod12 | the sound ${of}/${name} can't be played; the steel sound plays instead`, e); }
  }));
}

/** Play a file; a result fades the one still ringing. False: it could not be played. */
function playRiff(of, name, result) {
  const b = buffers.get(`${of}/${name}`), c = b ? sharedAudioContext() : null;
  if (!c) return !!b;   // loaded but the player's sounds are off: silence, not the steel cue
  try {
    const g = c.createGain(), src = c.createBufferSource();
    g.gain.value = interfaceVolume();
    src.buffer = b; src.connect(g); g.connect(c.destination); src.start();
    if (result) { sounding?.gain.setTargetAtTime(0, c.currentTime, 0.06); sounding = g; }
    return true;
  } catch (e) { return false; }
}

/** The sounds of one roll: cue(name, opts) as playRollCue; result({ tier, crit }) when the total takes its color, giving how many ms it rings. */
export function rollVoice(anim, msg = null, { side = sideOfAnim(anim, msg), set = setOf(side) } = {}) {   // side, set: a sample's own
  if (!set || set === "steel") return { cue: playRollCue, result: r => { if (r?.crit) playRollCue("crit"); return 0; } };
  loadRiffs([[set, side]]);
  const of = `${set}/${side}`;
  let n = 0;
  return {
    side, set,
    cue(cue, opts = {}) {
      const fixed = cue === "bane" || cue === "explode" || cue === "dmgTotal";
      if (!playRiff(of, riffFor(cue, { n: fixed ? n : ++n }), cue === "dmgTotal")) playRollCue(cue, opts);
    },
    result({ tier = 0, crit = false } = {}) {
      const second = crit && !!critTurn[side];
      if (crit) critTurn[side] = !second;   // the two riffs take turns
      const name = riffFor("result", { tier, crit, second });
      if (!playRiff(of, name, true)) { if (crit) playRollCue("crit"); return 0; }
      return sharedAudioContext() ? Math.round((rings.get(`${of}/${name}`) ?? 0) * 1000) : 0;
    }
  };
}

/**
 * v0.1.25 (the first live run, n935): Foundry gives every message with a roll its own dice sound (CONFIG.sounds.dice), and each client plays it as the card
 * comes into its log. A player whose Hit and collision sounds are off, or whose recorded set plays this roll, doesn't hear it: the sound is taken off this
 * client's copy of the message, before the log reads it (createChatMessage). Another sound, one a macro chose, stays. True: it was taken off.
 */
export function quietDice(msg) {
  const dice = globalThis.CONFIG?.sounds?.dice;
  if (!dice || msg?.sound !== dice) return false;
  let off = false; try { off = game.settings.get(F, "combatSfx") === false; } catch (e) { /* not registered yet */ }
  const anim = msg.flags?.[F]?.rollAnim ?? msg.flags?.[F]?.dmgAnim;
  if (!off && !(anim && recordedFor(anim, msg))) return false;
  try { msg.updateSource({ sound: null }); } catch (e) { console.warn("twod12 | Foundry's dice sound", e); return false; }
  return true;
}

export function registerRiffs() {
  game.settings.register(F, "heroSounds", {
    name: "Players' roll sounds",
    hint: "What you hear when a PC or a friendly NPC rolls. Every set but Steel and leather has a sound for each number and one for each result.",
    scope: "client", config: true, type: String, choices: SOUND_SETS, default: "steel",
    onChange: () => loadRiffs()
  });
  game.settings.register(F, "enemySounds", {
    name: "Enemies' roll sounds",
    hint: "What you hear when any other NPC rolls. Every set but Steel and leather has a darker version for enemies.",
    scope: "client", config: true, type: String, choices: SOUND_SETS, default: "steel",
    onChange: () => loadRiffs()
  });
  Hooks.once("ready", () => loadRiffs());
}
