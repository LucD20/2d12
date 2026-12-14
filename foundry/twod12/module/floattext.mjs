// v0.0.604: Direction 3 Floating Damage & Effect Callouts (Option C — Subtle Slash + Clean Number).
//   - Damage: muted Direction 3 ink (#f0a099 Vigor, #b2c8ed Resolve, #f0d48a Crit), crisp single Source Serif 4 number,
//     brief directional hit slash + 5px recoil jolt + rim flash (impactfx.mjs), and one clean slash/cut sound for all damage.
//   - Multi-pool hits (e.g. Smite: Vigor + Resolve) stagger cleanly vertically so both numbers stay readable.
//   - Healing: warm #8fd1a8 number + organic breathy air swell / damped harp pluck.
//   - Effects: "+ Exhausted 2" (floats up) / "− Exhausted" (slides down).
// Retired in v0.0.604: neon Impact/Lilita One spinning JRPG burst fountain (splitDamage, throwParams, throwFrame, spawnJrpg).
import { playHitSlash, playSlashHit, playHealSwell } from "./impactfx.mjs";
import { motionOn, Z, addOnTop } from "./mapmark.mjs";

const F = "twod12";
export const COLORS = { body: "#f0a099", mind: "#b2c8ed", heal: "#8fd1a8", crit: "#f0d48a", fx: "#efe6d5" };
export const timing = { stagger: 90, fxStagger: 320, dur: 980 };

const setting = (k, d) => { try { const v = game.settings.get(F, k); return v ?? d; } catch (e) { return d; } };
const enabled = () => !!setting("floatText", true);
const style = () => (setting("floatStyle", "slash") === "plain" ? "plain" : "slash");
const FIELDS = [["bodyLethal", "body", ""], ["bodyNonlethal", "body", " NL"], ["mindLethal", "mind", ""], ["mindNonlethal", "mind", " NL"]];

/** Pure: the numbers to show for a change in damage: [{ text, color, kind, pool }]. */
export function damageTexts(prev, now) {
  const out = [];
  for (const [k, pool, tag] of FIELDS) {
    const d = (Number(now?.[k]) || 0) - (Number(prev?.[k]) || 0);
    if (!d) continue;
    out.push(d > 0
      ? { text: `\u2212${d}${tag}`, color: COLORS[pool], kind: "damage", pool }
      : { text: `+${-d}${tag}`, color: COLORS.heal, kind: "heal", pool });
  }
  return out;
}

const clean = n => String(n ?? "").replace(/^\s*Effect:\s*/i, "").trim();
const lastNumber = n => { const m = /(\d+)\s*$/.exec(n ?? ""); return m ? Number(m[1]) : null; };
const noNumber = n => clean(n).replace(/\s+\d+\s*$/, "");

/** Pure: the text for an effect that was renamed (its value changed), or null. Going down slides down. */
export function renameText(oldName, newName) {
  const a = lastNumber(oldName), b = lastNumber(newName);
  if (b == null || b === a) return null;
  const up = a == null || b > a;
  return { text: `${up ? "+" : "\u2212"} ${clean(newName)}`, color: COLORS.fx, kind: "fx", down: !up };
}

/* ------------------------------------------------------------------ Option C motion math (pure) */
const clamp01 = p => Math.max(0, Math.min(1, p));

/** Pure: animation frame at tMs for a clean editorial callout (micro-punch -> readable hold -> smooth upward fade). */
export function calloutFrame(tMs, dur = timing.dur) {
  if (tMs < 0) return { scale: 1.24, dy: 0, alpha: 0, done: false };
  const u = clamp01(tMs / Math.max(1, dur));
  const scale = tMs < 110 ? 1.24 - 0.24 * (tMs / 110) : 1;
  const dy = u < 0.45 ? 0 : -((u - 0.45) / 0.55) * 26;
  const alpha = u < 0.58 ? 1 : 1 - (u - 0.58) / 0.42;
  return { scale, dy, alpha, done: u >= 1 };
}

/** Pure: vertical offset and start delay for stacked multi-pool hits (e.g. Smite Vigor + Resolve). */
export function calloutStagger(entries = []) {
  return (entries ?? []).map((e, idx) => ({
    ...e,
    yOffset: idx * -26,
    delay: idx * (e.kind === "fx" ? timing.fxStagger : timing.stagger)
  }));
}

/* ------------------------------------------------------------------ drawing */
const FONT = '"Source Serif 4", Georgia, "Palatino Linotype", serif';
const recent = new Map();
const fresh = (token, text) => { const key = `${token?.id ?? token?.document?.id ?? ""}|${text}`, now = Date.now(); if (now - (recent.get(key) ?? 0) < 350) return false; recent.set(key, now); if (recent.size > 200) for (const [k, t] of recent) if (now - t > 2000) recent.delete(k); return true; };

function spawnPlain(token, t) {
  const anchor = globalThis.CONST?.TEXT_ANCHOR_POINTS?.TOP, bottom = globalThis.CONST?.TEXT_ANCHOR_POINTS?.BOTTOM;
  canvas.interface.createScrollingText(token.center ?? { x: token.x, y: token.y }, t.text, { anchor, direction: t.down ? bottom : anchor, fontSize: 28, fill: t.color, stroke: 0x16110e, strokeThickness: 4, jitter: 0.2 });
}

/** Option C: Subtle directional hit slash + clean single serif number (micro-punch, brief hold, smooth upward fade). */
function spawnSlash(token, t, { yOffset = 0 } = {}) {
  const PT = globalThis.foundry?.canvas?.containers?.PreciseText ?? globalThis.PreciseText ?? globalThis.PIXI.Text;
  const gs = canvas.grid?.size ?? 100;
  const center = token.center ?? { x: token.x + (token.w ?? gs) / 2, y: token.y + (token.h ?? gs) / 2 };
  const fs = Math.max(18, Math.round(gs * (t.crit ? 0.28 : 0.23)));

  if (t.kind === "damage") {
    playHitSlash(token, { color: t.color, crit: !!t.crit });
    playSlashHit({ crit: !!t.crit });
  } else if (t.kind === "heal") {
    playHealSwell();
  }

  const txt = new PT(String(t.text ?? ""), {
    fontFamily: FONT,
    fontSize: fs,
    fontWeight: "700",
    fill: t.color,
    stroke: 0x16110e,
    strokeThickness: 4,
    lineJoin: "round"
  });
  txt.anchor?.set?.(0.5, 0.5);
  const baseY = center.y - (token.h ?? gs) * 0.38 + yOffset;
  txt.position.set(center.x, baseY);
  txt.eventMode = "none";
  addOnTop(txt, Z.FLOAT);   // v0.0.613 (B2)

  const dur = t.crit ? 1250 : timing.dur;
  if (!motionOn()) {
    setTimeout(() => { try { txt.parent?.removeChild(txt); txt.destroy(); } catch (e) { /* gone */ } }, dur);
    return;
  }
  const start = performance.now(), ticker = canvas.app.ticker;
  const tick = () => {
    if (txt.destroyed) { ticker.remove(tick); return; }
    const f = calloutFrame(performance.now() - start, dur);
    txt.position.set(center.x, baseY + f.dy);
    txt.scale?.set?.(f.scale);
    txt.alpha = f.alpha;
    if (f.done) { ticker.remove(tick); try { txt.parent?.removeChild(txt); txt.destroy(); } catch (e) { /* gone */ } }
  };
  ticker.add(tick);
}

export const renderers = { plain: spawnPlain, slash: spawnSlash };

/** Show texts over a creature's tokens. Damage/Heal use Option C (Subtle Slash + Clean Number); effects use clean scrolling text. */
export function floatOver(actor, texts) {
  if (!texts?.length || !enabled() || !globalThis.canvas?.interface) return;
  const tokens = (actor?.getActiveTokens?.(true) ?? []).filter(t => t && !t.destroyed && ((t.visible !== false && !t.document?.hidden) || game.user?.isGM));
  const useSlash = style() === "slash" && !!globalThis.PIXI && !!canvas.app?.ticker;
  const plan = calloutStagger(texts);
  for (const entry of plan) {
    setTimeout(() => {
      for (const token of tokens) {
        if (!token || token.destroyed) continue;
        if (entry.kind === "fx" && !fresh(token, entry.text)) continue;
        const doSlash = useSlash && (entry.kind === "damage" || entry.kind === "heal");
        try {
          if (doSlash) renderers.slash(token, entry, { yOffset: entry.yOffset });
          else renderers.plain(token, entry);
        } catch (e) {
          console.warn("twod12 | floating text", e);
          try { renderers.plain(token, entry); } catch (e2) { /* nothing more to try */ }
        }
      }
    }, entry.delay);
  }
}

/** Foundry shows its own "+(Name)" when an effect is added or removed; with ours on, that one is switched off so they don't show together. */
export function silenceCoreText() {
  const done = [];
  const wrap = (proto, name, test) => {
    const orig = proto?.[name];
    if (typeof orig !== "function" || orig.twod12) return;
    const wrapped = function (...args) { if (enabled() && (!test || test(args))) return undefined; return orig.apply(this, args); };
    wrapped.twod12 = true;
    proto[name] = wrapped; done.push(name);
  };
  wrap(globalThis.CONFIG?.ActiveEffect?.documentClass?.prototype, "_displayScrollingStatus");
  if (!done.length) wrap(globalThis.CONFIG?.Token?.objectClass?.prototype, "animateText", args => /^\s*[+\-\u2212]\s*\(/.test(String(args[0] ?? "")));
  return done;
}

export function registerFloatText() {
  game.settings.register(F, "floatText", { name: "Floating damage & status numbers", hint: "Displays damage, healing, and status callouts over tokens on the canvas.", scope: "client", config: true, type: Boolean, default: true });
  game.settings.register(F, "floatStyle", {
    name: "Damage numbers style",
    hint: "Subtle Slash + Editorial: crisp Direction 3 numbers with a brief hit slash and recoil. Foundry Plain: default scrolling text.",
    scope: "client",
    config: true,
    type: String,
    choices: { slash: "Subtle Slash + Editorial", plain: "Foundry Plain" },
    default: "slash"
  });
  silenceCoreText();
  const has = (changes, path) => foundry.utils.hasProperty?.(changes, path) ?? false;
  Hooks.on("preUpdateActor", (actor, changes, options) => { if (has(changes, "system.damage")) options.twod12Prev = foundry.utils.deepClone(actor.system?.damage ?? {}); });
  Hooks.on("updateActor", (actor, changes, options) => { if (options?.twod12Prev && has(changes, "system.damage")) floatOver(actor, damageTexts(options.twod12Prev, actor.system?.damage)); });
  Hooks.on("preUpdateActiveEffect", (fx, changes, options) => { if ("name" in (changes ?? {})) options.twod12PrevName = fx.name; });
  Hooks.on("updateActiveEffect", (fx, changes, options) => {
    if (!fx.parent?.getActiveTokens || !("name" in (changes ?? {})) || options?.twod12PrevName == null) return;
    const t = renameText(options.twod12PrevName, fx.name);
    if (t) floatOver(fx.parent, [t]);
  });
  Hooks.on("createActiveEffect", fx => { if (fx.parent?.getActiveTokens && !fx.disabled && clean(fx.name)) floatOver(fx.parent, [{ text: `+ ${clean(fx.name)}`, color: COLORS.fx, kind: "fx" }]); });
  Hooks.on("deleteActiveEffect", fx => { if (fx.parent?.getActiveTokens && clean(fx.name)) floatOver(fx.parent, [{ text: `\u2212 ${noNumber(fx.name)}`, color: COLORS.fx, kind: "fx", down: true }]); });
}
