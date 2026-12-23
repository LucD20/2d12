// Puts one candidate set's pictures on the real sheet (sheet.html?set=a|b|c), and the two options: size=26 (the picture's size) and btn=plate (the button's paint).
import { KEYS } from "./sets.mjs";
const q = new URLSearchParams(location.search), set = q.get("set") ?? "today", T = "html.look-classic.twod12-type .twod12-actor .twod12.sheet.pcs.ps2 .ps-tabs";
let css = "";
if (set !== "today") css += KEYS.map(k => `${T} .tabbtn[data-tab-target="${k}"] i { background-image: url("svg/${set}/${k}.svg"); }`).join("\n");
if (q.get("size")) css += `\n${T} { --look-tab-icon: ${Number(q.get("size"))}px; }`;
if (q.get("btn") === "plate") css += "\n" + (await (await fetch("plate.css")).text());
document.head.appendChild(Object.assign(document.createElement("style"), { textContent: css }));
