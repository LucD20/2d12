// v0.0.774 (the Effect redesign, stage 7d: the Reaction editor; foundry/mockups/fx-redesign/stage7-proposal.md section 6, layout D of
// foundry/mockups/fx-editor/ screen 3). The Action sheet's Reaction section as a listing, like a rule's: "is" Interrupt or Trigger, "on" its
// moment, its "Only when…" lines, "used on" (reactsTo), "holds" (heldDamage / heldEffects), "card" (triggerText); its sentence above.
//   reactionHtml(sys, m)        the HTML (pure: the tests render it); m: { line, add, pick, code, codeText, known, names, searchRes }
//   reactionEdit(sys, d, st)    what a control does (pure): the item update it writes (only its own paths; the trigger whole: replaceWhole),
//                               or null when only the view changes (st: the view's state)
//   wireReaction(sheet, root)   the events
// The `when` lines, their fields and the "+ Add › Only when…" picker are the rule editor's (fxsheet.mjs); what a trigger can read is its moment's
// (fxlines.mjs triggerFamilies: a role its moment lacks is never offered, as triggerIssues refuses it).
import * as R from "./fxrules.mjs";
import * as X from "./fxlines.mjs";
import { kindOf, momentOf } from "./fxlines.mjs";
import * as C from "./fxcode.mjs";
import { ln, btn, sel, text, termFields, famsHtml, pickerHtml, codeMsgsHtml, codeSaid, issueHtml, searchNames, nameIndex, knownSlugs } from "./fxsheet.mjs";
import { slugOf } from "./facts.mjs";
import { unset } from "./util.mjs";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NONE = "__none";

/* ------------------------------------------------------------------ the fields under a line (each writes only its line's paths: t493) */
const seg = (f, cur, opts, cls = "") => `<span class="fr-seg ${cls}">${opts.map(([v, l]) => `<button type="button" data-fr="set" data-f="${f}" data-v="${esc(v)}" class="${String(cur) === String(v) ? "on" : ""}" aria-pressed="${String(cur) === String(v)}">${esc(l)}</button>`).join("")}</span>`;
/** What a Tier can do to the Action at this moment: a movement has no stretches. */
const heldOpts = s => [[NONE, "Nothing"], ...Object.entries(R.HELD_ACTION).filter(([k]) => k !== "cancelStretches" || momentOf(s) === "actionUse")];
/** TRIGGER_FIELDS[line key](sys): the controls a line of the Reaction's listing opens (fxlines.mjs TRIGGER_LINES). */
export const TRIGGER_FIELDS = {
  kind: s => seg("reactionKind", kindOf(s), [["interrupt", "Interrupt (before it)"], ["trigger", "Trigger (after it)"]], "w"),
  moment: s => sel("trigger.moment", momentOf(s) || NONE, [[NONE, "None (used by hand)"], ...Object.entries(R.MOMENT_LIST).filter(([k, x]) => x.interrupt || x.trigger !== false || k === momentOf(s)).map(([k, x]) => {   // v0.1.3 (H6): a moment nothing opens isn't offered
    const only = kindOf(s) === "interrupt" ? !x.interrupt : x.trigger === false;
    return [k, `${x.label}${only ? (x.interrupt ? " (an Interrupt only)" : x.trigger === false ? " (nothing opens it)" : " (a Trigger only)") : ""}`, only && k !== momentOf(s)];
  })], "The moment"),
  reactsTo: s => seg("reactsTo", s.reactsTo ?? "user", Object.entries(R.REACTS_TO), "w"),
  heldDamage: s => sel("heldDamage", s.heldDamage ?? "", Object.entries(R.HELD_DAMAGE), "What it does to the damage"),
  heldLess: s => `${text("heldLess", String(s.heldLess || ""), "3, or 2 + @self.pow", "amt")}<span class="fr-m">less damage (minimum 0)</span>`,   // v0.1.32
  takesTarget: () => "",   // no control: its line is on, or taken out
  heldAction: s => [sel("heldAction.t1", s.heldAction?.t1 || NONE, heldOpts(s), "What a Tier 1 does to it"), sel("heldAction.t2", s.heldAction?.t2 || NONE, heldOpts(s), "What a Tier 2 does to it"), sel("heldAction.t3", s.heldAction?.t3 || NONE, heldOpts(s), "What a Tier 3 does to it")]
    .map((x, i) => `<span class="fr-m">Tier ${i + 1}</span>${x}`).join(" "),   // v0.1.42
  heldEffects: s => sel("heldEffects", s.heldEffects ?? "", Object.entries(R.HELD_EFFECTS), "What it does to the Effects"),
  also: () => "",   // v0.0.868 (E14): no control: the code view ({ }) writes it; its line only takes it out
  triggerText: s => text("triggerText", s.triggerText ?? "", "An enemy within 2 squares of you moves.", "wide")
};

/* ------------------------------------------------------------------ the section */
/** The "+ Add" menu: the held lines this trigger can have, then "Only when…" (the families its moment reads). */
function addMenuHtml(s) {
  const { offered } = X.triggerParts(s);
  const parts = offered.length ? `<div class="fl-ag"><div class="fl-agh"><b>Add to this Reaction</b></div>${offered.map(l => `<div class="fl-al" data-fr="addpart" data-part="${l.key}" role="button" tabindex="0"><span>${esc(l.title)}</span><i></i><code class="fl-hint">${esc(l.paths[0])}</code></div>`).join("")}</div>` : "";
  const fams = famsHtml(X.triggerFamilies(s), "trigger");
  return `<div class="fl-add"><input type="text" class="fl-srch" data-fl-q placeholder="Search: a trait, an enemy, Bloodied…" aria-label="Search what to add">${parts}${fams || (momentOf(s) ? "" : '<p class="fl-ol">Pick a moment first: what it can read follows it.</p>')}</div>`;
}
/** The code view of the trigger: its stored text, editable, checked as typed; Listing, { }, Revert, Save. */
function codeHtml(s, m) {
  const stored = C.triggerToCode(s.trigger), src = m.codeText ?? stored, res = C.checkTrigger(src, { kind: kindOf(s), auto: !(s.reaction || s.reactionUse), known: m.known ?? null, stored });
  const n = src.split("\n").length;
  return `<div class="fl-code"><div class="fl-cw"><pre class="fl-gut" aria-hidden="true">${Array.from({ length: n }, (_, i) => i + 1).join("\n")}</pre><textarea class="fl-src" data-fl-code spellcheck="false" rows="${Math.max(6, n + 1)}" aria-label="The trigger as it is stored">${esc(src)}</textarea></div>
    <ul class="fl-msgs">${codeMsgsHtml(res)}</ul><div class="fl-foot-b"><span class="fl-cmsg">${esc(codeSaid(res))}</span><span class="fl-sp"></span>${btn("listing", "Listing", res.errors.length ? " disabled" : "")}${btn("code", "{ }", ' aria-pressed="true" aria-label="The trigger as code"', "on")}${btn("revert", "Revert", res.changed ? "" : " disabled")}${btn("codesave", "Save", res.changed && !res.errors.length ? "" : " disabled", "prim")}</div></div>`;
}
/**
 * The Reaction section: the card's hover line (the card's own words, else the trigger's sentence), then the trigger as a rule is shown opened:
 * its sentence, its head, its lines (a click opens a line's fields), its issues, "+ Add" and "{ }".
 */
export function reactionHtml(s = {}, m = {}) {
  const kind = kindOf(s), list = X.triggerListing(s, { names: m.names ?? null });
  const card = R.plainText(s.triggerText ?? "");
  const tip = `<div class="fr-tip rx-tip"><b>${kind === "interrupt" ? "Interrupt" : "Trigger"}</b> ${esc(card || list.sentence)}</div>`;
  const said = `<div class="fl-rs rx-said"><p>${esc(list.sentence)}</p></div>`;
  const rh = `<div class="fl-rh"><span>${kind === "interrupt" ? "Interrupt" : "Trigger"} · Reaction</span><code class="fl-hint">${m.code ? "the trigger as it is stored" : "trigger { moment, when }"}</code></div>`;
  if (m.code) return `<div class="rx" data-rx>${tip}<div class="fl-rule is-open rx-rule">${said}<div class="fl-rb">${rh}${codeHtml(s, m)}</div></div></div>`;
  const lines = list.lines.map(l => {
    const open = m.line === l.id;
    let fields = "";
    if (open) {
      if (l.ws) fields = termFields(l, m);
      else { const f = TRIGGER_FIELDS[l.key]?.(s) ?? ""; fields = `${f ? `<div class="fl-orow fl-fields">${f}</div>` : ""}${l.head ? "" : `<div class="fl-orow">${btn("rmpart", "remove", ` data-part="${l.key}"`)}</div>`}`; }
    }
    return ln(l, open) + (open ? `<div class="fl-open">${fields}</div>` : "");
  }).join("");
  // v0.1.3: with its "used on", "holds" and "ends the movement" lines (only the trigger's own were shown)
  const { trigger, reactionKind, reaction, reactionUse, reactsTo, heldDamage, heldLess, takesTarget, overcast, heldAction, heldEffects } = s;
  const issues = R.itemIssueList({ ...(trigger?.moment ? { trigger } : {}), reactionKind, reaction, reactionUse, reactsTo, heldDamage, heldLess, takesTarget, overcast, heldAction, heldEffects }, { host: "action", known: m.known ?? null }).map(x => issueHtml(x.text)).join("");
  const menu = m.pick ? pickerHtml(m.pick, m) : m.add ? addMenuHtml(s) : "";
  const adding = !!(m.add || m.pick);
  return `<div class="rx" data-rx>${tip}<div class="fl-rule is-open rx-rule">${said}<div class="fl-rb">${rh}<div class="fl-lst">${lines}</div>${issues}${menu}
    <div class="fl-foot-b">${btn("addmenu", "+ Add", ` aria-expanded="${adding}"`, adding ? "on" : "")}<span class="fl-sp"></span>${btn("code", "{ }", ' aria-pressed="false" aria-label="The trigger as code"')}</div></div></div></div>`;
}

/* ------------------------------------------------------------------ the edits */
/** The update that stores a trigger: whole (replaceWhole, so a term or a key taken out is gone), or the key removed when it has no moment. */
export function triggerUpdate(tr) {
  const sp = X.sparseTrigger(tr);
  return sp ? { "system.trigger": R.replaceWhole(sp) } : unset("system.trigger");
}
const closeMenus = st => { st.add = false; st.pick = null; st.orAt = null; st.searchRes = null; };
/**
 * What one control does. d: the control's data ({ fr, f, v, i, j, d, part, fam }); st: the view's state (line, add, pick, orAt, code, codeText).
 * Returns the item update (only the control's own path; the trigger whole) or null (the view alone changes: render).
 */
export function reactionEdit(s = {}, d = {}, st = {}) {
  const tr = s.trigger ?? {}, a = d.fr, i = Number(d.i), j = Number(d.j ?? -1);
  const setWhen = fn => { const w = fn(tr.when); return triggerUpdate({ moment: tr.moment, ...(w ? { when: w } : {}), ...(tr.also ? { also: tr.also } : {}) }); };   // v0.0.868: its `also` kept
  const cur = () => { const t = j >= 0 ? tr.when?.[i]?.or?.[j] : tr.when?.[i], c = t?.not ?? t, k = ["atLeast", "atMost", "equals"].find(x => Array.isArray(c?.[x])); return Number(c?.[k]?.[1]) || 0; };
  switch (a) {
    case "line": st.line = st.line === d.ln ? "" : d.ln; closeMenus(st); return null;
    case "addmenu": { const on = !(st.add || st.pick); closeMenus(st); st.add = on; return null; }
    case "pickx": closeMenus(st); return null;
    case "code": st.code = true; st.codeText = null; st.line = ""; closeMenus(st); return null;
    case "listing": st.code = false; st.codeText = null; return null;
    case "revert": st.codeText = null; return null;
    case "codesave": { const res = C.checkTrigger(st.codeText ?? C.triggerToCode(tr), { kind: kindOf(s), auto: !(s.reaction || s.reactionUse), known: st.known ?? null }); if (!res.trigger) return null; st.codeText = null; return triggerUpdate(res.trigger); }
    case "set": {
      const f = d.f, v = d.v;
      if (f === "trigger.moment") return triggerUpdate(v === NONE || !v ? null : { moment: v, ...(Array.isArray(tr.when) && tr.when.length ? { when: tr.when } : {}), ...(tr.also ? { also: tr.also } : {}) });   // its terms stay (an issue names one its new moment can't read)
      if (!X.TRIGGER_LINES.some(l => l.paths.includes(f))) return null;
      if (f === "heldLess") { const t = String(v ?? "").trim(); return { "system.heldLess": t && !(Number(t) <= 0) ? t : "" }; }
      return { [`system.${f}`]: v === NONE ? "" : v };
    }
    case "addpart": { const l = X.triggerLineOf(d.part); if (!l || l.head) return null; st.line = `p:${l.key}`; closeMenus(st); return Object.fromEntries(Object.entries(l.seed(s, {})).map(([k, v]) => [`system.${k}`, v])); }
    case "rmpart": { const l = X.triggerLineOf(d.part); if (!l || l.head) return null; st.line = "";
      if (l.key === "also") return triggerUpdate({ ...tr, also: undefined });   // v0.0.868: the trigger is stored whole
      return Object.fromEntries(l.paths.map(p => [`system.${p}`, p === "takesTarget" ? false : ""])); }
    case "addfam": {
      const F = X.familyOf(d.fam);
      if (!F) return null;
      const or = st.orAt;
      if (F.picker === "flag") { closeMenus(st); return setWhen(w => (or ? X.addAlt(w, or.i, X.termFor(d.fam)) : X.addTerm(w, X.termFor(d.fam)))); }
      const fam = X.triggerFamilies(s).slots.flatMap(x => x.fams).find(x => x.key === d.fam);
      st.add = false; st.searchRes = null;
      st.pick = { fam: d.fam, ws: "trigger", mode: or ? "or" : "", i: or?.i ?? -1, op: "atLeast", n: 2, roles: fam?.roles ?? F.only ?? null };
      return null;
    }
    case "pickv": { const p = st.pick; if (!p || d.v === "" || d.v === undefined) return null; const t = X.termFor(p.fam, d.v, { op: p.op, n: p.n }); closeMenus(st); return setWhen(w => (p.mode === "or" ? X.addAlt(w, p.i, t) : X.addTerm(w, t))); }
    case "pickgo": return reactionEdit(s, { fr: "pickv", v: "#" }, st);
    case "pickn": if (st.pick) st.pick.n = Math.max(0, (st.pick.n ?? 2) + Number(d.d)); return null;
    case "pickop": if (st.pick) st.pick.op = d.v; return null;
    case "wset": return setWhen(w => X.setValueAt(w, i, j, d.v));
    case "wop": return setWhen(w => X.setNumberAt(w, i, j, { op: d.v }));
    case "wnum": return setWhen(w => X.setNumberAt(w, i, j, { n: Math.max(0, cur() + Number(d.d)) }));
    case "wneg": return setWhen(w => X.negateAt(w, i, j));
    case "wrm": st.line = ""; return setWhen(w => X.removeAt(w, i, j));
    case "wor": closeMenus(st); st.add = true; st.orAt = { i }; return null;
    default: return null;
  }
}

/* ------------------------------------------------------------------ the events */
/** Wire the Reaction section of the Action sheet. sheet: the item sheet (item, render, _rx: the view's state). */
export function wireReaction(sheet, root) {
  const box = root.querySelector(".rx[data-rx]");
  if (!box || box.dataset.rxWired) return;
  box.dataset.rxWired = "1";
  const st = (sheet._rx ??= {});
  const sysNow = () => sheet.item.toObject().system;
  const go = async u => {
    if (!u) return sheet.render();
    try { await sheet.item.update(u); } catch (e) { console.warn("twod12 | reaction", e); ui.notifications.warn("This Reaction can't be changed here."); }
  };
  box.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-fr]");
    if (!b || !box.contains(b) || b.disabled) return;
    ev.preventDefault(); ev.stopPropagation();
    if (b.dataset.fr === "code") st.known ??= await knownSlugs();
    if (b.dataset.fr === "pickt") return go(reactionEdit(sysNow(), { fr: "pickv", v: slugOf(box.querySelector("[data-fl-pickin]")?.value ?? "") }, st));
    return go(reactionEdit(sysNow(), { ...b.dataset }, st));
  });
  box.addEventListener("change", ev => {
    const el = ev.target;
    if (el.matches("[data-fl-q], [data-fl-search], [data-fl-pickin], [data-fl-code]")) return;
    ev.stopPropagation();
    if (el.matches("[data-fl-wval]")) { const v = slugOf(el.value); if (!v) return; return go(reactionEdit(sysNow(), { fr: "wset", i: el.dataset.i, j: el.dataset.j, v }, st)); }
    if (el.matches("[data-fr-in]")) return go(reactionEdit(sysNow(), { fr: "set", f: el.dataset.frIn, v: el.value }, st));
  });
  // the code view as typed: the gutter, the messages and the buttons follow the text (no redraw: the cursor stays)
  let names = null, timer = 0;
  box.addEventListener("input", ev => {
    const el = ev.target;
    if (el.matches("[data-fl-code]")) {
      st.codeText = el.value;
      const s = sysNow(), res = C.checkTrigger(el.value, { kind: kindOf(s), auto: !(s.reaction || s.reactionUse), known: st.known ?? null, stored: C.triggerToCode(s.trigger) }), n = el.value.split("\n").length;
      box.querySelector(".fl-gut").textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
      el.rows = Math.max(6, n + 1);
      box.querySelector(".fl-msgs").innerHTML = codeMsgsHtml(res);
      box.querySelector(".fl-cmsg").textContent = codeSaid(res);
      box.querySelector('[data-fr="listing"]').disabled = !!res.errors.length;
      box.querySelector('[data-fr="revert"]').disabled = !res.changed;
      box.querySelector('[data-fr="codesave"]').disabled = !(res.changed && !res.errors.length);
      const p = box.querySelector(".rx-said p");
      if (p && res.trigger) p.textContent = X.triggerListing({ ...s, trigger: res.trigger }).sentence;
      return;
    }
    if (el.matches("[data-fl-q]")) {
      const q = el.value.trim().toLowerCase(), menu = el.closest(".fl-add");
      for (const row of menu.querySelectorAll(".fl-al")) row.hidden = !!q && !row.textContent.toLowerCase().includes(q);
      for (const g of menu.querySelectorAll(".fl-ag")) g.hidden = ![...g.querySelectorAll(".fl-al")].some(x => !x.hidden);
      return;
    }
    if (el.matches("[data-fl-search]")) {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const q = el.value.trim(), out = el.parentElement.querySelector(".fl-res");
        names ??= await nameIndex(el.dataset.flSearch);
        st.searchRes = q.length < 2 ? null : searchNames(names, q, el.dataset.flSearch);
        if (out) { const { searchResultsHtml } = await import("./fxsheet.mjs"); out.innerHTML = searchResultsHtml(st.searchRes); }
      }, 150);
    }
  });
  box.addEventListener("keydown", ev => {
    if (ev.target.matches?.("[data-fl-code]")) {
      if (ev.key === "Tab") { ev.preventDefault(); const el = ev.target, at = el.selectionStart; el.value = `${el.value.slice(0, at)}  ${el.value.slice(el.selectionEnd)}`; el.selectionStart = el.selectionEnd = at + 2; el.dispatchEvent(new Event("input", { bubbles: true })); }
      if (ev.key === "Escape") {
        ev.preventDefault(); ev.stopPropagation();
        const rev = box.querySelector('[data-fr="revert"]'), lst = box.querySelector('[data-fr="listing"]');
        if (rev?.disabled && lst && !lst.disabled) lst.click();
      }
      return;
    }
    if (ev.key === "Escape" && ev.target.closest?.(".fl-code")) {
      ev.preventDefault(); ev.stopPropagation();
      const rev = box.querySelector('[data-fr="revert"]'), lst = box.querySelector('[data-fr="listing"]');
      if (rev?.disabled && lst && !lst.disabled) lst.click();
      return;
    }
    if (ev.key === "Escape" && (st.add || st.pick || st.line)) { ev.preventDefault(); ev.stopPropagation(); closeMenus(st); st.line = ""; return sheet.render(); }
    if (ev.key === "Enter" && ev.target.matches?.("[data-fl-pickin]")) { ev.preventDefault(); return go(reactionEdit(sysNow(), { fr: "pickv", v: slugOf(ev.target.value) }, st)); }
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.("[data-fr][tabindex]")) { ev.preventDefault(); ev.target.click(); }
  });
  if (st.add || st.pick) queueMicrotask(() => box.querySelector("[data-fl-q], [data-fl-pickin], [data-fl-search]")?.focus({ preventScroll: true }));
}
