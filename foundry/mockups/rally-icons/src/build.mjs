// The Rally Point symbols (Lucas, 2026-12-31): builds ../index.html, one file with no network. symbols.js draws them, live.mjs takes pictures of the game's own
// sheet, Rally window and party cards with them. The game's files are only read.
//   node foundry/mockups/rally-icons/src/build.mjs && node foundry/mockups/rally-icons/src/shoot.mjs
import fs from "node:fs";
import path from "node:path";
import { HERE, SYS, SIZE, PICKS, DROPPED, chromium, pictures, gallery, cssOf, setRally, sheetWidth } from "./live.mjs";
const uri = (b, t) => `data:${t};base64,${b.toString("base64")}`, browser = await chromium.launch(), art = await pictures(browser), G = gallery(browser), PIC = {}, LOOKS = ["classic", "modern"], THEMES = ["dark", "light"];
const tool = await browser.newPage(), webp = buf => tool.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); return c.toDataURL("image/webp", 0.9); }, uri(buf, "image/png"));
const keep = async (key, buf) => { PIC[key] = { src: await webp(buf), w: buf.readUInt32BE(16) / 2, h: buf.readUInt32BE(20) / 2 }; };
const css = (k, look, theme, K = "K1") => (k ? cssOf(art[k][look][theme][K]) : "");
// the same page serves every option: only the added style changes
const each = async (p, list, look, theme, shot) => { for (const [key, k, K] of list) { await p.evaluate(c => { let e = document.getElementById("opt"); if (!e) { e = document.createElement("style"); e.id = "opt"; document.head.append(e); } e.textContent = c; }, css(k, look, theme, K)); await p.waitForTimeout(80); await keep(`${key}-${look}-${theme}`, await shot()); } };
const KS = ["K1", "K2", "K3"], OPTS = [["", ""], ...PICKS], jobs = [];
for (const look of LOOKS) for (const theme of THEMES) {
  jobs.push(async () => { const p = await G.open("sheet.html?who=aveline", { look, theme }); await sheetWidth(p); await setRally(p, 5, 7);
    const clip = (a, b) => p.evaluate(([a, b]) => { const q = s => document.querySelector(s).getBoundingClientRect(), x = q(".ps2-stats"), t = a ? q(a).top : x.top, e = q(b).bottom; return { x: x.left, y: t, width: x.width, height: e - t }; }, [a, b]);
    const c = await clip("", ".ps2-l:has(.ps2-rpips)"), n = { ...c, width: 389 }; await each(p, OPTS.map(([o, k]) => [`sheet-${o}`, k, "K1"]), look, theme, () => p.screenshot({ clip: c })); await each(p, KS.map(K => [`sheet-${K}`, "banner", K]), look, theme, () => p.screenshot({ clip: n }));
    if (theme === "dark") { await setRally(p, 9, 12); await each(p, OPTS.map(([o, k]) => [`twelve-${o}`, k, "K1"]), look, theme, () => p.locator(".ps2-l:has(.ps2-rpips)").screenshot()); } await p.close(); });
  jobs.push(async () => { const p = await G.open("heal", { look, theme }); const box = async (dx, last) => p.evaluate(([dx, last]) => { const a = document.querySelector(".application").getBoundingClientRect(), t = document.querySelector(dx ? ".hw2-head" : ".application").getBoundingClientRect().top, e = document.querySelector(last).getBoundingClientRect().bottom; return { x: a.left + dx, y: t, width: a.width - 2 * dx, height: e - t }; }, [dx, last]);
    await each(p, OPTS.map(([o, k]) => [`win-${o}`, k, "K1"]), look, theme, async () => p.screenshot({ clip: await box(0, ".hw2-link") })); await each(p, KS.map(K => [`win-${K}`, "banner", K]), look, theme, async () => p.screenshot({ clip: await box(6, ".hw2-bar.g") })); await p.close(); });
}
for (const look of LOOKS) jobs.push(async () => { const p = await G.open("hud.html?s=strip", { look }), one = () => p.locator(".hb-pc").nth(1).screenshot(); await keep(`card-today-${look}`, await one());
  await p.evaluate(u => { for (const s of document.querySelectorAll(".hb-pc .st > div")) if (s.querySelector("small")?.textContent === "Rally") s.querySelector("b").insertAdjacentHTML("afterbegin", `<img src="${u}" style="width:12px;height:12px;vertical-align:-2px;margin:-3px 2px -3px 0;display:inline">`); }, art.banner[look].dark.K1.on); await p.waitForTimeout(100); await keep(`card-new-${look}`, await one()); await p.close(); });
await Promise.all(jobs.map(j => j())); G.close();
const coin = f => uri(fs.readFileSync(path.join(SYS, "icons/classic/part", f)), "image/svg+xml"), C = { on: coin("coin.svg"), off: coin("coin-seat.svg") };
/* ---- the page ---- */
const bg = u => `background-image:url(${u})`, big = u => `<div class="big" style="${bg(u)}"></div>`;
const cls = {}, use = u => { cls[u] ??= `a${Object.keys(cls).length}`; return cls[u]; };   // each picture once, as a class
const bigc = u => `<div class="big ${use(u)}"></div>`, row = (a, on, off, tail = "") => `<div class="row${on + off > 9 ? " n" : ""}">${`<i class="${use(a.on)}"></i>`.repeat(on)}${`<i class="${use(a.off)}"></i>`.repeat(off)}${tail}</div>`;
const dots = (t, on, off) => { const c = t === "dark" ? ["#a88540", "#d1ad62", "#130e0b"] : ["#78571e", "#735016", "#d9c9a8"]; return `<div class="row t9">${`<i style="border-color:${c[0]};background:${c[1]}"></i>`.repeat(on)}${`<i style="border-color:${c[0]};background:${c[2]}"></i>`.repeat(off)}</div>`; };
const pan = (k, look, K = "K1") => `<div class="pan">${THEMES.map(t => { if (!k) return `<div class="hf ${t}">${t === "light" ? "" : look === "classic" ? bigc(C.on) : `<div class="big" style="border-radius:50%;background:#d1ad62;border:15px solid #a88540"></div>`}<div class="rows">${look === "classic" ? row(C, 5, 2) + row(C, 9, 3) : dots(t, 5, 2) + dots(t, 9, 3)}</div></div>`; const a = art[k][look][t][K]; return `<div class="hf ${t}">${t === "dark" ? bigc(a.on) : ""}<div class="rows">${row(a, 5, 2)}${row(a, 9, 3)}</div></div>`; }).join("")}</div>`;
const ovr = (h, k, K) => `<div class="ovr"><div class="nm">${h}</div>${pan(k, "classic", K)}${pan(k, "modern", K)}</div>`;
const NAME = { banner: ["R1 Banner", "The flag to rally to."], sprout: ["R2 Sprout", "Growing back."], horn: ["R3 War horn", "The call to get up."], flame: ["R4 Flame", "The fire that is still lit."] };
const overview = `<div class="ov"><h2 style="font-size:26px">Rally Points: pick a symbol and a color</h2><p>Each box: the symbol large, then 7 points (5 left, 2 spent) and 12 points (9 left, 3 spent) at their size on the sheet, on the dark and the light sheet.</p>
<div class="ovh"><span></span><span>Classic</span><span>Modern</span></div>
${ovr("<b>Today</b><span>Coins, 14 px. Dots, 9 px.</span>", "")}
${PICKS.map(([o, k]) => ovr(`<b>${NAME[k][0]}</b><span>${NAME[k][1]}</span>${o === "R1" ? '<span class="rec">Recommended</span>' : ""}`, k, "K1")).join("\n")}
<h2 style="margin-top:22px">The color, on the banner</h2>
${ovr('<b>K1</b><span>Grit\'s own green.</span><span class="rec">Recommended</span>', "banner", "K1")}
${ovr("<b>K2</b><span>The paler green the Rally window uses today.</span>", "banner", "K2")}
${ovr("<b>K3</b><span>Gold, as today, with a wooden or ink pole.</span>", "banner", "K3")}</div>`;
const pic = (k, alt) => { const p = PIC[k]; return `<img src="${p.src}" width="${Math.round(p.w)}" height="${Math.round(p.h)}" alt="${alt}">`; };
const TAG = { classic: "Classic", modern: "Modern", dark: "dark", light: "light" };
const place = o => `<div class="g4">${THEMES.flatMap(t => LOOKS.map(l => `<div><div class="cap">${TAG[l]}, ${t}</div>${pic(`sheet-${o}-${l}-${t}`, `The sheet, ${l}, ${t}`)}</div>`)).join("")}</div><div class="g4">${THEMES.flatMap(t => LOOKS.map(l => `<div><div class="cap">Rally window, ${TAG[l]}, ${t}</div>${pic(`win-${o}-${l}-${t}`, `The Rally window, ${l}, ${t}`)}</div>`)).join("")}</div>`;
const TEXT = {
  banner: "It says rally in one look, no other small icon is a flag, and its shape still reads at 14 px in both looks. The risk: a flag says nothing about healing; the words beside it do (each heals 17).",
  sprout: "The closest to healing, and green is its natural color. The risk: it can pass for a nature spell or a poison herb, and it is the gentlest picture on a grim sheet.",
  horn: "It fits the fiction and nothing else uses it. The risk: a small green horn looks like a chili pepper, most of all in Modern.",
  flame: "It has the plainest outline and stays readable when spent. The risk: the Fire damage icon and the Upkeep tab's campfire are flames too, and Classic's Acid is a green drop of nearly this shape."
};
const states = `<div class="st">${LOOKS.flatMap(l => THEMES.map(t => { const a = art.banner[l][t].K1, tri = `<div class="tri">${[["on", "left"], ["go", "spending"], ["off", "spent"]].map(([s, w]) => `<div>${bigc(a[s])}${w}</div>`).join("")}</div>`; return `<div><div class="cap">${TAG[l]}, ${t}</div><div class="hf ${t}">${tri}<div class="tri grey">${["on", "go", "off"].map(s => `<div>${bigc(a[s])}</div>`).join("")}</div></div></div>`; })).join("")}</div>`;
const WHY = { sunrise: ["Rising sun", "At 14 px in Classic it is Appeal's crown."], fist: ["Raised fist", "The HUD's empty hand is already a fist."], arrow: ["Arrow up", "Looks like an upload button."], wing: ["Wing", "The feathers smear."], laurel: ["Laurel", "The leaves smear into a ring."] };
const drop = `<div class="drop">${DROPPED.map(k => `<div><div class="hf dark">${bigc(art[k].classic.dark.K1.on)}<div class="rows">${row(art[k].classic.dark.K1, 3, 1)}${row(art[k].modern.dark.K1, 3, 1)}</div></div><div class="cap" style="margin-top:5px"><b>${WHY[k][0]}.</b> ${WHY[k][1]}</div></div>`).join("")}</div>`;
const colorPics = w => THEMES.map(t => LOOKS.map(l => `<div class="cap" style="margin-top:14px">${w === "sheet" ? "Sheet" : "Rally window"}, ${TAG[l]}, ${t}: K1, K2, K3</div><div class="g3" style="margin-top:0">${KS.map(k => `<div>${pic(`${w}-${k}-${l}-${t}`, `${k}, ${l}, ${t}`)}</div>`).join("")}</div>`).join("")).join("");
const body = `<div class="pg"><h1>New Rally Point symbols</h1>
<p>You are right about the color: the Rally window's points are green, and the sheet still shows gold. The four symbols below are in Grit's green. Every one works with every color.</p>
${overview}
${PICKS.map(([o, k]) => `<section data-part="${o}"><h2>${NAME[k][0]}</h2><p>${TEXT[k]}</p>${place(o)}</section>`).join("\n")}
<section data-part="today"><h2>Today, for comparison</h2>${place("")}</section>
<section data-part="colors"><h2>The color, in place</h2>
<p><b>K1, Grit's green.</b> On the sheet the two don't get mixed up: Grit is one long bar with its number and an anvil, Rally is a row of small flags after its own word. The shared green also fits the rule: a Rally Point fills Grit first. In the Rally window they are closest, with the Grit bar right under the flags; the shape and the words keep them apart there. The cost: green now means two things, so color alone no longer points at Grit.</p>
<p><b>K2, the window's green.</b> On the dark sheet it is clearly paler than Grit. On Modern's light sheet it is a dark green like Grit's, so it separates little there. In the window it is also the color of the Health that comes back.</p>
<p><b>K3, gold.</b> No link to Health, and gold already colors the symbols, the lines and the buttons around it.</p>
${colorPics("sheet")}</section>
<section data-part="colors-window"><h2>The color, in the Rally window</h2>${colorPics("win")}</section>
<section data-part="states"><h2>Left, spending, spent</h2><p>Spent is the empty outline of the same symbol. Spending is striped, like the part of each bar that is about to heal. The second row of each box is the same in grey.</p>${states}</section>
<section data-part="size"><h2>Size and 12 points</h2>
<p>14 px in both looks, 1 px apart: Classic's size today, and Modern grows from 9. At the sheet's width in your screenshots, 16 px pushes the words "each heals 17" off the line with 7 points, and 14 leaves them room.</p>
<p>I tried it with 12 points, one more than the highest class of today reaches at Stage 3. Today the line breaks in two when it fills up: at that width, from 8 points in Classic and 10 in Modern. Here the symbols close up from the 10th on, and "each heals 17" leaves the line when there is no room (the hover would say it). 9 of 12, at the same width:</p>
<div class="g4">${OPTS.flatMap(([o, k]) => LOOKS.map(l => `<div><div class="cap">${o ? NAME[k][0] : "Today"}, ${TAG[l]}</div>${pic(`twelve-${o}-${l}-dark`, "12 points")}</div>`)).join("")}</div></section>
<section data-part="card"><h2>Optional: the party card</h2><p>The symbol before the number on each party card. It makes Rally easier to find among four numbers; it also makes it the only one of the four with a picture. I would leave it out until the others get theirs. The HUD's own bar shows no Rally Points today, so nothing changes there.</p>
<div class="g4">${LOOKS.map(l => `<div><div class="cap">${TAG[l]}: today, then with the symbol</div><div class="kk">${pic(`card-today-${l}`, "Party card today")}${pic(`card-new-${l}`, "Party card with the symbol")}</div></div>`).join("")}</div></section>
<section data-part="drop"><h2>Drawn and dropped</h2>${drop}</section>
<section data-part="end"><h2>What I would build</h2><p><b>R1, the banner, in K1, Grit's green, 14 px in both looks.</b> If you want Grit to keep its green to itself, take K2, knowing that Modern's light sheet hardly shows the difference.</p>
<p>What it takes: three pictures for each look and theme (left, spending, spent), the sheet's row, the Rally window's row and the rule for a full line. No rule of the game changes.</p></section></div>`;
const font = (n, f) => `@font-face { font-family: "${n}"; src: url("${uri(fs.readFileSync(path.join(SYS, "fonts", f)), "font/woff2")}") format("woff2"); font-weight: 200 900; }`;
const arts = Object.entries(cls).map(([u, c]) => `.${c}{background-image:url(${u})!important}`).join("\n");
const out = path.join(HERE, "../index.html");
fs.writeFileSync(out, `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Rally Point symbols</title>\n<style>\n${font("Source Sans 3", "source-sans-3.woff2")}\n${font("Source Serif 4", "source-serif-4.woff2")}\n${fs.readFileSync(path.join(HERE, "page.css"), "utf8")}${arts}\n</style>\n</head>\n<body>\n${body}\n</body>\n</html>\n`);
await browser.close(); console.log("index.html", Math.round(fs.statSync(out).size / 1024), "KB", Object.keys(PIC).length, "pictures", SIZE, "px");
