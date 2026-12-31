// Round 6's pictures at 2 pixels each, from round6.html (run build6.mjs first), and its checks: overlaps, centers, contrast, page width.
//   node shoot6.mjs [folder]
import fs from "node:fs";
import path from "node:path";
import { HERE, chromium } from "./round6-live.mjs";
const dir = process.argv[2] ?? path.join(HERE, "../shots"), browser = await chromium.launch(), url = `file://${path.join(HERE, "../round6.html")}`;
const open = async (width, dpr = 2) => { const p = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: dpr }); p.on("pageerror", e => { console.log("PAGE ERROR", e.message); process.exitCode = 1; }); await p.goto(url); await p.waitForFunction(() => document.body.dataset.ready === "1"); await p.waitForTimeout(200); return p; };
const say = (f, b) => console.log(path.basename(f), Math.round(b.width), "x", Math.round(b.height), Math.round(fs.statSync(f).size / 1024), "KB");
await Promise.all([
  ...[["opt0", "today"], ["optA", "option-a"], ["optB", "option-b"], ["optC", "option-c"], ["grit", "grit-colors"], ["tokens", "tokens"], ["nums", "token-numbers"]].map(async ([k, n]) => { const p = await open(1280), e = p.locator(`[data-part="${k}"]`), f = path.join(dir, `round6-${n}.png`); await e.screenshot({ path: f }); say(f, await e.boundingBox()); }),
  (async () => { const p = await open(1280); await p.evaluate(() => { document.querySelector(".pg").style.cssText = "padding:0;max-width:none"; R6.show(R6.overview()); }); await p.waitForTimeout(300); const e = p.locator(".ov"), f = path.join(dir, "round6-overview.png"); await e.screenshot({ path: f }); say(f, await e.boundingBox()); })(),
  // symbols against fills, tracks and numbers; each symbol's middle against its line's; numbers inside their bar, or clear of the bars (C)
  (async () => { const p = await open(1280, 1); console.log(JSON.stringify(await p.evaluate(() => {
    const S = { sheet: [504, 458], hud: [239, 178, 170], row: [224] }, HS = [[22, 22, 16, 16, 12, 12], [14, 22, 16, 16, 12, 12], [0, 22, 9, 16, 7, 12], [14, 22, 9, 16, 0, 12], [120, 120, 120, 120, 120, 120], [0, 120, 88, 120, 120, 120], [120, 120, 120, 120, 0, 120], [5, 35, 26, 26, 11, 19]], bad = []; let n = 0, off = 0, gap = 99, room = 99;
    const box = document.createElement("div"); document.body.append(box); const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.05 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.05;
    for (const opt of ["A", "B", "C"]) for (const [size, Ws] of Object.entries(S)) for (const W of Ws) for (const classic of [true, false]) for (const [v, vm, g, gm, r, rm] of HS) {
      box.innerHTML = H6.draw(opt, size, W, { v, vm, g, gm, r, rm, nl: 5 }, { classic }).svg; const q = c => [...box.querySelectorAll(c)].map(e => ({ k: e.dataset.k, r: (e.querySelector("image") && !e.querySelector("clipPath") ? e.querySelector("image") : e).getBoundingClientRect() })), slots = q(".s6"), nums = q(".n6"), who = [opt, size, W, v, r].join(" ");
      for (const y of q(".y6")) { n++; const s = slots.find(x => x.k === y.k); off = Math.max(off, Math.abs((y.r.top + y.r.bottom - s.r.top - s.r.bottom) / 2)); for (const o of [...slots, ...nums]) if (hit(y.r, o.r)) bad.push(`${who}: symbol ${y.k} on ${o.k}`); }
      for (const t of nums) { const s = slots.find(x => x.k === t.k).r; if (opt === "C") { for (const o of slots) if (hit(t.r, { left: o.r.left, right: o.r.right, top: o.r.top, bottom: o.r.bottom }) && o.k === t.k) bad.push(`${who}: number ${t.k} on a bar`); gap = Math.min(gap, t.k === "r" ? t.r.left - s.right : s.left - t.r.right); } else { room = Math.min(room, t.r.left - s.left, s.right - t.r.right); if (t.r.left < s.left || t.r.right > s.right) bad.push(`${who}: number ${t.k} wider than its bar`); } }
    }
    return { symbols: n, worstCenterOffsetPx: +off.toFixed(2), leastRoomBesideANumberPx: +room.toFixed(1), C_leastGapToBarPx: +gap.toFixed(1), problems: bad };
  }))); })(),
  ...[1280, 400].map(async w => { const p = await open(w, 1); console.log(`page at ${w} px: overflow`, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); })
]);
await browser.close();
