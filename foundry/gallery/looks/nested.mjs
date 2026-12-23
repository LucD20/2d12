// A window of one color scheme on a page of the other (v0.0.946, Lucas: "Light theme PCs sheets is broken again. Lets solve this once and for all"):
// every surface of looks/ and looks/rest/ is given one scheme, then the page under it (<body>) is switched. Nothing inside may change color; what does
// is a rule that reads the page (".theme-light .twod12-actor ...", which misses a light sheet on a dark Foundry) or a text with no color of its own.
//   node ../gallery/looks/nested.mjs   (from foundry/twod12; about 40 s). It must end with "leaks: 0". Run it after any change of a color or a theme rule.
import { createRequire } from "node:module";
import { serve } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const { server, base } = serve(), browser = await chromium.launch();
const pages = [["pc", "sheet.html?who=aveline"], ["npc", "sheet.html?who=orc"], ...["ask", "entries", "order"].map(s => [`hud-${s}`, `hud.html?s=${s}`]), ...Array.from({ length: 14 }, (_, i) => [`g${i + 1}`, `rest/g${i + 1}.html?x=1`])];
const jobs = pages.flatMap(p => ["light", "dark"].flatMap(t => ["modern", "classic"].map(l => [...p, t, l]))), leaks = new Map();
let seen = 0;
const check = theme => {
  const other = theme === "light" ? "dark" : "light", props = ["color", "backgroundColor", "backgroundImage", "borderTopColor", "borderBottomColor", "borderLeftColor", "boxShadow", "fill", "stroke", "opacity", "filter"];
  const ROOT = ".application, .twod12-hud, .twod12.chat, .twod12-hudcard", tops = [...document.querySelectorAll(`${ROOT}, [class*='twod12-']`)].filter(e => !e.matches("html, body") && !e.parentElement.closest(`${ROOT}, [class*='twod12-']:not(html):not(body)`));
  for (const e of tops) { e.classList.remove("theme-dark", "theme-light"); e.classList.add("themed", `theme-${theme}`); }
  const st = document.createElement("style"); st.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; }"; document.head.append(st);
  document.querySelectorAll(".tab").forEach(t => t.classList.add("active"));
  const els = tops.flatMap(t => [t, ...t.querySelectorAll("*")]), html = document.documentElement, body = document.body;
  const page = t => { for (const x of [html, body]) x.classList.remove("theme-dark", "theme-light"); body.classList.add("themed", `theme-${t}`); };
  const read = () => els.map(e => { const c = getComputedStyle(e); return props.map(p => c[p]); });
  page(theme); const a = read(); page(other); const b = read(), out = [];
  els.forEach((e, i) => props.forEach((p, j) => { if (a[i][j] !== b[i][j]) out.push(`${e.tagName.toLowerCase()}.${(e.getAttribute("class") || "").trim().split(/\s+/).slice(0, 4).join(".")} ${p}: ${a[i][j].slice(0, 40)} -> ${b[i][j].slice(0, 40)}`); }));
  return { n: els.length, out };
};
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift());) {
  const [name, url, theme, look] = j, pg = await browser.newPage({ viewport: { width: 1300, height: 1200 } });
  try {
    await pg.goto(`${base}/${url}&look=${look}&theme=${theme}`); await pg.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 40000 });
    const r = await pg.evaluate(check, theme); seen += r.n;
    for (const l of r.out) { const k = `${name} ${theme} ${look} | ${l}`; leaks.set(k, 1); }
  } catch (e) { leaks.set(`${name} ${theme} ${look} | DID NOT DRAW: ${e.message.slice(0, 200)}`, 1); }
  await pg.close();
} }));
console.log([...leaks.keys()].sort().slice(0, 60).join("\n"));
console.log(`elements: ${seen} | leaks: ${leaks.size}`);
await browser.close(); server.close(); if (leaks.size) process.exitCode = 1;
