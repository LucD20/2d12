/* The page: sets, sound and buttons. AUDIO (the mp3 of every cue, base64) and MAP come from build.mjs. */
const SETS = {
  h: { name: "Heroes", about: "For the players' rolls. Low D chugs and power chords under a lead. Its four notes, A D E F#, start on Tier 2, are whole on Tier 3 and carry the Critical." },
  e: { name: "Enemies", about: "For the NPCs' rolls. Tuned down to C, slow, one low drum. On Tier 3 and the Critical a thin lead answers with G C Db and ends on the tritone." },
  a: { old: true, name: "A: Drop D chug", about: "Low D, high gain. Palm-muted chugs on the numbers, a D power chord on the result." },
  b: { old: true, name: "B: Hero lead", about: "E minor. Picked lead notes on the numbers; the result adds two lead guitars in harmony over the chord." },
  c: { old: true, name: "C: Dark ops", about: "Tuned down to C, slow and dark. Single notes, the flat second and the tritone, one low drum." },
  d: { old: true, name: "D: Garage", about: "G major, light crunch. Open chords strummed string by string." },
  today: { name: "Today: Steel & Leather", about: "What the system plays now: ticks, a drum and a steel strike. Only a Critical has a result sound." }
};
const GUITAR_CUES = [["steps", "Steps 1 to 6"], ["bane", "Bane"], ["explode", "Exploding 12"], ["tier1", "Tier 1"], ["tier2", "Tier 2"], ["tier3", "Tier 3"], ["crit", "Critical"], ["damage", "Damage total"]];
const TODAY_CUES = [["detach", "Die"], ["merge", "Sum"], ["boon", "Boon"], ["bane", "Bane"], ["explode", "Exploding 12"], ["crit", "Critical"], ["dmgTick", "Damage die"], ["dmgTotal", "Damage total"]];
const TWO_CRITS = ["h", "e"], critTurn = {};
/** Heroes and Enemies have two Criticals; they take turns. */
const critOf = set => (TWO_CRITS.includes(set) && (critTurn[set] = !critTurn[set]) === false ? "crit2" : "crit");
const FIGHT = [["h", "t2", "A hero attacks"], ["h", "dmg", "The hero's damage"], ["e", "t3", "An enemy attacks"], ["e", "dmg", "The enemy's damage"],
  ["h", "t1", "A hero attacks"], ["e", "crit", "An enemy attacks"], ["h", "crit", "A hero attacks"]];
const STATE = { set: "h", mode: "guitar", roll: "t3", vol: 0.5, token: 0 };
const $ = s => document.querySelector(s);

/* ---- sound: one AudioContext, made on the first click; a new play fades the one before it ---- */
const SOUND = (() => {
  let ctx = null, master = null, bus = null, busEnds = 0;
  const buffers = {}, log = [];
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
  // Decoding needs no click: an offline context does it while the page loads.
  const ready = (async () => {
    const dec = new OfflineAudioContext(2, 1, 44100);
    await Promise.all(Object.entries(AUDIO).map(async ([key, b64]) => { buffers[key] = trimmed(await dec.decodeAudioData(bytes(b64))); }));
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
    bus = c.createGain(); bus.connect(master); busEnds = 0;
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
  return { ready, buffers, log, fresh, buffer, today, volume: v => { if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.01); }, left: () => Math.max(0, busEnds - performance.now()), get ctx() { return ctx; }, get master() { return master; } };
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
async function roll(set, key) {
  await SOUND.ready;
  SOUND.fresh();
  // A Critical's bar stays until its riff has ended (in Foundry it leaves after 1250 ms).
  const crit = key === "crit" && set !== "today" ? critOf(set) : "crit";
  const hold = key === "crit" && set !== "today" ? Math.max(1250, SOUND.buffers[`${set}/${crit}`].duration * 1000 - 150) : 1250;
  await TALLY.play($("#vp"), key, cuePlayer(set, crit), hold);
}
async function playFight() {
  stop(); const mine = STATE.token;
  for (const [set, key, who] of FIGHT) {
    $("#now").textContent = `${who} (${SETS[set].name})`;
    await roll(set, key); if (STATE.token !== mine) return;
    await sleep(Math.max(0, SOUND.left() - 200)); if (STATE.token !== mine) return;
  }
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
function showSet() { mark("#set", STATE.set); mark("#set-old", STATE.set); $("#about").textContent = SETS[STATE.set].about; showMode(); }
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
    if (k === "a") { const old = document.createElement("h3"); old.className = "old"; old.textContent = "Round 1, to compare"; $("#cues").appendChild(old); }
    box.append(h, p, line); $("#cues").appendChild(box);
  }
  showSet(); mark("#rolls", STATE.roll);
}
build();
