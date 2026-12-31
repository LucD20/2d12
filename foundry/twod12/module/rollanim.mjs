// Tactical 2d12 roll animation overlay (CoD-inspired HUD, muted twod12 palette):
//   - Watches 2d12 check ChatMessages carrying `flags.twod12.rollAnim`.
//   - Hides the chat card while rolling/tallying so chat doesn't spoil the result.
//   - Projects Dice So Nice 3D dice landing positions to screen space (with a center-screen fallback when DSN is off),
//     detaches each die as it lands, flips exploding 12s to 11 + chains exploding dice, locks/purges Favored/Doomed,
//     merges into the running total, pumps base mod + Boons/Banes via a vertical tactical feed, and tints the final
//     number in twod12's muted tier color (no "Tier X" text stamp).
//   - Click anywhere or press Space to skip; a new roll fast-forwards the current one.

import { TWOD12 } from "./config.mjs";
import { renderTokenPings } from "./triggerfx.mjs";
import { playRollCue } from "./rollaudio.mjs";
import { trace } from "./trace.mjs";
import { classicOn } from "./classicfx.mjs";
import { hudTopAt } from "./hudtop.mjs";
import { recordedFor, quietDice, rollVoice } from "./riffs.mjs";

const F = "twod12";
const SOCKET = "system.twod12";

/** Pure: sum of one die's face chain (each exploding 12 counts as 11 plus the next roll). */
export function chainSum(faces) {
  const list = Array.isArray(faces) ? faces : [];
  let sum = 0;
  for (let i = 0; i < list.length; i++) {
    const f = Number(list[i]) || 0;
    sum += (f === 12 && i < list.length - 1) ? 11 : f;
  }
  return sum;
}

/**
 * Pure: build the serializable `flags.twod12.rollAnim` payload from a `performCheck` result.
 * Guarantees that `keptDiceSum + sum(mods) === chk.total`.
 */
export function buildRollAnim(chk, { title = "", modLabel = "Modifier", dc = undefined, actorUuid = "", targetUuid = "" } = {}) {
  if (!chk || !Array.isArray(chk.d1) || !Array.isArray(chk.d2)) return null;
  const dice = [
    { faces: [...chk.d1], kept: true },
    { faces: [...chk.d2], kept: true }
  ];
  if (Array.isArray(chk.dropped) && chk.dropped.length) {
    dice.splice(1, 0, { faces: [...chk.dropped], kept: false });
  }

  const mods = [];
  const mod = Number(chk.mod) || 0;
  if (mod !== 0) mods.push({ val: mod, label: String(modLabel || "Modifier"), kind: "mod" });

  const adj = Number(chk.adj) || 0;
  if (adj !== 0) mods.push({ val: adj, label: String(chk.adjLabel || "Adjustment"), kind: adj > 0 ? "boon" : "bane" });

  // Expand named Boon/Bane sources up to the effective bo/ba counts so the running tally matches chk.total.
  let boLeft = Math.max(0, Number(chk.bo) || 0);
  let baLeft = Math.max(0, Number(chk.ba) || 0);
  for (const src of (chk.sources ?? [])) {
    const name = String(src?.name || "").trim();
    for (let i = 0; i < (Number(src?.boons) || 0) && boLeft > 0; i++) {
      mods.push({ val: 1, label: name || "Boon", kind: "boon" });
      boLeft--;
    }
    for (let i = 0; i < (Number(src?.banes) || 0) && baLeft > 0; i++) {
      mods.push({ val: -1, label: name || "Bane", kind: "bane" });
      baLeft--;
    }
  }
  while (boLeft > 0) { mods.push({ val: 1, label: "Boon", kind: "boon" }); boLeft--; }
  while (baLeft > 0) { mods.push({ val: -1, label: "Bane", kind: "bane" }); baLeft--; }

  // Safety invariant: keep the running tally mathematically exact with chk.total.
  const diceSum = chainSum(chk.d1) + chainSum(chk.d2);
  const modsSum = mods.reduce((a, m) => a + m.val, 0);
  const total = Number(chk.total);
  if (Number.isFinite(total) && diceSum + modsSum !== total) {
    const diff = total - (diceSum + modsSum);
    mods.push({ val: diff, label: "Modifier", kind: diff > 0 ? "boon" : "bane" });
  }

  const resolvedDc = dc === undefined ? (Number(chk.dc) || null) : (dc == null ? null : Number(dc));
  return {
    title: String(title || ""),
    dc: resolvedDc,
    state: String(chk.state || ""),
    dice,
    mods,
    total: Number.isFinite(total) ? total : diceSum + modsSum,
    tier: resolvedDc ? (Number(chk.tier) || 0) : 0,
    crit: !!chk.crit,
    doubles: !!chk.doubles,
    ...(actorUuid ? { actorUuid: String(actorUuid) } : {}),
    ...(targetUuid ? { targetUuid: String(targetUuid) } : {})
  };
}

/** Pure: build a shared-dice animation payload for multi-target checks (no single DC or per-target boons). */
export function buildSharedRollAnim(shared, { title = "", mod = 0, modLabel = "Modifier" } = {}) {
  const list = shared?.d;
  if (!Array.isArray(list) || list.length < 2) return null;
  const dice = list.map((d, idx) => ({ faces: [...(d.faces ?? [])], kept: idx < 2 || list.length === 2 }));
  const mods = [];
  const m = Number(mod) || 0;
  if (m !== 0) mods.push({ val: m, label: String(modLabel || "Modifier"), kind: "mod" });
  const total = chainSum(dice[0].faces) + chainSum(dice[1].faces) + m;
  return {
    title: String(title || ""),
    dc: null,
    state: "",
    dice: dice.slice(0, 2),
    mods,
    total,
    tier: 0,
    crit: false,
    doubles: false
  };
}

/** Pure: CSS class for the final muted tier color on the total number. */
export function finalTierClass(anim) {
  if (!anim) return "";
  if (anim.crit) return "tier-crit";
  if (anim.tier === 1) return "tier-1";
  if (anim.tier === 2) return "tier-2";
  if (anim.tier === 3) return "tier-3";
  return "";
}

/**
 * Pure: trim a Roll's Die terms to only the Wave 1 initial faces (`expectedInitialFaces`),
 * removing exploding follow-up dice so Dice So Nice rolls only the initial 2d12/3d12 first
 * and lets playRollAnim throw each exploding follow-up die as a second wave after the 12 lands.
 */
export function trimRollToInitialWave(roll, expectedInitialFaces) {
  if (!roll || !Array.isArray(roll.terms) || !Array.isArray(expectedInitialFaces) || !expectedInitialFaces.length) return false;
  const remaining = [...expectedInitialFaces.map(Number)];
  let trimmed = false;
  for (const term of roll.terms) {
    if (!Array.isArray(term?.results)) continue;
    const kept = [];
    for (const res of term.results) {
      const val = Number(res?.result);
      const idx = remaining.indexOf(val);
      if (idx >= 0) {
        remaining.splice(idx, 1);
        kept.push(res);
      } else {
        trimmed = true;
      }
    }
    term.results = kept;
    if (typeof term.number === "number") term.number = kept.length;
  }
  return trimmed;
}

/**
 * Pure: build a serializable Damage Dice Tactical HUD payload (Split Component Tiles + Direct Counter Slam)
 * from damage components `[{ pool, sub, total, dice, formula, label }]`.
 * Groups components by `(pool, sub)` and guarantees `sum(dice faces) + flat === total`.
 */
export function buildDamageAnim(comps, { title = "Damage", actorUuid = "" } = {}) {
  const list = Array.isArray(comps) ? comps.filter(c => (Number(c?.total) || 0) > 0) : [];
  if (!list.length) return null;

  const byKey = new Map();
  for (const c of list) {
    const pool = (c.pool === "M" || c.pool === "R") ? "R" : "V";
    const sub = String(c.sub || "").trim();
    const key = `${pool}|${sub}`;
    let entry = byKey.get(key);
    if (!entry) {
      entry = {
        pool,
        sub,
        subName: TWOD12.subtypes?.[sub] ?? (sub || (pool === "R" ? "Resolve" : "Vigor")),
        color: TWOD12.subtypeColors?.[sub] ?? (pool === "R" ? "#b2c8ed" : "#e0968f"),
        dice: [],
        flat: 0,
        total: 0
      };
      byKey.set(key, entry);
    }

    const compTotal = Math.max(0, Number(c.total) || 0);
    let diceSum = 0;
    const rawDice = Array.isArray(c.dice) ? c.dice : [];
    for (const d of rawDice) {
      if (Array.isArray(d)) {
        const faces = d.map(Number).filter(n => Number.isFinite(n) && n > 0);
        if (faces.length) { entry.dice.push({ faces }); diceSum += faces.reduce((a, b) => a + b, 0); }
      } else if (d && typeof d === "object") {
        const faces = Array.isArray(d.faces)
          ? d.faces.map(Number).filter(n => Number.isFinite(n) && n > 0)
          : (Array.isArray(d.results) ? d.results.map(r => Number(r?.result ?? r)).filter(n => Number.isFinite(n) && n > 0) : []);
        if (faces.length) {
          entry.dice.push({ faces, boom: !!d.exploded || faces.length > 1 });
          diceSum += faces.reduce((a, b) => a + b, 0);
        } else if (Number.isFinite(Number(d.result ?? d.v ?? d.value)) && Number(d.result ?? d.v ?? d.value) > 0) {
          const v = Number(d.result ?? d.v ?? d.value);
          entry.dice.push({ faces: [v], boom: !!d.exploded });
          diceSum += v;
        }
      } else if (Number.isFinite(Number(d)) && Number(d) > 0) {
        const v = Number(d);
        entry.dice.push({ faces: [v] });
        diceSum += v;
      }
    }
    entry.flat += (compTotal - diceSum);
    entry.total += compTotal;
  }

  const components = [...byKey.values()].filter(e => e.total > 0);
  if (!components.length) return null;
  return { title: String(title || "Damage"), components, ...(actorUuid ? { actorUuid: String(actorUuid) } : {}) };
}

/* ------------------------------------------------------------------ runtime (Foundry browser client) */

const pendingMessages = new Set();
const activeWatchers = new Map();
const startedDsn = new Map();
const completedDsnIds = new Set();
const settledDsnPositions = new Map();
let currentRun = null;

const setting = (k, d) => { try { const v = game.settings.get(F, k); return v ?? d; } catch (e) { return d; } };
const reducedMotion = () => { try { return !!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches; } catch (e) { return false; } };
/** A page nobody sees (another tab, a window behind another) draws no frame: an animation would stop halfway, its sounds with it, and Dice So Nice keeps its dice until
 *  the page shows. v0.1.30 (the player's window of the live run, no guitar): such a page has the result alone, at once. */
const unseen = () => !!globalThis.document?.hidden;
const isEnabled = () => !!setting("rollAnim", false) && !reducedMotion() && !unseen();

// v0.0.728 (Lucas on v0.0.727: "The psuhed area from shove shows on the map before the actions iresolves, 'spoiling' it"): what waits for a card's
// roll to be shown (actions.mjs: a Tier's forced movement, Hide's states); a card with no animation, or one already done, resolves at once.
// v0.0.731 (Lucas on v0.0.729: "It did wait a bit, but not fully. It should wait the calculation animation to finish"): it waits for the whole
// animation (its cleanup, a skip or the failsafe), not for the card's reveal (which comes when the tally is complete, the total still on screen)
const runningMessages = new Set(), revealWaiters = new Map();
/**
 * Every Dice So Nice throw of this message has stopped, or ms have passed. Its own wait answers at the first throw that stops (an attack's d12s, while the damage
 * dice added to the same card are still to be thrown), so it is asked again while the message is still being thrown; and it has no limit of its own.
 */
export async function diceLanded(messageId, ms = 15000) {
  const d3 = globalThis.game?.dice3d; if (!messageId || typeof d3?.waitFor3DAnimationByMessageID !== "function") return;
  if (unseen()) ms = Math.min(ms, 4000);   // its own dice wait for the page to show; the others' pages throw theirs in about this time
  let over = false, clock; const late = new Promise(res => { clock = setTimeout(() => { over = true; res(); }, ms); });
  for (let i = 0; i < 12 && !over; i++) {
    await Promise.race([Promise.resolve(d3.waitFor3DAnimationByMessageID(messageId)).catch(() => {}), late]);
    if (!globalThis.game?.messages?.get?.(messageId)?._dice3danimating) break;
  }
  clearTimeout(clock);
}
export function whenRevealed(messageId, ms = 15000) {
  if (!messageId) return Promise.resolve();
  // v0.0.748 (Lucas on v0.0.747: "Effects are being placed before Dice so Nice animations finish"): with the system's animation off, Dice So Nice's
  // own animation of the card is waited for (it answers at once when the card isn't animating)
  if (!runningMessages.has(messageId)) {
    return diceLanded(messageId, ms);
  }
  return Promise.race([new Promise(res => { const l = revealWaiters.get(messageId) ?? []; l.push(res); revealWaiters.set(messageId, l); }), new Promise(res => setTimeout(res, ms))]);
}
function finishMessage(messageId) {
  if (!messageId) return;
  runningMessages.delete(messageId);
  for (const res of revealWaiters.get(messageId) ?? []) res();
  revealWaiters.delete(messageId);
}
function revealMessage(messageId) {
  if (!messageId) return;
  pendingMessages.delete(messageId);
  try {
    const nodes = document.querySelectorAll(`.chat-message[data-message-id="${CSS.escape(messageId)}"], li.message[data-message-id="${CSS.escape(messageId)}"]`);
    for (const el of nodes) el.classList.remove("twod12-anim-pending");
    const log = document.querySelector("#chat-log, .chat-log");
    if (log && log.scrollHeight - log.scrollTop - log.clientHeight < 220) {
      log.scrollTop = log.scrollHeight;
    }
  } catch (e) { /* no DOM */ }
}

/** Locate the active Dice So Nice box/renderer object across v5 and v6. */
function dsnBox() {
  const d3 = globalThis.game?.dice3d;
  if (!d3) return null;
  if (d3.box) return d3.box;
  if (d3.diceBox) return d3.diceBox;
  if (d3._box) return d3._box;
  for (const k of Object.keys(d3)) {
    const v = d3[k];
    if (v && typeof v === "object" && (v.scene || v.diceList || v.camera)) return v;
  }
  return null;
}

/** Collect active/resting Dice So Nice 3D die meshes across DSN v5 and v6 internals. */
function allDiceMeshes() {
  const out = [];
  const seen = new Set();
  const add = (m) => { if (m && typeof m === "object" && !seen.has(m)) { seen.add(m); out.push(m); } };
  const addIter = (col) => {
    if (!col) return;
    if (Array.isArray(col) || col instanceof Set) { for (const m of col) add(m?.mesh ?? m?.dicemesh ?? m); }
    else if (col instanceof Map) { for (const m of col.values()) add(m?.mesh ?? m?.dicemesh ?? m); }
  };
  const d3 = globalThis.game?.dice3d;
  const box = dsnBox();
  const te = box?.throwEngine;
  for (const col of [te?.diceList, te?.deadDiceList, box?.diceList, box?.meshList, box?.dice, box?.meshes, d3?.diceList]) {
    addIter(col);
  }
  const scene = box?.diceScene?.scene ?? box?.scene;
  if (!out.length && scene) {
    const visit = (ch) => {
      if (!ch || ch.isLight || ch.isCamera || ch.visible === false) return;
      if (/Light$|Camera$|Plane/i.test(ch.type ?? "")) return;
      const gType = ch.geometry?.type ?? "";
      if (ch.diceObject || ch.result != null || ch.resultReason != null || ch.dsnDie || ch.userData?.result != null
        || (ch.isMesh && gType && !/Plane|Sky/i.test(gType) && !ch.material?.isShadowMaterial)) {
        add(ch);
      }
    };
    if (typeof scene.traverse === "function") scene.traverse(visit);
    else if (Array.isArray(scene.children)) for (const ch of scene.children) visit(ch);
  }
  return out;
}

/** Project a Dice So Nice 3D mesh's world position into viewport pixel coordinates. */
function projectMeshToScreen(mesh) {
  try {
    if (!mesh) return null;
    // Official Dice So Nice v6 API: returns { x, y } in CSS viewport pixels
    if (typeof game.dice3d?.getScreenPosition === "function") {
      const pos = game.dice3d.getScreenPosition(mesh);
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) return { x: pos.x, y: pos.y };
    }
    const box = dsnBox();
    const ds = box?.diceScene ?? box;
    const cam = ds?.camera;
    const canvas = ds?.renderer?.domElement ?? document.querySelector("#dice-box-canvas, canvas.dice-so-nice");
    if (!mesh?.position || !cam || !canvas) return null;
    if (typeof cam.updateMatrixWorld === "function") cam.updateMatrixWorld();
    const v = typeof mesh.getWorldPosition === "function" ? mesh.getWorldPosition(mesh.position.clone()) : mesh.position.clone();
    v.project(cam);
    const rect = canvas.getBoundingClientRect();
    const x = rect.left + (v.x * 0.5 + 0.5) * rect.width;
    const y = rect.top + (-v.y * 0.5 + 0.5) * rect.height;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x, y };
  } catch (e) {
    return null;
  }
}

/** Read the rolled face value of a Dice So Nice die mesh, if available. */
function meshFaceValue(mesh) {
  const candidates = [mesh?.resultReason, mesh?.result?.value, mesh?.result, mesh?.dices?.result, mesh?.userData?.result, mesh?.dsnDie?.result, mesh?.diceObject?.result];
  for (const v of candidates) {
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return null;
}

/** Measure the live bottom HUD height so the tally bar always floats cleanly above it. */
function computeAnchorBottom() {
  try {
    let highestTop = window.innerHeight;
    const els = document.querySelectorAll(".twod12-hud:not([hidden]), #twod12-hud:not([hidden]), #hotbar");
    for (const el of els) {
      const r = el.getBoundingClientRect();
      const top = el.id === "hotbar" ? r.top : hudTopAt(r, window.innerWidth / 2 - 200, window.innerWidth / 2 + 200);   // v0.0.990: the glance, where it reaches the middle
      if (r.height > 0 && r.width > 0 && top > 120 && top < highestTop) {
        highestTop = top;
      }
    }
    if (highestTop < window.innerHeight) {
      return Math.max(140, Math.round(window.innerHeight - highestTop + 22));
    }
  } catch (e) { /* no DOM */ }
  return 180;
}

function centerFallbackPoint() {
  return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.42 };
}

function ensureLayer() {
  let root = document.getElementById("twod12-rollanim-layer");
  if (!root) {
    root = document.createElement("div");
    root.id = "twod12-rollanim-layer";
    root.className = "twod12-rollanim-layer";
    document.body.appendChild(root);
  }
  return root;
}

function spawnGlowRing(x, y, exploding = false) {
  const layer = ensureLayer();
  const ring = document.createElement("div");
  ring.className = `ra-glow-ring${exploding ? " explode" : ""}`;
  ring.style.left = `${x}px`;
  ring.style.top = `${y}px`;
  layer.appendChild(ring);
  setTimeout(() => ring.remove(), 420);
}

function spawnFlyingNumber(fromPt, toRect, text, run) {
  if (run.skip) return Promise.resolve();
  const layer = ensureLayer();
  const el = document.createElement("div");
  el.className = "ra-flying-num";
  el.textContent = String(text);
  el.style.left = `${fromPt.x}px`;
  el.style.top = `${fromPt.y}px`;
  el.style.transform = "translate(-50%, -50%) scale(1.15)";
  layer.appendChild(el);

  const dx = (toRect.left + toRect.width / 2) - fromPt.x;
  const dy = (toRect.top + toRect.height / 2) - fromPt.y;
  const dur = 240;

  return new Promise((resolve) => {
    const start = performance.now();
    setTimeout(() => { el.remove(); resolve(); }, dur + 400);   // a page hidden halfway draws no frame
    function frame(now) {
      if (run.skip || run.cancelled) { el.remove(); return resolve(); }
      const p0 = Math.min(1, (now - start) / dur), p = classicOn() && p0 < 1 ? Math.floor(p0 * 4) / 4 : p0;   // v0.0.934: Classic: 4 held places, no glide
      const ease = 1 - Math.pow(1 - p, 3);
      const arc = Math.sin(p * Math.PI) * -20;
      el.style.transform = `translate(calc(-50% + ${dx * ease}px), calc(-50% + ${dy * ease + arc}px)) scale(${1.15 - 0.15 * p})`;
      if (p < 1) requestAnimationFrame(frame);
      else { el.remove(); resolve(); }
    }
    requestAnimationFrame(frame);
  });
}

function waitUntil(pred, maxWaitMs) {
  if (pred()) return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(tm);
      clearInterval(iv);
      resolve();
    };
    const tm = setTimeout(finish, Math.max(0, maxWaitMs));
    const iv = setInterval(() => { if (pred()) finish(); }, 35);
  });
}

function sleep(ms, run) {
  return waitUntil(() => run.skip || run.cancelled, ms);
}

/**
 * Play the Tactical HUD roll animation for a ChatMessage.
 * `waitForDsn`: when true, watches `game.dice3d.box.diceList` so each die detaches as it settles on the 3D table.
 */
async function playRollAnim(anim, messageId, { waitForDsn = false, sequentialExplode = false, useRestingMeshes = false } = {}) {
  if (typeof globalThis.document === "undefined") return;
  // Fast-forward any previous active run so rolls never pile up
  if (currentRun) {
    currentRun.skip = true;
    currentRun.cancelled = true;
    revealMessage(currentRun.messageId);
    finishMessage(currentRun.messageId);
  }

  const layer = ensureLayer();
  layer.innerHTML = "";

  const alreadyDone = !!(messageId && completedDsnIds.has(messageId));
  const run = { messageId, skip: false, cancelled: false, dsnComplete: !waitForDsn || alreadyDone, sequentialExplode: !!sequentialExplode };
  currentRun = run;
  const snd = rollVoice(anim, messageId ? game.messages?.get?.(messageId) : null);
  if (waitForDsn && messageId && !run.dsnComplete) {
    activeWatchers.set(messageId, () => { run.dsnComplete = true; });
  }

  // Allow clicking anywhere or pressing Space to skip
  const onSkipClick = () => { run.skip = true; };
  const onSkipKey = (e) => {
    if (e.code === "Space" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? "")) {
      run.skip = true;
    }
  };
  window.addEventListener("pointerdown", onSkipClick, { capture: true });
  window.addEventListener("keydown", onSkipKey, { capture: true });

  // Build bottom-center Tactical HUD bar (dynamically positioned above the live action HUD)
  const anchor = document.createElement("div");
  anchor.className = "ra-anchor";
  anchor.style.bottom = `${computeAnchorBottom()}px`;

  if (anim.state) {
    const tag = document.createElement("div");
    tag.className = `ra-state-tag ${anim.state}`;
    tag.textContent = anim.state === "favored" ? "Favored: keep the 2 highest" : "Doomed: keep the 2 lowest";
    anchor.appendChild(tag);
  }

  const boonFeed = document.createElement("div");
  boonFeed.className = "ra-boon-feed";
  anchor.appendChild(boonFeed);

  const shell = document.createElement("div");
  shell.className = "ra-shell";

  const exprRow = document.createElement("div");
  exprRow.className = "ra-expr";
  shell.appendChild(exprRow);

  let dcPill = null;
  if (anim.dc != null) {
    dcPill = document.createElement("div");
    dcPill.className = "ra-dc";
    dcPill.innerHTML = `<span>DC</span><b>${anim.dc}</b>`;
    shell.appendChild(dcPill);
  }

  anchor.appendChild(shell);
  layer.appendChild(anchor);

  const pulseShell = (crit = false) => {
    shell.classList.remove("pop", "crit-pop");
    void shell.offsetWidth;
    shell.classList.add(crit ? "crit-pop" : "pop");
  };

  // Pre-create slots for the dice so a second-slot die landing first reveals '+' right before it
  const isThree = anim.dice.length >= 3;
  const slotNames = isThree ? ["left", "mid", "right"] : ["left", "right"];
  const slots = {};
  const plusEl = document.createElement("span");
  plusEl.className = "ra-plus";
  plusEl.textContent = "+";
  plusEl.style.display = "none";

  const leftSlot = document.createElement("span"); leftSlot.className = "ra-slot";
  const midSlot = document.createElement("span"); midSlot.className = "ra-slot";
  const rightSlot = document.createElement("span"); rightSlot.className = "ra-slot";

  exprRow.appendChild(leftSlot);
  if (isThree) exprRow.appendChild(midSlot);
  exprRow.appendChild(plusEl);
  exprRow.appendChild(rightSlot);
  slots.left = leftSlot; slots.mid = midSlot; slots.right = rightSlot;

  // Snapshot meshes already on the table before this throw so we only track this roll's dice
  const preExistingMeshes = new WeakSet();
  if (waitForDsn) {
    for (const m of allDiceMeshes()) preExistingMeshes.add(m);
  }
  const claimedMeshes = new WeakSet();
  const claimedSnap = new Set();

  function findRestingMesh(expectedFace) {
    const snap = messageId ? settledDsnPositions.get(messageId) : null;
    if (Array.isArray(snap) && snap.length) {
      let pick = snap.find((e, i) => !claimedSnap.has(i) && e.face === expectedFace);
      let pickIdx = pick ? snap.indexOf(pick) : -1;
      if (pickIdx < 0) pickIdx = snap.findIndex((_, i) => !claimedSnap.has(i));
      if (pickIdx >= 0) {
        claimedSnap.add(pickIdx);
        return snap[pickIdx].pt;
      }
    }
    const list = allDiceMeshes().reverse();
    if (!list.length) return centerFallbackPoint();
    const passes = [
      m => !preExistingMeshes.has(m) && meshFaceValue(m) === expectedFace,
      m => meshFaceValue(m) === expectedFace,
      m => !preExistingMeshes.has(m),
      () => true
    ];
    for (const pred of passes) {
      for (const mesh of list) {
        if (!mesh || claimedMeshes.has(mesh)) continue;
        if (!pred(mesh)) continue;
        const pt = projectMeshToScreen(mesh);
        if (pt) {
          claimedMeshes.add(mesh);
          return pt;
        }
      }
    }
    const box = dsnBox();
    trace("rollanim", { op: "fallbackCenter", face: expectedFace, meshes: list.length, hasGetPos: typeof globalThis.game?.dice3d?.getScreenPosition === "function", d3Keys: Object.keys(globalThis.game?.dice3d ?? {}).slice(0, 12).join(","), boxKeys: Object.keys(box ?? {}).slice(0, 12).join(",") });
    return centerFallbackPoint();
  }

  function waitForDsnFinish(maxWaitMs = 10000) {
    if (!waitForDsn) return Promise.resolve();
    return waitUntil(() => run.dsnComplete || run.skip || run.cancelled || unseen(), maxWaitMs);
  }

  // Wait for Dice So Nice to finish rolling completely before ANY number detaches
  await waitForDsnFinish(10000);
  if (run.cancelled) { cleanup(); return; }

  // Launch staggered glow -> detach -> float tasks from the resting 3D dice!
  const dieChipMap = new Map();
  let landedCount = 0;

  const dieTasks = anim.dice.map((die, idx) => (async () => {
    const slotKey = slotNames[idx] ?? "right";
    const slotEl = slots[slotKey];
    const faces = die.faces ?? [];
    if (!faces.length) return;

    await sleep((waitForDsn || useRestingMeshes) ? idx * 95 : 140 + idx * 170, run);
    if (run.cancelled) return;

    const firstPt = (waitForDsn || useRestingMeshes) ? findRestingMesh(faces[0]) : centerFallbackPoint();

    const isExploding = faces.length > 1;
    if (!run.skip) {
      spawnGlowRing(firstPt.x, firstPt.y, isExploding);
      snd.cue("detach");
    }
    await sleep(110, run);
    if (run.cancelled) return;

    const toRect = slotEl.getBoundingClientRect();
    await spawnFlyingNumber(firstPt, toRect, faces[0], run);
    if (run.cancelled) return;

    landedCount++;
    if (!isThree && (slotKey === "right" || landedCount >= 2)) {
      plusEl.style.display = "inline";
    }

    const chip = document.createElement("span");
    chip.className = "ra-num";
    chip.textContent = String(faces[0]);
    slotEl.appendChild(chip);
    dieChipMap.set(idx, chip);
    pulseShell(false);

    // Exploding 12: flip 12 -> 11, then throw & await each exploding follow-up die as a second wave on DSN!
    if (isExploding) {
      await sleep(170, run);
      if (run.cancelled) return;
      chip.classList.add("chain", "flip-11");
      chip.textContent = "11";
      if (!run.skip) snd.cue("explode");

      for (let k = 1; k < faces.length; k++) {
        let threwWave = false;
        if (run.sequentialExplode && waitForDsn && !run.skip && globalThis.game?.dice3d?.showForRoll) {
          try {
            for (const m of allDiceMeshes()) preExistingMeshes.add(m);
            const DieTerm = foundry.dice?.terms?.Die;
            if (DieTerm && typeof Roll?.fromTerms === "function") {
              const dt = new DieTerm({ faces: 12, number: 1, results: [{ result: faces[k], active: true }] });
              dt._evaluated = true;
              const waveRoll = Roll.fromTerms([dt]);
              waveRoll._evaluated = true;
              waveRoll._total = faces[k];
              threwWave = true;
              await game.dice3d.showForRoll(waveRoll, game.user, false).catch(() => {});
            }
          } catch (e) { /* fallback to normal wait */ }
        }
        if (!threwWave) await sleep(220, run);
        if (run.cancelled) return;

        const bonusPt = (waitForDsn || useRestingMeshes) ? findRestingMesh(faces[k]) : centerFallbackPoint();
        const moreBoom = faces[k] === 12 && k < faces.length - 1;
        if (!run.skip) {
          spawnGlowRing(bonusPt.x, bonusPt.y, moreBoom);
          snd.cue(moreBoom ? "explode" : "detach");
        }
        await sleep(90, run);
        if (run.cancelled) return;

        // v0.0.715 (C3): fly toward the slot's right edge first, then append "+" and the landed chip together
        const sRect = slotEl.getBoundingClientRect();
        await spawnFlyingNumber(bonusPt, { left: sRect.right + 18, top: sRect.top, width: 30, height: sRect.height }, faces[k], run);
        if (run.cancelled) return;

        const cPlus = document.createElement("span");
        cPlus.className = "ra-plus small";
        cPlus.textContent = "+";
        slotEl.appendChild(cPlus);

        const cChip = document.createElement("span");
        cChip.className = "ra-num chain";
        cChip.textContent = String(moreBoom ? 11 : faces[k]);
        slotEl.appendChild(cChip);
        pulseShell(false);
      }
    }
  })());

  await Promise.all(dieTasks);
  activeWatchers.delete(messageId);
  if (run.cancelled) { cleanup(); return; }

  // High-impact tactical Favored / Doomed lock-on & slash purge
  const droppedIdx = anim.dice.findIndex(d => d.kept === false);
  if (droppedIdx >= 0) {
    const sweep = document.createElement("div");
    sweep.className = `ra-scan ${anim.state}`;
    shell.appendChild(sweep);
    await sleep(200, run);
    if (run.cancelled) { cleanup(); return; }
    sweep.remove();

    anim.dice.forEach((d, idx) => {
      const chip = dieChipMap.get(idx);
      if (!chip) return;
      if (d.kept === false) chip.classList.add("rejected");
      else chip.classList.add("locked-keep", anim.state);
    });
    if (!run.skip) snd.cue("lock");
    pulseShell(false);
    await sleep(420, run);
    if (run.cancelled) { cleanup(); return; }

    midSlot.remove();
    plusEl.style.display = "inline";
    await sleep(140, run);
    if (run.cancelled) { cleanup(); return; }
  } else {
    plusEl.style.display = "inline";
  }

  // Merge kept dice into running total
  await sleep(190, run);
  if (run.cancelled) { cleanup(); return; }

  let running = anim.dice.filter(d => d.kept !== false).reduce((a, d) => a + chainSum(d.faces), 0);
  exprRow.innerHTML = "";
  const totalChip = document.createElement("span");
  totalChip.className = "ra-num total";
  totalChip.textContent = String(running);
  const updateDc = () => {
    if (dcPill && anim.dc != null) dcPill.classList.toggle("beaten", running >= anim.dc);
  };
  updateDc();
  exprRow.appendChild(totalChip);
  if (!run.skip) snd.cue("merge");
  pulseShell(false);

  // Pump base modifier + Boons + Banes via CoD killstreak feed
  let boonStep = 0;
  for (const m of (anim.mods ?? [])) {
    await sleep(230, run);
    if (run.cancelled) { cleanup(); return; }
    const sign = m.val >= 0 ? "+" : "\u2212";
    const text = `${sign}${Math.abs(m.val)}  ${m.label}`;

    if (!run.skip) {
      const toast = document.createElement("div");
      toast.className = `ra-boon ${m.kind || "mod"}`;
      toast.textContent = text;
      boonFeed.appendChild(toast);
      setTimeout(() => toast.remove(), 1000);
      snd.cue(m.val < 0 ? "bane" : "boon", { step: m.val >= 0 ? boonStep++ : 0 });
      if ((m.kind === "boon" || m.kind === "bane") && (anim.actorUuid || anim.targetUuid)) {
        const pings = [anim.targetUuid, anim.actorUuid].filter(Boolean);
        const tether = anim.actorUuid && anim.targetUuid ? [anim.actorUuid, anim.targetUuid] : null;
        renderTokenPings({ pingUuids: pings, tether, kind: m.kind });
      }
    }

    running += m.val;
    totalChip.textContent = String(running);
    updateDc();
    pulseShell(false);
  }

  // Final settle: apply muted 2d12 tier color (no "Tier X" text stamp!)
  await sleep(160, run);
  if (run.cancelled) { cleanup(); return; }

  totalChip.textContent = String(anim.total);
  const tCls = finalTierClass(anim);
  if (tCls) totalChip.classList.add(tCls);
  if (dcPill && anim.dc != null) dcPill.classList.toggle("beaten", anim.total >= anim.dc);
  const rings = run.skip ? 0 : snd.result({ tier: anim.tier, crit: !!anim.crit });   // v0.0.935 (riffs.mjs): a recorded set has a sound for each Tier; steel only a Critical
  pulseShell(!!anim.crit);

  // Reveal the chat card now that the tally is complete
  revealMessage(messageId);

  // Hold briefly so the player can read the final colored total, then fade out cleanly
  await sleep(1250, run);
  if (rings > 1250 && !run.cancelled) {   // the bar stays until the riff has rung out; what waits for the roll (its Effects) does not
    finishMessage(messageId);
    await sleep(rings - 1250, run);
  }
  if (!run.cancelled) {
    anchor.classList.add("fade-out");
    await sleep(260, run);
    if (!run.cancelled && currentRun === run) {
      layer.innerHTML = "";
      currentRun = null;
    }
  }
  cleanup();

  function cleanup() {
    window.removeEventListener("pointerdown", onSkipClick, { capture: true });
    window.removeEventListener("keydown", onSkipKey, { capture: true });
    if (messageId) activeWatchers.delete(messageId);
    if (currentRun === run) currentRun = null;
    revealMessage(messageId);
    finishMessage(messageId);
  }
}

/**
 * Play the fast Damage Dice Tactical HUD (Direct Counter Slam + Split Component Tiles).
 * Each (pool, subtype) gets its own compact tile; landed dice slam directly into its live counter.
 */
async function playDamageAnim(dmgAnim, { waitForDsn = false, messageId = null, useRestingMeshes = false } = {}) {
  if (typeof globalThis.document === "undefined" || !dmgAnim?.components?.length || !isEnabled()) return;
  if (currentRun) {
    currentRun.skip = true;
    currentRun.cancelled = true;
    revealMessage(currentRun.messageId);
    finishMessage(currentRun.messageId);
  }

  const layer = ensureLayer();
  layer.innerHTML = "";

  const alreadyDone = !!(messageId && completedDsnIds.has(messageId));
  const run = { messageId, skip: false, cancelled: false, dsnComplete: !waitForDsn || alreadyDone };
  currentRun = run;
  const snd = rollVoice(dmgAnim, messageId ? game.messages?.get?.(messageId) : null);
  if (waitForDsn && messageId && !run.dsnComplete) {
    activeWatchers.set(messageId, () => { run.dsnComplete = true; });
  }

  const onSkipClick = () => { run.skip = true; };
  const onSkipKey = (e) => {
    if (e.code === "Space" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? "")) run.skip = true;
  };
  window.addEventListener("pointerdown", onSkipClick, { capture: true });
  window.addEventListener("keydown", onSkipKey, { capture: true });

  const anchor = document.createElement("div");
  anchor.className = "ra-anchor";
  anchor.style.bottom = `${computeAnchorBottom()}px`;

  if (dmgAnim.title) {
    const tag = document.createElement("div");
    tag.className = "ra-state-tag dmg";
    tag.textContent = dmgAnim.title;
    anchor.appendChild(tag);
  }

  const modFeed = document.createElement("div");
  modFeed.className = "ra-mod-feed";
  anchor.appendChild(modFeed);

  const row = document.createElement("div");
  row.className = "ra-dmg-row";

  const tiles = dmgAnim.components.map((c) => {
    const tile = document.createElement("div");
    tile.className = "ra-dmg-tile";
    tile.style.setProperty("--dc-d", c.color || "#efe6d5");
    if (TWOD12.subtypeInk?.[c.sub]) tile.style.setProperty("--dc-l", TWOD12.subtypeInk[c.sub]);   // v0.0.934: the light theme's own ink (Slash was pale grey on cream)

    const head = document.createElement("div");
    head.className = "ra-dmg-head";
    head.innerHTML = `<i class="dti dti-${c.pool === "R" ? "r" : "v"}" aria-hidden="true"></i><span>${c.subName}</span>`;

    const num = document.createElement("div");
    num.className = "ra-dmg-num";
    num.textContent = c.dice.length ? "0" : String(c.total);

    tile.appendChild(head);
    tile.appendChild(num);
    row.appendChild(tile);
    return { ...c, tile, num, running: c.dice.length ? 0 : c.total };
  });

  anchor.appendChild(row);
  layer.appendChild(anchor);

  const preExistingMeshes = new WeakSet();
  if (waitForDsn) {
    for (const m of allDiceMeshes()) preExistingMeshes.add(m);
  }
  const claimedMeshes = new WeakSet();
  const claimedSnap = new Set();

  function findResting(expectedFace) {
    const snap = messageId ? settledDsnPositions.get(messageId) : null;
    if (Array.isArray(snap) && snap.length) {
      let pickIdx = snap.findIndex((e, i) => !claimedSnap.has(i) && e.face === expectedFace);
      if (pickIdx < 0) pickIdx = snap.findIndex((_, i) => !claimedSnap.has(i));
      if (pickIdx >= 0) {
        claimedSnap.add(pickIdx);
        return snap[pickIdx].pt;
      }
    }
    const list = allDiceMeshes().reverse();
    if (!list.length) return centerFallbackPoint();
    const passes = [
      m => !preExistingMeshes.has(m) && meshFaceValue(m) === expectedFace,
      m => meshFaceValue(m) === expectedFace,
      m => !preExistingMeshes.has(m),
      () => true
    ];
    for (const pred of passes) {
      for (const mesh of list) {
        if (!mesh || claimedMeshes.has(mesh)) continue;
        if (!pred(mesh)) continue;
        const pt = projectMeshToScreen(mesh);
        if (pt) {
          claimedMeshes.add(mesh);
          return pt;
        }
      }
    }
    return centerFallbackPoint();
  }

  if (waitForDsn && !run.dsnComplete && !run.skip && !run.cancelled) {
    await waitUntil(() => run.dsnComplete || run.skip || run.cancelled || unseen(), 9000);
  }
  if (run.cancelled) {
    window.removeEventListener("pointerdown", onSkipClick, { capture: true });
    window.removeEventListener("keydown", onSkipKey, { capture: true });
    if (messageId) activeWatchers.delete(messageId);
    if (currentRun === run) currentRun = null;
    revealMessage(messageId);
    finishMessage(messageId);
    return;
  }

  const pulseTile = (t, boom = false) => {
    t.tile.classList.remove("pop", "boom");
    t.num.classList.remove("slam");
    void t.tile.offsetWidth;
    t.tile.classList.add(boom ? "boom" : "pop");
    t.num.classList.add("slam");
  };

  let dieOrder = 0;
  const tasks = [];
  for (const t of tiles) {
    for (const d of (t.dice ?? [])) {
      const myIdx = dieOrder++;
      tasks.push((async () => {
        const faces = d.faces ?? [];
        for (let k = 0; k < faces.length; k++) {
          const val = faces[k];
          const isBoom = d.boom || k > 0 || faces.length > 1;
          await sleep((waitForDsn || useRestingMeshes) ? myIdx * 80 + k * 140 : 110 + myIdx * 95 + k * 150, run);
          if (run.cancelled) return;
          const pt = (waitForDsn || useRestingMeshes) ? findResting(val) : centerFallbackPoint();
          if (run.cancelled) return;
          if (!run.skip) spawnGlowRing(pt.x, pt.y, isBoom);
          await sleep(70, run);
          if (run.cancelled) return;
          const toRect = t.num.getBoundingClientRect();
          await spawnFlyingNumber(pt, toRect, val, run);
          if (run.cancelled) return;
          t.running += val;
          t.num.textContent = String(t.running);
          if (!run.skip) snd.cue(isBoom ? "dmgExplode" : "dmgTick", { step: myIdx + k, pool: t.pool });
          pulseTile(t, isBoom);
        }
      })());
    }
  }

  await Promise.all(tasks);
  if (run.cancelled) { cleanup(); return; }

  // Apply flat modifiers per tile cleanly
  for (const t of tiles) {
    if (!t.flat || !t.dice.length) continue;
    await sleep(140, run);
    if (run.cancelled) { cleanup(); return; }
    if (!run.skip) {
      const toast = document.createElement("div");
      toast.className = "ra-mod-toast";
      toast.textContent = `${t.flat > 0 ? "+" : "\u2212"}${Math.abs(t.flat)} ${t.subName}`;
      modFeed.appendChild(toast);
      setTimeout(() => toast.remove(), 800);
      snd.cue("dmgTick", { step: 0, pool: t.pool });
    }
    t.running += t.flat;
    t.num.textContent = String(t.total);
    pulseTile(t, false);
  }

  // Ensure exact totals
  for (const t of tiles) t.num.textContent = String(t.total);
  if (!run.skip && tiles.length) snd.cue("dmgTotal");

  await sleep(1100, run);
  if (!run.cancelled) {
    anchor.classList.add("fade-out");
    await sleep(240, run);
    if (!run.cancelled && currentRun === run) {
      layer.innerHTML = "";
      currentRun = null;
    }
  }
  cleanup();

  function cleanup() {
    window.removeEventListener("pointerdown", onSkipClick, { capture: true });
    window.removeEventListener("keydown", onSkipKey, { capture: true });
    if (messageId) activeWatchers.delete(messageId);
    if (currentRun === run) currentRun = null;
    revealMessage(messageId);
    finishMessage(messageId);
  }
}

/** v0.0.935: with the roll animation off, this player's recorded set plays only the result (steel keeps its one cue, on the message). */
function riffOnly(anim, dmgAnim, msg = null) {
  if (!recordedFor(anim ?? dmgAnim, msg)) return;
  const snd = rollVoice(anim ?? dmgAnim, msg);
  if (anim) snd.result({ tier: anim.tier, crit: !!anim.crit });
  else snd.cue("dmgTotal");
}

/** Play a 2d12 check animation locally and broadcast to other clients (called after showDice finishes). */
export function emitRollAnim(anim, { blind = false } = {}) {
  if (!anim) return Promise.resolve();
  const hasDsn = !!(globalThis.game?.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()));
  let done = Promise.resolve();
  if (isEnabled() && (!blind || globalThis.game?.user?.isGM)) {
    done = Promise.resolve(playRollAnim(anim, null, { waitForDsn: false, useRestingMeshes: hasDsn })).catch(() => {});
  } else if (!isEnabled() && (!blind || globalThis.game?.user?.isGM)) riffOnly(anim, null);
  try {
    globalThis.game?.socket?.emit?.(SOCKET, { type: "rollAnim", anim, blind: !!blind });
  } catch (e) { /* no socket */ }
  return Promise.race([done, new Promise(res => setTimeout(res, 15000))]);   // v0.0.748: what waits for the animation can await it
}

/** Play a Damage Dice Tactical HUD animation locally and broadcast to other clients (called after showForRoll finishes). */
export function emitDamageAnim(dmgAnim) {
  if (!dmgAnim?.components?.length) return Promise.resolve();
  const hasDsn = !!(globalThis.game?.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()));
  try {
    globalThis.game?.socket?.emit?.(SOCKET, { type: "damageAnim", dmgAnim });
  } catch (e) { /* no socket */ }
  if (isEnabled()) {
    return playDamageAnim(dmgAnim, { waitForDsn: false, useRestingMeshes: hasDsn });
  }
  riffOnly(null, dmgAnim);
  return Promise.resolve();
}

/** Register Foundry, Dice So Nice, and socket hooks for 2d12 check & damage roll animations. */
export function registerRollAnim() {
  if (typeof globalThis.Hooks?.on !== "function") return;

  Hooks.once("ready", () => {
    try {
      game.socket?.on?.(SOCKET, (data) => {
        if (!isEnabled()) {
          if (data?.type === "rollAnim" && data.anim && (!data.blind || game.user?.isGM)) riffOnly(data.anim, null);
          else if (data?.type === "damageAnim" && data.dmgAnim) riffOnly(null, data.dmgAnim);
          return;
        }
        const hasDsn = !!(game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()));
        if (data?.type === "rollAnim" && data.anim) {
          if (data.blind && !game.user?.isGM) return;
          playRollAnim(data.anim, null, { waitForDsn: false, useRestingMeshes: hasDsn });
        } else if (data?.type === "damageAnim" && data.dmgAnim) {
          playDamageAnim(data.dmgAnim, { waitForDsn: false, useRestingMeshes: hasDsn });
        }
      });
    } catch (e) { /* no socket */ }
  });

  // Hide pending chat cards on render until their roll animation finishes
  Hooks.on("renderChatMessageHTML", (msg, html) => {
    if (pendingMessages.has(msg?.id)) html?.classList?.add("twod12-anim-pending");
  });

  // Trigger animation when a new 2d12 check or standalone damage message is created
  Hooks.on("createChatMessage", (msg) => {
    quietDice(msg);   // v0.1.25: Foundry's own dice sound, for a player who turned the sounds off or picked a recorded set
    const anim = msg?.flags?.[F]?.rollAnim;
    const dmgAnim = !anim ? msg?.flags?.[F]?.dmgAnim : null;
    if (!anim && !dmgAnim) return;
    if (msg.visible === false || (msg.blind && !game.user?.isGM)) return;
    if (!isEnabled()) {
      if (recordedFor(anim ?? dmgAnim, msg)) {   // the result's riff alone, once the 3D dice have landed
        const d3 = !unseen() && msg.rolls?.length && (typeof game.dice3d?.isEnabled !== "function" || game.dice3d.isEnabled());
        Promise.resolve(d3 ? diceLanded(msg.id) : null).then(() => riffOnly(anim, dmgAnim, msg));
      } else if (anim) playRollCue(anim.crit ? "crit" : "detach");
      return;
    }

    const id = msg.id;
    pendingMessages.add(id);
    runningMessages.add(id);
    // Failsafe so a chat card can never remain hidden
    setTimeout(() => { revealMessage(id); finishMessage(id); }, 14000);

    const hasDsn = !!(game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()) && msg.rolls?.length);
    if (!hasDsn) {
      if (anim) playRollAnim(anim, id, { waitForDsn: false });
      else playDamageAnim(dmgAnim, { waitForDsn: false, messageId: id });
      return;
    }

    // Wait for diceSoNiceRollStart; if DSN doesn't fire (e.g. client turned off 3D dice), fall back cleanly.
    let started = false;
    const startWithDsn = (context) => {
      if (started) return;
      started = true;
      if (anim) {
        let sequentialExplode = false;
        if (anim.dice?.some(d => (d.faces?.length ?? 0) > 1) && context?.roll) {
          sequentialExplode = trimRollToInitialWave(context.roll, anim.dice.map(d => d.faces[0]));
        }
        playRollAnim(anim, id, { waitForDsn: true, sequentialExplode });
      } else {
        playDamageAnim(dmgAnim, { waitForDsn: true, messageId: id });
      }
    };
    if (startedDsn.has(id) || completedDsnIds.has(id)) {
      startWithDsn(startedDsn.get(id));
      return;
    }
    activeWatchers.set(`start:${id}`, startWithDsn);
    setTimeout(() => {
      activeWatchers.delete(`start:${id}`);
      if (!started) {
        started = true;
        if (anim) playRollAnim(anim, id, { waitForDsn: false, useRestingMeshes: hasDsn });
        else playDamageAnim(dmgAnim, { waitForDsn: false, messageId: id, useRestingMeshes: hasDsn });
      }
    }, 2500);
  });

  Hooks.on("diceSoNiceRollStart", (messageId, context) => {
    if (messageId) {
      startedDsn.set(messageId, context ?? null);
      setTimeout(() => startedDsn.delete(messageId), 15000);
    }
    const fn = activeWatchers.get(`start:${messageId}`);
    if (fn) { activeWatchers.delete(`start:${messageId}`); fn(context); }
  });

  Hooks.on("diceSoNiceRollComplete", (messageId) => {
    if (messageId) {
      completedDsnIds.add(messageId);
      const snap = allDiceMeshes().reverse().map(m => ({ face: meshFaceValue(m), pt: projectMeshToScreen(m) })).filter(x => x.pt);
      if (snap.length) {
        settledDsnPositions.set(messageId, snap);
        setTimeout(() => settledDsnPositions.delete(messageId), 15000);
      }
      setTimeout(() => completedDsnIds.delete(messageId), 15000);
    }
    const done = activeWatchers.get(messageId);
    if (done) { activeWatchers.delete(messageId); done(); }
  });
}
