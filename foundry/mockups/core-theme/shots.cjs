// node foundry/mockups/core-theme/shots.cjs   ->   before.png, after-dark.png, after-light.png
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1660, height: 1000 }, deviceScaleFactor: 2 });
  page.on("console", m => { if (m.type() === "error") console.log("console:", m.text()); });
  await page.goto("file://" + path.join(__dirname, "index.html"));
  await page.evaluate(() => document.fonts.ready);
  for (const id of ["before", "after-dark", "after-light"]) await page.locator("#" + id).screenshot({ path: path.join(__dirname, id + ".png") });
  await browser.close();
})();
