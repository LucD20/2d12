// The mockup's pictures at 2x, from standalone.html.   node build.mjs && node shoot.mjs   (about 30 s)
//   compare.png                 today's window beside A, B and C at one scale, the same 14 creatures; under them the sizes for 5, 14 and 22
//   shots/<A|B|C>-<state>.jpg   normal, settings, hover, build (Modern, dark); classic; light.   shots/player.jpg, shots/phone.jpg
import fs from "node:fs"; import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { HERE } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"); fs.mkdirSync(`${HERE}/shots`, { recursive: true });
const url = pathToFileURL(`${HERE}/standalone.html`).href, browser = await chromium.launch();
const open = async (q, w = 1366, h = 768) => { const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); p.on("pageerror", e => console.log(`ERROR ${q}: ${e.message}`)); await p.goto(`${url}?${q}`); await p.waitForSelector("body[data-ready]"); return p; };

// every window whole (a screen tall enough), its size in px; the maps' part of a 1920 x 1080 screen it covers
const NAMES = { today: "Today", A: "A. Short list", B: "B. Portraits", C: "C. Guided" }, sizes = {}, pics = {};
for (const d of Object.keys(NAMES)) for (const s of ["5", "14", "22"]) { const p = await open(`design=${d}&scene=${s}`, 1366, 2600), w = p.locator("#win .application"), b = await w.boundingBox(); (sizes[d] ??= {})[s] = [Math.round(b.width), Math.round(b.height)]; if (s === "14") pics[d] = (await w.screenshot()).toString("base64"); await p.close(); }
const area = (d, s) => Math.round(100 * sizes[d][s][0] * sizes[d][s][1] / (sizes.today[s][0] * sizes.today[s][1]));
console.log("size in px (part of today's area)"); for (const d in sizes) console.log(`  ${NAMES[d].padEnd(14)} ${["5", "14", "22"].map(s => `${s} creatures: ${sizes[d][s].join(" x ")} (${area(d, s)}%)`).join("   ")}`);
{ const p = await browser.newPage({ viewport: { width: 1860, height: 1400 }, deviceScaleFactor: 2 }), fig = d => `<figure><figcaption><b>${NAMES[d]}</b> ${sizes[d]["14"].join(" × ")} px${d === "today" ? "" : `, ${area(d, "14")}% of today's area`}</figcaption><img src="data:image/png;base64,${pics[d]}" style="width:${sizes[d]["14"][0]}px"></figure>`;
  await p.setContent(`<style>body{margin:0;background:#2b2f2a;color:#f0ede2;font:15px/1.4 "DejaVu Sans",sans-serif}main{display:grid;grid-template-columns:980px 800px;gap:26px;padding:20px;width:max-content}figure{margin:0}figcaption{margin:0 0 7px}img{display:block}.r{display:flex;flex-direction:column;gap:24px}.l{display:flex;gap:26px;align-items:flex-start}</style><main>${fig("today")}<div class="r"><div class="l">${fig("A")}${fig("C")}</div>${fig("B")}</div></main>`);
  await p.waitForFunction(() => [...document.images].every(i => i.complete)); await p.locator("main").screenshot({ path: `${HERE}/compare.png` }); await p.close(); }

const shot = async (name, q, act, size = []) => { const p = await open(q, ...size); if (act) await act(p); await p.waitForTimeout(350); await p.screenshot({ path: `${HERE}/shots/${name}.jpg`, type: "jpeg", quality: 82 }); await p.close(); };
const click = (p, s, o) => p.locator(s).first().click(o), tok = (p, id) => click(p, `[data-tok="${id}"]`, { position: { x: 16, y: 16 } });
const build = async p => { await click(p, '#win [data-act="build"]'); await click(p, '[data-act="bClear"]'); await tok(p, "goblin3"); await tok(p, "goblin1"); await tok(p, "goblin6"); await p.mouse.move(700, 4); };
for (const d of ["A", "B", "C"]) {
  const q = `design=${d}`, sq = d === "C" ? "&part=squads" : "", open1 = { A: "&open=goblin2", B: "&open=goblin2", C: "&part=special&open=wsp" }[d], over = { A: '[data-ids="goblin2,goblin6"] .ix-ck', B: '[data-ids="goblin2,goblin6"] .ix-c1', C: '.ix-sq[data-ids="goblin2,goblin6"] .ix-nm' }[d], hover = p => p.locator(`#win ${over}`).hover();
  await shot(`${d}-normal`, q); await shot(`${d}-settings`, q + open1); await shot(`${d}-hover`, q + sq, hover); await shot(`${d}-build`, q + sq, build);
  await shot(`${d}-classic`, `${q}${open1}&look=classic`); await shot(`${d}-light`, `${q}${sq}&theme=light`, hover);
}
await shot("player", "view=player", p => click(p, '#win [data-act="foes"]')); await shot("off-screen", "design=A", p => p.locator('#win [data-ids="hid"] .ix-ck').hover()); await shot("22", "design=A&scene=22"); await shot("phone", "design=A", null, [390, 844]);
await browser.close(); console.log("compare.png and shots/ written");
