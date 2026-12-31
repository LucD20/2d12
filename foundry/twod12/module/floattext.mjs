// v0.0.604: Direction 3 Floating Damage & Effect Callouts (Option C — Subtle Slash + Clean Number).
//   - Damage: muted Direction 3 ink (#f0a099 Vigor, #b2c8ed Resolve, #f0d48a Crit), crisp single Source Serif 4 number,
//     brief directional hit slash + 5px recoil jolt + rim flash (impactfx.mjs), and one clean slash/cut sound for all damage.
//   - Every text on a token stands in one column, the newest at its start, the older ones pushed on (v0.0.934), so none covers another.
//   - Healing: warm #8fd1a8 number + organic breathy air swell / damped harp pluck.
//   - Effects: "+ Exhausted 2" (floats up) / "− Exhausted" (slides down).
// Retired in v0.0.604: neon Impact/Lilita One spinning JRPG burst fountain (splitDamage, throwParams, throwFrame, spawnJrpg).
import { changeOf } from "./healthboxes.mjs";
import { playHitSlash, playSlashHit, playHealSwell } from "./impactfx.mjs";
import { motionOn, Z, addOnTop } from "./mapmark.mjs";
import { playRollCue } from "./rollaudio.mjs";
import { condPic } from "./util.mjs";
import { appliesOf, sameKey } from "./rulequery.mjs";
import { classicOn, heldFrame, paintedNumber, preloadNumberIcons } from "./classicfx.mjs";   // v0.0.934: Classic's painted number

const F = "twod12";
export const COLORS = { body: "#f0a099", mind: "#b2c8ed", heal: "#8fd1a8", crit: "#f0d48a", fx: "#efe6d5", guard: "#74bee8" };
/** ms between two lines of a column, how long a line stays (a Critical's; an effect's or a Guard's), and how many lines before an effect's name waits. */
export const timing = { stagger: 90, dur: 980, critDur: 1250, fxDur: 2000, max: 6 };
/** v0.0.959 (Lucas: "the conditions/effects text of the classic should rise/last a bit longer"): Classic's effect and Guard lines: how long, how far. */
export const CLASSIC_FX = { dur: 2800, rise: 42 };

const setting = (k, d) => { try { const v = game.settings.get(F, k); return v ?? d; } catch (e) { return d; } };
const enabled = () => !!setting("floatText", true);
const style = () => (setting("floatStyle", "slash") === "plain" ? "plain" : "slash");
const FIELDS = [["bodyLethal", "body", ""], ["bodyNonlethal", "body", " NL"], ["mindLethal", "mind", ""], ["mindNonlethal", "mind", " NL"]];

/** Pure: the numbers to show for a change in damage: [{ text, color, kind, pool }]. */
export function damageTexts(prev, now) {
  const out = [], ch = changeOf(prev, now);
  for (const [k, pool, tag] of FIELDS) {
    const d = ch[k];
    if (!d) continue;
    out.push(d > 0
      ? { text: `\u2212${d}${tag}`, color: COLORS[pool], kind: "damage", pool }
      : { text: `+${-d}${tag}`, color: COLORS.heal, kind: "heal", pool });
  }
  return out;
}

/** Pure (v0.0.881, Lucas: "On the minions, show -1 Tick when health is lost"): a Minion's lost ticks as one callout per pool, "−1 Tick" / "−2 Ticks";
 *  ticks given back read "+1 Tick". Each tick is 1 point of damage in the Minion's record (roundrules.mjs tickBuckets). */
export function tickTexts(texts) {
  return texts.map(t => {
    const m = String(t.text).match(/^([\u2212+])(\d+)( NL)?$/);
    if (!m) return t;
    const n = Number(m[2]);
    return { ...t, text: `${m[1]}${n} ${n === 1 ? "Tick" : "Ticks"}${m[3] ?? ""}` };
  });
}

/** Pure: the callout for a change in Guard (muted steel-blue). */
export function guardTexts(prev, now) {
  const d = (Number(now) || 0) - (Number(prev) || 0);
  if (!d) return [];
  return d < 0
    ? [{ text: `\u2212${-d} Guard`, color: COLORS.guard, kind: "guard", down: true }]
    : [{ text: `+${d} Guard`, color: COLORS.guard, kind: "guard" }];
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

/** Pure (v0.0.934, Lucas: "When a lot of effects are applied at once, they get on top of each other"): the places of a column's lines, oldest first.
 *  Each line is { h (its height), out (how far its own motion has taken it), at (where it was) }. The newest stands at the start; each older one is
 *  pushed at least the two half heights past the one after it, and none ever comes back. So two lines never share a place. */
export function columnPlaces(lines) {
  const at = [];
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i], next = lines[i + 1];
    at[i] = Math.max(l.at ?? 0, l.out ?? 0, next ? at[i + 1] + (l.h + next.h) / 2 : 0);
  }
  return at;
}

/** Pure: the next text to let in, or -1: the numbers first (damage, healing, Guard); an effect's name waits while `max` lines are up. */
export function nextInLine(queue, up, max = timing.max) {
  const i = queue.findIndex(t => t.kind !== "fx");
  return i >= 0 ? i : queue.length && up < max ? 0 : -1;
}

/* ------------------------------------------------------------------ drawing */
const FONT = '"Source Serif 4", Georgia, "Palatino Linotype", serif';
const recent = new Map();
const fresh = (token, text) => { const key = `${token?.id ?? token?.document?.id ?? ""}|${text}`, now = Date.now(); if (now - (recent.get(key) ?? 0) < 350) return false; recent.set(key, now); if (recent.size > 200) for (const [k, t] of recent) if (now - t > 2000) recent.delete(k); return true; };
const isFx = t => t.kind === "fx" || t.kind === "guard";
export const durOf = (t, classic = classicOn()) => (isFx(t) ? (classic ? CLASSIC_FX.dur : timing.fxDur) : t.crit ? timing.critDur : timing.dur);

/** Foundry's own scrolling text: only when ours can't be drawn. */
function spawnPlain(token, t) {
  const anchor = globalThis.CONST?.TEXT_ANCHOR_POINTS?.TOP, bottom = globalThis.CONST?.TEXT_ANCHOR_POINTS?.BOTTOM;
  canvas.interface.createScrollingText(token.center ?? { x: token.x, y: token.y }, t.text, { anchor, direction: t.down ? bottom : anchor, fontSize: 28, fill: t.color, stroke: 0x16110e, strokeThickness: 4, jitter: 0.2 });
}

/** One line of a column: Modern's clean number, or Classic's painted one (classicfx.mjs). */
function makeLine(t, token) {
  const gs = canvas.grid?.size ?? 100, fs = Math.max(18, Math.round(gs * (t.crit ? 0.28 : 0.23)));
  if (classicOn()) return { ...paintedNumber(t, fs), frame: isFx(t) ? (ms, dur) => heldFrame(ms, dur, CLASSIC_FX.rise) : heldFrame, held: true };
  const PT = globalThis.foundry?.canvas?.containers?.PreciseText ?? globalThis.PreciseText ?? globalThis.PIXI.Text;
  const view = new PT(String(t.text ?? ""), { fontFamily: FONT, fontSize: fs, fontWeight: "700", fill: t.color, stroke: 0x16110e, strokeThickness: 4, lineJoin: "round" });
  view.anchor?.set?.(0.5, 0.5);
  return { view, h: Math.round(fs * 1.25), frame: (ms, dur) => { const f = calloutFrame(ms, dur); return { ...f, out: -f.dy }; }, show(f) { view.scale?.set?.(f.scale); }, destroy() { view.destroy(); } };
}
/** The cut, the ring and the jolt on the token, with a damage number (a setting turns them off). */
function hitMark(token, t) {
  if (t.kind === "damage") { playHitSlash(token, { color: t.color, crit: !!t.crit, pool: t.pool }); playSlashHit({ crit: !!t.crit }); }
  else if (t.kind === "heal") playHealSwell();
}
export const renderers = { plain: spawnPlain, line: makeLine, hit: hitMark };

/* v0.0.934: each token has two columns, one going up (gains, damage) and one going down (losses). Every text on the token goes into one of them,
 * whatever sent it (an effect, its Guard and the damage each came on their own, all from the same point). */
const columns = new Map();   // "token id|up" -> { token, down, queue, lines, next }
let running = null;
function stopColumns() {
  if (running) { try { running.ticker.remove(running.step); } catch (e) { /* gone */ } running = null; }
}
export function clearColumns() {
  for (const c of columns.values()) for (const l of c.lines) try { l.view.parent?.removeChild(l.view); l.destroy(); } catch (e) { /* gone with the canvas */ }
  columns.clear();
  stopColumns();
}
/** One step of every column at `now`; `dt` ms since the last. */
export function stepColumns(now, dt) {
  const moving = motionOn();
  for (const [key, c] of columns) {
    c.lines = c.lines.filter(l => {
      if (!l.view.destroyed && now - l.t0 < l.dur) return true;
      try { l.view.parent?.removeChild(l.view); if (!l.view.destroyed) l.destroy(); } catch (e) { /* gone */ }
      return false;
    });
    if (now >= c.next) {
      const i = nextInLine(c.queue, c.lines.length);
      if (i >= 0) {
        const t = c.queue.splice(i, 1)[0];
        c.next = now + timing.stagger;
        if (!c.token.destroyed) {
          try {
            const l = renderers.line(t, c.token);
            c.lines.push({ ...l, t0: now, dur: durOf(t), at: 0, shown: 0 });
            l.view.eventMode = "none";
            addOnTop(l.view, Z.FLOAT);   // v0.0.613 (B2)
          } catch (e) { console.warn("twod12 | floating text", e); try { renderers.plain(c.token, t); } catch (e2) { /* nothing more to try */ } }
          if (style() === "slash") try { renderers.hit(c.token, t); } catch (e) { console.warn("twod12 | the hit", e); }
        }
      }
    }
    if (!c.lines.length && !c.queue.length) { columns.delete(key); continue; }
    if (!c.token.destroyed) {
      const gs = canvas.grid?.size ?? 100, p = c.token.center ?? { x: c.token.x + (c.token.w ?? gs) / 2, y: c.token.y + (c.token.h ?? gs) / 2 };
      c.x = p.x; c.y = p.y + (c.token.h ?? gs) * 0.38 * (c.down ? 1 : -1);
    }
    const frames = c.lines.map(l => (moving ? l.frame(now - l.t0, l.dur) : { scale: 1, out: 0, alpha: 1, part: 0 }));
    const places = columnPlaces(c.lines.map((l, i) => ({ h: l.h, out: frames[i].out, at: l.at })));
    c.lines.forEach((l, i) => {
      l.at = places[i];
      l.shown = l.held || !moving ? l.at : l.shown + (l.at - l.shown) * (1 - Math.exp(-dt / 35));
    });
    c.lines.forEach((l, i) => {
      const above = c.lines[i - 1], room = above ? Math.max(0, Math.min(1, (above.shown - l.shown) / ((above.h + l.h) / 2))) : 1;
      l.show(frames[i]);
      l.view.alpha = frames[i].alpha * (room > 0.98 ? 1 : room * room);   // it comes in as the one before it makes room
      l.view.position.set(c.x, c.y + l.shown * (c.down ? 1 : -1));
    });
  }
  if (!columns.size) stopColumns();
}
function startColumns() {
  const ticker = canvas.app.ticker;
  if (running?.ticker === ticker) return;
  stopColumns();
  let last = performance.now();
  const step = () => { const now = performance.now(); stepColumns(now, Math.min(100, now - last)); last = now; };
  running = { ticker, step };
  ticker.add(step);
}

/** Show texts over a creature's tokens, each token's in its columns. */
export function floatOver(actor, texts) {
  if (!texts?.length || !enabled() || !globalThis.canvas?.interface) return;
  const tokens = (actor?.getActiveTokens?.(true) ?? []).filter(t => t && !t.destroyed && ((t.visible !== false && !t.document?.hidden) || game.user?.isGM));
  if (!tokens.length) return;
  // Default-play micro-audio (rollAnim OFF since v0.0.763) + Guard absorb/gain cues
  const animOff = !setting("rollAnim", false);
  const gEntry = texts.find(t => t.kind === "guard");
  if (gEntry) playRollCue(gEntry.down ? "guardAbsorb" : "guardGain");
  else if (animOff) {
    const dEntry = texts.find(t => t.kind === "damage");
    if (dEntry) playRollCue("dmgTick", { pool: dEntry.pool });
    else if (texts.some(t => t.kind === "heal")) playRollCue("healTick");
  }
  const ours = !!globalThis.PIXI && !!canvas.app?.ticker;
  for (const token of tokens) for (const t of texts) {
    if (t.kind === "fx" && !fresh(token, t.text)) continue;
    if (!ours) { try { renderers.plain(token, t); } catch (e) { console.warn("twod12 | floating text", e); } continue; }
    const key = `${token.id ?? token.document?.id}|${t.down ? "down" : "up"}`;
    let c = columns.get(key);
    if (!c || c.token !== token) { c = { token, down: !!t.down, queue: [], lines: c?.lines ?? [], next: 0 }; columns.set(key, c); }
    c.queue.push(t);
  }
  if (ours && columns.size) startColumns();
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
  game.settings.register(F, "floatText", { name: "Floating numbers over tokens", hint: "Damage, healing and conditions over the token.", scope: "client", config: true, type: Boolean, default: true });
  game.settings.register(F, "floatStyle", {
    name: "Floating numbers: style",
    hint: "With a slash: a cut mark on a hit and its number. Numbers only: no cut mark.",
    scope: "client",
    config: true,
    type: String,
    choices: { slash: "With a slash", plain: "Numbers only" },
    default: "slash"
  });
  silenceCoreText();
  Hooks.on("canvasTearDown", clearColumns);
  Hooks.on("canvasReady", () => { if (classicOn()) preloadNumberIcons(); });
  const has = (changes, path) => foundry.utils.hasProperty?.(changes, path) ?? false;
  Hooks.on("preUpdateActor", (actor, changes, options) => {
    if (has(changes, "system.damage")) options.twod12Prev = foundry.utils.deepClone(actor.system?.damage ?? {});
    if (has(changes, "system.guard")) options.twod12PrevGuard = Number(actor.system?.guard) || 0;
  });
  Hooks.on("updateActor", (actor, changes, options) => {
    const out = [];
    if (options?.twod12Prev && has(changes, "system.damage")) { const d = damageTexts(options.twod12Prev, actor.system?.damage).map(t => (options.twod12Crit && t.kind === "damage" ? { ...t, crit: true, color: COLORS.crit } : t)); out.push(...(actor.system?.isMinion ? tickTexts(d) : d)); }
    if (options?.twod12PrevGuard != null && has(changes, "system.guard")) out.push(...guardTexts(options.twod12PrevGuard, actor.system?.guard));
    if (out.length) floatOver(actor, out);
  });
  Hooks.on("preUpdateActiveEffect", (fx, changes, options) => { if ("name" in (changes ?? {})) options.twod12PrevName = fx.name; });
  Hooks.on("updateActiveEffect", (fx, changes, options) => {
    if (!fx.parent?.getActiveTokens || !("name" in (changes ?? {})) || options?.twod12PrevName == null) return;
    const t = renameText(options.twod12PrevName, fx.name);
    if (t) floatOver(fx.parent, [{ ...t, img: condPic(fx.img) }]);
  });
  Hooks.on("createActiveEffect", fx => { if (fx.parent?.getActiveTokens && !fx.disabled && clean(fx.name)) floatOver(fx.parent, [{ text: `+ ${clean(fx.name)}`, color: COLORS.fx, kind: "fx", img: condPic(fx.img) }]); });
  Hooks.on("deleteActiveEffect", fx => {
    if (!fx.parent?.getActiveTokens || !clean(fx.name)) return;
    // v0.1.41: another copy of it stays (from someone else): nothing ends; only a number that goes down is shown
    const rest = appliesOf([...(fx.parent.effects ?? [])].filter(e => e.id !== fx.id && !e.disabled && sameKey(e) === sameKey(fx)), fx.parent);
    if (rest) { const t = appliesOf([rest, fx], fx.parent) === fx ? renameText(fx.name, rest.name) : null; if (t) floatOver(fx.parent, [{ ...t, img: condPic(fx.img) }]); return; }
    floatOver(fx.parent, [{ text: `\u2212 ${noNumber(fx.name)}`, color: COLORS.fx, kind: "fx", down: true, img: condPic(fx.img) }]);
  });
}
