// v0.0.880 (Lucas, last-gasp: "The evade appeared before dying flare triggered"; book, Chapter 2: the Evade waits for the Reactions its damage
// brings): an Action's own Evade (Darting Blade, Quick Shots) starts once its card's damage has landed on every target and no stack that damage
// opened (a creature going Down: Dying Flare, Judge's 0R) is still open. A card with no damage to land starts it at once.
const F = "twod12";
const pending = new Map();   // card message id -> { start, at }
const WAIT_MS = 600;          // the Down stack opens a moment after the damage lands (moment.mjs landedMoment)
const GIVE_UP_MS = 180000;    // the damage never applied: the Evade still comes

/** Pure: may the Evade start? cc: the card's model flag; dmg: its damage flag; stacks: the Reaction stacks' flags (rx) of the chat. */
export function evadeMayStart(cc, dmg, stacks = []) {
  if (!cc?.hasDamage) return true;
  const rows = dmg?.rows ?? [];
  if (!rows.length || !rows.every(r => r?.applied)) return false;
  return !stacks.some(st => st && !st.done && /^down:/.test(String(st.key ?? "")));
}

function openStacks() {
  return (game.messages?.contents ?? []).slice(-40).map(m => m.getFlag?.(F, "rx")).filter(Boolean);
}

function check(id) {
  const p = pending.get(id);
  if (!p) return;
  const msg = game.messages?.get?.(id);
  const late = Date.now() - p.at > GIVE_UP_MS;
  if (!msg || late || evadeMayStart(msg.getFlag?.(F, "cc"), msg.getFlag?.(F, "ccDmg"), openStacks())) {
    pending.delete(id);
    p.start();
  }
}

let timer = null;
function soon() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = null; for (const id of [...pending.keys()]) check(id); }, WAIT_MS);
}

/** Start `start` (the Evade) once the card `msg` allows it (see evadeMayStart). */
export function startAfterLanding(msg, start) {
  if (!msg?.id || !globalThis.Hooks) return start();
  pending.set(msg.id, { start, at: Date.now() });
  soon();
  setTimeout(() => check(msg.id), GIVE_UP_MS + 50);
}

export function registerEvadeAfter() {
  Hooks.on("updateChatMessage", () => { if (pending.size) soon(); });
  Hooks.on("createChatMessage", () => { if (pending.size) soon(); });
  Hooks.on("deleteChatMessage", () => { if (pending.size) soon(); });
}
