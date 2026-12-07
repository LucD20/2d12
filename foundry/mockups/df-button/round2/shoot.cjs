// Screenshots of index.html (the calibration, today and each option, dark and light) at deviceScaleFactor 2, and a check of every card:
// a button past the card's inner edge, a target name cut, a button label wrapped; the footer's height; the calibration's measures.
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 790, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(__dirname, "index.html"));
  await p.evaluate(() => document.fonts.ready);
  const cal = await p.evaluate(() => {
    const card = document.querySelector("#ref .cc-card"), r = e => e.getBoundingClientRect(), c = r(card);
    const dmg = card.querySelector(".cc-btn.primary"), x = card.querySelector('[data-twod12="rollDamageExtra"]'), rule = card.querySelector(".cc-foot");
    return { card: [Math.round(c.width), Math.round(c.height)], dmg: [Math.round(r(dmg).width), Math.round(r(dmg).height), Math.round(r(dmg).left - c.left), Math.round(r(dmg).top - c.top)],
      extra: [Math.round(r(x).width), Math.round(r(x).height), Math.round(r(x).left - c.left), Math.round(r(x).top - c.top)], footTop: Math.round(r(rule).top - c.top) };
  });
  // the screenshot's measures (foundry-v0710.png, 1:1): card x 5..296 = 292 wide, 262-? tall; Damage 78x32 at (205-5, 180-?) ; extra 96x32, 4px under Damage
  console.log("calibration (this page):", JSON.stringify(cal));
  const res = await p.evaluate(() => [...document.querySelectorAll("section.opt:not(.ref) .frame")].map(f => {
    const sec = f.closest("section").id, w = f.classList.contains("w292") ? 292 : 420, card = f.querySelector(".cc-card");
    const cr = card.getBoundingClientRect(), inner = cr.right - parseFloat(getComputedStyle(card).paddingRight) - parseFloat(getComputedStyle(card).borderRightWidth);
    const btns = [...card.querySelectorAll(".cc-foot .cc-btn, .cc-shared .cc-btn, .cc-foot .cc-icon")];
    const innerL = cr.left + parseFloat(getComputedStyle(card).paddingLeft) + parseFloat(getComputedStyle(card).borderLeftWidth);
    const over = btns.some(e => e.getBoundingClientRect().right > inner + 0.5 || e.getBoundingClientRect().left < innerL - 0.5);
    // a label's lines: the distinct tops (6px apart) of its text nodes' boxes
    const lines = e => { const tops = []; for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const x of rg.getClientRects()) if (x.width > 1 && !tops.some(t => Math.abs(t - x.top) < 6)) tops.push(x.top); } return tops.length; };
    const wrapped = btns.some(e => e.getBoundingClientRect().height > 34 || lines(e) > 1);
    const t = card.querySelector(".cc-foot .cc-ftgt"), cut = t && t.textContent.trim() ? t.scrollWidth > t.clientWidth + 0.5 : false;
    // the height from the rule above the target line (or the shared bar's top) to the last button's bottom
    const first = card.querySelector(".cc-shared") ?? card.querySelector(".cc-foot");
    const bottom = Math.max(...btns.map(e => e.getBoundingClientRect().bottom));
    const bw = btns.filter(e => e.classList.contains("cc-btn")).map(e => Math.round(e.getBoundingClientRect().width));
    return { sec, w, c: f.dataset.case, over, wrapped, cut, foot: Math.round(bottom - first.getBoundingClientRect().top), bw: bw.join("/") };
  }));
  for (const r of res) if (r.sec.endsWith("dark")) console.log(`${r.sec.padEnd(7)} ${String(r.w)} ${r.c.padEnd(8)} overflow:${r.over ? "YES" : "no "} wrap:${r.wrapped ? "YES" : "no "} target cut:${r.cut ? "YES" : "no "} foot:${String(r.foot).padStart(3)}px buttons:${r.bw}`);
  for (const s of await p.$$("section")) { const id = await s.getAttribute("id"); await s.screenshot({ path: path.join(__dirname, `${id}.png`) }); }
  await b.close();
})();
