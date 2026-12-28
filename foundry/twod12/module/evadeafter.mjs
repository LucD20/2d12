// v0.0.880 (Lucas, last-gasp: "The evade appeared before dying flare triggered"; book, Chapter 2: the Evade waits for the Reactions its damage
// brings): an Action's own Evade (Darting Blade, Quick Shots) starts once its card's damage has landed on every target and no stack that damage
// opened (a creature going Down: Dying Flare, Judge's 0R) is still open. A card with no damage to land starts it at once.
const F = "twod12";
const pending = new Map();   // card message id -> { start, at }
const WAIT_MS = 600;          // the Down stack opens a moment after the damage lands (moment.mjs landedMoment)
const GASP_MS = 4000;         // a creature this damage took Down has a Last Gasp: how long its card may take to come
const GIVE_UP_MS = 180000;    // the damage never applied: the Evade still comes

/** Pure: may the Evade start? cc: the card's model flag; dmg: its damage flag; stacks: the Reaction stacks' flags (rx) of the chat. */
export function evadeMayStart(cc, dmg, stacks = []) {
  if (!cc?.hasDamage) return true;
  const rows = dmg?.rows ?? [];
  if (!rows.length || !rows.every(r => r?.applied)) return false;
  return !stacks.some(st => st && !st.done && /^down:/.test(String(st.key ?? "")));
}

/**
 * Pure (v0.1.24; book, Chapter 2, At its moment: "the Flare happens there, whole [...] so he is in the Area and makes the Save. Only then does Lonny Evade 2"):
 * does a Last Gasp still hold the Evade? fallen: the creatures the damage took Down that have one, with the cards posted since: [{ cards: [{ saves:
 * [{ uuid, rolled }] }] }]; mine: the uuids the evading creature goes by; ms: since the damage was seen landed.
 */
export const gaspHolds = (fallen, mine, ms) => (fallen ?? []).some(f => !(f.cards ?? []).length ? ms < GASP_MS : f.cards.some(c => (c.saves ?? []).some(s => mine.includes(s.uuid) && !s.rolled)));

/** The creatures `msg`'s damage took Down that go off by themselves, and what they posted after it. */
async function fallenOf(msg) {
  const { isAutoFeature, isLastGasp } = await import("./moment.mjs"), all = game.messages?.contents ?? [], later = all.slice(all.findIndex(m => m.id === msg.id) + 1), out = [];
  for (const r of msg.getFlag?.(F, "ccDmg")?.rows ?? []) {
    let d = null; try { d = fromUuidSync(r.uuid); } catch (e) { d = null; }
    const a = d?.documentName === "Actor" ? d : d?.actor;
    if (!a || !(a.system?.atZero || a.statuses?.has?.("unconscious") || a.statuses?.has?.("dead"))) continue;
    if (!(a.itemTypes?.action ?? []).some(i => (isLastGasp(i) || isAutoFeature(i)) && i.system.reactsTo === "self")) continue;
    out.push({ cards: later.filter(m => (m.getFlag?.(F, "action")?.actorUuid ?? m.getFlag?.(F, "saveCard")?.cfg?.actorUuid) === a.uuid)
      .map(m => ({ saves: (m.getFlag(F, "saveCard")?.rows ?? []).map(x => ({ uuid: x.uuid, rolled: !!x.result })) })) });
  }
  return out;
}

function openStacks() {
  return (game.messages?.contents ?? []).slice(-40).map(m => m.getFlag?.(F, "rx")).filter(Boolean);
}

async function check(id) {
  const p = pending.get(id);
  if (!p) return;
  const msg = game.messages?.get?.(id);
  const late = Date.now() - p.at > GIVE_UP_MS;
  if (msg && !late) {
    if (!evadeMayStart(msg.getFlag?.(F, "cc"), msg.getFlag?.(F, "ccDmg"), openStacks())) return;
    p.landed ??= Date.now();
    try { if (gaspHolds(await fallenOf(msg), p.mine, Date.now() - p.landed)) return soon(); } catch (e) { console.warn("twod12 | the Last Gasp before the Evade", e); }
    if (pending.get(id) !== p) return;   // another check started it meanwhile
  }
  pending.delete(id);
  p.start();
}

let timer = null;
function soon() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = null; for (const id of [...pending.keys()]) check(id); }, WAIT_MS);
}

/** Start `start` (the Evade) once the card `msg` allows it (evadeMayStart, gaspHolds). actor: who evades. */
export function startAfterLanding(msg, start, actor = null) {
  if (!msg?.id || !globalThis.Hooks) return start();
  pending.set(msg.id, { start, at: Date.now(), mine: [actor?.uuid, actor?.token?.uuid, ...(actor?.getActiveTokens?.(false, true) ?? []).map(t => t?.uuid)].filter(Boolean) });
  soon();
  setTimeout(() => check(msg.id), GIVE_UP_MS + 50);
}

export function registerEvadeAfter() {
  Hooks.on("updateChatMessage", () => { if (pending.size) soon(); });
  Hooks.on("createChatMessage", () => { if (pending.size) soon(); });
  Hooks.on("deleteChatMessage", () => { if (pending.size) soon(); });
}
