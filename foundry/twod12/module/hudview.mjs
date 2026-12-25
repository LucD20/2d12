// v0.0.390 (PACK HUD2; Lucas, 2026-11-17: "All your picks"; the draft foundry/mockups/hud2/index.html, the brief foundry/mockups/hud2-brief.md):
// the HUD remade after Lucas's 4e module. Pure: the HTML from a model (test t254); module/hud.mjs builds the models and handles the clicks.
//   Nothing selected: the party strip (a small card per PC, Momentum at its left). One token: its bar (the portrait, the identity column, tabs by
//   kind over columns by Frequency, the side panel), or folded to one line. Several tokens: their cards.
//   The marks (book/research/ui-marks-and-state.md): AP squares, the Reaction Point a diamond, Strikes slashes, a hairline between them, the same shapes
//   on every turn (the carousel's out-of-turn diamonds of v0.0.201 are gone); a filled mark is one still there. AP above the maximum (an effect that grants AP) and a second Reaction Point add marks of the same kind.
import { picHtml } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { placedHtml } from "./marks.mjs";   // v0.0.532: the Marks entry (the marks a creature placed; not the AP marks below)
import { esc, wash, condGlyphHtml } from "./util.mjs";
import { creatureList } from "./pickbar.mjs";   // v0.0.995: a waiting Reaction's creatures are the pick bar's rows
import { waitText } from "./together.mjs";
import { pingLink, cardLink } from "./sitnames.mjs";   // v0.0.592 (the Situational tab, R8): names that ping or open a card

export const HUD_TABS_PC = [["act", "Actions"], ["spell", "Spells"], ["rx", "Reactions"], ["basic", "Basic"], ["feat", "Features"]];   // v0.0.881: Features
export const HUD_TABS_NPC = [["act", "Attacks"], ["rx", "Reactions"], ["basic", "Basic"], ["feat", "Features"]];
export const FREQ_ORDER = ["granted", "atwill", "turn", "round", "encounter", "daily", "none"];
export const FREQ_LABEL = { granted: "Granted", atwill: "At-will", turn: "Turn", round: "Round", encounter: "Encounter", daily: "Daily", none: "No Frequency" };
const n0 = v => Math.max(0, Math.trunc(Number(v)) || 0);

/**
 * The marks. m = { ap, max (the AP regained this turn, Quickened and Slowed counted), slowed, rap, rapMax, strikes, strikeMax, showStrikes }.
 * Squares: max + slowed of them, the last `slowed` struck; AP above that (granted) add filled squares. Diamonds: one per Reaction Point the creature can
 * have (2 with a second one). Slashes: the turn's Strikes.
 */
export function apSquares({ ap = 0, max = 4, slowed = 0 } = {}) {
  ap = n0(ap); max = n0(max); slowed = n0(slowed);
  // v0.0.748 (Lucas on v0.0.747: Slowed 2 "added 2 extra pips in the combat strip"): Slowed takes nothing when it comes (book, Chapter 8: only
  // the next time you regain AP), so the AP a creature still has stay filled and the struck squares are only those it no longer has room for
  const n = Math.max(max + slowed, ap);
  return Array.from({ length: n }, (_, k) => (k < ap ? "on" : k >= Math.max(ap, max) ? "x" : ""));
}
export function marksHtml(m = {}) {
  // a filled mark is one still there: an AP, the Reaction Point, a Strike left this turn (as the carousel always drew them)
  // v0.0.535 (the action economy, Lucas 2026-11-27): no Reaction Point: the diamonds show only the AP only for [Divine] Reactions (Tireless Vigil), when it has any
  const sq = apSquares(m), rapMax = Math.max(n0(m.rapMax ?? 0), n0(m.rap)), sMax = n0(m.strikeMax ?? 3) || 3, left = Math.max(0, sMax - n0(m.strikes));
  const squares = `<span class="hm-ap">${sq.map(c => `<i${c ? ` class="${c}"` : ""}></i>`).join("")}</span>`;
  const diamonds = rapMax ? `<span class="hm-r">${Array.from({ length: rapMax }, (_, k) => `<i${k < n0(m.rap) ? ' class="on"' : ""}></i>`).join("")}</span>` : "";
  const slashes = m.showStrikes === false ? "" : `<b class="hm-sep"></b><span class="hm-sk">${Array.from({ length: sMax }, (_, k) => `<i${k < left ? ' class="on"' : ""}></i>`).join("")}</span>`;
  return `<span class="hm">${squares}${diamonds ? `<b class="hm-sep"></b>${diamonds}` : ""}${slashes}</span>`;
}
/** Escalation ticks (max from the system's config: 3 today, 6 once Foundry follows the book). */
export const escHtml = (n, max) => `<span class="hm-esc">${Array.from({ length: n0(max) }, (_, k) => `<i${k < n0(n) ? ' class="on"' : ""}></i>`).join("")}</span>`;

/** One threshold's bar: what is left of it (Vigor 18/23, or -20/10 on overflow), its Nonlethal damage hatched beside the fill. b = { name, cls ("v" | "r"), left, max, nl } */
export function barHtml(b) {
  const max = Math.max(1, n0(b.max)), left = Math.trunc(Number(b.left)) || 0;
  const fill = Math.max(0, Math.min(max, left)), nl = Math.min(max - fill, n0(b.nl));
  const pct = x => Math.round((x / max) * 1000) / 10;
  const negCls = left < 0 ? " neg" : "";
  // the Bestiary's rebuild (2026-11-25): a Minion's ticks, one segment each (b.ticks), "1/2 ticks"
  const segs = b.ticks ? `<em style="--n:${max}"></em>` : "", word = b.ticks ? ` tick${max === 1 ? "" : "s"}` : "";
  return `<div class="hb-bar ${esc(b.cls)}${negCls}" title="${esc(`${b.name}: ${left} of ${n0(b.max)} left${nl ? ` (${nl} Nonlethal damage)` : ""}`)}"><i style="width:${pct(fill)}%"></i>${nl ? `<u style="left:${pct(fill)}%;width:${pct(nl)}%"></u>` : ""}${segs}<span class="hb-bw" style="--f:${pct(fill)}%"><span class="hb-blbl">${esc(b.name ?? "")}</span><span class="hb-bval"><b>${left}/${n0(b.max)}${word}</b></span></span></div>`;
}
const barsHtml = bars => `<div class="hb-bars">${(bars ?? []).map(barHtml).join("")}</div>`;
/** A state tag: Bloodied, Strained, or the Down state (one word, never only a tint). */
const tagHtml = t => (t ? `<span class="hb-tag ${esc(t.cls ?? "")}">${esc(t.text)}</span>` : "");

/** A party card. c = { key, name, img, ini, sub, ad, wd, speed, speedTip, rally, marks (html or ""), esc (html or ""), guard, tag, bars, cond } */
export function partyCardHtml(c) {
  const stat = (v, l, tip = "", cls = "") => {
    const k = cls ? `is-${esc(cls)}` : (tip ? "chg" : "");
    return `<div><b${k ? ` class="${k}"` : ""}>${esc(v)}</b><small>${esc(l)}</small></div>`;
  };
  return `<div class="hb-pc" data-hud="party" data-key="${esc(c.key)}" role="button" tabindex="0">`
    + `<div class="top">${c.img ? picHtml(c.img, { cls: "av" }) : `<span class="av">${esc(c.ini ?? "")}</span>`}<div><div class="nm">${esc(c.name)}</div><div class="cl">${esc(c.sub ?? "")}</div></div></div>`
    + `<div class="st">${stat(c.ad, "AD", "", c.adCls)}${stat(c.wd, "WD", "", c.wdCls)}${stat(c.speed, "Speed", c.speedTip, c.speedCls)}${stat(c.rally ?? "—", "Rally")}</div>`
    + `<div class="row">${c.marks ?? ""}${c.esc ?? ""}${tagHtml(c.tag) || (c.guard ? `<span class="hb-tag">Guard ${n0(c.guard)}</span>` : "<span></span>")}</div>`
    + `${barsHtml(c.bars)}<div class="cond">${esc(c.cond || "")}&nbsp;</div></div>`;
}
/** The party strip: Momentum at its left (v0.0.407: the party's number, 0 to 4, shown even at 0; "" leaves it out: several tokens selected), then the cards. */
export const partyStripHtml = ({ cards = [], momentum = "", side = "" } = {}) => `<div class="hb-strip">${momentum !== "" && momentum !== null ? `<div class="hb-mom" data-hud-mom="1">Momentum <b>${esc(momentum)}</b></div>` : ""}${cards.map(partyCardHtml).join("") || (side ? "" : '<span class="hb-none">No characters yet.</span>')}${side}</div>`;   // v0.0.941: side = the Order pane (rightHtml with strip: true) with no token selected

/** A line of a column: the Action's name, its cost stamps (each a Version; struck when it can't be used), the roll or what to know under it. */
/** A cost stamp (a Version's Use button; struck when it can't be used, its reason the one hover text). l: its line; s: { ap, label, off, why } */
// v0.0.453 (playtest 6): an off stamp is still clicked (struck: spent, or too few AP; the roll dialog warns); only an Escalation lock is disabled
// v0.0.478 (Lucas's checklist, hud-faded-ap: on a smaller screen Shove's and Relocate's names were squished by "1 AP" "2 AP" "3 AP"): a line with several
// costs writes only the number on each stamp and "AP" (or "R") once, on the last ("1" "2" "3 AP"); the button's aria-label keeps the whole cost
const shortLabel = (l, s) => { const st = l.stamps ?? []; if (st.length < 2 || s === st[st.length - 1]) return s.label; return String(s.label).replace(/\s*(AP|R)$/, ""); };
const stampHtml = (l, s) => (s.off && (s.lock || l.grant)
  ? `<button type="button" class="hb-st no" disabled title="${esc(s.why || "")}">${esc(shortLabel(l, s))}</button>`
  : `<button type="button" class="hb-st${s.off ? " no" : ""}" data-hud="${l.grant ? "grant" : "use"}" data-ap="${n0(s.ap)}"${l.grant ? ` data-effect="${esc(l.grant.effect)}" data-index="${n0(l.grant.index)}"${l.grant.target ? ` data-target="${esc(l.grant.target)}"` : ""}` : ""} aria-label="${esc(`Use ${l.name}, ${s.label}`)}">${esc(shortLabel(l, s))}</button>`);
/** v0.0.885 (Lucas, Ash Cult playtest: "On the HUD, I think we should include if it deals Vigor or Resolve damage"; pure): the pools an Action's
 *  Tiers deal damage to, as the book writes them: "V", "R", "V/R" (one Tier each, or a Tier the player chooses), "" for none. */
export function poolsOf(versions = []) {
  const seen = new Set();
  for (const v of versions ?? []) for (const k of ["t1", "t2", "t3"]) for (const i of v?.[k] ?? []) {
    if (!(i?.dice || i?.useW || i?.useD || i?.useAt)) continue;
    if (i.pool === "M") seen.add("R"); else if (i.pool === "C") { seen.add("V"); seen.add("R"); } else seen.add("V");
  }
  return ["V", "R"].filter(x => seen.has(x)).join("/");
}
export function lineHtml(l) {
  const stamp = s => stampHtml(l, s);
  // v0.0.616 (Lucas, checklist v0.0.615 pt24-versions-hud: "the HUD with multiple actions now always show the APs, instead of only on a hover"):
  // v0.0.613's always-shown stamps (I9 C) are gone: every line shows its "2/3" hint and its stamps on hover, as before
  const cls = ["hb-ln", l.used ? "used" : "", l.pass ? "pass" : "", l.ready ? "ready" : "", l.dim ? "dim" : ""].filter(Boolean).join(" ");
  // v0.0.393 (Lucas: "difficult to see what has been used"): a used Action shows the word, not struck stamps; its name is struck through
  const stamps = l.pass ? `<span class="hb-pv">${esc(l.state ?? "")}</span>` : `${l.used ? '<span class="hb-pv used">used</span>' : ""}${(l.stamps ?? []).map(stamp).join("")}`;   // v0.0.453: a used one keeps its stamps (struck, clickable)
  // v0.0.627 (Lucas, v0.0.626 report: "Remove these numbers"): no AP hint on the line; its stamps show on a hover
  const apHint = l.escTag ? `<span class="h3-esc">${esc(l.escTag)}</span>` : "";
  // v0.0.625 (Lucas, hud-range-tabs: "Still dont show distance"): the line's roll text is hidden (.r), so the Distance has its own label
  const dist = l.dist || l.pools ? `<span class="h3-dist${l.band ? ` d-${esc(l.band)}` : ""}">${l.pools ? `<span class="h3-pool${l.pools === "R" ? " r" : l.pools === "V" ? " v" : ""}">${esc(`[${l.pools}]`)}</span>` : ""}${esc(l.dist ?? "")}</span>` : "";   // v0.0.885: its pools first
  // v0.0.993 (Lucas's pick, reaction-offer C): a Reaction's line shows when it is offered; a click on the word opens the panel (offer.mjs)
  const offer = l.offer ? `<button type="button" class="hb-offer${l.offer === "Always" ? "" : l.offer === "Never" ? " never" : " some"}" data-hud="offer" aria-label="${esc(`${l.name} is offered: ${l.offer}`)}">${esc(l.offer)}</button>` : "";
  // v0.0.881 (Lucas: "A new Features tab in the Token HUD"): a Feature's or a Talent's line (l.feat) shows its card on a click
  return `<div class="${cls}" data-item-id="${esc(l.id ?? "")}"${l.feat ? ' data-hud="feat" role="button" tabindex="0"' : l.pass ? "" : ` data-hud="line"${l.id ? ' draggable="true"' : ""}`}><b>${esc(l.name)}</b>${offer}${dist}${apHint}<span class="hb-sts">${stamps}</span>${l.sub ? `<span class="r">${esc(l.sub)}</span>` : ""}</div>`;
}
/** The columns of a tab: one per Frequency that has something, its word with its small square on a rule. cols = [{ key, label, fq, lines, more }] */
export const colsHtml = cols => (cols.length
  ? `<div class="hb-cols">${cols.map(c => `<div class="hb-col" style="--fq:${esc(c.fq ?? "#b3a68e")}"><div class="hb-ch${c.label ? wash(c.key) : ""}">${esc(c.label)}</div>${c.lines.map(l => `${l.gw ? `<div class="hb-gw">${esc(l.gw)}</div>` : ""}${lineHtml(l)}`).join("")}${c.more ? `<button type="button" class="hb-more" data-hud="more" data-col="${esc(c.key)}">${esc(c.more)}</button>` : ""}${(c.cancels ?? []).map(x => `<button type="button" class="hb-more" data-hud="grantcancel" data-effect="${esc(x.effect)}">Cancel ${esc(x.source)}</button>`).join("")}</div>`).join("")}</div>`
  : '<div class="hb-cols"><span class="hb-none">Nothing here.</span></div>');

/** The side panel: the hands, the conditions on the creature, then a waiting Reaction (Use / Pass) or the NPC's notes. */
export function sideHtml(s = {}) {
  const hands = s.hands ? `<div class="line"><span class="k">Hands</span><b>${esc(s.hands.text)}</b>${s.hands.note ? `<span class="m">${esc(s.hands.note)}</span>` : ""}${s.hands.btn ? `<button type="button" class="hb-btn q" data-hud="hands">${esc(s.hands.btn)}</button>` : ""}</div>` : "";
  const conds = (s.conds ?? []).length ? `<div class="line cond"><span class="k">${esc(s.condLabel ?? "On you")}</span>${s.conds.map(c => `<a data-hud="effect" data-effect="${esc(c.id)}" role="button" tabindex="0">${esc(c.name)}${c.dur ? ` <small>${esc(c.dur)}</small>` : ""}</a>`).join("")}</div>` : "";
  const extra = s.resist ? `<div class="line"><span class="k">Damage</span>${esc(s.resist)}</div>` : "";
  const top = hands || conds || extra ? `<div class="hb-sb">${hands}${extra}${conds}</div>` : "";
  // v0.0.392 (Lucas: "The granted section should be more obvious, likely adding in the right corner"): the uses an Effect grants, on top, in the accent
  const gr = (s.grants ?? []).length ? `<div class="hb-gr"><div class="hb-grh">Granted${(s.cancels ?? []).length ? ` by ${esc(s.cancels.map(x => x.source).join(", "))}` : ""}${(s.cancels ?? []).map(x => `<button type="button" class="hb-btn q" data-hud="grantcancel" data-effect="${esc(x.effect)}">Cancel</button>`).join("")}</div>${s.grants.map(lineHtml).join("")}</div>` : "";
  const rx = s.rx ? `<div class="hb-info alert"><b>Reaction: ${esc(s.rx.name)}</b> (${esc(s.rx.cost)})<br>${esc(s.rx.lead)}<div class="hb-rxb"><button type="button" class="hb-btn" data-hud="rx" data-msg="${esc(s.rx.msg)}" data-row="${n0(s.rx.row)}" data-k="rxUse">Use · ${esc(s.rx.cost)}</button><button type="button" class="hb-btn q" data-hud="rx" data-msg="${esc(s.rx.msg)}" data-row="${n0(s.rx.row)}" data-k="rxPass">Pass</button></div></div>` : "";
  const notes = !rx && s.notes ? `<div class="hb-info">${esc(s.notes)}</div>` : !rx ? '<div class="hb-info"></div>' : "";
  // v0.0.396 (Lucas: "Show granted actions below the hands / on you area, so that part is static")
  // v0.0.397: a question on the map (the pick bar) asks here, under the hands, in the granted uses' place
  return `<div class="hb-side">${top}<div class="hb-ask"></div>${gr}${rx}${gr && !rx ? "" : notes}</div>`;
}

/* ------------------------------------------------------------------ v0.0.441 (pack SHEETS-HUD): the HUD of the approved mockup
   (foundry/mockups/hud3, Lucas 2026-11-18: "All recommended"): D2 the identity column in words, D4 the conditions with Buff/Debuff polarity
   and a +N popover past max, D1 the Basic tab as the sheet's four groups, D3 / D7 the right column: the Situational section
   (urgent prompts separated above passive options like Prone/Granted), the Hands, the macro bar. */
const BUFF_RE = /^(?:empowered|quickened|favored|shield of faith|blessed|inspired|warded|hasted|hidden|invisible|protected|bolstered|vanguard|consecrated|aegis|aura|focused|stance|emboldened|resilient|regenerating|guard\b|bulwark)/i;
const DEBUFF_RE = /^(?:prone|slowed|daunted|frightened|vulnerable|immobilized|blinded|dazed|desperate|squeezing|exhausted|grabbed|half-blinded|hindered|imperiled|lingering|pressed|provoked|riled|winded|staggered|doomed|judged|enfeebled|bleed(?:ing)?|burning|poisoned|restrained|unconscious|dying|shattered|weakened|marked|silenced|confused|deafened|cursed|shaken|exposed|bloodied|strained|incapacitated|unaware|dazzled|stunn?ed)/i;
/** Classify an active condition/effect for HUD pill color: "debuff" | "buff" | "neutral". */
export function condPolarity(c) {
  if (c?.pol === "buff" || c?.pol === "debuff" || c?.pol === "neutral") return c.pol;
  const n = String(c?.name ?? "").trim();
  if (DEBUFF_RE.test(n)) return "debuff";
  if (BUFF_RE.test(n)) return "buff";
  return "neutral";
}
const POL_ORD = { debuff: 0, buff: 1, neutral: 2 };
const sortConds = list => [...(list ?? [])].map(c => ({ ...c, pol: condPolarity(c) })).sort((a, b) => POL_ORD[a.pol] - POL_ORD[b.pol]);
const condPillHtml = c => {
  const mk = c.pol === "buff" ? '<span class="h3-cmk" aria-hidden="true">▲</span>' : c.pol === "debuff" ? '<span class="h3-cmk" aria-hidden="true">▼</span>' : "";
  // v0.0.500 (Lucas on v0.0.499: the conditions' numbers "are hard to see"): a condition's number (Vulnerable 1) is drawn out of the name that
  // the pill cuts short; v0.0.501 (on v0.0.500: "Nothing changed": the row clips 20 px, the badge on the icon was cut): bold, beside the icon
  const nm = String(c.name ?? "").trim().match(/^(.*\S)\s+(\d+)$/), name = nm ? nm[1] : c.name, num = nm ? nm[2] : "";
  return `<button type="button" class="h3-c ${c.pol}" data-hud="effect" data-effect="${esc(c.id)}" aria-label="${esc(`${c.name}${c.dur ? ` (${c.dur})` : ""}: open the Effect`)}"><i>${c.img ? condGlyphHtml(c.img) : esc(String(c.name ?? "?").charAt(0))}</i>${num ? `<b class="h3-cnum">${esc(num)}</b>` : ""}${mk}<span>${esc(name)}${c.dur ? ` <small>${esc(c.dur)}</small>` : ""}</span></button>`;
};
/** D4: the conditions under AP and Escalation (a row always there, so a condition never changes the HUD's height). c = [{ id, name, dur, img, pol? }] */
export function condsHtml(conds = [], { max = 3 } = {}) {
  if (!conds.length) return '<div class="h3-conds"></div>';
  const sorted = sortConds(conds);
  const overflow = sorted.length > max;
  const shown = overflow ? sorted.slice(0, Math.max(1, max - 1)) : sorted;
  const rest = sorted.length - shown.length;
  const more = rest > 0 ? `<button type="button" class="h3-cmore" data-hud="condpop" aria-expanded="false" aria-label="${esc(`Show all ${sorted.length} conditions and effects`)}">+${rest} ▾</button>` : "";
  return `<div class="h3-conds${overflow ? " more" : ""}">${shown.map(condPillHtml).join("")}${more}</div>`;
}
/** Popover listing all active conditions & effects grouped by Debuffs, Buffs, and Other. */
export function condPopHtml(conds = []) {
  const sorted = sortConds(conds);
  const groups = [["debuff", "Debuffs"], ["buff", "Buffs"], ["neutral", "Other"]].map(([k, label]) => ({ k, label, list: sorted.filter(c => c.pol === k) })).filter(g => g.list.length);
  return `<div class="h3-condpop" role="dialog" aria-label="Active conditions and effects">${groups.map(g => `<div class="h3-cpg ${g.k}"><div class="h3-cpgh">${esc(g.label)} <small>${g.list.length}</small></div><div class="h3-cpgl">${g.list.map(condPillHtml).join("")}</div></div>`).join("")}</div>`;
}
/** D1: the Basic tab: the sheet's four groups (config.mjs basicGroups) as columns, each Basic Action one line, its cost stamps its Use buttons;
 *  what can't be used now stays in its place, dim, its stamps struck. groups = [{ label, lines: [line] }] (lineHtml's lines, with strike) */
export function basicTabHtml(groups = []) {
  const row = l => {
    const off = !l.used && (l.stamps ?? []).length && l.stamps.every(x => x.off);
    const stamps = `${l.used ? '<span class="hb-pv used">used</span>' : ""}${(l.stamps ?? []).map(x => stampHtml(l, x)).join("")}`;   // v0.0.453
    return `<div class="h3-bl${off || l.used ? " off" : ""}${l.strike ? " strike" : ""}" data-item-id="${esc(l.id ?? "")}" data-hud="line"${l.id ? ' draggable="true"' : ""} style="--fq:${esc(l.fqColor ?? "#b3a68e")}"><b>${esc(l.name)}</b><span class="hb-sts">${stamps}</span></div>`;
  };
  return groups.length ? `<div class="h3-basic">${groups.map(g => `<div class="h3-bg"><div class="h3-bh">${esc(g.label)}</div>${g.lines.map(row).join("")}</div>`).join("")}</div>` : '<div class="hb-cols"><span class="hb-none">Nothing here.</span></div>';
}
/** One thing waiting in the Situational section. it = { lead, leadHtml (v0.0.592: the lead already HTML, a name link), tag, text (html), btns: [{ label, q (the quiet "no"), ol (v0.0.593: outlined in
 *  its place, not moved to the end: the Prone row's Crawls), hud, data, off, why }] } */
export function sitItemHtml(it) {
  const btn = b => `<button type="button" class="hb-btn${b.q || b.ol ? " q" : ""}"${b.hud ? ` data-hud="${esc(b.hud)}"` : ""}${Object.entries(b.data ?? {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")}${b.off ? ` disabled aria-label="${esc(`${b.label}: ${b.why ?? ""}`)}"` : b.aria ? ` aria-label="${esc(b.aria)}"` : ""}>${esc(b.label)}</button>`;
  // v0.0.613 (playtest 24, I3, mockup C): an entry's own lines (each Lingering), each with an optional ✕ (aria-label, no hover text)
  const line = r => `<div class="h3-hd-r h3-lg-r"><span class="nm">${esc(r.text)}</span>${r.x ? `<button type="button" class="h3-hd-x" data-hud="${esc(r.x.hud)}"${Object.entries(r.x.data ?? {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")} aria-label="${esc(r.x.label)}">\u2715</button>` : ""}</div>`;
  const lines = (it.rows ?? []).map(line).join("");
  // v0.0.529 (the sit-fixed mockup, rule A): one row of buttons, the main ones from the left, the quiet one (Pass, Cancel) last at its right end
  const bs = it.btns ?? [], main = bs.filter(b => !b.q), quiet = bs.filter(b => b.q);
  const row = bs.length ? `<div class="bs">${main.map(btn).join("")}${quiet.length ? `<span class="h3-sp"></span>${quiet.map(btn).join("")}` : ""}</div>` : "";
  return `<div class="h3-si${it.pulse ? " pulse" : ""}"><div class="h"><b>${it.leadHtml ?? esc(it.lead)}</b>${it.tag ? `<span class="tg">${esc(it.tag)}</span>` : ""}</div>${lines}${it.text ? `<div class="t">${it.text}</div>` : ""}${row}</div>`;
}
/** v0.0.517 (Lucas: the mockup foundry/mockups/hide-hud, layout A): the Hiding entry: each creature's mark, its name, its state as the button
 *  (a click flips Hidden and Unsensed), a remove; then Add against the creatures targeted and not listed. h = hide.mjs hidingModel. */
const HIDE_MARK = { unsensed: '<svg class="hm" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.4 2.4"/></svg>',
  hidden: '<svg class="hm" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 2.5A5.5 5.5 0 0 0 8 13.5Z" fill="currentColor"/></svg>' };
export function hidingHtml(h) {
  if (!h) return "";
  const word = s => (s === "hidden" ? "Hidden" : "Unsensed");
  // v0.0.530 (ox-pointout): a creature that perceives it by an ally's Point Out: its row says so (no state to flip), and its remove ends it
  const rowOf = r => (r.state === "pointed"
    ? `<div class="h3-hd-r po">${HIDE_MARK.hidden}<span class="nm">${esc(r.name)}</span><span class="hb-btn q h3-hd-st h3-hd-po">Pointed out</span><button type="button" class="h3-hd-x" data-hud="pointrm" data-obs="${esc(r.id)}" aria-label="${esc(`End what Point Out gave ${r.name}`)}">\u2715</button></div>`
    // v0.0.848: Hidden to every creature (the Hidden status): its state is not flipped, its remove ends it; a creature that found it: its remove
    // puts it back under "every creature"
    : r.state === "all"
      ? `<div class="h3-hd-r all">${HIDE_MARK[r.of] ?? HIDE_MARK.hidden}<span class="nm">${esc(r.name)}</span><span class="hb-btn q h3-hd-st h3-hd-po">${word(r.of ?? "hidden")}</span><button type="button" class="h3-hd-x" data-hud="hiderm" data-obs="${esc(r.id)}" aria-label="${esc(`End ${word(r.of ?? "hidden")} to every creature`)}">\u2715</button></div>`
      : r.state === "found"
        ? `<div class="h3-hd-r found"><span class="nm">${esc(r.name)}</span><span class="hb-btn q h3-hd-st h3-hd-po">Found it</span><button type="button" class="h3-hd-x" data-hud="hiderm" data-back="all" data-obs="${esc(r.id)}" aria-label="${esc(`${r.name}: back to every creature's state`)}">\u2715</button></div>`
        : null);
  const rows = h.rows.map(r => rowOf(r) ?? `<div class="h3-hd-r">${HIDE_MARK[r.state]}<span class="nm">${esc(r.name)}</span><button type="button" class="hb-btn q h3-hd-st" data-hud="hideflip" data-obs="${esc(r.id)}" data-state="${esc(r.state)}" aria-label="${esc(`${word(r.state)} to ${r.name}: switch to ${word(r.state === "hidden" ? "unsensed" : "hidden")}`)}">${word(r.state)}</button><button type="button" class="h3-hd-x" data-hud="hiderm" data-obs="${esc(r.id)}" aria-label="${esc(`Remove ${r.name}`)}">\u2715</button></div>`).join("");
  // v0.0.529 (the sit-fixed mockup, rule A): the Add line is always two lines, above the list: its sentence (or the hint), then Unsensed and Hidden,
  // off while no creature that isn't listed is targeted (they came and went under the list)
  const add = `<div class="h3-hd-add"><div class="t">${h.add ? `Add against <b>${esc(h.add.label)}</b>:` : h.rows.length ? "To add a creature, target one that isn't listed." : "Not hiding from anyone. To add a creature, target it."}</div>`
    + `<div class="bs">${["unsensed", "hidden"].map(s => `<button type="button" class="hb-btn q" data-hud="hideadd"${h.add ? ` data-ids="${esc(h.add.ids.join(","))}"` : " disabled"} data-state="${s}">${HIDE_MARK[s]}${word(s)}</button>`).join("")}</div></div>`;
  // v0.0.518 (Lucas: "Allow the player to click on Hiding to condense it to just the title"): the title folds and unfolds it (per viewer)
  const head = `<button type="button" class="h h3-hd-fold" data-hud="hidefold" aria-expanded="${h.folded ? "false" : "true"}"><b>Hiding</b><span class="tg">${h.rows.some(r => r.state === "pointed") ? "Hide, Point Out" : "from Hide"}${h.rows.length ? ` \u00b7 ${h.rows.length}` : ""}</span><i class="fa-solid fa-chevron-${h.folded ? "right" : "down"}" aria-hidden="true"></i></button>`;
  return `<div class="h3-si h3-hd${h.folded ? " folded" : ""}">${head}${h.folded ? "" : `${add}${rows}`}</div>`;
}
/** Phase 5: Current Target Glance card shown in the right pane when a token is targeted. */
export function targetGlanceHtml(t) {
  if (!t) return "";
  const ini = String(t.name ?? "?").slice(0, 2).toUpperCase();
  const por = t.img ? picHtml(t.img, { cls: "tg-img", framed: true }) : `<span class="tg-ini">${esc(ini)}</span>`;
  const pills = (t.pills ?? []).length
    ? `<div class="tg-states">${t.pills.map(p => `<span class="tg-pill${p.cls ? ` ${esc(p.cls)}` : ""}">${esc(p.text)}</span>`).join("")}</div>`
    : "";
  const coverHtml = t.cover ? `<span>Cover: <b>${esc(t.cover)}</b></span>` : "";
  const extraHtml = t.extra ? `<button type="button" class="tg-next" data-hud="nexttarget">${esc(t.extra)} \u25b8</button>` : "";
  const rngHtml = t.dist
    ? `<div class="tg-rng"><span class="tg-dist">${esc(t.dist)}</span></div>`
    : "";
  return `<div class="tg-card"><div class="tg-head"><div class="tg-port">${por}</div><div class="tg-who"><div class="tg-name">${pingLink(t.name, t.uuid)}</div>${t.sub ? `<div class="tg-meta">${esc(t.sub)}</div>` : ""}</div>${rngHtml}</div>${pills}<div class="tg-foot"><span class="tg-fl">${coverHtml}${extraHtml}</span><button type="button" class="tg-clr" data-hud="cleartarget">Clear \u00d7</button></div></div>`;
}

/**
 * Phase 5 Right Pane: Situational (Urgent prompts pinned above expandable trackers) + Current Target Glance.
 * Tabs show ONLY for whichever pane(s) have content; when both are empty the tab bar hides completely (zero layout shift).
 */
/** v0.0.733 (Lucas: "change the offer to read like Stone Blood"): the offer's sentence is the Reaction's own card Trigger ("A [Melee, Strike] Action
 *  damages you"); a Reaction with none keeps the moment's sentence. */
export function rxLead(trigger, lead) {
  const t = String(trigger ?? "").replace(/<[^>]+>/g, "").trim();
  return / /.test(t) ? t.replace(/\.$/, "") : String(lead ?? "").replace(/<[^>]+>/g, "");
}
/** v0.0.593 (the Situational tab, G9 / P23 A). Pure: the waiting Reactions grouped by their moment (the same message), in order:
 *  [{ msg, rows: [r] }]: a block for the moment, a line per Reaction. v0.0.998: no sentence (Lucas: "very condensed, to work at a glance"). */
export function rxGroups(rxs = []) {
  const out = [];
  for (const r of rxs ?? []) {
    if (!r) continue;
    const g = out.find(x => x.msg === (r.msg ?? ""));
    if (g) g.rows.push(r); else out.push({ msg: r.msg ?? "", rows: [r] });
  }
  return out;
}
/** v0.0.995 (mockup reaction-one-window, A). Pure: a Reaction that can be used for one of several creatures: its name, its question and Pass, then the
 *  creatures' rows (what waits on each; the ones it can't reach struck, with why). A row is the use. */
export function rxManyHtml(r) {
  const at = `data-hud="rx" data-msg="${esc(r.msg)}" data-row="${n0(r.row)}"`;
  const list = creatureList(r.opts.map((o, n) => ({ id: String(n), label: o.targetName, img: o.targetImg || "icons/svg/mystery-man.svg", num: n + 1, hideName: !!o.hideName, why: o.hideName && !o.why ? "" : waitText(o), off: !!o.why, cls: o.why ? "no" : "" })));
  const rows = list.html.replace(/<button type="button" (class="lb-opt[^"]*") data-id="(\d+)"/g, `<button type="button" $1 ${at} data-k="rxUse" data-pick="$2"`);
  return `<div class="rxl many"><b>${cardLink(r.name, r.itemUuid)}</b><span class="rxc">${esc(r.cost)} \u00b7 ${esc(r.ask)}</span><button type="button" class="hb-btn q" ${at} data-k="rxPass">Pass</button></div><div class="rxp"><div class="lb-opts ${list.cls}">${rows}</div></div>`;
}
/** G9; v0.0.998 (mockup compact-reactions, A): a moment's block: each Reaction's line (its name opens its card, where the Trigger is; whom it is
 *  for, when that is another creature; Use and Pass). The violet edge and the cost in R say it is a Reaction. */
export function rxGroupHtml(g) {
  const line = r => (r.opts ? rxManyHtml(r) : lineOne(r)), lineOne = r => `<div class="rxl${r.target ? " to" : ""}"><b>${cardLink(r.name, r.itemUuid)}</b>${r.target ? `<span class="rxc">${esc(r.target)}</span>` : ""}<button type="button" class="hb-btn" data-hud="rx" data-msg="${esc(r.msg)}" data-row="${n0(r.row)}" data-k="rxUse">Use \u00b7 ${esc(r.cost)}</button><button type="button" class="hb-btn q" data-hud="rx" data-msg="${esc(r.msg)}" data-row="${n0(r.row)}" data-k="rxPass">Pass</button></div>`;
  return `<div class="h3-si rxg">${g.rows.map(r => `<div class="rxr">${line(r)}</div>`).join("")}</div>`;
}
/** G11 (P17 B): a granted use's line: its name, its cost a muted word after it, the stamp reading "Use" (22 px; v0.0.591's pulse on its block). */
export function grantLineHtml(l) {
  const st = l.stamps ?? [];
  if (st.length !== 1 || l.pass) return lineHtml(l);
  return lineHtml(l).replace(/(<span class="hb-sts">)/, `<span class="free">${esc(st[0].label)}</span>$1`).replace(/(<button type="button" class="hb-st[^>]*>)[^<]*(<\/button>)/, "$1Use$2");
}

export function rightHtml(s = {}) {
  const rxs = (s.rxs ?? (s.rx ? [s.rx] : [])).filter(Boolean);
  // v0.0.592 (R8): the Reaction's name opens its card, the triggering creature's name in the sentence pings its token
  // v0.0.593 (G9 / P23 A): a block for the moment, a line per Reaction
  const rxHtml = rxGroups(rxs).map(rxGroupHtml).join("");
  const otherRxs = (s.otherRx ?? []).filter(Boolean);
  const chargeHtml = s.charge ? sitItemHtml(s.charge) : "";   // v0.0.514: the Charge's Basic Attack (1A), urgent (it pulses)
  const otherRxHtml = otherRxs.map(r => `<div class="h3-rxjump"><span class="rj-txt"><b>${pingLink(r.who, r.actorUuid)}</b> \u00b7 ${cardLink(r.name, r.itemUuid)} (${esc(r.cost)})</span><button type="button" class="hb-btn" data-hud="pickactor" data-actor="${esc(r.actorUuid)}">Select</button></div>`).join("");
  const avail = [];
  if ((s.grants ?? []).length) {
    const cancels = s.cancels ?? [], mine = new Set(cancels.map(x => x.effect));
    // v0.0.591 (the Situational tab, G11 / P17 B and Lucas's note: "granted actions are used immediately"): a source's block glows as the Charge's 1A pulses
    const group = (head, lines, x) => `<div class="hb-gr glow${lines.every(l => l.wait) ? " wait" : ""}"><div class="hb-grh"><span class="src">${head}</span>${x ? `<button type="button" class="hb-btn q" data-hud="grantcancel" data-effect="${esc(x.effect)}">Cancel</button>` : ""}</div>${lines.map(grantLineHtml).join("")}</div>`;
    for (const x of cancels) { const lines = s.grants.filter(l => l.grant?.effect === x.effect); if (lines.length) avail.push(group(`Granted by ${esc(x.source)}`, lines, x)); }
    const rest = s.grants.filter(l => !mine.has(l.grant?.effect));
    if (rest.length) avail.push(group("Granted", rest, null));
  }
  if (s.hiding) avail.push(hidingHtml(s.hiding));
  if (s.placed) avail.push(placedHtml(s.placed));
  if (s.carried) avail.push(placedHtml(s.carried));
  if (s.prone) avail.push(sitItemHtml(s.prone));
  for (const ex of s.extras ?? []) avail.push(sitItemHtml(ex));
  if (s.notes) avail.push(`<div class="h3-si"><div class="t">${esc(s.notes)}</div></div>`);

  const urgCount = rxs.length + otherRxs.length + (s.charge ? 1 : 0);
  const urg = urgCount > 0, count = urgCount + avail.length;
  const hasSit = count > 0, hasTgt = !!s.target, hasInit = !!s.order, hasAny = hasSit || hasTgt || hasInit;
  const view = sideView({ hasSit, hasTgt, hasInit, view: s.view });
  const tab = (k, label) => `<button type="button" class="h3-rt h3-rt-${k}" role="tab" data-hud="rtab" data-rtab="${k}" aria-selected="${k === view}">${label}</button>`;
  const sitLbl = `<i class="h3-udot" aria-hidden="true"></i>Situational<span class="h3-rcnt">${count || ""}</span>`;
  const tgtLbl = `Target<span class="h3-rcnt">${s.targetCount || (hasTgt ? 1 : "")}</span>`;
  // v0.0.941 (the order as a HUD tab, design C; Lucas, 2026-12-23): the third tab, Order, with the count of creatures in the fight
  const initTab = hasInit ? tab("init", `${ORDER_WORD}<span class="h3-rcnt">${(s.order.rows ?? []).length || ""}</span>`) : "";
  const tabs = `<div class="h3-rtabs" role="tablist">${tab("sit", sitLbl)}${tab("tgt", tgtLbl)}${initTab}</div>`;
  const availHtml = avail.length ? `<div class="h3-sit-avail">${avail.join("")}</div>` : "";
  const initPane = hasInit ? `<div class="h3-pane h3-p-init">${orderPaneHtml(s.order)}</div>` : "";
  return `<div class="h3-side${s.strip ? " it-sside" : ""}${hasSit ? " has-sit" : ""}${hasTgt ? " has-tgt" : ""}${hasInit ? " has-init" : ""}${hasAny ? " has-any" : ""}${urg ? " has-urg" : ""}" data-rtab="${view}">${tabs}`
    // v0.0.593 (G9 / P9 A): the Reactions fixed at the pane's top, above the question; the question and the rest scroll under them
    + `<div class="h3-pane h3-p-sit"><div class="h3-sit${hasSit ? " on" : ""}${urg ? " urg" : ""}"><div class="h3-sit-urg">${rxHtml}${chargeHtml}${otherRxHtml}</div><div class="h3-sit-scr"><div class="hb-ask"></div>${availHtml}</div></div></div>`
    + `<div class="h3-pane h3-p-tgt">${targetGlanceHtml(s.target)}</div>`
    + initPane
    + `<div class="h3-pane h3-p-empty"><span class="h3-empty-msg">No target or active situational effects</span></div>`
    + `</div>`;
}

/** v0.0.941: which tab of the right pane is open. The tab the player chose while it has content; else Target, then Situational, then Order
 *  (hud.mjs syncSide pulls view to "sit" when something urgent arrives, as before). Pure. */
export function sideView({ hasSit = false, hasTgt = false, hasInit = false, view = "" } = {}) {
  if (view === "sit" && hasSit) return "sit";
  if (view === "tgt" && hasTgt) return "tgt";
  if (view === "init" && hasInit) return "init";
  return hasTgt ? "tgt" : hasSit ? "sit" : hasInit ? "init" : "empty";
}

export const ORDER_WORD = "Order";
/** The side's classes and word, as the strip's plates have them (carousel.mjs DISP_LABEL). */
const sideCls = d => (d < 0 ? (d === -2 ? "dm2" : "dm1") : d === 0 ? "d0" : "d1");
export const sideWord = d => ({ 1: "Ally", 0: "Neutral", "-1": "Foe", "-2": "Secret" })[d] ?? "";
export const orderBadges = r => (r.hidden ? '<span class="tp-hid" aria-label="Hidden"><i class="fa-solid fa-eye-slash"></i></span>' : "")
  + (r.swapok ? '<span class="tp-swapb" aria-label="Can swap"><i class="fa-solid fa-right-left"></i></span>' : "")
  + (r.rxw ? '<span class="tp-rxw" aria-label="Waiting Reaction">R?</span>' : "")
  + (r.targeted ? '<span class="tp-tgt" aria-label="Targeted"><i class="fa-solid fa-crosshairs"></i></span>' : "");
export const orderSeal = r => (r.init === null || r.init === undefined ? '<span class="tp-seal none" aria-label="No initiative yet">&ndash;</span>' : `<span class="tp-seal">${n0(r.init)}</span>`);
export const orderCls = r => ["it-c", sideCls(r.side), r.acting ? "act" : "", r.acted ? "acted" : "", r.frozen ? "frozen" : "", r.hidden ? "gmhid" : "", r.targeted ? "targeted" : "", r.defeated ? "defeated" : "",
  r.swapok ? "swapok" : "", r.init === null || r.init === undefined ? "noinit" : "", r.squadPos || ""].filter(Boolean).join(" ");
/** The acting creature's movement left (a click ends it). v0.0.963: shared with the Combat tab (trackerview.mjs), as the seal and the badges are. */
export function orderMoveHtml(r, o) {
  const m = r.move;
  return m && m.n > 0
    ? `<div class="tp-move${m.evade ? " evade" : ""}" data-hud="ordertc" data-tc="endmove"><span>${m.evade ? "Evade" : "Move"}</span> <b>${n0(m.n)}</b> sq${m.evade && o.canAct ? ' <a class="tp-adv" data-hud="ordertc" data-tc="evadeadv" aria-label="Use the Evade as an Advance (it can trigger Reactions)"><i class="fa-solid fa-person-running"></i></a>' : ""}</div>`
    : '<div class="tp-move none">No move</div>';
}
/** Next turn (v0.0.998, Lucas: "next turn button at the top [...] next to previous turn"): in the head line of the Order tab and the Combat tab, and
 *  on the glance (cls "gl-next"); for whoever may end the turn (the GM; a player on their own character's turn). */
export const nextTurnBtn = (o, cls = "tc-btn pri tc-next") => (o.canAct ? `<button type="button" class="${cls}" data-hud="ordertc" data-tc="next" data-tooltip="Next turn" aria-label="Next turn">Next <i class="fa-solid fa-forward-step"></i></button>` : "");
/** Swap, on the acting creature's row; shared with the Combat tab. */
export function orderBtnsHtml(o) {
  const swap = `<button type="button" class="tp-swap${o.swapping ? " on" : ""}" data-hud="ordertc" data-tc="swap"${o.swapWhy ? " disabled" : ""} aria-label="${esc(o.swapWhy || (o.swapping ? "Click an ally with the swap badge, or here to cancel" : "Swap initiative with an ally who hasn't had a turn this round (1 AP)"))}"><i class="fa-solid ${o.swapping ? "fa-xmark" : "fa-right-left"}"></i>${o.swapping ? " Cancel" : " Swap"}</button>`;
  return `<div class="tp-act-btns">${swap}</div>`;
}
/**
 * The Order pane (v0.0.941; v0.0.966: design A of foundry/mockups/init-tab, the list; Lucas, 2026-12-23: "build A, I think i will change to it").
 * A slim line under the tab bar (the Round, or Prep, and the GM's buttons as the strip's bookend has them), then one row for each creature: seal,
 * portrait, name, badges, its side as a word, its AP and Strikes. The acting creature comes first, open: its movement and Swap on a second line (Next: the head line, v0.0.998);
 * then who is up next, and who already acted at the end, muted (I4 B). Before the fight, the order itself. The list scrolls; hud.mjs keeps its place
 * through a redraw. o = carousel.mjs orderModel(). Pure.
 */
export function orderPaneHtml(o) {
  const rows = o?.rows ?? [], started = !!o?.started, gm = !!o?.gm;
  const btn = (k, icon, label, tip, { off = false, pri = false } = {}) => `<button type="button" class="tc-btn${pri ? " pri" : ""}${label ? "" : " ic"}" data-hud="ordertc" data-tc="${k}"${off ? " disabled" : ""} data-tooltip="${esc(tip)}" aria-label="${esc(tip)}"><i class="fa-solid ${icon}"></i>${label ? ` ${esc(label)}` : ""}</button>`;
  const gmBtns = !gm ? (started && o.canAct ? `<span class="it-gm">${nextTurnBtn(o)}</span>` : "") : started
    ? `<span class="it-gm">${btn("prev", "fa-backward-step", "", "Previous turn")}${nextTurnBtn(o)}${btn("reset", "fa-rotate-left", "", o.hasSnap ? "Reset this turn" : "No turn snapshot available", { off: !o.hasSnap })}${btn("end", "fa-power-off", "End", "End the encounter")}</span>`
    : `<span class="it-gm">${btn("init", "fa-dice-d20", o.unrolled ? `Init ${n0(o.unrolled)}` : "Init", "Roll initiative for creatures that haven't rolled")}${btn("begin", "fa-play", "Begin", "Begin the combat", { pri: true })}${btn("end", "fa-power-off", "End", "End the encounter")}</span>`;
  const head = started ? `<div class="it-head"><span class="it-round"><small>Round</small> <b>${n0(o.round)}</b></span>${gmBtns}</div>`
    : `<div class="it-head prep"><span class="it-round"><small>Prep</small></span>${gmBtns}</div>`;
  const at = Math.max(0, rows.findIndex(r => r.acting)), list = [...rows.slice(at), ...rows.slice(0, at)];
  const word = r => (r.acting ? "Acting" : r.defeated ? "Defeated" : r.frozen ? "Frozen" : sideWord(r.side));
  const row = r => `<div class="it-row ${orderCls(r)}" data-hud="orderpick" data-id="${esc(r.id)}">${orderSeal(r)}<span class="it-por">${picHtml(r.img)}</span><span class="it-name">${esc(r.name)}</span>${orderBadges(r)}<span class="it-side tp-band">${word(r)}</span><div class="tp-marks ${esc(r.marksKind ?? (r.acting ? "turn" : "react"))}">${r.marks ?? ""}</div>`
    + `${r.acting ? `<div class="it-act2">${orderMoveHtml(r, o)}${orderBtnsHtml(o)}</div>` : ""}</div>`;
  const body = rows.length ? `<div class="it-list" data-first="${esc(list[0].id)}">${list.map(row).join("")}</div>` : '<span class="h3-empty-msg">No creatures in the encounter</span>';
  return `<div class="h3-init${started ? "" : " prep"}${gm ? " gm" : ""}">${head}${body}</div>`;
}

/**
 * v0.0.990 (Lucas, 2026-12-25: "this is jus a quick glance, with current turn, next turn maybe some more turns, but it is a condesned version on
 * purpose"; design A of foundry/mockups/hud-order-area, with his "add numbers on the token image to show how many actions left on each creature"):
 * the glance at the turn order, standing on the HUD over the right pane. Line 1: who acts, its AP and the Round (a click opens the Order tab).
 * Line 2: the turns that follow as pictures, each with its own AP; a gold rule where the round ends; "+2" for what doesn't fit. self (an actor's
 * uuid): that creature always has a place. o = carousel.mjs orderModel(); w: the pane's width. "" before the fight begins. Pure.
 */
export function glanceHtml(o, { w = 298, self = "" } = {}) {
  const rows = (o?.rows ?? []).filter(r => !r.defeated), at = rows.findIndex(r => r.acting), now = rows[at];
  if (!o?.started || !now) return "";
  const queue = [...rows.slice(at + 1).map(r => ({ r })), { round: n0(o.round) + 1 }, ...rows.slice(0, at).map(r => ({ r }))];
  const slots = Math.max(3, Math.floor((w - 51) / 27));
  let shown = queue, more = 0;
  if (queue.length > slots) {
    shown = queue.slice(0, slots - 1);
    const mine = self ? queue.findIndex((q, i) => i >= slots - 1 && q.r?.actorUuid === self) : -1;
    if (mine >= 0) shown = [...shown.slice(0, -1), queue[mine]];
    const last = shown[shown.length - (mine >= 0 ? 2 : 1)];
    if (last?.round) shown = shown.filter(q => q !== last);
    more = queue.filter(q => q.r && !shown.includes(q)).length;
    if (mine >= 0) shown = [...shown.slice(0, -1), { more }, shown[shown.length - 1]]; else shown = [...shown, { more }];
  }
  const pic = (r, apOn = true) => `<button type="button" class="gl-p ${sideCls(r.side)}${r.acting ? " act" : ""}${r.hidden ? " gmhid" : ""}${r.frozen ? " frozen" : ""}${r.swapok ? " swapok" : ""}${r.squadPos && r.squadPos !== "sq-start" ? " sqj" : ""}" data-hud="orderpick" data-id="${esc(r.id)}" aria-label="${esc(`${r.name}, ${n0(r.ap)} AP${r.rxw ? ", a Reaction waits" : ""}`)}">`
    + `${picHtml(r.img)}${apOn ? `<b class="gl-ap${n0(r.ap) ? "" : " none"}">${n0(r.ap)}</b>` : ""}${r.rxw ? '<i class="gl-rx">R?</i>' : ""}</button>`;
  const item = q => (q.round ? `<span class="gl-rm"><small>Round</small><b>${q.round}</b></span>` : q.r ? pic(q.r) : q.more ? `<span class="gl-more">+${q.more}</span>` : "");
  const marks = marksHtml({ ap: now.ap, max: now.apMax ?? 4, slowed: now.slowed ?? 0, rap: 0, rapMax: 0, strikes: 0, showStrikes: false });
  return `<div class="h3-glance" role="group" aria-label="Turn order"><div class="gl-r1">${pic(now, false)}<button type="button" class="gl-now" data-hud="rtab" data-rtab="init" aria-label="Open the Order tab"><span class="gl-name">${esc(now.name)}</span><span class="tp-marks turn">${marks}</span><span class="gl-round"><small>Round</small> <b>${n0(o.round)}</b></span></button>${nextTurnBtn(o, "gl-next")}</div>`
    + `<div class="gl-r2"><small class="gl-lbl">Next</small>${shown.map(item).join("")}</div></div>`;
}

/** v0.0.606 (playtest 23): upward Surge editor & change-history popover. */
export function surgePopHtml({ value = 0, log = [], canEdit = true } = {}) {
  const v = n0(value);
  const edit = canEdit
    ? `<div class="h3-sp-edit"><button type="button" class="sp-btn" data-surge-act="dec" aria-label="Decrease Surge">\u2212</button><input type="number" min="0" max="20" value="${v}" data-surge-input aria-label="Surge value"><button type="button" class="sp-btn" data-surge-act="inc" aria-label="Increase Surge">+</button><button type="button" class="sp-rst" data-surge-act="rst">Set 0</button></div>`
    : "";
  const items = (log ?? []).length
    ? (log ?? []).map(e => {
        const d = Math.trunc(Number(e.d) || 0);
        const dl = d > 0 ? `+${d}` : d < 0 ? `\u2212${Math.abs(d)}` : "0";
        const cls = d > 0 ? "up" : d < 0 ? "dn" : "";
        return `<li><span>${e.rd ? `<span class="rd">${esc(e.rd)}</span>` : ""}${esc(e.why ?? "Changed")}</span><span class="dl ${cls}">${dl}<span class="to">\u2192 ${n0(e.val)}</span></span></li>`;
      }).join("")
    : `<li class="h3-sp-empty">No Surge changes yet.</li>`;
  return `<div class="h3-surgepop" role="dialog" aria-label="Surge editor and history"><div class="h3-sp-hd"><b>Surge</b><small>Spent by spells</small></div>${edit}<div class="h3-sp-lbl">Changes</div><ul class="h3-sp-log">${items}</ul></div>`;
}

/** Phase 5 Lean Left Identity Column: Portrait+Guard, Name, Surge badge, Vigor/Resolve bars, Framed AD/WD + BO/MI/AP/IN, Spd/Rch/Size/Stdy, Hands + Conditions footer. */
function idHtml(m) {
  const d = Object.fromEntries((m.defs ?? []).filter(x => x.key).map(x => [x.key, x]));
  const defCell = k => d[k] ? `<button type="button" class="h3-sc def${d[k].cls ? ` is-${esc(d[k].cls)}` : ""}" data-hud="statpop" data-stat="${esc(k)}" aria-expanded="false" aria-label="${esc(d[k].tip ?? d[k].word)}"><span class="k">${esc(d[k].word)}</span><b>${esc(d[k].value)}</b></button>` : "";
  const attrBtn = x => `<button type="button" class="h3-sc at" data-hud="attr" data-key="${esc(x.data?.key ?? "")}" aria-label="${esc(`${x.word}: click a Check, Shift-click a Save`)}"><span class="k">${esc(x.label ?? x.word)}</span><b>${esc(x.value)}</b></button>`;
  const por = `<div class="hb-por" data-hud="sheet" data-tab="actions" aria-label="Open Sheet">${m.img ? picHtml(m.img, { framed: true }) : `<span>${esc((m.name ?? "?").slice(0, 2).toUpperCase())}</span>`}${n0(m.guard) > 0 ? `<span class="h3-guard" aria-label="Guard ${n0(m.guard)}">${n0(m.guard)}</span>` : ""}<button type="button" class="hb-fold" data-hud="fold" aria-label="Fold the HUD">&#9662;</button></div>`;
  const surgeHtml = m.surge ? (() => {
    // v0.0.613 (playtest 24, I2, mockup pt24/hud B): the value alone at rest; the change shows only when it happens (hud.mjs paintSurge fills .fx)
    return `<button type="button" class="h3-surge" data-hud="surgepop" aria-expanded="false" aria-label="${esc(`Surge ${n0(m.surge.value)}: click to edit and view history`)}"><span class="k">Surge</span><span class="v"><b>${n0(m.surge.value)}</b></span><span class="fx" aria-hidden="true"></span></button>`;
  })() : "";
  const metaHtml = m.meta ? `<div class="h3-meta">`
    + `<button type="button" class="h3-mc${m.meta.speedCls ? ` is-${esc(m.meta.speedCls)}` : ""}" data-hud="statpop" data-stat="speed" aria-expanded="false" aria-label="${esc(m.meta.speedTip || `Speed ${m.meta.speed}`)}"><span class="k">Spd</span><b>${esc(m.meta.speed)}</b></button>`
    + `<div class="h3-mc" data-stat="reach" aria-label="${esc(`Reach ${m.meta.reach}`)}"><span class="k">Rch</span><b>${esc(m.meta.reach)}</b></div>`
    + `<div class="h3-mc" data-stat="size" aria-label="${esc(`Size: ${m.meta.sizeName} (${m.meta.sizeNum})`)}"><span class="k">Size</span><b>${esc(m.meta.sizeShort)}</b></div>`
    + `<button type="button" class="h3-mc${m.meta.steadinessCls ? ` is-${esc(m.meta.steadinessCls)}` : ""}" data-hud="statpop" data-stat="steady" aria-expanded="false" aria-label="${esc(`Steadiness ${m.meta.steadiness}`)}"><span class="k">Stdy</span><b>${esc(m.meta.steadiness)}</b></button>`
    + `</div>` : "";
  const tiles = m.right?.tiles ?? [];
  const handsHtml = tiles.length
    ? `<div class="h3-hands">${tiles.map(t => `<button type="button" class="h3-hbtn${t.free ? " free" : ""}${t.warn ? " warn" : ""}" data-hud="hands" data-hand="${esc(t.hand ?? "main")}"${t.group ? ` data-group="${esc(t.group)}"` : ""} aria-label="${esc(t.tip ?? t.name)}"><span class="h3-htxt">${esc(t.name)}</span>${t.grip ? `<b class="h3-hgrip">${esc(t.grip)}</b>` : ""}</button>`).join("")}</div>`
    : (m.handsSummary ? `<span class="h3-htxt-static">${esc(m.handsSummary)}</span>` : `<span class="h3-htxt-static"></span>`);
  const conds = sortConds(m.conds ?? []);
  const hasBuff = conds.some(c => c.pol === "buff"), hasDebuff = conds.some(c => c.pol === "debuff");
  const condBtn = conds.length
    ? `<button type="button" class="h3-cmore" data-hud="condpop" aria-expanded="false" aria-label="${esc(`Show all ${conds.length} conditions and effects`)}">${hasBuff ? '<i class="h3-cdot buff"></i>' : ""}${hasDebuff ? '<i class="h3-cdot debuff"></i>' : ""}<span>+${conds.length}</span></button>`
    : "";
  return `<div class="h3-id">`
    + `<div class="h3-top">${por}<div class="nm"><b>${esc(m.name)}</b><small>${esc(m.sub ?? "")}</small></div>${m.tag ? tagHtml(m.tag) : ""}${surgeHtml}</div>`
    + barsHtml(m.bars)
    + `<div class="h3-stats"><div class="h3-sg defs">${defCell("ad")}${defCell("wd")}</div><i class="h3-sgap"></i><div class="h3-sg attrs">${(m.defs ?? []).filter(x => x.hud === "attr").map(attrBtn).join("")}</div></div>`
    + metaHtml
    + `<div class="h3-foot">${handsHtml}${condBtn}</div>`
    + `</div>`;
}

/**
 * The bar. m = { npc, name, img, sub, bars, guard, rally: { left, max } | null, marks, escN, escMax (0: none), defs: [{ k, label, value, tip, chg, hud, data }],
 * tabs: [{ k, label, count }], tab, cols, side, folded, cond (folded: one line of conditions), rxAlert (the tab pulses) }
 * Phase 5: 4-zone Fixed-Height Editorial Ledger: Lean Identity | 3-Tab Scrollable Action Deck | Situational/Target Pane | Far-Right 2x5 Hotbar Dock.
 */
export function tokenBarHtml(m) {
  if (m.h3 && !m.folded) {
    const tabs = `<div class="hb-tabs" role="tablist">${(m.tabs ?? []).map(t => `<button type="button" class="hb-tab" role="tab" aria-selected="${t.k === m.tab}" data-hud="tab" data-tab="${esc(t.k)}">${esc(t.label)}</button>`).join("")}<span class="hb-thint">Right-click: Card</span></div>`;
    const body = m.tab === "basic" && m.basicGroups ? basicTabHtml(m.basicGroups) : colsHtml(m.cols ?? []);
    return `<div class="hb-bar-wrap h3-wrap">${idHtml(m)}<div class="hb-mid">${tabs}<div class="hb-deck-body">${body}</div></div>${glanceHtml(m.right?.order, { w: m.right?.paneW, self: m.right?.self })}${rightHtml(m.right ?? {})}<div class="h3-hot"></div></div>`;
  }
  return oldBarHtml(m);
}
/** The bar as v0.0.390 drew it (the folded line still uses it). */
function oldBarHtml(m) {
  const por = `<div class="hb-por">${m.img ? picHtml(m.img, { framed: true }) : `<span>${esc((m.name ?? "?").slice(0, 2).toUpperCase())}</span>`}<button type="button" class="hb-fold" data-hud="fold" aria-label="${m.folded ? "Unfold the HUD" : "Fold the HUD"}">${m.folded ? "&#9652;" : "&#9662;"}</button></div>`;
  const escIn = m.escMax ? `<span class="k">Esc.</span>${escHtml(m.escN, m.escMax)} <b>${n0(m.escN)}</b>` : "", esc6 = escIn ? `<span>${escIn}</span>` : "";
  if (m.folded) {
    return `<div class="hb-bar-wrap folded">${por}<div class="hb-fl"><b class="nm">${esc(m.name)}</b>${barHtml(m.bars?.[0] ?? { name: "Vigor", cls: "v", left: 0, max: 1 })}<span><span class="k">Guard</span><b>${n0(m.guard)}</b></span>${m.marks ? `<span><span class="k">AP</span>${m.marks}</span>` : ""}${esc6}${m.cond ? `<span class="m">${esc(m.cond)}</span>` : ""}</div>${sideHtml({ ...(m.side ?? {}), hands: null, conds: [], notes: "", rx: null })}</div>`;
  }
  const rally = m.rally ? `<span data-hud="res" data-res="rally"><span class="k">Rally</span><b>${n0(m.rally.left)}/${n0(m.rally.max)}</b></span><button type="button" class="hb-btn" data-hud="steel">Steel Yourself</button>` : "";
  const def = d => `<button type="button" class="hb-d${d.chg ? " chg" : ""}"${d.hud ? ` data-hud="${esc(d.hud)}"` : ""}${Object.entries(d.data ?? {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")}><b>${esc(d.value)}</b><small>${esc(d.label)}</small></button>`;
  const defs = (m.defs ?? []).map(d => (d.gap ? '<span class="gap"></span>' : def(d))).join("");
  const id = `<div class="hb-id"><div class="nm"><b>${esc(m.name)}</b><small>${esc(m.sub ?? "")}</small></div>${barsHtml(m.bars)}`
    + `<div class="line"><span><span class="k">Guard</span><b>${n0(m.guard)}</b></span>${rally || (m.tag ? tagHtml(m.tag) : "")}</div>`
    + `<div class="line">${m.marks ? `<span data-hud="res" data-res="ap"><span class="k">AP</span>${m.marks}</span>` : '<span class="m">Out of combat</span>'}${escIn ? `<span data-hud="res" data-res="esc">${escIn}</span>` : ""}</div>`
    + `<div class="hb-defs">${defs}</div></div>`;
  const tabs = `<div class="hb-tabs" role="tablist">${(m.tabs ?? []).map(t => `<button type="button" class="hb-tab${t.k === "rx" && m.rxAlert ? " alert" : ""}" role="tab" aria-selected="${t.k === m.tab}" data-hud="tab" data-tab="${esc(t.k)}">${esc(t.label)}</button>`).join("")}</div>`;
  return `<div class="hb-bar-wrap${m.side?.rx || (m.side?.grants ?? []).length ? " rx" : ""}">${por}${id}<div class="hb-mid">${tabs}${colsHtml(m.cols ?? [])}</div>${sideHtml(m.side)}</div>`;
}
