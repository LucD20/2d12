// v0.0.703: Centralized socket dispatcher for "system.twod12".
// Consolidates scattered game.socket.on listeners into one router with active-GM guards,
// error isolation, and trace() telemetry.
import { trace } from "./trace.mjs";

export const SOCKET_CHANNEL = "system.twod12";
const HANDLERS = new Map(); // type (or "*") -> Set<{ fn, gmOnly }>
let boundSocket = null;

function ensureBound() {
  const sock = globalThis.game?.socket;
  if (!sock?.on || boundSocket === sock) return;
  boundSocket = sock;
  sock.on(SOCKET_CHANNEL, async data => {
    if (!data || typeof data !== "object") return;
    const type = String(data.type ?? "");
    const list = [...(HANDLERS.get(type) ?? []), ...(HANDLERS.get("*") ?? [])];
    if (!list.length) return;
    trace("socket", { dir: "in", type });
    for (const h of list) {
      if (h.gmOnly && !globalThis.game?.user?.isActiveGM) continue;
      try {
        await h.fn(data);
      } catch (e) {
        console.warn(`twod12 | socket handler (${type})`, e);
      }
    }
  });
}

/** Register a handler for a specific socket message `type` (or `"*"` for all messages). */
export function registerSocketHandler(type, fn, { gmOnly = false } = {}) {
  const key = String(type || "*");
  if (!HANDLERS.has(key)) HANDLERS.set(key, new Set());
  HANDLERS.get(key).add({ fn, gmOnly: !!gmOnly });
  ensureBound();
}

/** Emit a message on `system.twod12`, optionally warning if a GM-only request has no active GM. */
export function emitSocket(type, payload = {}, { requireGm = false } = {}) {
  const g = globalThis.game;
  if (requireGm && !g?.users?.activeGM && !g?.user?.isGM) {
    g?.ui?.notifications?.warn?.("No active GM is connected to complete this request.");
    globalThis.ui?.notifications?.warn?.("No active GM is connected to complete this request.");
    return false;
  }
  const msg = { type, ...payload };
  trace("socket", { dir: "out", type });
  g?.socket?.emit?.(SOCKET_CHANNEL, msg);
  return true;
}

/** Pure introspection helper: list registered socket message types (for tests & diagnostics). */
export function registeredSocketTypes() {
  return [...HANDLERS.keys()].sort();
}

/** Pure/test helper: dispatch a message directly through registered handlers without Foundry's socket. */
export async function dispatchSocketMessage(data) {
  if (!data || typeof data !== "object") return 0;
  const type = String(data.type ?? "");
  const list = [...(HANDLERS.get(type) ?? []), ...(HANDLERS.get("*") ?? [])];
  let ran = 0;
  for (const h of list) {
    if (h.gmOnly && !globalThis.game?.user?.isActiveGM) continue;
    await h.fn(data);
    ran++;
  }
  return ran;
}
