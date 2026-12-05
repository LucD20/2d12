// The Senses window, two layouts (a mockup; nothing is applied to the system).  node foundry/mockups/senses-window/build.mjs  writes index.html
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const G = { clear: "Clear", obscured: "Obscured", hidden: "Hidden" };
const N = { none: "Any creature", heat: "Gives off heat", ground: "On its ground" };
const IF = { none: "", heat: ", if it gives off heat", ground: ", if it is on its ground" };
const ORC = { name: "Orc Warrior", sight: "normal", hearing: 10, noHeat: false, list: [
  { name: "Tremorsense", range: 6, gives: "clear", needs: "ground" },
  { name: "Lesser Heatsight", range: 6, gives: "obscured", needs: "heat" },
  { name: "Blindsense", range: 2, gives: "hidden", needs: "none" }] };
const NARI = { name: "Nari", sight: "dim", hearing: 10, noHeat: false, list: [] };
const SIGHT = { normal: ["Sight", "Clear in Bright light, Obscured in Dim light, nothing in Darkness."], dim: ["Dim-light Sight", "Dim light counts as Bright."], dark: ["Dark Sight", "Dim light and Darkness count as Bright."] };

const seg = (choices, v, label) => `<span class="seg" role="group" aria-label="${label}">${Object.entries(choices).map(([k, l]) => `<button type="button" aria-pressed="${k === v}">${l}</button>`).join("")}</span>`;
const opts = (choices, v) => Object.entries(choices).map(([k, l]) => `<option${k === v ? " selected" : ""}>${l}</option>`).join("");
const chk = (label, on) => `<label class="chk"><input type="checkbox"${on ? " checked" : ""}><i></i>${label}</label>`;

// Sight and Hearing: the same in both layouts
const basics = a => `<dl class="rl">
  <div><dt>Sight</dt><dd>${seg(Object.fromEntries(Object.entries(SIGHT).map(([k, x]) => [k, x[0]])), a.sight, "Sight")}<span class="says">${SIGHT[a.sight][1]}</span></dd></div>
  <div><dt>Hearing</dt><dd><input class="f" type="number" min="0" value="${a.hearing}" aria-label="Hearing range, in squares"> squares<span class="says">Creatures that make noise are Hidden.</span><span class="gap">${chk("Deaf", a.hearing === 0)}</span></dd></div>
</dl>`;
const itself = a => `<h2 class="h">How others sense it</h2>
<dl class="rl"><div style="grid-template-columns: 1fr"><dd>${chk("Gives off no heat", a.noHeat)}<span class="says">Heatsight and other senses that need heat don't perceive it.</span></dd></div></dl>`;
const count = a => `<small>${a.list.length ? a.list.length : "none"}</small>`;

// A: lines that read like the book; one opens to edit
const lineA = s => `<div class="sl"><span class="nm">${s.name}</span><span>${s.range} sq.</span><span class="as"><b>${G[s.gives]}</b>${IF[s.needs]}</span><span class="act"><button type="button" class="btn quiet">Edit</button><button type="button" class="x" aria-label="Remove ${s.name}">&times;</button></span></div>`;
const openA = s => `<div class="so">
  <div><span>Name</span><span class="two"><input class="t" type="text" value="${s.name}" aria-label="Name"></span></div>
  <div><span>Range</span><span class="two"><input class="f" type="number" min="0" value="${s.range}" aria-label="Range, in squares"> squares</span></div>
  <div><span>Perceives a creature as</span><span>${seg(G, s.gives, "Perceives a creature as")}</span></div>
  <div><span>Only a creature that</span><span>${seg(N, s.needs, "Only a creature that")}</span></div>
  <div class="reads"><span>Reads</span><q>${s.name} (${s.range} sq.): It perceives creatures within ${s.range} squares as ${G[s.gives]}${IF[s.needs].replace("it gives", "they give").replace("it is", "they are")}.</q></div>
  <div class="end" style="display:flex"><button type="button" class="btn primary">Done</button><button type="button" class="btn quiet">Remove</button></div>
</div>`;
const othersA = (a, open) => `<h2 class="h">Other senses ${count(a)}</h2>
${a.list.length ? a.list.map((s, k) => k === open ? openA(s) : lineA(s)).join("\n") : `<div class="none">No other senses: it perceives with Sight and Hearing only.</div>`}
<div class="add"><span>Add a sense</span><button type="button" class="btn">Tremorsense</button><button type="button" class="btn">Heatsight</button><button type="button" class="btn">Lesser Heatsight</button><button type="button" class="btn quiet">A custom sense</button></div>`;

// B: a table whose every cell is a field
const rowB = (s, focus) => `<tr><td><input class="t${focus ? " is-focus" : ""}" type="text" value="${s.name}" placeholder="Name" list="book-senses" aria-label="Name"></td><td><input class="f" type="number" min="0" value="${s.range}" aria-label="Range, in squares"></td><td><select aria-label="Perceives a creature as">${opts(G, s.gives)}</select></td><td><select aria-label="Only a creature that">${opts(N, s.needs)}</select></td><td><button type="button" class="x" aria-label="Remove ${s.name || "this sense"}">&times;</button></td></tr>`;
const othersB = (a, fresh) => { const rows = [...a.list.map(s => rowB(s)), ...(fresh ? [rowB({ name: "", range: 6, gives: "clear", needs: "none" }, true)] : [])];
  return `<h2 class="h">Other senses ${count(a)}</h2>
${rows.length ? `<table class="st"><colgroup><col><col class="c-r"><col class="c-g"><col class="c-n"><col class="c-x"></colgroup>
<thead><tr><th>Sense</th><th>Squares</th><th>Perceives as</th><th>Only a creature that</th><th></th></tr></thead><tbody>${rows.join("\n")}</tbody></table>` : `<div class="none">No other senses: it perceives with Sight and Hearing only.</div>`}
<div class="add"><button type="button" class="btn">+ Add a sense</button><span>A book sense's name (Tremorsense, Heatsight, Lesser Heatsight) fills its line.</span></div>`; };

const win = (a, others, msg) => `<div class="win"><div class="bar">Senses: ${a.name}<span aria-hidden="true">&times;</span></div>
<header class="cw-head"><h1>Senses <small>${a.name}</small></h1></header>
<div class="cw-body">${basics(a)}${others}${itself(a)}</div>
<footer class="cw-foot"><span class="msg">${msg}</span><span class="btns"><button type="button" class="btn big">Cancel</button><button type="button" class="btn big primary">Save</button></span></footer></div>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Senses window: mockup</title><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="senses.css"></head>
<body><script>document.documentElement.className = new URLSearchParams(location.search).get("theme") === "light" ? "theme-light" : "theme-dark";</script>
<datalist id="book-senses"><option>Tremorsense</option><option>Heatsight</option><option>Lesser Heatsight</option></datalist>
<div class="pg-head"><h1>The Senses window</h1><p>A mockup, two layouts. Sight, Hearing and "Gives off no heat" are the same in both; the other senses differ.</p><a href="?theme=light">Light</a><a href="?" style="margin-left:0">Dark</a></div>
<div class="cols">
<div><p class="opt"><b>A</b><span>Each sense is a line that reads like the book, with Edit and remove; one line opens at a time; a book sense is added with one click.</span></p>
<p class="state"><b>With senses</b>, Lesser Heatsight open for editing</p>${win(ORC, othersA(ORC, 1), "Editing Lesser Heatsight.")}
<p class="state"><b>No other senses</b></p>${win(NARI, othersA(NARI, -1), "")}</div>
<div><p class="opt"><b>B</b><span>Every sense is a line of fields, always editable, with a remove button; "Add a sense" adds an empty line.</span></p>
<p class="state"><b>With senses</b>, a line just added (the Name field is where the typing goes)</p>${win(ORC, othersB(ORC, true), "A sense without a name isn't saved.")}
<p class="state"><b>No other senses</b></p>${win(NARI, othersB(NARI, false), "")}</div>
</div></body></html>`;
fs.writeFileSync(path.join(here, "index.html"), html);
console.log("index.html");
