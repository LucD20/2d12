// Browser check of index.html: node check.mjs [folder for extra screenshots]
// Decoding, every button, the cue against the picture, the summed level of a whole roll, phone width. Writes screenshot.png.
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), shots = process.argv[2];
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const errors = [];
const open = async (w, h) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`); });
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  await page.goto("file://" + path.join(HERE, "index.html"));
  await page.evaluate(() => SOUND.ready);
  return page;
};
const page = await open(1200, 900);

// 1. every buffer decoded; its attack is at the start
const bufs = await page.evaluate(() => Object.entries(SOUND.buffers).map(([k, b]) => {
  const d = b.getChannelData(0); let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v));
  let i = 0; while (Math.abs(d[i]) < peak / 2) i++;
  return { k, sec: b.duration, ch: b.numberOfChannels, t50: 1000 * i / b.sampleRate };
}));
const late = bufs.filter(b => b.t50 > 10);
console.log(`buffers decoded: ${bufs.length} of ${await page.evaluate(() => Object.keys(AUDIO).length)}; slowest attack after trimming: ${Math.max(...bufs.map(b => b.t50)).toFixed(1)} ms`, late.length ? late : "");

// 2. every button plays (a new entry in the log, and the output above silence)
await page.click("#stop");     // the first click makes the AudioContext
await page.evaluate(() => {
  window.level = async ms => { const a = SOUND.ctx.createAnalyser(); a.fftSize = 2048; SOUND.master.connect(a); const d = new Float32Array(2048); let top = 0; const end = performance.now() + ms;
    while (performance.now() < end) { a.getFloatTimeDomainData(d); for (const v of d) top = Math.max(top, Math.abs(v)); await new Promise(r => setTimeout(r, 15)); } SOUND.master.disconnect(a); return top; };
});
const silent = [];
let played = 0;
const press = async (sel, name, ms = 500) => {
  const before = await page.evaluate(() => SOUND.log.length);
  const listening = page.evaluate(ms => level(ms), ms + 150);     // listen from before the click: a tick lasts 25 ms
  await page.waitForTimeout(60);
  await page.click(sel);
  const top = await listening;
  const n = await page.evaluate(() => SOUND.log.length) - before;
  played++;
  if (!n || top < 0.003) silent.push(`${name} (sources ${n}, level ${top.toFixed(4)})`);
};
for (const set of ["a", "b", "c", "d", "today"]) {
  const cues = await page.$$eval(`.cue-set[data-set="${set}"] button`, bs => bs.map(b => b.dataset.v));
  for (const cue of cues) await press(`.cue-set[data-set="${set}"] button[data-v="${cue}"]`, `${set}/${cue}`, cue === "steps" ? 900 : 450);
}
for (const mode of ["guitar", "ticks"]) {
  await page.click(`#mode button[data-v="${mode}"]`);
  for (const set of ["a", "b", "c", "d", "today"]) {
    await page.click(`#set button[data-v="${set}"]`);
    for (const roll of ["t1", "t2", "t3", "crit", "boom", "bane", "dmg"]) {
      if (mode === "ticks" && set !== "a") continue;
      await press(`#rolls button[data-v="${roll}"]`, `roll ${set}/${roll}/${mode}`, 2100);
    }
  }
}
await page.click("#stop");
console.log(`buttons pressed: ${played}; silent: ${silent.length ? silent.join("; ") : "none"}`);

// 3. each cue against the change on screen (the nearest DOM change in the tally), over one roll of every kind
await page.click('#mode button[data-v="guitar"]'); await page.click('#set button[data-v="a"]');
await page.evaluate(() => { window.muts = []; new MutationObserver(l => { const t = performance.now(); if (l.some(m => m.type !== "attributes" || m.attributeName === "class")) muts.push(t); })
  .observe(document.querySelector("#vp"), { subtree: true, childList: true, characterData: true, attributes: true }); });
let worst = 0, cues = 0, lateStart = 0;
for (const roll of ["t3", "crit", "boom", "bane", "dmg"]) {
  const from = await page.evaluate(() => SOUND.log.length);
  await page.click(`#rolls button[data-v="${roll}"]`);
  await page.waitForTimeout(2600);
  const r = await page.evaluate(from => SOUND.log.slice(from).map(e => Math.min(...muts.map(t => Math.abs(t - e.at)))), from);
  cues += r.length; worst = Math.max(worst, ...r);
}
const lat = await page.evaluate(() => ({ base: SOUND.ctx.baseLatency * 1000, rate: SOUND.ctx.sampleRate, state: SOUND.ctx.state }));
console.log(`cue to picture: ${cues} cues, worst gap ${worst.toFixed(1)} ms (asked: under 20); each source starts at currentTime; context ${lat.state}, ${lat.rate} Hz, base latency ${lat.base.toFixed(1)} ms`);

// 4. a whole roll summed at volume 100, rendered offline from the log (Tier 3 and Critical, every guitar set)
for (const roll of ["t3", "crit"]) {
  const peaks = [];
  for (const set of ["a", "b", "c", "d"]) {
    await page.click(`#set button[data-v="${set}"]`);
    const from = await page.evaluate(() => SOUND.log.length);
    await page.click(`#rolls button[data-v="${roll}"]`);
    await page.waitForTimeout(1500);
    peaks.push(set.toUpperCase() + " " + await page.evaluate(async from => {
      const ev = SOUND.log.slice(from), t0 = ev[0].ctxTime, off = new OfflineAudioContext(2, 44100 * 5, 44100);
      for (const e of ev) { const s = off.createBufferSource(); s.buffer = SOUND.buffers[`${e.set}/${e.cue}`]; s.connect(off.destination); s.start(e.ctxTime - t0); }
      const out = await off.startRendering(); let top = 0;
      for (let c = 0; c < 2; c++) for (const v of out.getChannelData(c)) top = Math.max(top, Math.abs(v));
      return (20 * Math.log10(top)).toFixed(1);
    }, from));
  }
  console.log(`whole ${roll} roll, summed sample peak (dBFS): ${peaks.join(", ")}`);
}
await page.click("#stop");

// 5. "Play this roll in all sets": the label walks through the five sets
await page.click('#rolls button[data-v="dmg"]'); await page.click("#all");
const seen = new Set(); const until = Date.now() + 14000;
while (Date.now() < until) { const t = await page.textContent("#now"); if (t) seen.add(t); await page.waitForTimeout(100); }
console.log(`all sets in a row showed: ${[...seen].join(" | ")}`);

// 6. the pictures
await page.click('#set button[data-v="a"]'); await page.click('#rolls button[data-v="crit"]'); await page.waitForTimeout(1750);
await page.screenshot({ path: path.join(HERE, "screenshot.png"), fullPage: true });
if (shots) {
  await page.click('#theme button[data-v="light"]'); await page.click('#rolls button[data-v="dmg"]'); await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(shots, "desktop-light.png"), fullPage: true });
}
const phone = await open(390, 800);
await phone.click('#rolls button[data-v="boom"]'); await phone.waitForTimeout(1500);
const wide = await phone.evaluate(() => document.documentElement.scrollWidth);
console.log(`phone: page width ${wide} px in a 390 px window (${wide <= 390 ? "no sideways scroll" : "SCROLLS SIDEWAYS"})`);
if (shots) await phone.screenshot({ path: path.join(shots, "phone.png"), fullPage: true });
console.log(`console errors and warnings: ${errors.length ? errors.join(" | ") : "none"}`);
await browser.close();
