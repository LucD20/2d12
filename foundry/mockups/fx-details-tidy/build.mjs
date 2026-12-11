// Builds index.html and the after-*.png screenshots: the Effect sheet's Details tab, today (the real fxTabHtml and the system's CSS) beside
// the tidy-up (the same HTML, changed in the page by tidy() below and by tidy.css). A mockup: nothing in foundry/twod12 is changed.
// Run: node build.mjs (needs Playwright; NODE_PATH must reach it).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.resolve(HERE, "../../twod12") + "/";
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const V = await import(SYS + "module/fxsheet.mjs");
const sysJson = JSON.parse(fs.readFileSync(SYS + "system.json")), version = sysJson.version;
const links = sysJson.styles.map(f => `<link rel="stylesheet" href="../../twod12/${f}">`).join("\n");
const load = (d, f) => JSON.parse(fs.readFileSync(`${SYS}packs/_source/${d}/${f}.json`));
const tab = (it, change) => {
  const s = JSON.parse(JSON.stringify(it.system)); change?.(s);
  return V.fxTabHtml({ host: "effect", name: it.name, rules: s.rules ?? [], ends: s.ends, lifecycle: s.lifecycle, where: s.where, zone: s.zone, hover: s.hover, originName: "", zoneAction: s.where === "map" ? { name: "Burning Ground" } : undefined, auto: { rank: s.automation, note: s.automationNote }, adv: { isCondition: s.isCondition, valued: s.valued, selfApplied: s.selfApplied } });
};
const FX = [
  ["unbound-mind", "Unbound Mind", "an act rule with an Action end", load("effects", "unbound-mind.effect")],
  ["burning-ground", "Burning Ground", "a Zone with the Only row", load("effects", "burning-ground.effect")],
  ["prone", "Prone", "7 rules: the list column", load("conditions", fs.readdirSync(SYS + "packs/_source/conditions").find(f => /^prone\./.test(f)).replace(/\.json$/, ""))]
];
// the "Also" row with a term set: Unbound Mind's rule, given the term the sheet's own button adds
const alsoTab = tab(FX[0][3], s => { s.rules[0].gate = { ...(s.rules[0].gate ?? {}), when: ["target:cond:prone"] }; });

/* Runs in the page. Changes one rendered tab into its tidy form. */
function tidy(root) {
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };
  const val = s => s?.selectedOptions?.[0]?.textContent ?? "";
  // 1. the terms: a chip with its words
  root.querySelectorAll('select[data-part="has"][data-fr-iwhen]').forEach(s => {
    const dent = s.closest(".fr-dent"), pc = dent.parentElement, [has, n, what] = [...dent.querySelectorAll("select")].map(val);
    const words = what === "Tier" ? `${has} Tier ${n}` : `${has} the ${n} AP Version`;
    const wrap = el(`<div class="fx-terms"><span class="fr-chip plain fx-term" role="button" tabindex="0" data-fr="editWhen" data-words="${has}|${n}|${what}">${words}<button type="button" data-fr="splice" aria-label="Remove: ${words}">×</button></span></div>`);
    dent.replaceWith(wrap);
    pc.querySelectorAll(':scope > .fr-addd[data-fr="addWhen"]').forEach(b => b.remove());   // one term a row: no second "+ Only from one Version"
  });
  root.querySelectorAll('select[data-part="who"][data-fr-when]').forEach(s => {
    const dent = s.closest(".fr-dent"), pc = dent.parentElement, [who, has, cond] = [...dent.querySelectorAll("select")].map(val);
    const words = `${who} ${who === "You" && has === "has" ? "have" : who === "You" ? "don't have" : has} ${cond}`;
    let wrap = pc.querySelector(":scope > .fx-terms");
    if (!wrap) { wrap = el(`<div class="fx-terms"></div>`); dent.before(wrap); }
    wrap.append(el(`<span class="fr-chip plain fx-term" role="button" tabindex="0" data-fr="editWhen">${words}<button type="button" data-fr="splice" aria-label="Remove: ${words}">×</button></span>`));
    dent.remove();
    const add = pc.querySelector(':scope > .fr-addd[data-fr="addWhen"]'); if (add) wrap.append(add);
  });
  // 2. the parts that are off: one line of add buttons after the ones that are on
  const groups = new Map();
  root.querySelectorAll(".fr-part").forEach(p => { if (!groups.has(p.parentElement)) groups.set(p.parentElement, []); groups.get(p.parentElement).push(p); });
  for (const [box, parts] of groups) {
    const off = parts.filter(p => p.classList.contains("off"));
    if (!off.length) continue;
    const ends = box.classList.contains("fr-endlist"), last = parts[parts.length - 1];
    const names = off.filter(p => !p.classList.contains("dis")).map(p => [p.querySelector("header .fr-tog").textContent.trim(), p.querySelector("header .fr-tog").dataset.f]);
    const line = el(`<div class="fx-add"><span class="fx-addl">${ends ? "Add an end" : "Add"}</span>${names.map(([n, f]) => `<button type="button" class="fr-addd" data-fr="tog" data-f="${f}">+ ${n}</button>`).join("")}</div>`);
    last.after(line); off.forEach(p => p.remove());
  }
  // the filter: clauses with no trait fold into one line
  root.querySelectorAll(".fr-filter").forEach(f => {
    const clauses = [...f.querySelectorAll(":scope > .fr-clause")], empty = clauses.filter(c => !c.querySelector(".fr-chip"));
    if (!empty.length) return;
    const all = empty.length === clauses.length;
    const btn = c => `<button type="button" class="fr-addd" data-fr="openClause">+ ${c.querySelector(":scope > span").textContent.trim()}</button>`;
    const more = el(`<div class="fr-clause fx-more${empty.some(c => c.classList.contains("not")) && !all ? "" : ""}"><span>${all ? "With" : "Or add"}</span><div></div></div>`), into = more.querySelector("div");
    if (all) { into.append(empty[0].querySelector("select")); empty.slice(1).forEach(c => into.append(el(btn(c)))); }
    else empty.forEach(c => into.append(el(btn(c))));
    clauses[clauses.length - 1].after(more); empty.forEach(c => c.remove());
  });
  return root;
}
/* Runs in the page: a static mockup needs no option lists (keeps the file small). */
function slim(root) {
  root.querySelectorAll("select").forEach(s => { const keep = s.selectedOptions[0] ?? s.options[0]; const t = keep?.textContent ?? ""; s.innerHTML = ""; const o = document.createElement("option"); o.textContent = t; s.append(o); });
  root.querySelectorAll("[data-tooltip]").forEach(e => e.removeAttribute("data-tooltip"));
}

const frame = (inner, cls = "") => `<div class="application sheet twod12 item twod12-styled themed theme-dark ${cls}"><section class="window-content"><div class="twod12 sheet item sk"><section class="tab active" data-tab="details">${inner}</section></div></section></div>`;
const piece = (inner, cls = "") => `<div class="application sheet twod12 item twod12-styled themed theme-dark ${cls}"><section class="window-content"><div class="twod12 sheet item sk"><section class="tab active" data-tab="details"><div class="fr-tab" data-host="effect">${inner}</div></section></div></section></div>`;

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1380, height: 1000 }, deviceScaleFactor: 2 });
const scratch = path.join(HERE, ".scratch.html");
fs.writeFileSync(scratch, `<!doctype html><html class="twod12-type"><head><meta charset="utf-8"></head><body></body></html>`);
await page.goto("file://" + scratch);
const run = (html, doTidy) => page.evaluate(([h, t, tidySrc, slimSrc]) => {
  const d = document.createElement("div"); d.innerHTML = h; document.body.append(d);
  if (t) (new Function("return " + tidySrc)())(d);
  (new Function("return " + slimSrc)())(d);
  const out = d.innerHTML; d.remove(); return out;
}, [html, doTidy, tidy.toString(), slim.toString()]);
const pick = (html, sel) => page.evaluate(([h, s]) => { const d = document.createElement("div"); d.innerHTML = h; return d.querySelector(s)?.outerHTML ?? ""; }, [html, sel]);

const pairs = [];
for (const [slug, name, what, it] of FX) { const h = tab(it); pairs.push({ slug, name, what, before: await run(h, false), after: await run(h, true) }); }

// the shown states
const alsoB = await pick(await run(alsoTab, false), ".fr-works"), alsoA = await pick(await run(alsoTab, true), ".fr-works");
const bgAfter = pairs[1].after, umAfter = pairs[0].after;
const diffPart = await page.evaluate(h => { const d = document.createElement("div"); d.innerHTML = h; const p = [...d.querySelectorAll(".fr-part")].find(x => /Difficult Terrain/.test(x.querySelector("header").textContent)); return p.outerHTML; }, bgAfter);
const seg = (opts, on) => `<span class="fr-seg">${opts.map(o => `<button type="button" class="${o === on ? "on" : ""}" aria-pressed="${o === on}">${o}</button>`).join("")}</span>`;
const editor = `<span class="fx-edit">${seg(["Only from", "Not from"], "Only from")}<span class="fr-step"><button type="button" aria-label="Less">−</button><span class="v">3</span><button type="button" aria-label="More">+</button></span>${seg(["AP Version", "Tier"], "AP Version")}<button type="button" class="fx-x" aria-label="Remove this condition">×</button></span>`;
const diffEdit = diffPart.replace(/<div class="fx-terms">[\s\S]*?<\/div>/, `<div class="fx-terms">${editor}</div>`);
const alsoEdit = alsoA.replace(/<span class="fr-chip plain fx-term"[\s\S]*?<\/span>/, `<span class="fx-edit">${seg(["You", "Target"], "Target")}${seg(["has", "doesn't have"], "has")}<select class="fr-sel" aria-label="Condition"><option>Prone</option></select><button type="button" class="fx-x" aria-label="Remove this condition">×</button></span>`);
const endsA = await pick(umAfter, ".fr-endlist");
const endsB = await page.evaluate(h => {
  const d = document.createElement("div"); d.innerHTML = h; const line = d.querySelector(".fx-add"), names = [...line.querySelectorAll(".fr-addd")].map(b => b.textContent.replace(/^\+\s*/, ""));
  const closed = d.cloneNode(true); closed.querySelector(".fx-add").innerHTML = `<button type="button" class="fr-addd" aria-expanded="false">+ Add an end</button>`;
  line.innerHTML = `<button type="button" class="fr-addd" aria-expanded="true">+ Add an end</button><div class="fx-menu" role="menu">${names.map(n => `<button type="button" role="menuitem">${n}</button>`).join("")}</div>`;
  return [closed.innerHTML, d.innerHTML];
}, endsA);

const notes = `
<section class="mk-notes">
  <h2>What changes</h2>
  <ol>
    <li><b>The terms read as chips.</b> A Zone row's "Only" and the "Also" row under "When it works" show a set term as a chip with its words ("Only from the 3 AP Version ×", "Target has Prone ×"). A click on the chip opens its controls in its place: segmented buttons and a stepper, the sheet's own (states 1 and 2 below). With a term set, a Zone row no longer shows "+ Only from one Version" beside it; "Also" keeps "+ A condition", since it takes several.</li>
    <li><b>Only what is on is listed.</b> Ends, the act rule's "What it adds" and a Zone's "What it does inside" list the parts that are ticked; the rest close the list as one line of add buttons ("Add an end: + A Save / Shake Off, + Origin state…"), each one click. The two ends a Zone cannot use are left out of its line. A trait filter shows the clauses that hold a trait; the empty ones ("Has one of", "But not") fold into one "Or add" line, and a filter with no trait at all is one "+ trait" line.</li>
    <li><b>The rule list sizes to its content.</b> The list and "+ Add rule" end under the last rule; the pane keeps its own frame. The list stays in view while a long pane scrolls (sticky).</li>
  </ol>
  <p class="mk-meas"></p>
  <h2>For Lucas to choose</h2>
  <ol>
    <li><b>The add line or one button?</b> Drawn: every off part named on one line (one click, all in view; two lines for Ends). The other way (state 3): one "+ Add an end" button that opens the list (one line, two clicks). Claude's pick: the line.</li>
    <li><b>One term on a Zone row?</b> Drawn: once "Only from the 3 AP Version" is set, the row offers no second term. If a row should take two (a Version and a Tier), the add button stays after the chip, as on "Also".</li>
    <li><b>"Doesn't end at the end of the encounter"</b> is a setting, not an end, but it lives in the Ends list today, so it is drawn as one more add button. It could move to Advanced instead.</li>
  </ol>
  <p class="mk-small">Not changed: the "+ Add rule" and "+ trait" dropdowns (native today, kept), every word, every section's order, the rules' data. The page is static: the buttons don't work. The Zone's "Its origin places it again" row keeps its empty line under the heading (today's; not part of this tidy-up).</p>
</section>`;

const stateRow = (title, text, cols) => `<section class="mk-state"><h3>${title}</h3><p>${text}</p><div class="mk-cols">${cols.map(([lab, html, tidyOn]) => `<figure><figcaption>${lab}</figcaption>${piece(html, tidyOn ? "fx-tidy" : "")}</figure>`).join("")}</div></section>`;
const html = `<!doctype html>
<html lang="en" class="twod12-type">
<head>
<meta charset="utf-8">
<title>Effect sheet, Details tab: the tidy-up (mockup)</title>
${links}
<link rel="stylesheet" href="tidy.css">
<style>
  html, body { margin: 0; background: #14110e; color: #e6dcc8; font: 14px/1.45 "Source Sans 3", sans-serif; }
  body { padding: 22px 26px 60px; min-width: 1330px; }
  h1 { font: 600 26px "Source Serif 4", serif; margin: 0 0 2px; }
  .mk-sub { color: #b3a68e; margin: 0 0 14px; }
  .mk-bar { display: flex; gap: 8px; align-items: center; margin: 0 0 18px; }
  .mk-bar button { font: inherit; padding: 3px 12px; border: 1px solid #6b5d45; background: none; color: inherit; border-radius: 3px; cursor: pointer; }
  .mk-bar button[aria-pressed="true"] { background: #e6dcc8; color: #14110e; border-color: #e6dcc8; }
  .mk-notes { max-width: 1000px; margin: 0 0 26px; }
  .mk-notes h2, .mk-fx > h2, .mk-states > h2 { font: 600 19px "Source Serif 4", serif; margin: 22px 0 6px; border-bottom: 1px solid #4a4132; padding-bottom: 3px; }
  .mk-notes li { margin: 0 0 6px; } .mk-small, .mk-meas { color: #b3a68e; font-size: 13px; }
  .mk-cols { display: flex; gap: 26px; align-items: flex-start; }
  .mk-cols figure { margin: 0; width: 644px; flex: none; }
  .mk-cols figcaption { font-weight: 600; letter-spacing: .02em; margin: 0 0 6px; color: #b3a68e; }
  .mk-cols figcaption b { color: #e6dcc8; }
  .mk-state h3 { font: 600 15px "Source Sans 3", sans-serif; margin: 18px 0 2px; } .mk-state p { margin: 0 0 8px; color: #b3a68e; max-width: 1000px; }
  /* the window: Foundry's own frame is not here, so the mockup gives the sheet its box */
  .application.twod12-styled { position: static; display: block; width: 644px; border: 1px solid #4a4132; border-radius: 6px; overflow: hidden; box-shadow: none; }
  .application.twod12-styled.theme-light { border-color: #b9ad91; }
  .application.twod12-styled .window-content { display: block; }
  .application.twod12-styled .window-content .sk > .tab { display: block; padding: 12px; }
</style>
</head>
<body>
<h1>Effect sheet, Details tab: the tidy-up</h1>
<p class="mk-sub">Mockup, nothing applied. Today is the real <code>fxTabHtml</code> (v${version}) with the system's CSS; the tidy-up is the same HTML changed only where listed. Not a redesign.</p>
<div class="mk-bar"><span>Theme</span><button type="button" data-th="dark" aria-pressed="true">Dark</button><button type="button" data-th="light" aria-pressed="false">Light</button></div>
${notes}
${pairs.map(p => `<section class="mk-fx" id="fx-${p.slug}"><h2>${p.name} <small style="font:400 14px 'Source Sans 3',sans-serif;color:#b3a68e">${p.what}</small></h2><div class="mk-cols"><figure id="before-${p.slug}"><figcaption>Today</figcaption>${frame(p.before)}</figure><figure id="after-${p.slug}"><figcaption><b>The tidy-up</b></figcaption>${frame(p.after, "fx-tidy")}</figure></div></section>`).join("\n")}
<section class="mk-states" id="states">
<h2>Shown states</h2>
${stateRow("1. The \"Also\" row with a term (When it works)", "Unbound Mind's rule, given the term the sheet's own \"+ A condition\" adds. Today: three dropdowns. The tidy-up: a chip; clicked, its controls.", [["Today", alsoB, false], ["The tidy-up: set", alsoA, true], ["The tidy-up: the chip clicked", alsoEdit, true]].slice(0, 2))}
${stateRow("", "", [["The tidy-up: the chip clicked", alsoEdit, true]])}
${stateRow("2. A Zone row's \"Only\" chip, clicked", "Burning Ground's Difficult Terrain. The chip gives place to two segmented buttons and a stepper; a click elsewhere closes it back to the chip.", [["Set (as above)", diffPart, true], ["The chip clicked", diffEdit, true]])}
${stateRow("3. Question 1: the add line, or one button", "Unbound Mind's Ends. A: every off end on the line (drawn above). B: one button; its list opens under it.", [["A, the line (drawn)", `<div data-scope="ends"><div class="fr-endlist">${endsA.replace(/^<div class="fr-endlist">|<\/div>$/g, "")}</div></div>`, true], ["B, one button: closed", `<div data-scope="ends"><div class="fr-endlist">${endsB[0]}</div></div>`, true]])}
${stateRow("", "", [["B, one button: open", `<div data-scope="ends"><div class="fr-endlist">${endsB[1]}</div></div>`, true]])}
</section>
<script>
  document.querySelectorAll(".mk-bar button").forEach(b => b.addEventListener("click", () => {
    const dark = b.dataset.th === "dark";
    document.querySelectorAll(".mk-bar button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll(".application.twod12-styled").forEach(a => { a.classList.toggle("theme-dark", dark); a.classList.toggle("theme-light", !dark); });
  }));
</script>
</body>
</html>`;
fs.rmSync(scratch);
fs.writeFileSync(path.join(HERE, "index.html"), html);

// screenshots (dark, the default) and the heights
await page.goto("file://" + path.join(HERE, "index.html"));
await page.evaluate(() => document.fonts.ready);
const meas = [];
for (const p of pairs) {
  await page.locator(`#after-${p.slug} .application`).screenshot({ path: path.join(HERE, `after-${p.slug}.png`) });
  const [b, a] = await page.evaluate(s => [document.querySelector(`#before-${s} .application`).offsetHeight, document.querySelector(`#after-${s} .application`).offsetHeight], p.slug);
  meas.push(`${p.name} ${b} → ${a} px`);
}
await page.locator("#states").screenshot({ path: path.join(HERE, "after-states.png") });
if (process.argv.includes("--light")) { await page.click('[data-th="light"]'); await page.screenshot({ path: path.join(HERE, ".light.png"), fullPage: true }); }
await browser.close();
const out = fs.readFileSync(path.join(HERE, "index.html"), "utf8").replace('<p class="mk-meas"></p>', `<p class="mk-meas">The tab's height at 620 px wide, today → the tidy-up: ${meas.join("; ")}.</p>`);
fs.writeFileSync(path.join(HERE, "index.html"), out);
console.log(meas.join("\n"));
