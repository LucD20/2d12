// The default look of the system's own chat messages (v0.0.203, Lucas: design "one line", mockup 2d12_Swap_chat_message.html).
// A card: the Action cards' title bar (sheet navy) with the name and a tight cost chip, then one bold line and one plain line.
// A line: a small parchment strip with an icon, for a short follow-up (no title bar).
import { cardHead, cardVars, apIcon, highlightText, UI_HEX } from "./config.mjs";
import { esc, shortNames } from "./util.mjs";

export const SYS_COLOR = UI_HEX.band;
// v0.0.221 (Lucas): the class documents' colors in the system's messages too (Bane red, Boon blue, Rally Point turquoise, AP, movement).
const hl = html => { try { return highlightText(html); } catch (e) { return html; } };
/** AP in the book's AP color ("5 AP"). */
export const apText = n => `<span class="kw-ap">${Math.max(0, Math.round(Number(n) || 0))} AP</span>`;
/** A card: title, cost (AP, or none), a bold lead line and a text line (both HTML). */
export const sysCard = ({ title, ap = null, lead = "", text = "", cls = "" }) =>
  `<div class="twod12 chat action sysmsg${cls ? ` ${cls}` : ""}" style="${cardVars(SYS_COLOR)}">${cardHead(title, "", ap === null ? "" : apIcon(ap))}${lead ? `<div class="sm-lead">${hl(lead)}</div>` : ""}${text ? `<div class="sm-text">${hl(text)}</div>` : ""}</div>`;
/** A one-line follow-up with an icon (Font Awesome name). */
// v0.0.358 (Lucas): a line names creatures by their first name ("Aveline", not "Aveline (Human Paladin, Smite, level 1)"; "The Herald" stays), and
// its chat message shows no sender, time or bin (twod12.mjs bareSysLine, system.css)
const sceneNames = () => { try { return [...(globalThis.canvas?.tokens?.placeables ?? []).map(t => t.name), ...(globalThis.canvas?.tokens?.placeables ?? []).map(t => t.actor?.name), ...(globalThis.game?.actors ?? []).map(a => a.name)]; } catch (e) { return []; } };
/** v0.0.621: first names in a card's HTML, as a line has them. */
export const sceneShort = html => shortNames(html, sceneNames());
/** v0.0.621 (Lucas: "names written in a single line is hard to track"): a card's ruled rows, a word on the left and its creatures on the right.
 *  rows: [[word, names[], note?]]; a row with no names is left out. Pure. */
export const sysRows = rows => (rows ?? []).filter(r => (r?.[1] ?? []).length).map(([k, names, note]) => `<div class="sm-row"><span class="k">${esc(k)}</span><span class="v">${names.map(n => `<b>${esc(n)}</b>`).join(", ")}${note ? ` <span class="sm-note">${esc(note)}</span>` : ""}</span></div>`).join("");
export const sysLine = (icon, html, cls = "") => `<div class="twod12 chat sysline${cls ? ` ${cls}` : ""}"><i class="fa-solid ${icon}"></i><span>${hl(shortNames(html, sceneNames()))}</span></div>`;

/** Swapping Initiative: A pays 1 AP and swaps with ally B; B acts now with bAp; A keeps aAp, frozen until its slot (1-based). */
export const swapCardHtml = (aName, bName, bAp, aAp, slot, next = "") => sysCard({   // next: an empty place, who acts now
  title: "Swap Initiative", ap: 1, cls: "swapmsg",
  lead: `${esc(aName)} <i class="fa-solid fa-right-left sm-swap" aria-label="swaps with"></i> ${esc(bName)}`,
  text: `${esc(next || bName)} acts now with ${apText(bAp)}. ${esc(aName)} keeps ${apText(aAp)}, frozen until slot ${slot}.`
});
/** Its slot comes: it thaws with the AP it kept. */
export const thawLineHtml = (name, ap) => sysLine("fa-lock-open", `<b>${esc(name)}</b> thaws and carries on with ${apText(ap)}. No new AP.`, "thaw");
