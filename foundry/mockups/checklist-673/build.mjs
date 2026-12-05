// Builds the mockups for the checklist on v0.0.673: the NPC Builder tab (npc-A, npc-B), the Folk sheet in Edit mode (folk-A, folk-B), the folk
// feature choice (feature-A, feature-B), and index.html. Mockup only: nothing here is loaded by the system.
//   node foundry/mockups/checklist-673/build.mjs
// Each page is one file (checklist.css inlined); only the fonts are read from ../../twod12/fonts (a system font stands in without them).
// The numbers: the Orc Warrior and the Human (foundry/twod12/tools/content.mjs), the presets and the CV's percentages (module/npcnumbers.mjs),
// the cards (book/cards/stage0/bestiary.json, folk.json).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const CSS = fs.readFileSync(path.join(here, "checklist.css"), "utf8");
const cards = f => JSON.parse(fs.readFileSync(path.join(root, `book/cards/stage0/${f}.json`), "utf8")).cards;
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = s => esc(s).replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1").replace(/\[\[([^\]]*)\]\]/g, "$1").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
  .replace(/\[(V|R)\] ([^;.]*)/g, (m, p, x) => `<span class="pool-${p === "V" ? "b" : "m"}">[${p}] ${x}</span>`);
const cap = s => s[0].toUpperCase() + s.slice(1);
const sg = n => (n < 0 ? "−" : "+") + Math.abs(n);
const fqKey = c => ({ "At-will": "atwill", Round: "round", Turn: "turn", Encounter: "encounter", Daily: "daily" })[c.frequency] ?? "passive";

// ---------- the Action card (the system's markup) ----------
const line = l => {
  const t = /^Tier (\d)/.exec(l.label ?? ""), cls = t ? ` st-tier t${t[1]}` : l.label === "Critical" ? " st-tier crit" : "";
  return { tier: !!cls, html: `<div class="st-l${cls}">${l.label ? `<b>${esc(l.label)}</b>` : ""}<span>${fmt(l.text)}</span></div>` };
};
const lines = body => { let out = "", open = false; for (const l of body ?? []) { const r = line(l); if (r.tier && !open) { out += `<div class="st-tiers">`; open = true; } if (!r.tier && open) { out += `</div>`; open = false; } out += r.html; } return out + (open ? "</div>" : ""); };
const grid = o => { const g = [["Distance", o.distance], ["Area", o.area], ["Target", o.target]].filter(x => x[1]).map(([k, v]) => `<span><b>${k}:</b> ${fmt(v)}</span>`).join(""); return g ? `<div class="st-grid">${g}</div>` : ""; };
const card = (c, { title = true } = {}) => `<div class="acard">${title ? `<div class="ap-title"><b>${esc(c.name)}</b><span class="ap-tcost"><i class="ap-fq fq-${fqKey(c)}" aria-hidden="true"></i>${esc(c.frequency ? `${c.frequency} · ${c.cost}` : c.cost)}</span></div>` : ""}`
  + `<div class="st-flavor">${esc(c.flavor)}</div>${(c.traits ?? []).length ? `<div class="st-traits">${c.traits.map(cap).map(esc).join(`<i class="st-dot">&middot;</i>`)}</div>` : ""}${grid(c)}${lines(c.body)}</div>`;

const page = (title, capText, width, body, script = "") => `<!DOCTYPE html>
<html lang="en" class="theme-dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title>
<style>${CSS}</style></head><body>
<p class="cap" style="max-width:${width}px"><b>${esc(title)}</b><span>${capText}</span><a href="index.html">All six</a><a href="#" id="th">Light / dark</a></p>
<div class="win" style="width:${width}px">${body}</div>
<script>
const Q = new URLSearchParams(location.search), H = document.documentElement;
if (Q.get("theme") === "light") H.className = "theme-light";
document.getElementById("th").onclick = e => { e.preventDefault(); H.className = H.className === "theme-light" ? "theme-dark" : "theme-light"; };
${script}
</script></body></html>`;

// =====================================================================================================================
// 1. The NPC Builder tab: the Orc Warrior (a Standard: Vigor 31, Resolve 19, everything else the rank's Moderate)
// =====================================================================================================================
const ORC = { name: "Orc Warrior", cv: 100, vigor: 31, resolve: 19, ad: 13, wd: 13, arms: 2, power: 2, speed: 5, at: { body: 2, mind: -1, appeal: 1, instinct: 1 }, size: 3, reach: 1, steadiness: 0 };
const AN = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
const SIZES = ["Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan", "Colossal"];
const FIGHTS = [[1, 6, "Easy"], [2, 19, "Easy"], [3, 38, "Normal"], [4, 63, "Deadly"]];   // encounterScore(n × CV 100, 4 PCs)
const ROWS = {
  health: { label: "Health", value: 50, presets: [40, 50, 63], step: 12 }, damage: { label: "Damage", value: 1, presets: ["Low", "Moderate", "High"], step: 12 },
  ad: { label: "Armor Defense", value: 13, presets: [12, 13, 14], step: 2, base: 13 }, wd: { label: "Ward Defense", value: 13, presets: [12, 13, 14], step: 2, base: 13 },
  arms: { label: "Arms Modifier", value: 2, presets: [1, 2, 3], step: 3, base: 2, signed: true }, power: { label: "Power Modifier", value: 2, presets: [1, 2, 3], step: 3, base: 2, signed: true },
  speed: { label: "Speed", value: 5, presets: [4, 5, 6], step: 5, base: 5 }
};
const RL = ["Low", "Moderate", "High"];
const orcCards = cards("bestiary").filter(c => c.npc === "Orc Warrior");
const KIND = { "Basic attack": "Basic attack", "Other Action": "Action", Reaction: "Reaction", Feature: "Feature" };
const num = (v, label, cls = "", extra = "") => `<input type="number" class="f${cls ? ` ${cls}` : ""}" value="${v}" aria-label="${esc(label)}"${extra}>`;
const opt = (l, on) => `<option${on ? " selected" : ""}>${esc(l)}</option>`;

const nbTop = `<div class="nb-top"><input type="text" class="name" value="${ORC.name}" aria-label="Name"><label>CV <input type="number" class="f cv" id="cv" value="${ORC.cv}" aria-label="Combat Value"></label></div>
<div class="nb-ln"><span class="seg" role="group" aria-label="Rank">${["Minion", "Grunt", "Standard", "Elite"].map(r => `<button type="button" aria-pressed="${r === "Standard"}">${r}</button>`).join("")}</span>
<label>Role <select aria-label="Role">${["None", "Striker", "Soldier", "Skirmisher", "Artillery", "Controller", "Leader"].map((r, i) => opt(r, !i)).join("")}</select></label></div>
<div class="nb-fights"><span class="lab">Against 4 PCs</span>${FIGHTS.map(([n, s, b]) => `<span class="ft${b === "Normal" ? " nrm" : ""}"><b>${n}</b> <i>${s}</i> ${b}</span>`).join("")}</div>`;

const cell = (k, r, i, short) => `<td class="c${i + 1}"><button type="button" class="cell" data-k="${k}" data-i="${i}" aria-pressed="${k === "damage" ? i === r.value : r.presets[i] === r.value}" aria-label="${r.label} ${RL[i]}">${k === "damage" ? (short ? r.presets[i] : r.presets[i]) : r.signed ? sg(r.presets[i]) : r.presets[i]}</button></td>`;
const rateRow = (k, dmgSpan = false) => {
  const r = ROWS[k];
  if (k === "damage" && dmgSpan) return `<tr data-row="${k}"><th>${r.label}</th><td colspan="4"><span class="dseg">${[0, 1, 2].map(i => cell(k, r, i).replace(/^<td[^>]*>|<\/td>$/g, "")).join("")}</span></td><td class="pc" data-pc="${k}"></td></tr>`;
  const fld = k === "damage" ? "" : num(r.value, r.label, "", ` data-k="${k}"`);
  return `<tr data-row="${k}"><th>${r.label}</th><td>${fld}</td>${[0, 1, 2].map(i => cell(k, r, i)).join("")}<td class="pc" data-pc="${k}"></td></tr>`;
};
const underRow = `<tr class="under"><th><span class="vig">Vigor</span></th><td>${num(ORC.vigor, "Vigor", "vg")}</td><td colspan="3"><label><span class="res">Resolve</span> ${num(ORC.resolve, "Resolve", "rs")}</label></td><td class="pc"></td></tr>`;
const rtable = (keys, heads = RL, dmgSpan = false) => `<table class="rt"><colgroup><col class="c-lab"><col class="c-fld"><col><col><col><col class="c-pct"></colgroup>
<thead><tr><th></th><th></th>${heads.map(h => `<th>${h}</th>`).join("")}<th class="pc">CV</th></tr></thead><tbody>${keys.map(k => rateRow(k, dmgSpan) + (k === "health" ? underRow : "")).join("")}</tbody></table>`;

const sum = Object.values(ORC.at).reduce((a, b) => a + b, 0);
const sizeSel = `<select aria-label="Size">${SIZES.map((n, i) => opt(n, i + 1 === ORC.size)).join("")}</select>`;
const tagAdd = `<select aria-label="Add a Tag"><option>Add a Tag</option></select>`;
const fireChip = `<span class="chip demo" style="--sc-d:#ef6a3a;--sc-l:#a63a17"><i>Fire</i><b>3</b><button type="button" class="x" aria-label="Remove Resistance Fire">&times;</button></span>`;
const none = `<span class="mu">&mdash;</span>`;
const rwAdd = lab => `<div class="rwadd">${lab ? `<span class="lab">Add</span>` : ""}<select aria-label="Damage type">${["Acid", "Bludgeon", "Cold", "Fire"].map((t, i) => opt(t, !i)).join("")}</select>${num(3, "Value")}<button type="button" class="btn">Resistance</button><button type="button" class="btn">Weakness</button><button type="button" class="btn">Immunity</button></div>`;
const acts = orcCards.map(c => `<div class="arow"><span class="cost">${c.category === "Feature" ? "" : esc(c.cost)}</span><b>${esc(c.name)}</b><span class="mu">${KIND[c.category]}${c.frequency ? ` &middot; ${c.frequency}` : ""}</span><span class="r"><button type="button" class="btn quiet">Open</button><button type="button" class="x" aria-label="Remove ${esc(c.name)}">&times;</button></span></div>`).join("");
const actions = `<h2 class="h">Actions<button type="button" class="btn aside">+ Add</button></h2>${acts}<div class="drop">Drop an Action, a Reaction or a Feature here</div>`;
const knowledge = `<h2 class="h">Knowledge</h2><dl class="rl"><div><dt>Assess</dt><dd class="as"><span class="sk"><span class="chip tag"><i>Survival</i><button type="button" class="x" aria-label="Remove Survival">&times;</button></span><label>DC ${num(13, "Survival DC")}</label></span><select aria-label="Add a skill"><option>Add a skill</option></select><span class="mu">13; 16 where it is rare</span></dd></div>
<div style="align-items:start"><dt style="padding-top:3px">Common knowledge</dt><dd><div class="ck">Orcs fight harder once they bleed.</div></dd></div></dl>`;

const formA = `${nbTop}<h2 class="h">Ratings</h2>${rtable(["health", "damage", "ad", "wd", "arms", "power", "speed"])}
<h2 class="h">Attributes and frame</h2><dl class="rl">
<div><dt>Attributes</dt><dd class="g4">${Object.entries(AN).map(([k, l]) => `<label>${l} ${num(ORC.at[k], l, "", " data-at")}</label>`).join("")}<span class="tot"><span id="sum">${sg(sum)}</span> in all</span></dd></div>
<div><dt>Frame</dt><dd class="g4"><label class="s2">Size ${sizeSel}</label><label>Reach ${num(ORC.reach, "Reach")}</label><label class="s2e">Steadiness ${num(ORC.steadiness, "Steadiness")}</label></dd></div>
<div><dt>Tags</dt><dd class="chips">${tagAdd}</dd></div></dl>
<h2 class="h">Immunity, Resistance, Weakness</h2><dl class="rl">
<div><dt>Immunity</dt><dd class="chips">${none}</dd></div><div><dt>Resistance</dt><dd class="chips">${fireChip}<span class="nodemo">${none}</span></dd></div><div><dt>Weakness</dt><dd class="chips">${none}</dd></div></dl>${rwAdd(true)}
${actions}${knowledge}`;

const formB = `${nbTop}<h2 class="h">Ratings</h2><div class="two">${rtable(["health", "damage", "speed"], ["Low", "Mod.", "High"], true)}${rtable(["ad", "wd", "arms", "power"], ["Low", "Mod.", "High"])}</div>
<h2 class="h">Attributes and frame</h2><div class="band">
${Object.values(AN).map(l => `<span class="hd">${l}</span>`).join("")}<span class="hd">In all</span><span class="sep"></span><span class="hd">Size</span><span class="hd">Reach</span><span class="hd">Steadiness</span>
${Object.entries(AN).map(([k, l]) => `<span>${num(ORC.at[k], l, "", " data-at")}</span>`).join("")}<span class="tot" id="sum">${sg(sum)}</span><span>${sizeSel}</span><span>${num(ORC.reach, "Reach")}</span><span>${num(ORC.steadiness, "Steadiness")}</span></div>
<h2 class="h">Tags, Immunity, Resistance, Weakness</h2><div class="two"><dl class="rl"><div><dt>Tags</dt><dd class="chips">${tagAdd}</dd></div><div><dt>Immunity</dt><dd class="chips">${none}</dd></div></dl>
<dl class="rl"><div><dt>Resistance</dt><dd class="chips">${fireChip}<span class="nodemo">${none}</span></dd></div><div><dt>Weakness</dt><dd class="chips">${none}</dd></div></dl></div>${rwAdd(false)}
${actions}${knowledge}`;

const pl = (dt, dd, cls = "") => `<div${cls ? ` class="${cls}"` : ""}><dt>${dt}</dt><dd>${dd}</dd></div>`;
const preview = `<header class="plate"><h1>${ORC.name}</h1><div class="pr"><b>Standard</b><span>Level 1 &middot; CV <span data-o="cv">100</span></span></div></header><div class="pg"><dl class="rl">
${pl("Health", `<b data-o="health">50</b> &middot; <span class="vig">Vigor 31</span> &middot; <span class="res">Resolve 19</span>`)}${pl("Defenses", `Armor Defense <b data-o="ad">13</b> &middot; Ward Defense <b data-o="wd">13</b>`)}
${pl("Modifiers", `Arms <b data-o="arms">+2</b> &middot; Power <b data-o="power">+2</b>`)}${pl("Attributes", Object.entries(AN).map(([k, l]) => `${l} ${sg(ORC.at[k])}`).join(" &middot; "))}
${pl("Frame", `Speed <span data-o="speed">5</span> &middot; Reach 1 &middot; Medium (3) &middot; Steadiness 0 &middot; 4 AP`)}
${pl("Common knowledge", "Orcs fight harder once they bleed.")}${pl("Assess", `Survival <b>DC 13</b> &middot; with Mind or Instinct`)}
${pl("Hurts", "no Resistance, Weakness or Immunity", "sub")}${pl("Guard", `Armor Defense 13 &middot; Ward Defense 13`, "sub")}${pl("Weak spot", "Mind DC 10", "sub")}${pl("Danger", `Cleaving Arc <span class="mu">then Hamstringing Axe, Barbed Javelin, Blood for Blood</span>`, "sub")}
</dl><h2 class="h">Actions</h2>${orcCards.map(c => card(c)).join("")}</div>`;

const NB_JS = `
const R = ${JSON.stringify(ROWS)}, val = {}; for (const k in R) val[k] = R[k].value;
const sgn = n => (n < 0 ? "−" : "+") + Math.abs(n), pc = v => (v = Math.round(v)) ? (v > 0 ? "+" : "−") + Math.abs(v) + "%" : "";
function part(k) { const r = R[k]; if (k === "damage") return 12 * (val[k] - 1); if (k === "health") { const i = r.presets.indexOf(val[k]); return i >= 0 ? 12 * (i - 1) : val[k] <= 0 ? -100 : Math.floor(12 * Math.log(val[k] / 50) / Math.log(1.25) + .5); } return r.step * (val[k] - r.base); }
function draw() { let t = 0;
  for (const k in R) { const p = part(k); t += p; document.querySelector('[data-pc="' + k + '"]').textContent = pc(p);
    document.querySelectorAll('.cell[data-k="' + k + '"]').forEach(b => b.setAttribute("aria-pressed", k === "damage" ? +b.dataset.i === val[k] : R[k].presets[+b.dataset.i] === val[k]));
    const f = document.querySelector('input[data-k="' + k + '"]'); if (f && +f.value !== val[k]) f.value = val[k];
    const o = document.querySelector('[data-o="' + k + '"]'); if (o) o.textContent = R[k].signed ? sgn(val[k]) : val[k]; }
  const cv = Math.max(0, Math.floor(100 * (1 + t / 100) / 5 + .5) * 5); document.getElementById("cv").value = cv; document.querySelector('[data-o="cv"]').textContent = cv;
  let s = 0; document.querySelectorAll("[data-at]").forEach(i => s += Math.trunc(+i.value) || 0); document.getElementById("sum").textContent = s ? sgn(s) : "0"; }
document.addEventListener("click", e => { const b = e.target.closest(".cell"); if (!b) return; val[b.dataset.k] = b.dataset.k === "damage" ? +b.dataset.i : R[b.dataset.k].presets[+b.dataset.i]; draw(); });
document.addEventListener("input", e => { const k = e.target.dataset?.k; if (k) val[k] = Math.trunc(+e.target.value) || 0; draw(); });
if (Q.has("demo")) { H.classList.add("is-demo"); Object.assign(val, { health: 63, arms: 3, speed: 7, damage: 2 }); }
draw();`;
const nbPage = (v, form, what) => page(`NPC Builder ${v}`, what, 1000, `<div class="bar">Orc Warrior<span>the sheet's Builder tab</span></div><div class="nb${v === "B" ? " nbB" : ""}"><div class="nb-form">${form}</div><div class="nb-prev">${preview}</div></div>`, NB_JS);
fs.writeFileSync(path.join(here, "npc-A.html"), nbPage("A", formA, "One grid: every line on the same names' column, a field as wide as its number. <code>?demo</code> changes a few numbers."));
fs.writeFileSync(path.join(here, "npc-B.html"), nbPage("B", formB, "Two columns of numbers, then one band of fields under their names. <code>?demo</code> changes a few numbers."));

// =====================================================================================================================
// 2. The Folk item sheet, Edit mode: the Human
// =====================================================================================================================
const folk = cards("folk"), human = folk.filter(c => c.category === "Human Feature"), dwarf = folk.filter(c => c.category === "Dwarf Feature");
const HUMAN = { name: "Human", flavor: "The most varied of the folk: no two are built alike, and they are hard to wear down and harder to predict.", vigor: 3, resolve: 2, speed: 5, reach: 1, steadiness: 0, size: 3 };
const step = (v, label) => `<span class="is-step"><button type="button" aria-label="Less ${label}">&minus;</button><span class="n">${v}</span><button type="button" aria-label="More ${label}">+</button></span>`;
const toggle = (v, id, on, off, yes, words) => v === "A"
  ? `<span class="end" style="margin-left:0"><span class="seg" role="group" aria-label="${esc(words)}"><button type="button" aria-pressed="${!on}">${off}</button><button type="button" aria-pressed="${on}">${yes}</button></span></span>`
  : `<label class="chk"><input type="checkbox"${on ? " checked" : ""}><i></i>${esc(words)}</label>`;
const folkSheet = v => {
  const tA = toggle(v, "pickTwo", true, "Fixed", "The player chooses two for +1", "The player chooses two different Attributes for +1");
  const tH = toggle(v, "pickHealth", true, "Fixed", "The player chooses the side of the bigger bonus", "The player chooses the side of the bigger bonus");
  const row = (c, i) => `<div class="is-row"><span class="is-grip" role="img" aria-label="Drag to reorder"></span><span class="bar-row${i === 1 ? " sel" : ""}"><span class="cost">${esc(c.cost)}</span><span class="nm">${esc(c.name)}</span><span class="fq"><i class="fq-encounter"></i>${esc(c.frequency)}</span></span><button type="button" class="x" aria-label="Remove ${esc(c.name)}">&times;</button></div>`;
  return `<div class="bar">Human<span>the Folk item's sheet, Edit mode</span></div>
<header class="is-plate"><div class="is-plate-top"><input type="text" class="name" value="${HUMAN.name}" aria-label="Name"><span class="kind">Folk</span><span class="act"><button type="button" class="btn on" aria-pressed="true">Done</button></span></div><input type="text" class="t" value="${esc(HUMAN.flavor)}" aria-label="Flavor"></header>
<div class="is-pg"><dl class="is-rl">
<div class="wide nx"><dt>Attributes</dt><dd class="is-e">${Object.values(AN).map(l => `<label class="fld">${l} ${num(0, l)}</label>`).join("")}</dd></div>
<div class="wide"><dt></dt><dd class="is-e">${tA}</dd></div>
<div class="wide nx"><dt>Health</dt><dd class="is-e"><label class="fld"><span class="vig">Vigor</span> ${num(HUMAN.vigor, "Vigor")}</label><label class="fld"><span class="res">Resolve</span> ${num(HUMAN.resolve, "Resolve")}</label></dd></div>
<div class="wide"><dt></dt><dd class="is-e">${tH}</dd></div>
<div><dt>Speed</dt><dd>${step(HUMAN.speed, "Speed")}</dd></div><div><dt>Reach</dt><dd>${step(HUMAN.reach, "Reach")}</dd></div>
<div><dt>Steadiness</dt><dd>${num(HUMAN.steadiness, "Steadiness")}</dd></div><div><dt>Size</dt><dd>${step(HUMAN.size, "Size")} <span class="mu">Medium</span></dd></div></dl></div>
<nav class="is-tabs">${["Features", "Folk Arts", "Description", "Rules"].map((t, i) => `<span class="is-tab${i ? "" : " on"}">${t}</span>`).join("")}</nav>
<div class="is-pane"><div>${human.map(row).join("")}</div><div class="is-detail"><div class="is-dh"><button type="button" class="btn quiet">Open its sheet</button></div>${card(human[1])}</div></div>`;
};
const FOLK_JS = `document.querySelectorAll(".seg").forEach(s => s.addEventListener("click", e => { const b = e.target.closest("button"); if (b) s.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); }));`;
fs.writeFileSync(path.join(here, "folk-A.html"), page("Folk sheet A", "Each choice a two-cell switch, the chosen cell filled; a number field as wide as its number.", 680, folkSheet("A"), FOLK_JS));
fs.writeFileSync(path.join(here, "folk-B.html"), page("Folk sheet B", "Each choice a square that is checked, with its words; a number field as wide as its number.", 680, folkSheet("B"), FOLK_JS));

// =====================================================================================================================
// 3. The folk feature choice: the Dwarf in the Folk window
// =====================================================================================================================
const costOf = c => c.cost;
const head = `<div class="bar">Folk: Dwarf<span>the Folk window (pick window)</span></div><header class="cw-head"><h1>Dwarf <small>Folk</small></h1><div class="cw-stats">${[["Speed", 4], ["Reach", 1], ["Size", "Medium (3)"], ["Steadiness", 1], ["Health", "Vigor +4, Resolve +1"]].map(([k, x]) => `<span>${k}<b>${x}</b></span>`).join("")}</div></header>`;
const granted = `<h2 class="h">Attributes <small>Granted</small></h2><div class="cw-grant"><span><b>Body</b> +1</span><span><b>Mind</b> +1</span><span><b>Appeal</b> −1</span><span><b>Instinct</b> +1</span></div>
<h2 class="h">Health <small>Granted</small></h2><div class="cw-grant"><span><b class="vig">Vigor</b> +4</span><span><b class="res">Resolve</b> +1</span></div>`;
const grants = `<h2 class="h">What it grants <small>Granted</small></h2><div class="cw-grant"><span><b>Speed</b> 4</span><span><b>Reach</b> 1</span><span><b>Size</b> Medium (3)</span><span><b>Steadiness</b> 1</span></div>`;
const featHead = `<h2 class="h">Folk feature <small id="pill">1 / 1</small></h2><p class="cw-sub">Choose one. During Stage 0 it can be changed on a Rest (Build tab, Swap on a Rest).</p>`;
const foot = `<footer class="cw-foot"><span class="msg" id="msg"></span><span class="btns"><button type="button" class="btn big">Cancel</button><button type="button" class="btn big primary" id="ok">Add Dwarf to sheet</button></span></footer>`;
const gist = c => fmt((c.body.find(l => l.label === "Effect" || l.label === "Passive") ?? c.body[0]).text.replace(/\*\*/g, ""));
const featA = `<div class="ff3" role="group" aria-label="Folk feature">${dwarf.map((c, i) => `<button type="button" class="ffc" data-n="${esc(c.name)}" aria-pressed="${i === 0}"><span class="pick"><i class="mark"></i><span class="w"></span></span>${card(c)}</button>`).join("")}</div>`;
const featB = `<div class="ffl" role="group" aria-label="Folk feature">${dwarf.map((c, i) => `<button type="button" class="ffr" data-n="${esc(c.name)}" aria-pressed="${i === 0}"><i class="mark"></i><span class="cost">${esc(costOf(c))}</span><span class="nm">${esc(c.name)}</span><span class="gist">${gist(c)}</span>${c.frequency ? `<span class="fq"><i class="fq-encounter"></i>${esc(c.frequency)}</span>` : ""}</button><div class="ffo">${card(c, { title: false })}</div>`).join("")}</div>`;
const FEAT_JS = `
const B = [...document.querySelectorAll(".ffc, .ffr")];
function draw() { const on = B.find(b => b.getAttribute("aria-pressed") === "true");
  B.forEach(b => { const w = b.querySelector(".w"); if (w) w.textContent = b === on ? "Chosen" : "Choose"; });
  document.getElementById("pill").textContent = (on ? 1 : 0) + " / 1"; document.getElementById("msg").textContent = on ? "Folk feature: " + on.dataset.n + "." : "Choose a folk feature.";
  const ok = document.getElementById("ok"); ok.disabled = !on; ok.style.opacity = on ? 1 : .45; }
B.forEach(b => b.addEventListener("click", () => { B.forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); }));
if (Q.has("none")) B.forEach(x => x.setAttribute("aria-pressed", "false"));
if (Q.has("pick")) B.forEach((x, i) => x.setAttribute("aria-pressed", i === +Q.get("pick")));
draw();`;
fs.writeFileSync(path.join(here, "feature-A.html"), page("Folk feature A", "The three cards side by side; a click on a card chooses it. <code>?none</code>: nothing chosen yet.", 880, `${head}<div class="cw-body">${granted}${featHead}${featA}${grants}</div>${foot}`, FEAT_JS));
fs.writeFileSync(path.join(here, "feature-B.html"), page("Folk feature B", "Three rows, each with its first line; a click chooses a row and unfolds its card. <code>?none</code>, <code>?pick=2</code>.", 600, `${head}<div class="cw-body">${granted}${featHead}${featB}${grants}</div>${foot}`, FEAT_JS));

// ---------- the index ----------
fs.writeFileSync(path.join(here, "index.html"), `<!DOCTYPE html><html lang="en" class="theme-dark"><head><meta charset="utf-8"><title>The checklist on v0.0.673: three surfaces</title><style>${CSS}</style></head><body><div class="idx">
<h1>The checklist on v0.0.673: three surfaces, two variations each</h1><p class="mu">Mockups only; nothing is applied to the system. Each page has a Light / dark link at its top right (or <code>?theme=light</code>). The decisions asked: <a href="brief.md">brief.md</a>.</p>
<h2>1. The NPC Builder tab (the Orc Warrior)</h2><ul><li><a href="npc-A.html">A, one grid</a>: every line on the same names' column; a rating a line. (<a href="npc-A.html?demo">with a few numbers changed</a>)</li><li><a href="npc-B.html">B, two columns and a band</a>: the ratings in two columns, the Attributes and the frame as one line of fields under their names. (<a href="npc-B.html?demo">with a few numbers changed</a>)</li></ul>
<h2>2. The Folk sheet in Edit mode (the Human)</h2><ul><li><a href="folk-A.html">A, a two-cell switch</a> for each choice.</li><li><a href="folk-B.html">B, a checked square</a> with its words.</li></ul>
<h2>3. The folk feature choice (the Dwarf)</h2><ul><li><a href="feature-A.html">A, three cards side by side</a>. (<a href="feature-A.html?none">nothing chosen yet</a>)</li><li><a href="feature-B.html">B, three rows, the chosen one unfolded</a>. (<a href="feature-B.html?none">nothing chosen yet</a>)</li></ul>
</div></body></html>`);
console.log("built");
