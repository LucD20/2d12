// Sheet-driven MTG/Hearthstone-style Tactical Trigger Callouts (Left-Edge Feed) + Token Pings & Tethers.
// Zero hardcoded ability/effect text: every callout pulls its title, icon, polarity, and short summary
// directly from the Foundry Item or ActiveEffect document (via rulequery.mjs effectWhat / system.description).

import { condPic } from "./util.mjs";
import { effectWhat, effectPolarity } from "./rulequery.mjs";
import { motionOn } from "./mapmark.mjs";
import { hudTopAt } from "./hudtop.mjs";
import { maskEl } from "./namemask.mjs";
import { playRollCue } from "./rollaudio.mjs";

const F = "twod12";
const SOCKET = "system.twod12";
const MAX_CARDS = 3;

const setting = (k, d) => { try { const v = game.settings.get(F, k); return v ?? d; } catch (e) { return d; } };
export const triggerCalloutsOn = () => !!setting("triggerCallouts", true);

/** Strip HTML tags and return the first concise sentence (max ~86 chars). Pure. */
export function firstSentence(html, maxLen = 86) {
  const plain = String(html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => b || a)
    .replace(/@[A-Za-z]+\[[^\]]*\](?:\{([^}]+)\})?/g, (_, lbl) => lbl || "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .trim();
  if (!plain) return "";
  const m = plain.match(/^(.+?[.!?])(?:\s|$)/);
  const s = (m ? m[1] : plain).trim();
  return s.length > maxLen ? `${s.slice(0, maxLen - 1).trimEnd()}\u2026` : s;
}

/**
 * Pure: build a serializable trigger callout payload directly from a Foundry Item or ActiveEffect.
 * Zero hardcoding: pulls name, img, polarity, and summary from the document's own sheet data.
 */
export function calloutFromDoc(doc, {
  kicker = "",
  sub = "",
  kind = "",
  icon = "",
  actorUuid = "",
  targetUuid = "",
  pingUuids = null,
  tether = null,
  dur = 2300
} = {}) {
  const title = String(doc?.name ?? "").replace(/^\s*Effect:\s*/i, "").trim();
  if (!title) return null;

  let resolvedKind = kind;
  if (!resolvedKind) {
    try {
      const pol = effectPolarity(doc);
      resolvedKind = pol === "buff" ? "boon" : (pol === "debuff" ? "bane" : "gold");
    } catch (e) { resolvedKind = "gold"; }
  }

  let resolvedKicker = kicker;
  if (!resolvedKicker) {
    const t = String(doc?.type ?? "").toLowerCase();
    if (t === "action") resolvedKicker = "Action";
    else if (t === "feature") resolvedKicker = "Passive";
    else if (t === "talent") resolvedKicker = "Talent";
    else if (t === "effect" || !t) resolvedKicker = doc?.system?.isCondition || doc?.flags?.[F]?.isCondition ? "Condition" : "Effect";
    else resolvedKicker = "Trigger";
  }

  let resolvedSub = String(sub || "").trim();
  if (!resolvedSub) {
    try { resolvedSub = firstSentence(effectWhat(doc)); } catch (e) { /* no rules */ }
  }
  if (!resolvedSub) {
    resolvedSub = firstSentence(doc?.system?.description ?? doc?.description ?? "");
  }

  const img = String(doc?.img ?? doc?.icon ?? "").trim();
  const pings = Array.isArray(pingUuids)
    ? pingUuids.filter(Boolean)
    : [actorUuid, targetUuid].filter(Boolean);

  return {
    title,
    compactTitle: title.length > 22,
    kicker: resolvedKicker,
    sub: resolvedSub,
    kind: resolvedKind,
    img,
    icon: icon || (resolvedKind === "rx" ? "fa-solid fa-rotate-left" : (resolvedKind === "boon" ? "fa-solid fa-angles-up" : (resolvedKind === "bane" ? "fa-solid fa-triangle-exclamation" : "fa-solid fa-sparkles"))),
    pingUuids: [...new Set(pings)],
    tether: Array.isArray(tether) && tether.length >= 2 ? tether : null,
    dur: Math.max(1200, Math.min(4000, Number(dur) || 2300))
  };
}

/* ------------------------------------------------------------------ runtime DOM + Canvas projection */

const TETHER_COLORS = {
  boon: "#9ebee8",
  bane: "#e0968f",
  rx: "#b48cd4",
  gold: "#d1ad62"
};

function ensureLayers() {
  let feed = document.getElementById("twod12-trig-feed");
  if (!feed) {
    feed = document.createElement("div");
    feed.id = "twod12-trig-feed";
    feed.className = "twod12-trig-feed";
    document.body.appendChild(feed);
  }
  try {
    // v0.0.725 (Lucas on v0.0.724: "overlapping with the token hud. It needs to be aligned with the top of the hud, with a small margin, right
    // margin aligned with the situational tab"): the bottom edge sits a small margin above the HUD's highest visible part (any zone, not only the
    // Situational one), the right edge on the Situational zone's right edge
    const hud = document.querySelector(".twod12-hud:not([hidden])");
    const sit = hud?.querySelector(".h3-sit") ?? hud;
    const r = sit?.getBoundingClientRect?.();
    if (r && r.width > 0 && r.height > 0) {
      // v0.0.726 (Lucas on v0.0.725: "too much above, it should show close to the hud, then goes up as new ones appear"): the HUD box's own top
      // edge (.h3-wrap), not the highest of its parts (that counted its pop-ups and menus, which sit above it); the first callout sits 8px above
      // it and later ones stack upward (column-reverse)
      const box = hud.querySelector(".h3-wrap")?.getBoundingClientRect?.();
      const top = hudTopAt(box && box.height > 0 ? box : r, r.left, r.right);   // v0.0.990: and above the glance at the turn order
      feed.style.left = "auto";
      feed.style.top = "auto";
      feed.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right))}px`;
      feed.style.bottom = `${Math.max(12, Math.round(window.innerHeight - top + 8))}px`;
    }
  } catch (e) { /* headless */ }
  let fx = document.getElementById("twod12-trig-fx");
  if (!fx) {
    fx = document.createElement("div");
    fx.id = "twod12-trig-fx";
    fx.className = "twod12-trig-fx";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "tf-tether-svg");
    fx.appendChild(svg);
    document.body.appendChild(fx);
  }
  return { feed, fx, svg: fx.querySelector("svg") };
}

/** Find a visible Placeable Token on the active scene matching an Actor or Token UUID. */
function findTokenByUuid(uuid) {
  if (!uuid || !globalThis.canvas?.tokens?.placeables) return null;
  for (const tok of canvas.tokens.placeables) {
    if (!tok?.visible) continue;
    if (tok.document?.uuid === uuid || tok.actor?.uuid === uuid || tok.id === uuid || tok.actor?.id === uuid) {
      return tok;
    }
  }
  return null;
}

/** Project a Foundry Token's center from canvas world space to viewport pixel coordinates. */
function projectTokenToScreen(tok) {
  try {
    if (!tok?.center || !canvas?.stage?.worldTransform) return null;
    const p = canvas.stage.worldTransform.apply(tok.center);
    const view = canvas.app?.view ?? canvas.app?.canvas;
    const rect = view?.getBoundingClientRect?.() ?? { left: 0, top: 0 };
    const x = rect.left + p.x;
    const y = rect.top + p.y;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    const size = Math.max(36, (tok.w || canvas.grid?.size || 64) * (canvas.stage.scale?.x || 1));
    return { x, y, size };
  } catch (e) {
    return null;
  }
}

/** Spawn a subtle semantic ring ping on a visible token (and optional dashed tether between two tokens). */
export function renderTokenPings({ pingUuids = [], tether = null, kind = "gold" } = {}) {
  if (!triggerCalloutsOn() || !motionOn()) return;
  try {
    const { fx, svg } = ensureLayers();
    for (const u of pingUuids) {
      const tok = findTokenByUuid(u);
      const pt = tok ? projectTokenToScreen(tok) : null;
      if (!pt) continue;
      const ring = document.createElement("div");
      ring.className = `tf-ping ${kind}`;
      const d = Math.round(Math.min(140, Math.max(46, pt.size * 1.1)));
      ring.style.width = `${d}px`;
      ring.style.height = `${d}px`;
      ring.style.left = `${pt.x}px`;
      ring.style.top = `${pt.y}px`;
      fx.appendChild(ring);
      setTimeout(() => ring.remove(), 960);
    }
    if (svg && Array.isArray(tether) && tether.length >= 2) {
      const aTok = findTokenByUuid(tether[0]), bTok = findTokenByUuid(tether[1]);
      const a = aTok ? projectTokenToScreen(aTok) : null;
      const b = bTok ? projectTokenToScreen(bTok) : null;
      if (a && b && Math.hypot(a.x - b.x, a.y - b.y) > 8) {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", String(a.x));
        line.setAttribute("y1", String(a.y));
        line.setAttribute("x2", String(b.x));
        line.setAttribute("y2", String(b.y));
        line.setAttribute("stroke", tether[2] || TETHER_COLORS[kind] || TETHER_COLORS.gold);
        line.setAttribute("class", "tf-tether");
        svg.appendChild(line);
        setTimeout(() => line.remove(), 1250);
      }
    }
  } catch (e) { /* no DOM/canvas */ }
}

/** Render a Left-Edge Tactical Callout card + optional Token Pings locally. */
export function showTriggerCallout(payload) {
  if (!payload?.title || !triggerCalloutsOn()) return;
  try {
    if (!payload.silent) playRollCue("trigger");
    renderTokenPings(payload);
    const { feed } = ensureLayers();
    while (feed.children.length >= MAX_CARDS) feed.firstElementChild?.remove();

    const card = document.createElement("div");
    card.className = `tf-card ${payload.kind || "gold"}`;
    const dur = Math.max(1200, Math.min(4000, Number(payload.dur) || 2300));
    card.style.setProperty("--dur", `${dur}ms`);

    const iconWrap = document.createElement("div");
    iconWrap.className = "tf-icon";
    if (payload.img) {
      const img = document.createElement("img");
      img.src = condPic(payload.img);   // v0.0.934: a Condition's painted picture (its line drawing is pale on the light theme)
      img.alt = "";
      iconWrap.appendChild(img);
    } else {
      const i = document.createElement("i");
      i.className = payload.icon || "fa-solid fa-sparkles";
      iconWrap.appendChild(i);
    }

    const body = document.createElement("div");
    body.className = "tf-body";

    const kicker = document.createElement("div");
    kicker.className = "tf-kicker";
    kicker.textContent = payload.kicker || "Trigger";
    body.appendChild(kicker);

    const title = document.createElement("div");
    title.className = `tf-title${payload.compactTitle || payload.title.length > 22 ? " compact" : ""}`;
    title.textContent = payload.title;
    body.appendChild(title);

    if (payload.sub) {
      const sub = document.createElement("div");
      sub.className = "tf-sub";
      sub.textContent = payload.sub;
      body.appendChild(sub);
    }

    const bar = document.createElement("div");
    bar.className = "tf-bar";

    card.appendChild(iconWrap);
    card.appendChild(body);
    card.appendChild(bar);
    maskEl(card);   // v0.0.996: a name its token hides from this player
    feed.appendChild(card);

    setTimeout(() => card.classList.add("leaving"), dur - 240);
    setTimeout(() => card.remove(), dur);
  } catch (e) { /* no DOM */ }
}

/** Show a trigger callout locally and broadcast to all other clients over `system.twod12`. */
export function emitTriggerCallout(payload) {
  if (!payload?.title) return;
  showTriggerCallout(payload);
  try {
    globalThis.game?.socket?.emit?.(SOCKET, { type: "triggerCallout", payload });
  } catch (e) { /* no socket */ }
}

/** Register socket listener for cross-client trigger callouts & token pings. */
export function registerTriggerFx() {
  if (typeof globalThis.Hooks?.once !== "function") return;
  Hooks.once("ready", () => {
    try {
      game.socket?.on?.(SOCKET, (data) => {
        if (data?.type === "triggerCallout" && data.payload) showTriggerCallout(data.payload);
      });
    } catch (e) { /* no socket */ }
  });
}
