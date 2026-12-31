// Browser check of index.html: node check.mjs [folder for extra screenshots]   (needs playwright; about a minute)
// Decoding, every button, the cue against the picture, the level of a whole roll, the fight, "Play all", phone width. Writes screenshot.png.
// The parts run in separate pages at the same time: round 2 first, then round 1 and today's sounds.
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), shots = process.argv[2];
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const errors = [], out = [], wrong = [];
const ROLLS = ["t1", "t2", "t3", "crit", "boom", "bane", "dmg"], NEW = ["loot", "melee", "forge"], ROUND1 = ["armory", "town", "arcade"];
let played = 0;
const open = async (w = 1200, h = 900, scale = 1) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`); });
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  page.on("request", r => { if (!/^(file|data|blob):/.test(r.url())) errors.push("network: " + r.url()); });
  await page.goto("file://" + path.join(HERE, "index.html"));
  await page.evaluate(() => SOUND.ready);
  await page.click("#stop");     // the first click makes the AudioContext
  await page.evaluate(() => {
    window.level = async ms => { const a = SOUND.ctx.createAnalyser(); a.fftSize = 2048; SOUND.master.connect(a); const d = new Float32Array(2048); let top = 0; const end = performance.now() + ms;
      while (performance.now() < end) { a.getFloatTimeDomainData(d); for (const v of d) top = Math.max(top, Math.abs(v)); await new Promise(r => setTimeout(r, 15)); } SOUND.master.disconnect(a); return top; };
  });
  return page;
};
/** Click, and say whether a source was scheduled and the output rose above silence. Listening starts before the click. */
const press = async (page, sel, name, ms) => {
  const before = await page.evaluate(() => SOUND.log.length);
  const listening = page.evaluate(ms => level(ms), ms + 150);
  await page.waitForTimeout(60);
  await page.click(sel);
  const top = await listening, log = await page.evaluate(n => SOUND.log.slice(n).map(e => `${e.set}/${e.cue}`), before);
  played++;
  if (!log.length || top < 0.003) wrong.push(`${name} (sources ${log.length}, level ${top.toFixed(4)})`);
  return log;
};
async function buffers() {
  const page = await open();
  const r = await page.evaluate(() => ({ want: Object.keys(AUDIO).length, bufs: Object.values(SOUND.buffers).map(b => b.length) }));
  const long = await page.$$eval("button", bs => bs.map(b => b.textContent).filter(t => t.trim().split(/\s+/).filter(w => !/^[\d-]+$/.test(w) && w !== "&").length > 3));
  out[0] = `cues decoded: ${r.bufs.filter(Boolean).length} of ${r.want}; buttons over 3 words: ${long.length ? long.join(", ") : "none"}`;
  await page.close();
}
async function singles(sets) {
  const page = await open();
  for (const set of sets) {
    const cues = await page.$$eval(`.cue-side[data-set="${set}"] button`, bs => bs.map(b => b.dataset.v));
    if (cues.length < 8) wrong.push(`${set}: ${cues.length} buttons`);
    for (const cue of cues) await press(page, `.cue-side[data-set="${set}"] button[data-v="${cue}"]`, `${set}/${cue}`, cue === "steps" ? 1250 : 350);
  }
  await page.close();
}
/** Every roll button of a direction and side: the right number of sounds, from the right set, ending on the right result. */
async function rolls(dir, side, light) {
  const page = await open(), set = dir === "steel" ? "steel" : `${dir}/${side}`;
  if (light) await page.click('#theme button[data-v="light"]');
  await page.click(`[id^="dir"] button[data-v="${dir}"]`);
  await page.click(`#side button[data-v="${side}"]`);
  for (const roll of ROLLS) {
    const log = await press(page, `#rolls button[data-v="${roll}"]`, `roll ${set}/${roll}`, roll === "dmg" ? 1200 : roll === "boom" ? 2400 : 1850);
    const want = dir === "steel" ? { t1: 5, t2: 5, t3: 5, crit: 6, boom: 6, bane: 6, dmg: 5 }[roll] : { t1: 6, t2: 6, t3: 6, crit: 6, boom: 7, bane: 7, dmg: 5 }[roll];
    if (log.length !== want) wrong.push(`roll ${set}/${roll}: ${log.length} sounds, ${want} expected`);
    if (dir !== "steel") {
      const end = { t1: "tier1", t2: "tier2", t3: "tier3", crit: "crit", boom: "tier3", bane: "tier1", dmg: "damage" }[roll];
      if (log[log.length - 1] !== `${set}/${end}`) wrong.push(`roll ${set}/${roll} ended on ${log[log.length - 1]}`);
    }
  }
  if (dir !== "steel") { const again = await press(page, '#rolls button[data-v="crit"]', `roll ${set}/crit again`, 1850); if (again[again.length - 1] !== `${set}/crit2`) wrong.push(`${set}: the second Critical was ${again[again.length - 1]}`); }
  await page.close();
}
/** The fight in one direction: it plays through, each side from its own set, and no tail is cut. */
async function fight(dir, i) {
  const page = await open();
  await page.click(`#dir button[data-v="${dir}"]`);
  const cuts0 = await page.evaluate(() => SOUND.cuts), t0 = Date.now();
  await page.click("#fight");
  let took = 0, seen = false;
  while (Date.now() - t0 < 45000) { const t = await page.textContent("#now"); if (t) seen = true; if (!t && seen) { took = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(50); }
  const got = await page.evaluate(() => SOUND.log.filter(e => /tier|crit|damage/.test(e.cue)).map(e => `${e.set}/${e.cue}`.split("/").slice(1).join(" ")).join(", "));
  const cuts = await page.evaluate(() => SOUND.cuts) - cuts0;
  if (!took || cuts !== 1) wrong.push(`fight ${dir}: ${took ? `${cuts} cuts` : "did not end"}`);
  out[2 + i] = `fight, ${dir}: ${took.toFixed(1)} s; ${got}`;
  await page.close();
}
async function all() {
  const page = await open();
  await page.click('#rolls button[data-v="t2"]'); await page.click("#all");
  const seen = new Set(), end = Date.now() + 18000; let started = false;
  while (Date.now() < end) { const t = await page.textContent("#now"); if (t) { seen.add(t); started = true; } else if (started) break; await page.waitForTimeout(80); }
  if ([...seen].map(t => t.split(",")[0]).join() !== "Loot,Melee,Forge,Armory") wrong.push(`Play all showed ${[...seen].join(" | ")}`);
  out[5] = `Play all: ${[...seen].join(" | ")}`;
  await page.close();
}
/** Alone, so its timing doesn't share the machine: each cue against the change on screen, then whole rolls summed at volume 100. */
async function sync() {
  const page = await open();
  await page.evaluate(() => { window.muts = []; new MutationObserver(l => { const t = performance.now(); if (l.some(m => m.type !== "attributes" || m.attributeName === "class")) muts.push(t); })
    .observe(document.querySelector("#vp"), { subtree: true, childList: true, characterData: true, attributes: true }); });
  let worst = 0, cues = 0; const peaks = [];
  for (const dir of NEW) for (const side of ["heroes", "enemies"]) {
    await page.click(`#dir button[data-v="${dir}"]`); await page.click(`#side button[data-v="${side}"]`);
    const from = await page.evaluate(() => SOUND.log.length);
    await page.click('#rolls button[data-v="crit"]');
    await page.waitForTimeout(1650);
    const r = await page.evaluate(async from => {
      const ev = SOUND.log.slice(from), t0 = ev[0].ctxTime, off = new OfflineAudioContext(2, 44100 * 5, 44100);
      for (const e of ev) { const s = off.createBufferSource(); s.buffer = SOUND.buffers[`${e.set}/${e.cue}`]; s.connect(off.destination); s.start(e.ctxTime - t0); }
      const o = await off.startRendering(); let top = 0; for (const v of o.getChannelData(0)) top = Math.max(top, Math.abs(v));
      return { gaps: ev.map(e => Math.min(...muts.map(t => Math.abs(t - e.at)))), db: (20 * Math.log10(top)).toFixed(1) };
    }, from);
    cues += r.gaps.length; worst = Math.max(worst, ...r.gaps); peaks.push(`${dir}/${side} ${r.db}`);
  }
  if (worst > 20) wrong.push(`a cue ${worst.toFixed(0)} ms from its picture`);
  out[6] = `cue to picture: ${cues} cues, worst gap ${worst.toFixed(1)} ms\nwhole Critical roll at volume 100, sample peak (dBFS): ${peaks.join(", ")}`;
  await page.close();
}
async function pictures() {
  const page = await open(1200, 900, 2);
  await page.click('#rolls button[data-v="crit"]'); await page.waitForTimeout(1750);
  await page.screenshot({ path: path.join(HERE, "screenshot.png"), fullPage: true });
  if (shots) { await page.click('#theme button[data-v="light"]'); await page.click('#rolls button[data-v="t3"]'); await page.waitForTimeout(1750); await page.screenshot({ path: path.join(shots, "desktop-light.png"), fullPage: true }); }
  const phone = await open(390, 800, 2);
  await phone.click('#rolls button[data-v="boom"]'); await phone.waitForTimeout(1500);
  const wide = await phone.evaluate(() => document.documentElement.scrollWidth);
  if (wide > 390) wrong.push(`the phone page is ${wide} px wide`);
  out[7] = `phone: page ${wide} px wide in a 390 px window`;
  if (shots) await phone.screenshot({ path: path.join(shots, "phone.png"), fullPage: true });
}
await Promise.all([buffers(), all(), ...NEW.map(fight), ...NEW.flatMap((d, i) => [singles([`${d}/heroes`, `${d}/enemies`]), rolls(d, "heroes", false), rolls(d, "enemies", i === 0)])]);
await Promise.all([...ROUND1.flatMap(d => [singles([`${d}/heroes`, `${d}/enemies`]), rolls(d, d === "town" ? "enemies" : "heroes", false)]),
  singles(["steel", "guitar/heroes", "guitar/enemies"]), rolls("steel", "heroes", false), rolls("guitar", "enemies", false)]);
await sync();
await pictures();
out[1] = `buttons pressed: ${played}; wrong or silent: ${wrong.length ? wrong.join("; ") : "none"}`;
console.log(out.join("\n"));
console.log(`console errors, warnings and network requests: ${errors.length ? errors.join(" | ") : "none"}`);
await browser.close();
process.exit(wrong.length || errors.length ? 1 : 0);
