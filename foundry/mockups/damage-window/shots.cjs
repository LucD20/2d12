// node foundry/mockups/damage-window/shots.cjs   ->   screen-1.png ... screen-6.png (and a check: text cut or past its window)
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1640, height: 900 }, deviceScaleFactor: 2 });
  page.on("console", m => { if (m.type() === "error") console.log("console:", m.text()); });
  await page.goto("file://" + path.join(__dirname, "index.html"));
  await page.evaluate(() => document.fonts.ready);
  const bad = await page.evaluate(() => {
    const out = [];
    for (const w of document.querySelectorAll(".mk-win")) {
      const wr = w.getBoundingClientRect(), id = w.closest("section").id;
      for (const e of w.querySelectorAll(".rd-lname, .rd-lsrc, .rd-amt, .dw-cost, .rd-term, .rd-go, .rd-foot-live, .rd-gd, .rd-l2in, .rd-who, .rdc-tier > span, input, select, .rd-vers button")) {
        const r = e.getBoundingClientRect();
        if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible") out.push(`${id} CUT ${e.className || e.tagName}: ${e.textContent.trim().slice(0, 40)}`);
        if (r.right > wr.right - 4) out.push(`${id} PAST ${e.className || e.tagName}: ${e.textContent.trim().slice(0, 40)}`);
      }
    }
    return out;
  });
  console.log(bad.length ? bad.join("\n") : "no cut text, nothing past its window");
  for (let i = 1; i <= 6; i++) await page.locator("#screen-" + i).screenshot({ path: path.join(__dirname, `screen-${i}.png`) });
  await browser.close();
})();
