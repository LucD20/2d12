// Mockup: the window a player gets when their character is Down (module/down.mjs ask, chooseFight). Nothing in foundry/twod12 changes.
//   node foundry/mockups/keep-fighting/build.mjs   ->  index.html (one file) and the PNGs
// Live: the stylesheets, pickwindow.mjs (Today), calc.mjs tierProbs (C's chances), the portraits and the condition pictures.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const HERE = fileURLToPath(new URL(".", import.meta.url)), SYS = path.resolve(HERE, "../../twod12") + "/";
globalThis.foundry = { applications: { api: {} }, utils: {}, data: { fields: {} } }; globalThis.CONFIG = {}; globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { settings: { get: () => false }, user: {}, i18n: { localize: k => k } };
const PW = await import(SYS + "module/pickwindow.mjs"), { tierProbs } = await import(SYS + "module/calc.mjs");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const uri = f => { const mime = { woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", webp: "image/webp" }[path.extname(f).slice(1)]; return mime && fs.existsSync(f) ? `data:${mime};base64,${fs.readFileSync(f).toString("base64")}` : "data:,"; };
const sg = n => (n > 0 ? `+${n}` : n < 0 ? `\u2212${-n}` : "+0");

/* ---- the characters (invented numbers; the rule is applied to them, not typed) */
const P = {
  durgan: { name: "Durgan", img: "art/pcs/durgan.png", vig: 28, res: 18, v: 34, r: 15, body: 3, mind: 0 },
  kaela: { name: "Kaela", img: "art/pcs/kaela.webp", vig: 20, res: 16, v: 13, r: 24, body: 1, mind: 1 },
  aveline: { name: "Aveline", img: "art/pcs/aveline.png", vig: 28, res: 18, v: 26, r: 20, body: 3, mind: 0, nl: 18 },
  tobin: { name: "Tobin", img: "art/pcs/tobin.png", vig: 22, res: 20, v: 22, r: 22, body: 1, mind: 2 }
};
const KIND = { dying: { l: "Dying", attr: "Body", key: "body", cls: "v", word: "Collapse" }, shattered: { l: "Shattered", attr: "Mind", key: "mind", cls: "r", word: "Give up" } };

/* ---- the questions: { p, kind, q, cols: [state, state], rows: [label, left, right] or [label, both], btns } */
const T = n => `<b>Tier ${n}</b>`;
function fight(who, kind, q) {
  const p = P[who], k = KIND[kind], table = `${k.l} Table`;
  return { p, kind, q, cols: ["Fighting", "Unconscious"], btns: ["Keep fighting", k.word], rows: [
    ["Your turn", "You act, with 1 AP less (Slowed 1)", "No Actions; you are Prone and drop everything you hold"],
    [`End of turn<br>${k.attr} Check ${sg(p[k.key])}`, `${T(1)}: ${table}`, `${T(1)}: ${table}<br>${T(3)}: you stabilize`],
    ["New damage", `Vigor: Body Check ${sg(p.body)}<br>Resolve: Mind Check ${sg(p.mind)}<br>${T("1 or 2")}: ${table}`, `${table}, with no Check`],
    ["Enemies", "Attack you like anyone else", "Normally don't attack you"],
    ["Later", `You may ${k.word.toLowerCase()} after a Check`, "You can't wake while Down"]] };
}
const Q = {
  dying: fight("durgan", "dying", "You rolled 14 on the Dying Table: something moderate."),
  shattered: fight("kaela", "shattered", "You rolled 9 on the Shattered Table: something minor."),
  again: fight("durgan", "dying", "End of your turn: Body Check 17, Tier 2. No effect."),
  nonlethal: { p: P.aveline, q: "A Nonlethal hit took you Down.", cols: ["Desperate", "Unconscious"], btns: ["Keep fighting", "Fall Unconscious"], rows: [
    ["Your turn", "You act, with 1 AP less (Slowed 1)", "No Actions; you are Prone and drop everything you hold"],
    ["End of turn", "No Check"],
    ["Nonlethal damage", "Unconscious at 23 Nonlethal damage (now 18)", "You become Dying or Shattered and roll on its Table"],
    ["Lethal damage", "You become Dying or Shattered and roll on its Table"],
    ["Enemies", "Attack you like anyone else", "Normally don't attack you"]] },
  tie: { p: P.tobin, q: "Your Vigor and Resolve damage are tied at 22. Which do you become?", cols: null, btns: ["Dying", "Shattered"], rows: [
    ["Table", "Dying Table, 2d12 \u2212 1", "Shattered Table, 2d12 \u2212 2"], ["End of turn", "Body Check +1", "Mind Check +2"]] },
  check: { p: P.durgan, kind: "dying", q: "The hit dealt 5 Vigor and 5 Resolve damage. Which Check do you make?", cols: null, btns: ["Body Check", "Mind Check"], rows: [
    ["Modifier", "+3", "+0"], ["Result", `${T("1 or 2")}: Dying Table. ${T(3)}: no effect.`]] }
};

/* ---- the pieces */
function head(q, bar = true) {
  const p = q.p, pool = p.vig + p.res, dmg = p.v + p.r, max = Math.max(dmg, pool), k = KIND[q.kind], pc = n => `${(100 * n / max).toFixed(2)}%`;
  if (dmg < pool) throw new Error(`${p.name} is not Down`);
  if (q.kind && (p.v > p.r ? "dying" : "shattered") !== q.kind) throw new Error(`${p.name}: wrong Dominant Damage`);
  const st = k ? `<span class="kf-st ${k.cls}"><img src="IMG:icons/conditions/painted/${q.kind}.svg" alt="">${k.l}</span>` : `<span class="kf-st">Down</span>`;
  return `<header class="cw-head kf-head"><img class="kf-port" src="IMG:${p.img}" alt=""><div><div class="kf-l1"><h1>${p.name}</h1>${st}</div>
    <p class="kf-dmg"><span>Damage ${dmg} / ${pool}. Remove ${dmg - pool + 1} and you are no longer Down.</span>${bar ? `<span class="kf-pn"><i class="dti dti-v"></i>${p.v}</span><span class="kf-pn"><i class="dti dti-r"></i>${p.r}</span>` : ""}</p>
    ${bar ? `<div class="kf-bar" role="img" aria-label="Vigor damage ${p.v}, Resolve damage ${p.r}, Health Pool ${pool}"><i class="v" style="width:${pc(p.v)}"></i><i class="r" style="width:${pc(p.r)}"></i><i class="mk" style="left:calc(${pc(pool)} - 2px)"></i></div>` : ""}</div></header>`;
}
const btn = (l, k) => `<button type="button" class="cw-btn" data-row="one" data-k="${k}">${l}</button>`;
const designA = q => `${head(q)}<div class="kf-body"><p class="kf-q">${q.q}</p>${q.cols ? `<div class="kf-r h"><span></span><span>${q.cols[0]}</span><span>${q.cols[1]}</span></div>` : ""}${
  q.rows.map(r => `<div class="kf-r"><span class="k">${r[0]}</span>${r.length === 2 ? `<span class="both">${r[1]}</span>` : `<span>${r[1]}</span><span>${r[2]}</span>`}</div>`).join("")}</div>
  <footer class="kf-foot">${btn(q.btns[0], "a")}${btn(q.btns[1], "b")}</footer>`;
function designB(q) {
  const k = KIND[q.kind], t = `${k.l} Table`;
  const opt = (l, lines) => `<button type="button" class="pa-opt" data-row="one"><span class="pa-tx"><span class="pa-t">${l}</span>${lines.map(x => `<span class="pa-s">${x}</span>`).join("")}</span></button>`;
  return `${head(q, false)}<div class="kf-body"><p class="kf-q">${q.q}</p><div class="pa-list">${
    opt("Keep fighting", ["You act, with 1 AP less (Slowed 1).", `End of turn: ${k.attr} Check. Tier 1: ${t}.`, `New damage: a Check. Tier 1 or 2: ${t}.`])}${
    opt(k.word, ["Unconscious: no Actions, Prone, normally not attacked.", `End of turn: ${k.attr} Check. Tier 1: ${t}. Tier 3: you stabilize.`, `New damage: ${t}, with no Check.`])}</div></div>`;
}
function designC(q) {
  const k = KIND[q.kind], p = q.p, t = `${k.l} Table`, pct = x => Math.round(100 * x);
  const lad = (label, sub, segs) => `<div class="kf-lr"><span class="k">${label}${sub ? `<small>${sub}</small>` : ""}</span><div class="kf-lad">${segs}</div></div>`;
  const seg = (c, w, a, b) => `<span class="${c}" style="width:${(100 * w).toFixed(1)}%">${a} \u00b7 ${pct(w)}%<em>${b}</em></span>`;
  const turn = (n, last) => { const [a, b, c] = tierProbs(n, 13); return seg("t1", a, "Tier 1", t) + seg("t2", b, "Tier 2", "No effect") + seg("t3", c, "Tier 3", last); };
  const hit = n => { const [a, b, c] = tierProbs(n, 13); return seg("t1", a, "Tier 1", t) + seg("t2", b, "Tier 2", t) + seg("t3", c, "Tier 3", "No effect"); };
  return `${head(q)}<div class="kf-sec"><div class="kf-sh"><p>You act, with 1 AP less (Slowed 1).<br>You are attacked like anyone else.</p>${btn("Keep fighting", "a")}</div>${
    lad("End of turn", `${k.attr} Check ${sg(p[k.key])}`, turn(p[k.key], "No effect"))}${lad("Vigor damage", `Body Check ${sg(p.body)}`, hit(p.body))}${lad("Resolve damage", `Mind Check ${sg(p.mind)}`, hit(p.mind))}</div>
    <div class="kf-sec"><div class="kf-sh"><p>Unconscious: no Actions, Prone, you drop everything you hold. Normally not attacked.</p>${btn(k.word, "b")}</div>${
    lad("End of turn", `${k.attr} Check ${sg(p[k.key])}`, turn(p[k.key], "You stabilize"))}${lad("New damage", "No Check", `<span class="no">Every time<em>${t}</em></span>`)}</div>`;
}
/* Today: the live window with down.mjs's own words */
async function today() { let o; globalThis.__twod12Pick = x => { o = x; return null; };
  await PW.pickOne({ title: "Durgan: Down", cancel: false, text: "You are Dying. Keep fighting, or collapse and fall Unconscious?", options: [{ k: "fight", l: "Keep fighting" }, { k: "collapse", l: "Collapse" }] }); return PW.pickWindowHtml(o.model()); }
const TODAY = await today();

const W = { A: 510, B: 404, C: 500, now: 320 }, DRAW = { A: designA, B: designB, C: designC, now: () => TODAY };
const LOOKS = [["modern", "dark", "Modern, dark"], ["modern", "light", "Modern, light"], ["classic", "dark", "Classic, dark"]];
const frames = [];
function fig(d, q, [look, theme, cap], extra = "") {
  const w = W[d], id = frames.length;
  frames.push({ look, theme, html: `<div class="application twod12 classwin pickwin ${{ now: "pw-ask", B: "pw-ask pw-down" }[d] ?? "pw-down"} themed theme-${theme}" style="width:${w}px"><header class="window-header"><h1 class="window-title">${d === "now" ? "Durgan: Down" : "Down"}</h1>${d === "now" ? '<button type="button" class="header-control mk-x" aria-label="Close">&times;</button>' : ""}</header><section class="window-content"><div class="cw">${DRAW[d](Q[q])}</div></section></div>` });
  return `<figure class="${theme}" style="width:${w + 28}px"><figcaption>${extra ? `${extra}. ` : ""}${cap}</figcaption><iframe data-n="${id}" title="Design ${d}, ${q}, ${cap}" width="${w + 28}" height="300"></iframe></figure>`;
}
const row = (d, q, extra) => `<div class="row">${LOOKS.map(l => fig(d, q, l, extra)).join("")}</div>`, MD = LOOKS[0];

/* ---- the bundle: the live stylesheets with their pictures inside; a picture no figure shows is left out */
const LIVE = JSON.parse(fs.readFileSync(SYS + "system.json", "utf8")).styles.filter(f => !/actor-sheets|hud|stack|cards-chat|chrome|overlays/.test(f));
const css = LIVE.map(f => fs.readFileSync(SYS + f, "utf8").replace(/url\((["']?)(\.\.\/[^)"']+)\1\)/g, (m, x, rel) => (/source-(sans|serif)|classic\/part|modern\/(dark|light)\/[vr]\.svg|damage\/[vr]\.svg/.test(rel) && !/italic/.test(rel) ? `url("${uri(path.resolve(SYS, "styles", rel))}")` : 'url("data:,")'))).join("\n")
  + fs.readFileSync(HERE + "../../gallery/looks/rest/page.css", "utf8") + fs.readFileSync(HERE + "keep-fighting.css", "utf8") + "\nbody { padding: 14px; } body > .application { margin: 0; }";

const PAGE = `
<section id="overview"><h2>The three designs, Dying</h2>
${["A", "B", "C"].map(d => `<h3>${{ A: "A, side by side (recommended)", B: "B, two rows", C: "C, the chances" }[d]}</h3>${row(d, "dying")}`).join("")}</section>
<section id="today"><h2>Today</h2><div class="row">${fig("now", "dying", MD)}</div></section>
<section id="design-a"><h2>A, side by side (recommended)</h2><p>One line for each moment of the fight, the two states next to each other, each button under its own column.</p>
<h3>Dying</h3>${row("A", "dying")}<h3>Shattered</h3>${row("A", "shattered")}
<h3>Asked again after a Check, and the three smaller questions</h3><div class="row">${fig("A", "again", MD, "End of turn")}${fig("A", "nonlethal", MD, "Nonlethal")}</div><div class="row">${fig("A", "tie", MD, "Tied damage")}${fig("A", "check", MD, "Which Check")}</div>
<div class="row">${fig("A", "nonlethal", LOOKS[1], "Nonlethal")}${fig("A", "nonlethal", LOOKS[2], "Nonlethal")}</div></section>
<section id="design-b"><h2>B, two rows</h2><p>Today's compact window with the head and three lines under each choice. A click on a row answers.</p><h3>Dying</h3>${row("B", "dying")}<h3>Shattered</h3>${row("B", "shattered")}</section>
<section id="design-c"><h2>C, the chances</h2><p>Each Check drawn as its Tiers, every part as wide as its chance with this character's Modifier.</p><h3>Dying</h3>${row("C", "dying")}<h3>Shattered</h3>${row("C", "shattered")}</section>`;
const imgs = [...new Set(frames.flatMap(f => [...f.html.matchAll(/IMG:([^"]+)/g)].map(m => m[1])))], IMGS = Object.fromEntries(imgs.map(f => [f, uri(SYS + f)]));
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Mockup: the Down window</title>
<style>
body { margin: 0; padding: 20px 24px 40px; background: #1c1e1b; color: #e6e2d8; font: 15px/1.45 "Source Sans 3", system-ui, sans-serif; }
main { width: max-content; } section { width: max-content; } h1 { font-size: 24px; margin: 0 0 4px; } h2 { font-size: 20px; margin: 0 0 4px; } h3 { font-size: 15px; margin: 16px 0 6px; } p { margin: 0 0 4px; max-width: 70ch; }
section { padding: 18px 18px 12px; } .row { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 14px; }
figure { margin: 0; background: #2b2f2a; } figure.light { background: #8d9485; color: #1c1c1c; } figcaption { padding: 8px 14px 0; font-size: 13px; } iframe { display: block; border: 0; }
</style></head><body><main>
<h1>The Down window: keep fighting or collapse</h1><p>A mockup. Nothing in the system has changed. The characters' numbers are invented.</p>
${PAGE}
</main>
<script type="text/plain" id="css">${css.replace(/<\/script/gi, "")}</script>
<script>
const FRAMES = ${JSON.stringify(frames).replace(/</g, "\\u003c")}, IMGS = ${JSON.stringify(IMGS)}, CSS = document.getElementById("css").textContent;
Promise.all([...document.querySelectorAll("iframe")].map(async el => { const f = FRAMES[el.dataset.n], d = el.contentDocument;
  d.open(); d.write('<!doctype html><html class="twod12-type' + (f.look === "classic" ? " look-classic" : "") + '"><head><meta charset="utf-8"></head><body class="theme-' + f.theme + '">' + f.html.replace(/IMG:([^"]+)/g, (m, k) => IMGS[k]) + "</body></html>"); d.close();
  const s = d.createElement("style"); s.textContent = CSS; d.head.append(s);
  await d.fonts.ready; await Promise.all([...d.images].map(i => i.decode().catch(() => {}))); await new Promise(r => setTimeout(r, 100));
  el.height = Math.ceil(d.querySelector(".application").getBoundingClientRect().height) + 28;
})).then(() => { document.body.dataset.ready = "1"; });
</script></body></html>`;
fs.writeFileSync(HERE + "index.html", html);

const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1700, height: 1000 }, deviceScaleFactor: 2 }), errs = [];
pg.on("pageerror", e => errs.push(String(e))); pg.on("request", r => { if (!/^(file|data|about|blob):/.test(r.url())) errs.push("asks for " + r.url()); });
await pg.goto(`file://${HERE}index.html`); await pg.waitForSelector("body[data-ready]"); await pg.waitForTimeout(300);
for (const id of ["overview", "design-a", "design-b", "design-c"]) await (await pg.$("#" + id)).screenshot({ path: `${HERE}${id}.png` });
// clipped text, and text under 4.5:1 against the nearest flat background
const low = await pg.evaluate(() => { const out = [], lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, num = s => (s.match(/[\d.]+/g) ?? []).map(Number);
  document.querySelectorAll("iframe").forEach(f => { const d = f.contentDocument, v = f.contentWindow; d.querySelectorAll(".application *").forEach(e => { if (e.tagName !== "IMG" && e.scrollWidth > e.clientWidth + 1 && e.clientWidth && v.getComputedStyle(e).overflow !== "visible") out.push(`clipped: ${f.title}: ${e.textContent.trim().slice(0, 40)}`);
    if (e.closest(".window-header") || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; let x = e, bg; while (x) { const c = v.getComputedStyle(x); if (c.backgroundImage !== "none") return; bg = num(c.backgroundColor); if (bg.length === 3 || bg[3] === 1) break; x = x.parentElement; } if (!x) return;
    const [a, c] = [lum(num(v.getComputedStyle(e).color).slice(0, 3)), lum(bg.slice(0, 3))].sort((m, n) => n - m), r = (a + .05) / (c + .05); if (r < 4.5) out.push(`${r.toFixed(2)} ${f.title}: ${e.textContent.trim().slice(0, 40)}`); }); }); return [...new Set(out)]; });
await b.close(); console.log(`index.html ${Math.round(html.length / 1024)} KB; errors: ${errs.join(" | ") || "none"}\n${low.join("\n") || "no clipping, no low contrast"}`);
