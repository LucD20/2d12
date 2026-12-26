// Drives standalone.html from file:// with a real mouse and keyboard and prints what fails.   node build.mjs && node check.mjs   (about a minute)
import fs from "node:fs"; import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { HERE } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const url = pathToFileURL(`${HERE}/standalone.html`).href, browser = await chromium.launch(); let bad = 0, good = 0;
const ok = (yes, what) => { if (yes) good++; else { bad++; console.log(`  FAILS: ${what}`); } return yes; };
const eq = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), `${what}: ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`);
async function open(q = "", { w = 1366, h = 768, dpr = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }), p = await ctx.newPage();
  p.on("pageerror", e => ok(false, `an error on the page (${q}): ${e.message}`)); p.on("console", m => m.type() === "error" && ok(false, `the console (${q}): ${m.text()}`));
  p.on("request", r => ok(/^(file|data|blob):/.test(r.url()) && (!r.url().startsWith("file:") || r.url().startsWith(url)), `a request to ${r.url().slice(0, 90)}`));
  await p.goto(`${url}${q ? `?${q}` : ""}`); await p.waitForSelector("body[data-ready]", { timeout: 20000 }); return p;
}
const lit = p => p.$$eval(".tok.lit", ts => ts.map(t => t.dataset.tok).sort());
const units = p => p.$$eval("#win [data-unit]", us => us.map(u => u.dataset.ids));
const squads = p => p.$$eval("#win [data-unit]", us => [...new Set(us.map(u => u.dataset.ids).filter(i => i.includes(",")))]);
const mouse = async (p, sel, o) => { await p.locator(sel).first().click(o); };
const away = p => p.mouse.move(700, 4);
const barText = p => p.locator("#bar").innerText();

console.log("1. The hover, both ways, in A, B and C");
for (const d of ["A", "B", "C"]) for (const scene of ["14", "22"]) {
  const p = await open(`design=${d}&scene=${scene}${d === "C" ? "&part=squads" : ""}`);
  for (const ids of await units(p)) {
    const el = p.locator(`#win [data-unit][data-ids="${ids}"]`).first(); await el.scrollIntoViewIfNeeded(); await el.hover({ position: { x: 5, y: 12 } });
    const n = ids.split(",").length; eq(await lit(p), ids.split(",").sort(), `${d}, ${scene}: hovering ${ids}`);
    if (n === 2) { eq(await p.locator("#links .lk-i").count(), 1, `${d}: the squad ${ids} linked`); eq(await p.$$eval(".tok.lit .tk-o", os => os.map(o => o.textContent).sort()), ["1st", "2nd"], `${d}: the order of ${ids}`); }
    if (d !== "C") for (const id of ids.split(",")) { const nums = await p.evaluate(([id]) => [document.querySelector(`#win .ix-no[data-ids="${id}"], #win .ix-fc[data-of="${id}"] .ix-no`)?.textContent ?? "", document.querySelector(`[data-tok="${id}"] .tk-n`)?.textContent ?? ""], [id]); ok(nums[0] === nums[1], `${d}: ${id} is ${nums[0] || "unnumbered"} in the window and ${nums[1] || "unnumbered"} on the map`); }
    const hiddenOnes = await p.evaluate(() => [...document.querySelectorAll(".tok.lit")].filter(t => { const r = t.getBoundingClientRect(), s = document.querySelector("#stage").getBoundingClientRect(), w = document.querySelector("#win .application").getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x < s.left || x > s.right || y < s.top || y > s.bottom || (x > w.left && x < w.right && y > w.top && y < w.bottom); }).length);
    eq(await p.locator("#edge .ed").count(), hiddenOnes, `${d}, ${scene}: an arrow for each one out of view (${ids})`);
  }
  await away(p); eq(await lit(p), [], `${d}: nothing lit once the mouse leaves`);
  await p.hover('[data-tok="goblin2"]'); ok(await p.locator('#win [data-unit].hot').first().getAttribute("data-ids").then(i => i.includes("goblin2")), `${d}: hovering a token marks its row`); await p.context().close();
}
{ const p = await open("design=A"); await p.focus('#win [data-act="cancel"]'); for (let i = 0; i < 7; i++) await p.keyboard.press("Tab"); const f = await p.evaluate(() => document.activeElement.closest("[data-unit]")?.dataset.ids); ok(f && String(await lit(p)) === f, `the keyboard's focus lights ${f}: ${await lit(p)}`);
  await p.locator('[data-unit][data-ids="hid"]').click(); eq(await p.locator("#edge .ed").count(), 0, "a click brings the creature out of view onto the screen"); await p.context().close(); }

console.log("2. Build Squad by clicks on the map");
for (const d of ["A", "B", "C"]) {
  const p = await open(`design=${d}${d === "C" ? "&part=squads" : ""}`), t = (id, o) => p.locator(`[data-tok="${id}"]`).click({ position: { x: 20, y: 20 }, ...o }), before = await squads(p);
  await mouse(p, '#win [data-act="build"]'); ok(await p.locator("#win .application").count() === 0 && await p.locator("#bar").isVisible(), `${d}: the window steps aside for the bar`);
  await mouse(p, '[data-act="bClear"]'); await t("goblin5"); ok(/Goblin Sneak 5 acts 1st/.test((await barText(p)).replace(/\s+/g, " ")), `${d}: the bar names the 1st: ${await barText(p)}`);
  await t("goblin2"); eq(await p.$$eval(".tok.in .tk-o", o => o.map(x => x.closest(".tok").dataset.tok + x.textContent)), ["goblin22nd", "goblin51st"], `${d}: the click order is the squad's`); eq(await p.locator("#links .lk-i").count(), 1, `${d}: linked on the map`);
  await t("dur"); ok(/Heroes' side/.test(await barText(p)) && await p.locator(".tok.bad .tk-name").innerText().then(x => /Heroes' side/.test(x)), `${d}: a Hero is refused with the reason`); await t("ogr"); ok(/already rolled \(15\)/.test(await barText(p)), `${d}: one that rolled is refused with the reason`);
  await t("goblin4", { modifiers: ["Shift"] }); ok(/3 in this squad: the rule is up to 2/.test(await barText(p)), `${d}: a 3rd member warns: ${await barText(p)}`); await mouse(p, '[data-act="bUndo"]'); ok(!/3 in this squad/.test(await barText(p)), `${d}: Undo takes the 3rd back`);
  await t("orc"); await t("goblin1"); ok(/Orc Warrior isn't a Minion/.test(await barText(p)), `${d}: a non-Minion warns: ${await barText(p)}`);
  await t("goblin1"); await t("goblin3"); eq(await p.locator("#links .lk-i").count(), 2, `${d}: a member clicked out, another in its place`);
  await p.keyboard.press("Escape"); eq(await squads(p), before, `${d}: Escape brings back what was there`);
  await mouse(p, '#win [data-act="build"]'); await mouse(p, '[data-act="bClear"]'); await t("goblin6"); await t("goblin1"); await mouse(p, '[data-act="bCancel"]'); eq(await squads(p), before, `${d}: Cancel brings back what was there`);
  await mouse(p, '#win [data-act="build"]'); await mouse(p, '[data-act="bClear"]'); await t("goblin6"); await t("goblin1"); await mouse(p, '[data-act="bPair"]'); eq(await p.locator("#links .lk-i").count(), 3, `${d}: Pair the Rest`); await mouse(p, '[data-act="bDone"]');
  ok((await squads(p)).includes("goblin6,goblin1"), `${d}: Done keeps the squad and its order: ${await squads(p)}`); eq((await squads(p)).length, 3, `${d}: three squads`);
  for (const o of ["A", "B"]) { await mouse(p, `[data-mk="Window"][data-v="${o}"]`); ok((await squads(p)).includes("goblin6,goblin1"), `${d}: still there in design ${o}`); } await p.context().close();
}

console.log("3. The settings and their marks");
for (const d of ["A", "B", "C"]) {
  const p = await open(`design=${d}`), row = async id => (await p.locator(`#win [data-unit][data-ids="${id}"]`).first().innerText()).replace(/\s+/g, " "), S = "#win .ix-set[data-set]", clickTok = id => (d === "B" && id !== "orc" ? p.locator(`#win .ix-cell[data-ids*="${id}"]`).click() : p.locator(`[data-tok="${id}"]`).click({ position: { x: 14, y: 14 } }));
  await clickTok("orc"); ok(await p.locator(S).count() === 1, `${d}: a click on a token opens its settings`);
  await mouse(p, `${S} [data-act="fav"]`); await mouse(p, `${S} [data-act="boons+"]`); await mouse(p, `${S} [data-act="boons+"]`); if (d === "B") ok(/3 changes/.test(await row("orc")), `B: the caption: ${await row("orc")}`); else ok(/Favored/.test(await row("orc")) && /2 Boons/.test(await row("orc")), `${d}: the marks: ${await row("orc")}`);
  await mouse(p, `${S} [data-act="attr"][data-v="body"]`); ok(/Body/.test(await row("orc")), `${d}: its own Check: ${await row("orc")}`); await mouse(p, `${S} [data-act="who"][data-v="wait"]`); ok(/Roll 6/.test(await p.locator('#win [data-act="roll"]').innerText()), `${d}: Wait takes it out of the roll`);
  await mouse(p, `${S} [data-act="last"]`); ok(/last/i.test(await row("orc")), `${d}: Goes Last`); await mouse(p, `${S} [data-act="last"]`); await p.locator(`${S} [data-act="side"]`).selectOption("neutral"); ok(/Third side/.test(await p.locator("#win").innerText()), `${d}: moved to the Third side`);
  await p.keyboard.press("Escape"); await clickTok("goblin1"); await mouse(p, `${S} [data-act="scope"][data-v="all"]`); eq((await lit(p)).length, 6, `${d}: All 6 lights the six`); await mouse(p, `${S} [data-act="doom"]`); eq(await p.locator("#win").innerText().then(x => (x.match(/Doomed/g) ?? []).length >= 3), true, `${d}: Doomed on all six`);
  await mouse(p, `${S} [data-act="scope"][data-v="one"]`); const first = async () => (await p.locator(`${S} .ix-m`).first().getAttribute("data-ids")), f0 = await first(); await mouse(p, `${S} [data-act="swap"]`); ok(await first() !== f0, `${d}: Swap changes who is 1st`); await mouse(p, `${S} [data-act="add"]`); ok(/to add to Goblin Sneak/.test(await barText(p)), `${d}: Add picks on the map`); await p.keyboard.press("Escape");
  await clickTok("ogr"); await mouse(p, `${S} [data-act="reroll"]`); ok(/Roll 7/.test(await p.locator('#win [data-act="roll"]').innerText()), `${d}: Reroll puts it back in the roll`); await p.keyboard.press("Escape");
  if (d === "C") await mouse(p, '[data-part="check"] .ix-q'); await mouse(p, '#win [data-act="call"][data-v="appeal"]'); ok(/Appeal Checks/.test(await p.locator("#win").innerText()), `${d}: another Check for everyone`); await mouse(p, '#win [data-act="gmAll"]'); ok(/Roll 8/.test(await p.locator('#win [data-act="roll"]').innerText()), `${d}: GM Rolls All`);
  await p.context().close();
}

console.log("4. The roll");
for (const d of ["A", "B", "C"]) {
  const p = await open(`design=${d}`); if (d === "A") { await p.locator("#stage").focus(); await p.keyboard.press("Enter"); } else await mouse(p, '#win [data-act="roll"]');
  ok(await p.locator('#win [data-act="roll"]').isDisabled() && /Krysta rolls for Aveline/.test(await p.locator("#win").innerText()), `${d}: one press rolls all but Krysta's`); ok(!(await p.locator("#win").innerText()).includes("undefined"), `${d}: no undefined`);
  await mouse(p, '[data-mk="Seen by"][data-v="player"]'); await mouse(p, '#win [data-act="proll"]'); eq(await p.locator("#win .ix-ol li").count(), 10, `${d}: the player's order has ten places (the hidden creature left out)`);
  await mouse(p, '[data-mk="Seen by"][data-v="gm"]'); eq(await p.locator("#win .ix-ol li").count(), 11, `${d}: the GM's order has eleven places`); const li = p.locator('#win .ix-ol li[data-ids="goblin1,goblin3"]'); eq(await li.count(), 1, `${d}: a squad has one place`); ok(await p.locator("#win .ix-ol li").last().innerText().then(x => /Town Guard/.test(x)), `${d}: Town Guard is last`); await p.context().close();
}
{ const p = await open("scene=5"); await mouse(p, '#win [data-act="cancel"]'); ok(await p.locator("#win .application").count() === 0, "Cancel closes the window"); await mouse(p, "#reopen"); ok(await p.locator("#win .application").count() === 1, "it opens again"); await p.context().close(); }

console.log("5. The players see nothing hidden");
for (const [me, want] of [["Krysta", "Roll"], ["Dave", "The GM rolls for you."], ["Tobin", "Your initiative"]]) {
  const p = await open(`view=player&me=${me}`); await mouse(p, '#win [data-act="foes"]'); const all = await p.evaluate(() => document.querySelector("#stage").outerHTML.replace(/data:image[^"]+/g, "")); ok(!/Lurking|Shade|Grave|Wisp|data-tok="hid"|data-ids="[^"]*hid/.test(all), `${me}: a hidden creature or name is on the page`); ok((await p.locator("#win").innerText()).includes(want), `${me}: ${want}`);
  await p.hover('#win .ix-pl[data-ids^="goblin"]'); eq((await lit(p)).length, 6, `${me}: the hover lights the tokens they see`); await p.hover('[data-tok="wsp"]'); ok((await p.locator('[data-tok="wsp"] .tk-name').innerText()) === "Creature", `${me}: the token's name stays hidden`); await p.context().close();
}

console.log("6. Cut labels, long labels, two rules in a row, contrast (every look, theme, design and state)");
const faults = () => {
  const out = new Set(), vis = c => c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent", root = [...document.querySelectorAll("#win .iwx, #bar:not([hidden])")];
  for (const r of root) for (const e of r.querySelectorAll("*")) { const cs = getComputedStyle(e); if (cs.display === "none" || !e.getClientRects().length || e.closest("svg")) continue; const b = e.getBoundingClientRect(), rb = r.getBoundingClientRect(), t = e.textContent.trim().slice(0, 30);
    if (e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== "visible" && cs.display !== "inline") out.add(`cut: "${t}"`); if (b.right > rb.right + 1 || b.left < rb.left - 1) out.add(`past the window's edge: "${t}"`);
    if (e.tagName === "BUTTON" && !e.matches(".ix-line, .ix-cell, .ix-q, .ix-more, .iw-shfold") && t.split(/\s+/).filter(w => !/^[+−\d]+$/.test(w)).length > 3) out.add(`a long button: "${t}"`);
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(cs.fontSize) < 12) out.add(`${cs.fontSize}: "${t}"`);
    const p = e.previousElementSibling; if (p && parseFloat(cs.borderTopWidth) && vis(cs.borderTopColor) && parseFloat(getComputedStyle(p).borderBottomWidth) && vis(getComputedStyle(p).borderBottomColor) && Math.abs(p.getBoundingClientRect().bottom - b.top) < 3 && b.width > 150 && !e.matches("button")) out.add(`two rules in a row above "${t}"`); }
  return [...out];
};
const texts = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true }), rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; }, out = [];
  for (const e of document.querySelectorAll("#win .iwx *, #bar:not([hidden]) *, .tok .tk-n, .tok .tk-o, .tok .tk-name, #edge *")) { const ns = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!ns.length || !e.getClientRects().length || e.tagName === "OPTION") continue; if (e.closest(".tok") && document.querySelector("#world.dim") && !e.closest(".lit")) continue;
    const r = document.createRange(); r.selectNodeContents(ns[0]); const b = r.getBoundingClientRect(), top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); const sc = e.closest(".iw-body")?.getBoundingClientRect(); if (sc && (b.bottom > sc.bottom || b.top < sc.top)) continue; if (e.closest(".tok") ? b.top < 50 || !top?.closest(".tok") : !top || !(top.contains(e) || e.contains(top))) continue; out.push({ c: rgba(getComputedStyle(e).color), b: [b.left, b.top + b.height * .15, b.width, b.height * .7], t: e.textContent.trim().slice(0, 26) }); } return out; };
const measure = async ({ png, list }) => { const im = new Image(); im.src = `data:image/png;base64,${png}`; await im.decode(); const cv = document.createElement("canvas"); cv.width = im.width; cv.height = im.height; const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(im, 0, 0);
  const l = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = (r, g, b) => .2126 * l(r) + .7152 * l(g) + .0722 * l(b);
  return list.map(x => { const [X, Y, W, H] = x.b.map(Math.round), d = cx.getImageData(Math.max(0, X), Math.max(0, Y), Math.max(1, W), Math.max(1, H)).data, f = L(...x.c), rs = []; for (let i = 0; i < d.length; i += 4) { const g = L(d[i], d[i + 1], d[i + 2]); rs.push((Math.max(f, g) + .05) / (Math.min(f, g) + .05)); } rs.sort((a, b) => a - b); return { r: rs[Math.floor(rs.length * .05)], t: x.t }; }); };
const states = [["today's 14", "design=A", null], ["A, a squad open", "design=A&open=goblin2", null], ["A, all alike and a hover", "design=A&open=orc", "#win .ix-row.open .ix-ck"], ["B", "design=B", null], ["B, one open", "design=B&open=wsp", "#win .ix-cell.open"], ["B, 22", "design=B&scene=22&open=orc1", null], ["C", "design=C", null], ["C, who", "design=C&part=who", null], ["C, check", "design=C&part=check", null], ["C, squads", "design=C&part=squads&scene=22", null], ["C, special", "design=C&part=special&open=wsp", null], ["player", "view=player", null], ["player, rolled", "view=player&me=Tobin", null], ["building", "design=A", "build"], ["a warning", "design=A", "warn"], ["off the screen", "design=A", '#win [data-ids="hid"] .ix-ck'], ["5", "design=C&scene=5&part=special", null]];
let low = 99, n = 0;
for (const look of ["modern", "classic"]) for (const theme of ["dark", "light"]) for (const [name, q, then] of states) for (const w of [1366, 390]) {
  if (w === 390 && (look === "classic" || theme === "light")) continue; const p = await open(`${q}&look=${look}&theme=${theme}`, w === 390 ? { w, h: 844 } : {}), at = `${name}, ${look}, ${theme}, ${w}px`;
  if (then === "build" || then === "warn") { await mouse(p, '#win [data-act="build"]'); if (then === "warn") { await mouse(p, '[data-act="bClear"]'); await p.locator('[data-tok="orc"]').click({ position: { x: 12, y: 12 } }); await p.locator('[data-tok="goblin1"]').click({ position: { x: 12, y: 12 } }); } } else if (then) await p.locator(then).first().hover();
  await p.waitForTimeout(260); for (const f of await p.evaluate(faults)) ok(false, `${at}: ${f}`); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${at}: the page is wider than the screen`);
  const list = await p.evaluate(texts); await p.addStyleTag({ content: "#stage *, #stage *::before { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; transition: none !important; } .ix-ic { visibility: hidden; }" }); const png = (await p.screenshot()).toString("base64");
  for (const x of await p.evaluate(measure, { png, list })) { n++; low = Math.min(low, x.r); ok(x.r >= 4.5, `${at}: contrast ${x.r.toFixed(2)} on "${x.t}"`); } await p.context().close();
}
console.log(`   ${n} texts measured, the lowest contrast ${low.toFixed(2)}`);

console.log("7. Inside a sandboxed frame, and the stylesheets");
{ const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } }), p = await ctx.newPage(); p.on("pageerror", e => ok(false, `in the frame: ${e.message}`)); await p.setContent('<iframe sandbox="allow-scripts" style="width:980px;height:680px"></iframe>'); await p.evaluate(h => { document.querySelector("iframe").srcdoc = h; }, fs.readFileSync(`${HERE}/standalone.html`, "utf8"));
  const f = p.frameLocator("iframe"); await f.locator("body[data-ready]").waitFor({ timeout: 20000 }); await f.locator('#win [data-ids="orc"] .ix-ck').hover(); eq(await f.locator(".tok.lit").getAttribute("data-tok"), "orc", "the hover in the frame"); await ctx.close(); }
for (const f of ["init-window.css", "init-window-classic.css"]) { const css = fs.readFileSync(`${HERE}/${f}`, "utf8").replace(/\/\*[\s\S]*?\*\//g, ""); ok(!/#[0-9a-f]{3,8}\b(?=[^{}]*[;}])/i.test(css.replace(/#(shade|world|links|bar|win|edge)\b/g, "")), `${f}: a hex color`); if (f.includes("classic")) for (const m of css.matchAll(/[{;]\s*([a-z-]+)\s*:/g)) ok(/^(color|background(-.*)?|border(-(top|left|right|bottom))?-color|border-radius|box-shadow)$/.test(m[1]), `${f}: ${m[1]} is not paint`); }
await browser.close(); console.log(bad ? `${bad} FAIL, ${good} pass` : `ok: ${good} checks pass`); process.exitCode = bad ? 1 : 0;
