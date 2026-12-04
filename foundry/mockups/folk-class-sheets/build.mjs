// Builds the merged mockups (folk, folk-human, class), the four earlier variations (folk-A, folk-B, class-A, class-B) and index.html. Mockup only: nothing here is loaded by the system.
// The Paladin's cards are read from book/cards/stage0/paladin.json; the folk features are copied from book/rules-src/11-folk.md.
// node foundry/mockups/folk-class-sheets/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const pal = JSON.parse(fs.readFileSync(path.join(root, "book/cards/stage0/paladin.json"), "utf8")).cards;
const P = n => pal.find(c => c.name === n);

// the damage types' colors are the system's (module/config.mjs subtypeColors / subtypeInk), set inline as the system does
const DT = { Ho: ["#e0a83a", "#8a5a08"] };
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fmt = s => esc(s)
  .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1").replace(/\[\[([^\]]*)\]\]/g, "$1")
  .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
  .replace(/\[(V|R)\] ((?:\d+\[W\]|\[Mod\]|\d+d\d+!?s?|\+|\s)+?)(?=\s(?:Ho\b|\+ your)|[;.,]|$)/g, (m, p, x) => `<span class="pool-${p === "V" ? "b" : "m"}">[${p}] ${x}</span>`)
  .replace(/ (Ho)\b/g, (m, k) => ` <span class="dcode" style="--sc-d:${DT[k][0]};--sc-l:${DT[k][1]}">${k}</span>`);
const cap = s => s[0].toUpperCase() + s.slice(1);
const fqKey = c => ({ "At-will": "atwill", Round: "round", Turn: "turn", Encounter: "encounter", Daily: "daily" })[c.frequency] ?? "passive";
const costLine = c => c.frequency ? `${c.frequency} · ${c.cost}` : c.cost;

const line = l => {
  const t = /^Tier (\d)/.exec(l.label);
  const cls = t ? ` st-tier t${l.label.includes(" or ") ? 2 : t[1]}` : l.label === "Critical" ? " st-tier crit" : "";
  return { tier: !!cls, html: `<div class="st-l${cls}">${l.label ? `<b>${esc(l.label)}</b>` : ""}<span>${fmt(l.text)}</span></div>` };
};
const lines = body => {   // consecutive Tier lines go into one ruled block, as the system draws them
  let out = "", open = false;
  for (const l of body ?? []) { const r = line(l); if (r.tier && !open) { out += `<div class="st-tiers">`; open = true; } if (!r.tier && open) { out += `</div>`; open = false; } out += r.html; }
  return out + (open ? "</div>" : "");
};
const grid = o => { const g = [["Distance", o.distance], ["Area", o.area], ["Target", o.target]].filter(x => x[1]).map(([k, v]) => `<span><b>${k}:</b> ${fmt(v)}</span>`).join(""); return g ? `<div class="st-grid">${g}</div>` : ""; };
// the Action card's body in the system's own markup (.twod12.acard.d2.st): Flavor, traits, Distance / Target, labeled lines, a block a Version
const card = (c, { title = false } = {}) => {
  const rank = c.foundry?.automation;
  const traits = (c.traits ?? []).map(cap).join(`<i class="st-dot">·</i>`);
  const tr = traits || rank ? `<div class="st-traits">${traits}${rank ? `<span class="st-auto rk-${rank}"><i></i>${cap(rank)}</span>` : ""}</div>` : "";
  const blocks = (c.blocks ?? []).map(b => `<div class="st-b"><div class="st-bh"><span>${esc(b.heading)}</span></div>${(b.traits ?? []).length ? `<div class="st-traits">${b.traits.map(cap).join(`<i class="st-dot">·</i>`)}</div>` : ""}${grid(b)}${lines(b.body)}</div>`).join("");
  return `<div class="twod12 acard d2 st">${title ? `<div class="ap-title"><b>${esc(c.name)}</b><span class="ap-tcost"><i class="ap-fq fq-${fqKey(c)}" aria-hidden="true"></i>${esc(costLine(c))}</span></div>` : ""}<div class="st-flavor">${esc(c.flavor)}</div>${tr}${grid(c)}${lines(c.body)}${blocks}${c.tbd ? `<p class="warn"><b>${esc(c.tbd[0])}</b> ${esc(c.tbd[1])}</p>` : ""}</div>`;
};
// an Action as one bar (cost, name, the Frequency as a small square beside its word); the card opens under it
const bar = (c, { open = false, gist = "" } = {}) => `<details${open ? " open" : ""}><summary class="abar fq-${fqKey(c)}"><span class="chev" aria-hidden="true">&#9656;</span><span class="cost">${esc(c.cost)}</span><span class="nm">${esc(c.name)}</span><span class="gist">${esc(gist)}</span>${c.frequency ? `<span class="fq"><i></i>${esc(c.frequency)}</span>` : `<span class="fq"></span>`}</summary>${card(c)}</details>`;

// ---------- the folk (book/rules-src/11-folk.md) ----------
const DWARF = {
  name: "Dwarf", owner: "Drak", lead: "Broad, dense and close to the ground: slow to move, and slower to be moved.",
  attrs: { Body: 1, Mind: 1, Instinct: 1, Appeal: -1 }, vigor: 4, resolve: 1, speed: 4, reach: 1, steady: 1, size: "Medium (3)", chosen: 1,
  arts: "Dim-light Sight is on the Dwarf's list.",
  features: [
    { name: "Stone Blood", frequency: "Encounter", cost: "0R", flavor: "You bleed slower than they expect.", gist: "When you become Bloodied, you gain Guard.", target: "You",
      body: [{ label: "Trigger", text: "You become Bloodied." }, { label: "Effect", text: "You gain Guard 6." }] },
    { name: "Rooted Line", frequency: "Encounter", cost: "0R", flavor: "Where you stand, the line holds.", gist: "When you or an ally within your Reach would be moved by force, all of you are harder to move for a round.", target: "You and each ally within your Reach",
      body: [{ label: "Interrupt", text: "A target would be moved by Forced Movement." }, { label: "Effect", text: "Each target's Steadiness increases by 2 (1 round)." }] },
    { name: "Stone-Sense", cost: "Passive", flavor: "The ground tells you who walks on it.", gist: "You feel the creatures that stand on the ground near you, even the ones you can't see.",
      body: [{ label: "Passive", text: "You have **Lesser Tremorsense (4 sq.):** you perceive creatures within 4 squares as Obscured, if they are on your ground and no thick wall is between you. Like every sense, it never ends Hide." }] }
  ]
};
const HUMAN = {
  name: "Human", owner: "Mark", lead: "The most varied of the folk: no two are built alike, and they are hard to wear down and harder to predict.",
  speed: 5, reach: 1, steady: 0, size: "Medium (3)", chosen: 1,
  arts: "No Art is named for the Human yet.",
  features: [
    { name: "Quick Study", frequency: "Encounter", cost: "0 AP", flavor: "You've seen enough of their kind to know where it gives.", gist: "You Assess a creature for no AP; on a Tier 2 or 3, your next roll against it uses its lowest Defense.",
      body: [{ label: "Effect", text: "You Assess one creature. On a Tier 2 or 3, your next Action this turn that rolls against that creature rolls against the lowest of its Defenses instead (its Armor Defense, its Ward Defense and its four Attribute DCs)." }],
      tbd: ["Quick Study can't be used yet.", "Assess is a new Basic Action (At-will, 1 AP); it enters Chapter 6 together with Foundry."] },
    { name: "Push Through", frequency: "Encounter", cost: "0R", flavor: "You've been tired, scared and hurt before. You kept going then, too.", gist: "A short Daunted, Dazed 1, Exhausted 1 or Slowed 1 never lands on you.", target: "You",
      body: [{ label: "Interrupt", text: "You would gain Daunted, Dazed 1, Exhausted 1 or Slowed 1, and it would last 1 round at most: until the end of a turn, for 1 round, or with no duration of its own (Dazed, a card's Slowed)." }, { label: "Effect", text: "You don't gain that condition. If you would gain several of them at once, choose one." }] },
    { name: "Never the Same Way Twice", frequency: "Encounter", cost: "0 AP", flavor: "You never do it the way they expect.", gist: "Your next Action triggers no enemy's Reaction.",
      body: [{ label: "Effect", text: "Your next Action this turn doesn't trigger enemies' Reactions." }] }
  ]
};
const sg = n => (n > 0 ? "+" : n < 0 ? "&minus;" : "") + Math.abs(n);

// ---------- the page ----------
const page = (file, title, w, note, body) => `<!doctype html>
<html lang="en" class="theme-dark twod12-type">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="../../twod12/styles/tokens.css">
<link rel="stylesheet" href="../../twod12/styles/primitives.css">
<link rel="stylesheet" href="../../twod12/styles/items-dialogs.css">
<link rel="stylesheet" href="sheets.css">
</head>
<body style="--w:${w}px">
<div class="mk"><span><b>${title}</b> ${note}</span><nav><a href="index.html">All</a><button type="button" id="theme">Light</button></nav></div>
${body}
<script>
// mockup only: the theme switch, the Edit switch, tabs and the lists that show one detail
const H = document.documentElement, T = document.getElementById("theme");
const setTheme = l => { H.classList.toggle("theme-light", l); H.classList.toggle("theme-dark", !l); T.textContent = l ? "Dark" : "Light"; };
setTheme(new URLSearchParams(location.search).get("theme") === "light");
T.onclick = () => setTheme(!H.classList.contains("theme-light"));
for (const b of document.querySelectorAll("[data-edit]")) b.onclick = () => { const on = b.closest(".win").classList.toggle("editing"); b.setAttribute("aria-pressed", on); b.textContent = on ? "Done" : "Edit"; };
for (const g of document.querySelectorAll("[data-group]")) for (const b of g.querySelectorAll("[data-show]")) b.onclick = () => {
  for (const x of g.querySelectorAll("[data-show]")) { x.setAttribute("aria-selected", x === b); x.classList.toggle("sel", x === b); }
  for (const p of document.querySelectorAll('[data-of="' + g.dataset.group + '"]')) p.classList.toggle("on", p.dataset.id === b.dataset.show);
};
for (const s of document.querySelectorAll(".seg")) for (const b of s.children) b.onclick = () => {
  if (s.dataset.max) { const on = [...s.children].filter(x => x.getAttribute("aria-pressed") === "true"); if (b.getAttribute("aria-pressed") === "true") b.setAttribute("aria-pressed", "false"); else if (on.length < +s.dataset.max) b.setAttribute("aria-pressed", "true"); return; }
  for (const x of s.children) x.setAttribute("aria-pressed", x === b);
};
const tab = new URLSearchParams(location.search).get("tab"); if (tab) document.querySelector('[data-show="' + tab + '"]')?.click();
if (new URLSearchParams(location.search).get("edit")) document.querySelector("[data-edit]")?.click();
</script>
</body>
</html>
`;
const winbar = t => `<div class="win-bar"><span>${t}</span><button type="button" aria-label="Close">&times;</button></div>`;
const step = v => `<span class="step"><button type="button" aria-label="Less">&minus;</button><span class="n">${v}</span><button type="button" aria-label="More">+</button></span>`;
const seg = (opts, on, max) => `<span class="seg"${max ? ` data-max="${max}"` : ""}>${opts.map(o => `<button type="button" aria-pressed="${[].concat(on).includes(o)}">${o}</button>`).join("")}</span>`;
const artsBlock = f => `<p class="tbd"><b>To be decided.</b> The folk Art lists are not written yet. Each folk will have three or four Arts of its own; a character can pick one at an Art level in place of a skill's Art. ${f.arts}</p>
<div class="slot"><b>Level 3</b><span>an Art, from a skill's list or this folk's</span><span class="r">no list yet</span></div>
<div class="slot"><b>Level 7</b><span>an Art</span><span class="r">no list yet</span></div>
<div class="slot"><b>Level 11</b><span>an Art</span><span class="r">no list yet</span></div>
<div class="slot"><b>Level 15</b><span>an Art</span><span class="r">no list yet</span></div>`;

// ---------- Folk A: the Dwarf, one printed page ----------
const folkA = f => {
  const attrs = Object.entries(f.attrs).map(([k, v]) => `${k} ${sg(v)}`).join(", ");
  const attrEdit = Object.entries(f.attrs).map(([k, v]) => `<label class="fld">${k} <input class="in" type="number" value="${v}"></label>`).join("");
  const feats = f.features.map((c, i) => `<div class="fcard fq-${fqKey(c)}${i === f.chosen ? " chosen" : ""}">
  <div class="fbar${c.frequency ? "" : " plain"}"${c.frequency ? "" : ` style="background:var(--ui-band)"`}><span class="nm">${esc(c.name)}</span><span class="fc">${esc(costLine(c))}</span></div>
  ${card(c)}
  <div class="pickline">${i === f.chosen ? `<span><i class="mark"></i><b>${f.owner}'s feature.</b> Stage 0: it can be changed on a Rest.</span>` : `<span>Not chosen.</span><button type="button" class="btn quiet">Choose on a Rest&hellip;</button>`}</div>
</div>`).join("\n");
  return `<div class="win">
${winbar(`${f.name} (${f.owner}'s folk)`)}
<div class="plate"><div class="plate-top"><h1>${f.name}</h1><span class="kind">Folk</span><span class="act"><button type="button" class="btn" data-edit aria-pressed="false">Edit</button></span></div>
<p class="lead only-view">${f.lead}</p><p class="only-edit" style="margin:5px 0 0"><input class="in txt" type="text" value="${f.lead}" aria-label="Description"></p></div>
<div class="pg">
<dl class="rl two" style="margin-top:6px">
  <div class="wide"><dt>Attributes</dt><dd><span class="v">${attrs}</span><span class="e">${attrEdit}<label class="fld"><input type="checkbox"> the player chooses two for +1</label></span></dd></div>
  <div class="wide"><dt>Health</dt><dd><span class="v"><span class="vig">Vigor +${f.vigor}</span>, <span class="res">Resolve +${f.resolve}</span></span><span class="e"><label class="fld"><span class="vig">Vigor</span> <input class="in" type="number" value="${f.vigor}"></label><label class="fld"><span class="res">Resolve</span> <input class="in" type="number" value="${f.resolve}"></label><label class="fld"><input type="checkbox"> the player chooses the side of the bigger bonus</label></span></dd></div>
  <div><dt>Speed</dt><dd><span class="v">${f.speed} <small>+ the class's Speed Modifier</small></span><span class="e">${step(f.speed)}</span></dd></div>
  <div><dt>Reach</dt><dd><span class="v">${f.reach}</span><span class="e">${step(f.reach)}</span></dd></div>
  <div><dt>Steadiness</dt><dd><span class="v">${f.steady}</span><span class="e">${seg(["0", "1", "2"], String(f.steady))}</span></dd></div>
  <div><dt>Size</dt><dd><span class="v">${f.size}</span><span class="e">${step(3)}</span></dd></div>
</dl>
<p class="sum">Every folk: +2 to the Attributes in all, +5 to Health. This folk: +2 and +5.</p>

<h2>Folk features <span class="aside">the character has one of the three</span></h2>
<p class="note">Changed on a Rest only during Stage 0 (levels 1 to 3). <b>Permanent from Stage 1.</b></p>
${feats}
<div class="drop only-edit">Drop a Feature or an Action here to make it one of the three</div>

<h2>Folk Arts <span class="aside">levels 3, 7, 11 and 15</span></h2>
${artsBlock(f)}
</div>
</div>

<p class="fig"><b>Choose on a Rest&hellip;</b> opens the system's pick window (never a Foundry dialog). During Stage 0 only; from Stage 1 the button is gone.</p>
<div class="application pickwin pwin"><div class="window-content">
<div class="cw-head"><h1>${f.owner}'s folk feature</h1><p>${f.name} &middot; choose one. You can change it on a Rest until Stage 1.</p></div>
<div class="cw-body"><div class="pw-choices">
${f.features.map((c, i) => `<button type="button" class="pw-opt${i === f.chosen ? " good" : ""}"><span class="pw-obody"><span class="pw-otitle">${esc(c.name)}</span><span class="pw-osub">${esc(costLine(c))}. ${esc(c.gist)}</span></span>${i === f.chosen ? `<span class="pw-otag">Yours now</span>` : ""}</button>`).join("\n")}
</div></div>
<div class="cw-foot"><button type="button" class="btn quiet">Cancel</button></div>
</div></div>`;
};

// ---------- Folk B: the Human, a fixed header of numbers and tabs ----------
const folkB = f => `<div class="win">
${winbar(`${f.name} (${f.owner}'s folk)`)}
<div class="plate"><div class="plate-top"><h1>${f.name}</h1><span class="kind">Folk</span></div><p class="lead">${f.lead}</p></div>
<div class="cells" style="--n:6">
  <div><span>Attributes</span><b>+1, +1 <small>chosen</small></b></div>
  <div><span>Health</span><b>+3, +2 <small>chosen</small></b></div>
  <div><span>Speed</span><b>${f.speed}</b></div>
  <div><span>Reach</span><b>${f.reach}</b></div>
  <div><span>Steadiness</span><b>${f.steady}</b></div>
  <div><span>Size</span><b>Medium <small>(3)</small></b></div>
</div>
<div class="hline"><span><b>${f.owner}'s Attributes</b></span>${seg(["Body", "Mind", "Appeal", "Instinct"], ["Body", "Instinct"], 2)}<span class="r">+1 to two different Attributes</span></div>
<div class="hline"><span><b>${f.owner}'s Health</b></span>${seg(["Vigor +3, Resolve +2", "Vigor +2, Resolve +3"], "Vigor +3, Resolve +2")}<span class="r">chosen at the build; never changed later</span></div>
<div class="tabs" role="tablist" data-group="tab">
  <button type="button" role="tab" data-show="features" aria-selected="true">Features</button>
  <button type="button" role="tab" data-show="arts" aria-selected="false">Folk Arts</button>
  <button type="button" role="tab" data-show="numbers" aria-selected="false">Numbers</button>
  <button type="button" role="tab" data-show="notes" aria-selected="false">Description</button>
</div>

<div class="pane on" data-of="tab" data-id="features">
<div class="cols" style="--left:300px">
  <div class="left" data-group="feat">
    <div class="cap">One of three. Stage 0: changed on a Rest. Stage 1 on: permanent.</div>
    ${f.features.map((c, i) => `<button type="button" class="abar row fq-${fqKey(c)}${i === f.chosen ? " sel" : ""}" data-show="f${i}" aria-selected="${i === f.chosen}"><span class="cost">${esc(c.cost)}</span><span class="nm">${i === f.chosen ? `<i class="mark" aria-label="Chosen"></i>` : ""}${esc(c.name)}</span>${c.frequency ? `<span class="fq"><i></i>${esc(c.frequency)}</span>` : ""}</button>`).join("\n    ")}
    <p class="note"><i class="mark"></i>${f.owner}'s feature</p>
  </div>
  <div>
    ${f.features.map((c, i) => `<div class="detail${i === f.chosen ? " on" : ""}" data-of="feat" data-id="f${i}">
      <div class="dh"><span style="color:var(--ui-mute)">${i === f.chosen ? "Chosen at the build." : "Not chosen."}</span>${i === f.chosen ? `<span class="state"><i class="mark"></i>${f.owner}'s feature</span>` : `<button type="button" class="btn">Take this one on a Rest&hellip;</button>`}</div>
      ${card(c, { title: true })}
    </div>`).join("\n    ")}
  </div>
</div>
</div>

<div class="pane" data-of="tab" data-id="arts">
<h2>Folk Arts <span class="aside">levels 3, 7, 11 and 15</span></h2>
${artsBlock(f)}
</div>

<div class="pane" data-of="tab" data-id="numbers">
<h2>The folk's fixed line <span class="aside">the same for every member of the folk</span></h2>
<dl class="rl">
  <div><dt>Attributes</dt><dd>${["Body", "Mind", "Appeal", "Instinct"].map(k => `<label class="fld">${k} <input class="in" type="number" value="0"></label>`).join(" ")}</dd></div>
  <div><dt></dt><dd><label class="fld"><input type="checkbox" checked> The player chooses two different Attributes for +1</label></dd></div>
  <div><dt>Health</dt><dd><label class="fld"><span class="vig">Vigor</span> <input class="in" type="number" value="3"></label> <label class="fld"><span class="res">Resolve</span> <input class="in" type="number" value="2"></label></dd></div>
  <div><dt></dt><dd><label class="fld"><input type="checkbox" checked> The player chooses the side of the bigger bonus</label></dd></div>
  <div><dt>Speed</dt><dd>${step(f.speed)}</dd></div>
  <div><dt>Reach</dt><dd>${step(f.reach)}</dd></div>
  <div><dt>Steadiness</dt><dd>${seg(["0", "1", "2"], String(f.steady))}</dd></div>
  <div><dt>Size</dt><dd>${step(3)} <small>Medium</small></dd></div>
</dl>
<p class="sum">Every folk: +2 to the Attributes in all, +5 to Health. This folk: +2 and +5.</p>
<h2>Its three features</h2>
${f.features.map(c => `<div class="slot"><b>${esc(c.name)}</b><span>${esc(costLine(c))}</span><span class="r"><button type="button" class="btn quiet" aria-label="Remove ${esc(c.name)}">Remove</button></span></div>`).join("\n")}
<div class="drop">Drop a Feature or an Action here (three in all)</div>
</div>

<div class="pane" data-of="tab" data-id="notes">
<h2>Description</h2>
<p><input class="in txt" type="text" value="${f.lead}" aria-label="The one-line description"></p>
<p class="note">One line, shown under the folk's name here and in the folk's pick window. Upbringing, lore and culture are not the folk's: they belong to the skills, Knowledge and Skill Talents.</p>
</div>
</div>`;

// ---------- the Paladin (book/rules-src/12-paladin.md, 05-characters.md) ----------
const GIST = {
  "Binding Light": "A weapon blow with holy light that roots the foe where it stands.",
  "Lay On Hands": "You step to an ally and give them Guard; at 2 AP they also use a Rally Point.",
  "Shield of Faith": "When the foe you Judged would hit an ally with a Strike, the ally takes half and the foe is Taunted by you.",
  "Rebuke": "When a foe near you moves, a flash of holy light burns it and weakens its next blow.",
  "Bulwark of Faith": "When a blow is about to land on an ally, they gain a large Guard first, and you slide them 1 square after.",
  "Consecrated Ground": "Holy ground that is Difficult Terrain for foes and gives your side Guard, for 3 rounds.",
  "Word of Radiance": "Light around you that burns the foes near you and pushes them back.",
  "Kindled Wrath": "Your Escalation hook."
};
const bars = (names, open) => names.map(n => bar(P(n), { gist: GIST[n] ?? "", open: n === open })).join("\n");
const INTRO = "You stand in front so the others can stand back. The Paladin is a holy warrior who judges a foe before their god, shields the allies near them, and, when the fight has built long enough, brings all of it down in one blow.";
const stageTable = (edit = false) => {
  const nw = `<td class="nw">not written</td>`;
  const hp = v => edit ? `<td class="now"><input class="in" type="number" value="${v}"></td><td class="nw">+ <input class="in" type="number" value="" placeholder="?"></td><td class="nw">+ <input class="in" type="number" value="" placeholder="?"></td><td class="nw">+ <input class="in" type="number" value="" placeholder="?"></td>` : `<td class="now"><b>${v}</b></td>${nw}${nw}${nw}`;
  return `<table class="st"><thead><tr><th></th><th>Stage 0<small>levels 1 to 3</small></th><th>Stage 1<small>levels 4 to 7</small></th><th>Stage 2<small>levels 8 to 11</small></th><th>Stage 3<small>levels 12 to 15</small></th></tr></thead><tbody>
<tr><th>Modifiers</th><td class="now"><b>+2</b> and <b>+1</b></td><td>+1 to Arms or Power</td><td>&mdash;</td><td>+1 to Arms and Power</td></tr>
<tr><th>Health, high</th>${hp(30)}</tr>
<tr><th>Health, low</th>${hp(15)}</tr>
<tr><th>Rally Points</th><td class="now"><b>7</b> <small>(Rally 6 + 1)</small></td><td>8</td><td>9</td><td>10</td></tr>
<tr><th>Class upgrades</th><td class="now">&mdash;</td><td>choose 2 at level 4</td><td>choose 2 at level 8</td><td>choose 2 at level 12</td></tr>
<tr><th>Stage increases</th><td class="now">&mdash;</td><td>+1 to two Attributes</td><td>&mdash;</td><td>+1 to two Attributes</td></tr>
</tbody></table>`;
};
const STAGE_NOTES = `<p class="note"><b>Stage increases.</b> At Stage 1 and again at Stage 3 the player chooses two different Attributes, +1 each, for good. They count only on that Attribute's Saves, its Attribute Actions (Shove, Trip) and its Attribute DC, never on a Check; an Attribute with them is never above +4. Written beside the Attribute: <b>Body +2 (+3)</b>.</p>
<p class="note"><b>Modifiers.</b> The player chooses which value is the Arms Modifier and which the Power Modifier; the Signature Modifier is the higher. A Modifier is never above +4. The order can be swapped on a Rest during Stage 0; from Stage 1 the order and the Modifier raised at Stage 1 are permanent.</p>`;
const slot = (name, what, state) => `<div class="slot"><b>${name}</b><span>${what}</span><span class="r">${state}</span></div>`;
const L1 = open => `<p class="grp"><b>Features</b> every Paladin has these four</p>
${bars(["Judge", "Smite", "Sworn Blade", "Drawing Light"], open)}
<p class="grp"><b>Hallmark Action</b> choose one <span class="r">Quick build: Binding Light</span></p>
${bars(["Binding Light", "Lay On Hands"])}
<p class="grp"><b>Hallmark Reaction</b> choose one <span class="r">Quick build: Shield of Faith</span></p>
${bars(["Shield of Faith", "Rebuke"])}
<p class="grp"><b>From the rules every class shares</b></p>
${slot("Skill Talent", "one, from the Skill Talents", "any class")}
${slot("Skills", "3 skill points and two Knowledge subjects", "any class")}`;
const L2 = `<p class="grp"><b>Escalation hook</b> granted</p>
${bars(["Kindled Wrath"])}
<p class="grp"><b>Encounter Pick</b> choose one <span class="r">Quick build: Bulwark of Faith</span></p>
${bars(["Bulwark of Faith", "Consecrated Ground", "Word of Radiance"])}
<p class="grp"><b>From the rules every class shares</b></p>
${slot("Talent", "one", "empty: the Talents are set aside")}`;
const L3 = `<p class="note">The Paladin gives no card at this level.</p>
<p class="grp"><b>From the rules every class shares</b></p>
${slot("Skill Talent", "one, from the Skill Talents", "any class")}
${slot("Skill point", "one", "any class")}
${slot("Art", "one, from a skill's list or the folk's list. The class has no Art list.", "lists not written")}`;
const L4 = `<p class="tbd"><b>Not written yet.</b> Level 4 brings the Apex, two class upgrades, a Talent and the numbers of Stage 1.</p>
${slot("Apex", "the class's Escalation ability, chosen here", "not written")}
${slot("Class upgrades", "choose two from the class's list. Each changes one of the class's own cards; some are spent with Surge.", "list not written")}
${slot("Talent", "one", "empty: the Talents are set aside")}
${slot("Stage 1", "+1 to the Arms or the Power Modifier, the Health steps, Rally Points 8", "Health steps not written")}
${slot("Stage increases", "+1 to two different Attributes", "the player's choice")}`;
const laterLevel = n => {
  const r = [];
  if (n === 8 || n === 12) r.push(slot("Class upgrades", "choose two from the class's list", "list not written"));
  r.push(n % 2 ? slot("Skill Talent", "one, from the Skill Talents", "any class") : slot("Talent", "one", "empty: the Talents are set aside"));
  if (n % 2) r.push(slot("Skill point", "one", "any class"));
  if ([7, 11, 15].includes(n)) r.push(slot("Art", "one, from a skill's list or the folk's list", "lists not written"));
  if (n === 8) r.push(slot("Stage 2", "the Health steps, Rally Points 9", "Health steps not written"));
  if (n === 12) { r.push(slot("Stage 3", "+1 to the Arms and the Power Modifiers, the Health steps, Rally Points 10", "Health steps not written")); r.push(slot("Stage increases", "+1 to two different Attributes", "the player's choice")); }
  return `<p class="tbd"><b>Not written yet.</b> The Paladin's own entry for level ${n} comes after Stage 0.</p><p class="grp"><b>From the rules every class shares</b></p>${r.join("\n")}`;
};
const SWAP = `<p class="note"><b>On a Rest</b> the player can change the Hallmark Action, the Hallmark Reaction, the Picks and the Talents. The class's Attribute choices can't be changed.</p>`;

// ---------- Class A: one printed page ----------
const classA = () => `<div class="win">
${winbar("Paladin")}
<div class="plate"><div class="plate-top"><h1>Paladin</h1><span class="kind">Class</span><span class="act"><button type="button" class="btn" data-edit aria-pressed="false">Edit</button></span></div>
<p class="lead only-view">${INTRO}</p><p class="only-edit" style="margin:5px 0 0"><input class="in txt" type="text" value="${INTRO}" aria-label="Flavor"></p></div>
<div class="pg">
<h2>The Paladin at a glance</h2>
<dl class="rl">
  <div><dt>Attributes</dt><dd><span class="v">Body or Appeal +1, Mind or Instinct +1 <small>the two must differ; never changed later</small></span><span class="e"><span class="fld">first ${seg(["Body", "Mind", "Appeal", "Instinct"], ["Body", "Appeal"], 2)}</span><span class="fld">second ${seg(["Body", "Mind", "Appeal", "Instinct"], ["Mind", "Instinct"], 2)}</span></span></dd></div>
  <div><dt>Health</dt><dd><span class="v">high 30, low 15 <small>the player puts the high one on <span class="vig">Vigor</span> or on <span class="res">Resolve</span></small></span><span class="e"><label class="fld">high <input class="in" type="number" value="30"></label><label class="fld">low <input class="in" type="number" value="15"></label></span></dd></div>
  <div><dt>Rally</dt><dd><span class="v">6 <small>Rally Points: 7 at Stage 0</small></span><span class="e">${step(6)}</span></dd></div>
  <div><dt>Speed Modifier</dt><dd><span class="v">+0 <small>added to the folk's Speed</small></span><span class="e">${step("+0")}</span></dd></div>
  <div><dt>Modifiers</dt><dd><span class="v">+2 and +1 <small>the player chooses which is Arms and which is Power</small></span><span class="e">${step("+2")} ${step("+1")} <span class="fld">the high one is ${seg(["the player's choice", "Arms", "Power"], "the player's choice")}</span></span></dd></div>
  <div><dt>Armor Training</dt><dd><span class="v">Heavy</span><span class="e">${seg(["Light", "Medium", "Heavy"], "Heavy")}</span></dd></div>
  <div><dt>Escalation hook</dt><dd>An ally becomes Bloodied or goes Down <small>Kindled Wrath, level 2</small></dd></div>
</dl>

<h2>By Stage <span class="aside">levels give options; Stages change the numbers</span></h2>
<div class="only-view">${stageTable(false)}</div><div class="only-edit">${stageTable(true)}</div>
${STAGE_NOTES}

<h2>By level <span class="aside">Stage 0 is written; level 4 and above are not</span></h2>
${SWAP}
<div class="lvl"><div class="lvl-h"><b>Level 1</b><span>Stage 0</span><span class="r">3 choices</span></div>${L1("Smite")}<div class="drop only-edit">Drop an Action or a Feature on a group of level 1</div></div>
<div class="lvl"><div class="lvl-h"><b>Level 2</b><span>Stage 0</span><span class="r">2 choices</span></div>${L2}</div>
<div class="lvl"><div class="lvl-h"><b>Level 3</b><span>Stage 0</span><span class="r">2 choices</span></div>${L3}</div>
<div class="lvl"><div class="lvl-h"><b>Level 4</b><span>Stage 1</span><span class="r">not written</span></div>${L4}</div>
<div class="lvl"><div class="lvl-h"><b>Levels 5 to 15</b><span>Stages 1 to 3</span><span class="r">not written</span></div>
<p class="tbd"><b>Not written yet.</b> What is fixed by the rules every class shares: a Skill Talent and a skill point at each odd level, a Talent at each even level, an Art at levels 7, 11 and 15, two class upgrades at levels 8 and 12, the numbers of Stage 2 at level 8 and of Stage 3 at level 12.</p></div>
</div>
</div>`;

// ---------- Class B: a fixed header of numbers, tabs, a level rail ----------
const classB = () => {
  const RAIL = { 1: "4 Features, 2 Hallmarks", 2: "the hook, an Encounter Pick", 3: "a Skill Talent, an Art", 4: "the Apex, 2 upgrades", 8: "2 upgrades", 12: "2 upgrades" };
  const stg = [[0, "levels 1 to 3", [1, 2, 3]], [1, "levels 4 to 7", [4, 5, 6, 7]], [2, "levels 8 to 11", [8, 9, 10, 11]], [3, "levels 12 to 15", [12, 13, 14, 15]]];
  const rail = stg.map(([s, t, ls]) => `<div class="stg"><b>Stage ${s}</b><span>${s ? "not written" : "written"}</span></div>` + ls.map(n => `<button type="button" data-show="l${n}" aria-selected="${n === 1}" class="${n > 3 ? "nw" : ""}${n === 1 ? " sel" : ""}"><b>${n}</b><span>${RAIL[n] ?? (n % 2 ? "a Skill Talent" : "a Talent")}</span></button>`).join("")).join("\n");
  const body = n => n === 1 ? L1("Smite") : n === 2 ? L2 : n === 3 ? L3 : n === 4 ? L4 : laterLevel(n);
  const panes = Array.from({ length: 15 }, (_, i) => i + 1).map(n => `<div class="detail${n === 1 ? " on" : ""}" data-of="lvl" data-id="l${n}"><div class="dh"><h3>Level ${n}</h3><span style="color:var(--ui-mute)">Stage ${n < 4 ? 0 : n < 8 ? 1 : n < 12 ? 2 : 3}</span></div>${body(n)}${n < 4 ? `<div class="drop">Drop an Action or a Feature on a group of level ${n}</div>` : ""}</div>`).join("\n");
  return `<div class="win">
${winbar("Paladin")}
<div class="plate"><div class="plate-top"><h1>Paladin</h1><span class="kind">Class</span></div><p class="lead">${INTRO}</p></div>
<div class="cells" style="--n:5">
  <div><span>Health</span><b>30 <small>high</small> 15 <small>low</small></b></div>
  <div><span>Modifiers</span><b>+2 <small>and</small> +1</b></div>
  <div><span>Rally</span><b>6</b></div>
  <div><span>Speed Modifier</span><b>+0</b></div>
  <div><span>Armor Training</span><b>Heavy</b></div>
</div>
<div class="hline"><span><b>Attributes</b> Body or Appeal +1, Mind or Instinct +1</span><span class="r">Escalation hook: an ally becomes Bloodied or goes Down</span></div>
<div class="tabs" role="tablist" data-group="tab">
  <button type="button" role="tab" data-show="levels" aria-selected="true">Levels</button>
  <button type="button" role="tab" data-show="stages" aria-selected="false">Stages</button>
  <button type="button" role="tab" data-show="numbers" aria-selected="false">Numbers</button>
</div>

<div class="pane on" data-of="tab" data-id="levels">
<div class="cols" style="--left:196px">
  <div class="left rail" data-group="lvl">${rail}</div>
  <div>${panes}${SWAP}</div>
</div>
</div>

<div class="pane" data-of="tab" data-id="stages">
<h2>By Stage <span class="aside">levels give options; Stages change the numbers</span></h2>
${stageTable(false)}
${STAGE_NOTES}
<h2>Class upgrades <span class="aside">levels 4, 8 and 12: choose two</span></h2>
<p class="tbd"><b>Not written yet.</b> Each upgrade changes one of the Paladin's own cards (a new Version, a wider reach, a second target), and some are spent with Surge.</p>
</div>

<div class="pane" data-of="tab" data-id="numbers">
<h2>The class's numbers</h2>
<dl class="rl">
  <div><dt>Flavor</dt><dd><input class="in txt" type="text" value="${INTRO}" aria-label="Flavor"></dd></div>
  <div><dt>Attributes</dt><dd><span class="fld">first ${seg(["Body", "Mind", "Appeal", "Instinct"], ["Body", "Appeal"], 2)}</span> <span class="fld" style="margin-top:4px">second ${seg(["Body", "Mind", "Appeal", "Instinct"], ["Mind", "Instinct"], 2)}</span></dd></div>
  <div><dt>Rally</dt><dd>${step(6)}</dd></div>
  <div><dt>Speed Modifier</dt><dd>${step("+0")}</dd></div>
  <div><dt>Armor Training</dt><dd>${seg(["Light", "Medium", "Heavy"], "Heavy")}</dd></div>
  <div><dt>Modifiers</dt><dd>${step("+2")} ${step("+1")} <span class="fld">the high one is ${seg(["the player's choice", "Arms", "Power"], "the player's choice")}</span></dd></div>
</dl>
<h2>Health and its Stage steps</h2>
${stageTable(true).replace(/<tr><th>(Modifiers|Rally Points|Class upgrades|Stage increases)<\/th>.*?<\/tr>\n/g, "")}
<p class="note">The player puts the high value on <span class="vig">Vigor</span> or on <span class="res">Resolve</span> and the low one on the other, then adds the folk's bonuses. The steps of Stages 1, 2 and 3 are not written yet.</p>
</div>
</div>`;
};


// ================= Merged (Lucas's picks, 2026-12-04): one design a sheet, the item only, read and Edit =================
// Nothing of a character here: no owner, no chosen feature, no choice made. Those belong to the character creation window.
DWARF.desc = "A Dwarf is slow but hard to move.";
HUMAN.desc = "You choose the two Attributes and the Health split when you build your character. They can't be changed later.";
HUMAN.attrText = "+1 to two different Attributes you choose";
HUMAN.healthText = `+3 to your <span class="vig">Vigor</span> or your <span class="res">Resolve</span>, +2 to the other`;
DWARF.artList = [["Dim-light Sight", "named by the chapter; its card is not written"]];
HUMAN.artList = [];
const grip = `<span class="grip e" role="img" aria-label="Drag to reorder"></span>`;
const rm = n => `<button type="button" class="x" aria-label="Remove ${esc(n)}">&times;</button>`;
const plate = (name, kind, lead, long) => `<div class="plate"><div class="plate-top"><h1 class="only-view">${name}</h1><input class="in name only-edit" type="text" value="${name}" aria-label="Name"><span class="kind">${kind}</span><span class="act"><button type="button" class="btn" data-edit aria-pressed="false">Edit</button></span></div>
<p class="lead only-view">${lead}</p><p class="only-edit pe">${long ? `<textarea class="in txt ta" rows="3" aria-label="Flavor">${lead}</textarea>` : `<input class="in txt" type="text" value="${lead}" aria-label="Flavor">`}</p></div>`;
// an editable row of a list (edit mode): grip, cost, name, Frequency, Open, Remove
const erow = c => `<div class="erow fq-${fqKey(c)}">${grip}<span class="cost">${esc(c.cost)}</span><span class="nm">${esc(c.name)}</span>${c.frequency ? `<span class="fq"><i></i>${esc(c.frequency)}</span>` : `<span class="fq"></span>`}<button type="button" class="btn quiet">Open</button>${rm(c.name)}</div>`;

const folk = f => {
  const fixed = !!f.attrs;
  const attrs = fixed ? ["Body", "Mind", "Appeal", "Instinct"].filter(k => f.attrs[k]).map(k => `${k} ${sg(f.attrs[k])}`).join(", ") : f.attrText;
  const attrEdit = ["Body", "Mind", "Appeal", "Instinct"].map(k => `<label class="fld">${k} <input class="in" type="number" value="${fixed ? f.attrs[k] ?? 0 : 0}"></label>`).join("");
  const health = fixed ? `<span class="vig">Vigor +${f.vigor}</span>, <span class="res">Resolve +${f.resolve}</span>` : f.healthText;
  return `<div class="win">
${winbar(`${f.name} &middot; Folk`)}
${plate(f.name, "Folk", f.lead)}
<div class="pg nums">
<dl class="rl two">
  <div class="wide"><dt>Attributes</dt><dd><span class="v">${attrs}</span><span class="e">${attrEdit}<label class="fld brk"><input type="checkbox"${fixed ? "" : " checked"}> The player chooses two different Attributes for +1</label></span></dd></div>
  <div class="wide"><dt>Health</dt><dd><span class="v">${health}</span><span class="e"><label class="fld"><span class="vig">Vigor</span> <input class="in" type="number" value="${f.vigor ?? 3}"></label><label class="fld"><span class="res">Resolve</span> <input class="in" type="number" value="${f.resolve ?? 2}"></label><label class="fld brk"><input type="checkbox"${fixed ? "" : " checked"}> The player chooses the side of the bigger bonus</label></span></dd></div>
  <div><dt>Speed</dt><dd><span class="v">${f.speed} <small>+ the class's Speed Modifier</small></span><span class="e">${step(f.speed)}</span></dd></div>
  <div><dt>Reach</dt><dd><span class="v">${f.reach}</span><span class="e">${step(f.reach)}</span></dd></div>
  <div><dt>Steadiness</dt><dd><span class="v">${f.steady}</span><span class="e">${seg(["0", "1", "2"], String(f.steady))}</span></dd></div>
  <div><dt>Size</dt><dd><span class="v">${f.size}</span><span class="e">${step(3)} <small>Medium</small></span></dd></div>
</dl>
<p class="sum">Every folk: +2 to the Attributes in all, +5 to Health. This folk: +2 and +5.</p>
</div>
<div class="tabs" role="tablist" data-group="tab">
  <button type="button" role="tab" data-show="features" aria-selected="true">Features</button>
  <button type="button" role="tab" data-show="arts" aria-selected="false">Folk Arts</button>
  <button type="button" role="tab" data-show="description" aria-selected="false">Description</button>
</div>

<div class="pane short on" data-of="tab" data-id="features">
<div class="cols" style="--left:318px">
  <div class="left" data-group="feat">
    <div class="cap">A character has one of the three.</div>
    ${f.features.map((c, i) => `<div class="frow">${grip}<button type="button" class="abar row fq-${fqKey(c)}${i ? "" : " sel"}" data-show="f${i}" aria-selected="${!i}"><span class="cost">${esc(c.cost)}</span><span class="nm">${esc(c.name)}</span>${c.frequency ? `<span class="fq"><i></i>${esc(c.frequency)}</span>` : ""}</button><span class="e">${rm(c.name)}</span></div>`).join("\n    ")}
    <div class="drop only-edit">Drop a Feature or an Action here (three in all)</div>
    <p class="note">Changed on a Rest only during Stage 0 (levels 1 to 3). <b>Permanent from Stage 1.</b></p>
  </div>
  <div>
    ${f.features.map((c, i) => `<div class="detail${i ? "" : " on"}" data-of="feat" data-id="f${i}">
      <div class="dh only-edit"><span class="mu">This card is the feature's own item.</span><button type="button" class="btn quiet">Open its sheet</button></div>
      ${card(c, { title: true })}
    </div>`).join("\n    ")}
  </div>
</div>
</div>

<div class="pane short" data-of="tab" data-id="arts">
<p class="tbd"><b>To be decided.</b> The folk Art lists are not written yet. Each folk will have three or four Arts of its own, picked at an Art level (3, 7, 11 and 15) in place of a skill's Art.</p>
<p class="grp"><b>This folk's Arts</b> ${f.artList.length} of three or four</p>
${f.artList.map(([n, w]) => `<div class="slot">${grip}<b>${n}</b><span>${w}</span><span class="r e">${rm(n)}</span></div>`).join("\n") || `<div class="slot"><span>No Art is named for the ${f.name} yet.</span></div>`}
<div class="drop only-edit">Drop an Art here</div>
</div>

<div class="pane short" data-of="tab" data-id="description">
<div class="only-view prose"><p>${f.desc}</p></div>
<div class="only-edit"><textarea class="in txt ta" rows="6" aria-label="Description">${f.desc}</textarea>
<p class="note">Upbringing, lore and culture are not the folk's: they belong to the skills, Knowledge and Skill Talents.</p></div>
</div>
</div>`;
};

// ---------- the class, merged: A's printed sections above, B's level rail below ----------
const strip = h => h.replace(/ <span class="r">Quick build:[^<]*<\/span>/g, "");
const GROUPS_BY_LEVEL = {
  1: [["Features", "every one", ["Judge", "Smite", "Sworn Blade", "Drawing Light"]], ["Hallmark Action", "choose one", ["Binding Light", "Lay On Hands"]], ["Hallmark Reaction", "choose one", ["Shield of Faith", "Rebuke"]]],
  2: [["Escalation hook", "every one", ["Kindled Wrath"]], ["Encounter Pick", "choose one", ["Bulwark of Faith", "Consecrated Ground", "Word of Radiance"]]],
  3: []
};
const shared = h => { const i = h.indexOf(`<p class="grp"><b>From the rules every class shares</b>`); return i < 0 ? "" : h.slice(i); };
const editLevel = (n, read) => {
  const gs = GROUPS_BY_LEVEL[n];
  if (!gs) return `<p class="tbd"><b>Not written yet.</b> Level ${n} has no group of its own.</p>
<div class="drop">Drop an Action or a Feature here to start level ${n}</div>
<p class="addline"><button type="button" class="btn quiet">Add a group</button></p>${shared(read) || read.replace(/<p class="tbd">.*?<\/p>/, "")}`;
  return gs.map(([name, mode, cards]) => `<div class="egrp"><div class="egh">${grip}<input class="in txt gname" type="text" value="${name}" aria-label="The group's name">${seg(["every one", "choose one"], mode)}${rm("the group " + name)}</div>
${cards.map(c => erow(P(c))).join("\n")}
<div class="drop">Drop an Action or a Feature here</div></div>`).join("\n") + `${gs.length ? "" : `<p class="note">The Paladin gives no card at this level.</p><div class="drop">Drop an Action or a Feature here to start a group</div>`}
<p class="addline"><button type="button" class="btn quiet">Add a group</button></p>${shared(read)}`;
};
const classM = () => {
  const RAIL = { 1: "4 Features, 2 Hallmarks", 2: "the hook, an Encounter Pick", 3: "a Skill Talent, an Art", 4: "the Apex, 2 upgrades", 8: "2 upgrades", 12: "2 upgrades" };
  const stg = [[0, "levels 1 to 3", [1, 2, 3]], [1, "levels 4 to 7", [4, 5, 6, 7]], [2, "levels 8 to 11", [8, 9, 10, 11]], [3, "levels 12 to 15", [12, 13, 14, 15]]];
  const rail = stg.map(([s, t, ls]) => `<div class="stg"><b>Stage ${s}</b><span>${s ? "not written" : "written"}</span></div>` + ls.map(n => `<button type="button" data-show="l${n}" aria-selected="${n === 1}" class="${n > 3 ? "nw" : ""}${n === 1 ? " sel" : ""}"><b>${n}</b><span>${RAIL[n] ?? (n % 2 ? "a Skill Talent" : "a Talent")}</span></button>`).join("")).join("\n");
  const body = n => strip(n === 1 ? L1("Smite") : n === 2 ? L2 : n === 3 ? L3 : n === 4 ? L4 : laterLevel(n));
  const panes = Array.from({ length: 15 }, (_, i) => i + 1).map(n => `<div class="detail${n === 1 ? " on" : ""}" data-of="lvl" data-id="l${n}"><div class="dh"><h3>Level ${n}</h3><span class="mu">Stage ${n < 4 ? 0 : n < 8 ? 1 : n < 12 ? 2 : 3}</span></div><div class="only-view">${body(n)}</div><div class="only-edit">${editLevel(n, body(n))}</div></div>`).join("\n");
  const table = e => stageTable(e).replace(/ class="now"/g, "").replace(/class="nw">\+ /g, `class="nw ed">+ `);
  return `<div class="win">
${winbar("Paladin &middot; Class")}
${plate("Paladin", "Class", INTRO, true)}
<div class="pg">
<h2>The Paladin at a glance</h2>
<dl class="rl">
  <div><dt>Attributes</dt><dd><span class="v">Body or Appeal +1, Mind or Instinct +1 <small>the two must differ; never changed later</small></span><span class="e"><span class="fld">first ${seg(["Body", "Mind", "Appeal", "Instinct"], ["Body", "Appeal"], 2)}</span><span class="fld">second ${seg(["Body", "Mind", "Appeal", "Instinct"], ["Mind", "Instinct"], 2)}</span></span></dd></div>
  <div><dt>Health</dt><dd><span class="v">high 30, low 15 <small>the player puts the high one on <span class="vig">Vigor</span> or on <span class="res">Resolve</span></small></span><span class="e"><label class="fld">high <input class="in" type="number" value="30"></label><label class="fld">low <input class="in" type="number" value="15"></label></span></dd></div>
  <div><dt>Rally</dt><dd><span class="v">6 <small>Rally Points: 7 at Stage 0</small></span><span class="e">${step(6)}</span></dd></div>
  <div><dt>Speed Modifier</dt><dd><span class="v">+0 <small>added to the folk's Speed</small></span><span class="e">${step("+0")}</span></dd></div>
  <div><dt>Modifiers</dt><dd><span class="v">+2 and +1 <small>the player chooses which is Arms and which is Power</small></span><span class="e">${step("+2")} ${step("+1")} <span class="fld">the high one is ${seg(["the player's choice", "Arms", "Power"], "the player's choice")}</span></span></dd></div>
  <div><dt>Armor Training</dt><dd><span class="v">Heavy</span><span class="e">${seg(["Light", "Medium", "Heavy"], "Heavy")}</span></dd></div>
  <div><dt>Escalation hook</dt><dd>An ally becomes Bloodied or goes Down <small>Kindled Wrath, level 2</small></dd></div>
</dl>

<h2>By Stage <span class="aside">levels give options; Stages change the numbers</span></h2>
<div class="only-view">${table(false)}</div><div class="only-edit">${table(true)}</div>
${STAGE_NOTES}

<h2>By level <span class="aside">Stage 0 is written; level 4 and above are not</span></h2>
${SWAP}
<div class="cols lv" style="--left:196px">
  <div class="left rail" data-group="lvl">${rail}</div>
  <div>${panes}</div>
</div>
</div>
</div>`;
};

const out = (f, s) => fs.writeFileSync(path.join(here, f), s);
out("folk.html", page("folk", "Folk sheet", 720, `the Dwarf <a href="folk-human.html">the Human</a>`, folk(DWARF)));
out("folk-human.html", page("folk-human", "Folk sheet", 720, `the Human <a href="folk.html">the Dwarf</a>`, folk(HUMAN)));
out("class.html", page("class", "Class sheet", 740, "the Paladin", classM()));
out("folk-A.html", page("folk-A", "Folk sheet A", 620, "the Dwarf, one printed page", folkA(DWARF)));
out("folk-B.html", page("folk-B", "Folk sheet B", 700, "the Human, a header of numbers and tabs", folkB(HUMAN)));
out("class-A.html", page("class-A", "Class sheet A", 640, "the Paladin, one printed page", classA()));
out("class-B.html", page("class-B", "Class sheet B", 720, "the Paladin, a header of numbers, tabs and a level rail", classB()));
out("index.html", page("index", "Folk and Class item sheets", 640, "the merged designs", `<div class="idx">
<h1>Folk and Class item sheets</h1>
<p>Static mockups in STYLE-3 (dark by default; the button at the top right switches to light). The decisions and the open questions: <a href="brief.md">brief.md</a>.</p>
<h2>Merged (Lucas's picks)</h2>
<ul>
<li><a href="folk.html">The Folk sheet</a>: the Dwarf (<a href="folk.html?edit=1">Edit mode</a>) and <a href="folk-human.html">the Human</a> (<a href="folk-human.html?edit=1">Edit mode</a>). A's name plate and numbers, then B's tabs: Features, Folk Arts, Description. The item only: nothing of a character.</li>
<li><a href="class.html">The Class sheet</a>: the Paladin (<a href="class.html?edit=1">Edit mode</a>). A's name plate, at a glance and by Stage, then B's rail of the 15 levels beside the open level.</li>
</ul>
<p>The headings below are the earlier variations.</p>
<h2>Earlier variations: the Folk sheet</h2>
<ul>
<li><a href="folk-A.html">Folk A</a>: the Dwarf as one printed page. The fixed line as ruled text, the three features stacked as full cards under a bar in their Frequency's color, the chosen one marked, the Folk Arts at the end. An Edit switch turns the lines into fields. The pick window is drawn under the sheet.</li>
<li><a href="folk-B.html">Folk B</a>: the Human with a fixed header (the numbers as a row, its two choices under it) and tabs: Features (a list beside one open card), Folk Arts, Numbers (the editor), Description.</li>
</ul>
<h2>Earlier variations: the Class sheet</h2>
<ul>
<li><a href="class-A.html">Class A</a>: the Paladin as one printed page: at a glance, by Stage, by level (each Action a bar that opens its card). An Edit switch turns the numbers into fields.</li>
<li><a href="class-B.html">Class B</a>: a fixed header of numbers and tabs: Levels (a rail of the 15 levels by Stage beside the open level), Stages, Numbers (the editor).</li>
</ul>
<p>Screenshots: <a href="shots/">shots/</a>.</p>
</div>`));
console.log("built");
