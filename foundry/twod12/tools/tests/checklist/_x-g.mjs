// Shared by the tests of the first sign in window's switches (first-sign-in, conditions-by-hand, turns-by-hand, _npc-down-word): the world of _x-b.mjs, with what it leaves out
// of Foundry's settings: each registration is kept in game.settings.settings (a switch of autolevel.mjs counts only once it is registered, and the window reads its name and its
// default there). Set before the system starts, so the system's own registrations are the ones kept.
import { world } from "./_x-b.mjs";
let G; const regs = new Map();
Object.defineProperty(globalThis, "game", { configurable: true, get: () => G, set(v) {
  G = v; const S = v?.settings, register = S?.register; if (!register || S.settings === regs) return;
  S.settings = regs; S.register = (s, k, o) => { regs.set(`${s}.${k}`, o); return register(s, k, o); };
} });
export async function switches() {
  const B = await world(), { K, $$, text } = B;
  K.MiniActor.prototype.reset ??= function () { this.prepare(); };   // Foundry's Actor#reset: the creature read again from its source
  /** The word the HUD writes for this creature's state ("Bloodied", "Dead"), "" when it writes none. */
  B.tagOf = async a => { a.token.object.control(); const h = await B.hud(); return $$(".hb-tag", h).map(text).filter(t => !/Guard/.test(t)).join(); };
  /** The lines that wait for a click, as the chat shows them: [{ m, el, words, chips, given }]. */
  B.waiting = (since = 0) => K.messages.slice(since).flatMap(m => { const li = document.querySelector(`.chat-message[data-message-id="${m.id}"]`); return li ? $$(".follow .fl-line, .sysline", li).filter(l => l.querySelector('[data-twod12="byHand"], .fa-check[aria-label="given"]')).map(el => ({ m, el, words: text(el), chips: $$('[data-twod12="byHand"]', el), given: $$('.fa-check[aria-label="given"]', el).length })) : []; });
  /** A double click: two presses with nothing between them. */
  B.twice = async el => { await Promise.all([B.press(el), B.press(el, { detail: 2 })]); await B.pause(150); };
  return B;
}
