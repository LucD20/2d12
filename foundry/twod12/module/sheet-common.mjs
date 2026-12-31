import { eotWord, roundsSaid } from "./fxrules.mjs";   // v0.1.21
// Helpers shared by the sheets (actor-sheets.mjs, item-sheet.mjs, versions.mjs).

export function applyTab(app) {
  const t = app._activeTab;
  app.element.querySelectorAll("[data-tab]").forEach(el => el.classList.toggle("active", el.dataset.tab === t));
  app.element.querySelectorAll("[data-tab-target]").forEach(el => { el.classList.toggle("active", el.dataset.tabTarget === t); if (el.classList.contains?.("cv-tab")) el.classList.toggle("on", el.dataset.tabTarget === t); el.setAttribute?.("aria-selected", String(el.dataset.tabTarget === t)); });
}
/** How long an effect lasts, as shown on the sheet: "until Move · 1 round", "EoT", "2 rounds". */
export function durationText(e) {
  const paren = e.name.match(/\(([^)]*)\)\s*$/)?.[1] ?? "";
  const d = e.getFlag?.("twod12", "duration") ?? {}, left = e.getFlag?.("twod12", "remaining");
  const bits = [];
  if (paren && !/^\d/.test(paren)) bits.push(paren);
  if (eotWord(d.until)) bits.push(eotWord(d.until));
  else if (d.until === "fading") bits.push("Fading");   // v0.0.601 (Chapter 2, Fading): its value is the rounds left
  else if (d.until === "endOfEncounter") bits.push("EoE");
  else if (d.until === "sleep") bits.push("until a Sleep");
  else if (d.until === "rounds") bits.push(roundsSaid(left ?? d.rounds ?? 1));
  const label = e.duration?.label ?? "";
  return bits.join(" \u00b7 ") || (label === "None" ? "" : label);
}
export const dragData = ev => { try { return JSON.parse(ev.dataTransfer.getData("text/plain")); } catch { return null; } };
