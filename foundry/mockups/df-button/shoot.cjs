// Screenshots of index.html (each option, dark and light) at deviceScaleFactor 2, and a check of every footer at 290px / 420px:
// does any button reach past the card's inner edge, is the target name cut, does a button's label wrap.
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 790, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(__dirname, "index.html"));
  await p.evaluate(() => document.fonts.ready);
  const res = await p.evaluate(() => [...document.querySelectorAll(".frame")].map(f => {
    const sec = f.closest("section").id, w = f.classList.contains("w290") ? 290 : 420, card = f.querySelector(".cc-card");
    const cr = card.getBoundingClientRect(), inner = cr.right - parseFloat(getComputedStyle(card).paddingRight);
    const bars = [...card.querySelectorAll(".cc-foot, .cc-shared")];
    const over = bars.some(bar => [...bar.querySelectorAll("button, .cc-ftgt, .cc-shl")].some(e => e.getBoundingClientRect().right > inner + 0.5));
    const wrapped = [...card.querySelectorAll(".cc-foot .cc-btn, .cc-shared .cc-btn")].some(e => e.getBoundingClientRect().height > 24);
    const t = card.querySelector(".cc-foot:not(.cc-dfoot) .cc-ftgt"), cut = t ? t.scrollWidth > t.clientWidth + 0.5 : false;
    const tw = card.querySelector(".cc-ftgt") ? Math.round(card.querySelector(".cc-ftgt").getBoundingClientRect().width) : null;
    return { sec, w, c: f.closest(".case").dataset.case, over, wrapped, cut, tw };
  }));
  for (const r of res) if (r.sec.endsWith("dark")) console.log(`${r.sec.padEnd(7)} ${String(r.w)} ${r.c.padEnd(8)} overflow:${r.over ? "YES" : "no "} wrap:${r.wrapped ? "YES" : "no "} target cut:${r.cut ? "yes" : "no "} target width:${r.tw ?? "-"}`);
  for (const s of await p.$$("section")) { const id = await s.getAttribute("id"); await s.screenshot({ path: path.join(__dirname, `${id}.png`) }); }
  await b.close();
})();
