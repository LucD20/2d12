// v0.0.657 (the sheets pass, item 2, phase 2; foundry/mockups/folk-class-sheets/folk.html, Lucas's answers 1, 2, 5 and 7; book, Chapter 11, Folk): the
// Folk item sheet as a printed stat block. Pure: the sheet (item-sheet.mjs) hands in the item's data and the infos of its linked cards; it writes the
// Description pane itself (Foundry's rich editor). Tabs: Features (the folk's three: a row each, the open one's card beside the list), Folk Arts (to be
// decided: an empty list), Description, and in Edit mode Rules (the folk's own Passive Rules; its mechanics live on its features).
import { TWOD12, SIZE_NAMES } from "./config.mjs";
import { esc } from "./util.mjs";
import { CODE_PANE, plateHtml, ruledHtml, stepHtml, numHtml, checkHtml, tabsHtml, rowHtml, dropHtml, tbdHtml, signed } from "./itemview.mjs";

export const FOLK_FEATURES = 3;   // a folk has three features; a character has one of them (Chapter 11)
const ATTRS = ["body", "mind", "appeal", "instinct"];

/** Pure: the folk's budget (Chapter 11: every folk +2 to the Attributes in all, +5 to Health). Not printed: a test and the release check read it. */
export function folkSum(sys = {}) {
  const at = ATTRS.reduce((n, k) => n + (Number(sys.attributes?.[k]) || 0), 0) + (sys.pickTwo ? 2 : 0);
  return { attributes: at, health: (Number(sys.vigor) || 0) + (Number(sys.resolve) || 0) };
}

/** Pure: the Attributes line as the book writes it (the gains in the book's order, then the losses; the Human's choice as its sentence). */
export function folkAttrText(sys = {}) {
  const v = k => Math.trunc(Number(sys.attributes?.[k]) || 0), name = k => TWOD12.attributes[k];
  const fixed = [...ATTRS.filter(k => v(k) > 0), ...ATTRS.filter(k => v(k) < 0)].map(k => `${name(k)} ${signed(v(k))}`);
  const parts = [fixed.join(", "), sys.pickTwo ? "+1 to two different Attributes you choose" : ""].filter(Boolean);
  return parts.join("; ") || "none";
}

/** Pure: the Health line (HTML; the pools in their ink). The Human's choice: "+3 to your Vigor or your Resolve, +2 to the other". */
export function folkHealthHtml(sys = {}) {
  const vg = Math.trunc(Number(sys.vigor) || 0), rs = Math.trunc(Number(sys.resolve) || 0);
  const V = `<span class="pool-b">Vigor</span>`, R = `<span class="pool-m">Resolve</span>`;
  if (sys.pickHealth) return `${signed(Math.max(vg, rs))} to your ${V} or your ${R}, ${signed(Math.min(vg, rs))} to the other`;
  return `<span class="pool-b">Vigor ${signed(vg)}</span>, <span class="pool-m">Resolve ${signed(rs)}</span>`;
}

export const sizeText = n => { const s = Math.trunc(Number(n) || 3); return `${SIZE_NAMES[s] ?? ""} (${s})`.trim(); };

/**
 * Pure: the sheet's model. sys: the folk's system data; opts: { name, edit, canEdit, tab, sel, feats: [info], arts: [info], card (the open feature's
 * card, HTML), rules (the Rules tab's editor, HTML), hint }. A tab that isn't offered falls back to Features; sel is kept inside the list.
 */
export function folkModel(sys = {}, { name = "", edit = false, canEdit = false, tab = "features", sel = 0, feats = [], always = [], arts = [], card = "", rules = "", hint = "" } = {}) {
  edit = !!(edit && canEdit);
  const tabs = [{ k: "features", l: "Features" }, { k: "arts", l: "Folk Arts" }, { k: "description", l: "Description" }, ...(edit ? [{ k: "rules", l: "Rules" }] : [])];
  if (!tabs.some(t => t.k === tab)) tab = "features";
  sel = feats.length ? Math.min(Math.max(0, Math.trunc(Number(sel) || 0)), feats.length - 1) : -1;
  return { name, edit, canEdit, tab, tabs, sel, feats, always, arts, card, rules, hint, flavor: String(sys.flavor ?? ""), sys, full: feats.length >= FOLK_FEATURES };
}

function numbersHtml(m) {
  const s = m.sys;
  if (!m.edit) return ruledHtml([
    { k: "Attributes", html: esc(folkAttrText(s)), wide: true },
    { k: "Health", html: folkHealthHtml(s), wide: true },
    { k: "Speed", html: String(Math.trunc(Number(s.speed) || 0)) }, { k: "Reach", html: String(Math.trunc(Number(s.reach) || 0)) },
    { k: "Steadiness", html: String(Math.trunc(Number(s.steadiness) || 0)) }, { k: "Size", html: esc(sizeText(s.size)) }
  ], { two: true });
  const attrs = ATTRS.map(k => `<label class="is-fld">${esc(TWOD12.attributes[k])} ${numHtml(`system.attributes.${k}`, s.attributes?.[k], TWOD12.attributes[k])}</label>`).join("");
  return ruledHtml([
    { k: "Attributes", html: `<span class="is-e">${attrs}${checkHtml("system.pickTwo", s.pickTwo, "The player chooses two different Attributes for +1")}</span>`, wide: true },
    { k: "Health", html: `<span class="is-e"><label class="is-fld"><span class="pool-b">Vigor</span> ${numHtml("system.vigor", s.vigor, "Vigor")}</label><label class="is-fld"><span class="pool-m">Resolve</span> ${numHtml("system.resolve", s.resolve, "Resolve")}</label>${checkHtml("system.pickHealth", s.pickHealth, "The player chooses the side of the bigger bonus")}</span>`, wide: true },
    { k: "Speed", html: stepHtml("system.speed", s.speed, { min: 0, max: 20, label: "Speed" }) },
    { k: "Reach", html: stepHtml("system.reach", s.reach, { min: 0, max: 10, label: "Reach" }) },
    { k: "Steadiness", html: numHtml("system.steadiness", s.steadiness, "Steadiness") },   // Lucas's answer 2: any number, negatives included
    { k: "Size", html: `${stepHtml("system.size", s.size, { min: 1, max: 7, label: "Size" })} <span class="is-mu">${esc(SIZE_NAMES[Math.trunc(Number(s.size) || 3)] ?? "")}</span>` }
  ], { two: true });
}

function featuresPane(m) {
  const every = (m.always ?? []).length ? `<p class="is-every">Every ${esc(m.name)} has ${m.always.map(a => `<button type="button" class="is-btn quiet" data-action="openLinked" data-uuid="${esc(a.uuid)}">${esc(a.name)}</button>`).join(", ")}.</p>` : "";   // v0.1.6
  const rows = m.feats.map((f, i) => rowHtml(f, { index: i, sel: i === m.sel, edit: m.edit, list: "features" })).join("");
  const list = `${every}<ul class="is-list">${rows}</ul>${m.edit ? (m.full ? "" : dropHtml("features", "action,feature", `Drop a Feature or an Action here (${FOLK_FEATURES} in all)`, FOLK_FEATURES)) : ""}`;
  if (!m.feats.length && !m.edit) return `<div class="is-pane"><p class="is-none">No feature yet.</p></div>`;
  const open = m.sel >= 0 ? m.feats[m.sel] : null;
  const head = m.edit && open && !open.missing ? `<div class="is-dh"><button type="button" class="is-btn quiet" data-action="openLinked" data-uuid="${esc(open.uuid)}">Open its sheet</button></div>` : "";
  return `<div class="is-pane is-cols"><div class="is-left">${list}</div><div class="is-detail">${head}${open ? (m.card || `<p class="is-none">${esc(open.name)}: the card can't be found.</p>`) : ""}</div></div>`;
}

function artsPane(m) {
  const rows = m.arts.map((a, i) => rowHtml(a, { index: i, edit: m.edit, list: "arts" })).join("");
  return `<div class="is-pane">${tbdHtml("Not written yet.", "No Art lists yet.")}`
    + `<h2 class="is-h">This folk's Arts</h2>${rows ? `<ul class="is-list">${rows}</ul>` : `<p class="is-none">No Art yet.</p>`}${m.edit ? dropHtml("arts", "action,feature", "Drop an Art here") : ""}</div>`;
}

/** Pure: the sheet's HTML (everything but the Description pane's content, which the template draws with Foundry's editor). */
export function folkHtml(m) {
  const pane = m.tab === "features" ? featuresPane(m) : m.tab === "arts" ? artsPane(m)
    : m.tab === "rules" ? `<div class="is-pane is-rules">${m.hint ? `<p class="is-mu">${esc(m.hint)}</p>` : ""}${m.rules}</div>` : "";
  return `${plateHtml({ name: m.name, kind: "Folk", lead: m.flavor, edit: m.edit && !m.code, canEdit: m.canEdit, code: m.code ?? null })}${m.code ? CODE_PANE : `<div class="is-pg">${numbersHtml(m)}</div>${tabsHtml(m.tabs, m.tab)}${pane}`}`;
}
