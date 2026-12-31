// The token's condition icons, drawn by the system in a layer of its own (Lucas's mockup foundry/mockups/token-icons, "D with A", v0.0.626).
// v0.0.627 (Lucas, v0.0.626 report: the icons came out bare and in Foundry's column; "this area of the token always takes awhile to get right"):
// v0.0.626 rewrote Foundry's own icon sprites inside Token#_refreshEffects, which depends on how V14 builds them. Now Foundry's icons are only hidden,
// and this layer draws the token's Effects itself from the actor, after every refresh of the token (the refreshToken hook), so nothing of Foundry's
// layout is relied on. What else draws on a token (read before changing this area):
//   - healthbar.mjs: the HP bar (Token#_drawBar) and the state overlay (the rim and the DEAD / Bloodied ribbon), put BELOW token.effects;
//   - mark.mjs: the Quarry / Judge ring with its badge on the bottom right ("twod12-quarry");
//   - condline.mjs: the Show Conditions plates under the name ("twod12-condline");
//   - Foundry: the ring, the name plate, the target pips, the overlay icon of a "defeated" Effect (kept: it is Foundry's own, drawn big).
// Each condition is its painted picture (icons/conditions/painted, v0.0.948) on a plate drawn here, whichever set its Effect points at; any other picture gets a plate drawn here. A quarter of a square wide; the first ones go down the token's left side,
// the next down its right side (never across the face); past what both sides hold, the last plate reads "+N". A condition with a value shows it in
// a small square on the plate's corner.
import { UI_HEX } from "./config.mjs";
import { shadowed } from "./rulequery.mjs";

const LAYER = "twod12-fxicons";
/** v0.0.629 (Lucas: "the discs as an optional setting, on by default"): the client setting conditionDiscs; on, tokenhalo.mjs draws the icons as
 *  discs round the token and this file's square plates are off. */
export const discsOn = () => { try { return globalThis.game?.settings?.get?.("twod12", "conditionDiscs") !== false; } catch (e) { return true; } };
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

/** Pure: the picture a token shows for an Effect's img: a system condition always its painted picture (v0.0.948; it was the token set's line); else the img itself. */
export function tokenIconOf(img) {
  const s = String(img ?? "");
  const m = s.match(/^(.*systems\/twod12\/icons\/conditions\/)(?:token\/)?([^/]+\.svg)$/);
  return m ? { src: `${m[1]}painted/${m[2]}`, plate: true } : { src: s, plate: true };
}

/** Pure: the icons a token shows: Effects with a picture, not the one Foundry draws big over it (a "defeated" overlay). */
export function tokenIcons(effects) {
  return [...(effects ?? [])].filter(e => e?.img && !e?.flags?.core?.overlay && !e?.disabled).map(e => ({ ...tokenIconOf(e.img), n: effectNumber(e) }));
}

/** v0.0.628 (Lucas, v0.0.627: "Nothing shows on the tokens now"): the Effects a token shows, read the way that works on this Foundry: the actor's
 *  temporaryEffects when it lists any, else its applied Effects that ask for an icon (showIcon 2, the system's; 1 a temporary one or a status). */
export function shownEffects(actor) {
  const list = v => { try { return v ? [...(typeof v[Symbol.iterator] === "function" ? v : Object.values(v))] : []; } catch (e) { return []; } };
  // v0.0.779 (the new Stacking; Lucas, Q6): one icon an effect: an instance that doesn't apply (rulequery.mjs shadowed) isn't drawn
  let off = null;
  try { off = shadowed(actor); } catch (e) { off = null; }
  const shown = e => !off?.has?.(e?.id);
  const temp = list(actor?.temporaryEffects);
  if (temp.length) return temp.filter(shown);
  return list(actor?.appliedEffects ?? actor?.effects).filter(e => e?.active !== false && !e?.disabled && shown(e)
    && (e?.showIcon === 2 || ((e?.showIcon ?? 1) === 1 && (e?.isTemporary || (e?.statuses?.size ?? e?.statuses?.length ?? 0) > 0))));
}

function badge(text, x, y, size, wide = false) {
  const g = new PIXI.Container();
  const fs = Math.max(7, Math.round(size * 0.38)), bw = wide ? size * 0.62 : size * 0.42, bh = size * 0.42;
  const bg = new PIXI.Graphics();
  bg.lineStyle?.(Math.max(1, size * 0.03), hex(UI_HEX.ruleGold), 1);
  bg.beginFill?.(hex(UI_HEX.bg), 1);
  bg.drawRoundedRect?.(0, 0, bw, bh, Math.max(1, size * 0.06));
  bg.endFill?.();
  const PT = globalThis.foundry?.canvas?.containers?.PreciseText ?? globalThis.PreciseText ?? PIXI.Text;
  const t = new PT(text, { fontFamily: '"Source Sans 3", system-ui, sans-serif', fontSize: fs, fontWeight: "700", fill: hex(UI_HEX.ink) });
  t.anchor?.set?.(0.5, 0.5);
  t.position.set(bw / 2, bh / 2);
  g.addChild(bg, t);
  g.position.set(x + size - bw * 0.78, y + size - bh * 0.78);
  return g;
}
function plate(x, y, size) {
  const g = new PIXI.Graphics();
  g.lineStyle?.(Math.max(1, size * 0.04), hex(UI_HEX.ruleGold), 1);
  g.beginFill?.(hex(UI_HEX.bg), 1);
  g.drawRoundedRect?.(x + 0.5, y + 0.5, size - 1, size - 1, Math.max(1, size * 0.1));
  g.endFill?.();
  return g;
}

const loadTex = src => (globalThis.foundry?.canvas?.loadTexture ?? globalThis.loadTexture)?.(src);

/** Foundry's own small icons (its big "defeated" overlay excepted). */
const foundrySmall = token => (token.effects?.children ?? []).filter(c => !(c === token.effects.overlay || (c.width ?? 0) >= (token.w ?? 100) * 0.5));
const told = new Set();
/** Once per token and reason, in the console: why the system's icons are not drawn (Foundry's are then left as they are). */
const tell = (token, why) => { const k = `${token.id}:${why}`; if (told.has(k)) return; told.add(k); console.warn(`twod12 | token icons: ${token.name}: ${why}; Foundry's icons kept`); };

/** Draws one token's icons (again only when what it shows changed). Foundry's small icons are hidden only once this layer has drawn them. */
export async function drawTokenIcons(token) {
  if (!token || token.destroyed || !globalThis.PIXI) return;
  if (discsOn()) { const l = (token.children ?? []).find(c => c.name === LAYER); if (l) { token.removeChild(l); l.destroy({ children: true }); } return; }   // the discs draw them
  const icons = tokenIcons(shownEffects(token.actor));
  const theirs = foundrySmall(token);
  let layer = (token.children ?? []).find(c => c.name === LAYER);
  if (!icons.length) {
    if (layer) { token.removeChild(layer); layer.destroy({ children: true }); }
    if (theirs.some(c => c.visible !== false)) tell(token, `Foundry draws ${theirs.length} icon(s) but no Effect with a picture was found on the actor`);
    return;
  }
  const gs = canvas?.dimensions?.size ?? 100, w = token.w || gs, h = token.h || gs, size = Math.round(gs / 4);
  const key = JSON.stringify([w, h, size, icons]);
  if (layer && !layer.destroyed && layer._twod12Key === key) { placeLayer(token, layer); for (const c of theirs) c.visible = false; return; }
  const gen = (token._twod12FxGen ?? 0) + 1;
  token._twod12FxGen = gen;
  const { slots, more } = effectSlots(icons.length, { w, h, size });
  const texs = await Promise.all(icons.slice(0, slots.length).map(i => Promise.resolve(loadTex(i.src)).catch(() => null)));
  if (token.destroyed || token._twod12FxGen !== gen) return;   // a later draw won
  const next = new PIXI.Container();
  next.name = LAYER; next.eventMode = "none"; next._twod12Key = key;
  slots.forEach((at, i) => {
    const icon = icons[i], tex = texs[i];
    if (icon.plate || !tex) next.addChild(plate(at.x, at.y, size));
    if (tex) {
      const sp = new PIXI.Sprite(tex), inset = icon.plate ? Math.max(2, Math.round(size * 0.12)) : 0;
      sp.width = sp.height = size - inset * 2;
      sp.position.set(at.x + inset, at.y + inset);
      next.addChild(sp);
    }
    const last = more && i === slots.length - 1;
    const n = last ? `+${more}` : icon.n;
    if (n) next.addChild(badge(n, at.x, at.y, size, n.length > 1));
  });
  layer = (token.children ?? []).find(c => c.name === LAYER);
  if (layer) { token.removeChild(layer); layer.destroy({ children: true }); }
  placeLayer(token, next);
  if (!next.parent || !next.children.length) { tell(token, "the layer could not be placed"); return; }
  for (const c of foundrySmall(token)) c.visible = false;
}
/** Over everything else the token holds: its frame, its bars, its state (v0.1.75, Lucas: the icons were under the selection). */
function placeLayer(token, layer) {
  if (layer.parent !== token || token.children.at(-1) !== layer) token.addChild(layer);
  layer.zIndex = 1 + Math.max(0, ...token.children.filter(c => c !== layer).map(c => Number(c.zIndex) || 0));
  layer.position.set(0, 0);
  layer.visible = true;
}

const redrawActor = actor => { for (const t of actor?.getActiveTokens?.() ?? []) drawTokenIcons(t).catch(e => console.warn("twod12 | token icons", e)); };

/** v0.0.628: game.twod12.tokenIcons() in the console (F12), with a token selected: what the system and Foundry each draw on it. */
export function tokenIconsInfo(token = canvas?.tokens?.controlled?.[0]) {
  if (!token) return "Select a token first.";
  const layer = (token.children ?? []).find(c => c.name === LAYER);
  const fx = shownEffects(token.actor);
  return { token: token.name, foundryVersion: game.version, temporaryEffects: [...(token.actor?.temporaryEffects ?? [])].length, effectsFound: fx.map(e => `${e.name} (${e.img})`),
    foundryIcons: (token.effects?.children ?? []).map(c => `${c.constructor?.name} ${Math.round(c.width ?? 0)}px visible:${c.visible}`),
    layer: layer ? { children: layer.children.length, index: token.children.indexOf(layer), effectsIndex: token.children.indexOf(token.effects), visible: layer.visible, worldVisible: layer.worldVisible } : "none" };
}

export function registerTokenFx() {
  // after any refresh of a token (Foundry's own icons drawn again, a resize, a move): hide Foundry's, draw ours when what they show changed
  Hooks.on("refreshToken", t => { drawTokenIcons(t).catch(e => console.warn("twod12 | token icons", e)); });
  Hooks.on("canvasReady", () => { for (const t of canvas.tokens?.placeables ?? []) drawTokenIcons(t).catch(() => {}); });
  for (const h of ["createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) {
    Hooks.on(h, e => { const a = e?.parent?.documentName === "Actor" ? e.parent : null; if (a) queueMicrotask(() => redrawActor(a)); });
  }
}
