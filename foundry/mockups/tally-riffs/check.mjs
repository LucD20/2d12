// Browser check of index.html: node check.mjs [folder for extra screenshots]
// Decoding, every button, the cue against the picture, the summed level of a whole roll, the fight, phone width. Writes screenshot.png.
// The parts run in separate pages at the same time (about a minute).
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), shots = process.argv[2];
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const errors = [], out = [];
const ROLLS = ["t1", "t2", "t3", "crit", "boom", "bane", "dmg"];
const open = async (w = 1200, h = 900) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`); });
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  await page.goto("file://" + path.join(HERE, "index.html"));
  await page.evaluate(() => SOUND.ready);
  await page.click("#stop");     // the first click makes the AudioContext
  await page.evaluate(() => {
    window.level = async ms => { const a = SOUND.ctx.createAnalyser(); a.fftSize = 2048; SOUND.master.connect(a); const d = new Float32Array(2048); let top = 0; const end = performance.now() + ms;
      while (performance.now() < end) { a.getFloatTimeDomainData(d); for (const v of d) top = Math.max(top, Math.abs(v)); await new Promise(r => setTimeout(r, 15)); } SOUND.master.disconnect(a); return top; };
  });
  return page;
};
const silent = []; let played = 0;
/** Click, and say whether a source was scheduled and the output rose above silence. Listening starts before the click: a tick lasts 25 ms. */
const press = async (page, sel, name, ms) => {
  const before = await page.evaluate(() => SOUND.log.length);
  const listening = page.evaluate(ms => level(ms), ms + 150);
  await page.waitForTimeout(60);
  await page.click(sel);
  const top = await listening, n = await page.evaluate(() => SOUND.log.length) - before;
  played++;
  if (!n || top < 0.003) silent.push(`${name} (sources ${n}, level ${top.toFixed(4)})`);
  return n;
};

// 1. every buffer decoded; its attack is at the start. Then every single-cue button.
async function singles(sets) {
  const page = await open();
  for (const set of sets) {
    const cues = await page.$$eval(`.cue-set[data-set="${set}"] button`, bs => bs.map(b => b.dataset.v));
    for (const cue of cues) await press(page, `.cue-set[data-set="${set}"] button[data-v="${cue}"]`, `${set}/${cue}`, cue === "steps" ? 850 : 400);
  }
  await page.close();
}
async function buffers() {
  const page = await open();
  const bufs = await page.evaluate(() => Object.entries(SOUND.buffers).map(([k, b]) => {
    const d = b.getChannelData(0); let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v));
    let i = 0; while (Math.abs(d[i]) < peak / 2) i++;
    return { k, t50: 1000 * i / b.sampleRate };
  }));
  out[0] = `buffers decoded: ${bufs.length} of ${await page.evaluate(() => Object.keys(AUDIO).length)}; slowest attack after the mp3 trim: ${Math.max(...bufs.map(b => b.t50)).toFixed(1)} ms`;
  await page.close();
}
// 2. every roll button in a set (and with today's ticks on the numbers): the roll must reach its result sound.
async function rolls(sets, modes) {
  const page = await open();
  for (const mode of modes) {
    await page.click(`#mode button[data-v="${mode}"]`);
    for (const set of sets) {
      await page.click(`#set button[data-v="${set}"], #set-old button[data-v="${set}"]`);
      for (const roll of ROLLS) {
        const n = await press(page, `#rolls button[data-v="${roll}"]`, `roll ${set}/${roll}/${mode}`, roll === "dmg" ? 1200 : roll === "boom" ? 2400 : 1850);
        const want = set === "today" ? { t1: 5, t2: 5, t3: 5, crit: 6, boom: 6, bane: 6, dmg: 5 }[roll] : { t1: 6, t2: 6, t3: 6, crit: 6, boom: 7, bane: 7, dmg: 5 }[roll];
        if (n !== want) silent.push(`roll ${set}/${roll}/${mode}: ${n} sounds, ${want} expected`);
      }
    }
  }
  await page.close();
}
// 3. each cue against the change on screen, then 4. a whole roll summed at volume 100, rendered offline from the log
async function sync() {
  const page = await open();
  await page.evaluate(() => { window.muts = []; new MutationObserver(l => { const t = performance.now(); if (l.some(m => m.type !== "attributes" || m.attributeName === "class")) muts.push(t); })
    .observe(document.querySelector("#vp"), { subtree: true, childList: true, characterData: true, attributes: true }); });
  let worst = 0, cues = 0;
  for (const roll of ["t3", "crit", "boom", "bane", "dmg"]) {
    const from = await page.evaluate(() => SOUND.log.length);
    await page.click(`#rolls button[data-v="${roll}"]`);
    await page.waitForTimeout(2600);
    const r = await page.evaluate(from => SOUND.log.slice(from).map(e => Math.min(...muts.map(t => Math.abs(t - e.at)))), from);
    cues += r.length; worst = Math.max(worst, ...r);
  }
  const lat = await page.evaluate(() => ({ base: SOUND.ctx.baseLatency * 1000, rate: SOUND.ctx.sampleRate, state: SOUND.ctx.state }));
  out[2] = `cue to picture: ${cues} cues, worst gap ${worst.toFixed(1)} ms (asked: under 20); each source starts at currentTime; context ${lat.state}, ${lat.rate} Hz, base latency ${lat.base.toFixed(1)} ms`;
  const peaks = [], crits = [];
  for (const set of ["h1", "h2", "e"]) for (const roll of ["t3", "crit", "crit"]) {
    await page.click(`#set button[data-v="${set}"]`);
    const from = await page.evaluate(() => SOUND.log.length);
    await page.click(`#rolls button[data-v="${roll}"]`);
    await page.waitForTimeout(1500);
    const r = await page.evaluate(async from => {
      const ev = SOUND.log.slice(from), t0 = ev[0].ctxTime, off = new OfflineAudioContext(2, 44100 * 5, 44100);
      for (const e of ev) { const s = off.createBufferSource(); s.buffer = SOUND.buffers[`${e.set}/${e.cue}`]; s.connect(off.destination); s.start(e.ctxTime - t0); }
      const o = await off.startRendering(); let top = 0;
      for (let c = 0; c < 2; c++) for (const v of o.getChannelData(c)) top = Math.max(top, Math.abs(v));
      return { db: (20 * Math.log10(top)).toFixed(1), last: ev[ev.length - 1].cue };
    }, from);
    peaks.push(`${set} ${r.last} ${r.db}`); if (roll === "crit") crits.push(`${set}:${r.last}`);
  }
  // the bar stays until the result has rung down 20 dB: up 100 ms before that moment, gone 500 ms after it
  const holds = [];
  for (const [set, roll, cue] of [["e", "t3", "tier3"], ["h1", "t3", "tier3"], ["h2", "crit", null]]) {
    await page.click(`#set button[data-v="${set}"]`);
    const from = await page.evaluate(() => SOUND.log.length);
    await page.click(`#rolls button[data-v="${roll}"]`);
    await page.waitForTimeout(1600);     // the result comes about 1470 ms after the click
    const r = await page.evaluate(from => { const e = SOUND.log.slice(from).pop(); return { cue: e.cue, at: e.at, rung: SOUND.rung[`${e.set}/${e.cue}`] * 1000 }; }, from);
    const isUp = () => page.evaluate(() => !!document.querySelector("#vp .ra-shell") && !document.querySelector("#vp .ra-anchor.fade-out"));
    await page.waitForTimeout(Math.max(0, r.at + r.rung - 100 - await page.evaluate(() => performance.now())));
    const before = await isUp();
    await page.waitForTimeout(600);
    holds.push(`${set}/${r.cue} rung out at ${(r.rung / 1000).toFixed(2)} s: bar up until then ${before}, gone after ${!(await isUp())}`);
  }
  out[3] = `whole roll summed at volume 100, sample peak (dBFS): ${peaks.join(", ")}\nrepeated Critical presses played: ${crits.join(", ")}\nthe bar's hold: ${holds.join("; ")}`;
  await page.close();
}
// 5. the fight, and "Play all sets"
async function fight() {
  const page = await open();
  const note0 = await page.textContent("#fight-note");
  await page.click('#set button[data-v="h2"]'); await page.click('#set button[data-v="e"]');     // Heavy chosen, then Enemies selected: the fight keeps Heavy
  const note = await page.textContent("#fight-note"), cuts0 = await page.evaluate(() => SOUND.cuts);
  const t0 = Date.now(); await page.click("#fight");
  const seen = []; let took = 0;
  while (Date.now() - t0 < 45000) { const t = await page.textContent("#now"); if (t && seen[seen.length - 1] !== t) seen.push(t); if (!t && seen.length) { took = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(50); }
  const sets = await page.evaluate(() => SOUND.log.filter(e => /tier|crit|damage/.test(e.cue)).map(e => `${e.set}/${e.cue}`).join(" "));
  const cuts = await page.evaluate(() => SOUND.cuts) - cuts0;
  out[4] = `the fight's note at load: "${note0}"; after choosing Heavy, then Enemies: "${note}"\n  the fight: ${took.toFixed(1)} s; sound cut ${cuts} time(s) (1 = only the stop at its start); labels: ${seen.join(" | ")}\n  results played: ${sets}`;
  await page.close();
}
async function allSets() {
  const page = await open();
  await page.click('#rolls button[data-v="dmg"]'); await page.click("#all");
  const seen = new Set(), until = Date.now() + 26000;
  while (Date.now() < until) { const t = await page.textContent("#now"); if (t) seen.add(t); await page.waitForTimeout(100); }
  out[5] = `all sets in a row showed: ${[...seen].join(" | ")}`;
  await page.close();
}
// 6. the pictures
async function pictures() {
  const page = await open();
  await page.click('#rolls button[data-v="crit"]'); await page.waitForTimeout(1750);
  await page.screenshot({ path: path.join(HERE, "screenshot.png"), fullPage: true });
  if (shots) {
    await page.click('#theme button[data-v="light"]'); await page.click("#fight"); await page.waitForTimeout(4300);
    await page.screenshot({ path: path.join(shots, "desktop-light.png"), fullPage: true });
  }
  const phone = await open(390, 800);
  await phone.click("#fight"); await phone.waitForTimeout(8000);
  const wide = await phone.evaluate(() => document.documentElement.scrollWidth);
  out[6] = `phone: page width ${wide} px in a 390 px window (${wide <= 390 ? "no sideways scroll" : "SCROLLS SIDEWAYS"})`;
  if (shots) await phone.screenshot({ path: path.join(shots, "phone.png"), fullPage: true });
}
await Promise.all([buffers(), singles(["h1", "h2", "e"]), singles(["h", "a", "b"]), singles(["c", "d", "today"]),
  rolls(["h1"], ["guitar", "ticks"]), rolls(["h2"], ["guitar", "ticks"]), rolls(["e"], ["guitar", "ticks"]),
  rolls(["h", "a"], ["guitar"]), rolls(["b", "c"], ["guitar"]), rolls(["d", "today"], ["guitar"]), fight(), allSets()]);
await sync();          // alone: its timing should not share the machine
await pictures();
out[1] = `buttons pressed: ${played}; wrong or silent: ${silent.length ? silent.join("; ") : "none"}`;
console.log(out.join("\n"));
console.log(`console errors and warnings: ${errors.length ? errors.join(" | ") : "none"}`);
await browser.close();
