// Scratch: compare.png, every icon that changed since round 1 (redrawn or moved by fit.json), before beside after, at 160 px.
import { createRequire } from "node:module";
import { all, fitted, iconSvg, BEFORE } from "./lib.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const uri = a => `data:image/svg+xml;base64,${Buffer.from(iconSvg(a, { size: 160 })).toString("base64")}`;
const ch = all().map(i => ({ ...i, fin: fitted(i.name, i.art), was: BEFORE[i.name] })).filter(i => i.was && (i.fin[2] !== i.was[2] || i.fin[0] !== i.was[0]));
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 5 * 340, height: 800 } });
await pg.setContent(`<body style="margin:0;padding:8px;background:#151210;display:grid;grid-template-columns:repeat(5,332px);gap:10px 8px;font:13px sans-serif;color:#ddd">${ch.map(i => `<div><img width="160" height="160" src="${uri(i.was)}"> <img width="160" height="160" src="${uri(i.fin)}"><div>${i.id} ${i.name}${i.art[2] !== i.was[2] ? " (redrawn)" : ""}</div></div>`).join("")}</body>`);
await pg.screenshot({ path: new URL("./compare.png", import.meta.url).pathname, fullPage: true });
console.log("compare.png:", ch.length, "changed;", ch.filter(i => i.art[2] !== i.was[2]).length, "redrawn:", ch.filter(i => i.art[2] !== i.was[2]).map(i => i.id).join(" "));
await b.close();
