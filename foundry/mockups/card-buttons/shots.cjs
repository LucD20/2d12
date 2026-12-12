// node foundry/mockups/card-buttons/shots.cjs   ->   today.png, a.png, b.png, c.png, light.png (and a check: a button past its card, a cut label)
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1640, height: 900 }, deviceScaleFactor: 2 });
  page.on("console", m => { if (m.type() === "error") console.log("console:", m.text()); });
  await page.goto("file://" + path.join(__dirname, "index.html"));
  await page.evaluate(() => document.fonts.ready);
  const res = await page.evaluate(() => [...document.querySelectorAll(".case")].map(f => {
    const card = f.querySelector(".cc-card"), cr = card.getBoundingClientRect(), cs = getComputedStyle(card);
    const R = cr.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth), L = cr.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
    const btns = [...card.querySelectorAll(".cc-btn")];
    return { sec: f.closest("section").id + (f.closest(".lcol")?.className.replace("lcol", "") ?? ""), c: f.dataset.case, h: Math.round(cr.height),
      over: btns.some(e => e.getBoundingClientRect().right > R + 0.5 || e.getBoundingClientRect().left < L - 0.5), cut: btns.some(e => e.scrollWidth > e.clientWidth + 1),
      b: btns.map(e => `${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`).join(" ") };
  }));
  for (const r of res) console.log(`${r.sec.padEnd(14)} ${r.c.padEnd(7)} card ${r.h}px  overflow:${r.over ? "YES" : "no"} cut:${r.cut ? "YES" : "no"}  ${r.b}`);
  for (const id of ["today", "a", "b", "c", "light"]) await page.locator("#" + id).screenshot({ path: path.join(__dirname, id + ".png") });
  await browser.close();
})();
