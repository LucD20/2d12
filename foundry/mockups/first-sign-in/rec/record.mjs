// Films the scenes frame by frame on a stopped clock (clock.js) and encodes them. From the repository, with Playwright and ffmpeg installed:
//   node record.mjs damage:on damage:off        some scenes
//   node record.mjs --look classic look...      in Classic
//   node record.mjs --frames damage:on          also a contact sheet in the scratch folder, to look at
// Needs foundry/gallery/data.json (from foundry/twod12: node tools/gallery/data.mjs).
import { createRequire } from "node:module"; import { spawn } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { serve, REPO } from "../../../gallery/looks/rest/serve.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, "../media"); fs.mkdirSync(OUT, { recursive: true });
const { chromium } = createRequire(path.join(REPO, "foundry/twod12/"))("playwright");
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(`--${n}`); return i < 0 ? null : args.splice(i, 2)[1]; }, flag = n => { const i = args.indexOf(`--${n}`); if (i < 0) return false; args.splice(i, 1); return true; };
const look = opt("look") ?? "modern", theme = opt("theme") ?? "dark", tmp = opt("tmp") ?? "/tmp", frames = flag("frames"), FPS = Number(opt("fps")) || 20, crf = opt("crf") ?? "38", N = 3;
const { server, base } = serve(); const root = base.replace(/\/foundry\/.*/, "") + "/foundry/mockups/first-sign-in/rec/stage.html";
const browser = await chromium.launch(); let bad = 0;
async function one(job) {
  const [scene, v = "on"] = job.split(":"), id = `${scene}-${v}${look === "classic" ? "-classic" : ""}${theme === "light" ? "-light" : ""}`;
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }), errs = [];
  page.on("console", m => { if (m.type() === "error" || /icons with no/.test(m.text())) errs.push(m.text()); }); page.on("pageerror", e => errs.push(String(e))); page.on("response", r => { if (r.status() >= 400) errs.push(`${r.status()} ${r.url()}`); });
  await page.route("**/rec/systems/twod12/**", r => r.fulfill({ path: path.join(REPO, "foundry/twod12", decodeURIComponent(new URL(r.request().url()).pathname.split("/systems/twod12/")[1])) }));   // Foundry's own address of the system's files
  await page.goto(`${root}?scene=${scene}&v=${v}&look=${look}&theme=${theme}&rec=1`);
  await page.waitForFunction(() => document.body.dataset.ready, null, { timeout: 30000 }).catch(() => errs.push("never ready"));
  const st = await page.evaluate(() => window.STAGE && { w: STAGE.w, h: STAGE.h, ms: STAGE.ms, still: STAGE.still });
  if (!st) { bad++; console.log(id, "FAILED", errs.join("\n")); return page.close(); }
  await page.setViewportSize({ width: st.w, height: st.h });
  await page.evaluate(() => { __clock.start(); });
  await page.evaluate(() => __clock.step(1));
  await page.evaluate(() => { STAGE.done = Promise.resolve(STAGE.play()).then(() => { STAGE.over = __clock.now; }).catch(e => console.error(e.stack)); });
  const clip = { x: 0, y: 0, width: st.w, height: st.h }, dt = 1000 / FPS, total = Math.round(st.ms / dt), sheet = [];
  const poster = path.join(OUT, `${id}.webp`), film = !st.still;
  const ff = film ? spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p", "-b:v", "0", "-crf", crf, "-g", "200", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", path.join(OUT, `${id}.webm`)], { stdio: ["pipe", "ignore", "inherit"] }) : null;
  const n = film ? total : Math.round(st.still / dt); let last = null, best = null;
  const posterAt = Math.round((await page.evaluate(() => STAGE.poster ?? 0)) / dt) || Math.round(total * .82);
  for (let i = 0; i < n; i++) {
    await page.evaluate(ms => __clock.step(ms), dt);
    if (film || i === n - 1) { last = await page.screenshot({ clip, type: "png", animations: "allow", caret: "initial" }); if (ff && !ff.stdin.write(last)) await new Promise(r => ff.stdin.once("drain", r)); if (i === posterAt || (!film)) best = last; }
    if (frames && film && i % Math.max(1, Math.floor(n / 12)) === 0) { const f = path.join(tmp, `${id}-${String(sheet.length).padStart(2, "0")}.png`); fs.writeFileSync(f, last); sheet.push(f); }
  }
  const over = await page.evaluate(() => STAGE.over ?? null);
  if (film && over == null) errs.push(`the scene is longer than its ${st.ms} ms`);
  if (ff) { ff.stdin.end(); await new Promise(r => ff.on("close", r)); }
  const png = path.join(tmp, `${id}-poster.png`); fs.writeFileSync(png, best ?? last);
  await run("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-c:v", "libwebp", "-quality", "82", poster]);
  if (sheet.length) await run("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "1", "-i", path.join(tmp, `${id}-%02d.png`), "-frames:v", "1", "-vf", `scale=${st.w}:-1,tile=3x${Math.ceil(sheet.length / 3)}:padding=4:color=white`, path.join(tmp, `${id}-sheet.png`)]);
  for (const f of sheet) fs.unlinkSync(f);
  console.log(id, film ? `${Math.round(fs.statSync(path.join(OUT, `${id}.webm`)).size / 1024)} KB, ends ${over == null ? "?" : Math.round(over)} of ${st.ms}` : "still", errs.length ? `\n  ${[...new Set(errs)].join("\n  ")}` : "");
  if (errs.length) bad++;
  await page.close();
}
const run = (c, a) => new Promise((r, j) => { const p = spawn(c, a, { stdio: ["ignore", "ignore", "inherit"] }); p.on("close", k => (k ? j(new Error(`${c} ${k}`)) : r())); });
const jobs = [...args]; await Promise.all(Array.from({ length: Math.min(N, jobs.length) }, async () => { while (jobs.length) await one(jobs.shift()).catch(e => { bad++; console.log("ERR", e.stack); }); }));
await browser.close(); server.close(); process.exit(bad ? 1 : 0);
