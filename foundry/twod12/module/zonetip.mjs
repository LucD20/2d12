// v0.0.350 (Lucas, playtest 4: "hovering over an area should show a small tooltip of what it does, for example Covering Fire: '1 Bane on Strike
// Actions / Allies +1 Defense'"): over a placed area (a Zone's region), a small card follows the mouse: its name, then one line per thing it does
// (an Effect it gives to allies / enemies / everyone inside, a heal, a hazard, Difficult Terrain). Nothing is saved; it reads the region's flags.
import { zoneRows, evalFormula, refValues, otTag, htPatterns } from "./fxrules.mjs";
const HT_WORD = { entering: "Entering", turn: "Turn", movement: "Movement" };
import { highlightText, TWOD12 } from "./config.mjs";
const F = "twod12";
const WHO = { allies: "Allies", enemies: "Enemies", everyone: "Everyone" };
const strip = s => String(s ?? "").replace(/<[^>]+>/g, "").trim();

/** Pure: an Effect's short words: the part of its name in brackets ("Covering Fire (1 Bane)" -> "1 Bane"), else its summary, else its name. */
export function shortWords(name, summary = "") {
  const m = String(name ?? "").match(/\(([^()]+)\)\s*$/);
  if (m) return m[1];
  const s = strip(summary);
  return s && s.length <= 70 ? s : String(name ?? "");
}
/** Pure: the tooltip's lines for a zone flag. nameOf(uuid) -> { name, summary }. */
// v0.0.471 (Lucas, checklist v0.0.470: the damage showed as a formula, "2 + @origin.wpn Pi", and Pi uncolored): a formula worked out with the
// area's origin (origin: refValues, when known), a plain sum added up; the damage type written in full (the highlight colors it)
const sumOf = t => (/^[\d\s+\-]+$/.test(t) ? String(t.replace(/\s+/g, "").split(/(?=[+-])/).reduce((a, x) => a + Number(x), 0)) : t);
export const worked = (formula, origin) => { const f = String(formula ?? "").trim(); if (!origin || !/@/.test(f)) return f.replace(/@origin\.(pow|wpn|sig)/gi, (m, k) => ({ pow: "your Power Modifier", wpn: "your Arms Modifier", sig: "your Signature Modifier" })[k.toLowerCase()]); const r = evalFormula(f, { origin }, { dice: true }); return r.ok ? sumOf(String(r.value)) : f; };
export function zoneTipLines(z, nameOf = () => null, origin = null) {
  const lines = [];
  for (const row of zoneRows(z)) {   // v0.0.750 (stage 5): the rows in their order (fxrules.mjs normRow)
    // v0.0.789 (Lucas, "Yes, zone too"): who it reaches says whether the origin is in it ("Allies and you", "Everyone but you"), as "You too" chose
    const who = `${WHO[row.affects] ?? "Inside"}${row.affects === "everyone" ? (row.alsoOrigin ? "" : " but you") : row.alsoOrigin ? " and you" : ""}`;
    if (row.row === "givesEffect" && row.effect?.uuid) { const n = nameOf(row.effect.uuid); lines.push(`${who}: ${shortWords(n?.name ?? (z.names?.[row.effect.uuid] || row.effect.name || "an Effect"), n?.summary)}`); }
    else if (row.row === "heals") lines.push(`${who}: heal ${worked(row.amount, origin)} at the start of their turns`);
    // v0.0.898 (Lucas, Fight 1's notes: "HT tooltip on the map doesnt say if its Entering etc"): its triggers, as the cards write them
    else if (row.row === "hazardousTerrain") lines.push(`${who}: Hazardous Terrain [HT: ${htPatterns(row).map(k => HT_WORD[k] ?? k).join(", ")}], ${(row.damage ?? []).map(d => `${worked(d.dice, origin)}${d.subtype ? ` ${TWOD12.subtypes?.[d.subtype] ?? d.subtype}` : ""}`).join(" + ") || "damage"}`);
    else if (row.row === "difficultTerrain") lines.push(`${who}: Difficult Terrain`);
    else if (row.row === "obscuringTerrain") lines.push(`${who}: [${otTag(row)}]`);
    else if (row.row === "notSolidGround") lines.push(`${who}: not solid ground`);
    else if (row.row === "gainsGuard") lines.push(`${who}: Guard ${origin ? worked(row.amount, origin) : `equal to ${worked(row.amount, null)}`} at the start of their turns`);
  }
  const t = z?.ends?.duration;
  if (t) { const n = Number(z.remaining ?? t.rounds) || t.rounds || 1; lines.push(t.until === "endOfEncounter" ? "EoE" : `${n} round${n === 1 ? "" : "s"}`); }
  return lines;
}
/** Pure (v0.0.467, Lucas: "It should say in sections ... Enemies: Difficult Terrain; Allies/Origin: Guard (origin included)"): the lines grouped by
 *  who they affect, in the order they come; a line with no "Who:" (its duration) is the foot. { groups: [{ who, lines }], foot: [lines] } */
export function zoneTipGroups(lines) {
  const groups = [], foot = [];
  for (const l of lines ?? []) {
    const m = String(l).match(/^(Enemies|Allies|Everyone|Inside)( and you| but you)?: (.*)$/);
    if (!m) { foot.push(l); continue; }
    const who = `${m[1]}${m[2] ?? ""}`;
    let g = groups.find(x => x.who === who); if (!g) groups.push(g = { who, lines: [] });
    g.lines.push(m[3]);
  }
  return { groups, foot };
}

let el = null, queued = false, last = null, stageMove = null, dragging = false;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function hide() { if (el) el.style.display = "none"; }
/** v0.0.359 (Lucas: "still showing over windows"): the map's pointermove also fires while the mouse is over a window (PIXI listens on the document):
 *  only the map itself under the mouse counts. */
const overMap = ev => { try { const t = document.elementFromPoint(ev.clientX, ev.clientY); return !t || t === canvas?.app?.view || t.id === "board"; } catch (e) { return true; } };
const overToken = p => {
  try {
    if (canvas?.tokens?.hover) return true;
    return (canvas?.tokens?.placeables ?? []).some(t => t?.visible && p.x >= t.x && p.x <= t.x + t.w && p.y >= t.y && p.y <= t.y + t.h);
  } catch (e) { return false; }
};
function show(ev) {
  queued = false;
  if (dragging || ev?.buttons) return hide();
  if (!overMap(ev)) return hide();
  if (!canvas?.ready || !canvas.grid?.isSquare || !last) return hide();
  const p = last;
  if (overToken(p)) return hide();
  const off = canvas.grid.getOffset?.({ x: p.x, y: p.y });
  if (!off) return hide();
  const k = `${off.i},${off.j}`, gm = !!globalThis.game?.user?.isGM;
  // v0.0.467 (Lucas, checklist v0.0.466: "If two overlap, it should still show both, separated by name"): every visible area under the mouse
  // v0.0.606 (playtest 23: Hazardous Terrain still showed "2 rounds" at the end of Round 2): remaining rounds live on flags.twod12.remaining
  const zones = (canvas.scene?.regions ?? []).filter(r => gm || !r.hidden).map(r => {
    const z = r.getFlag?.(F, "zone");
    if (!z) return null;
    const rem = r.getFlag?.(F, "remaining");
    return rem !== undefined && rem !== null ? { ...z, remaining: rem } : z;
  }).filter(z => z && (z.cells ?? []).some(c => `${c.i},${c.j}` === k || c === k));
  if (!zones.length) return hide();
  const nameOf = u => { try { const d = fromUuidSync(u); if (!d) return null; return { name: d.name, summary: d.system?.autoHover ?? d.system?.hoverText ?? "" }; } catch (e) { return null; } };
  if (!el) { el = document.createElement("div"); el.className = "twod12 twod12-zonetip"; document.body.append(el); }
  // v0.0.352 (Lucas: "Enemies red and Allies blue; and the colors of the stats, as elsewhere"): the side in its color, the rest through the
  // system's highlighting (Attributes, Boons and Banes, traits); v0.0.467: each area under its name, its lines in sections by who they affect
  const hl = t => { try { return highlightText(esc(t)); } catch (e) { return esc(t); } };
  const cls = w => (w.startsWith("Enemies") ? "enemies" : w.startsWith("Allies") ? "allies" : "everyone");
  el.innerHTML = zones.map(z => { const { groups, foot } = zoneTipGroups(zoneTipLines(z, nameOf, (() => { try { const o = z.originUuid ? fromUuidSync(z.originUuid) : null, a = o?.documentName === "Actor" ? o : o?.actor; return a ? refValues(a) : null; } catch (e) { return null; } })())); return `<div class="zt-zone"><b>${esc(z.name ?? "Area")}</b>${groups.map(g => `<div class="zt-sec"><span class="zt-who ${cls(g.who)}">${esc(g.who)}</span>${g.lines.map(l => `<div class="zt-l">${hl(l)}</div>`).join("")}</div>`).join("")}${foot.map(l => `<div class="zt-foot">${hl(l)}</div>`).join("")}</div>`; }).join("");
  el.style.display = "block";
  // Clamp inside the viewport (and flip left/up near the right sidebar or bottom HUD)
  const sb = document.getElementById("sidebar")?.getBoundingClientRect?.();
  const hud = document.getElementById("twod12-hud")?.getBoundingClientRect?.();
  const maxX = Math.min(window.innerWidth - 8, sb && sb.width > 0 && sb.left > window.innerWidth * 0.4 ? sb.left - 8 : window.innerWidth - 8);
  const maxY = Math.min(window.innerHeight - 8, hud && hud.height > 0 ? hud.top - 8 : window.innerHeight - 8);
  const w = el.offsetWidth || 220, h = el.offsetHeight || 80;
  let lx = ev.clientX + 16, ly = ev.clientY + 14;
  if (lx + w > maxX) lx = Math.max(8, ev.clientX - w - 14);
  if (ly + h > maxY) ly = Math.max(8, ev.clientY - h - 10);
  el.style.left = `${Math.round(lx)}px`; el.style.top = `${Math.round(ly)}px`;
}
export function registerZoneTip() {
  Hooks.on("canvasReady", () => {
    if (stageMove) { try { canvas.stage?.off?.("pointermove", stageMove); canvas.stage?.off?.("pointerleave", hide); } catch (e) { /* gone */ } }
    stageMove = ev => {
      const n = ev.nativeEvent ?? ev.data?.originalEvent ?? ev;
      if (dragging || ev.buttons || n?.buttons) return hide();   // dragging: no tooltip
      try { last = ev.getLocalPosition ? ev.getLocalPosition(canvas.stage) : ev.data?.getLocalPosition?.(canvas.stage); } catch (e) { last = null; }
      if (queued) return; queued = true;
      requestAnimationFrame(() => { try { show(n); } catch (e) { hide(); } });
    };
    canvas.stage?.on?.("pointermove", stageMove);
    canvas.stage?.on?.("pointerleave", hide);
  });
  Hooks.on("canvasTearDown", () => { hide(); dragging = false; stageMove = null; });
  document.addEventListener("pointerdown", () => { dragging = true; hide(); }, true);
  window.addEventListener("pointerup", () => { dragging = false; }, true);
  window.addEventListener("pointercancel", () => { dragging = false; }, true);
  window.addEventListener("blur", () => { dragging = false; hide(); });
  // v0.0.358 (Lucas: the tooltip showed over the windows): the map's own pointer events don't say when the mouse goes onto a window or the sidebar
  document.addEventListener("pointermove", ev => { if (el && el.style.display !== "none" && (dragging || ev.buttons || (ev.target !== canvas?.app?.view && ev.target?.id !== "board"))) hide(); }, { passive: true });
}
