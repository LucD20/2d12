// v0.0.701: Unified in-memory ring-buffer telemetry and debug snapshot for playtest Fail reports.
// Pure/headless-safe: works in Node tests without Foundry globals.
const MAX_EVENTS = 80;
const RING = [];

/** Record a lightweight structured trace event (turn, eot, busy, swap, effect, rx, dmg). */
export function trace(tag, data = {}) {
  try {
    const t = new Date().toISOString().slice(11, 23);
    const entry = { t, tag: String(tag || "evt"), ...data };
    RING.push(entry);
    if (RING.length > MAX_EVENTS) RING.shift();
    return entry;
  } catch (e) {
    return null;
  }
}

/** Return the most recent `limit` trace events (shallow copy). */
export function recentTraces(limit = 40) {
  return RING.slice(-Math.max(1, Number(limit) || 40));
}

/** Clear the ring buffer (primarily for tests). */
export function clearTraces() {
  RING.length = 0;
}

/** Build a compact plain-text diagnostic snapshot for attaching to checklist Fail reports. */
export function debugSnapshot({ limit = 40 } = {}) {
  const lines = [];
  const g = globalThis.game;
  const doc = globalThis.document;
  try {
    const sysVer = g?.system?.version ?? "?";
    const coreVer = g?.version ?? "?";
    const userRole = g?.user ? `${g.user.name ?? "user"} (${g.user.isGM ? "GM" : "Player"})` : "headless";
    lines.push(`env: twod12 v${sysVer} | Foundry ${coreVer} | ${userRole}`);
    if (doc?.documentElement) {
      const rootCls = [...doc.documentElement.classList].filter(c => /theme|twod12|dark|light/i.test(c)).join(" ");
      const bodyCls = doc.body ? [...doc.body.classList].filter(c => /theme|twod12|dark|light/i.test(c)).join(" ") : "";
      const sheets = [...doc.querySelectorAll(".twod12.sheet, .twod12-app")].slice(0, 4)
        .map(el => `${el.id || el.tagName}(${[...el.classList].filter(c => /theme|dark|light|twod12/i.test(c)).join(",")})`);
      lines.push(`ui: html=[${rootCls}] body=[${bodyCls}]${sheets.length ? ` open=[${sheets.join("; ")}]` : ""}`);
    }
    const c = g?.combat;
    if (c) {
      const cur = c.combatant;
      const curFlags = cur?.flags?.twod12 ?? {};
      lines.push(`combat: id=${c.id} started=${!!c.started} round=${c.round} turn=${c.turn} current=${cur?.name ?? "none"} ap=${curFlags.ap ?? "?"} acted=${!!curFlags.acted} frozen=${!!curFlags.frozen}`);
      const fx = [...(cur?.actor?.effects ?? [])].filter(e => !e.disabled).slice(0, 10)
        .map(e => `${e.name}(dur=${e.flags?.twod12?.duration?.until ?? "none"},rem=${e.flags?.twod12?.remaining ?? "-"})`);
      if (fx.length) lines.push(`current.fx: ${fx.join(", ")}`);
    }
    const evts = recentTraces(limit);
    if (evts.length) {
      lines.push(`trace (last ${evts.length}):`);
      for (const e of evts) {
        const { t, tag, ...rest } = e;
        const body = Object.entries(rest).map(([k, v]) => `${k}=${typeof v === "object" && v !== null ? JSON.stringify(v) : v}`).join(" ");
        lines.push(`  [${t}] ${tag}${body ? ` ${body}` : ""}`);
      }
    }
  } catch (e) {
    lines.push(`snapshot-error: ${e?.message ?? e}`);
  }
  return lines.join("\n").slice(0, 4000);
}
