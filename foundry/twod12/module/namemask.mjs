// v0.0.996 (Lucas, 2026-12-25: "Hide them there too": the names a token hides from a player, in the Turn dock and the chat). A chat card is written once,
// for everyone, so the name can't be left out when it is made: each player's client writes "Creature" over it when it draws the card (maskEl). The GM's
// never does. A message someone typed keeps its words; only its sender is covered.
import { TWOD12 } from "./config.mjs";
import { firstName } from "./util.mjs";
import { HIDDEN, nameKept, tokenNameShown } from "./sitnames.mjs";

/* ------------------------------------------------------------------ pure */
const clean = n => String(n ?? "").replace(/\s*\([^()]*\)\s*$/, "").trim(), rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const forms = list => [...new Set((list ?? []).flatMap(n => [String(n ?? "").trim(), clean(n)]).filter(Boolean))];
/**
 * Pure: what covers the names. hidden, shown: names; terms: the game's own words (Guard, Fire): such a name is covered only where it stands alone or has
 * its "'s", so "Guard 2" stays. short: the one-line messages, which write first names. A shown name that holds a hidden one ("Orc Chief") stays whole.
 * null when nothing is hidden, else text => text.
 */
export function masker({ hidden = [], shown = [], terms = [] } = {}, { short = false } = {}) {
  const hide = new Set(forms(hidden)), show = new Set(forms(shown).filter(n => !hide.has(n))), T = new Set([...terms].map(t => String(t).toLowerCase()));
  if (!hide.size) return null;
  if (short) { const kept = new Set([...show].map(firstName)); for (const n of [...hide]) { const f = firstName(n); if (f && !kept.has(f) && !show.has(f)) hide.add(f); } }
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${[...hide, ...show].sort((a, b) => b.length - a.length).map(rx).join("|")})(?![\\p{L}\\p{N}])`, "gu");
  return text => String(text ?? "").replace(re, (m, n, at, all) => (!hide.has(n) || (T.has(n.toLowerCase()) && all.trim() !== n && !/^['\u2019]s/.test(all.slice(at + n.length))) ? m : HIDDEN));
}

/* ------------------------------------------------------------------ Foundry */
const ATTRS = ["aria-label", "alt", "title", "data-tooltip", "data-tooltip-text"], SHORT = ".sysline, .sysmsg";
let terms = null;
const gameWords = () => (terms ??= [...Object.values(TWOD12.subtypes ?? {}), ...Object.values(TWOD12.traits ?? {}).map(t => (typeof t === "string" ? t : t?.label)), ...(globalThis.CONFIG?.statusEffects ?? []).map(s => s.name),
  "Guard", "Vigor", "Resolve", "Body", "Mind", "Appeal", "Instinct", "Arms", "Power", "Action", "Reaction", "Boon", "Bane", "Surge", "Speed"].filter(Boolean));
/** The names this user may and may not read: the tokens of the scenes in play (and scene, the message's own), then the NPCs with no token there. */
export function namesNow(scene = "") {
  const g = globalThis.game, hidden = [], shown = [], seen = new Set();
  const add = (names, ok) => (ok ? shown : hidden).push(...names.filter(Boolean));
  for (const s of new Set([g.scenes?.viewed, g.scenes?.active, scene ? g.scenes?.get?.(scene) : null].filter(Boolean)))
    for (const t of s.tokens ?? []) { add([t.name, t.actor?.name], nameKept(t, t.actor, g.user)); if (t.actorId) seen.add(t.actorId); }
  for (const a of g.actors ?? []) if (!seen.has(a.id)) add([a.name, a.prototypeToken?.name], a.hasPlayerOwner || (a.prototypeToken ? tokenNameShown(a.prototypeToken, g.user) : true));
  return { hidden, shown, terms: gameWords() };
}
const cache = new Map();   // scene id -> { at, full, short }: a log of a hundred messages reads the names once
function maskers(scene = "") {
  let c = cache.get(scene);
  if (!c || Date.now() - c.at > 1000) { const n = namesNow(scene); cache.set(scene, c = { at: Date.now(), full: masker(n), short: masker(n, { short: true }) }); }
  return c;
}
const EDITED = "textarea, input, prose-mirror, .editor, .editor-content, [contenteditable], option:not([value])";   // what is typed, and what is saved from what is read
const textOn = (n, o) => { const p = n.parentElement; if (!p || o.typed?.contains?.(p) || p.closest(EDITED)) return; const M = maskers(o.scene), t = (p.closest(SHORT) ? M.short : M.full)?.(n.data) ?? n.data; if (t !== n.data) n.data = t; };
const labelsOn = (el, o) => { if (o.typed?.contains?.(el)) return; const M = maskers(o.scene), by = el.closest(SHORT) ? M.short : M.full; if (by) for (const a of ATTRS) { const v = el.getAttribute(a); if (!v) continue; const t = by(v); if (t !== v) el.setAttribute(a, t); } };
const isPlayer = () => !!globalThis.game?.user && !game.user.isGM;
/** The same for a text drawn on the map (mapmark.mjs plate). */
export const maskText = s => (isPlayer() ? maskers().full?.(s) ?? s : s);
/** Cover the hidden names in an element, its labels too (nothing for the GM). typed: a message's own words, left as they are. */
export function maskEl(root, { scene = "", typed = null } = {}) {
  const o = { scene, typed };
  if (!root || !isPlayer() || !maskers(scene).full) return;
  const walk = document.createTreeWalker(root, 4);   // NodeFilter.SHOW_TEXT
  for (let n = walk.nextNode(); n; n = walk.nextNode()) textOn(n, o);
  for (const el of [root, ...root.querySelectorAll(ATTRS.map(a => `[${a}]`).join(","))]) if (el.getAttribute) labelsOn(el, o);
}
const watched = new WeakSet();
/** Cover an element now, and what is written into it later, before it is painted. */
export function watchNames(el, o = {}) {
  if (!el?.querySelectorAll || !isPlayer() || watched.has(el)) return;
  watched.add(el); maskEl(el, o);
  if (!globalThis.MutationObserver) return;
  new MutationObserver(list => { try {
    for (const r of list) { if (r.type === "characterData") textOn(r.target, { scene: "", ...o }); else if (r.type === "attributes") labelsOn(r.target, { scene: "", ...o }); else for (const n of r.addedNodes) { if (n.nodeType === 3) textOn(n, { scene: "", ...o }); else if (n.nodeType === 1) maskEl(n, o); } }
  } catch (e) { console.warn("twod12 | hidden names", e); } }).observe(el, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRS });
}
/** renderChatMessageHTML, the last: a message for this player. */
export function maskMessage(msg, html) {
  const el = html?.[0] ?? html, body = el?.querySelector?.(".message-content");
  watchNames(el, { scene: msg?.speaker?.scene ?? "", typed: body && !body.querySelector(".twod12.chat") ? body : null });
}
const OURS = '[class*="twod12"], [id*="twod12"]';
/** Is it something the system put on the screen: the HUD, a bar, a strip, a tooltip, one of its windows? A journal keeps what
 *  the GM wrote, and the chat has its own watch (maskMessage). */
export const isOurs = el => el?.nodeType === 1 && !el.matches(".journal-sheet, .journal-entry, .journal-entry-page, .chat-popout") && !el.querySelector(".chat-log, .chat-message") && (el.matches(OURS) || (el.matches(".application, dialog") && !!el.querySelector('.window-content .twod12, .dialog-content .twod12, .dialog-form .twod12')));
/** v0.0.997 (Lucas, 2026-12-25: "Hide them everywhere"): a player's screen: everything of ours, as it comes, then Foundry's notices and its tooltip. */
export function watchScreen() {
  if (!isPlayer() || typeof document === "undefined") return;
  const take = n => { if (isOurs(n)) watchNames(n); };
  for (const host of new Set([document.body, document.getElementById("interface")])) { if (!host) continue; for (const c of host.children) take(c); new MutationObserver(l => { for (const r of l) for (const n of r.addedNodes) take(n); }).observe(host, { childList: true }); }
  for (const id of ["notifications", "tooltip", "combat"]) watchNames(document.getElementById(id));
  // a window is put on the page before its content is in it
  Hooks.on("renderApplicationV2", app => take(app?.element));
}
