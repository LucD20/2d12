// NPC Builder mockup, the remake (builder.html): the page's script. Mockup only; nothing here is loaded by the system.
// A rating is a preset, never a lock: every property is a plain field, and Low / Moderate / High are cells that fill it.
// The numbers are Chapter 14's (book/rules-src/14-bestiary.md): the ranks, "An NPC's numbers", "Ratings", "The Encounter Score".
(() => {
const NB = window.NB, Q = new URLSearchParams(location.search), H = document.documentElement, $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sg = n => (n < 0 ? "−" : "+") + Math.abs(n);
const r5 = n => Math.floor(n / 5 + 0.5) * 5, rnd = n => Math.floor(n + 0.5);
const num = v => { const n = parseInt(String(v).replace(/−/g, "-").replace(/[^\d-]/g, ""), 10); return Number.isNaN(n) ? null : n; };
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---- Chapter 14 ----
const RANKS = {
  minion: { label: "Minion", cv: 30, ap: 3, ref: "lo" },
  grunt: { label: "Grunt", cv: 50, health: 24, ap: 3, ref: "lo" },
  standard: { label: "Standard", cv: 100, health: 50, ap: 4, ref: "hi" },
  elite: { label: "Elite", cv: 200, health: 99, ap: 4, ref: "hi" }
};
// a damage line: [flat, die, exploding]; the rank's Basic attack (Tier 2, Tier 3, Critical) and the sample's other lines
const REF = {
  lo: { b2: [0, 10, 0], b3: [1, 12, 0], crit: [0, 10, 1], two2: [0, 10, 0], two3: [3, 12, 0], ling: [0, 10, 0] },
  hi: { b2: [1, 10, 1], b3: [7, 12, 1], crit: [0, 10, 1], two2: [5, 12, 0], two3: [11, 12, 0], ling: [0, 10, 0] }
};
const FAC = [0.8, 1, 1.25], RN = ["Low", "Moderate", "High"];
const ROLES = { striker: "Striker", soldier: "Soldier", skirmisher: "Skirmisher", artillery: "Artillery", controller: "Controller", leader: "Leader" };
const ATTR = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
const SIZES = ["", "Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan", "Titanic"];
const KIND = { basic: "Basic attack", action: "Action", reaction: "Reaction", feature: "Feature" };
const RW = [["immune", "Immunity"], ["resist", "Resistance"], ["weak", "Weakness"]];   // the system's words today (sheetmodel.mjs dmgModLines)
const SUB = NB.subtypes, TAGS = NB.tags, SKILLS = NB.skills;
const dAvg = (d, x) => (x ? ({ 4: 3.3, 6: 4.2, 8: 5.1, 10: 6, 12: 7 }[d] ?? (d + 1) / 2 * d / (d - 1)) : (d + 1) / 2);   // the book: 1d10! about 6, 1d12! about 7
const rate = ([flat, d, x], f) => {   // "Damage x": the dice kept, the flat number moved, rounded
  const t = (flat + dAvg(d, x)) * f; let dd = d, nf = rnd(t - dAvg(dd, x));
  while (nf < 0 && dd > 4) { dd -= 2; nf = rnd(t - dAvg(dd, x)); }
  return (nf > 0 ? nf + " + " : "") + "1d" + dd + (x ? "!" : "");
};
// the average of a damage line as typed ("7 + 1d12!", "2d6 + 5"); null when it is not dice and numbers
const avg = t => {
  const s = String(t).replace(/\s+/g, "").replace(/−/g, "-");
  if (!/^[+-]?(\d*d\d+!?|\d+)([+-](\d*d\d+!?|\d+))*$/i.test(s)) return null;
  let tot = 0;
  for (const m of s.matchAll(/([+-]?)(?:(\d*)d(\d+)(!?)|(\d+))/gi)) tot += (m[1] === "-" ? -1 : 1) * (m[3] ? (+m[2] || 1) * dAvg(+m[3], !!m[4]) : +m[5]);
  return tot;
};
const tight = s => String(s).replace(/\s+/g, "").toLowerCase();
// the presets a rank gives, Low / Moderate / High
const PRE = rank => {
  const R = RANKS[rank], ref = REF[R.ref];
  return { health: R.health ? FAC.map(f => rnd(R.health * f)) : null, dmg: FAC.map(f => [rate(ref.b2, f), rate(ref.b3, f)]),
    ad: [12, 13, 14], wd: [12, 13, 14], arms: [1, 2, 3], power: [1, 2, 3], speed: [4, 5, 6] };
};

// ---- the creature (the Orc Warrior) ----
const rank0 = RANKS[Q.get("rank")] ? Q.get("rank") : "standard", P0 = PRE(rank0), qn = (k, d) => num(Q.get(k) ?? "") ?? d;
const S = {
  name: "Orc Warrior", rank: rank0, role: Q.get("role") ?? "soldier",
  health: qn("health", P0.health?.[1] ?? 0), share: 31 / 50, ticks: 3, t2: Q.get("t2") ?? P0.dmg[1][0], t3: Q.get("t3") ?? P0.dmg[1][1], dmgR: 1,
  ad: qn("ad", 13), wd: qn("wd", 13), arms: qn("arms", 2), power: qn("power", 2), speed: qn("speed", 5),
  attrs: { body: 2, mind: -1, appeal: 1, instinct: 1 }, size: 3, reach: 1, steady: 0,
  tags: Q.get("tags") ? Q.get("tags").split(",") : [], rw: [], rwT: Q.get("rwT") ?? "Ac", rwN: 3,
  items: NB.items.map((c, i) => ({ id: "i" + i, ...c })), open: "",
  ck: "Orcs fight harder once they bleed.", skill: "Survival", rare: false,
  cv: Q.has("cv") ? num(Q.get("cv")) : null, pick: Q.get("pick") === "1", seq: 0
};
S.vigor = qn("vigor", Math.round(S.health * S.share)); S.resolve = qn("resolve", S.health - S.vigor);
if (Q.has("vigor") || Q.has("resolve")) { S.health = S.vigor + S.resolve; S.share = S.health ? S.vigor / S.health : 0.5; }
if (Q.get("rw")) S.rw = [{ k: "resist", t: "Ps", n: 3 }, { k: "weak", t: "Ho", n: 3 }, { k: "immune", t: "Co" }];

// ---- everything worked out from it ----
const idx = (k, P) => (k === "dmg" ? P.dmg.findIndex(p => tight(p[0]) === tight(S.t2) && tight(p[1]) === tight(S.t3)) : k === "health" ? (P.health ?? []).indexOf(S.health) : P[k].indexOf(S[k]));
const LN = Math.log(1.25);
function derive() {
  const R = RANKS[S.rank], minion = S.rank === "minion", P = PRE(S.rank), on = Object.fromEntries(["health", "dmg", "ad", "wd", "arms", "power", "speed"].map(k => [k, minion && k === "health" ? -1 : idx(k, P)]));
  // what each property moves the CV by: a preset its step; a value between or past them, the same slope
  const a2 = avg(S.t2), a3 = avg(S.t3), m = avg(P.dmg[1][0]) + avg(P.dmg[1][1]);
  const pct = {
    health: minion ? 0 : on.health >= 0 ? (on.health - 1) * 12 : S.health > 0 ? rnd(12 * Math.log(S.health / R.health) / LN) : 0,
    dmg: on.dmg >= 0 ? (on.dmg - 1) * 12 : a2 !== null && a3 !== null && a2 + a3 > 0 ? rnd(12 * Math.log((a2 + a3) / m) / LN) : 0,
    ad: (S.ad - 13) * 2, wd: (S.wd - 13) * 2, arms: (S.arms - 2) * 3, power: (S.power - 2) * 3, speed: (S.speed - 5) * 5
  };
  const total = Object.values(pct).reduce((t, v) => t + v, 0), cvCalc = r5(R.cv * (1 + total / 100)), cv = S.cv ?? cvCalc, c = cv / 100;
  if (on.dmg >= 0) S.dmgR = on.dmg;
  const ref = REF[R.ref], dice = k => (k === "b2" ? S.t2 : k === "b3" ? S.t3 : rate(ref[k], FAC[S.dmgR]));
  const score = n => {   // (T^2 + Q) / (2 N^2) x 100, four PCs; past one Minion a PC, each further Minion counts half
    const full = minion ? Math.min(n, 4) : n, rest = n - full, T = full * c + rest * c / 2, Qs = full * c * c + rest * c * c / 4;
    return rnd((T * T + Qs) / 32 * 100);
  };
  const band = s => (s <= 25 ? "Easy" : s <= 45 ? "Normal" : s <= 55 ? "Hard" : "Deadly");
  const counts = { minion: [4, 6, 8, 12], grunt: [2, 3, 4, 6], standard: [1, 2, 3, 4], elite: [1, 2, 3] }[S.rank];
  const low = Object.entries(S.attrs).sort((a, b) => a[1] - b[1])[0];
  const danger = S.items.filter(i => i.kind !== "feature" && !i.fresh).map((i, n) => ({ i, n, enc: i.frequency === "Encounter" ? 1 : 0, ap: parseInt(i.cost) || 0 })).sort((a, b) => b.enc - a.enc || b.ap - a.ap || a.n - b.n).map(x => x.i.name);
  return { R, minion, P, on, pct, cvCalc, cv, dice, score, band, counts, low, danger, sum: Object.values(S.attrs).reduce((t, v) => t + v, 0) };
}

// ---- pieces ----
const pc = p => (p ? `${sg(p)}%` : "");
const subStyle = t => `style="--sc-d:${SUB[t][1]};--sc-l:${SUB[t][2]}"`;
const icon = t => { const [w, h, d] = NB.icons[t]; return `<svg class="ico" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}"/></svg>`; };
const fmt = s => esc(s).replace(/\[\[([^\]]*)\]\]/g, "$1")
  .replace(/\[(V|R)\] ([^;.]*?)(?= (?:Sl|Pi|Bl)\b)/g, (m, p, x) => `<span class="pool-${p === "V" ? "b" : "m"}">[${p}] ${x}</span>`)
  .replace(/ (Sl|Pi|Bl)\b/g, (m, k) => ` <span class="dcode" ${subStyle(k)}>${k}</span>`);
const fqKey = c => ({ "At-will": "atwill", Round: "round", Turn: "turn", Encounter: "encounter" })[c.frequency] ?? "passive";
const dots = a => a.map(esc).join(`<i class="st-dot">&middot;</i>`);
function card(c, D) {   // the system's Action card body (.twod12.acard.d2.st) under a header bar in its Frequency's color
  const hl = S.open === c.id ? " hl" : "";
  if (c.fresh) return `<div class="fcard fq-passive${hl}" data-card="${c.id}"><div class="fbar plain"><span class="nm">${esc(c.name)}</span><span class="fc">${KIND[c.kind]}</span></div><div class="drop">Not written yet</div></div>`;
  let out = "", open = false;
  for (const l of c.body) {
    const text = l.refs ? l.text.replace(/\{(\d)\}/g, (m, i) => D.dice(l.refs[i])) : l.text;
    const t = /^Tier (\d)/.exec(l.label), cls = t ? ` st-tier t${t[1]}` : l.label === "Critical" ? " st-tier crit" : "";
    if (cls && !open) { out += `<div class="st-tiers">`; open = true; } if (!cls && open) { out += `</div>`; open = false; }
    out += `<div class="st-l${cls}"><b>${esc(l.label)}</b><span>${fmt(text)}</span></div>`;
  }
  if (open) out += "</div>";
  const grid = [["Distance", c.distance], ["Target", c.target]].filter(x => x[1]).map(([k, v]) => `<span><b>${k}:</b> ${esc(v)}</span>`).join("");
  return `<div class="fcard fq-${fqKey(c)}${hl}" data-card="${c.id}"><div class="fbar${c.frequency ? "" : " plain"}"><span class="nm">${esc(c.name)}</span><span class="fc">${esc(c.frequency ? `${c.frequency} · ${c.cost}` : "Feature")}</span></div>
<div class="twod12 acard d2 st"><div class="st-flavor">${esc(c.flavor)}</div>${(c.traits ?? []).length ? `<div class="st-traits">${dots(c.traits.map(cap))}</div>` : ""}${grid ? `<div class="st-grid">${grid}</div>` : ""}${out}</div></div>`;
}
const chip = (x, i, edit, word) => `<span class="rwc" ${subStyle(x.t)}>${icon(x.t)}<i>${SUB[x.t][0]}</i>${x.n ? `<b>${x.n}</b>` : ""}${edit ? `<button type="button" data-a="rwDel" data-v="${i}" aria-label="Remove ${word} ${SUB[x.t][0]}">&times;</button>` : ""}</span>`;
const rwLines = edit => RW.map(([k, l]) => {
  const chips = S.rw.map((x, i) => [x, i]).filter(([x]) => x.k === k).map(([x, i]) => chip(x, i, edit, l)).join("");
  return !chips && !edit ? "" : `<div><dt>${l}</dt><dd class="chips">${chips || `<span class="mu">&mdash;</span>`}</dd></div>`;
}).join("");
const hurts = () => (S.rw.length ? RW.flatMap(([k, l]) => S.rw.filter(x => x.k === k).map(x => `${l} ${SUB[x.t][0]}${x.n ? " " + x.n : ""}`)).join(" &middot; ") : "no Immunity, Resistance or Weakness");
const fights = D => `<span class="lab">Against 4 PCs</span>${D.counts.map(n => { const s = D.score(n), b = D.band(s); return `<span class="ft${b === "Normal" ? " nrm" : ""}"><b>${n}</b> <i>${s}</i> ${b}</span>`; }).join("")}`;
const attrSum = D => `${D.sum ? sg(D.sum) : "0"} in all`;
const cvAuto = D => `Computed ${D.cvCalc}`;

// the stat block, as the players' side reads it (read only)
const preview = D => `<header class="plate rk" style="--rk:var(--ui-rk-${S.rank})"><h1>${esc(S.name) || "&nbsp;"}</h1><div class="pr"><b>${D.R.label}${ROLES[S.role] ? " " + ROLES[S.role] : ""}</b><span>Level 1 &middot; CV ${D.cv}</span></div></header>
<div class="pg"><dl class="rl">
<div><dt>${D.minion ? "Ticks" : "Health"}</dt><dd>${D.minion ? `<b>${S.ticks}</b>` : `<b>${S.health}</b> &middot; <span class="vig">Vigor ${S.vigor}</span> &middot; <span class="res">Resolve ${S.resolve}</span>`}</dd></div>
<div><dt>Defenses</dt><dd>Armor Defense <b>${S.ad}</b> &middot; Ward Defense <b>${S.wd}</b></dd></div>
<div><dt>Modifiers</dt><dd>Arms <b>${sg(S.arms)}</b> &middot; Power <b>${sg(S.power)}</b></dd></div>
<div><dt>Attributes</dt><dd>${Object.keys(ATTR).map(k => `${ATTR[k]} ${sg(S.attrs[k])}`).join(" &middot; ")}</dd></div>
<div><dt>Frame</dt><dd>Speed ${S.speed} &middot; Reach ${S.reach} &middot; ${SIZES[S.size]} (${S.size}) &middot; Steadiness ${S.steady} &middot; ${D.R.ap} AP</dd></div>
${rwLines(false)}${S.tags.length ? `<div><dt>Tags</dt><dd>${S.tags.map(esc).join(", ")}</dd></div>` : ""}
<div><dt>Common knowledge</dt><dd>${esc(S.ck) || "&mdash;"}</dd></div>
<div class="as"><dt>Assess</dt><dd>${S.skill ? esc(S.skill) + " with " : ""}Mind or Instinct &middot; <b>DC ${S.rare ? 16 : 13}</b>${S.rare ? " (rare)" : ""}</dd></div>
<div class="sub"><dt>Hurts</dt><dd>${hurts()}</dd></div>
<div class="sub"><dt>Guard</dt><dd>Armor Defense ${S.ad} &middot; Ward Defense ${S.wd}</dd></div>
<div class="sub"><dt>Weak spot</dt><dd>${ATTR[D.low[0]]} DC ${11 + D.low[1]}</dd></div>
<div class="sub"><dt>Danger</dt><dd>${D.danger.length ? `${esc(D.danger[0])}${D.danger.length > 1 ? ` <span class="mu">then ${D.danger.slice(1).map(esc).join(", ")}</span>` : ""}` : "&mdash;"}</dd></div>
</dl><h2>Actions</h2>${S.items.map(it => card(it, D)).join("")}</div>`;

// what each field shows
const vals = D => ({ cv: D.cv, health: S.health, vigor: S.vigor, resolve: S.resolve, ticks: S.ticks, ad: S.ad, wd: S.wd, arms: sg(S.arms), power: sg(S.power), speed: S.speed,
  reach: S.reach, steady: S.steady, rwN: S.rwN, ...Object.fromEntries(Object.keys(ATTR).map(k => [k, S.attrs[k] ? sg(S.attrs[k]) : "0"])) });
const F = (k, D, label, cls = "") => `<input class="f ${cls}" data-f="${k}" inputmode="numeric" autocomplete="off" value="${vals(D)[k]}" aria-label="${label}">`;
const sel = (k, opts, on, label) => `<select data-s="${k}" aria-label="${label}">${opts.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(on) ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;

function form(D) {
  const P = D.P;
  const cells = (k, label, show, span = "") => [0, 1, 2].map(i => `<td${span}><button type="button" class="cellb" data-a="cell" data-k="${k}" data-v="${i}" aria-pressed="${D.on[k] === i}" aria-label="${label} ${RN[i]}"${show ? "" : " disabled"}>${show ? show(i) : "&mdash;"}</button></td>`).join("");
  const row = (k, label, field, show) => `<tr><th>${label}</th><td class="fc">${field}</td>${cells(k, label, show)}<td class="pc" data-o="pct-${k}">${pc(D.pct[k])}</td></tr>`;
  const table = `<table class="rt"><thead><tr><th></th><th></th><th>Low</th><th>Moderate</th><th>High</th><th class="pc">CV</th></tr></thead><tbody>
${D.minion ? `<tr><th>Ticks</th><td class="fc">${F("ticks", D, "Ticks")}</td><td colspan="3"></td><td class="pc"></td></tr>`
    : row("health", "Health", F("health", D, "Health"), i => P.health[i]) + `<tr class="under"><th><span class="vig">Vigor</span> &middot; <span class="res">Resolve</span></th><td class="fc two">${F("vigor", D, "Vigor", "vg")}${F("resolve", D, "Resolve", "rs")}</td><td colspan="3"></td><td class="pc"></td></tr>`}
<tr><th>Basic attack, Tier 2</th><td class="fc"><input class="f txt" data-t="t2" autocomplete="off" value="${esc(S.t2)}" aria-label="Basic attack, Tier 2"></td>${cells("dmg", "Damage", i => `${P.dmg[i][0]}<br>${P.dmg[i][1]}`, ` rowspan="2"`)}<td class="pc" rowspan="2" data-o="pct-dmg">${pc(D.pct.dmg)}</td></tr>
<tr><th>Basic attack, Tier 3</th><td class="fc"><input class="f txt" data-t="t3" autocomplete="off" value="${esc(S.t3)}" aria-label="Basic attack, Tier 3"></td></tr>
${row("ad", "Armor Defense", F("ad", D, "Armor Defense"), i => P.ad[i])}
${row("wd", "Ward Defense", F("wd", D, "Ward Defense"), i => P.wd[i])}
${row("arms", "Arms Modifier", F("arms", D, "Arms Modifier"), i => sg(P.arms[i]))}
${row("power", "Power Modifier", F("power", D, "Power Modifier"), i => sg(P.power[i]))}
${row("speed", "Speed", F("speed", D, "Speed"), i => P.speed[i])}
</tbody></table>`;
  const rows = S.items.map(it => `<div class="arow"><span class="cost">${esc(it.fresh || it.kind === "feature" ? "" : it.cost)}</span><b>${esc(it.name)}</b><span class="mu">${KIND[it.kind]}${it.frequency ? ` &middot; ${esc(it.frequency)}` : ""}</span><span class="r"><button type="button" class="btn quiet" data-a="open" data-v="${it.id}">Open</button><button type="button" class="x" data-a="del" data-v="${it.id}" aria-label="Remove ${esc(it.name)}">&times;</button></span></div>`).join("");
  return `<div class="top"><input class="nm-in" data-t="name" autocomplete="off" value="${esc(S.name)}" aria-label="Name"><button type="button" class="btn quiet" data-a="cvAuto" data-o="cvAuto"${S.cv === null ? " hidden" : ""}>${cvAuto(D)}</button><label class="cvbig">CV ${F("cv", D, "Combat Value", "big")}</label></div>
<div class="ln"><span class="seg" role="group" aria-label="Rank">${Object.entries(RANKS).map(([k, v]) => `<button type="button" data-a="rank" data-v="${k}" aria-pressed="${k === S.rank}">${v.label}</button>`).join("")}</span><label class="fld r">Role ${sel("role", [["", "None"], ...Object.entries(ROLES)], S.role, "Role")}</label></div>
<div class="fights" data-o="fights">${fights(D)}</div>
<h2>Ratings</h2>${table}
<h2>Attributes and frame</h2>
<dl class="rl ed">
<div><dt>Attributes</dt><dd class="flds">${Object.keys(ATTR).map(k => `<label class="fld">${ATTR[k]} ${F(k, D, ATTR[k])}</label>`).join("")}<span class="mu r" data-o="attrSum">${attrSum(D)}</span></dd></div>
<div><dt>Frame</dt><dd class="flds"><label class="fld">Size ${sel("size", SIZES.slice(1).map((s, i) => [i + 1, s]), S.size, "Size")}</label><label class="fld">Reach ${F("reach", D, "Reach")}</label><label class="fld">Steadiness ${F("steady", D, "Steadiness")}</label></dd></div>
<div><dt>Tags</dt><dd class="chips">${S.tags.map(t => `<span class="rwc tag"><i>${esc(t)}</i><button type="button" data-a="tagDel" data-v="${esc(t)}" aria-label="Remove ${esc(t)}">&times;</button></span>`).join("")}${sel("tagAdd", [["", "Add a Tag"], ...TAGS.filter(t => !S.tags.includes(t)).map(t => [t, t])], "", "Add a Tag")}</dd></div>
</dl>
<h2>Immunity, Resistance, Weakness</h2>
<dl class="rl ed">${rwLines(true)}</dl>
<div class="rwadd">${sel("rwT", Object.entries(SUB).map(([k, v]) => [k, v[0]]), S.rwT, "Damage type")}${F("rwN", D, "Value")}<button type="button" class="btn" data-a="rwAdd" data-v="resist">Resistance</button><button type="button" class="btn" data-a="rwAdd" data-v="weak">Weakness</button><button type="button" class="btn" data-a="rwAdd" data-v="immune">Immunity</button></div>
<h2>Actions<button type="button" class="btn aside" data-a="pick">+ Add</button></h2>
${rows}<div class="drop wide">Drop an Action, a Reaction or a Feature here</div>
<h2>Knowledge</h2>
<dl class="rl ed"><div><dt>Common knowledge</dt><dd><input class="f txt full" data-t="ck" autocomplete="off" value="${esc(S.ck)}" aria-label="Common knowledge"></dd></div>
<div><dt>Assess</dt><dd class="flds">${sel("skill", [["", "No skill"], ...SKILLS.map(s => [s, s])], S.skill, "Assess skill")}<span class="seg" role="group" aria-label="Assess DC"><button type="button" data-a="rare" data-v="0" aria-pressed="${!S.rare}">DC 13</button><button type="button" data-a="rare" data-v="1" aria-pressed="${S.rare}">DC 16, rare</button></span></dd></div></dl>`;
}
const pickWin = () => (S.pick ? `<div class="ovl" data-a="pickClose"><div class="pwin" role="dialog" aria-label="Add to the creature"><div class="cw-head"><h1>Add to ${esc(S.name)}</h1></div><div class="cw-body">${[["action", "A new Action"], ["reaction", "A new Reaction"], ["feature", "A new Feature"]].map(([k, t]) => `<button type="button" class="pw-opt" data-a="pickAdd" data-v="${k}">${t}</button>`).join("")}</div><div class="cw-foot"><button type="button" class="btn" data-a="pickClose">Cancel</button></div></div></div>` : "");

// ---- the page ----
const root = $("#app");
function render() {
  const y = scrollY, D = derive();
  root.innerHTML = `<div class="win" style="--w:1180px"><div class="win-bar"><span>${esc(S.name)} &middot; NPC &middot; Builder</span><button type="button" aria-label="Close">&times;</button></div>
<div class="bcols"><div class="form">${form(D)}</div><div class="prev">${preview(D)}</div></div></div>${pickWin()}`;
  scrollTo(0, y);
}
// a value typed: nothing is rebuilt under the cursor; the stat block, the lit cells, the CV and the other fields follow
function patch(all = false) {
  const D = derive(), v = vals(D), outs = { fights: fights(D), attrSum: attrSum(D), cvAuto: cvAuto(D), ...Object.fromEntries(Object.entries(D.pct).map(([k, p]) => ["pct-" + k, pc(p)])) };
  root.querySelector(".prev").innerHTML = preview(D);
  for (const e of root.querySelectorAll("[data-o]")) e.innerHTML = outs[e.dataset.o];
  root.querySelector('[data-o="cvAuto"]').hidden = S.cv === null;
  for (const e of root.querySelectorAll("[data-f]")) if (all || e !== document.activeElement) e.value = v[e.dataset.f];
  for (const e of root.querySelectorAll("[data-t]")) if (e !== document.activeElement) e.value = S[e.dataset.t];
  for (const e of root.querySelectorAll(".cellb")) e.setAttribute("aria-pressed", D.on[e.dataset.k] === +e.dataset.v);
}
function setField(k, raw) {
  const n = num(raw);
  if (k === "cv") { S.cv = String(raw).trim() === "" ? null : n ?? S.cv; return; }
  if (n === null) return;
  if (k in S.attrs) S.attrs[k] = n;
  else if (k === "health") { S.health = Math.max(0, n); S.vigor = Math.round(S.health * S.share); S.resolve = S.health - S.vigor; }
  else if (k === "vigor" || k === "resolve") { S[k] = Math.max(0, n); S.health = S.vigor + S.resolve; S.share = S.health ? S.vigor / S.health : 0.5; }
  else S[k] = n;
}
function setRank(v) {
  const A = PRE(S.rank), B = PRE(v), ih = idx("health", A), id = idx("dmg", A), was = RANKS[S.rank].health;
  if (B.health) { S.health = !was ? B.health[1] : ih >= 0 ? B.health[ih] : rnd(S.health * RANKS[v].health / was); S.vigor = Math.round(S.health * S.share); S.resolve = S.health - S.vigor; }
  if (id >= 0) [S.t2, S.t3] = B.dmg[id];
  S.rank = v;
}
root.addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]"); if (!b || b.disabled) return;
  if (b.dataset.a === "pickClose" && ev.target !== b && !ev.target.closest("button")) return;
  const { a, v, k } = b.dataset, P = PRE(S.rank);
  ({
    rank: () => setRank(v),
    cell: () => { if (k === "dmg") [S.t2, S.t3] = P.dmg[+v]; else if (k === "health") setField("health", P.health[+v]); else S[k] = P[k][+v]; },
    cvAuto: () => { S.cv = null; }, rare: () => { S.rare = v === "1"; },
    rwAdd: () => { if (v !== "immune" && S.rwN < 1) return; S.rw = S.rw.filter(x => !(x.t === S.rwT && x.k === v)); S.rw.push(v === "immune" ? { k: v, t: S.rwT } : { k: v, t: S.rwT, n: S.rwN }); },
    rwDel: () => { S.rw.splice(+v, 1); }, tagDel: () => { S.tags = S.tags.filter(t => t !== v); },
    del: () => { S.items = S.items.filter(i => i.id !== v); }, open: () => { S.open = S.open === v ? "" : v; },
    pick: () => { S.pick = true; }, pickClose: () => { S.pick = false; },
    pickAdd: () => { S.items.push({ id: "n" + (++S.seq), kind: v, name: "New " + KIND[v], fresh: true }); S.pick = false; }
  })[a]?.();
  render();
  if (a === "open" && S.open) root.querySelector(`[data-card="${S.open}"]`)?.scrollIntoView({ block: "nearest" });
});
root.addEventListener("input", ev => {
  const d = ev.target.dataset;
  if (d.f) setField(d.f, ev.target.value); else if (d.t) S[d.t] = ev.target.value; else return;
  patch();
});
root.addEventListener("change", ev => {
  const d = ev.target.dataset;
  if (d.s) {
    const v = ev.target.value;
    if (d.s === "tagAdd") { if (v) S.tags.push(v); } else if (d.s === "size") S.size = +v; else S[d.s] = v;
    return d.s === "rwT" ? undefined : render();
  }
  if (d.f === "cv" && S.cv === derive().cvCalc) S.cv = null;
  if (d.f || d.t) patch(true);
});
root.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.matches("input")) ev.target.blur(); });
const T = $("#theme"), setTheme = l => { H.classList.toggle("theme-light", l); H.classList.toggle("theme-dark", !l); T.textContent = l ? "Dark" : "Light"; };
setTheme(Q.get("theme") === "light"); T.onclick = () => setTheme(!H.classList.contains("theme-light"));
render();
})();
