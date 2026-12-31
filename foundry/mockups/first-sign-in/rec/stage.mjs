// Opens the scene named in the address, waits for its pictures and fonts, then plays it (in real time, or frame by frame for record.mjs).
import * as K from "./kit.mjs";
const { SCENES } = await import("./scenes.mjs");
const name = K.q.get("scene"), v = K.q.get("v") ?? "on", sc = SCENES[name];
if (!sc) throw new Error(`no scene ${name}`);
const [w, h] = sc.size ?? [480, 240];
K.stage.style.width = `${w}px`; K.stage.style.height = `${h}px`;
try {
  const play = await sc.make(v);
  await document.fonts.load('700 20px "Source Serif 4"'); await document.fonts.load('600 14px "Source Sans 3"'); await document.fonts.load('400 14px "Source Sans 3"');
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  if (globalThis.MK_MISSING?.size) console.log("icons with no stand-in:", [...globalThis.MK_MISSING].join(" "));
  window.STAGE = { w, h, ms: (typeof sc.ms === "function" ? sc.ms(v) : sc.ms) ?? 5000, still: sc.still ?? null, play };
  document.body.dataset.ready = "1";
  if (!K.q.has("rec")) { await K.wait(300); play(); }
} catch (e) { console.error(e.stack ?? e); document.body.dataset.ready = "err"; }
