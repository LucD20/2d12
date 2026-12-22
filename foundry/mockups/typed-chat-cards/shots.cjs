const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(__dirname, "index.html")); await p.evaluate(() => document.fonts.ready);
  for (const id of ["today", "a", "b", "c", "dual-today", "dual-one", "dual-two"]) for (const t of ["dark", "light"]) await p.locator(`#${id}-${t}`).screenshot({ path: path.join(__dirname, `${id}-${t}.png`) });
  const h = await p.evaluate(() => Object.fromEntries(["today", "a", "b", "c"].map(o => [o, [...document.querySelectorAll(`#${o}-dark .chat-log > .chat-message`)].map(e => Math.round(e.getBoundingClientRect().height))])));
  console.log(JSON.stringify(h)); await b.close();
})();
