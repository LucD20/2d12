// Shared by the tests n939-instinct, n939-steady-draw, n936-weaponmaster, n916-weapon-column and n915-save-window: an Action used with the system's
// REAL roll window (rollwindow.mjs RollWindow), never drawn on a screen. The kit's ApplicationV2 has an empty render(): `win` hands each window that
// would open to the test instead, which presses its buttons through the window's own click handler (_click) and lets useAction go on.
import { chainKit } from "./_kit-chain.mjs";

const attrs = tag => Object.fromEntries([...String(tag).matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2].replace(/&amp;/g, "&").replace(/&quot;/g, '"')]));
/** The <button>s of an HTML string: [{ dataset, words, tag }]. */
export const buttonsOf = html => [...String(html).matchAll(/(<button\b[^>]*>)([\s\S]*?)<\/button>/g)].map(m => {
  const a = attrs(m[1]), dataset = {};
  for (const [k, v] of Object.entries(a)) if (k.startsWith("data-")) dataset[k.slice(5).replace(/-(\w)/g, (x, c) => c.toUpperCase())] = v;
  return { dataset, tag: m[1], disabled: /\sdisabled/.test(m[1]), words: m[2].replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim() };
});

export async function winKit() {
  const K = await chainKit();
  const RW = await K.mod("rollwindow"), RD = await K.mod("rolldlg"), A = await K.mod("actions");
  /** The window's Roll buttons (its footer; a column's too): [{ words, dataset }]. */
  K.rollButtons = w => buttonsOf(K.winHtml(w)).filter(b => b.dataset.act === "roll");
  K.winHtml = w => RD.dialogHtml(w.inp, w.st);
  K.ledger = w => RD.ledger(w.inp, w.st);
  K.foldsOpen = w => { for (const k of RD.FOLD_KEYS) w.st.fold[k] = true; };
  /** Press a button of the window (one of buttonsOf's): the window's own _click, as its listener calls it. */
  K.press = (w, b) => {
    const btn = { ...b, closest: s => (/button\[data-act/.test(s) ? btn : null) };
    w._click({ target: btn, preventDefault() {}, stopPropagation() {} });
  };
  /**
   * The Action used with a real window. onWindow(w, n): w is the RollWindow that opened (its .inp and .st), n counts them from 1; it presses buttons
   * (K.press); a window left unanswered is closed (nothing is used). Returns { windows: [{ inp, st, html }], msgs }.
   */
  K.useWin = async (actor, item, onWindow = null, opts = {}) => {
    const before = new Set(K.messages), windows = [], old = RW.RollWindow.prototype.render;
    RW.RollWindow.prototype.render = function () {
      if (this.seen) return this;   // a redraw after a click
      this.seen = true;
      const at = { win: this, inp: this.inp, st: this.st, html: K.winHtml(this) };
      windows.push(at);
      queueMicrotask(() => { try { onWindow?.(this, windows.length); } catch (e) { at.error = e; } if (!this.done) { at.closed = true; this.close(); } });
      return this;
    };
    try { await A.useAction(actor, item, { noHandle: true, ...opts }); } finally { RW.RollWindow.prototype.render = old; }
    const bad = windows.find(x => x.error); if (bad) throw bad.error;
    return { windows, msgs: K.messages.filter(m => !before.has(m)) };
  };
  /** The scene emptied, then these actors placed on it: [[actor, col, row], ...]. */
  K.stage = (...list) => { for (const t of [...K.scene.tokens]) K.scene.tokens.delete(t.id); for (const [a, c, r] of list) K.place(a, c, r); };
  /** Real damage, to the threshold the creature's sheet has ("strained": its Resolve; "bloodied": its Vigor). */
  K.hurt = async (actor, state) => {
    const D = await K.mod("damage"), n = Number(actor.system[state === "bloodied" ? "bdt" : "mdt"]) || 1, none = { l: 0, n: 0 };
    await D.applyToActor(actor, state === "bloodied" ? { B: { l: n, n: 0 }, M: none } : { B: none, M: { l: n, n: 0 } }, { announce: false });
    return !!actor.system[state];
  };
  return K;
}
