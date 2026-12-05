// v0.0.680 (Lucas, 2026-12-05: "it looks quite bare right now. It doesn't even have an option to edit the senses, rows just appear"; his pick: the
// mockup foundry/mockups/senses-window/, option B): the Senses window. Sight as one choice of three, Hearing with a Deaf box, the other senses as a
// table of fields (each with a remove button, "+ Add a sense" adds a line; a book sense's name fills its line), and "Gives off no heat" on its own.
// Pure: the state, its changes and the window's model (the tests load it); actor-sheets.mjs editSenses opens it in a pick window.
import { esc } from "./util.mjs";
import { needLabels } from "./senseneeds.mjs";

export const GIVES = { clear: "Clear", obscured: "Obscured", hidden: "Hidden" };
export const NEEDS = needLabels();   // v0.0.682: one list, senseneeds.mjs
/** The book's senses a name fills (Lucas, 2026-12-05: "we will introduce them as we make them [...] For now, only tremorsense"). */
export const BOOK_SENSES = { tremorsense: { name: "Tremorsense", range: 6, gives: "clear", needs: "ground" } };
export const bookSense = name => BOOK_SENSES[String(name ?? "").trim().toLowerCase()] ?? null;

const SIGHT = [["sight", "Sight"], ["dim", "Dim-light Sight"], ["dark", "Dark Sight"]];
const SIGHT_TEXT = { sight: "Clear in Bright light, Obscured in Dim light, nothing in Darkness.", dim: "Dim light counts as Bright.", dark: "Dim light and Darkness count as Bright." };
const HEARING_DEFAULT = 10;

/** The window's state from the actor's system.senses. */
export function senseState(s = {}) {
  const hearing = Number.isFinite(Number(s.hearing)) ? Math.max(0, Math.round(Number(s.hearing))) : HEARING_DEFAULT;
  return {
    sight: s.darksight ? "dark" : s.dimlight ? "dim" : "sight", hearing, lastHearing: hearing || HEARING_DEFAULT, noHeat: !!s.noHeat,
    rows: (s.list ?? []).map(x => ({ name: String(x.name ?? ""), range: Math.max(0, Number(x.range) || 0), gives: x.gives in GIVES ? x.gives : "clear", needs: x.needs in NEEDS ? x.needs : "none" }))
  };
}
export const addRow = st => { st.rows.push({ name: "", range: 6, gives: "clear", needs: "none" }); return st; };
export const removeRow = (st, k) => { st.rows.splice(Number(k), 1); return st; };
/** A field typed or changed: n<k> name, r<k> range, g<k> gives, c<k> needs; hearing; deaf; noHeat. Returns the row a book name filled, if any. */
export function setField(st, field, value) {
  const m = /^([nrgc])(\d+)$/.exec(field);
  if (m) {
    const row = st.rows[Number(m[2])]; if (!row) return null;
    if (m[1] === "n") { row.name = String(value ?? ""); const b = bookSense(row.name); if (b) { Object.assign(row, b); return row; } }   // a book name: its line, the name as the book writes it
    else if (m[1] === "r") row.range = Math.max(0, Math.round(Number(value) || 0));
    else if (m[1] === "g" && value in GIVES) row.gives = value;
    else if (m[1] === "c" && value in NEEDS) row.needs = value;
    return null;
  }
  if (field === "hearing") { st.hearing = Math.max(0, Math.round(Number(value) || 0)); if (st.hearing) st.lastHearing = st.hearing; }
  else if (field === "deaf") st.hearing = value ? 0 : (st.lastHearing || HEARING_DEFAULT);
  else if (field === "noHeat") st.noHeat = !!value;
  return null;
}
/** What is saved (system.senses): Dark Sight includes Dim-light Sight; a sense without a name isn't kept. */
export const senseResult = st => ({
  dimlight: st.sight !== "sight", darksight: st.sight === "dark", noHeat: !!st.noHeat, hearing: st.hearing,
  list: st.rows.map(r => ({ ...r, name: r.name.trim() })).filter(r => r.name)
});

const opts = (choices, v) => Object.entries(choices).map(([k, l]) => `<option value="${k}"${k === v ? " selected" : ""}>${esc(l)}</option>`).join("");
// v0.0.682 (Lucas on v0.0.680, senses-window: "the table looks nothing like the mockup, completely different format, not stylized. Deaf is also under
// the checkmark, same as Gives off no heat"): the window draws the mockup's own markup (foundry/mockups/senses-window/, option B), one block under
// .sw, styled in items-dialogs.css against Foundry's form defaults: ruled lines on a names' column, a gold small-caps heading, a fixed table of
// fields, the box drawn beside its word (the real checkbox hidden inside its label).
const chk = (field, on, word) => `<label class="sw-chk"><input type="checkbox" data-field="${field}" data-key="${field}"${on ? " checked" : ""}><i aria-hidden="true"></i><span>${esc(word)}</span></label>`;
const h2 = (title, small = "") => `<h2 class="sw-h">${esc(title)}${small !== "" ? `<small>${esc(String(small))}</small>` : ""}</h2>`;
/** The pick window's model. */
export function senseModel(st, actorName = "") {
  const deaf = st.hearing === 0;
  const seg = SIGHT.map(([k, l]) => `<button type="button" data-key="pick:sight:${k}" data-row="sight" data-k="${k}" aria-pressed="${st.sight === k}">${esc(l)}</button>`).join("");
  const lines = `<dl class="sw-rl">
    <div><dt>Sight</dt><dd><span class="sw-seg" role="group" aria-label="Sight">${seg}</span><span class="sw-says">${esc(SIGHT_TEXT[st.sight])}</span></dd></div>
    <div><dt>Hearing</dt><dd><input class="sw-f" type="number" min="0" data-field="hearing" data-key="hearing" value="${st.hearing}"${deaf ? " disabled" : ""} aria-label="Hearing range in squares"><span>squares</span><span class="sw-says">${deaf ? "It hears nothing." : "Creatures that make noise are Hidden."}</span><span class="sw-gap">${chk("deaf", deaf, "Deaf")}</span></dd></div></dl>`;
  const rows = st.rows.map((r, k) => `<tr>
    <td><input class="sw-t" type="text" data-field="n${k}" data-key="n${k}" value="${esc(r.name)}" placeholder="Name" aria-label="Sense"></td>
    <td><input class="sw-f" type="number" min="0" data-field="r${k}" data-key="r${k}" value="${r.range}" aria-label="Squares"></td>
    <td><select data-field="g${k}" data-key="g${k}" aria-label="Perceives as">${opts(GIVES, r.gives)}</select></td>
    <td><select data-field="c${k}" data-key="c${k}" aria-label="Only a creature that">${opts(NEEDS, r.needs)}</select></td>
    <td><button type="button" class="sw-del" data-pwact="del:${k}" aria-label="Remove ${esc(r.name || "this sense")}">&times;</button></td></tr>`).join("");
  const table = st.rows.length
    ? `<table class="sw-tab"><colgroup><col><col class="c-r"><col class="c-g"><col class="c-n"><col class="c-x"></colgroup><thead><tr><th>Sense</th><th>Squares</th><th>Perceives as</th><th>Only a creature that</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
    : `<div class="sw-none">No other senses: it perceives with Sight and Hearing only.</div>`;
  const add = `<div class="sw-add"><button type="button" class="sw-btn" data-pwact="add" data-key="add">+ Add a sense</button><span>${esc(`A book sense's name (${Object.values(BOOK_SENSES).map(b => b.name).join(", ")}) fills its line.`)}</span></div>`;
  const heat = `<dl class="sw-rl"><div class="sw-one"><dd>${chk("noHeat", st.noHeat, "Gives off no heat")}<span class="sw-says">Senses that need heat don't perceive it.</span></dd></div></dl>`;
  return {
    name: "Senses", sub: actorName, icon: "fa-eye", confirm: "Save", message: st.rows.some(r => !r.name.trim()) ? "A sense without a name isn't saved." : "",
    sections: [{ title: "", html: `<div class="sw">${lines}${h2("Other senses", st.rows.length || "none")}${table}${add}${h2("How others sense it")}${heat}</div>` }]
  };
}
