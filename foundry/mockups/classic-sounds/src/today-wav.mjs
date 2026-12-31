// Writes today's Steel & Leather sounds as WAV files, for measure.py's distances: node src/today-wav.mjs FOLDER   (needs playwright)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2];
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch(), page = await browser.newPage();
await page.addScriptTag({ content: fs.readFileSync(path.join(HERE, "../../tally-riffs/src/today.js"), "utf8") + ";window.TODAY = TODAY;" });
fs.mkdirSync(out, { recursive: true });
// the cue of today that plays where each of ours would
const AS = { step1: ["detach"], step2: ["detach"], step3: ["merge"], step4: ["boon", { step: 0 }], step5: ["boon", { step: 1 }], step6: ["boon", { step: 2 }], bane: ["bane"], explode: ["explode"], crit: ["crit"], damage: ["dmgTotal"] };
for (const [name, [cue, opts]] of Object.entries(AS)) {
  const data = await page.evaluate(async ([cue, opts]) => { const c = new OfflineAudioContext(1, 44100, 44100); TODAY.play(c, c.destination, cue, opts); return Array.from((await c.startRendering()).getChannelData(0)); }, [cue, opts]);
  let end = data.length; while (end > 1 && Math.abs(data[end - 1]) < 1e-4) end--;
  const pcm = Buffer.alloc(end * 2); for (let i = 0; i < end; i++) pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(data[i] * 32767))), i * 2);
  const h = Buffer.alloc(44); h.write("RIFF"); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(path.join(out, name + ".wav"), Buffer.concat([h, pcm]));
}
await browser.close();
