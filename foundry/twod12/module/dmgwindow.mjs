// v0.0.764 (Lucas, 2026-12-14, the damage window): the window the chat card's Damage button opens, the roll window's sibling (rollwindow.mjs).
// The system's own window (an ApplicationV2 like pickwindow.mjs), never a DialogV2. It keeps the state, redraws from dmgdlg.mjs on every click,
// and answers the choices (dmgdlg.mjs dmgChoices) or null (closed: nothing is spent).
import * as DD from "./dmgdlg.mjs";
const { ApplicationV2 } = foundry.applications?.api ?? {};

export class DamageWindow extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = { classes: ["twod12", "rolldlg", "dmgwin"], window: { resizable: true }, position: { width: 580, height: "auto" } };

  /** o: { inp, resolve } */
  constructor(o) {
    super({ window: { title: `Damage · ${o.inp.name}` } });
    this.o = o; this.inp = o.inp; this.st = DD.newDmgState(o.inp); this.done = false;
  }

  async _renderHTML() {
    const div = document.createElement("div");
    div.className = "rd";
    div.innerHTML = DD.dmgHtml(this.inp, this.st);
    return div;
  }

  _replaceHTML(result, content) {
    const a = document.activeElement, key = this._nextFocus || (a && content.contains(a) ? keyOf(a) : ""), caret = this._nextFocus ? null : (a?.selectionStart ?? null), scroll = content.querySelector(".rd-body")?.scrollTop ?? 0;
    const prevRes = content.querySelector(".rd-res")?.textContent ?? null;
    this._nextFocus = "";
    content.replaceChildren(result);
    const nextRes = content.querySelector(".rd-res");
    if (prevRes !== null && nextRes && nextRes.textContent !== prevRes) nextRes.classList.add("rd-res-tick");
    const body = content.querySelector(".rd-body"); if (body) body.scrollTop = scroll;
    if (key) { const el = content.querySelector(key); el?.focus({ preventScroll: true }); if (caret !== null && el?.setSelectionRange) try { el.setSelectionRange(caret, caret); } catch (e) { /* not a text field */ } }
  }

  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    const el = this.element;
    el.addEventListener("click", ev => {
      let b = ev.target.closest("[data-act]");
      if (!b && !ev.target.closest("button, input, select, a")) {
        const line = ev.target.closest(".rd-line.live");
        if (line && ev.target.closest(".rd-l2")) b = line.querySelector(".rd-ltog[data-act]");
      }
      if (!b || b.disabled) return;
      ev.preventDefault();
      if (b.dataset.act === "roll") { if (!DD.canRollDmg(this.inp, this.st)) return; return this._finish(DD.dmgChoices(this.inp, this.st)); }
      DD.dmgClick(this.inp, this.st, b.dataset.act, { ...b.dataset });
      if (b.dataset.act === "addhand") this._nextFocus = `[data-hand="dice"][data-i="${this.st.hand.length - 1}"]`;
      this.render();
    });
    // a field typed by hand: the result box follows each key (the focus and the caret kept)
    el.addEventListener("input", ev => { const f = ev.target.closest("[data-hand]"); if (f && f.tagName === "INPUT") { DD.dmgField(this.st, f.dataset.hand, f.dataset.i, f.value); this.render(); } });
    el.addEventListener("change", ev => { const f = ev.target.closest("[data-hand]"); if (f) { DD.dmgField(this.st, f.dataset.hand, f.dataset.i, f.value); this.render(); } });
    el.addEventListener("keydown", ev => {
      if (ev.key === "Enter" && !ev.target.closest("select, button")) { ev.preventDefault(); if (DD.canRollDmg(this.inp, this.st)) this._finish(DD.dmgChoices(this.inp, this.st)); }
      else if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); this.close(); }
    });
    setTimeout(() => this.element?.querySelector(".rd-go")?.focus({ preventScroll: true }), 0);
  }

  _finish(value) { if (this.done) return; this.done = true; this.o.resolve(value); this.close(); }

  async close(options) {
    if (!this.done) { this.done = true; this.o.resolve(null); }
    return super.close(options);
  }
}

/** A selector for the focused control, to give the focus back after a redraw. */
const keyOf = el => {
  const b = el.closest("[data-act], [data-hand]");
  if (!b) return "";
  return ["data-act", "data-id", "data-k", "data-v", "data-i", "data-hand", "data-key"].filter(k => b.hasAttribute(k)).map(k => `[${k}="${CSS.escape(b.getAttribute(k))}"]`).join("");
};

/** Open the damage window and wait for its answer (null: closed). The tests answer it without a window: globalThis.__twod12DamageWindow(inp, DD). */
export const askDamage = inp => {
  if (typeof globalThis.__twod12DamageWindow === "function") return Promise.resolve(globalThis.__twod12DamageWindow(inp, DD));
  return new Promise(resolve => new DamageWindow({ inp, resolve }).render({ force: true }));
};
