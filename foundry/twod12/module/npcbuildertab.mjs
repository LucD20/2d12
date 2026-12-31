// v0.0.665 (the sheets pass, item 5: the NPC Builder remade; foundry/mockups/npc-builder/builder.html, the remake, and Lucas's answers in its brief.md;
// book, Chapter 14): the NPC sheet's Builder tab. Pure: the sheet (pcsheet.mjs) hands in the creature's derived data and its items' lines and cards.
// The form on the left (the name and the CV; the rank and the role; Against 4 PCs; Ratings: a field a property and the Low / Moderate / High cells that
// fill it; Attributes and frame; Immunity, Resistance, Weakness; Actions; Knowledge: Assess here, Common knowledge in the template, Foundry's editor),
// the stat block the players' side reads on the right, live (every change saves, and the sheet is drawn again).
import { gritSplit } from "./healthboxes.mjs";
import { TWOD12, SIZE_NAMES } from "./config.mjs";
import { esc } from "./util.mjs";
import { NPC_RANKS, NPC_ROLES, RATING_KEYS, RATING_LABELS, rankOf, npcPresets, ratingOf, rangeNotes } from "./npcnumbers.mjs";
import { encounterScore } from "./roundrules.mjs";
import { hurtsText, weakSpot, dangerNext, assessSkills } from "./assess.mjs";

const sg = n => { const v = Math.trunc(Number(n) || 0); return v < 0 ? `−${-v}` : `+${v}`; };
const int = v => Math.trunc(Number(v)) || 0;
const pc = p => { const v = Math.round(Number(p) || 0); return v ? `${v > 0 ? "+" : "−"}${Math.abs(v)}%` : ""; };
/** The counts the fights line shows a rank (the mockup's). */
export const FIGHT_COUNTS = { minion: [4, 6, 8, 12], grunt: [2, 3, 4, 6], standard: [1, 2, 3, 4], elite: [1, 2, 3] };

/**
 * Pure: the tab's model. s: the NPC's system data (derived: cv, cvComputed, cvParts, bdt, mdt, ticksMax...); o: { name, items: [{ id, name, kind,
 * frequency, cost, ap }], cards: [html], rw: dmgModLines(...) lines, rwTypes: [{ key, label }], tags: { have: [{ key, label }], add }, parsed (the
 * Resist / Weak / Immune parsed) }.
 */
export function nbModel(s = {}, o = {}) {
  const rank = rankOf(s.role), R = NPC_RANKS[rank], P = npcPresets(rank), minion = rank === "minion";
  const health = int(s.vigor) + int(s.resolve), v = { health, damage: s.damageRating, ad: int(s.armorDef), wd: int(s.wardDef), arms: int(s.arms), power: int(s.power), speed: int(s.speed) };
  const parts = s.cvParts ?? {};
  const row = (k, label, shown) => ({ k, label, value: v[k], pct: pc(parts[k]), cells: RATING_KEYS.map((r, i) => ({ r, i, text: shown(P[k][i]), on: ratingOf(rank, k, v[k]) === r })) });
  const rows = [
    ...(minion ? [] : [row("health", "Health", x => x)]),
    { k: "damage", label: "Damage", value: RATING_LABELS[ratingOf(rank, "damage", s.damageRating)], pct: pc(parts.damage), cells: RATING_KEYS.map((r, i) => ({ r, i, text: RATING_LABELS[r], on: ratingOf(rank, "damage", s.damageRating) === r })) },
    row("ad", "Armor Defense", x => x), row("wd", "Ward Defense", x => x), row("arms", "Arms Modifier", sg), row("power", "Power Modifier", sg), row("speed", "Speed", x => x)
  ];
  const cv = int(s.cv) || int(s.cvComputed), fights = (FIGHT_COUNTS[rank] ?? []).map(n => { const e = encounterScore(Array(n).fill(cv), 4); return { n, score: e?.score ?? 0, band: e?.band ?? "" }; });
  const at = s.attributesBase ?? s.attributes ?? {},   // E2: the typed numbers, not Riled's or Winded's
    sum = Object.keys(TWOD12.attributes).reduce((t, k) => t + int(at[k]), 0);
  const items = o.items ?? [], acts = items.filter(i => i.kind !== "feature");
  const danger = []; for (let left = acts; ;) { const d = dangerNext(left.map(i => ({ name: i.name, frequency: i.frequency, ap: i.ap }))); if (!d) break; danger.push(d.name); left = left.filter(i => i.name !== d.name); }
  const dcs = Object.fromEntries(Object.keys(TWOD12.attributes).map(k => [k, 11 + int(at[k])]));
  const skills = assessSkills(s.assess);   // v0.0.671: each { key, dc }
  return {
    name: o.name ?? "", level: Math.max(0, int(s.level)) || 1, rank, rankLabel: R.label, minion, ap: s.apPerTurn ?? (rank === "minion" || rank === "grunt" ? 3 : 4),
    ranks: Object.entries(NPC_RANKS).map(([k, x]) => ({ k, label: x.label, on: k === rank })),
    role: s.npcRole ?? "", roleLabel: NPC_ROLES[s.npcRole]?.label ?? "", roles: Object.entries(NPC_ROLES).map(([k, x]) => ({ k, label: x.label })),
    cv, cvComputed: int(s.cvComputed), cvTyped: int(s.cvTyped) > 0, fights, rows, vigor: int(s.vigor), resolve: int(s.resolve), box: gritSplit(int(s.vigor), int(s.resolve)), health, ticks: int(s.ticksMax ?? s.ticks) || 3,
    attrs: Object.entries(TWOD12.attributes).map(([k, l]) => ({ k, label: l, v: int(at[k]) })), sum, notes: rangeNotes({ attributes: at, speed: s.speed }),
    size: int(s.size) || 3, reach: Math.max(1, int(s.reachBase) || 1), steadiness: int(s.steadiness), speed: int(s.speed), ad: int(s.armorDef), wd: int(s.wardDef), arms: int(s.arms), power: int(s.power),
    tags: o.tags ?? { have: [], add: [] }, magic: o.magic ?? { paths: { have: [], add: [] }, schools: { have: [], add: [] } }, rw: o.rw ?? [], rwTypes: o.rwTypes ?? [], items, cards: o.cards ?? [],
    skills: skills.map(x => ({ k: x.key, dc: x.dc, label: TWOD12.skills[x.key]?.label ?? x.key })), skillAdd: Object.entries(TWOD12.skills).filter(([k]) => !skills.some(x => x.key === k)).map(([k, x]) => ({ k, label: x.label })),
    dc: int(s.assess?.dc) || 13, hurts: hurtsText(o.parsed ?? {}), weak: weakSpot(dcs).text, danger, gasp: acts.filter(i => i.lastGasp).map(i => i.name)
  };
}

/** v0.0.979: a Path's color as a small square before its word; a School has none. */
const magicSq = (x, k) => (k === "paths" ? `<i class="mg-sq" style="--mg:var(--ui-path-${x.key})" aria-hidden="true"></i>` : "");
const opt = (v, l, on) => `<option value="${esc(v)}"${on ? " selected" : ""}>${esc(l)}</option>`;
const num = (name, value, label, cls = "") => `<input type="number" class="nb-f${cls ? ` ${cls}` : ""}" name="${name}" value="${esc(value)}" aria-label="${esc(label)}">`;

/** Pure: the form's HTML (Knowledge's Common knowledge is the template's: Foundry's editor). */
export function nbFormHtml(m) {
  const top = `<div class="nb-top2"><input type="text" class="nb-name" data-nbf="name" value="${esc(m.name)}" aria-label="Name">`
    + (m.cvTyped ? `<button type="button" class="nb-btn quiet" data-action="nbCvAuto">Computed ${m.cvComputed}</button>` : "")
    + `<label class="nb-cv">CV <input type="number" class="nb-f big" data-nbf="cv" value="${m.cv}" aria-label="Combat Value"></label></div>`;
  const ln = `<div class="nb-ln"><span class="nb-seg" role="group" aria-label="Rank">${m.ranks.map(r => `<button type="button" data-action="nbRank" data-v="${r.k}" aria-pressed="${r.on}">${esc(r.label)}</button>`).join("")}</span>`
    + `<label class="nb-fld r">Role <select name="system.npcRole" aria-label="Role">${opt("", "None", !m.role)}${m.roles.map(r => opt(r.k, r.label, r.k === m.role)).join("")}</select></label></div>`;
  const fights = `<div class="nb-fights"><span class="lab">Against 4 PCs</span>${m.fights.map(f => `<span class="ft${f.band === "Normal" ? " nrm" : ""}"><b>${f.n}</b> <i>${f.score}</i> ${esc(f.band)}</span>`).join("")}</div>`;
  const NAME = { health: null, ad: "system.armorDef", wd: "system.wardDef", arms: "system.arms", power: "system.power", speed: "system.speed" };
  const field = r => (r.k === "health" ? `<input type="number" class="nb-f" data-nbf="health" value="${r.value}" aria-label="Health">`
    : r.k === "damage" ? `<span class="nb-dv">${esc(r.value)}</span>` : num(NAME[r.k], r.value, r.label));
  // v0.0.675 (Lucas picked mockup B, foundry/mockups/checklist-673/npc-B.html): the ratings in two tables side by side (Health, Damage, Speed |
  // the Defenses and Modifiers), fields as wide as their numbers; the Attributes and the frame one band, each field under its name
  const cellsOf = r => r.cells.map(c => `<button type="button" class="nb-cell" data-action="nbCell" data-k="${r.k}" data-v="${c.i}" aria-pressed="${c.on}" aria-label="${esc(r.label)} ${RATING_LABELS[c.r]}">${esc(c.text)}</button>`);
  const tr = r => (r.k === "damage"
    ? `<tr><th>${esc(r.label)}</th><td colspan="4"><span class="nb-dseg">${cellsOf(r).join("")}</span></td><td class="pc">${r.pct}</td></tr>`
    : `<tr><th>${esc(r.label)}</th><td class="fc">${field(r)}</td>${cellsOf(r).map(c => `<td>${c}</td>`).join("")}<td class="pc">${r.pct}</td></tr>`);
  const under = `<tr class="under"><th><span class="vig">Vigor</span></th><td class="fc">${num("system.vigor", m.vigor, "Vigor", "vg")}</td><td colspan="3"><label class="nb-fld"><span class="res">Resolve</span> ${num("system.resolve", m.resolve, "Resolve", "rs")}</label> <span class="nb-grit">Grit ${m.box.grit}</span></td><td class="pc"></td></tr>`;
  const ticks = `<tr><th>Ticks</th><td class="fc">${num("system.ticks", m.ticks, "Ticks")}</td><td colspan="3"></td><td class="pc"></td></tr>`;
  const by = k => m.rows.find(r => r.k === k);
  const rt = body => `<table class="nb-rt"><colgroup><col class="c-lab"><col class="c-fld"><col><col><col><col class="c-pct"></colgroup><thead><tr><th></th><th></th><th>Low</th><th>Mod.</th><th>High</th><th class="pc">CV</th></tr></thead><tbody>${body}</tbody></table>`;
  const left = (m.minion ? ticks : tr(by("health")) + under) + tr(by("damage")) + tr(by("speed"));
  const right = ["ad", "wd", "arms", "power"].map(k => tr(by(k))).join("");
  const table = `<div class="nb-two">${rt(left)}${rt(right)}</div>`;
  const band = `<div class="nb-band">${m.attrs.map(a => `<span class="hd">${esc(a.label)}</span>`).join("")}<span class="hd">In all</span><span class="sep"></span><span class="hd">Size</span><span class="hd">Reach</span><span class="hd">Steadiness</span>`
    + `${m.attrs.map(a => `<span>${num(`system.attributes.${a.k}`, a.v, a.label)}</span>`).join("")}<span class="tot">${m.sum ? sg(m.sum) : "0"}</span>`
    + `<span><select name="system.size" aria-label="Size">${SIZE_NAMES.slice(1).map((n, i) => opt(i + 1, n, i + 1 === m.size)).join("")}</select></span><span>${num("system.reachBase", m.reach, "Reach")}</span><span>${num("system.steadiness", m.steadiness, "Steadiness")}</span></div>`;
  const tags = `<div><dt>Tags</dt><dd class="chips">${m.tags.have.map(t => `<span class="nb-chip tag"><i>${esc(t.label)}</i><button type="button" data-action="removeTag" data-tag="${esc(t.key)}" aria-label="Remove ${esc(t.label)}">&times;</button></span>`).join("")}${m.tags.add.length ? `<select class="tagadd" aria-label="Add a Tag">${opt("", "Add a Tag", true)}${m.tags.add.map(t => opt(t.key, t.label, false)).join("")}</select>` : ""}</dd></div>`;
  const notes = m.notes.length ? `<p class="nb-note">${m.notes.map(esc).join(" ")}</p>` : "";
  const chip = (c, label) => `<span class="nb-chip" style="${esc(c.style)}">${c.icon ? `<i class="${esc(c.icon)} ico" aria-hidden="true"></i>` : ""}<i>${esc(c.name)}</i>${c.n ? `<b>${esc(c.n)}</b>` : ""}<button type="button" data-action="removeDmgMod" data-kind="${c.kind}" data-sub="${esc(c.sub)}" aria-label="Remove ${esc(label)} ${esc(c.name)}">&times;</button></span>`;
  const rwLine = l => `<div><dt>${esc(l.label)}</dt><dd class="chips">${l.chips.map(c => chip(c, l.label)).join("") || `<span class="mu">&mdash;</span>`}</dd></div>`;
  const rw = `<div class="nb-two"><dl class="nb-rl ed">${tags}${m.rw.slice(0, 1).map(rwLine).join("")}</dl><dl class="nb-rl ed">${m.rw.slice(1).map(rwLine).join("")}</dl></div>`
    + `<div class="nb-rwadd"><select class="nb-rwtype" aria-label="Damage type">${m.rwTypes.map((t, i) => opt(t.key, t.label, i === 0)).join("")}</select><input type="number" class="nb-f nb-rwn" value="3" min="1" aria-label="Value">`
    + `<button type="button" class="nb-btn" data-action="addDmgMod" data-kind="resist">Resistance</button><button type="button" class="nb-btn" data-action="addDmgMod" data-kind="weak">Weakness</button><button type="button" class="nb-btn" data-action="addDmgMod" data-kind="immune">Immunity</button></div>`;
  // v0.0.979: a chip a Path or School (its name, one rank less, the rank, one rank more, remove). One its spells write has no × and stops at their rank
  const rankChip = (x, k) => `<span class="nb-chip tag mg-chip" data-fam="${k}" data-key="${x.key}">${magicSq(x, k)}<i>${esc(x.label)}</i><button type="button" class="mg-s" data-action="nbRankStep" data-d="-1" aria-label="${esc(x.label)}: one Affinity less"${x.rank <= Math.max(1, x.floor) ? " disabled" : ""}>&minus;</button><b>${x.rank}</b>`
    + `<button type="button" class="mg-s" data-action="nbRankStep" data-d="1" aria-label="${esc(x.label)}: one Affinity more"${x.rank >= 6 ? " disabled" : ""}>+</button>${x.floor ? "" : `<button type="button" class="mg-x" data-action="nbRankDel" aria-label="Remove ${esc(x.label)}">&times;</button>`}</span>`;
  const rankLine = (k, dt, one) => `<div><dt>${dt}</dt><dd class="chips">${m.magic[k].have.map(x => rankChip(x, k)).join("")}${m.magic[k].add.length ? `<select class="mg-add" data-fam="${k}" aria-label="Add a ${one}">${opt("", `Add a ${one}`, true)}${m.magic[k].add.map(x => opt(x.key, x.label, false)).join("")}</select>` : ""}</dd></div>`;
  const magic = `<h2 class="nb-h">Paths and Schools</h2><dl class="nb-rl ed mg-ed">${rankLine("paths", "Paths", "Path")}${rankLine("schools", "Schools", "School")}</dl>`;
  const KIND = { action: "Action", reaction: "Reaction", feature: "Feature", basic: "Basic attack" };
  const acts = m.items.map(i => `<div class="nb-arow"><span class="cost">${esc(i.kind === "feature" ? "" : i.cost)}</span><b>${esc(i.name)}</b><span class="mu">${KIND[i.kind] ?? ""}${i.freqLabel ? ` &middot; ${esc(i.freqLabel)}` : ""}</span><span class="r"><button type="button" class="nb-btn quiet" data-action="nbOpen" data-id="${i.id}">Open</button><button type="button" class="nb-x" data-action="nbDel" data-id="${i.id}" aria-label="Remove ${esc(i.name)}">&times;</button></span></div>`).join("")
    || "";
  return `${top}${ln}${fights}<h2 class="nb-h">Ratings</h2>${table}<h2 class="nb-h">Attributes and frame</h2>${band}${notes}`
    + `<h2 class="nb-h">Tags, Immunity, Resistance, Weakness</h2>${rw}${magic}<h2 class="nb-h">Actions<button type="button" class="nb-btn aside" data-action="nbAdd">+ Add</button></h2>${acts}<div class="nb-drop">Drop an Action, a Reaction or a Feature here</div>`;
}

/** Pure: Assess's line of the form (several skills: Lucas's answer; v0.0.671, the checklist on v0.0.670: a DC for each skill). With no skill, the
 *  plain Mind or Instinct Check's DC. */
export function nbAssessHtml(m) {
  const sk = m.skills.map(x => `<span class="nb-sk"><span class="nb-chip tag"><i>${esc(x.label)}</i><button type="button" data-action="nbSkillDel" data-v="${x.k}" aria-label="Remove ${esc(x.label)}">&times;</button></span>`
    + `<label class="nb-fld">DC <input type="number" class="nb-f" data-nbf="skilldc" data-k="${x.k}" value="${x.dc}" min="1" aria-label="${esc(x.label)} DC"></label></span>`).join("");
  const plain = m.skills.length ? "" : `<label class="nb-fld">DC ${num("system.assess.dc", m.dc, "Assess DC")}</label>`;
  return `<div><dt>Assess</dt><dd class="flds">${sk}${plain}`
    + `<select class="nb-skilladd" aria-label="Add a skill">${opt("", m.skills.length ? "Add a skill" : "No skill (Mind or Instinct)", true)}${m.skillAdd.map(x => opt(x.k, x.label, false)).join("")}</select>`
    + `<span class="mu">DC 13; 16 for a rare creature</span></dd></div>`;
}

/** Pure: the stat block as the players' side reads it (read only), the Actions' cards under it. ck: Common knowledge, enriched. */
export function nbPreviewHtml(m, ck = "") {
  const A = Object.fromEntries(m.attrs.map(a => [a.k, a]));
  const line = (dt, dd, cls = "") => `<div${cls ? ` class="${cls}"` : ""}><dt>${dt}</dt><dd>${dd}</dd></div>`;
  const rw = m.rw.filter(l => l.chips.length).map(l => line(esc(l.label), l.chips.map(c => `<span class="nb-chip" style="${esc(c.style)}">${c.icon ? `<i class="${esc(c.icon)} ico" aria-hidden="true"></i>` : ""}<i>${esc(c.name)}</i>${c.n ? `<b>${esc(c.n)}</b>` : ""}</span>`).join(" "))).join("");
  const mg = ["paths", "schools"].flatMap(k => m.magic[k].have.map(x => `<span class="mg-w">${magicSq(x, k)}${esc(x.label)} <b>${x.rank}</b></span>`));   // v0.0.979
  const sk = m.skills.map(x => `${esc(x.label)} <b>DC ${x.dc}</b>`).join(", ");   // v0.0.671: a DC for each skill
  return `<header class="nb-plate rk-${m.rank}"><h1>${esc(m.name) || "&nbsp;"}</h1><div class="pr"><b>${esc(m.rankLabel)}${m.roleLabel ? ` ${esc(m.roleLabel)}` : ""}</b><span>Level ${m.level} &middot; CV ${m.cv}</span></div></header><div class="nb-pg"><dl class="nb-rl">`
    + line(m.minion ? "Ticks" : "Health", m.minion ? `<b>${m.ticks}</b>` : `<b>${m.health}</b> &middot; <span class="vig">Vigor ${m.box.vigor}</span> &middot; <span class="res">Resolve ${m.box.resolve}</span> &middot; Grit ${m.box.grit}`)
    + line("Defenses", `Armor Defense <b>${m.ad}</b> &middot; Ward Defense <b>${m.wd}</b>`) + line("Modifiers", `Arms <b>${sg(m.arms)}</b> &middot; Power <b>${sg(m.power)}</b>`)
    + line("Attributes", Object.values(A).map(a => `${esc(a.label)} ${sg(a.v)}`).join(" &middot; "))
    + line("Frame", `Speed ${m.speed} &middot; Reach ${m.reach} &middot; ${esc(SIZE_NAMES[m.size] ?? "")} (${m.size}) &middot; Steadiness ${m.steadiness} &middot; ${m.ap} AP`)
    + rw + (m.tags.have.length ? line("Tags", m.tags.have.map(t => esc(t.label)).join(", ")) : "")
    + (mg.length ? line("Paths, Schools", mg.join(" &middot; ")) : "")
    + line("Common knowledge", ck || "&mdash;") + line("Assess", sk ? `${sk} &middot; with Mind or Instinct` : `Mind or Instinct &middot; <b>DC ${m.dc}</b>`, "as")
    + line("Hurts", esc(m.hurts), "sub") + line("Guard", `Armor Defense ${m.ad} &middot; Ward Defense ${m.wd}`, "sub") + line("Weak spot", esc(m.weak), "sub")
    + line("Danger", m.danger.length ? `${esc(m.danger[0])}${m.danger.length > 1 ? ` <span class="mu">then ${m.danger.slice(1).map(esc).join(", ")}</span>` : ""}` : "&mdash;", "sub")
    + line("Last Gasp", m.gasp?.length ? m.gasp.map(esc).join(", ") : "&mdash;", "sub")   // v0.0.775 (book, Chapter 14: Assess reveals it)
    + `</dl><h2 class="nb-h">Actions</h2>${m.cards.join("") || `<p class="mu">No Actions yet.</p>`}</div>`;
}
