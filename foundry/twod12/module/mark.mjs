// The mark (v0.0.161 as the Archer's Marked Quarry; v0.0.186 general; v0.0.207 the messages are settings): an Action with "Marks the target"
// (Mark Quarry) marks a creature (actor flag twod12.quarry = { uuid, name } of its token). Settings "only against the creature it marked" read it
// (automation.mjs). The mark ends when an encounter starts and when the marked creature dies or goes Down. What the marker is told then is
// not code: the "Chat message" settings of its items (Marked Quarry: "At the start of an encounter", "When the creature it marked goes Down").
import { tokenPic, splitPic, fadeMask } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { postMessages } from "./automation.mjs";
import * as MK from "./mapmark.mjs";
import { wovenBy } from "./sustain.mjs";   // v0.0.974
const F = "twod12";
export const quarryOf = actor => actor?.getFlag?.(F, "quarry") ?? null;
/**
 * Pack TALENTS-PT (Oath of Burden: "The target is your Bound Ally (EoE)"): a mark of another kind than "" or "judge" lives in its own place
 * (flags.twod12.marks.<kind>), so a creature can have a Bound Ally and a Judged creature at once. One of each kind; it ends when the encounter ends.
 */
export const SHARED_KINDS = ["", "judge"];
export const markOf = (actor, kind = "") => (SHARED_KINDS.includes(String(kind ?? "")) ? quarryOf(actor) : (actor?.getFlag?.(F, "marks")?.[kind] ?? null));
/** Pure: the chat line's words for a mark ("is Judged by", "is the Bound Ally of", "is marked by"). */
export const markWords = kind => (kind === "judge" ? "is Judged by" : kind === "bound" ? "is the Bound Ally of" : "is marked by");
/** Pure (v0.0.867): the word on the Action's card beside the creature it marked ("Judged", "Bound Ally", "Marked"). */
export const markedWord = kind => (kind === "judge" ? "Judged" : kind === "bound" ? "Bound Ally" : "Marked");
/** Pure: the ring's color of a mark (red for a foe's mark, gold for an ally's bond). */
export const markColor = kind => (SHARED_KINDS.includes(String(kind ?? "")) ? 0xb3261e : 0xd2a75a);
const uuidOfToken = t => t?.document?.uuid ?? t?.uuid ?? "";

/** Mark a creature (a token) as this creature's marked target, or clear it (token null). */
export async function setQuarry(actor, token, kind = "") {
  if (!SHARED_KINDS.includes(String(kind ?? ""))) {   // pack TALENTS-PT: its own kind (the Bound Ally)
    if (!token) { if (markOf(actor, kind)) await actor.unsetFlag(F, `marks.${kind}`); return; }
    await actor.setFlag(F, `marks.${kind}`, { uuid: uuidOfToken(token), name: token.name, kind: String(kind) });
    return;
  }
  if (!token) { if (quarryOf(actor)) await actor.unsetFlag(F, "quarry"); return; }
  await actor.setFlag(F, "quarry", { uuid: uuidOfToken(token), name: token.name, kind: String(kind ?? "") });   // v0.0.409: kind "judge" (Judge: the creature is Judged)
  clearMarkNudge(actor?.uuid);
  // v0.0.343 (Lucas, playtest 4): no "X marks Y" line: the Action's card says it, and the mark shows on the map (its icon on the token)
}

/** The creatures that could hold a mark: the world's actors and the unlinked tokens of the scene. */
const markers = () => game.actors.contents.concat((canvas?.scene?.tokens ?? []).filter(t => !t.actorLink).map(t => t.actor).filter(Boolean));
/**
 * The token uuids that are marked by a creature this user owns (the GM sees every mark): uuid -> the marker's image (v0.0.224).
 * v0.0.361 (PACK PERF, D35): kept until a mark, an actor, a token or the scene changes (each token refresh, every frame a token moved, walked
 * every world actor: 14 µs with 50 actors, 75 µs with 300).
 */
let marksCache = null;
export const forgetQuarryMarks = () => { marksCache = null; };
function quarryMarks() {
  return marksCache ??= readQuarryMarks();
}
export function readQuarryMarks() {
  const out = new Map();
  for (const a of markers().filter(x => game.user.isGM || x.isOwner)) {
    const src = tokenPic(a.isToken ? a.token : a.getActiveTokens?.()[0]) || tokenPic(a.prototypeToken) || a.img || "";
    // v0.0.348 (Lucas: "multiple marks on the same target need to show all icons, like two Archers marking the same Quarry"): a list per token
    // pack TALENTS-PT: the other kinds too (a Bound Ally's gold ring); ui-token-bars-conditions: Heraldic Portrait Seals
    for (const q of [quarryOf(a), ...Object.values(a.getFlag?.(F, "marks") ?? {})]) {
      if (q?.uuid) out.set(q.uuid, [...(out.get(q.uuid) ?? []), { src, kind: String(q.kind || "quarry").toLowerCase(), color: markColor(q.kind) }]);
    }
  }
  // v0.0.898 (Lucas, Fight 1's notes: "An indicator, like the judge, should appear on a hexed creature"): a creature with an Effect that a [Witch]
  // Action gave (its cause's traits: the one Hold the Hex can extend) shows the Witch's seal, one a Witch, for her owners and the GM
  for (const doc of canvas?.scene?.tokens ?? []) {
    const seen = new Set();
    // v0.0.969 (Lucas: "The extended hex should have its icon slightly different"): the Witches whose hex on it was extended (extend.mjs)
    const longer = new Set([...(doc.actor?.effects ?? [])].filter(e => !e.disabled && isHexEffect(e.flags?.[F]) && Number(e.flags[F].extension?.rounds) > 0).map(e => e.flags[F].cause.originUuid));
    for (const e of doc.actor?.effects ?? []) {
      const c = e.disabled ? null : e.flags?.[F]?.cause;
      if (!c?.originUuid || !(c.traits ?? []).map(String).includes("witch") || seen.has(c.originUuid)) continue;
      let w = null; try { w = fromUuidSync(c.originUuid); } catch (err) { w = null; }
      if (!w || w.uuid === doc.actor?.uuid || !(game.user.isGM || w.isOwner)) continue;   // v0.0.942 (Lucas, n898): never on the Witch herself (Lay a Hex is a [Witch] Action on her)
      seen.add(c.originUuid);
      const src = tokenPic(w.isToken ? w.token : w.getActiveTokens?.()[0]) || tokenPic(w.prototypeToken) || w.img || "";
      out.set(doc.uuid, [...(out.get(doc.uuid) ?? []), { src, kind: "hex", color: 0x9a6ad6, ...(longer.has(c.originUuid) ? { extended: true } : {}) }]);
    }
  }
  // v0.0.974 (Lucas: "Woven should have a mark on your token ... so you know you are holding it and people know it as well"): the caster of a [Woven]
  // spell in play wears its picture in a teal seal, for everyone
  const held = new Map();
  for (const doc of canvas?.scene?.tokens ?? []) for (const e of doc.actor?.effects ?? []) { const by = e.disabled ? "" : wovenBy(e.flags?.[F]); if (by && !held.has(by)) held.set(by, e.img ?? ""); }
  if (held.size) for (const doc of canvas.scene.tokens) if (held.has(doc.actor?.uuid)) out.set(doc.uuid, [...(out.get(doc.uuid) ?? []), { src: held.get(doc.actor.uuid), kind: "woven", color: 0x3fb8a8 }]);
  return out;
}
/** Pure (v0.0.898): does an applied Effect's flags make its bearer hexed (given by a [Witch] Action)? */
export const isHexEffect = flags => !!flags?.cause?.originUuid && (flags.cause.traits ?? []).map(String).includes("witch");

/** Pure layout helper for right-edge Heraldic Portrait Seals so multiple marks never collide. */
export function markSealLayout(count, tokenW = 100) {
  const r = Math.max(11, Math.min(18, tokenW * 0.145));
  const step = Math.round(r * 2.85);
  const x = tokenW - r * 0.45;
  return Array.from({ length: Math.max(0, count) }, (_, k) => ({ x, y: r * 0.85 + k * step, r, step }));
}

function mPoly(g, pts, fillCol, strokeW, strokeCol, fillAlpha = 1) {
  if (typeof g.beginFill === "function") {
    if (strokeW > 0) g.lineStyle(strokeW, strokeCol, 1);
    g.beginFill(fillCol, fillAlpha);
    g.drawPolygon(pts);
    g.endFill();
    g.lineStyle(0);
  } else {
    g.poly(pts);
    g.fill({ color: fillCol, alpha: fillAlpha });
    if (strokeW > 0) { g.poly(pts); g.stroke({ width: strokeW, color: strokeCol, alpha: 1 }); }
  }
}

function mCircle(g, cx, cy, r, fillCol, strokeW = 0, strokeCol = 0, fillAlpha = 1) {
  if (typeof g.beginFill === "function") {
    if (strokeW > 0) g.lineStyle(strokeW, strokeCol, 1);
    if (fillCol !== null) g.beginFill(fillCol, fillAlpha);
    g.drawCircle(cx, cy, r);
    if (fillCol !== null) g.endFill();
    g.lineStyle(0);
  } else {
    g.circle(cx, cy, r);
    if (fillCol !== null) g.fill({ color: fillCol, alpha: fillAlpha });
    if (strokeW > 0) { g.circle(cx, cy, r); g.stroke({ width: strokeW, color: strokeCol, alpha: 1 }); }
  }
}

function mLine(g, x1, y1, x2, y2, width, color) {
  if (typeof g.lineStyle === "function") { g.lineStyle(width, color, 1); g.moveTo(x1, y1).lineTo(x2, y2); g.lineStyle(0); }
  else { g.moveTo(x1, y1).lineTo(x2, y2); g.stroke({ width, color, alpha: 1 }); }
}

/** Draws (or removes) Heraldic Portrait Seal marks down the right edge of a token. */
export function drawQuarryMark(token, marks = quarryMarks()) {
  if (!token || token.destroyed) return;
  token.children?.filter(c => c.name === "twod12-quarry").forEach(c => { token.removeChild(c); c.destroy({ children: true }); });
  if (!marks.has(token.document?.uuid)) return;
  const w = token.w ?? token.document.width * (canvas.grid?.size ?? 100);
  const list = marks.get(token.document?.uuid) ?? [];
  const slots = markSealLayout(list.length, w);

  list.forEach((entry, k) => {
    const src = typeof entry === "string" ? entry : (entry?.src ?? "");
    const kind = typeof entry === "object" ? String(entry?.kind || "quarry") : "quarry";
    const isJudge = kind === "judge";
    const isBound = kind === "bound";
    const isHex = kind === "hex";   // v0.0.898: a violet seal with an eye
    const isWoven = kind === "woven";   // v0.0.974: a teal diamond with two crossed threads
    const { x, y, r } = slots[k];

    const box = new PIXI.Container();
    box.name = "twod12-quarry";
    box.eventMode = "none";
    box.position.set(x, y);

    const back = new PIXI.Graphics();
    if (isJudge) {
      // Gilded 8-point radiant starburst behind the portrait
      const pts = [];
      const outerR = r * 1.44, innerR = r * 0.98;
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 - Math.PI / 2;
        const rad = i % 2 === 0 ? outerR : innerR;
        pts.push(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      mPoly(back, pts, 0x241c11, Math.max(1.5, r * 0.11), 0xe6be5a, 0.96);
    } else if (isBound) {
      // Bound Ally: gilded bronze medallion
      mCircle(back, 0, 0, r * 1.15, 0x241c11, Math.max(1.5, r * 0.11), 0xd2a75a, 0.96);
    } else if (isWoven) {
      mPoly(back, [0, -r * 1.5, r * 1.5, 0, 0, r * 1.5, -r * 1.5, 0], 0x0f2422, Math.max(1.5, r * 0.11), 0x3fb8a8, 0.96);
    } else if (isHex) {
      // Hexed: a dark violet hexagon behind the portrait
      const pts = [];
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 - Math.PI / 2; pts.push(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); }
      if (entry?.extended) mPoly(back, pts.map(v => v * 1.2), 0x1c1226, Math.max(1.5, r * 0.11), 0xe6be5a, 0.96);   // v0.0.969: extended: a second, gold hexagon around it
      mPoly(back, pts, 0x1c1226, Math.max(1.5, r * 0.11), 0x9a6ad6, 0.96);
    } else {
      // Dark-iron medallion + 4 diagonal crimson broadhead barbs pointing inward
      mCircle(back, 0, 0, r * 1.15, 0x1f1412, Math.max(1.4, r * 0.1), 0x8f2920, 0.96);
      for (const deg of [45, 135, 225, 315]) {
        const a = (deg * Math.PI) / 180;
        const tipX = Math.cos(a) * (r * 1.38), tipY = Math.sin(a) * (r * 1.38);
        const lA = a - 0.36, rA = a + 0.36;
        const baseR = r * 0.88;
        mPoly(back, [tipX, tipY, Math.cos(lA) * baseR, Math.sin(lA) * baseR, Math.cos(rA) * baseR, Math.sin(rA) * baseR], 0xe05a4d, 1, 0x1a110f, 1);
      }
    }
    // Portrait backing disc
    mCircle(back, 0, 0, r * 0.96, isJudge || isBound ? 0x3a2f22 : 0x221a18, 0, 0, 1);
    box.addChild(back);

    const ring = new PIXI.Graphics(), { src: pic, k: size } = splitPic(src), big = size > 1;   // v0.0.956: a big picture stands over its ring and fades
    if (big) box.addChild(ring);
    if (pic) {
      try {
        const sp = PIXI.Sprite.from(pic);
        sp.anchor.set(0.5);
        sp.width = sp.height = r * 1.92 * size;
        const mask = big ? fadeMask(r) : new PIXI.Graphics();
        if (!big) mCircle(mask, 0, 0, r * 0.94, 0xffffff, 0, 0, 1);
        sp.mask = mask;
        box.addChild(mask, sp);
      } catch (e) { /* no image: fallback disc */ }
    }

    if (!big) box.addChild(ring);
    const front = new PIXI.Graphics();
    if (isJudge) {
      mCircle(ring, 0, 0, r * 0.98, null, Math.max(2, r * 0.15), 0xf5dc93, 1);
      // Bottom-right gilded cross diamond badge
      const bx = r * 0.74, by = r * 0.74, br = r * 0.42;
      mPoly(front, [bx, by - br, bx + br, by, bx, by + br, bx - br, by], 0x1c150c, Math.max(1.2, r * 0.09), 0xf5dc93, 1);
      const cw = Math.max(1.3, r * 0.1), cs = br * 0.56;
      mLine(front, bx, by - cs, bx, by + cs, cw, 0xf5dc93);
      mLine(front, bx - cs * 0.85, by, bx + cs * 0.85, by, cw, 0xf5dc93);
    } else if (isBound) {
      mCircle(ring, 0, 0, r * 0.98, null, Math.max(2, r * 0.15), 0xd2a75a, 1);
    } else if (isWoven) {
      mCircle(ring, 0, 0, r * 0.98, null, Math.max(2, r * 0.15), 0x7fe0d2, 1);
      // Bottom-right badge: two threads over and under each other
      const bx = r * 0.74, by = r * 0.74, br = r * 0.42, d = br * 0.56, tw = Math.max(1.3, r * 0.1);
      mCircle(front, bx, by, br, 0x0f2422, Math.max(1.2, r * 0.09), 0x7fe0d2, 1);
      for (const o of [-br * 0.24, br * 0.24]) { mLine(front, bx + o - d, by - d, bx + o + d, by + d, tw, 0x7fe0d2); mLine(front, bx + o + d, by - d, bx + o - d, by + d, tw, 0xd8fff8); }
    } else if (isHex) {
      mCircle(ring, 0, 0, r * 0.98, null, Math.max(2, r * 0.15), 0xc39cf0, 1);
      // Bottom-right eye badge
      const bx = r * 0.74, by = r * 0.74, br = r * 0.42;
      mCircle(front, bx, by, br, 0x1c1226, Math.max(1.2, r * 0.09), 0xc39cf0, 1);
      mPoly(front, [bx - br * 0.7, by, bx, by - br * 0.42, bx + br * 0.7, by, bx, by + br * 0.42], 0xc39cf0, 0, 0, 1);
      mCircle(front, bx, by, br * 0.2, 0x1c1226, 0, 0, 1);
    } else {
      mCircle(ring, 0, 0, r * 0.96, null, Math.max(2, r * 0.14), 0xe86858, 1);
      // Bottom-right dark-iron arrowhead badge
      const bx = r * 0.74, by = r * 0.74, br = r * 0.42;
      mCircle(front, bx, by, br, 0x1d1210, Math.max(1.2, r * 0.09), 0xe86858, 1);
      const s = br * 0.62;
      mPoly(front, [bx + s, by - s, bx + s * 0.1, by + s, bx - s * 0.15, by + s * 0.15, bx - s, by - s * 0.1], 0xffd9cc, 0, 0, 1);
    }
    box.addChild(front);
    token.addChild(box);
  });
}
const redrawQuarryMarks = () => { marksCache = null; if (!canvas?.ready) return; const m = quarryMarks(); for (const t of canvas.tokens?.placeables ?? []) drawQuarryMark(t, m); };

/* ------------------------------------------------------------------ v0.0.604: Canvas nudge for Start-of-Combat & On-Death mark triggers */
const markNudges = new Map();   // actorUuid -> { title, subtitle, fromTokenUuid }
let nudgeLayer = null;
let rxWaiting = new Set();   // v0.0.641: the creatures whose Reaction waits in the stack: its own "Judge?" sign is drawn there, so this one steps aside
let hoveredTok = null;   // v0.0.636 (Lucas: "Tooltips are below the flashing marks on the tokens"): while a token is hovered, the signs step aside

function drawMarkNudges() {
  if (!globalThis.canvas?.ready || !globalThis.PIXI) return;
  if (!nudgeLayer || nudgeLayer.destroyed) {
    nudgeLayer = new PIXI.Container();
    nudgeLayer.name = "twod12-mark-nudges";
    nudgeLayer.eventMode = "none";
    MK.addOnTop(nudgeLayer, MK.Z.ACTIVE);
  }
  for (const c of nudgeLayer.removeChildren()) c.destroy?.({ children: true });
  MK.clearPlateSpots("marknudge");
  if (!markNudges.size) return;
  const gs = canvas.grid?.size ?? 100, fs = Math.max(12, Math.round(gs * 0.18));
  const g = new PIXI.Graphics(), labels = new PIXI.Container();
  nudgeLayer.addChild(g, labels);
  const tokOf = u => {
    if (!u) return null;
    try {
      const d = fromUuidSync(u);
      const t = d?.object ?? (d?.documentName === "Actor" ? d.getActiveTokens?.()[0] : null);
      return t && !t.destroyed && t.document?.parent === canvas.scene ? t : null;
    } catch (e) { return null; }
  };
  for (const [uuid, n] of markNudges.entries()) {
    if (rxWaiting.has(uuid)) continue;
    const me = tokOf(uuid);
    if (!me) continue;
    if (!game.user?.isGM && !me.actor?.isOwner) continue;
    const c = me.center ?? { x: me.x + me.w / 2, y: me.y + me.h / 2 };
    MK.attentionRing(labels, c, Math.max(me.w, me.h) * 0.6, { color: MK.GOLD, width: 4, pulse: true, key: `mark:${uuid}` });
    const pl = MK.plate([n.title, n.subtitle], { fs });
    if (hoveredTok) pl.alpha = hoveredTok === me.id ? 0 : 0.25;
    const pw = Math.max(60, pl.width || 90), ph = Math.max(20, pl.height || 30);
    const spot = MK.claimPlateSpot("marknudge", c.x, me.y - 6 - ph / 2, pw, ph, { prefer: "up" });
    pl.position.set(spot.x, spot.y + ph / 2);
    labels.addChild(pl);
    const from = tokOf(n.fromTokenUuid);
    if (from && from !== me) {
      const fc = from.center ?? { x: from.x + from.w / 2, y: from.y + from.h / 2 };
      MK.dashLine(g, fc, c, { dash: 9, gap: 6, color: MK.PLATE_BG, alpha: 0.72, width: 5 });
      MK.dashLine(g, fc, c, { dash: 9, gap: 6, color: MK.GOLD, alpha: 0.9, width: 2.5 });
    }
  }
}

export function showMarkNudge(actorUuid, { title = "Judge (0 AP)?", subtitle = "", fromTokenUuid = "" } = {}) {
  if (!actorUuid) return;
  markNudges.set(actorUuid, { title, subtitle, fromTokenUuid });
  drawMarkNudges();
}
export function clearMarkNudge(actorUuid) {
  if (!actorUuid || !markNudges.delete(actorUuid)) return;
  drawMarkNudges();
}
export function clearAllMarkNudges() {
  if (!markNudges.size) return;
  markNudges.clear();
  drawMarkNudges();
}

export function registerMarkHooks() {
  // v0.0.162: a marked creature shows a crosshair on its token (for the marker's owners and the GM).
  Hooks.on("refreshToken", token => { drawQuarryMark(token); if (markNudges.size) drawMarkNudges(); });
  Hooks.on("canvasReady", () => { nudgeLayer = null; redrawQuarryMarks(); drawMarkNudges(); });
  Hooks.on("canvasTearDown", () => { nudgeLayer = null; MK.clearPlateSpots("marknudge"); });
  Hooks.on("canvasPan", () => { if (markNudges.size) drawMarkNudges(); });
  Hooks.on("twod12StackWaiting", set => { const next = set instanceof Set ? set : new Set(); if ([...next].join() === [...rxWaiting].join()) return; rxWaiting = next; if (markNudges.size) drawMarkNudges(); });
  Hooks.on("hoverToken", (token, hovered) => { const id = hovered ? token?.id ?? null : (hoveredTok === token?.id ? null : hoveredTok); if (id === hoveredTok) return; hoveredTok = id; if (markNudges.size) drawMarkNudges(); });
  // D35: what the cached marks depend on (a marker's token image or ownership, an unlinked marker's token, a world actor)
  for (const h of ["createToken", "deleteToken", "createActor", "deleteActor"]) Hooks.on(h, forgetQuarryMarks);
  Hooks.on("updateToken", (doc, ch) => { if (ch && ("texture" in ch || "ring" in ch || "actorLink" in ch || "actorId" in ch || "delta" in ch)) forgetQuarryMarks(); });
  Hooks.on("updateActor", (actor, ch) => { if (ch && ("ownership" in ch || "prototypeToken" in ch || "img" in ch)) forgetQuarryMarks(); });
  Hooks.on("updateActor", (actor, change) => { const f = change?.flags?.twod12; if (f && ("quarry" in f || "-=quarry" in f || "marks" in f || "-=marks" in f)) redrawQuarryMarks(); });
  // v0.0.898: a hex comes and goes with its Effect
  for (const h of ["createActiveEffect", "deleteActiveEffect", "updateActiveEffect"]) Hooks.on(h, effect => { if (effect?.parent?.documentName === "Actor" && (isHexEffect(effect.flags?.[F]) || wovenBy(effect.flags?.[F]))) redrawQuarryMarks(); });
  // The marked creature dies or goes Down: the mark ends, and the marker's "When the creature it marked goes Down" messages are posted (the active GM).
  Hooks.on("createActiveEffect", async effect => {
    if (!game.user.isActiveGM) return;
    if (!["dead", "unconscious", "desperate", "dying", "shattered"].some(s => effect.statuses?.has?.(s))) return;
    const a = effect.parent;
    if (a?.documentName !== "Actor") return;
    const uuids = new Set((a.isToken ? [a.token] : (a.getActiveTokens?.() ?? []).map(t => t.document)).filter(Boolean).map(d => d.uuid));
    for (const marker of markers()) {
      const q = quarryOf(marker);
      if (!q || !uuids.has(q.uuid)) continue;
      await marker.unsetFlag(F, "quarry");
      await postMessages(marker, "markDown", { mark: q.name });
      // v0.0.633 (I4 slice 2, Lucas's step 4): its Reactions to "the creature you marked goes Down" (Judge's 0R: the Reaction prompt, timer, stack)
      try { const { markedDownMoment } = await import("./moment.mjs"); markedDownMoment(marker, a, { kind: q.kind ?? "" }).catch(e => console.warn("twod12 | mark fell", e)); } catch (e) { console.warn("twod12 | mark fell", e); }
      showMarkNudge(marker.uuid, { title: q.kind === "judge" ? "Mark fell · Judge (0R)?" : "Mark fell · Re-Mark?", subtitle: `${q.name} went Down`, fromTokenUuid: q.uuid });
      // v0.0.243 (pack R): the class hook "the creature it marked goes Down" (Thrill of the Kill): once an encounter, +1 Escalation.
      try {
        const { escHooksOf, hookHolds, hookSite } = await import("./states.mjs"), { raiseEscalation } = await import("./escalation.mjs");
        // v0.0.771 (stage 7b): the hooks whose `when` names the creature it marked, over this one (the mark just ended: its kinds are given)
        const marks = new Set(["marked", ...(q.kind ? [String(q.kind)] : [])]);
        for (const h of escHooksOf(marker)) if (hookSite(h) === "mark" && game.combat?.started && hookHolds(h, marker, { actor: a, side: null, distance: null, becomes: new Set(["down"]), marks })) await raiseEscalation(marker, "hook", { label: `${h.source} (${q.name} goes Down)` });
      } catch (e) { console.warn("twod12 | Escalation hook (mark)", e); }
    }
  });
  // v0.0.411 (pack F3, Thrill of the Kill): a creature goes Down: each creature that damaged it in this combat and has the hook "an enemy it
  // has damaged goes Down" raises its Escalation (once an encounter: raiseEscalation's hook)
  Hooks.on("createActiveEffect", async effect => {
    if (!game.user.isActiveGM || !game.combat?.started) return;
    if (!["dead", "unconscious", "desperate", "dying", "shattered"].some(s => effect.statuses?.has?.(s))) return;
    const a = effect.parent;
    if (a?.documentName !== "Actor") return;
    const h = a.getFlag?.(F, "hurtBy");
    if (!h || h.combat !== game.combat.id) return;
    try {
      const { escHooksOf, hookHolds, hookSite } = await import("./states.mjs"), { raiseEscalation } = await import("./escalation.mjs");
      for (const u of h.by ?? []) {
        let who = null; try { who = await fromUuid(u); } catch (e) { who = null; }
        if (!who) continue;
        // v0.0.426 (the audit): an enemy of the one who damaged it (an ally hit by a Volley that later goes Down doesn't count)
        const wa = who.documentName === "Actor" ? who : who.actor, dw = Number(wa?.getActiveTokens?.()[0]?.document?.disposition ?? wa?.prototypeToken?.disposition), da = Number(a.getActiveTokens?.()[0]?.document?.disposition ?? a.prototypeToken?.disposition);
        if (Number.isFinite(dw) && Number.isFinite(da) && !(dw * da < 0)) continue;
        // v0.0.771 (stage 7b): the hooks whose `when` names an enemy it damaged, over this one (an enemy: the dispositions above)
        for (const x of escHooksOf(wa)) if (hookSite(x) === "damaged" && hookHolds(x, wa, { actor: a, side: "enemy", distance: null, becomes: new Set(["down"]) }, { "self:damaged:target": () => true })) await raiseEscalation(wa, "hook", { label: `${x.source} (${a.name} goes Down)` });
      }
    } catch (e) { console.warn("twod12 | Escalation hook (damaged)", e); }
  });
  // v0.0.224 (Lucas: the mark stayed after the combat): the combat ends (deleted): every mark of its creatures ends.
  Hooks.on("deleteCombat", async combat => {
    if (!game.user.isActiveGM) return;
    clearAllMarkNudges();
    for (const c of combat.combatants) { const a = c.actor; if (a && quarryOf(a)) await a.unsetFlag(F, "quarry"); if (a?.getFlag?.(F, "marks")) await a.unsetFlag(F, "marks"); }   // pack TALENTS-PT: the Bound Ally (EoE)
    try { await (await import("./objects.mjs")).endEncounterObjects(combat); } catch (e) { console.warn("twod12 | placed objects", e); }   // pack TALENTS-PT: the Ice Pillar (EoE)
    // v0.0.616: the effects that end with the encounter are ended once, by escalation.mjs resetAfterCombat (this second cleanup raced it)
    redrawQuarryMarks();
  });
  // An encounter starts: every mark ends; the "At the start of an encounter" messages are one stack card in the turn order (v0.0.345,
  // startstack.mjs; they were one message each).
  Hooks.on("combatStart", async combat => {
    if (!game.user.isActiveGM) return;
    clearAllMarkNudges();
    for (const c of combat.combatants) {
      const a = c.actor;
      if (!a) continue;
      if (quarryOf(a)) await a.unsetFlag(F, "quarry");
      if (a.getFlag?.(F, "marks")) await a.unsetFlag(F, "marks");   // pack TALENTS-PT: a Bound Ally from before the encounter
      try { await (await import("./automation.mjs")).applyEncounterStartEffects(a); } catch (e) { console.warn("twod12 | encounter effects", e); }   // v0.0.323
    }
    try { await (await import("./startstack.mjs")).postStartStack(combat); } catch (e) { console.warn("twod12 | start of the encounter", e); }
  });
}
