// Screenshots of every scenario, dark and light, folded and with "The roll" open, and a check that nothing is clipped. node shoot.mjs
import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const HERE = fileURLToPath(new URL("./", import.meta.url)), FONTS = new URL("../../../../book/rules-assets/", import.meta.url).href;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 });
const errors = []; page.on("pageerror", e => errors.push(String(e))); page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_/.test(m.text())) errors.push(m.text()); });
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
const problems = [];
const check = async tag => {
  const bad = await page.evaluate(() => {
    const out = [];
    for (const id of ["today", "prop"]) {
      const win = document.querySelector(`#${id} .application`), wr = win.getBoundingClientRect();
      for (const el of win.querySelectorAll("*")) {
        const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
        const cs = getComputedStyle(el), name = `${id} ${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`;
        if (r.right > wr.right + 0.5 || r.left < wr.left - 0.5) out.push(`${name} passes the window's edge (${Math.round(r.left - wr.left)}..${Math.round(r.right - wr.left)} of ${Math.round(wr.width)})`);
        const clipX = cs.overflowX !== "visible" && el.scrollWidth > el.clientWidth + 1, ell = cs.textOverflow === "ellipsis";
        if (clipX) out.push(`${name} ${ell ? "is cut with an ellipsis" : "clips its content"} (${el.scrollWidth} in ${el.clientWidth}): "${el.textContent.trim().slice(0, 50)}"`);
        if (el.matches(".rd-sum, .rd-addrow, .rd-bar, .rd-gh, .rd-ltog") && el.scrollWidth > el.clientWidth + 1) out.push(`${name} is wider than its row (${el.scrollWidth} in ${el.clientWidth})`);
      }
      const sum = win.querySelector(".rd-sum"); if (sum) { const tops = new Set([...sum.children].map(c => Math.round(c.getBoundingClientRect().top))); if (tops.size > 1) out.push(`${id} the sum row's terms are on ${tops.size} lines`); }
    }
    return [...new Set(out)];
  });
  for (const b of bad) problems.push(`${tag}: ${b}`);
};
const go = async (sc, theme, extra = "") => {
  await page.goto(`file://${HERE}index.html?sc=${sc}&theme=${theme}${extra}`);
  await page.addStyleTag({ content: `@font-face { font-family: "Source Sans 3"; font-weight: 200 900; src: url("${FONTS}source-sans-3.woff2") format("woff2"); } @font-face { font-family: "Source Serif 4"; font-weight: 200 900; src: url("${FONTS}source-serif-4.woff2") format("woff2"); }` });
  await page.evaluate(() => document.fonts.ready); await page.evaluate(() => window.__mock.draw());
  if (extra.includes("open")) await page.evaluate(() => { const m = window.__mock; m.stOf().fold["g:roll"] = true; m.drawProposal(false); });
};
for (const theme of ["dark", "light"]) for (const sc of ["a", "b", "c", "d", "e"]) {
  await go(sc, theme); await check(`${sc} ${theme} folded`);
  await (await page.$(".pg-stage")).screenshot({ path: `${HERE}${sc}-${theme}.png` });
  await go(sc, theme, "&open=1"); await check(`${sc} ${theme} open`);
  await (await page.$(".pg-stage")).screenshot({ path: `${HERE}${sc}-${theme}-open.png` });
}
// the notes' option B (scenario d), and a stressed roll (scenario b: every button pressed, a long DC)
for (const theme of ["dark", "light"]) {
  await go("d", theme, "&notes=B&open=1"); await check(`d ${theme} notes B`);
  await (await page.$("#prop")).screenshot({ path: `${HERE}d-${theme}-notesB.png` });
  await go("b", theme, "&open=1");
  await page.evaluate(() => { const m = window.__mock, st = m.stOf(); Object.assign(st.manual, { boon: 9, bane: 14, plus: 0, minus: 12, fav: true, doom: true }); st.dc = 28; m.drawProposal(false); });
  await check(`b ${theme} stressed`);
  await (await page.$("#prop")).screenshot({ path: `${HERE}b-${theme}-stress.png` });
}
// the fixed row doesn't move on a click
await go("e", "dark", "&open=1");
const boxes = () => page.evaluate(() => [...document.querySelectorAll("#prop .rd-addrow > *")].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)].join(","); }).join(" "));
const before = await boxes();
for (const sel of ['[data-act="quick"][data-k="boon"]', '[data-act="quick"][data-k="bane"]', '[data-act="qtog"][data-k="fav"]', '[data-act="qtog"][data-k="doom"]', '[data-act="quick"][data-k="plus"]', '[data-act="quick"][data-k="minus"]']) for (let i = 0; i < 5; i++) await page.click(`#prop ${sel}`);
if (before !== await boxes()) problems.push("the fixed row moved after clicks");
console.log(problems.length ? problems.join("\n") : "no clipping, nothing past a window's edge");
console.log(errors.length ? `console errors:\n${errors.join("\n")}` : "no console errors");
await browser.close();
