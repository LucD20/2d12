// v0.0.604: Codex-style procedural square-grid Area FX (zero external assets).
// Renders subtle breathing square-grid outer perimeters + capped ambient particles for persistent Zones/Auras and ~0.85s one-shot
// square shockwaves for instantaneous [Area] casts, automatically resolved from 2d12 traits, TWOD12.subtypeColors, and zone rows.
import { TWOD12 } from "./config.mjs";
import { motionOn, Z, PLATE_BG, addOnTop } from "./mapmark.mjs";

const F = "twod12";
const hex = c => (typeof c === "number" ? c : parseInt(String(c ?? "#ece3cf").replace("#", ""), 16) || 0xece3cf);

/** Six settled Codex-style presets driven by 2d12 subtypeColors & traits. */
export const AREA_PRESETS = {
  fire:   { key: "fire",   color: TWOD12.subtypeColors.Fi, glow: "#ffb36b", kind: "embers", fill: 0.08 },
  holy:   { key: "holy",   color: TWOD12.subtypeColors.Ho, glow: "#f7dc88", kind: "motes",  fill: 0.07 },
  unholy: { key: "unholy", color: TWOD12.subtypeColors.Fo, glow: "#d6b8ff", kind: "mist",   fill: 0.09 },
  cold:   { key: "cold",   color: TWOD12.subtypeColors.Co, glow: "#b8ecff", kind: "frost",  fill: 0.08, hatch: true },
  nature: { key: "nature", color: TWOD12.subtypeColors.Ac, glow: "#c5e88b", kind: "leaves", fill: 0.07, hatch: true },
  smoke:  { key: "smoke",  color: TWOD12.subtypeColors.Bl, glow: "#e6dbc8", kind: "smoke",  fill: 0.09 },
  // v0.0.613 (playtest 24, B11: Crack the Ground played the forest's leaves): plain Difficult Terrain (broken ground) is its outline only, no fill and
  // no particles, until a "broken ground" look is asked for
  ground: { key: "ground", color: TWOD12.subtypeColors.Bl, glow: "#e6dbc8", kind: "none",   fill: 0 }
};

/** Pure: resolves a preset key ("fire" | "holy" | "unholy" | "cold" | "nature" | "smoke" | "ground") from traits, damage subtypes, zone rows, or name. */
export function resolveAreaPreset({ traits = [], subtypes = [], rows = null, name = "", preset = "" } = {}) {
  const p = String(preset ?? "").trim().toLowerCase();
  if (p && AREA_PRESETS[p]) return p;
  const tr = new Set([...(traits ?? [])].map(s => String(s).trim().toLowerCase()));
  const st = new Set([...(subtypes ?? [])].map(s => String(s).trim().toLowerCase()));
  const nm = String(name ?? "").toLowerCase();

  if (st.has("fi") || st.has("fire") || tr.has("fire") || /\b(fire|flame|burn|blaze|cinder)\b/.test(nm)) return "fire";
  if (st.has("co") || st.has("cold") || tr.has("cold") || /\b(frost|ice|rime|chill|freeze)\b/.test(nm)) return "cold";
  if (st.has("ho") || st.has("holy") || tr.has("divine") || /\b(consecrat|hallow|radiant|sanct|holy)\b/.test(nm)) return "holy";
  if (st.has("un") || st.has("unholy") || st.has("ps") || st.has("psychic") || tr.has("fear") || /\b(dying flare|howl|shadow|dread|fear|wisp|necrotic)\b/.test(nm)) return "unholy";
  if (/\b(smoke|fog|mist|cloud|obscur)\b/.test(nm)) return "smoke";
  if (st.has("ac") || st.has("acid") || tr.has("nature") || /\b(briar|vine|thorn|leaf|leaves|forest|entangle|acid)\b/.test(nm)) return "nature";

  // Mechanical fallbacks from areafx.mjs zone rows
  const has = k => Array.isArray(rows) && rows.some(r => r?.row === k);   // v0.0.750: a row list (fxrules.mjs normRow)
  if (has("heals") || has("gainsGuard")) return "holy";
  if (has("hazardousTerrain")) return "fire";
  if (has("obscuringTerrain")) return "smoke";
  if (has("difficultTerrain")) return "ground";   // v0.0.613 (B11): was "nature" (leaves) for every Difficult Terrain zone
  return "smoke";
}

function normCells(cells) {
  const out = [];
  for (const c of cells ?? []) {
    if (typeof c === "string") {
      const [i, j] = c.split(",").map(Number);
      if (Number.isFinite(i) && Number.isFinite(j)) out.push({ i, j });
    } else if (c && Number.isFinite(Number(c.i)) && Number.isFinite(Number(c.j))) {
      out.push({ i: Number(c.i), j: Number(c.j) });
    }
  }
  return out;
}

/** Pure: computes the exact outer square-grid boundary edges [{ x1, y1, x2, y2 }] of a set of grid cells (i = row, j = col). */
export function outerGridEdges(cells, gs = 100) {
  const list = normCells(cells);
  const set = new Set(list.map(c => `${c.i},${c.j}`));
  const edges = [];
  for (const { i, j } of list) {
    const x = j * gs, y = i * gs;
    if (!set.has(`${i - 1},${j}`)) edges.push({ x1: x, y1: y, x2: x + gs, y2: y });
    if (!set.has(`${i + 1},${j}`)) edges.push({ x1: x, y1: y + gs, x2: x + gs, y2: y + gs });
    if (!set.has(`${i},${j - 1}`)) edges.push({ x1: x, y1: y, x2: x, y2: y + gs });
    if (!set.has(`${i},${j + 1}`)) edges.push({ x1: x + gs, y1: y, x2: x + gs, y2: y + gs });
  }
  return edges;
}

/* ------------------------------------------------------------------ Live PIXI Renderer (shared ticker, Z.AREA = 8500) */
const areas = new Map();   // key -> { cells, edges, preset, particles }
const casts = [];          // [{ cells, edges, preset, t0, dur, particles }]
let layer = null, tickerOn = false, lastNow = 0;

export function areaFxMode() {
  try {
    const m = String(globalThis.game?.settings?.get?.(F, "areaFx") ?? "subtle");
    if (m === "off") return "off";
    if (!motionOn()) return "static";
    return m;
  } catch (e) { return motionOn() ? "subtle" : "static"; }
}

function ensureLayer() {
  if (!globalThis.canvas?.ready || !globalThis.PIXI) return null;
  if (!layer || layer.destroyed) {
    layer = new PIXI.Container();
    layer.name = "twod12-area-fx";
    layer.eventMode = "none";
    addOnTop(layer, Z.AREA);   // v0.0.613 (B2)
  }
  return layer;
}

function spawnParticle(cells, preset, gs, burst = false) {
  const c = cells[Math.floor(Math.random() * cells.length)];
  const x = (c.j + 0.15 + Math.random() * 0.7) * gs;
  const y = (c.i + 0.15 + Math.random() * 0.7) * gs;
  const isCloud = preset.kind === "smoke" || preset.kind === "mist";
  const life = burst ? 0.55 + Math.random() * 0.45 : isCloud ? 4.2 + Math.random() * 2.8 : 1.6 + Math.random() * 1.8;
  let vx = 0, vy = 0, size = 3;
  if (preset.kind === "embers") { vx = (Math.random() - 0.5) * 16; vy = -(14 + Math.random() * 22); size = 2.2 + Math.random() * 2.4; }
  else if (preset.kind === "motes") { vx = (Math.random() - 0.5) * 6; vy = -(8 + Math.random() * 14); size = 2.2 + Math.random() * 2.2; }
  else if (preset.kind === "mist") { vx = (Math.random() - 0.5) * 10; vy = -(4 + Math.random() * 6); size = 18 + Math.random() * 16; }
  else if (preset.kind === "frost") { vx = 8 + Math.random() * 10; vy = 9 + Math.random() * 10; size = 2.6 + Math.random() * 2.2; }
  else if (preset.kind === "leaves") { vx = 12 + Math.random() * 14; vy = 5 + Math.random() * 8; size = 3.8 + Math.random() * 2.4; }
  else { vx = 5 + Math.random() * 7; vy = -(3 + Math.random() * 5); size = 28 + Math.random() * 18; }
  return { x, y, vx, vy, size, age: burst ? 0 : Math.random() * life, life, burst };
}

function capFor(cells, preset, mode) {
  if (mode === "static" || mode === "off" || preset.kind === "none") return 0;
  const isCloud = preset.kind === "smoke";
  if (isCloud) return Math.min(9, Math.max(4, Math.round(cells.length * (mode === "normal" ? 0.5 : 0.35))));
  return Math.min(24, Math.max(8, Math.round(cells.length * (mode === "normal" ? 1.4 : 0.9))));
}

function startTicker() {
  if (tickerOn) return;
  try {
    lastNow = performance.now();
    globalThis.canvas?.app?.ticker?.add(tick);
    tickerOn = true;
  } catch (e) { tickerOn = false; }
}
function stopTicker() {
  if (!tickerOn) return;
  try { globalThis.canvas?.app?.ticker?.remove(tick); } catch (e) { /* gone */ }
  tickerOn = false;
}

function drawEntry(g, entry, t, dt, gs, mode, flash = 0) {
  const preset = entry.preset, col = hex(preset.color), glow = hex(preset.glow);
  const mult = mode === "normal" ? 1.3 : 1.0;
  const pulse = mode === "static" ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.2);

  // 1. Subtle square fills (none for an outline-only preset: v0.0.613, "ground")
  if (preset.kind !== "none") {
    g.lineStyle(0).beginFill(col, Math.min(0.36, (preset.fill + 0.04 * pulse * mult) + flash * 0.22));
    for (const c of entry.cells) g.drawRect(c.j * gs + 1, c.i * gs + 1, gs - 2, gs - 2);
    g.endFill();
  }

  // 2. Dark casing halo + glowing square perimeter along outer edges
  const strokeEdges = (sw, cHex, al) => {
    g.lineStyle(sw, cHex, al);
    for (const e of entry.edges) g.moveTo(e.x1, e.y1).lineTo(e.x2, e.y2);
  };
  strokeEdges(6, PLATE_BG, 0.75);
  strokeEdges(5 + pulse * 2 + flash * 4, glow, Math.min(0.95, (0.28 + 0.32 * pulse) * mult + flash * 0.45));
  strokeEdges(2.4, col, Math.min(1, 0.86 + 0.14 * pulse));

  // 3. Procedural ambient particles
  if (mode === "static") return;
  g.lineStyle(0);
  for (let i = entry.particles.length - 1; i >= 0; i--) {
    const p = entry.particles[i];
    p.age += dt;
    if (p.age >= p.life) {
      if (p.burst) { entry.particles.splice(i, 1); continue; }
      entry.particles[i] = spawnParticle(entry.cells, preset, gs, false);
      entry.particles[i].age = 0;
      continue;
    }
    p.x += p.vx * dt; p.y += p.vy * dt;
    const u = p.age / p.life;
    const baseAl = preset.kind === "smoke" ? 0.18 : preset.kind === "mist" ? 0.28 : 0.78;
    const al = Math.min(0.92, Math.sin(u * Math.PI) * baseAl * mult);
    if (preset.kind === "smoke") {
      g.beginFill(glow, al * 0.55).drawCircle(p.x, p.y, p.size * (0.95 + u * 0.4)).endFill();
      g.beginFill(col, al * 0.35).drawCircle(p.x, p.y, p.size * (0.65 + u * 0.25)).endFill();
    } else if (preset.kind === "mist") {
      if (i % 3 === 0) g.beginFill(0x220d3d, al * 0.65).drawCircle(p.x, p.y, p.size * (0.9 + u * 0.3)).endFill();
      else g.beginFill(i % 2 === 0 ? glow : col, al).drawCircle(p.x + Math.sin(t * 2 + i) * 3, p.y, Math.max(1.5, p.size * 0.1)).endFill();
    } else if (preset.kind === "frost") {
      const s = p.size;
      g.beginFill(glow, al).drawPolygon([p.x, p.y - s, p.x + s * 0.7, p.y, p.x, p.y + s, p.x - s * 0.7, p.y]).endFill();
    } else if (preset.kind === "leaves") {
      g.beginFill(i % 2 === 0 ? col : glow, al).drawEllipse(p.x, p.y + Math.sin(t * 3 + i) * 3, p.size, p.size * 0.45).endFill();
    } else {
      g.beginFill(u < 0.4 ? glow : col, al).drawCircle(p.x + Math.sin(t * 3.5 + i) * 2.5, p.y, p.size * (1 - u * 0.35)).endFill();
    }
  }
}

function tick() {
  const mode = areaFxMode();
  const host = ensureLayer();
  if (!host || mode === "off" || (!areas.size && !casts.length)) {
    if (layer && !layer.destroyed) for (const c of layer.removeChildren()) c.destroy?.({ children: true });
    if (!areas.size && !casts.length) stopTicker();
    return;
  }
  const now = performance.now();
  const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
  lastNow = now;
  const t = now / 1000;
  const gs = globalThis.canvas?.grid?.size ?? 100;

  let g = host.children[0];
  if (!g || g.destroyed) { g = new PIXI.Graphics(); host.addChild(g); }
  g.clear();

  for (const entry of areas.values()) drawEntry(g, entry, t, dt, gs, mode, 0);
  for (let i = casts.length - 1; i >= 0; i--) {
    const c = casts[i], age = (now - c.t0) / 1000;
    if (age >= c.dur) { casts.splice(i, 1); continue; }
    const flash = Math.pow(1 - age / c.dur, 2);
    drawEntry(g, c, t, dt, gs, mode, flash);
  }
}

/** Register or update a persistent Zone/Aura's Codex-style procedural overlay. */
export function syncAreaVisual(key, { cells = [], traits = [], subtypes = [], rows = null, name = "", preset = "" } = {}) {
  const norm = normCells(cells);
  if (!key || !norm.length) return dropAreaVisual(key);
  const gs = globalThis.canvas?.grid?.size ?? 100;
  const pKey = resolveAreaPreset({ traits, subtypes, rows, name, preset });
  const pr = AREA_PRESETS[pKey] ?? AREA_PRESETS.smoke;
  const mode = areaFxMode();
  const cap = capFor(norm, pr, mode);
  areas.set(key, {
    cells: norm,
    edges: outerGridEdges(norm, gs),
    preset: pr,
    particles: Array.from({ length: cap }, () => spawnParticle(norm, pr, gs, false))
  });
  startTicker();
}

/** v0.0.894: how many live area animations and casts are drawn (game.twod12.perfInfo). */
export const areaVisualCount = () => ({ areas: areas.size, casts: casts.length, ticking: tickerOn });

export function dropAreaVisual(key) {
  if (!key || !areas.delete(key)) return;
  if (!areas.size && !casts.length) {
    if (layer && !layer.destroyed) for (const c of layer.removeChildren()) c.destroy?.({ children: true });
    stopTicker();
  }
}

/** Play a ~0.85s one-shot procedural square-grid cast pulse for instantaneous [Area] Actions. */
export function playAreaCast(cells, opts = {}) {
  const mode = areaFxMode();
  if (mode === "off") return;
  const norm = normCells(cells);
  if (!norm.length) return;
  const gs = globalThis.canvas?.grid?.size ?? 100;
  const pKey = typeof opts === "string" ? (AREA_PRESETS[opts] ? opts : "smoke") : resolveAreaPreset(opts);
  const pr = AREA_PRESETS[pKey] ?? AREA_PRESETS.smoke;
  const count = mode === "static" || pr.kind === "none" ? 0 : Math.min(18, Math.max(8, norm.length));
  casts.push({
    cells: norm,
    edges: outerGridEdges(norm, gs),
    preset: pr,
    t0: performance.now(),
    dur: 0.85,
    particles: Array.from({ length: count }, () => spawnParticle(norm, pr, gs, true))
  });
  startTicker();
}

export function registerAreaVisuals() {
  try {
    game.settings.register(F, "areaFx", {
      name: "Area animations",
      hint: "On Zones, Auras and areas. Low: fewer particles.",
      scope: "client", config: true, type: String,
      choices: { normal: "Full", subtle: "Low", static: "Outlines only", off: "Off" },
      default: "subtle"
    });
  } catch (e) { /* already registered */ }
  Hooks.on("canvasTearDown", () => { layer = null; areas.clear(); casts.length = 0; stopTicker(); });
  Hooks.on("canvasReady", () => { layer = null; if (areas.size) startTicker(); });
}
