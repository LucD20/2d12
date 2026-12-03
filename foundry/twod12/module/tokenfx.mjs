// v0.0.626 (Lucas, cond-icons: "very hard to see on a token"; he picked mockup foundry/mockups/token-icons "D with A"): the token's condition icons,
// laid out by the system. Each icon is the token set's file (a dark plate, tools/gen-condition-icons.mjs), a quarter of a square wide; the first ones
// go down the token's left side, the next down its right side (never across the face); past what both sides hold, the last plate reads "+N".
// A condition with a value shows it in a small square on the plate's corner. Foundry's own faint backing is not drawn. Wraps Token#_refreshEffects.
import { UI_HEX } from "./config.mjs";

const NUMS = "twod12-fxnums";
const hex = s => Number.parseInt(String(s).replace("#", ""), 16);

/**
 * Pure: where n icons go on a token w x h px, with icons of `size` px. -> { size, slots: [{ x, y }], more } where `more` (0 when all fit) is how
 * many the last slot stands for ("+N" on it).
 */
export function effectSlots(n, { w = 100, h = 100, size = 25 } = {}) {
  const per = Math.max(1, Math.floor(h / size)), max = w >= size * 2 ? per * 2 : per;
  const shown = Math.min(n, max), slots = [];
  for (let i = 0; i < shown; i++) slots.push(i < per ? { x: 0, y: i * size } : { x: w - size, y: (i - per) * size });
  return { size, slots, more: n > max ? n - max + 1 : 0 };
}

/** Pure: the value an Effect shows on its plate ("" for none): its number (Vulnerable 2, Slowed 2). */
export function effectNumber(e) {
  const v = Math.trunc(Number(e?.flags?.twod12?.value ?? e?.getFlag?.("twod12", "value")));
  return Number.isFinite(v) && v > 0 ? String(v) : "";
}

const srcOf = sprite => String(sprite?.texture?.baseTexture?.resource?.src ?? sprite?.texture?.source?.resource?.src ?? sprite?.texture?.baseTexture?.cacheId ?? sprite?.texture?.source?.label ?? "");
/** The Effect each icon stands for, matched by its picture, in order (an icon with no match gets none). */
function effectsOfIcons(token, icons) {
  const left = [...(token.actor?.temporaryEffects ?? [])].filter(e => e?.img);
  return icons.map(sp => {
    const src = decodeURIComponent(srcOf(sp));
    const k = left.findIndex(e => src && src.endsWith(String(e.img)));
    return k < 0 ? null : left.splice(k, 1)[0];
  });
}

function badge(PIXIx, text, x, y, size, wide = false) {
  const g = new PIXIx.Container();
  const fs = Math.max(7, Math.round(size * 0.38)), bw = wide ? size * 0.62 : size * 0.42, bh = size * 0.42;
  const bg = new PIXIx.Graphics();
  bg.lineStyle?.(Math.max(1, size * 0.03), hex(UI_HEX.ruleGold), 1);
  bg.beginFill?.(hex(UI_HEX.bg), 1);
  bg.drawRoundedRect?.(0, 0, bw, bh, Math.max(1, size * 0.06));
  bg.endFill?.();
  const PT = globalThis.foundry?.canvas?.containers?.PreciseText ?? globalThis.PreciseText ?? PIXIx.Text;
  const t = new PT(text, { fontFamily: '"Source Sans 3", system-ui, sans-serif', fontSize: fs, fontWeight: "700", fill: hex(UI_HEX.ink) });
  t.anchor?.set?.(0.5, 0.5);
  t.position.set(bw / 2, bh / 2);
  g.addChild(bg, t);
  g.position.set(x + size - bw * 0.78, y + size - bh * 0.78);
  return g;
}

/** Lays out one token's icons (after Foundry's own pass). */
export function layoutTokenEffects(token) {
  const fx = token?.effects, PIXIx = globalThis.PIXI;
  if (!fx || !PIXIx) return;
  const old = (token.children ?? []).find(c => c.name === NUMS);
  if (old) { token.removeChild(old); old.destroy({ children: true }); }
  const icons = (fx.children ?? []).filter(c => c !== fx.bg && c !== fx.overlay && c.name !== NUMS);
  fx.bg?.clear?.();   // the plates are in the files: no backing
  if (!icons.length) return;
  const gs = canvas?.dimensions?.size ?? 100;
  const { size, slots, more } = effectSlots(icons.length, { w: token.w ?? gs, h: token.h ?? gs, size: Math.round(gs / 4) });
  const nums = new PIXIx.Container();
  nums.name = NUMS; nums.eventMode = "none";
  nums.position.set(fx.x ?? 0, fx.y ?? 0);
  const of = effectsOfIcons(token, icons);
  icons.forEach((sp, i) => {
    const at = slots[i];
    if (!at) { sp.visible = false; return; }
    sp.visible = true;
    sp.width = sp.height = size;
    sp.position.set(at.x, at.y);
    const last = more && i === slots.length - 1;
    const n = last ? `+${more}` : effectNumber(of[i]);
    if (n) nums.addChild(badge(PIXIx, n, at.x, at.y, size, n.length > 1));
  });
  token.addChild(nums);
}

export function registerTokenFx() {
  Hooks.once("setup", () => {
    const proto = CONFIG.Token?.objectClass?.prototype ?? foundry.canvas?.placeables?.Token?.prototype;
    const orig = proto?._refreshEffects;
    if (typeof orig !== "function") { console.warn("twod12 | token icons: Token#_refreshEffects not found; Foundry's layout kept"); return; }
    proto._refreshEffects = function (...args) {
      const out = orig.apply(this, args);
      try { layoutTokenEffects(this); } catch (e) { console.warn("twod12 | token icons", e); }
      return out;
    };
  });
  // a value changed (Vulnerable 1 to 2) keeps the same picture: its token lays its icons out again, so the number follows
  Hooks.on("updateActiveEffect", e => {
    const actor = e?.parent?.documentName === "Actor" ? e.parent : null;
    for (const t of actor?.getActiveTokens?.() ?? []) { try { t.renderFlags?.set?.({ refreshEffects: true }); } catch (err) { /* none */ } }
  });
}
