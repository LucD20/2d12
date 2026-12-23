/* The page: sets, sound and buttons. AUDIO (the mp3 of every cue, base64) and MAP come from build.mjs. */
const SETS = {
  h1: { name: "Heroes: Grit", about: "For the players' rolls. D minor, low and stern: power chords and chugs, and a lead an octave lower than before. Its four notes, A D E F, come home to D." },
  h2: { name: "Heroes: Heavy", about: "For the players' rolls. The heaviest: the tune is in the riff itself, on the low strings. A low lead only answers on the last chord of Tier 3 and the Critical." },
  e: { name: "Enemies", about: "For the NPCs' rolls. Tuned down to C, slow, one low drum. On Tier 3 and the Critical a thin lead answers with G C Db and ends on the tritone." },
  h: { old: true, name: "Round 2: Heroes", about: "Round 2's version: a high lead, A D E F#, ending on D major." },
  a: { old: true, name: "A: Drop D chug", about: "Low D, high gain. Palm-muted chugs on the numbers, a D power chord on the result." },
  b: { old: true, name: "B: Hero lead", about: "E minor. Picked lead notes on the numbers; the result adds two lead guitars in harmony over the chord." },
  c: { old: true, name: "C: Dark ops", about: "Tuned down to C, slow and dark. Single notes, the flat second and the tritone, one low drum." },
  d: { old: true, name: "D: Garage", about: "G major, light crunch. Open chords strummed string by string." },
  today: { name: "Today: Steel & Leather", about: "What the system plays now: ticks, a drum and a steel strike. Only a Critical has a result sound." }
};
const GUITAR_CUES = [["steps", "Steps 1 to 6"], ["bane", "Bane"], ["explode", "Exploding 12"], ["tier1", "Tier 1"], ["tier2", "Tier 2"], ["tier3", "Tier 3"], ["crit", "Critical"], ["damage", "Damage total"]];
const TODAY_CUES = [["detach", "Die"], ["merge", "Sum"], ["boon", "Boon"], ["bane", "Bane"], ["explode", "Exploding 12"], ["crit", "Critical"], ["dmgTick", "Damage die"], ["dmgTotal", "Damage total"]];
const TWO_CRITS = ["h1", "h2", "e", "h"], critTurn = {};
/** Heroes and Enemies have two Criticals; they take turns. */
const critOf = set => (TWO_CRITS.includes(set) && (critTurn[set] = !critTurn[set]) === false ? "crit2" : "crit");
/* "hero" is the Heroes version chosen last (STATE.hero). */
const FIGHT = [["hero", "t2", "A hero attacks"], ["hero", "dmg", "The hero's damage"], ["e", "t3", "An enemy attacks"], ["e", "dmg", "The enemy's damage"],
  ["hero", "t1", "A hero attacks"], ["e", "crit", "An enemy attacks"], ["hero", "crit", "A hero attacks"]];
const HEROES = ["h1", "h2"], RESULT = { t1: "tier1", t2: "tier2", t3: "tier3", boom: "tier3", bane: "tier1" };
const STATE = { set: "h1", hero: "h1", mode: "guitar", roll: "t3", vol: 0.5, token: 0 };
const $ = s => document.querySelector(s);

/* ---- sound: one AudioContext, made on the first click; a new play fades the one before it ---- */
const SOUND = (() => {
  let ctx = null, master = null, bus = null, busEnds = 0;
  const buffers = {}, rung = {}, log = [];
  let cuts = 0;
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
  /** The second after which a sound stays 20 dB under its loudest 20 ms: it has mostly rung out. */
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
    log.push({ set: "today", cue, at: performance.now(), ctxTime: c.currentTime });
  }
  return { ready, buffers, rung, log, get cuts() { return cuts; }, fresh, buffer, today, volume: v => { if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.01); }, left: () => Math.max(0, busEnds - performance.now()), get ctx() { return ctx; }, get master() { return master; } };
})();

/** What a tally cue sounds like in a set. Guitar sets: every number is the next step up (1 to 6); the result is the Tier's cue. */
function cuePlayer(set, crit = "crit") {
  let step = 0;
  const ticks = set === "today" || STATE.mode === "ticks";
  return (cue, opts = {}) => {
    if (cue === "result") {
      if (set === "today") { if (opts.crit) SOUND.today("crit"); }
      else SOUND.buffer(set, opts.crit ? crit : `tier${opts.tier}`);
    } else if (cue === "dmgTotal" && set !== "today") SOUND.buffer(set, "damage");
    else if (ticks) SOUND.today(cue, opts);
    else if (cue === "bane" || cue === "explode") SOUND.buffer(set, cue);
    else SOUND.buffer(set, `step${Math.min(++step, 6)}`);
  };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function roll(set, key, keep = false) {
  await SOUND.ready;
  if (!keep) SOUND.fresh();     // keep: the sound before is left to ring under this roll
  // The bar stays until the result has mostly rung out, 20 dB down (in Foundry it leaves after 1250 ms).
  const crit = key === "crit" && set !== "today" ? critOf(set) : "crit";
  const result = `${set}/${key === "crit" ? crit : RESULT[key]}`;
  const hold = Math.max(1250, (SOUND.rung[result] || 0) * 1000);
  await TALLY.play($("#vp"), key, cuePlayer(set, crit), hold);
}
async function playFight() {
  stop(); const mine = STATE.token;
  for (const [side, key, who] of FIGHT) {
    const set = side === "hero" ? STATE.hero : side;
    $("#now").textContent = `${who} (${SETS[set].name})`;
    await roll(set, key, true); if (STATE.token !== mine) return;     // no tail is cut: the next roll begins under it
  }
  await sleep(SOUND.left()); if (STATE.token !== mine) return;
  $("#now").textContent = "";
}
function stop() { STATE.token++; SOUND.fresh(); TALLY.cancel($("#vp")); $("#now").textContent = ""; }
async function playOne(key) { stop(); STATE.roll = key; mark("#rolls", key); await roll(STATE.set, key); }
async function playAll() {
  stop(); const mine = STATE.token;
  for (const set of Object.keys(SETS)) {
    $("#now").textContent = SETS[set].name;
    await roll(set, STATE.roll); if (STATE.token !== mine) return;
    await sleep(SOUND.left() + 250); if (STATE.token !== mine) return;
  }
  $("#now").textContent = "";
}
async function single(set, cue) {
  stop(); await SOUND.ready; SOUND.fresh();
  if (set === "today") SOUND.today(cue, { step: 2 });
  else if (cue === "steps") for (let i = 0; i < 6; i++) SOUND.buffer(set, `step${i + 1}`, i * 0.13);
  else SOUND.buffer(set, cue);
}

/* ---- the page ---- */
const mark = (sel, v) => document.querySelectorAll(`${sel} button`).forEach(b => b.classList.toggle("on", b.dataset.v === v));
function button(text, v, fn) { const b = document.createElement("button"); b.type = "button"; b.textContent = text; if (v != null) b.dataset.v = v; b.addEventListener("click", fn); return b; }
function showSet() {
  if (HEROES.includes(STATE.set)) STATE.hero = STATE.set;
  $("#fight-note").textContent = `${SETS[STATE.hero].name} against Enemies: seven rolls in turn, about 21 s.`;
  mark("#set", STATE.set); mark("#set-old", STATE.set); $("#about").textContent = SETS[STATE.set].about; showMode();
}
function showMode() {
  mark("#mode", STATE.mode);
  $("#mode-hint").textContent = STATE.set === "today" ? "Today's sounds have no guitar; this choice changes nothing here."
    : STATE.mode === "guitar" ? "Every number plays a guitar note, each higher than the last."
      : "The numbers keep today's ticks. The guitar plays once, on the result.";
}
function build() {
  $("#vp").style.backgroundImage = `url("${MAP}")`;
  for (const [k, s] of Object.entries(SETS)) $(s.old ? "#set-old" : "#set").appendChild(button(s.name, k, () => { STATE.set = k; showSet(); }));
  for (const [k, c] of Object.entries(TALLY.CASES)) $("#rolls").appendChild(button(c.label, k, () => playOne(k)));
  for (const b of document.querySelectorAll("#mode button")) b.addEventListener("click", () => { STATE.mode = b.dataset.v; showMode(); });
  for (const b of document.querySelectorAll("#theme button")) b.addEventListener("click", () => {
    const v = b.dataset.v; document.documentElement.dataset.theme = v; mark("#theme", v);
    $("#vp").classList.toggle("theme-dark", v === "dark"); $("#vp").classList.toggle("theme-light", v === "light");
  });
  $("#vol").addEventListener("input", e => { STATE.vol = e.target.value / 100; $("#vol-out").textContent = e.target.value; SOUND.volume(STATE.vol); });
  $("#all").addEventListener("click", playAll);
  $("#fight").addEventListener("click", playFight);
  $("#stop").addEventListener("click", stop);
  for (const [k, s] of Object.entries(SETS)) {
    const box = document.createElement("div"); box.className = "cue-set"; box.dataset.set = k;
    const h = document.createElement("h3"); h.textContent = s.name; const p = document.createElement("p"); p.textContent = s.about;
    const line = document.createElement("div"); line.className = "line";
    const cues = k === "today" ? TODAY_CUES : TWO_CRITS.includes(k) ? GUITAR_CUES.flatMap(c => (c[0] === "crit" ? [["crit", "Critical 1"], ["crit2", "Critical 2"]] : [c])) : GUITAR_CUES;
    for (const [cue, label] of cues) line.appendChild(button(label, cue, () => single(k, cue)));
    if (k === "h") { const old = document.createElement("h3"); old.className = "old"; old.textContent = "Earlier rounds, to compare"; $("#cues").appendChild(old); }
    box.append(h, p, line); $("#cues").appendChild(box);
  }
  showSet(); mark("#rolls", STATE.roll);
}
build();
