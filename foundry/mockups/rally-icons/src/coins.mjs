// v0.1.76, what was built: the coins in Grit's green, from the game's own files. Writes shots/10-coins.png and says how each line holds.
//   node foundry/mockups/rally-icons/src/coins.mjs
import path from "node:path";
import { HERE, chromium, gallery, setRally, sheetWidth, measure } from "./live.mjs";
const browser = await chromium.launch(), G = gallery(browser), cells = [];
await Promise.all(["classic", "modern"].flatMap(look => ["dark", "light"].map(async theme => {
  const out = { look, theme, pics: [] }; cells.push(out);
  const p = await G.open("sheet.html?who=aveline", { look, theme });
  for (const width of [458, 504]) { await sheetWidth(p, width);
    for (const [left, max] of [[5, 7], [9, 12]]) { await setRally(p, left, max); await p.waitForTimeout(60); console.log(look, theme, width, `${left}/${max}`, JSON.stringify(await measure(p)));
      if (width === 458) out.pics.push((await p.locator(".ps2-l:has(.ps2-rpips)").screenshot()).toString("base64")); } }
  await p.close();
  const h = await G.open("heal", { look, theme }); out.pics.push((await h.locator(".hw2-head").screenshot()).toString("base64")); await h.close(); })));
const p = await browser.newPage({ viewport: { width: 1000, height: 430 }, deviceScaleFactor: 2 });
await p.setContent(`<body style="margin:0;padding:20px;background:#16110e;color:#efe6d5;font:15px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:18px;align-content:start">${cells.sort((a, b) => (a.theme + a.look).localeCompare(b.theme + b.look)).map(c => `<div><div style="margin-bottom:6px">${c.look === "classic" ? "Classic" : "Modern"}, ${c.theme}</div>${c.pics.map(x => `<img style="display:block;zoom:.5;margin-bottom:16px" src="data:image/png;base64,${x}">`).join("")}</div>`).join("")}</body>`);
await p.waitForTimeout(200); await p.screenshot({ path: path.join(HERE, "../shots/10-coins.png"), fullPage: true }); G.close(); await browser.close();
