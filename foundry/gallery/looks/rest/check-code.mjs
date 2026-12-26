// { } in a browser: types in the text, takes from the list, clicks the side list, saves (g4.html's live view; the sheet and the save are stand-ins).
//   cd foundry/twod12 && node ../gallery/looks/rest/check-code.mjs [folder for pictures]
import path from "node:path"; import { createRequire } from "node:module";
import { serve, REPO } from "./serve.mjs";
const { chromium } = createRequire(path.join(REPO, "foundry/twod12/"))("playwright"), out = process.argv[2];
const { server, base } = serve(), browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1140, height: 900 } }); pg.setDefaultTimeout(4000);
let bad = 0; const check = (n, ok, d = "") => { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${n}${ok ? "" : ` ${JSON.stringify(d)}`}`); };
pg.on("pageerror", e => check("no error on the page", false, e.message)); pg.on("console", m => { if (m.type() === "error" && !/404/.test(m.text())) check("no error in the console", false, m.text().slice(0, 400)); });
try {
  await pg.goto(`${base}/g4.html?look=modern&theme=dark`); await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 12000 });
  const S = '[data-s="code"]', src = pg.locator(`${S} .cv-src`), shot = async n => { if (out) await pg.locator(S).screenshot({ path: path.join(out, `${n}.png`) }); };
  const saveOn = () => pg.locator(`${S} [data-cv="save"]`).isEnabled(), msg = () => pg.locator(`${S} .cv-msgs`).innerText();
  check("drawn, nothing changed", await src.count() === 1 && !(await saveOn()));
  const align = await pg.evaluate(s => { const a = document.querySelector(`${s} .cv-src`), b = document.querySelector(`${s} .cv-back`), f = e => getComputedStyle(e); return { h: [a.scrollHeight, b.scrollHeight], font: f(a).font === f(b).font, lines: b.children.length === a.value.split("\n").length }; }, S);
  check("the typed text lies on the drawn one", Math.abs(align.h[0] - align.h[1]) < 2 && align.font && align.lines, align);
  await pg.locator(`${S} [data-cv="add"][data-key="ranks"]`).click();
  check("a click on a key writes it", /"ranks": /.test(await src.inputValue())); await shot("added");
  check("and Save is on", await saveOn(), await msg());
  await pg.locator(`${S} [data-cv="revert"]`).click();
  check("Revert", !(await saveOn()) && !/"ranks": /.test(await src.inputValue()));
  await pg.evaluate(s => { const a = document.querySelector(`${s} .cv-src`); a.focus(); a.setSelectionRange(1, 1); }, S);
  await pg.keyboard.type('\n  "rollL'); check("typing a key opens its list", await pg.locator(`${S} .fl-pop .fl-pr`).count() === 1); await shot("list");
  await pg.keyboard.press("Tab"); await pg.keyboard.type("Hello"); await pg.keyboard.press("End"); await pg.keyboard.type(",");
  check("Tab takes it, and it reads", /"rollLabel": "Hello",/.test(await src.inputValue()) && await saveOn(), [await msg(), (await src.inputValue()).slice(0, 80)]);
  await pg.locator(`${S} [data-cv="save"]`).click();
  const up = await pg.evaluate(() => globalThis.CODES.code.saved);
  check("Save writes that key alone", JSON.stringify(up) === '{"system.rollLabel":"Hello"}', up);
  await pg.evaluate(s => { const a = document.querySelector(`${s} .cv-src`); a.focus(); a.setSelectionRange(1, 1); }, S);
  await pg.keyboard.type('\n  "wrongKey": 1,'); await pg.keyboard.press("Escape");
  check("a key that isn't one: its line, and Save off", /Line 2/.test(await msg()) && !(await saveOn()), await msg()); await shot("wrong");
  if (out) for (const n of ["class-magic", "code-class"]) await pg.locator(`[data-s="${n}"]`).screenshot({ path: path.join(out, `${n}.png`) });
} catch (e) { check("the run", false, e.message.slice(0, 300)); }
await browser.close(); server.close(); console.log(bad ? `${bad} failed` : "all ok"); process.exit(bad ? 1 : 0);
