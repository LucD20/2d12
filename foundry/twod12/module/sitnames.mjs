// v0.0.592 (the Situational tab's build, steps 3 and 5: foundry/mockups/sit-review, decisions.md R7 and R8).
// R7 (P1 C, P22): a pick of creatures is a list of their tokens' pictures with the name only where this user may see that token's name (Foundry's
// token name display: the GM always; a player when the token shows its name to them). R8: a creature's name in a title, a sentence or a Reaction
// pings its token on the map, an Action's name opens its card: text with a faint dashed underline (a button drawn as text, its aria-label; no
// tooltip). The pure parts first (tests t345), then the one click listener (Foundry).
import { esc } from "./util.mjs";

/** Foundry's token name display modes (CONST.TOKEN_DISPLAY_MODES): NONE 0, CONTROL 10, OWNER_HOVER 20, HOVER 30, OWNER 40, ALWAYS 50. */
export const NAME_MODES = { NONE: 0, CONTROL: 10, OWNER_HOVER: 20, HOVER: 30, OWNER: 40, ALWAYS: 50 };
/**
 * Pure: may this user see a token's name? The GM always; anyone when the token shows its name on a hover or always; its owner when it shows it to
 * its owner (on control, on a hover, always); nobody else (None, or another's token shown to its owner only).
 */
export function nameShown({ isGM = false, mode = NAME_MODES.NONE, owner = false } = {}) {
  if (isGM) return true;
  const m = Number(mode) || 0;
  if (m === NAME_MODES.HOVER || m === NAME_MODES.ALWAYS) return true;
  if (m === NAME_MODES.CONTROL || m === NAME_MODES.OWNER_HOVER || m === NAME_MODES.OWNER) return !!owner;
  return false;
}
/** The same for a token (a placeable or its document) and a user (default: this one). */
export function tokenNameShown(tok, user = globalThis.game?.user) {
  const d = tok?.document ?? tok;
  if (!d) return true;
  return nameShown({ isGM: !!user?.isGM, mode: d.displayName, owner: !!(d.isOwner ?? tok?.isOwner ?? d.actor?.isOwner) });
}
/** v0.0.994 (Lucas, 2026-12-25: "Hide names there too"): a combatant's name in the turn order (Order tab, glance, Combat tab, strip): "Creature" for a
 *  user who may not see its token's name. */
export const orderName = (c, user = globalThis.game?.user) => (nameKept(c?.token, c?.actor, user) ? c?.name ?? "" : HIDDEN);
/** What a hidden name reads. */
export const HIDDEN = "Creature";
/** v0.0.997: a token's name in a text on the map (flankoverlay.mjs). */
export const seenName = (tok, user = globalThis.game?.user) => (!user || user.isGM || nameKept(tok, tok?.actor, user) ? String(tok?.name ?? "") : HIDDEN);
/** v0.0.996: is the name written for this user? As tokenNameShown, but a player's character always keeps its name: Foundry's default hides every token's. */
export const nameKept = (tok, actor = tok?.actor, user = globalThis.game?.user) => tokenNameShown(tok, user) || !!actor?.hasPlayerOwner;

/** Pure: a creature's name that pings its token (uuid or id): a button drawn as text. name: plain text. */
export const pingLink = (name, ref) => (ref ? `<button type="button" class="lk" data-ping="${esc(ref)}" aria-label="${esc(`Show ${name} on the map`)}">${esc(name)}</button>` : esc(name));
/** Pure: an Action's name that opens its card (the item's uuid). name: plain text. */
export const cardLink = (name, uuid) => (uuid ? `<button type="button" class="lk" data-card="${esc(uuid)}" aria-label="${esc(`Open ${name}'s card`)}">${esc(name)}</button>` : esc(name));
/** Pure: the first plain occurrence of a name in escaped HTML (not inside a tag) replaced by its link; the HTML unchanged when it isn't there. */
export function linkFirst(html, name, link) {
  const s = String(html ?? ""), n = esc(String(name ?? ""));
  if (!n) return s;
  let out = "", done = false;
  for (const part of s.split(/(<[^>]*>)/)) {
    if (done || part.startsWith("<")) { out += part; continue; }
    const k = part.indexOf(n);
    if (k < 0) { out += part; continue; }
    out += part.slice(0, k) + link + part.slice(k + n.length); done = true;
  }
  return out;
}

/** Foundry: the token a ping link names (a uuid, or an id on the current scene). */
function tokenOf(ref) {
  try {
    const d = /\./.test(ref) ? globalThis.fromUuidSync?.(ref) : null;
    const t = d?.object ?? d?.getActiveTokens?.()?.[0] ?? globalThis.canvas?.tokens?.get?.(ref) ?? null;
    return t?.document ? t : (d?.documentName === "Token" ? d.object : null);
  } catch (e) { return null; }
}
let installed = false;
/** Foundry: one click listener for every name link (in the HUD, a question's bar, anywhere the system draws them). */
export function installNameLinks() {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener("click", async ev => {
    const b = ev.target?.closest?.(".lk[data-ping], .lk[data-card]");
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    if (b.dataset.ping) {
      const t = tokenOf(b.dataset.ping);
      if (!t || !globalThis.canvas?.ready) return;
      try { await canvas.ping(t.center); } catch (e) { console.warn("twod12 | ping", e); }
      return;
    }
    try { const it = await fromUuid(b.dataset.card); it?.sheet?.render?.(true); } catch (e) { console.warn("twod12 | open the card", e); }
  }, true);
}
