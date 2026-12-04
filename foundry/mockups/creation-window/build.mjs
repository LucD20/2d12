// Builds the character creation window mockups (create-A.html, create-B.html, index.html) and their self-contained copies (standalone/).
// Mockup only: nothing here is loaded by the system.
//   node foundry/mockups/creation-window/build.mjs [--styles <a twod12 folder>]
// The linked pages read ../../twod12/styles; the standalone copies inline the CSS of --styles (default: this repository's foundry/twod12)
// and only the three font faces the pages use, cut down to the Latin letters (pyftsubset, when Python's fontTools is there).
// The rules: book/rules-src/05-characters.md, 11-folk.md, 12-paladin.md, 13-archer.md, 17-sorcerer.md, 18-skills.md, 02-turns.md (Defenses).
// The classes' cards are read from book/cards/stage0/*.json (level 1's Features and Hallmarks only: what the chapters show).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const argS = process.argv.indexOf("--styles");
const SYS = argS > 0 ? path.resolve(process.argv[argS + 1]) : path.resolve(here, "../../twod12");
const CSS = ["tokens", "primitives", "items-dialogs"];
const cards = f => JSON.parse(fs.readFileSync(path.join(root, `book/cards/stage0/${f}.json`), "utf8")).cards;

// the damage types' colors are the system's (module/config.mjs subtypeColors / subtypeInk), set inline as the system does
const DT = { Ho: ["#e0a83a", "#8a5a08"], Fi: ["#ef6a3a", "#a63a17"], Ps: ["#e07a9e", "#a3335c"], Pi: ["#a9b8a4", "#44513f"] };
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = s => esc(s)
  .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1").replace(/\[\[([^\]]*)\]\]/g, "$1")
  .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
  .replace(/\[(V|R)\] ((?:\d+\[W\]|\[Mod\]|\d+d\d+!?s?|\+|\s)+?)(?=\s(?:(?:Ho|Fi|Ps|Pi)\b|\+ your)|[;.,]|$)/g, (m, p, x) => `<span class="pool-${p === "V" ? "b" : "m"}">[${p}] ${x}</span>`)
  .replace(/ (Ho|Fi|Ps|Pi)\b/g, (m, k) => ` <span class="dcode" style="--sc-d:${DT[k][0]};--sc-l:${DT[k][1]}">${k}</span>`);
const cap = s => s[0].toUpperCase() + s.slice(1);
const fqKey = c => ({ "At-will": "atwill", Round: "round", Turn: "turn", Encounter: "encounter", Daily: "daily" })[c.frequency] ?? "passive";
const costLine = c => c.frequency ? `${c.frequency} · ${c.cost}` : c.cost;
const sg = n => (n < 0 ? "&minus;" : "+") + Math.abs(n);

// ---------- the Action card's body in the system's own markup (.twod12.acard.d2.st) ----------
const line = l => {
  const t = /^Tier (\d)/.exec(l.label ?? "");
  const cls = t ? ` st-tier t${l.label.includes(" or ") ? 2 : t[1]}` : l.label === "Critical" ? " st-tier crit" : "";
  return { tier: !!cls, html: `<div class="st-l${cls}">${l.label ? `<b>${esc(l.label)}</b>` : ""}<span>${fmt(l.text)}</span></div>` };
};
const lines = body => {   // consecutive Tier lines go into one ruled block, as the system draws them
  let out = "", open = false;
  for (const l of body ?? []) { const r = line(l); if (r.tier && !open) { out += `<div class="st-tiers">`; open = true; } if (!r.tier && open) { out += `</div>`; open = false; } out += r.html; }
  return out + (open ? "</div>" : "");
};
const grid = o => { const g = [["Distance", o.distance], ["Area", o.area], ["Target", o.target]].filter(x => x[1]).map(([k, v]) => `<span><b>${k}:</b> ${fmt(v)}</span>`).join(""); return g ? `<div class="st-grid">${g}</div>` : ""; };
const dots = a => a.map(esc).join(`<i class="st-dot">&middot;</i>`);
const card = c => {
  const tr = (c.traits ?? []).length ? `<div class="st-traits">${dots(c.traits.map(cap))}</div>` : "";
  const blocks = (c.blocks ?? []).map(b => `<div class="st-b"><div class="st-bh"><span>${esc(b.heading)}</span></div>${(b.traits ?? []).length ? `<div class="st-traits">${dots(b.traits.map(cap))}</div>` : ""}${grid(b)}${lines(b.body)}</div>`).join("");
  return `<div class="twod12 acard d2 st"><div class="ap-title"><b>${esc(c.name)}</b><span class="ap-tcost"><i class="ap-fq fq-${fqKey(c)}" aria-hidden="true"></i>${esc(c.tcost ?? costLine(c))}</span></div><div class="st-flavor">${esc(c.flavor)}</div>${tr}${grid(c)}${lines(c.body)}${blocks}${c.tbd ? `<p class="warn"><b>${esc(c.tbd[0])}</b> ${esc(c.tbd[1])}</p>` : ""}</div>`;
};

// ---------- the folk (book/rules-src/11-folk.md) ----------
const AT = ["body", "mind", "appeal", "instinct"], AN = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
const FOLK = {
  human: { name: "Human", lead: "The most varied of the folk: no two are built alike, and they are hard to wear down and harder to predict.", speed: 5, reach: 1, steady: 0, size: "Medium (3)",
    features: [
      { name: "Quick Study", frequency: "Encounter", cost: "0 AP", flavor: "You've seen enough of their kind to know where it gives.",
        body: [{ label: "Effect", text: "You Assess one creature. On a Tier 2 or 3, your next Action this turn that rolls against that creature rolls against the lowest of its Defenses instead (its Armor Defense, its Ward Defense and its four Attribute DCs)." }],
        tbd: ["Quick Study can't be used yet.", "Assess is a new Basic Action (At-will, 1 AP); it enters Chapter 6 together with Foundry."] },
      { name: "Push Through", frequency: "Encounter", cost: "0R", flavor: "You've been tired, scared and hurt before. You kept going then, too.", target: "You",
        body: [{ label: "Interrupt", text: "You would gain Daunted, Dazed 1, Exhausted 1 or Slowed 1, and it would last 1 round at most: until the end of a turn, for 1 round, or with no duration of its own (Dazed, a card's Slowed)." }, { label: "Effect", text: "You don't gain that condition. If you would gain several of them at once, choose one." }] },
      { name: "Never the Same Way Twice", frequency: "Encounter", cost: "0 AP", flavor: "You never do it the way they expect.",
        body: [{ label: "Effect", text: "Your next Action this turn doesn't trigger enemies' Reactions." }] }] },
  dwarf: { name: "Dwarf", lead: "Broad, dense and close to the ground: slow to move, and slower to be moved.", attrs: { body: 1, mind: 1, instinct: 1, appeal: -1 }, vigor: 4, resolve: 1, speed: 4, reach: 1, steady: 1, size: "Medium (3)",
    features: [
      { name: "Stone Blood", frequency: "Encounter", cost: "0R", flavor: "You bleed slower than they expect.", target: "You",
        body: [{ label: "Trigger", text: "You become Bloodied." }, { label: "Effect", text: "You gain Guard 6." }] },
      { name: "Rooted Line", frequency: "Encounter", cost: "0R", flavor: "Where you stand, the line holds.", target: "You and each ally within your Reach",
        body: [{ label: "Interrupt", text: "A target would be moved by Forced Movement." }, { label: "Effect", text: "Each target's Steadiness increases by 2 (1 round)." }] },
      { name: "Stone-Sense", cost: "Passive", flavor: "The ground tells you who walks on it.",
        body: [{ label: "Passive", text: "You have **Lesser Tremorsense (4 sq.):** you perceive creatures within 4 squares as Obscured, if they are on your ground and no thick wall is between you. Like every sense, it never ends Hide." }] }] },
  elf: { name: "Elf", lead: "Light, quick and keen-eyed, with old magic in the blood: the body gives before the mind does.", attrs: { mind: 1, appeal: 1, instinct: 1, body: -1 }, vigor: 1, resolve: 4, speed: 6, reach: 1, steady: 0, size: "Medium (3)",
    features: [
      { name: "Light Step", frequency: "Encounter", cost: "0 AP", flavor: "You cross ground others stumble over, and nobody quite catches you.",
        body: [{ label: "Effect", text: "Until the end of your turn, your Advances don't trigger enemies' Reactions and ignore Difficult Terrain." }] },
      { name: "Sharp Eyes", frequency: "Encounter", cost: "1 AP", traits: ["subtle"], flavor: "Nothing moves at the edge of your sight without you knowing.",
        body: [{ label: "Effect", text: "You Seek (1A). For each creature that Seek lets you perceive better, every ally within 10 squares who can see or hear you perceives that creature as well as you now do, never better than their own senses allow. This lasts as long as Point Out's would." }] },
      { name: "Unbound Mind", frequency: "Encounter", cost: "0R", flavor: "Your blood remembers older magic, and does not bow to it.", target: "You",
        body: [{ label: "Interrupt", text: "You would make a Save against a [Magical] Action (every spell is one)." }, { label: "Effect", text: "That Save is Favored." }] }] }
};

// ---------- the classes (12-paladin.md, 13-archer.md, 17-sorcerer.md: "at a glance" and level 1) ----------
const CLS = {
  paladin: { name: "Paladin", file: "paladin", intro: "You stand in front so the others can stand back. The Paladin is a holy warrior who judges a foe before their god, shields the allies near them, and, when the fight has built long enough, brings all of it down in one blow.",
    pairs: [["body", "appeal"], ["mind", "instinct"]], high: 30, low: 15, rally: 6, speedMod: 0, training: "Heavy", extra: [],
    features: ["Judge", "Smite", "Sworn Blade", "Drawing Light"], ha: ["Binding Light", "Lay On Hands"], hr: ["Shield of Faith", "Rebuke"], quick: ["Binding Light", "Shield of Faith"], slots: [] },
  archer: { name: "Archer", file: "archer", intro: "You win by never being where the enemy looks. The Archer is a fast, fragile marksman who brings a foe down with many small hits and not one great one: you shoot, you move, you slip a knife in when something gets close, and you are gone again.",
    pairs: [["body", "instinct"], ["mind", "appeal"]], high: 24, low: 12, rally: 5, speedMod: 1, training: "Light", extra: [["Starting Mastery", "5 with one Projectile weapon of your choice"]],
    features: ["Shifting Aim", "Darting Blade", "Steady Draw", "Harrying Shot"], ha: ["Quick Shots", "Strafe"], hr: ["Slip Away", "Snap Shot"], quick: ["Quick Shots", "Snap Shot"], slots: [] },
  sorcerer: { name: "Sorcerer", sub: "Fire Bloodline", file: "sorcerer", intro: "You didn't learn magic: you were born with it. Somewhere in your line a dragon left its fire, and it runs in your veins. Every flame you cast leaves its heat in you, and you choose when to let it all out. Your own fire can't burn you.",
    pairs: [["appeal", "mind"], ["body", "instinct"]], high: 24, low: 12, rally: 5, speedMod: 0, training: "Light", extra: [["Magic", "Fire rank 1 and one School of your choice at rank 1"]],
    features: ["Fireblood", "Stoke", "Unburnt"], ha: ["Heartfire", "Blood Bloom"], hr: [], quick: ["Heartfire"],
    slots: [["School", "one, at rank 1"], ["Spells", "two whose ranks you meet, and two more with the Fire trait"]] }
};
for (const c of Object.values(CLS)) { const all = cards(c.file); c.card = n => all.find(x => x.name === n) ?? (() => { throw new Error("no card " + n); })(); }

// ---------- the skills (18-skills.md) ----------
const SKILLS = [["athletics", "Athletics", "body", "instinct"], ["survival", "Survival", "body", "instinct"], ["craft", "Craft", "mind", "body"], ["medicine", "Medicine", "mind", "body"],
  ["intimidation", "Intimidation", "appeal", "body"], ["performance", "Performance", "appeal", "body"], ["perception", "Perception", "mind", "instinct"], ["arcana", "Arcana", "mind", "instinct"],
  ["religion", "Religion", "mind", "appeal"], ["persuasion", "Persuasion", "mind", "appeal"], ["insight", "Insight", "instinct", "appeal"], ["stealth", "Stealth", "instinct", "appeal"]];
const TALENTS = [
  { name: "Hidden Ways", skills: "Survival", flavor: "The old roads remember where they lead, and so do you.",
    text: ["When you travel through the wild, you know ways others don't: an old road, a hunter's trail, a ford. Make a Survival Check to find one toward your destination. You can roll once each journey; the GM may let you roll again on another day of the same journey if the situation changes."],
    tiers: ["You lose the trail.", "The way is there: you reach your destination sooner.", "As Tier 2, and on the way you find something worth keeping: a day's food and water, or the like."] },
  { name: "Look at Me", skills: "Intimidation", flavor: "When things turn ugly, you make sure they turn ugly at you.",
    text: ["When an ally's Check to sway someone (Persuasion, Performance or Insight, for example) would turn that person against them, you may step in and draw their anger onto yourself with an Intimidation Check."],
    tiers: ["The anger is yours now, and worse than it would have been.", "The anger is yours instead of your ally's.", "As Tier 2, and they back down from your ally for the rest of the scene."] },
  { name: "Strong Back", skills: "Athletics, Survival", flavor: "Some backs were made to carry what others cannot.",
    text: ["When an ally on the same task as you would pay a cost from an Athletics or Survival Check, or from a Body Save, you may take that ally's cost instead of them, on top of your own.",
      "A cost is whatever the roll would do to them: they would be Exhausted after the march, so you are instead; they would lose their pack on the climb, so you catch it and lose something of yours; they would take the fall, so you take it, grabbing them on the way down; they would go without food, so they eat your share. A cost that only makes sense on them (the poison already in their blood) stays theirs."] },
  { name: "Sworn Before the Gods", skills: "Religion", flavor: "Words are wind. Words spoken before the gods are iron.",
    text: ["When two sides make a bargain, a truce or a promise in your presence and both accept you as its witness, you may witness it in your faith's name with a Religion Check. The DC is higher when the sides distrust each other or scorn your faith. You can witness each oath only once."],
    tiers: ["They swear, but you stand surety for it. If the oath is broken, the shame is yours: your faith's temples and followers treat you as the oathbreaker until you make it right.", "The oath carries your faith's weight. Whoever breaks it is an oathbreaker in the eyes of every temple and follower of your faith: doors close, prices rise, someone comes asking.", "As Tier 2, and you get a sign or a gut feeling about whether each side means it. It is never certain; the GM decides what it shows."] }
];
const talentCard = t => card({ name: t.name, tcost: "Skill Talent", flavor: t.flavor, traits: t.skills.split(", "), body: [...t.text.map(x => ({ text: x })), ...(t.tiers ?? []).map((x, i) => ({ label: `Tier ${i + 1}`, text: x }))] }).replace(`<i class="ap-fq fq-passive" aria-hidden="true"></i>`, "");

// ---------- the sample: Durgan, Dwarf Paladin (book/skills-design.md section 12) ----------
const START = { name: "Durgan", folk: "dwarf", "feat.human": "1", "feat.dwarf": "0", "feat.elf": "0", hAttr: ["body", "instinct"], hHigh: "vigor", cls: "paladin",
  "ca0.paladin": "body", "ca1.paladin": "mind", "ca0.archer": "instinct", "ca1.archer": "mind", "ca0.sorcerer": "appeal", "ca1.sorcerer": "body",
  "mod.paladin": "power", "mod.archer": "arms", "mod.sorcerer": "power", "hp.paladin": "vigor", "hp.archer": "vigor", "hp.sorcerer": "resolve", hand: "Right",
  "ha.paladin": "Binding Light", "hr.paladin": "Shield of Faith", "ha.archer": "Quick Shots", "hr.archer": "Snap Shot", "ha.sorcerer": "Heartfire",
  "open.paladin": "Binding Light", "open.archer": "Quick Shots", "open.sorcerer": "Heartfire",
  talent: "Strong Back", pts: { medicine: 2, craft: 1 }, know0: "Stonework and mines", know1: "Dwarven clans", step: "0" };
const DATA = { AN, folk: Object.fromEntries(Object.entries(FOLK).map(([k, f]) => [k, { name: f.name, attrs: f.attrs ?? null, vigor: f.vigor, resolve: f.resolve, speed: f.speed, reach: f.reach, steady: f.steady, size: f.size, features: f.features.map(x => [x.name, costLine(x)]) }])),
  cls: Object.fromEntries(Object.entries(CLS).map(([k, c]) => [k, { name: c.name, sub: c.sub ?? "", high: c.high, low: c.low, rally: c.rally, speedMod: c.speedMod, training: c.training, features: c.features, hr: c.hr.length > 0, extra: c.extra, slots: c.slots }])),
  skills: SKILLS, points: 3, cap: 2, knowBase: 2 };

// ---------- shared pieces (every choice is a control with data-k / data-v; every number is an output with data-o) ----------
const seg = (k, opts, attrs = "") => `<span class="seg"${attrs}>${opts.map(([v, l]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="false">${l}</button>`).join("")}</span>`;
const o = (k, tag = "span", cls = "") => `<${tag}${cls ? ` class="${cls}"` : ""} data-o="${k}"></${tag}>`;
const fin = `<span class="mk-fin">final</span>`, rest = `<span class="mk-fin">Rest</span>`;
// a row of a list that picks (and opens its card): cost, name, Frequency as a small square beside its word
const row = (c, k, v, { open = "", pick = true } = {}) => `<button type="button" class="abar row fq-${fqKey(c)}"${pick ? ` data-k="${k}" data-v="${esc(v)}" aria-pressed="false"` : ""}${open ? ` data-openk="${open}" data-v="${esc(v)}"` : ""}><span class="cost">${esc(c.cost)}</span><span class="nm">${pick ? `<i class="mark" aria-hidden="true"></i>` : ""}${esc(c.name)}</span>${c.frequency ? `<span class="fq"><i></i>${esc(c.frequency)}</span>` : ""}</button>`;
const pane = (k, v, html, cls = "detail") => `<div class="${cls}" data-pane="${k}" data-v="${esc(v)}">${html}</div>`;

// the folk: its fixed line as ruled lines (the Human's two choices in their place), then its three features beside one open card
const folkPane = (id, left) => { const f = FOLK[id], human = !f.attrs;
  const attrs = human ? `${seg("hAttr", AT.map(a => [a, AN[a]]), ` data-max="2"`)} <span class="mu">+1 each</span>${fin}` : AT.filter(a => f.attrs[a]).map(a => `${AN[a]} ${sg(f.attrs[a])}`).join(", ");
  const health = human ? `${seg("hHigh", [["vigor", `<span class="vig">Vigor +3</span>, <span class="res">Resolve +2</span>`], ["resolve", `<span class="vig">Vigor +2</span>, <span class="res">Resolve +3</span>`]])}${fin}` : `<span><span class="vig">Vigor +${f.vigor}</span>, <span class="res">Resolve +${f.resolve}</span></span>`;
  return pane("folk", id, `<div class="hd"><h2>${f.name}</h2><p class="lead">${f.lead}</p></div>
<dl class="rl two">
  <div class="wide"><dt>Attributes</dt><dd>${attrs}</dd></div>
  <div class="wide"><dt>Health</dt><dd>${health}</dd></div>
  <div><dt>Speed</dt><dd>${f.speed}</dd></div>
  <div><dt>Reach</dt><dd>${f.reach}</dd></div>
  <div><dt>Steadiness</dt><dd>${f.steady}</dd></div>
  <div><dt>Size</dt><dd>${f.size}</dd></div>
</dl>
<div class="sec-h">Folk feature <span class="aside">choose one</span>${rest}</div>
<div class="cols" style="--left:${left}px">
  <div class="left">${f.features.map((c, i) => row(c, `feat.${id}`, i)).join("")}</div>
  <div>${f.features.map((c, i) => pane(`feat.${id}`, i, card(c))).join("")}</div>
</div>`, "pane");
};
// the class: "at a glance" as ruled lines, its choices in their place
const classPane = id => { const c = CLS[id];
  return pane("cls", id, `<div class="hd"><h2>${c.name}${c.sub ? ` <small>${c.sub}</small>` : ""}</h2><p class="lead">${c.intro}</p></div>
<dl class="rl">
  <div><dt>Attributes</dt><dd>${c.pairs.map((p, i) => `${seg(`ca${i}.${id}`, p.map(a => [a, AN[a]]))} <span class="mu">+1</span>`).join(`<span class="gap"></span>`)}${fin}</dd></div>
  <div><dt>Health</dt><dd><span class="mu">high ${c.high}, low ${c.low}</span><span class="gap"></span>${seg(`hp.${id}`, [["vigor", `<span class="vig">Vigor ${o("hpV.v")}</span>, <span class="res">Resolve ${o("hpV.r")}</span>`], ["resolve", `<span class="vig">Vigor ${o("hpR.v")}</span>, <span class="res">Resolve ${o("hpR.r")}</span>`]])}${fin}</dd></div>
  <div><dt>Modifiers</dt><dd>${seg(`mod.${id}`, [["arms", "Arms +2, Power +1"], ["power", "Arms +1, Power +2"]])}${rest}</dd></div>
  <div><dt>Rally</dt><dd>${c.rally} <span class="mu">Rally Points ${c.rally + 1}</span></dd></div>
  <div><dt>Speed Modifier</dt><dd>${sg(c.speedMod)} <span class="mu">Speed ${o("speed")}</span></dd></div>
  <div><dt>Armor Training</dt><dd>${c.training}</dd></div>
  ${c.extra.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}
  <div><dt>Main hand</dt><dd>${seg("hand", [["Right", "Right"], ["Left", "Left"]])}</dd></div>
</dl>`, "pane");
};
// level 1: the Features every one has, the Hallmark Action and the Hallmark Reaction (a row picks and opens its card)
const levelPane = (id, left) => { const c = CLS[id], ok = `open.${id}`;
  const grp = (t, a, q) => `<p class="grp"><b>${t}</b>${a ? `<span>${a}</span>` : ""}${q ? `<span class="r">Quick build: ${q}</span>` : ""}</p>`;
  const all = [...c.features, ...c.ha, ...c.hr];
  return pane("cls", id, `<div class="cols lv" style="--left:${left}px">
  <div class="left">
    ${grp("Features", "", "")}${c.features.map(n => row(c.card(n), "", n, { open: ok, pick: false })).join("")}
    ${grp("Hallmark Action", "choose one", c.quick[0])}${c.ha.map(n => row(c.card(n), `ha.${id}`, n, { open: ok })).join("")}
    ${c.hr.length ? grp("Hallmark Reaction", "choose one", c.quick[1]) + c.hr.map(n => row(c.card(n), `hr.${id}`, n, { open: ok })).join("") : ""}
    ${c.slots.map(([k, v]) => `<div class="slot"><b>${k}</b><span>${v}</span></div>`).join("")}
  </div>
  <div>${all.map(n => pane(ok, n, card(c.card(n)))).join("")}</div>
</div>`, "pane");
};
// the skills: one ruled table with steppers (Skills tab, variation A), Knowledge and its two subjects
const step = k => `<span class="sk-step"><button type="button" data-step="${k}" data-d="-1" aria-label="1 less ${k}">&minus;</button><b data-o="pts.${k}"></b><button type="button" data-step="${k}" data-d="1" aria-label="1 more ${k}">+</button></span>`;
const tot = (k, a) => `<span class="sk-t"><span>${AN[a]}</span><b data-o="tot.${k}.${a}"></b></span>`;
const skillTable = `<div class="sk-tbl">
  <div class="sk-r sk-hd"><span>Skill</span><span class="sk-p">Points</span><span class="sk-c">Check</span></div>
  ${SKILLS.map(s => `<div class="sk-r" data-row="${s[0]}"><span class="sk-n">${s[1]}</span><span class="sk-p">${step(s[0])}</span>${tot(s[0], s[2])}${tot(s[0], s[3])}</div>`).join("\n  ")}
  <div class="sk-r sk-kn has"><span class="sk-n">Knowledge</span><span class="sk-p"><b>2</b></span>${tot("knowledge", "mind")}${tot("knowledge", "instinct")}
    <span class="sk-subj"><input type="text" data-in="know0" aria-label="Knowledge subject 1"><input type="text" data-in="know1" aria-label="Knowledge subject 2"></span></div>
</div>`;
const skillHead = `<div class="sec-h">Skills <span class="aside">Skill points <b>${o("spent")} / 3</b><i>&middot;</i>Cap <b>+2</b></span>${rest}</div>`;
const talentHead = `<div class="sec-h">Skill Talent <span class="aside">choose one</span>${rest}</div>`;
const talentRows = TALENTS.map(t => `<button type="button" class="abar row tal" data-k="talent" data-v="${t.name}" aria-pressed="false"><span class="nm"><i class="mark" aria-hidden="true"></i>${t.name}</span><span class="fq">${t.skills}</span></button>`).join("");
const talentCards = TALENTS.map(t => pane("talent", t.name, talentCard(t))).join("");

// the character as a printed stat block (A's last step and B's column)
const summary = side => `<div class="sum${side ? " side" : ""}">
<div class="plate"><input class="in name" type="text" data-in="name" aria-label="Name"><div class="who">${o("folkName")} ${o("clsName")} &middot; Level 1 &middot; Stage 0</div></div>
<div class="sum-b">
<dl class="rl">
  <div><dt>Attributes</dt><dd>${AT.map(a => `<span class="pr">${AN[a]} <b data-o="${a}"></b></span>`).join("")}</dd></div>
  <div><dt>Attribute DCs</dt><dd>${AT.map(a => `<span class="pr">${AN[a]} <b data-o="dc.${a}"></b></span>`).join("")}</dd></div>
  <div><dt>Health</dt><dd><span class="pr"><b data-o="health"></b></span><span class="pr vig">Vigor <b data-o="vigor"></b></span><span class="pr res">Resolve <b data-o="resolve"></b></span></dd></div>
  <div><dt>Rally Points</dt><dd><b data-o="rally"></b></dd></div>
  <div><dt>Speed</dt><dd><span class="pr"><b data-o="speed"></b></span><span class="pr">Reach <b data-o="reach"></b></span><span class="pr">Steadiness <b data-o="steady"></b></span><span class="pr">Size <b data-o="size"></b></span></dd></div>
  <div><dt>Modifiers</dt><dd><span class="pr">Arms <b data-o="arms"></b></span><span class="pr">Power <b data-o="power"></b></span><span class="pr">Signature <b data-o="sig"></b></span></dd></div>
  <div><dt>Defenses</dt><dd><span class="pr">Ward <b data-o="wd"></b></span><span class="pr">Armor <b>11</b> + armor</span></dd></div>
  <div><dt>Armor Training</dt><dd>${o("training")}</dd></div>
  <div><dt>Main hand</dt><dd>${o("hand")}</dd></div>
</dl>
<dl class="rl picks">
  <div><dt>Folk feature</dt><dd>${o("featName", "b")} <span class="mu" data-o="featCost"></span></dd></div>
  <div><dt>Features</dt><dd>${o("features")}</dd></div>
  <div><dt>Hallmark Action</dt><dd>${o("ha", "b")}</dd></div>
  <div data-if="hasHR"><dt>Hallmark Reaction</dt><dd>${o("hr", "b")}</dd></div>
  <div data-if="hasSlots"><dt data-o="slotK"></dt><dd class="mu" data-o="slotV"></dd></div>
  <div><dt>Skills</dt><dd data-oh="skills"></dd></div>
  <div><dt>Knowledge</dt><dd><span class="pr"><b>+2</b></span>${o("knowLine")}</dd></div>
  <div><dt>Skill Talent</dt><dd>${o("talent", "b")}</dd></div>
</dl>
</div></div>`;

// ---------- the client script (mockup only): choices set a value, every number is worked out again ----------
const SCRIPT = `
const D = ${JSON.stringify(DATA)}, S = ${JSON.stringify(START)};
const H = document.documentElement, T = document.getElementById("theme"), Q = new URLSearchParams(location.search);
const setTheme = l => { H.classList.toggle("theme-light", l); H.classList.toggle("theme-dark", !l); T.textContent = l ? "Dark" : "Light"; };
setTheme(Q.get("theme") === "light"); T.onclick = () => setTheme(!H.classList.contains("theme-light"));
for (const k of ["folk", "cls", "step"]) if (Q.get(k)) S[k] = Q.get(k);
const sg = n => (n < 0 ? "\\u2212" : "+") + Math.abs(n);
const AT = ["body", "mind", "appeal", "instinct"];
function derive() {
  const f = D.folk[S.folk], c = D.cls[S.cls], o = {};
  const at = Object.fromEntries(AT.map(a => [a, f.attrs ? (f.attrs[a] || 0) : (S.hAttr.includes(a) ? 1 : 0)]));
  at[S["ca0." + S.cls]]++; at[S["ca1." + S.cls]]++;
  for (const a of AT) { o[a] = sg(at[a]); o["dc." + a] = 11 + at[a]; }
  // Health: the class's high and low values, the folk's bonuses, neither under a third of the total (Chapter 5, step 5)
  const bonus = f.attrs ? { v: f.vigor, r: f.resolve } : (S.hHigh === "vigor" ? { v: 3, r: 2 } : { v: 2, r: 3 });
  const hp = side => { let v = (side === "vigor" ? c.high : c.low) + bonus.v, r = (side === "vigor" ? c.low : c.high) + bonus.r; const t = v + r, m = Math.ceil(t / 3); if (v < m) { v = m; r = t - m; } if (r < m) { r = m; v = t - m; } return { v, r }; };
  const hv = hp("vigor"), hr = hp("resolve"), mine = hp(S["hp." + S.cls]);
  o["hpV.v"] = hv.v; o["hpV.r"] = hv.r; o["hpR.v"] = hr.v; o["hpR.r"] = hr.r;
  o.vigor = mine.v; o.resolve = mine.r; o.health = mine.v + mine.r; o.rally = c.rally + 1;
  o.speed = f.speed + c.speedMod; o.reach = f.reach; o.steady = f.steady; o.size = f.size;
  const pw = S["mod." + S.cls] === "power" ? 2 : 1, ar = 3 - pw;
  o.arms = sg(ar); o.power = sg(pw); o.sig = sg(Math.max(ar, pw)); o.wd = 11 + pw; o.training = c.training; o.hand = S.hand;
  o.folkName = f.name; o.clsName = c.name; o.clsFull = c.name + (c.sub ? ": " + c.sub : "");
  const ft = f.features[+S["feat." + S.folk]]; o.featName = ft[0]; o.featCost = ft[1];
  o.features = c.features.join(", "); o.ha = S["ha." + S.cls]; o.hr = S["hr." + S.cls] || ""; o.hasHR = c.hr;
  o.hasSlots = c.slots.length > 0; o.slotK = c.slots.map(x => x[0]).join(", "); o.slotV = "not in this mockup";
  o.talent = S.talent;
  let spent = 0, sk = [];
  for (const [k, n, a, b] of D.skills) { const p = S.pts[k] || 0; spent += p; o["pts." + k] = p; o["tot." + k + "." + a] = sg(p + at[a]); o["tot." + k + "." + b] = sg(p + at[b]);
    if (p) sk.push('<span class="pr">' + n + ' <b>+' + p + '</b> <span class="mu">' + D.AN[a] + ' ' + sg(p + at[a]) + ', ' + D.AN[b] + ' ' + sg(p + at[b]) + '</span></span>'); }
  o["tot.knowledge.mind"] = sg(D.knowBase + at.mind); o["tot.knowledge.instinct"] = sg(D.knowBase + at.instinct);
  o.spent = spent; o.skills = sk.join("") || '<span class="mu">none</span>';
  o.knowLine = [S.know0, S.know1].filter(x => x.trim()).join(" \\u00b7 ");
  const miss = [];
  if (!f.attrs && S.hAttr.length < 2) miss.push("Human: two Attributes");
  if (spent < D.points) miss.push("Skill points " + spent + " / " + D.points);
  if (!S.know0.trim() || !S.know1.trim()) miss.push("Knowledge: two subjects");
  if (!S.name.trim()) miss.push("Name");
  o.msg = miss.join(" \\u00b7 "); o.ready = !miss.length;
  o.sv0 = f.name; o.sv1 = c.name; o.sv2 = [o.ha, o.hr].filter(Boolean).join(", "); o.sv3 = spent + " / " + D.points + " \\u00b7 " + S.talent; o.sv4 = "";
  o.spentN = spent;
  return o;
}
function sync() {
  const o = derive();
  for (const e of document.querySelectorAll("[data-k]")) { const v = S[e.dataset.k], on = Array.isArray(v) ? v.includes(e.dataset.v) : String(v) === e.dataset.v; e.setAttribute("aria-pressed", on); }
  for (const e of document.querySelectorAll("[data-openk]")) e.classList.toggle("sel", S[e.dataset.openk] === e.dataset.v);
  for (const e of document.querySelectorAll("[data-k]:not([data-openk]).abar")) e.classList.toggle("sel", e.getAttribute("aria-pressed") === "true");
  for (const e of document.querySelectorAll("[data-pane]")) e.classList.toggle("on", String(S[e.dataset.pane]) === e.dataset.v);
  for (const e of document.querySelectorAll("[data-o]")) e.textContent = o[e.dataset.o] ?? "";
  for (const e of document.querySelectorAll("[data-oh]")) e.innerHTML = o[e.dataset.oh] ?? "";
  for (const e of document.querySelectorAll("[data-if]")) e.hidden = !o[e.dataset.if];
  for (const e of document.querySelectorAll("[data-row]")) e.classList.toggle("has", (S.pts[e.dataset.row] || 0) > 0);
  for (const e of document.querySelectorAll("[data-step]")) { const p = S.pts[e.dataset.step] || 0; e.disabled = +e.dataset.d > 0 ? (p >= D.cap || o.spentN >= D.points) : p <= 0; }
  for (const e of document.querySelectorAll("[data-in]")) if (document.activeElement !== e) e.value = S[e.dataset.in];
  for (const e of document.querySelectorAll("[data-create]")) e.disabled = !o.ready;
  const st = +S.step;
  for (const e of document.querySelectorAll("[data-nav]")) { const d = +e.dataset.nav; e.hidden = d > 0 && st === 4; e.disabled = d < 0 && st === 0; }
  for (const e of document.querySelectorAll("[data-last]")) e.hidden = st !== 4;
  for (const e of document.querySelectorAll("[data-notstep]")) e.hidden = st === +e.dataset.notstep;
  for (const e of document.querySelectorAll(".steps button")) { e.classList.toggle("done", +e.dataset.v < st); if (+e.dataset.v === st) e.setAttribute("aria-current", "step"); else e.removeAttribute("aria-current"); }
}
const jump = id => { const el = document.getElementById(id), sc = el?.closest(".bscroll"); if (sc) sc.scrollTop = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop; };
document.addEventListener("click", ev => {
  const e = ev.target.closest("button"); if (!e) return;
  if (e.dataset.k) { const k = e.dataset.k, v = e.dataset.v, max = +(e.parentElement.dataset.max || 0);
    if (max) { const a = S[k], i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else if (a.length < max) a.push(v); } else S[k] = v; }
  if (e.dataset.openk) S[e.dataset.openk] = e.dataset.v;
  if (e.dataset.step) { const k = e.dataset.step; S.pts[k] = (S.pts[k] || 0) + +e.dataset.d; }
  if (e.dataset.nav) S.step = String(Math.max(0, Math.min(4, +S.step + +e.dataset.nav)));
  if (e.dataset.jump) jump(e.dataset.jump);
  sync();
});
document.addEventListener("input", ev => { const e = ev.target; if (e.dataset.in) { S[e.dataset.in] = e.value; sync(); } });
sync();
if (Q.get("at")) jump(Q.get("at"));
`;

// ---------- variation A: step by step ----------
const STEPS = ["Folk", "Class", "Level 1", "Skills", "Summary"];
const rail = (k, items) => `<div class="rail">${items.map(([v, n, sub]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="false"><b><i class="mark" aria-hidden="true"></i>${n}</b><span>${sub}</span></button>`).join("")}</div>`;
const folkRail = rail("folk", Object.entries(FOLK).map(([k, f]) => [k, f.name, f.attrs ? `Vigor +${f.vigor}, Resolve +${f.resolve} &middot; Speed ${f.speed}` : `+3 and +2 &middot; Speed ${f.speed}`]));
const classRail = rail("cls", Object.entries(CLS).map(([k, c]) => [k, c.name, `${c.sub ? c.sub + " &middot; " : ""}Health ${c.high} and ${c.low} &middot; ${c.training}`]));
const tally = `<div class="tally" data-notstep="4">${AT.map(a => `<span>${AN[a]} <b data-o="${a}"></b></span>`).join("")}<i></i><span class="vig">Vigor <b data-o="vigor"></b></span><span class="res">Resolve <b data-o="resolve"></b></span><i></i><span>Speed <b data-o="speed"></b></span><i></i><span>Arms <b data-o="arms"></b></span><span>Power <b data-o="power"></b></span></div>`;
const bodyA = `<div class="win" style="--w:840px">
<div class="win-bar"><span>New character</span><button type="button" aria-label="Close">&times;</button></div>
<nav class="steps" aria-label="Steps">${STEPS.map((s, i) => `<button type="button" data-k="step" data-v="${i}"><b>${i + 1}</b><span class="sl">${s}</span><span class="sv" data-o="sv${i}"></span></button>`).join("")}</nav>
${tally}
<div class="stage">
  <div class="pane sp" data-pane="step" data-v="0"><div class="two-c">${folkRail}<div>${Object.keys(FOLK).map(k => folkPane(k, 268)).join("")}</div></div></div>
  <div class="pane sp" data-pane="step" data-v="1"><div class="two-c">${classRail}<div>${Object.keys(CLS).map(classPane).join("")}</div></div></div>
  <div class="pane sp" data-pane="step" data-v="2"><div class="hd line"><h2>${o("clsFull")} <small>Level 1</small></h2></div>${Object.keys(CLS).map(k => levelPane(k, 350)).join("")}</div>
  <div class="pane sp" data-pane="step" data-v="3"><div class="two-s"><div>${skillHead}${skillTable}</div><div>${talentHead}${talentRows}<div class="tcard">${talentCards}</div></div></div></div>
  <div class="pane sp" data-pane="step" data-v="4">${summary(false)}</div>
</div>
<footer class="foot"><span class="msg" data-o="msg"></span><span class="btns"><button type="button" class="cw-btn" data-nav="-1">Back</button><button type="button" class="cw-btn primary" data-nav="1">Next</button><button type="button" class="cw-btn primary" data-last data-create>Create</button></span></footer>
</div>`;

// ---------- variation B: one window, the sections in a column that scrolls, the character beside them ----------
const sech = (id, t, right) => `<div class="bh" id="${id}"><h2>${t}</h2>${right}</div>`;
const bodyB = `<div class="win wb" style="--w:940px">
<div class="win-bar"><span>New character</span><button type="button" aria-label="Close">&times;</button></div>
<div class="bcols">
  <div class="bmain">
    <nav class="jump" aria-label="Sections">${[["s-folk", "Folk"], ["s-class", "Class"], ["s-l1", "Level 1"], ["s-skills", "Skills"]].map(([i, t]) => `<button type="button" data-jump="${i}">${t}</button>`).join("")}</nav>
    <div class="bscroll">
      <section>${sech("s-folk", "Folk", seg("folk", Object.entries(FOLK).map(([k, f]) => [k, f.name])))}${Object.keys(FOLK).map(k => folkPane(k, 272)).join("")}</section>
      <section>${sech("s-class", "Class", seg("cls", Object.entries(CLS).map(([k, c]) => [k, c.name])))}${Object.keys(CLS).map(classPane).join("")}</section>
      <section>${sech("s-l1", "Level 1", `<span class="mu">${o("clsFull")}</span>`)}${Object.keys(CLS).map(k => levelPane(k, 300)).join("")}</section>
      <section>${sech("s-skills", "Skills", `<span class="mu">Skill points <b class="ink">${o("spent")} / 3</b> &middot; Cap <b class="ink">+2</b></span>${rest}`)}${skillTable}
        ${talentHead}<div class="cols" style="--left:272px"><div class="left">${talentRows}</div><div>${talentCards}</div></div></section>
    </div>
  </div>
  <aside class="bside">${summary(true)}</aside>
</div>
<footer class="foot"><span class="msg" data-o="msg"></span><span class="btns"><button type="button" class="cw-btn">Cancel</button><button type="button" class="cw-btn primary" data-create>Create</button></span></footer>
</div>`;

// ---------- the pages ----------
const page = (title, note, body, { css, script = SCRIPT, nav = `<a href="index.html">All</a>` } = {}) => `<!doctype html>
<html lang="en" class="theme-dark twod12-type">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${css}
</head>
<body>
<div class="mk"><span><b>${title}</b> ${note}</span><nav>${nav}<button type="button" id="theme">Light</button></nav></div>
${body}
<script>${script}</script>
</body>
</html>
`;
const LINKS = CSS.map(c => `<link rel="stylesheet" href="../../twod12/styles/${c}.css">`).join("\n") + `\n<link rel="stylesheet" href="create.css">`;
const THEME_ONLY = `const H = document.documentElement, T = document.getElementById("theme"); const setTheme = l => { H.classList.toggle("theme-light", l); H.classList.toggle("theme-dark", !l); T.textContent = l ? "Dark" : "Light"; }; setTheme(new URLSearchParams(location.search).get("theme") === "light"); T.onclick = () => setTheme(!H.classList.contains("theme-light"));`;
const index = `<div class="idx">
<h1>Character creation window</h1>
<p>Two variations of one new window: folk, class, level 1, skills, then the character. Sample: Durgan, a Dwarf Paladin. Static mockups; the choices and the steppers work, nothing else does. The rule behind each element: <a href="brief.md">brief.md</a>.</p>
<h2>A: step by step</h2>
<ul><li><a href="create-A.html">create-A.html</a>: <a href="create-A.html?step=0">Folk</a>, <a href="create-A.html?step=0&folk=human">Folk (the Human)</a>, <a href="create-A.html?step=1">Class</a>, <a href="create-A.html?step=2">Level 1</a>, <a href="create-A.html?step=3">Skills</a>, <a href="create-A.html?step=4">Summary</a></li></ul>
<h2>B: one window</h2>
<ul><li><a href="create-B.html">create-B.html</a>: <a href="create-B.html?folk=human">the Human</a>, <a href="create-B.html?at=s-class">Class</a>, <a href="create-B.html?at=s-l1">Level 1</a>, <a href="create-B.html?at=s-skills">Skills</a></li></ul>
<p>Add <code>?theme=light</code> for the light theme, <code>?cls=archer</code> or <code>?cls=sorcerer</code> for another class.</p>
</div>`;
const PAGES = [
  ["create-A.html", page("Creation window A", "step by step", bodyA, { css: LINKS })],
  ["create-B.html", page("Creation window B", "one window, the character beside the choices", bodyB, { css: LINKS })],
  ["index.html", page("Character creation window", "", index, { css: LINKS, script: THEME_ONLY, nav: "" })]
];
for (const [f, html] of PAGES) fs.writeFileSync(path.join(here, f), html);

// ---------- the self-contained copies: the CSS inlined, three font faces cut down to Latin ----------
const FONTS = { "source-sans-3.woff2": null, "source-serif-4.woff2": null, "source-serif-4-italic.woff2": null };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cw-fonts-"));
for (const f of Object.keys(FONTS)) {
  const src = path.join(SYS, "fonts", f), out = path.join(tmp, f);
  try { execFileSync("python3", ["-m", "fontTools.subset", src, `--output-file=${out}`, "--flavor=woff2", "--unicodes=U+0020-007E,U+00A0-00FF,U+2010-2026,U+2212,U+25B6-25B8", "--layout-features=kern,liga,lnum,tnum,smcp,c2sc"], { stdio: "pipe" }); FONTS[f] = fs.readFileSync(out); }
  catch (e) { console.log("fontTools not used for", f, "(the whole face is inlined)"); FONTS[f] = fs.readFileSync(src); }
}
fs.rmSync(tmp, { recursive: true, force: true });
const own = fs.readFileSync(path.join(here, "create.css"), "utf8").replace(/url\("\.\.\/\.\.\/twod12\/fonts\/([^"]+)"\)/g, (m, f) => `url(data:font/woff2;base64,${FONTS[f].toString("base64")})`);
if (/url\("\.\.\//.test(own)) throw new Error("a font face of create.css is not inlined");
const sys = CSS.map(c => fs.readFileSync(path.join(SYS, "styles", `${c}.css`), "utf8")).join("\n");
const INLINE = `<style>${sys}\n${own}</style>`;
fs.mkdirSync(path.join(here, "standalone"), { recursive: true });
for (const [f, title, note, body, script, nav] of [["create-A.html", "Creation window A", "step by step", bodyA, SCRIPT, `<a href="create-B.html">B</a>`], ["create-B.html", "Creation window B", "one window, the character beside the choices", bodyB, SCRIPT, `<a href="create-A.html">A</a>`]]) {
  const html = page(title, note, body, { css: INLINE, script, nav });
  fs.writeFileSync(path.join(here, "standalone", f), html);
  console.log("standalone/" + f, Math.round(html.length / 1024) + " KB");
}
console.log("built");
