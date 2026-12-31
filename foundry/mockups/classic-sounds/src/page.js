/* The page: directions, sound and buttons. AUDIO (the mp3 of every cue, base64) and MAP come from build.mjs. */
const DIRS = {
  loot: { name: "Loot", from: "After Diablo's items.",
    about: "Each number is a thing landing on wood or stone, from a leather pouch up to a gem. A result turns once in the air first: a plain knife on Tier 1, a suit of mail on Tier 3. The Critical is the rare find, a tapped glass over a heavy landing.",
    heroes: "Leather, wood, a buckle, a knife, coins, a gem. Critical 2 opens a chest first.",
    enemies: "A hide sack, bone, a cracked pot, scrap iron, chain, a nail. On the Criticals the glass is low and cracked." },
  melee: { name: "Melee", from: "After Dominions and Diablo II.",
    about: "Each number is another weapon's strike, dull to bright. Tier 1 glances off, Tier 2 bites, Tier 3 cleaves armor and body with a wet crunch. The Critical is a run of blade on blade, then the blow.",
    heroes: "Spear shafts first, then a mace, a seax, swords, a dagger. Critical 1 has three parries; Critical 2 slides down the blade.",
    enemies: "A club, shafts and hafts, then a mace on an axe and on a sword. Slower and lower." },
  forge: { name: "Forge", from: "After film sound, which records something bigger than what is shown.",
    about: "Hammers, an anvil, sheet iron, chain and a gate. Tier 1 is a hammer that slips off a sheet, Tier 3 a great door shutting. On the Critical the anvil rings and the gate slams.",
    heroes: "A mallet, two sheets of iron, then the hammer on the anvil. Critical 2 is two strokes, the gate, and chain running out.",
    enemies: "A ram, a barred door, plate, a grate, chain, a spike. The results are a portcullis and its chain." },
  armory: { round1: true, name: "Armory", from: "After Dominions and Diablo.",
    about: "Things struck and dropped, no melody. The numbers go from leather and wood to a blade and a coin. Tier 1 skids off a shield, Tier 3 is a heavy blow on one, and the Critical adds a bell.",
    heroes: "Leather, wood, a buckle, mail, a blade, a coin. Critical 1 is a blow with a bell; Critical 2 is blade on blade, then the blow.",
    enemies: "A club, hide, bone, a chain, rusted iron, a hook. The Criticals are an iron maul and a cracked low bell." },
  town: { round1: true, name: "Town drums", from: "After Age of Empires 1 and 2.",
    about: "Hand drums with a kalimba note for each number. Pan flute on Tiers 1 and 2, horns and timpani on Tier 3, and a short fanfare on the Critical.",
    heroes: "G minor. The flute falls on Tier 1 and climbs home on Tier 2. The two fanfares are for horns, one going up, one coming down.",
    enemies: "Big drums struck with a stick, a low reed, tuba and horns. In C with the flat second and the flat fifth, and slower." },
  arcade: { round1: true, name: "Arcade", from: "After Golden Axe.",
    about: "A 4-operator FM chip and rough 8000 Hz drum samples. A plucked string for each number, brass stabs for the Tiers, and a fast run into a last chord on the Critical.",
    heroes: "E minor, fast. Critical 1 runs up, Critical 2 runs down.",
    enemies: "Lower and slower, on B with the flat second and the flat fifth, and an iron ring on the big results." },
  steel: { old: true, name: "Steel & Leather", about: "What the system plays by default: ticks, a drum and a steel strike, the same for both sides. Only a Critical has a result sound.", both: "The same for heroes and enemies." },
  guitar: { old: true, name: "Guitar", about: "The other choice in the system today: a muted guitar note for each number, a chord or a riff for the result.", heroes: "Heroes: Grit, in D minor.", enemies: "Enemies, tuned down to C." }
};
const PLAY_ALL = ["loot", "melee", "forge", "armory"];
const SIDES = { heroes: "Heroes", enemies: "Enemies" };
const CUES = [["steps", "Steps 1-6"], ["bane", "Bane"], ["explode", "Exploding 12"], ["tier1", "Tier 1"], ["tier2", "Tier 2"], ["tier3", "Tier 3"], ["crit", "Critical 1"], ["crit2", "Critical 2"], ["damage", "Damage"]];
const TODAY_CUES = [["detach", "Die"], ["merge", "Sum"], ["boon", "Boon"], ["bane", "Bane"], ["explode", "Exploding 12"], ["crit", "Critical"], ["dmgTick", "Damage die"], ["dmgTotal", "Damage total"]];
const FIGHT = [["heroes", "t2", "A hero attacks"], ["heroes", "dmg", "The hero's damage"], ["enemies", "t3", "An enemy attacks"], ["enemies", "dmg", "The enemy's damage"],
  ["heroes", "t1", "A hero attacks"], ["enemies", "crit", "An enemy attacks"], ["heroes", "crit", "A hero attacks"]];
const RESULT = { t1: "tier1", t2: "tier2", t3: "tier3", boom: "tier3", bane: "tier1" };
const STATE = { dir: "melee", side: "heroes", roll: "t3", vol: 0.5, token: 0 }, critTurn = {};
/** The two Criticals of a set take turns, as in module/riffs.mjs. */
const critOf = set => (critTurn[set] = !critTurn[set]) ? "crit" : "crit2";
const $ = s => document.querySelector(s);

/* ---- sound: one AudioContext, made on the first click; a new play fades the one before it ---- */
const SOUND = (() => {
  let ctx = null, master = null, bus = null, busEnds = 0, cuts = 0;
  const buffers = {}, rung = {}, log = [];
  const bytes = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
  /** An mp3 starts with a stretch of silence the encoder adds (its length depends on the browser's decoder): cut to the attack. */
  function trimmed(buf) {
    const ch = Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i));
    let peak = 0; for (const d of ch) for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
    let first = buf.length; for (const d of ch) for (let i = 0; i < first; i++) if (Math.abs(d[i]) > peak * 0.02) { first = i; break; }
    first = Math.max(0, first - 4);
    const out = new AudioBuffer({ numberOfChannels: ch.length, length: buf.length - first, sampleRate: buf.sampleRate });
    ch.forEach((d, i) => { const o = out.getChannelData(i); o.set(d.subarray(first)); for (let k = 0; k < 4; k++) o[k] *= k / 4; });
    return out;
  }
  /** The second after which a sound stays 20 dB under its loudest 20 ms (module/riffs.mjs rungOut). */
  function rungOut(buf) {
    const d = buf.getChannelData(0), w = Math.round(buf.sampleRate * 0.02), lv = [];
    for (let i = 0; i + w <= d.length; i += w) { let e = 0; for (let k = i; k < i + w; k++) e += d[k] * d[k]; lv.push(e); }
    const top = Math.max(...lv); let last = lv.length - 1;
    while (last > 0 && lv[last] < top / 100) last--;
    return (last + 1) * 0.02;
  }
  // Decoding needs no click: an offline context does it while the page loads.
  const ready = (async () => {
    const dec = new OfflineAudioContext(2, 1, 44100);
    await Promise.all(Object.entries(AUDIO).map(async ([key, b64]) => { buffers[key] = trimmed(await dec.decodeAudioData(bytes(b64))); rung[key] = rungOut(buffers[key]); }));
  })();
  function context() {
    if (!ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older browser */ }   // iPhone: play with the ring switch on silent
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = STATE.vol; master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  /** Stop what plays (30 ms fade) and open a new bus. */
  function fresh() {
    const c = context();
    if (bus) { const old = bus; old.gain.setTargetAtTime(0, c.currentTime, 0.008); setTimeout(() => old.disconnect(), 120); }
    bus = c.createGain(); bus.connect(master); busEnds = 0; cuts++;
    return bus;
  }
  function buffer(set, cue, delay = 0) {
    const c = context(), b = buffers[`${set}/${cue}`];
    if (!b) return;
    const src = c.createBufferSource(); src.buffer = b; src.connect(bus || fresh()); src.start(c.currentTime + delay);
    busEnds = Math.max(busEnds, performance.now() + (delay + b.duration) * 1000);
    log.push({ set, cue, at: performance.now() + delay * 1000, ctxTime: c.currentTime + delay });
  }
  function today(cue, opts) {
    const c = context(); TODAY.play(c, bus || fresh(), cue, opts);
    busEnds = Math.max(busEnds, performance.now() + 600);
    log.push({ set: "steel", cue, at: performance.now(), ctxTime: c.currentTime });
  }
  return { ready, buffers, rung, log, get cuts() { return cuts; }, fresh, buffer, today, volume: v => { if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.01); }, left: () => Math.max(0, busEnds - performance.now()), get ctx() { return ctx; }, get master() { return master; } };
})();

/** What a tally cue sounds like in a set: riffs.mjs's rules. Every number is the next step (1 to 6), a Bane and an exploding die have their own, the result is the Tier's. */
function cuePlayer(set, crit = "crit") {
  let step = 0;
  return (cue, opts = {}) => {
    if (set === "steel") { if (cue !== "result") SOUND.today(cue, opts); else if (opts.crit) SOUND.today("crit"); return; }
    if (cue === "result") SOUND.buffer(set, opts.crit ? crit : `tier${opts.tier}`);
    else if (cue === "dmgTotal") SOUND.buffer(set, "damage");
    else if (cue === "bane" || cue === "explode") SOUND.buffer(set, cue);
    else SOUND.buffer(set, `step${Math.min(++step, 6)}`);
  };
}
const setOf = (dir, side) => (dir === "steel" ? "steel" : `${dir}/${side}`);

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function roll(set, key, keep = false) {
  await SOUND.ready;
  if (!keep) SOUND.fresh();     // keep: the sound before is left to ring under this roll
  const crit = key === "crit" && set !== "steel" ? critOf(set) : "crit";
  // The bar stays until the result has rung down 20 dB, as the system does with the guitar; 1250 ms at least.
  const hold = Math.max(1250, (SOUND.rung[`${set}/${key === "crit" ? crit : RESULT[key]}`] || 0) * 1000);
  await TALLY.play($("#vp"), key, cuePlayer(set, crit), hold);
}
async function playFight() {
  stop(); const mine = STATE.token, dir = STATE.dir;
  for (const [side, key, who] of FIGHT) {
    $("#now").textContent = who;
    await roll(setOf(dir, side), key, true); if (STATE.token !== mine) return;     // no tail is cut: the next roll begins under it
  }
  await sleep(SOUND.left()); if (STATE.token !== mine) return;
  $("#now").textContent = "";
}
function stop() { STATE.token++; SOUND.fresh(); TALLY.cancel($("#vp")); $("#now").textContent = ""; }
async function playOne(key) { stop(); STATE.roll = key; showRoll(); await roll(setOf(STATE.dir, STATE.side), key); }
async function playAll() {
  stop(); const mine = STATE.token;
  for (const dir of PLAY_ALL) {
    $("#now").textContent = `${DIRS[dir].name}, ${STATE.side}`;
    await roll(setOf(dir, STATE.side), STATE.roll); if (STATE.token !== mine) return;
    await sleep(SOUND.left() + 250); if (STATE.token !== mine) return;
  }
  $("#now").textContent = "";
}
async function single(set, cue) {
  stop(); await SOUND.ready; SOUND.fresh();
  if (set === "steel") SOUND.today(cue, { step: 2 });
  else if (cue === "steps") for (let i = 0; i < 6; i++) SOUND.buffer(set, `step${i + 1}`, i * 0.2);
  else SOUND.buffer(set, cue);
}

/* ---- the page ---- */
const mark = (sel, v) => document.querySelectorAll(`${sel} button`).forEach(b => b.classList.toggle("on", b.dataset.v === v));
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function button(text, v, fn) { const b = make("button", "", text); b.type = "button"; if (v != null) b.dataset.v = v; b.addEventListener("click", fn); return b; }
function showDir() { mark("#dir", STATE.dir); mark("#dir-r1", STATE.dir); mark("#dir-old", STATE.dir); const d = DIRS[STATE.dir]; $("#about").textContent = d.from ? `${d.from} ${d.about}` : d.about; }
function showRoll() { mark("#rolls", STATE.roll); $("#all-note").textContent = `${TALLY.CASES[STATE.roll].label}, ${STATE.side}: Loot, Melee, Forge, then Armory.`; }
function build() {
  $("#vp").style.backgroundImage = `url("${MAP}")`;
  for (const [k, d] of Object.entries(DIRS)) $(d.old ? "#dir-old" : d.round1 ? "#dir-r1" : "#dir").appendChild(button(d.name, k, () => { STATE.dir = k; showDir(); }));
  for (const [k, c] of Object.entries(TALLY.CASES)) $("#rolls").appendChild(button(c.label, k, () => playOne(k)));
  for (const b of document.querySelectorAll("#side button")) b.addEventListener("click", () => { STATE.side = b.dataset.v; mark("#side", STATE.side); showRoll(); });
  for (const b of document.querySelectorAll("#theme button")) b.addEventListener("click", () => {
    const v = b.dataset.v; document.documentElement.dataset.theme = v; mark("#theme", v);
    $("#vp").classList.toggle("theme-dark", v === "dark"); $("#vp").classList.toggle("theme-light", v === "light");
  });
  $("#vol").addEventListener("input", e => { STATE.vol = e.target.value / 100; $("#vol-out").textContent = e.target.value; SOUND.volume(STATE.vol); });
  $("#all").addEventListener("click", playAll);
  $("#fight").addEventListener("click", playFight);
  $("#stop").addEventListener("click", stop);
  for (const [k, d] of Object.entries(DIRS)) {
    if (k === "armory") $("#cues").appendChild(make("h3", "old", "Round 1"));
    if (k === "steel") $("#cues").appendChild(make("h3", "old", "In the system today, to compare"));
    const box = make("div", "cue-set"); box.append(make("h3", "", d.name));
    for (const side of k === "steel" ? ["both"] : Object.keys(SIDES)) {
      const set = setOf(k, side), row = make("div", "cue-side"), line = make("div", "line"); row.dataset.set = set;
      for (const [cue, label] of k === "steel" ? TODAY_CUES : CUES) line.appendChild(button(label, cue, () => single(set, cue)));
      row.append(make("span", "lab", SIDES[side] ?? "Both"), line, make("p", "", d[side])); box.append(row);
    }
    $("#cues").appendChild(box);
  }
  showDir(); showRoll();
}
build();
