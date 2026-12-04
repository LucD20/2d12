// NPC Builder mockups (A and B): the page's script. Mockup only; nothing here is loaded by the system.
// Every number is Chapter 14's (book/rules-src/14-bestiary.md): the ranks, "Ratings", "Pricing what a creature adds", "The Encounter Score".
(() => {
const V = window.NB.variant, Q = new URLSearchParams(location.search), H = document.documentElement, $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sg = n => (n < 0 ? "−" : "+") + Math.abs(n);
const half = n => { const r = Math.round(n * 2) / 2; return (Math.floor(r) || (r % 1 ? "" : "0")) + (r % 1 ? "½" : ""); };
const r5 = n => Math.floor(n / 5 + 0.5) * 5, rnd = n => Math.floor(n + 0.5);

// ---- Chapter 14 ----
const RANKS = {
  minion: { label: "Minion", cv: 30, ap: 3, fight: 7, ref: "lo" },
  grunt: { label: "Grunt", cv: 50, health: 24, ap: 3, fight: 21, ref: "lo", one: [11.5, 18], two: [5.5, 9.5] },
  standard: { label: "Standard", cv: 100, health: 50, ap: 4, fight: 42, ref: "hi", one: [15, 23.5], two: [11, 17] },
  elite: { label: "Elite", cv: 200, health: 99, ap: 4, fight: 85, ref: "hi", one: [15, 23.5], two: [11, 17], enc: 17 }
};
// a damage line: [flat, die, exploding]; the rank's Basic attack (Tier 2, Tier 3, Critical) and its 2 AP Round Action to each of up to two
const REF = {
  lo: { b2: [0, 10, 0], b3: [1, 12, 0], crit: [0, 10, 1], two2: [0, 10, 0], two3: [3, 12, 0], ling: [0, 10, 0] },
  hi: { b2: [1, 10, 1], b3: [7, 12, 1], crit: [0, 10, 1], two2: [5, 12, 0], two3: [11, 12, 0], ling: [0, 10, 0] }
};
const FAC = { "-1": 0.8, 0: 1, 1: 1.25 }, RN = { "-1": "Low", 0: "Moderate", 1: "High" };
const PROPS = [["health", "Health", 12], ["damage", "Damage", 12], ["ad", "Armor Defense", 2], ["wd", "Ward Defense", 2], ["arms", "Arms Modifier", 3], ["power", "Power Modifier", 3]];
const ROLES = {
  striker: ["Striker", "Hits hardest and drops fast", "Damage High, Health Low"],
  soldier: ["Soldier", "Holds its ground and punishes an enemy that moves", "Health High, Defenses High, damage Low"],
  skirmisher: ["Skirmisher", "Moves in, strikes, gets out", "Defenses High, Health Low, Speed High"],
  artillery: ["Artillery", "Attacks from range; has an Area", "Damage High, Health Low, Defenses Low"],
  controller: ["Controller", "Sets conditions that land", "Modifiers High, damage Low"],
  leader: ["Leader", "Helps its allies", "All Moderate"]
};
const ATTR = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
const SIZES = ["", "Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan", "Titanic"];
const SUB = window.NB.subtypes, TAGS = window.NB.tags, SKILLS = window.NB.skills;
const dAvg = (d, x) => (x ? { 4: 3.3, 6: 4.2, 8: 5.1, 10: 6, 12: 7 }[d] : (d + 1) / 2);   // the book: 1d10! about 6, 1d12! about 7
// "Damage x": the line's average times the rating; the dice kept, the flat number moved, rounded; a die a size smaller when the flat number would go under 0
const rate = ([flat, d, x], f) => {
  const t = (flat + dAvg(d, x)) * f; let dd = d, nf = rnd(t - dAvg(dd, x));
  while (nf < 0 && dd > 4) { dd -= 2; nf = rnd(t - dAvg(dd, x)); }
  return (nf > 0 ? nf + " + " : "") + "1d" + dd + (x ? "!" : "");
};

// ---- the creature (the Orc Warrior) ----
const S = {
  name: "Orc Warrior", rank: Q.get("rank") || "standard", role: Q.get("role") ?? "soldier",
  r: Object.fromEntries(PROPS.map(([k]) => [k, +(Q.get(k) || 0)])), speed: +(Q.get("speed") || 5),
  share: 31 / 50, attrs: { body: 2, instinct: 1, appeal: 1, mind: -1 }, reach: 1, size: 3, steady: 0, ticks: 3,
  tags: [], tagOpen: false, rw: [], rwT: "Fi", rwN: 3,
  items: window.NB.items.map((c, i) => ({ id: "i" + i, ...c, px: "dmg", n: 0 })),
  ck: "Orcs fight harder once they bleed.", skill: "Survival", rare: false,
  edit: Q.get("edit") !== "0", pick: Q.get("pick") === "1", seq: 0
};
if (Q.get("rw")) S.rw = [{ k: "resist", t: "Ps", n: 3 }, { k: "weak", t: "Ho", n: 3 }, { k: "immune", t: "Co" }];
if (Q.get("tags")) S.tags = Q.get("tags").split(",");
const addItem = (kind, n = 0) => S.items.push({ id: "n" + (++S.seq), kind, name: "New " + KIND[kind], fresh: true, px: "dmg", n });
const KIND = { basic: "Basic attack", action: "Action", reaction: "Reaction", feature: "Feature" };
if (Q.get("x")) addItem("reaction", +Q.get("x"));

// ---- everything worked out from it ----
function derive() {
  const R = RANKS[S.rank], minion = S.rank === "minion", fD = FAC[S.r.damage], ref = REF[R.ref];
  const health = minion ? 0 : rnd(R.health * FAC[S.r.health]), third = Math.ceil(health / 3);
  const vigor = minion ? 0 : Math.min(health - third, Math.max(third, Math.round(health * S.share)));
  const steps = PROPS.map(([k, label, p]) => ({ k, label, p, r: k === "health" && minion ? 0 : S.r[k], off: k === "health" && minion }));
  const pct = steps.reduce((t, s) => t + s.r * s.p, 0) + (S.speed - 5) * 5;
  const fight = R.fight * fD;
  let nR = 0, nF = 0, X = 0, Y = 0;
  const items = S.items.map(it => {
    const free = (it.kind === "reaction" && ++nR === 1) || (it.kind === "feature" && ++nF === 1), base = it.kind === "basic" || (it.kind === "action" && !it.fresh);
    const px = minion ? "dmg" : it.px, m = !it.n ? 1 : px === "dmg" ? Math.sqrt(1 + it.n / fight) : it.n > 0 ? Math.sqrt(1 + it.n / health) : 1 / Math.sqrt(1 + -it.n / health);
    if (px === "dmg") X += it.n; else Y += it.n;
    return { ...it, px, free, base, m, place: it.n ? "×" + m.toFixed(2) : free ? "free" : base ? "the rank’s" : "×1.00" };
  });
  const mult = Math.sqrt(1 + X / fight) * (minion || !Y ? 1 : Y > 0 ? Math.sqrt(1 + Y / health) : 1 / Math.sqrt(1 + -Y / health));
  const cv = r5(R.cv * (1 + pct / 100) * mult), c = cv / 100;
  const dice = k => rate(ref[k], fD);
  const score = n => {   // (T^2 + Q) / (2 N^2) x 100, four PCs; past one Minion a PC, each further Minion counts half
    const full = minion ? Math.min(n, 4) : n, rest = n - full, T = full * c + rest * c / 2, Qs = full * c * c + rest * c * c / 4;
    return rnd((T * T + Qs) / 32 * 100);
  };
  const band = s => (s <= 25 ? "Easy" : s <= 45 ? "Normal" : s <= 55 ? "Hard" : "Deadly");
  const counts = { minion: [4, 6, 8, 12], grunt: [2, 3, 4, 6], standard: [1, 2, 3, 4], elite: [1, 2, 3] }[S.rank];
  const low = Object.entries(S.attrs).sort((a, b) => a[1] - b[1])[0];
  const danger = items.filter(i => i.kind !== "feature" && !i.fresh).map((i, n) => ({ i, n, enc: i.frequency === "Encounter" ? 1 : 0, ap: parseInt(i.cost) || 0 })).sort((a, b) => b.enc - a.enc || b.ap - a.ap || a.n - b.n).map(x => x.i.name);
  return { R, minion, fD, health, vigor, resolve: health - vigor, third, steps, pct, fight, items, mult, cv, dice, score, band, counts, low, danger,
    ad: 13 + S.r.ad, wd: 13 + S.r.wd, arms: 2 + S.r.arms, power: 2 + S.r.power };
}

// ---- pieces ----
const seg = (act, opts, on, extra = "") => `<span class="seg" role="group"${extra}>${opts.map(([v, l, dis]) => `<button type="button" data-a="${act}" data-v="${v}" aria-pressed="${String(v) === String(on)}"${dis ? " disabled" : ""}>${l}</button>`).join("")}</span>`;
const step = (act, val, k = "", lab = "") => `<span class="step"><button type="button" data-a="${act}" data-k="${k}" data-d="-1" aria-label="${lab} less">&minus;</button><span class="n">${val}</span><button type="button" data-a="${act}" data-k="${k}" data-d="1" aria-label="${lab} more">+</button></span>`;
const pc = p => (p ? `${sg(p)}%` : "");
const subStyle = t => `style="--sc-d:${SUB[t][1]};--sc-l:${SUB[t][2]}"`;
const fmt = s => esc(s).replace(/\[\[([^\]]*)\]\]/g, "$1")
  .replace(/\[(V|R)\] ([^;.]*?)(?= (?:Sl|Pi|Bl)\b)/g, (m, p, x) => `<span class="pool-${p === "V" ? "b" : "m"}">[${p}] ${x}</span>`)
  .replace(/ (Sl|Pi|Bl)\b/g, (m, k) => ` <span class="dcode" ${subStyle(k)}>${k}</span>`);
const fqKey = c => ({ "At-will": "atwill", Round: "round", Turn: "turn", Encounter: "encounter" })[c.frequency] ?? "passive";
const dots = a => a.map(esc).join(`<i class="st-dot">&middot;</i>`);
const cap = s => s[0].toUpperCase() + s.slice(1);
function card(c, D) {   // the system's Action card body (.twod12.acard.d2.st) under a header bar in its Frequency's color
  if (c.fresh) return `<div class="fcard fq-passive"><div class="fbar plain"><span class="nm">${esc(c.name)}</span><span class="fc">${KIND[c.kind]}</span></div><div class="drop">Not written yet</div></div>`;
  let out = "", open = false;
  for (const l of c.body) {
    const text = l.refs ? l.text.replace(/\{(\d)\}/g, (m, i) => D.dice(l.refs[i])) : l.text;
    const t = /^Tier (\d)/.exec(l.label), cls = t ? ` st-tier t${t[1]}` : l.label === "Critical" ? " st-tier crit" : "";
    if (cls && !open) { out += `<div class="st-tiers">`; open = true; } if (!cls && open) { out += `</div>`; open = false; }
    out += `<div class="st-l${cls}"><b>${esc(l.label)}</b><span>${fmt(text)}</span></div>`;
  }
  if (open) out += "</div>";
  const grid = [["Distance", c.distance], ["Target", c.target]].filter(x => x[1]).map(([k, v]) => `<span><b>${k}:</b> ${esc(v)}</span>`).join("");
  return `<div class="fcard fq-${fqKey(c)}"><div class="fbar${c.frequency ? "" : " plain"}"><span class="nm">${esc(c.name)}</span><span class="fc">${esc(c.frequency ? `${c.frequency} · ${c.cost}` : "Feature")}</span></div>
<div class="twod12 acard d2 st"><div class="st-flavor">${esc(c.flavor)}</div>${(c.traits ?? []).length ? `<div class="st-traits">${dots(c.traits.map(cap))}</div>` : ""}${grid ? `<div class="st-grid">${grid}</div>` : ""}${out}</div></div>`;
}
// what an item adds to the CV: its place, its riders' margin, the count (X damage or Y Health in a fight)
const priceCtl = (it, D) => `${D.minion || it.kind === "basic" || it.base ? "" : seg("px", [["dmg", "damage"], ["hp", "Health"]], it.px, ` data-k="${it.id}"`)}${step("n", it.n > 0 ? "+" + it.n : it.n < 0 ? "−" + -it.n : "0", it.id, it.name)}`;
const plate = (D, cls = "") => `<header class="plate rk ${cls}" style="--rk:var(--ui-rk-${S.rank})"><h1 data-o="name">${esc(S.name)}</h1><div class="pr"><b>${D.R.label}${S.role ? " " + ROLES[S.role][0] : ""}</b><span>Level 1 &middot; CV ${D.cv}</span></div></header>`;
const rwLines = (D, edit) => [["immune", "Immune"], ["resist", "Resist"], ["weak", "Weak"]].map(([k, l]) => {
  const chips = S.rw.map((x, i) => ({ ...x, i })).filter(x => x.k === k).map(x => `<span class="rwc" ${subStyle(x.t)}><i>${SUB[x.t][0]}</i>${x.n ? ` <b>${x.n}</b>` : ""}${edit ? `<button type="button" data-a="rwDel" data-v="${x.i}" aria-label="Remove ${l} ${SUB[x.t][0]}">&times;</button>` : ""}</span>`).join("");
  return !chips && !edit ? "" : `<div><dt>${l}</dt><dd>${chips || `<span class="mu">&mdash;</span>`}</dd></div>`;
}).join("");
const rwAdd = () => `<div class="rwadd"><span class="types">${Object.entries(SUB).map(([k, v]) => `<button type="button" data-a="rwT" data-v="${k}" aria-pressed="${S.rwT === k}" ${subStyle(k)}>${v[0]}</button>`).join("")}</span><span class="go">${step("rwN", S.rwN, "", "Number")}<button type="button" class="btn" data-a="rwAdd" data-v="resist">Resist</button><button type="button" class="btn" data-a="rwAdd" data-v="weak">Weak</button><button type="button" class="btn" data-a="rwAdd" data-v="immune">Immune</button></span></div>`;
const tagLine = edit => `${S.tags.map(t => `<span class="rwc"><i class="ink">${esc(t)}</i>${edit ? `<button type="button" data-a="tagDel" data-v="${esc(t)}" aria-label="Remove ${esc(t)}">&times;</button>` : ""}</span>`).join("") || (edit ? "" : `<span class="mu">&mdash;</span>`)}${edit ? `<button type="button" class="btn quiet" data-a="tagOpen" aria-expanded="${S.tagOpen}">+ Tag</button>` : ""}${edit && S.tagOpen ? `<span class="taglist">${TAGS.filter(t => !S.tags.includes(t)).map(t => `<button type="button" data-a="tagAdd" data-v="${t}">${t}</button>`).join("")}</span>` : ""}`;
const hurts = () => S.rw.length ? S.rw.map(x => `${cap(x.k)} ${SUB[x.t][0]}${x.n ? " " + x.n : ""}`).join(" · ") : "no Resistance, Weakness or Immunity";
const assess = (D, edit) => `<div class="as"><dt>Assess</dt><dd>${edit ? `<select data-i="skill" aria-label="Assess skill">${["", ...SKILLS].map(s => `<option value="${s}"${s === S.skill ? " selected" : ""}>${s || "No skill"}</option>`).join("")}</select>${seg("rare", [["0", "DC 13"], ["1", "DC 16, rare"]], S.rare ? 1 : 0)}` : `${S.skill ? esc(S.skill) + " with " : ""}Mind or Instinct &middot; <b>DC ${S.rare ? 16 : 13}</b>${S.rare ? " (rare)" : ""}`}</dd></div>
<div class="sub"><dt>Hurts</dt><dd>${hurts()}</dd></div>
<div class="sub"><dt>Guard</dt><dd>Armor Defense ${D.ad} &middot; Ward Defense ${D.wd}</dd></div>
<div class="sub"><dt>Weak spot</dt><dd>${ATTR[D.low[0]]} DC ${11 + D.low[1]}</dd></div>
<div class="sub"><dt>Danger</dt><dd>${D.danger.length ? `${esc(D.danger[0])}${D.danger.length > 1 ? ` <span class="mu">then ${D.danger.slice(1).map(esc).join(", ")}</span>` : ""}` : "&mdash;"}</dd></div>`;
const attrsText = () => Object.entries(S.attrs).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${ATTR[k]} ${sg(v)}`).join(" &middot; ");
const frame = D => `Speed ${S.speed} &middot; Reach ${S.reach} &middot; ${SIZES[S.size]} (${S.size}) &middot; Steadiness ${S.steady} &middot; ${D.R.ap} AP`;
// the printed stat block's lines (read only)
const readLines = D => `<dl class="rl">
<div><dt>${D.minion ? "Ticks" : "Health"}</dt><dd>${D.minion ? `<b>${S.ticks}</b>` : `<b>${D.health}</b> &middot; <span class="vig">Vigor ${D.vigor}</span> &middot; <span class="res">Resolve ${D.resolve}</span>`}</dd></div>
<div><dt>Defenses</dt><dd>Armor Defense <b>${D.ad}</b> &middot; Ward Defense <b>${D.wd}</b></dd></div>
<div><dt>Modifiers</dt><dd>Arms <b>${sg(D.arms)}</b> &middot; Power <b>${sg(D.power)}</b></dd></div>
<div><dt>Attributes</dt><dd>${attrsText()}</dd></div>
<div><dt>Frame</dt><dd>${frame(D)}</dd></div>
${rwLines(D, false)}${S.tags.length ? `<div><dt>Tag</dt><dd>${S.tags.map(esc).join(", ")}</dd></div>` : ""}
<div><dt>Common knowledge</dt><dd>${esc(S.ck) || "&mdash;"}</dd></div>
${assess(D, false)}</dl>`;
const eliteSlot = D => (D.R.enc && !D.items.some(i => i.frequency === "Encounter") ? `<div class="slot"><b>Encounter Action</b><span>about ${half(D.R.enc * D.fD)} damage to Health</span><span class="r">not written</span></div>` : "");
const cvCells = D => `<div class="cells"><div class="big"><span>CV</span><b>${D.cv}</b></div><div><span>${D.R.label}</span><b>${D.R.cv}</b></div><div><span>Ratings</span><b>${D.pct ? sg(D.pct) + "%" : "+0%"}</b></div><div><span>What it adds</span><b>&times;${D.mult.toFixed(2)}</b></div></div>`;
const fights = D => `<div class="fights"><span class="lab">Against 4 PCs</span>${D.counts.map(n => { const s = D.score(n), b = D.band(s); return `<span class="f${b === "Normal" ? " nrm" : ""}"><b>${n}</b> <i>${s}</i> ${b}</span>`; }).join("")}</div>`;
const rankSeg = () => seg("rank", Object.entries(RANKS).map(([k, v]) => [k, v.label]), S.rank);
const roleSeg = () => seg("role", [["", "None"], ...Object.entries(ROLES).map(([k, v]) => [k, v[0]])], S.role);
const attrSteps = () => Object.keys(ATTR).map(k => `<label class="fld">${ATTR[k]} ${step("attr", sg(S.attrs[k]), k, ATTR[k])}</label>`).join("");
const frameSteps = D => `<label class="fld">Reach ${step("reach", S.reach, "", "Reach")}</label><label class="fld">Size ${step("size", `${SIZES[S.size]} (${S.size})`, "", "Size")}</label><label class="fld">Steadiness ${step("steady", S.steady, "", "Steadiness")}</label>`;
const speedSeg = () => seg("speed", [3, 4, 5, 6, 7, 8].map(v => [v, v]), S.speed);
const refLine = D => (D.R.one ? `${half(D.R.one[0] * D.fD)} / ${half(D.R.one[1] * D.fD)} to one creature &middot; ${half(D.R.two[0] * D.fD)} / ${half(D.R.two[1] * D.fD)} to each of two` : "");
const val = (D, k) => ({ health: D.minion ? `${S.ticks} ticks` : D.health, damage: `${D.dice("b2")} / ${D.dice("b3")}`, ad: D.ad, wd: D.wd, arms: sg(D.arms), power: sg(D.power) })[k];
const pickWin = () => (S.pick ? `<div class="ovl" data-a="pickClose"><div class="pwin" role="dialog" aria-label="Add to the creature"><div class="cw-head"><h1>Add to ${esc(S.name)}</h1></div><div class="cw-body">${[["action", "An Action", "Any AP cost, any Frequency"], ["reaction", "A Reaction", "The first one is free"], ["feature", "A Feature", "The first one is free"]].map(([k, t, s]) => `<button type="button" class="pw-opt" data-a="pickAdd" data-v="${k}"><b>${t}</b><span>${s}</span></button>`).join("")}</div><div class="cw-foot"><button type="button" class="btn" data-a="pickClose">Cancel</button></div></div></div>` : "");

// ---- A: the stat block edits in place ----
function viewA(D) {
  const e = S.edit;
  const prow = s => `<div class="pr-row"><dt>${s.off ? "Ticks" : s.label}</dt><dd>${s.k === "health" && !D.minion ? `<b>${D.health}</b><span class="gap"></span><span class="vig">Vigor</span> ${step("vig", D.vigor, "", "Vigor")} <span class="res">Resolve ${D.resolve}</span>` : s.k === "health" ? step("ticks", S.ticks, "", "Ticks") : `<b>${val(D, s.k)}</b>${s.k === "damage" ? ` <span class="mu">Basic attack</span>` : ""}`}</dd><dd class="ctl">${seg("rate", [[-1, "Low"], [0, "Moderate"], [1, "High"]].map(o => [...o, s.off]), s.r, ` data-k="${s.k}"`)}</dd><dd class="pc">${pc(s.r * s.p)}</dd></div>`;
  const lines = !e ? readLines(D) : `<dl class="rl ed">
<div><dt>Rank</dt><dd>${rankSeg()}</dd></div>
<div><dt>Role</dt><dd>${roleSeg()}${S.role ? `<div class="mu job">${ROLES[S.role][1]}</div>` : ""}</dd></div>
${D.steps.map(prow).join("")}
${D.R.one ? `<div class="pr-row"><dt>Round Action</dt><dd class="wide">${refLine(D)}</dd></div>` : ""}
<div class="pr-row"><dt>Speed</dt><dd><b>${S.speed}</b></dd><dd class="ctl">${speedSeg()}</dd><dd class="pc">${pc((S.speed - 5) * 5)}</dd></div>
<div><dt>Attributes</dt><dd class="flds">${attrSteps()}</dd></div>
<div><dt>Frame</dt><dd class="flds">${frameSteps(D)}<span class="fld">${D.R.ap} AP</span></dd></div>
${rwLines(D, true)}<div><dt></dt><dd>${rwAdd()}</dd></div>
<div><dt>Tags</dt><dd class="flds">${tagLine(true)}</dd></div>
<div><dt>Common knowledge</dt><dd><input class="in txt" data-i="ck" value="${esc(S.ck)}" aria-label="Common knowledge"></dd></div>
${assess(D, true)}</dl>`;
  const acts = D.items.map(it => `${card(it, D)}${e ? `<div class="price"><span><b>${KIND[it.kind]}</b>${it.margin ? `<span class="mu">${it.margin}</span>` : ""}</span><span class="r">${priceCtl(it, D)}<b class="pl">${it.place}</b><button type="button" class="x" data-a="del" data-v="${it.id}" aria-label="Remove ${esc(it.name)}">&times;</button></span></div>` : ""}`).join("");
  return `<div class="win${e ? " editing" : ""}" style="--w:720px"><div class="win-bar"><span>${esc(S.name)} &middot; NPC</span><button type="button" aria-label="Close">&times;</button></div>
<header class="plate rk" style="--rk:var(--ui-rk-${S.rank})">${e ? `<input class="nm-in" data-i="name" value="${esc(S.name)}" aria-label="Name">` : `<h1>${esc(S.name)}</h1>`}<div class="pr"><b>${D.R.label}${S.role ? " " + ROLES[S.role][0] : ""}</b><span>Level 1 &middot; CV ${D.cv}</span></div><button type="button" class="btn plate-btn" data-a="edit">${e ? "Done" : "Edit"}</button></header>
${e ? cvCells(D) + fights(D) : ""}
<div class="pg">${lines}
<h2>Actions${e ? `<button type="button" class="btn quiet aside" data-a="pick">+ Add</button>` : ""}</h2>
${acts}${eliteSlot(D)}</div></div>${pickWin()}`;
}

// ---- B: the builder's form beside the stat block ----
function viewB(D) {
  const cell = (s, v) => { const f = FAC[v], d = k => rate(REF[D.R.ref][k], f); const t = { health: D.minion ? "&mdash;" : rnd(D.R.health * f), damage: `${d("b2")}<br>${d("b3")}`, ad: 13 + v, wd: 13 + v, arms: sg(2 + v), power: sg(2 + v) }[s.k]; return `<td><button type="button" class="cellb" data-a="rate" data-k="${s.k}" data-v="${v}" aria-pressed="${s.r === v}" aria-label="${s.label} ${RN[v]}"${s.off ? " disabled" : ""}>${t}</button></td>`; };
  const table = `<table class="rt"><thead><tr><th></th><th>Low</th><th>Moderate</th><th>High</th><th class="pc">CV</th></tr></thead><tbody>
${D.steps.map(s => `<tr><th>${s.label}${s.k === "damage" ? `<small>Basic attack, Tier 2 and Tier 3</small>` : ""}</th>${cell(s, -1)}${cell(s, 0)}${cell(s, 1)}<td class="pc">${pc(s.r * s.p)}</td></tr>`).join("")}
<tr><th>Speed</th><td colspan="3"><span class="spd">${[3, 4, 5, 6, 7, 8].map(v => `<button type="button" class="cellb" data-a="speed" data-v="${v}" aria-pressed="${S.speed === v}" aria-label="Speed ${v}">${v}</button>`).join("")}</span></td><td class="pc">${pc((S.speed - 5) * 5)}</td></tr>
</tbody><tfoot><tr><th colspan="4">Ratings</th><td class="pc"><b>${D.pct ? sg(D.pct) : "+0"}%</b></td></tr></tfoot></table>`;
  const rows = D.items.map(it => `<div class="arow"><span class="cost">${esc(it.fresh ? "—" : it.kind === "feature" ? "Passive" : it.cost)}</span><span class="nm"><b>${esc(it.name)}</b><small>${KIND[it.kind]}${it.frequency ? ` · ${it.frequency}` : ""}${it.margin ? ` · ${it.margin}` : ""}</small></span><span class="r">${priceCtl(it, D)}<b class="pl">${it.place}</b><button type="button" class="x" data-a="del" data-v="${it.id}" aria-label="Remove ${esc(it.name)}">&times;</button></span></div>`).join("");
  return `<div class="win editing" style="--w:1180px"><div class="win-bar"><span>${esc(S.name)} &middot; NPC &middot; Builder</span><button type="button" aria-label="Close">&times;</button></div>
<div class="bcols"><div class="form">
<div class="top"><input class="nm-in" data-i="name" value="${esc(S.name)}" aria-label="Name"><div class="cvbig"><span>CV</span><b>${D.cv}</b></div></div>
<h2><i>1</i>Rank</h2><div class="ln">${rankSeg()}<span class="mu r">${D.minion ? "" : `Health ${D.R.health} &middot; `}${D.R.ap} AP &middot; CV ${D.R.cv}</span></div>
<h2><i>2</i>Role</h2><div class="ln">${roleSeg()}</div>${S.role ? `<div class="ln sub2"><span>${ROLES[S.role][1]}</span><span class="mu r">Often: ${ROLES[S.role][2]}</span></div>` : ""}
<h2><i>3</i>Ratings</h2>${table}
${D.R.one ? `<div class="ln"><b>Round Action, 2 AP</b><span class="r">${refLine(D)}</span></div>` : ""}
<h2><i>4</i>Free moves</h2>
<dl class="rl ed">${D.minion ? `<div><dt>Ticks</dt><dd>${step("ticks", S.ticks, "", "Ticks")}</dd></div>` : `<div><dt>Health ${D.health}</dt><dd class="flds"><span class="fld"><span class="vig">Vigor</span> ${step("vig", D.vigor, "", "Vigor")}</span><span class="res">Resolve ${D.resolve}</span></dd></div>`}
<div><dt>Attributes</dt><dd class="flds">${attrSteps()}</dd></div>
<div><dt>Frame</dt><dd class="flds">${frameSteps(D)}</dd></div>
${rwLines(D, true)}<div><dt></dt><dd>${rwAdd()}</dd></div>
<div><dt>Tags</dt><dd class="flds">${tagLine(true)}</dd></div></dl>
<h2><i>5 &middot; 6</i>Actions, and what they add<button type="button" class="btn quiet aside" data-a="pick">+ Add</button></h2>
${rows}${eliteSlot(D)}
<h2><i>7</i>Combat Value</h2>
<table class="sum"><tr><th>${D.R.label}</th><td>${D.R.cv}</td></tr><tr><th>Ratings</th><td>${D.pct ? sg(D.pct) : "+0"}%</td></tr><tr><th>What it adds</th><td>&times;${D.mult.toFixed(2)}</td></tr><tr class="tot"><th>CV</th><td>${D.cv}</td></tr></table>
${fights(D)}
<h2>Knowledge</h2>
<dl class="rl ed"><div><dt>Common knowledge</dt><dd><input class="in txt" data-i="ck" value="${esc(S.ck)}" aria-label="Common knowledge"></dd></div>
<div class="as"><dt>Assess</dt><dd><select data-i="skill" aria-label="Assess skill">${["", ...SKILLS].map(s => `<option value="${s}"${s === S.skill ? " selected" : ""}>${s || "No skill"}</option>`).join("")}</select>${seg("rare", [["0", "DC 13"], ["1", "DC 16, rare"]], S.rare ? 1 : 0)}</dd></div></dl>
</div>
<div class="prev">${plate(D)}<div class="pg">${readLines(D)}<h2>Actions</h2>${D.items.map(it => card(it, D)).join("")}${eliteSlot(D)}</div></div>
</div></div>${pickWin()}`;
}

// ---- the page ----
const root = $("#app");
function render() {
  const y = scrollY, f = document.activeElement?.dataset?.i;
  root.innerHTML = (V === "A" ? viewA : viewB)(derive());
  if (f) root.querySelector(`[data-i="${f}"]`)?.focus();
  scrollTo(0, y);
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
root.addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]"); if (!b || b.disabled) return;
  if (b.dataset.a === "pickClose" && ev.target !== b && !ev.target.closest("button")) return;
  const { a, v, k } = b.dataset, d = +b.dataset.d, D = derive(), it = S.items.find(i => i.id === k);
  ({
    rank: () => { S.rank = v; }, role: () => { S.role = v; }, rate: () => { S.r[k] = +v; }, speed: () => { S.speed = +v; },
    vig: () => { S.share = clamp(D.vigor + d, D.third, D.health - D.third) / D.health; },
    ticks: () => { S.ticks = clamp(S.ticks + d, 1, 4); }, attr: () => { S.attrs[k] = clamp(S.attrs[k] + d, -2, 4); },
    reach: () => { S.reach = clamp(S.reach + d, 1, 4); }, size: () => { S.size = clamp(S.size + d, 1, 7); }, steady: () => { S.steady = clamp(S.steady + d, 0, 4); },
    rwT: () => { S.rwT = v; }, rwN: () => { S.rwN = clamp(S.rwN + d, 1, 9); },
    rwAdd: () => { S.rw = S.rw.filter(x => !(x.t === S.rwT && (x.k === v || v === "immune" || x.k === "immune"))); S.rw.push(v === "immune" ? { k: v, t: S.rwT } : { k: v, t: S.rwT, n: S.rwN }); },
    rwDel: () => { S.rw.splice(+v, 1); }, tagOpen: () => { S.tagOpen = !S.tagOpen; }, tagAdd: () => { S.tags.push(v); S.tagOpen = false; }, tagDel: () => { S.tags = S.tags.filter(t => t !== v); },
    px: () => { it.px = v; if (v === "dmg" && it.n < 0) it.n = 0; }, n: () => { it.n = clamp(it.n + d, it.px === "hp" ? -30 : 0, 60); },
    del: () => { S.items = S.items.filter(i => i.id !== v); }, pick: () => { S.pick = true; }, pickClose: () => { S.pick = false; },
    pickAdd: () => { addItem(v); S.pick = false; }, edit: () => { S.edit = !S.edit; }, rare: () => { S.rare = v === "1"; }
  })[a]?.();
  render();
});
root.addEventListener("input", ev => { const i = ev.target.dataset.i; if (!i) return; S[i] = ev.target.value; if (i === "name") for (const n of root.querySelectorAll('[data-o="name"]')) n.textContent = S.name; });
root.addEventListener("change", ev => { if (ev.target.dataset.i) render(); });
const T = $("#theme"), setTheme = l => { H.classList.toggle("theme-light", l); H.classList.toggle("theme-dark", !l); T.textContent = l ? "Dark" : "Light"; };
setTheme(Q.get("theme") === "light"); T.onclick = () => setTheme(!H.classList.contains("theme-light"));
render();
})();
