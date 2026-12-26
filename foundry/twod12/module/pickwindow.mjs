// v0.0.244 (Lucas): a small window in the class window's format (classwindow.mjs, mockup granted-C2-ladder.html's look): a navy header with the
// name and the stats, sections with a pill, a sub line and segmented selections (as the class window's Attribute increases), a footer with the
// message and Cancel / Confirm. Nothing is applied before Confirm. The Folk window and the Initiative window are built on it.
// A model (pure, from the window's owner) describes what is shown:
//   { name, sub, img | icon, stats: [[label, value]], statsHtml (v0.0.977: before them, ready HTML), sections: [{ title, pill, done, sub, rows: [{ label, key, opts: [{ k, l, on, off, tip, cls }] }], html }],
//     complete, message, confirm, cancel (v0.0.425: the Cancel button's word, "Close" for a window that only shows) }
// The owner handles pick(rowKey, optKey) and input(field, value), and gives result().
import { esc } from "./util.mjs";
import { highlightText } from "./config.mjs";
const { ApplicationV2 } = foundry.applications?.api ?? {};
const CHECK = '<i class="fa-solid fa-check"></i>';
/** v0.0.377: a − / + stepper for a section's html (the owner's step(field, d) changes the value; the window redraws). */
export const pwStepHtml = (field, value, label = "") => `<span class="pw-step">${label ? `<span class="pw-stepl">${esc(label)}</span>` : ""}<button type="button" data-pwstep="${esc(field)}" data-d="-1" aria-label="Less">&minus;</button><b>${esc(value)}</b><button type="button" data-pwstep="${esc(field)}" data-d="1" aria-label="More">+</button></span>`;

/** Pure: the HTML of a segmented row. */
export function segRowHtml(row) {
  // v0.0.421 (the tooltip review): a hover only on an option that is off (its reason)
  // v0.0.245 (Lucas): the names are colored (the Attributes' colors, a creature's side): the label sits in a span with the option's class, as the class window does.
  const btn = o => `<button type="button" data-key="pick:${esc(row.key)}:${esc(o.k)}" data-row="${esc(row.key)}" data-k="${esc(o.k)}" aria-pressed="${!!o.on}"${o.off ? " disabled" : ""}${o.tip && o.off ? ` data-tooltip="${esc(o.tip)}"` : ""}${o.style ? ` style="${esc(o.style)}"` : ""}${o.bcls ? ` class="${esc(o.bcls)}"` : ""}>${o.on ? `${CHECK} ` : ""}${o.icon ? `<i class="${esc(o.icon)}" aria-hidden="true"></i> ` : ""}<span class="${esc(o.cls ?? "")}">${esc(o.l)}</span></button>`;   // v0.0.377: an option can carry an icon, a style (its color) and a class
  return `<div class="cw-attr">${row.label ? `<span class="${esc(row.labelCls ?? "")}">${esc(row.label)}</span>` : ""}<div class="cw-seg">${row.opts.map(btn).join("")}</div></div>`;
}

/** Pure: structured choice rows (icon + title + visible subline + right tag), avoiding .cw-seg's nowrap. */
/** Pure: the class of a tag that is a cost ("1 AP", "2/3 AP", "Free", "1R"): the cost chip of primitives.css. "" for any other tag. */
export const costCls = tag => (/^\d+(?:(?:\/|, | or )\d+)*\s?R$/.test(String(tag ?? "")) ? " ap rx" : /^(?:\d+(?:(?:\/|, | or )\d+)*\s?AP|free)$/i.test(String(tag ?? "")) ? " ap" : "");
export function choiceListHtml(choices, rowKey = "one") {
  const row = o => `<button type="button" class="pw-opt${o.cls ? ` ${esc(o.cls)}` : ""}${o.on ? " on" : ""}" data-key="pick:${esc(rowKey)}:${esc(o.k)}" data-row="${esc(rowKey)}" data-k="${esc(o.k)}" aria-pressed="${!!o.on}"${o.off ? " disabled" : ""}>${o.icon ? `<span class="pw-oic"><i class="${esc(o.icon.includes(" ") ? o.icon : `fa-solid ${o.icon}`)}" aria-hidden="true"></i></span>` : ""}<span class="pw-obody"><span class="pw-otitle">${esc(o.l)}</span>${o.sub ? `<span class="pw-osub">${highlightText(esc(o.sub))}</span>` : ""}</span>${o.tag ? `<span class="pw-otag${costCls(o.tag)}">${esc(o.tag)}</span>` : ""}</button>`;
  return `<div class="pw-choices">${choices.map(row).join("")}</div>`;
}

/**
 * v0.0.987 (Lucas, 2026-12-25: "Build both mockups"; foundry/mockups/pick-windows): the compact window of one question (pickOne, pickTwo, pickConfirm):
 * the name only in the window's bar, the sentence (q; qHtml ready HTML), a quieter note, a flat row for each choice (l, a second line sub, a tag),
 * then what goes ahead at the left and Cancel at the right end, as the HUD's questions have them. Pure.
 */
export function askWindowHtml(m) {
  const opts = m.sections?.flatMap(x => (x.rows ?? []).flatMap(r => r.opts ?? [])) ?? [];
  const row = o => `<button type="button" class="pa-opt" data-key="pick:one:${esc(o.k)}" data-row="one" data-k="${esc(o.k)}"${o.off ? " disabled" : ""}><span class="pa-tx"><span class="pa-t">${esc(o.l)}</span>${o.sub ? `<span class="pa-s">${esc(o.sub)}</span>` : ""}</span>${o.tag ? `<span class="pw-otag${costCls(o.tag)}">${esc(o.tag)}</span>` : ""}</button>`;
  const go = m.confirm === false ? "" : `<button type="button" class="cw-btn primary pa-go" data-key="confirm" data-confirm>${esc(m.confirm ?? "Confirm")}</button>`;
  const give = m.cancel === false ? "" : `<button type="button" class="cw-btn pa-give" data-key="cancel" data-cancel>${esc(m.cancel ?? "Cancel")}</button>`;
  return `<div class="pa-body">${m.leadHtml ?? ""}${m.qHtml ? `<div class="pa-q">${m.qHtml}</div>` : ""}${m.noteHtml ? `<div class="pa-note">${m.noteHtml}</div>` : ""}${opts.length ? `<div class="pa-list${m.cols === 2 ? " c2" : ""}">${opts.map(row).join("")}</div>` : ""}${m.html ?? ""}</div>${
    go || give ? `<footer class="pa-foot">${go}<span class="pa-sp"></span>${give}</footer>` : ""}`;
}
/** Pure: two columns for five choices or more, all short. */
export const askCols = opts => ((opts ?? []).length > 4 && opts.every(o => String(o.l ?? "").length < 19 && String(o.sub ?? "").length < 19 && !o.tag) ? 2 : 1);

/** Pure: the whole window's HTML from a model. */
export function pickWindowHtml(m) {
  if (m.wholeHtml) return m.wholeHtml;   // v0.1.7: the Down window writes its own inside (downwin.mjs)
  if (m.ask) return askWindowHtml(m);
  // v0.0.369 (STYLE-1, Lucas): a section with no title and no pill draws no heading (the empty one left a bar and a line); the text is highlighted
  const head = x => (x.title || x.pill !== undefined ? `<h2>${esc(x.title)} ${x.pill !== undefined ? `<span class="cw-pill${x.done ? " done" : ""}">${esc(x.pill)}</span>` : ""}</h2>` : "");
  const rowsHtml = x => (x.richChoices && x.rows?.length ? x.rows.map(r => choiceListHtml(r.opts ?? [], r.key ?? "one")).join("") : (x.rows ?? []).map(segRowHtml).join(""));
  const secs = (m.sections ?? []).map(x => `<section class="cw-sec">${head(x)}${x.leadHtml ?? ""}${x.sub ? `<p class="cw-sub">${highlightText(esc(x.sub))}</p>` : ""}${rowsHtml(x)}${x.choices?.length ? choiceListHtml(x.choices, x.choiceKey ?? "one") : ""}${x.html ?? ""}</section>`).join("");
  const stats = (m.statsHtml ?? "") + (m.stats ?? []).map(([k, v]) => `<span>${esc(k)}<b>${esc(v)}</b></span>`).join("");
  const pic = m.img ? `<img src="${esc(m.img)}" alt="">` : (m.icon ? `<span class="cw-icon"><i class="fa-solid ${esc(m.icon)}"></i></span>` : "");
  const cancelBtn = m.cancel === false ? "" : `<button type="button" class="cw-btn" data-key="cancel" data-cancel>${esc(m.cancel ?? "Cancel")}</button>`;
  const footHtml = cancelBtn || m.confirm !== false || m.message
    ? `<footer class="cw-foot"><span class="cw-msg">${esc(m.message ?? "")}</span><span class="cw-btns">${cancelBtn}${m.confirm === false ? "" : `<button type="button" class="cw-btn primary" data-key="confirm" data-confirm${m.complete === false ? " disabled" : ""}>${esc(m.confirm ?? "Confirm")}</button>`}</span></footer>`
    : "";
  return `<header class="cw-head"><div class="cw-top"><div class="cw-ttl">${pic}<h1>${esc(m.name)}${m.sub ? ` <small>${esc(m.sub)}</small>` : ""}</h1></div></div>${stats ? `<div class="cw-stats">${stats}</div>` : ""}</header>
    <div class="cw-body"><div class="cw-col cw-slots">${secs}</div></div>
    ${footHtml}`;
}

export class PickWindow extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = { classes: ["twod12", "classwin", "pickwin"], window: { resizable: true }, position: { width: 640, height: "auto" } };

  /** o: { title, compact, tone, model(), pick(row, k), input(field, value), live(field, value, element), result(), resolve } */
  constructor(o) {
    const classes = [...PickWindow.DEFAULT_OPTIONS.classes];
    if (o.compact) classes.push("pw-compact");
    if (o.ask) classes.push("pw-ask");   // v0.0.987
    if (o.tone === "warn") classes.push("pw-warn");
    if (o.cls) classes.push(o.cls);
    if (o.must) classes.push("pw-must");   // v0.1.7: no × (items-dialogs.css)
    super({ classes, window: { title: o.title, ...(o.ask || o.must ? { resizable: false } : {}) }, position: { width: o.width ?? (o.compact ? 420 : 640), height: "auto" } });
    this.o = o; this.done = false;
  }

  async _renderHTML() {
    const div = document.createElement("div");
    div.className = "cw";
    div.innerHTML = pickWindowHtml(this.o.model());
    return div;
  }

  _replaceHTML(result, content) {
    const key = content.querySelector(":focus")?.dataset?.key, scroll = content.querySelector(".cw-body, .pa-body")?.scrollTop ?? 0;
    content.replaceChildren(result);
    const body = content.querySelector(".cw-body, .pa-body"); if (body) body.scrollTop = scroll;
    if (key) content.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  }

  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    this.element.addEventListener("click", ev => this._click(ev));
    // v0.0.680 (the Senses window): an owner's input() that returns true redraws the window (a choice that changes other fields)
    this.element.addEventListener("change", ev => { const f = ev.target.closest("[data-field]"); if (f) { if (this.o.input?.(f.dataset.field, f.type === "checkbox" ? f.checked : f.value) === true) this.render(); } });
    // Always sync typed values on input (prevents lost edits if user hits Confirm/Enter before blur); call live preview hook when present.
    this.element.addEventListener("input", ev => {
      const f = ev.target.closest("[data-field]");
      if (!f) return;
      const val = f.type === "checkbox" ? f.checked : f.value;
      this.o.input?.(f.dataset.field, val);
      if (this.o.live) this.o.live(f.dataset.field, val, this.element);
    });
    this.element.addEventListener("keydown", ev => {
      if (ev.key === "Escape") {
        if (this.o.must) { ev.preventDefault(); ev.stopPropagation(); return; }
        if (this.o.model?.().cancel === false) return;
        ev.preventDefault();
        return this.close();
      }
      if (ev.key === "Enter" && !ev.target.closest?.("textarea, select, button")) {
        const m = this.o.model?.();
        if (m?.confirm === false || m?.complete === false) return;
        ev.preventDefault();
        this.done = true;
        this.o.resolve(this.o.result());
        return this.close();
      }
    });
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    this.o.live?.("", "", this.element);   // v0.0.415: a window with a preview draws it after each render
  }

  _click(ev) {
    const b = ev.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.pwact) { const r = this.o.action?.(b.dataset.pwact, b); if (r === true) this.render(); return r; }   // v0.0.680: an action that returns true redraws (the Senses window's Add and remove)
    if (b.dataset.pwstep) { this.o.step?.(b.dataset.pwstep, Number(b.dataset.d) || 0); return this.render(); }   // v0.0.377: a − / + stepper in a section's html
    if (b.dataset.row) {
      this.o.pick?.(b.dataset.row, b.dataset.k);
      // v0.0.369 (Lucas, 2026-11-13): a single choice is click and done
      if (this.o.instant) { this.done = true; this.o.resolve(this.o.result()); return this.close(); }
    }
    else if (b.hasAttribute("data-cancel")) return this.close();
    else if (b.hasAttribute("data-confirm")) {
      if (this.o.model().complete === false) return;
      this.done = true;
      this.o.resolve(this.o.result());
      return this.close();
    } else return;
    this.render();
  }

  async close(options) {
    // v0.1.7 (Lucas: the × and Escape "do nothing until the player answers"): a question that must be answered (o.must) closes only by its buttons
    if (this.o.must && !this.done) return this;
    if (!this.done) { this.done = true; this.o.resolve(null); }
    return super.close(options);
  }
}

/** Open a pick window and wait for its result (null: Cancel or closed). */
export const pickWith = o => {
  // v0.0.415 (pack CL): the tests answer a pick window without a window: globalThis.__twod12Pick(o) returns what result() would (as rollwindow.mjs's hook)
  if (typeof globalThis.__twod12Pick === "function") return Promise.resolve(globalThis.__twod12Pick(o));
  return new Promise(resolve => new PickWindow({ ...o, resolve }).render({ force: true }));
};

/**
 * PACK SHEET (v0.0.289): a confirmation in the pick window's style (the standing rule: no Foundry default windows). Resolves true on Confirm,
 * false on Cancel or close. o: { title, text and note (HTML, escaped by the caller), confirm, cancel, tone ("warn": it goes against a rule of the
 * game, or can't be undone: red), width }. The title names what was asked for ("Smite: not enough AP"), the text is the fact.
 */
export const pickConfirm = o => pickWith({
  title: o.title ?? o.name, ask: true, tone: o.tone, width: o.width ?? (o.note ? 360 : 320),
  model: () => ({ ask: true, name: o.title ?? o.name, qHtml: o.text ?? "", noteHtml: highlightText(o.note ?? ""), sections: [], confirm: o.confirm ?? "Confirm", cancel: o.cancel }),
  result: () => true
}).then(r => !!r);

/**
 * A choice in the pick window's style. o: { title, text and note (plain text), leadHtml, html, options: [{ k, l, sub, tag, off, tip }], tone, cancel }.
 * v0.0.369 (Lucas, 2026-11-13): a click picks and closes; no Confirm, only Cancel (no caller passed a preset). Resolves the chosen key, or null.
 * A creature is never picked here: pickbar.mjs pickTarget (v0.0.987).
 */
export function pickOne(o) {
  let chosen = null;
  const opts = (o.options ?? []).map(x => ({ k: x.k, l: x.l, sub: x.sub ?? x.tip ?? "", tag: x.tag ?? "", on: false, off: !!x.off })), cols = askCols(opts);
  return pickWith({
    title: o.title ?? o.name, instant: true, ask: true, tone: o.tone, width: o.width ?? (cols === 2 || o.note || o.leadHtml ? 360 : 320),
    model: () => ({ ask: true, name: o.title ?? o.name, qHtml: esc(o.text ?? ""), noteHtml: highlightText(esc(o.note ?? "")), leadHtml: o.leadHtml ?? "", html: o.html ?? "", cols,
      sections: [{ title: "", sub: o.text ?? "", rows: [{ key: "one", label: "", opts }] }], confirm: false, cancel: o.cancel }),
    pick: (row, k) => { chosen = k; },
    action: o.action,
    result: () => chosen
  });
}

/** v0.1.7: a question that writes its own inside and must be answered. o: { title, cls, width, html, options: [{ k, l }] }. Resolves the chosen key. */
export function pickMust(o) {
  let chosen = null;
  return pickWith({ title: o.title, name: o.title, cls: o.cls, width: o.width, must: true, instant: true, options: o.options,
    model: () => ({ name: o.title, wholeHtml: o.html, cancel: false, confirm: false, complete: false, sections: [{ title: "", rows: [{ key: "one", label: "", opts: o.options }] }] }),
    pick: (row, k) => { chosen = k; }, result: () => chosen });
}

/** Several rows with Keep / Remove each (the Build tab's Review). rows: [{ key, label }]. Resolves the keys set to Remove ([]: none), or null. */
export function pickKeepRemove(o) {
  const st = Object.fromEntries(o.rows.map(r => [r.key, "keep"]));
  return pickWith({
    title: o.title ?? o.name,
    model: () => ({ name: o.name, sub: o.sub ?? "", icon: o.icon, sections: [{ title: o.heading ?? "", sub: o.text ?? "", rows: o.rows.map(r => ({ key: r.key, label: r.label, opts: [{ k: "keep", l: "Keep", on: st[r.key] === "keep" }, { k: "remove", l: "Remove", on: st[r.key] === "remove", cls: "neg" }] })) }],
      message: `${Object.values(st).filter(v => v === "remove").length} to remove`, confirm: o.confirm ?? "Apply" }),
    pick: (row, k) => { st[row] = k; },
    result: () => Object.entries(st).filter(([, v]) => v === "remove").map(([k]) => k)
  });
}

/**
 * v0.0.415 (pack CL): a few fields in the pick window's style, in the place of DialogV2.prompt's forms. o: { title, name, sub, icon, text,
 * fields: [{ key, label, type: "text" | "number" | "select", value, min, max, options: [{ k, l }] }], confirm, compact }. Resolves { key: value } (numbers
 * as numbers), or null (Cancel or closed).
 */
export function pickInput(o) {
  const vals = Object.fromEntries((o.fields ?? []).map(f => [f.key, f.value ?? ""]));
  const field = f => {
    const v = vals[f.key];
    const input = f.type === "select"
      ? `<select data-field="${esc(f.key)}">${(f.options ?? []).map(x => `<option value="${esc(x.k)}"${String(x.k) === String(v) ? " selected" : ""}>${esc(x.l)}</option>`).join("")}</select>`
      : `<input type="${f.type === "number" ? "number" : "text"}" data-field="${esc(f.key)}" value="${esc(v)}"${f.min !== undefined ? ` min="${esc(f.min)}"` : ""}${f.max !== undefined ? ` max="${esc(f.max)}"` : ""}${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ""}>`;
    return `<div class="cw-attr pw-field"><span>${esc(f.label ?? "")}</span>${input}</div>`;
  };
  return pickWith({
    title: o.title ?? o.name,
    compact: o.compact ?? ((o.fields?.length ?? 0) <= 2),
    model: () => ({ name: o.name, sub: o.sub ?? "", icon: o.icon, sections: [{ title: o.heading ?? "", sub: o.text ?? "", html: (o.fields ?? []).map(field).join("") }], message: o.message ?? "", confirm: o.confirm ?? "Confirm" }),
    input: (k, v) => { vals[k] = v; },
    result: () => Object.fromEntries((o.fields ?? []).map(f => [f.key, f.type === "number" ? Number(vals[f.key]) : vals[f.key]]))
  });
}

/** v0.0.415 (pack CL): a yes / no question with two named answers (DialogV2.confirm's yes / no labels). Resolves true, false, or null (Cancel). */
export function pickTwo(o) {
  return pickOne({ ...o, options: [{ k: "yes", l: o.yes ?? "Yes", tip: o.yesTip }, { k: "no", l: o.no ?? "No", tip: o.noTip }] }).then(k => (k === "yes" ? true : k === "no" ? false : null));
}
