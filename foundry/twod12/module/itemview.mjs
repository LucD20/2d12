// v0.0.657 (the sheets pass, item 2, phase 2; foundry/mockups/folk-class-sheets/foundry-plan.md section 2.1): the pieces the book-look item sheets share
// (the Folk sheet now, the Class sheet next). Pure: plain data in, HTML out (tested in Node). The look: STYLE-3's printed stat block (a name plate, ruled
// lines of text), styles/items-dialogs.css section 4 (".is-*"). Read mode writes no form field; Edit mode's fields carry name="system.*" and submit as the
// sheet's other fields do. No hover text (t264); an icon-only button has an aria-label.
import { esc } from "./util.mjs";

/** Pure: a signed number as the book writes it ("+1", "−1", "0"). */
export const signed = n => { const v = Math.trunc(Number(n) || 0); return v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0"; };

/** Pure: the name plate. Read: the name, its kind, the lead line (italic) and an Edit button (only when the sheet can be edited). Edit: the name and
 *  the lead as fields, Done. */
export function plateHtml({ name = "", kind = "", lead = "", edit = false, canEdit = false, code = null, leadField = "system.flavor", leadLabel = "Flavor" } = {}) {
  // v0.1.12: { } (the GM's: itemcode.mjs); a link, as a locked compendium disables every button. code: null (not shown), false, true (open)
  const brace = code === null ? "" : `<a class="cv-brace${code ? " on" : ""}" role="button" tabindex="0" data-action="toggleCode" aria-pressed="${code}" aria-label="Code">{ }</a>`;
  const btn = brace + (canEdit ? `<button type="button" class="is-btn${edit ? " on" : ""}" data-action="toggleEdit" aria-pressed="${edit}">${edit ? "Done" : "Edit"}</button>` : "");
  if (edit) return `<header class="is-plate edit"><div class="is-plate-top"><input class="is-in is-name" type="text" name="name" value="${esc(name)}" aria-label="Name"><span class="is-kind">${esc(kind)}</span><span class="is-act">${btn}</span></div>`
    + `<input class="is-in is-txt" type="text" name="${leadField}" value="${esc(lead)}" aria-label="${esc(leadLabel)}"></header>`;
  return `<header class="is-plate"><div class="is-plate-top"><h1>${esc(name)}</h1><span class="is-kind">${esc(kind)}</span><span class="is-act">${btn}</span></div>${lead ? `<p class="is-lead">${esc(lead)}</p>` : ""}</header>`;
}

/** v0.1.12: where itemcode.mjs draws the { } view, on every item sheet. */
export const CODE_PANE = '<div class="is-pg fr-tab" data-itemcode></div>';

/** Pure: ruled lines of text. rows: [{ k, html, wide }] (html is already escaped by its caller). two: two columns, a wide row across both. wide: a
 *  wider column for the names (the Class sheet's "Escalation hook"). */
export function ruledHtml(rows, { two = false, wide = false } = {}) {
  return `<dl class="is-rl${two ? " two" : ""}${wide ? " wk" : ""}">${rows.map(r => `<div${r.wide ? ` class="wide"` : ""}><dt>${esc(r.k)}</dt><dd>${r.html}</dd></div>`).join("")}</dl>`;
}

/** Pure: a small number as a stepper (the action stepField; min and max are kept by the action). */
export function stepHtml(field, value, { min = -99, max = 99, label = "" } = {}) {
  const b = (d, sym, w) => `<button type="button" class="is-sb" data-action="stepField" data-field="${field}" data-d="${d}" data-min="${min}" data-max="${max}" aria-label="${w}${label ? ` ${esc(label)}` : ""}">${sym}</button>`;
  return `<span class="is-step">${b(-1, "&minus;", "Less")}<span class="n">${Math.trunc(Number(value) || 0)}</span>${b(1, "+", "More")}</span>`;
}

/** Pure: a number field (Edit mode). */
export const numHtml = (field, value, label) => `<input class="is-in" type="number" step="1" name="${field}" value="${Math.trunc(Number(value) || 0)}" aria-label="${esc(label)}">`;

/** Pure: a checkbox with its words (Edit mode). */
// v0.0.675 (Lucas picked mockup B, foundry/mockups/checklist-673/folk-B.html): a bronze square with its words (the checkbox kept for the form)
export const checkHtml = (field, on, words) => `<label class="is-chk"><input type="checkbox" name="${field}"${on ? " checked" : ""}><i aria-hidden="true"></i><span>${esc(words)}</span></label>`;

/** Pure: the tabs. tabs: [{ k, l }]; links, not buttons (a locked compendium's sheet disables its buttons, v0.0.191). */
export function tabsHtml(tabs, active) {
  return `<nav class="is-tabs" role="tablist">${tabs.map(t => `<a class="is-tab${t.k === active ? " on" : ""}" role="tab" tabindex="0" aria-selected="${t.k === active}" data-action="pickTab" data-pane="${t.k}">${esc(t.l)}</a>`).join("")}</nav>`;
}

/** Pure: the Frequency key of a bar's info ("encounter"), its class and word. */
export const fqClass = info => `fq-${info?.fq || "passive"}`;

/**
 * Pure: one row of a list of cards: its cost, its name, its Frequency (a small square beside its word). info: { uuid, name, cost, fq, fqWord, missing }.
 * Read: a link that selects the row. Edit: a grip (the row drags), the link, and × (removes it).
 */
export function rowHtml(info, { index = 0, sel = false, edit = false, list = "features" } = {}) {
  const fq = info.fqWord ? `<span class="is-fq"><i></i>${esc(info.fqWord)}</span>` : `<span class="is-fq"></span>`;
  const bar = `<a class="is-bar ${fqClass(info)}${sel ? " sel" : ""}${info.missing ? " missing" : ""}" role="button" tabindex="0" aria-pressed="${sel}" data-action="pickRow" data-index="${index}"><span class="is-cost${/R$/.test(info.cost || "") ? " rx" : info.cost ? "" : " none"}">${esc(info.cost || "")}</span><span class="is-nm">${esc(info.name)}</span>${fq}</a>`;
  if (!edit) return `<li class="is-row" data-uuid="${esc(info.uuid)}" draggable="true">${bar}</li>`;
  return `<li class="is-row edit" data-uuid="${esc(info.uuid)}" data-list="${list}" data-index="${index}" draggable="true"><span class="is-grip" role="img" aria-label="Drag to reorder"></span>${bar}`
    + `<button type="button" class="is-x" data-action="removeLink" data-list="${list}" data-index="${index}" aria-label="Remove ${esc(info.name)}">&times;</button></li>`;
}

/** Pure: the dashed line a card is dropped on (Edit mode). max: the list's cap (the drop handler refuses one more). */
export const dropHtml = (list, accept, text, max = 0) => `<div class="drop-zone is-drop" data-list="${list}" data-accept="${accept}"${max ? ` data-max="${max}"` : ""}>${esc(text)}</div>`;

/** Pure: a "to be decided" box. */
export const tbdHtml = (lead, text) => `<p class="is-tbd"><b>${esc(lead)}</b> ${esc(text)}</p>`;
