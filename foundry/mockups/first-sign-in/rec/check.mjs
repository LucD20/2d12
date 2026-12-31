// Clicks through every step, level, switch and setting, in both layouts, looks and themes, for a GM and a player. Prints console errors, 404s,
// anything wider than its box, text under 4.5:1, and loops that don't play.  node check.mjs
import { serve, chromium } from "./shoot.mjs";
const { server, base } = await serve(), b = await chromium.launch(); let bad = 0, seen = 0; const log = (...x) => { bad++; console.log(...x); };
const CONTRAST = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])), lum = c => { const f = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, out = [];
  for (const e of document.querySelectorAll("body *")) {
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || !e.getClientRects().length || e.closest(".grey, [disabled]")) continue;
    const chain = []; for (let x = e; x; x = x.parentElement) chain.unshift(x);
    let bg = [255, 255, 255]; for (const x of chain) { const s = getComputedStyle(x); bg = over(rgba(s.backgroundColor), bg); }
    const fg = over(rgba(getComputedStyle(e).color), bg), [p, q] = [lum(fg), lum(bg)].sort((m, n) => n - m), r = (p + .05) / (q + .05);
    if (r < 4.5) out.push(`${r.toFixed(2)} ${e.className || e.tagName}: ${e.textContent.trim().slice(0, 40)}`);
  }
  return [...new Set(out)];
};
const WIDE = () => [...document.querySelectorAll("#win *")].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).display !== "inline" && !e.matches("select,video,img")).map(e => `${e.className || e.tagName} ${e.scrollWidth}>${e.clientWidth}`);
async function run(who, layout, look, theme) {
  const id = `${who} ${layout} ${look} ${theme}`, p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.on("console", m => m.type() === "error" && log(id, m.text())); p.on("pageerror", e => log(id, e.stack)); p.on("response", r => r.status() >= 400 && log(id, r.status(), r.url()));
  await p.goto(`${base}?layout=${layout}`); for (const [n, v] of [["who", who], ["look", look], ["theme", theme]]) await p.check(`[name="pg-${n}"][value="${v}"]`);
  const notes = new Set(), look1 = async what => { seen++; for (const x of [...await p.evaluate(WIDE), ...await p.evaluate(CONTRAST)]) notes.add(x);
    const dead = await p.evaluate(async () => { const v = [...document.querySelectorAll("#win video")]; const t = Date.now(); while (Date.now() - t < 3000 && v.some(x => !(x.currentTime > 0))) await new Promise(r => setTimeout(r, 60)); return v.filter(x => !(x.currentTime > 0)).map(x => x.getAttribute("src")); }); if (dead.length) log(id, what, "not playing", dead);
    const pics = await p.evaluate(async () => { const i = [...document.querySelectorAll("#win img")]; await Promise.all(i.map(x => x.decode().catch(() => 0))); return i.filter(x => !x.naturalWidth).map(x => x.src); }); if (pics.length) log(id, what, "no picture", pics); };
  if (who === "gm") {
    for (const l of ["full", "partial", "none", "partial"]) { await p.check(`[name="level"][value="${l}"]`); await look1(l); }
    const ids = await p.$$eval("[data-pick]", x => x.map(e => e.dataset.pick)); if (ids.length !== 12) log(id, "switches:", ids.length);
    for (const s of ids) { await p.click(`[data-pick="${s}"]`); await look1(s); if (layout === "A") { for (const v of ["on", "off"]) { await p.click(`[data-show="${v}"]`); await look1(`${s} ${v}`); } }
      if (s === "timer") continue; await p.locator(`.sw-tog:has([data-sw="${s}"]) i`).click(); const t = await p.locator(".sw-mark").first().textContent(); if (!/^1 changed/.test(t)) log(id, s, "status says", t); await p.click('[data-act="reset"]'); if (await p.locator('[data-act="reset"]').count()) log(id, s, "reset did not clear"); }
    await p.locator('.sw-tog:has([data-sw="reactions"]) i').click(); if (!(await p.isDisabled('[data-sw="timer"]'))) log(id, "timer not greyed");
    await p.click('[data-act="next"]');
  }
  const keys = await p.$$eval("[data-me]", x => x.map(e => e.dataset.me)); if (keys.length !== 12) log(id, "Me rows:", keys.length);
  for (const k of keys) { await p.click(`[data-me="${k}"]`); await look1(k); const n = `[name="me-${k}"]`, vals = await p.$$eval(n, x => x.map(e => e.value)); const was = await p.$eval(`${n}:checked`, e => e.value); if (k !== "look") for (const v of [...vals, was]) { await p.check(`${n}[value="${v}"]`); await look1(`${k} ${v}`); } }
  const fit = await p.evaluate(() => { const r = document.querySelector(".fs-win").getBoundingClientRect(); return r.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth; }); if (!fit) log(id, "the window doesn't fit");
  await p.click('[data-act="finish"]'); await p.click('[data-act="open"]'); await p.locator('.sw-foot [data-act="later"]').click(); if (await p.locator(".fs-win").count()) log(id, "Later left it open");
  if (notes.size) { bad++; console.log(id, "\n  " + [...notes].join("\n  ")); } await p.close();
}
const jobs = []; for (const look of ["modern", "classic"]) for (const theme of ["dark", "light"]) jobs.push(["gm", "A", look, theme], ["gm", "B", look, theme], ["player", "A", look, theme]);
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); await run(...j).catch(e => log(j.join(" "), e.message)); } }));
// the keyboard alone, reduced motion, and the sounds
{ const p = await b.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" }); await p.goto(`${base}?layout=B`); await p.waitForTimeout(700); const m = await p.$$eval("#win video", v => v.map(x => x.paused)); if (!m.every(Boolean)) log("reduced motion: a loop plays");
  await p.focus('[name="level"]:checked'); await p.keyboard.press("ArrowDown"); if (await p.evaluate(() => FS.level) !== "none") log("arrow keys don't change the level"); await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Space"); if (!(await p.evaluate(() => FS.set.boons))) log("Space didn't switch Boons and Banes"); if (await p.evaluate(() => FS.selB) !== "boons") log("the stage didn't follow the focus");
  await p.goto(`${base}?step=me`); p.on("pageerror", e => log("sound", e.stack)); p.on("console", x => ["error", "warning"].includes(x.type()) && log("sound", x.text())); for (const k of ["rollSounds", "combatSfx", "rxChime"]) { await p.click(`[data-me="${k}"]`); for (const s of await p.$$("[data-play]")) { await s.click(); await p.waitForTimeout(900); } } await p.close(); }
await b.close(); server.close(); console.log(`${seen} states seen, ${bad} problems`); process.exit(bad ? 1 : 0);
