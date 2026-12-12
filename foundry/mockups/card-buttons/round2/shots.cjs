// node foundry/mockups/card-buttons/round2/shots.cjs   ->   b1.png, b2.png, b3.png, light.png, ref.png (and a check: heights, a button past its card, a cut label)
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1960, height: 900 }, deviceScaleFactor: 2 });
  page.on("console", m => { if (m.type() === "error") console.log("console:", m.text()); });
  await page.goto("file://" + path.join(__dirname, "index.html"));
  await page.evaluate(() => document.fonts.ready);
  const res = await page.evaluate(() => [...document.querySelectorAll(".case")].map(f => {
    const card = f.querySelector(".cc-card"), cr = card.getBoundingClientRect(), cs = getComputedStyle(card);
    const R = cr.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth), L = cr.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
    const btns = [...card.querySelectorAll(".cc-btn")].filter(e => e.offsetParent);
    const rc = btns.map(e => e.getBoundingClientRect());
    const hit = rc.some((a, i) => rc.some((b, j) => j > i && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5));
    return { sec: (f.closest(".cases")?.id || f.closest("section").id) + (f.closest(".lcol")?.className.replace("lcol", "") ?? ""), c: f.dataset.case, h: Math.round(cr.height),
      over: rc.some(r => r.right > R + 0.5 || r.left < L - 0.5), cut: btns.some(e => e.scrollWidth > e.clientWidth + 1), hit,
      b: rc.map(r => `${Math.round(r.width)}x${Math.round(r.height)}`).join(" ") };
  }));
  for (const r of res) console.log(`${r.sec.padEnd(14)} ${r.c.padEnd(10)} card ${r.h}px  overflow:${r.over ? "YES" : "no"} cut:${r.cut ? "YES" : "no"} overlap:${r.hit ? "YES" : "no"}  ${r.b}`);
  for (const id of ["b1", "b2", "b3", "light", "ref"]) await page.locator("#" + id).screenshot({ path: path.join(__dirname, id + ".png") });
  await browser.close();
})();
