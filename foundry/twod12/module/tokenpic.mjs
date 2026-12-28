// v0.0.956 (Lucas: "All things that use subject token aren't taking the size into account"): a token's picture off the map, at the size it has in its
// frame there. tokenPic reads the picture and its scale from the token; the scale travels in the address (`ragde.webp#tk=1.5`: a browser ignores it),
// so every list, flag and card that carries a picture carries its scale too. picHtml draws it: above 1 it stands out of its frame and fades in a
// circle (primitives.css, "A token's picture").
import { esc } from "./util.mjs";

const K_MIN = 0.4, K_MAX = 4;
/** Pure: Foundry's ring starts at 2/3 of its subject's picture (the rest is room for the ring and what stands out of it): with the ring as the
 *  frame, the whole picture is 1.5 times the frame (v0.0.965; before, all of it was fitted in, and a figure stood a third too small). */
export const RING_PIC = 1.5;
/** Pure: how far past the frame's edge a big picture shows before it has faded out (1 = the frame's radius). Also --tk-out in primitives.css. */
export const PIC_OUT = 1.28;
/** v0.1.25: while a token's change is animated Foundry writes each step into its document, and nothing redraws a list at the end: what it goes to is read instead. */
function settled(d) {
  const on = d?.object?.animationContexts;
  if (!on?.size) return d;
  const to = [...on.values()].reverse().map(c => c?.to ?? d._source), last = f => { for (const x of [...to, d]) { const v = f(x ?? {}); if (v !== undefined) return v; } };
  return { ring: { enabled: d.ring?.enabled, subject: { texture: last(x => x.ring?.subject?.texture), scale: last(x => x.ring?.subject?.scale) } },
    texture: { src: last(x => x.texture?.src), scaleX: last(x => x.texture?.scaleX), scaleY: last(x => x.texture?.scaleY) } };
}
const docOf = t => settled(t?.document?.texture ? t.document : t);
const num = v => { const n = Math.abs(Number(v)); return n > 0 ? n : 1; };

/** Pure: a token's picture against its frame. With a Dynamic Token Ring the ring is the frame: RING_PIC times the subject's own scale, which Foundry
 *  reads only with a subject picture (the token's Scale grows the ring too, so it doesn't count). Without a ring, the token's Scale. */
export function picScale(t) {
  const d = docOf(t);
  if (!d) return 1;
  const k = d.ring?.enabled ? RING_PIC * (d.ring.subject?.texture ? num(d.ring.subject.scale) : 1) : Math.max(num(d.texture?.scaleX), num(d.texture?.scaleY));
  return Math.round(Math.min(K_MAX, Math.max(K_MIN, k)) * 100) / 100;
}
/** Pure: the picture of a token (a Token, its document or a prototype token) with its scale, "" when it has none. A ring's subject picture comes first. */
export function tokenPic(t) {
  const d = docOf(t), src = (d?.ring?.enabled && d.ring.subject?.texture) || d?.texture?.src || "";
  const k = src ? picScale(d) : 1;
  return k === 1 ? src : `${src}#tk=${k}`;
}
/** Pure: a picture's address and its scale. */
export function splitPic(img) {
  const m = /^(.*)#tk=([\d.]+)$/.exec(String(img ?? ""));
  return m ? { src: m[1], k: Number(m[2]) || 1 } : { src: String(img ?? ""), k: 1 };
}

const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
/**
 * Pure: the <img> of a creature's picture. At scale 1 a plain <img>. framed: the element around it is the frame (a box with its own border), so the
 * picture alone is scaled. Else the <img> itself has the border: it stays as an empty frame (cls on it) and the picture lies over it.
 */
export function picHtml(img, { cls = "", framed = false } = {}) {
  const { src, k } = splitPic(img), c = cls ? ` class="${cls}"` : "";
  if (k === 1) return `<img${c} src="${esc(src)}" alt="">`;
  const pic = extra => `<img class="${extra}tkp${k > 1 ? " big" : ""}" style="--tk:${k}" src="${esc(src)}" alt="">`;
  return framed ? pic(cls ? `${cls} ` : "") : `<span class="tkf"><img${c} src="${BLANK}" alt="">${pic("over ")}</span>`;
}

/** A faint picture of a token on the map (where a move stops), over the w x h box at x, y, at the token's own size. t: a token or a picture's address.
 *  In Foundry's Grid fit mode the ring fills the box, as a frame; in the Standard one the whole picture does. */
export function ghostSprite(t, { x, y, w, h, alpha = 0.35 }) {
  const pic = splitPic(typeof t === "string" ? t : tokenPic(t)), src = pic.src;
  if (!src) return null;
  const k = typeof t !== "string" && docOf(t)?.ring?.enabled && CONFIG.Token?.ring?.isGridFitMode === false ? pic.k / RING_PIC : pic.k;
  const sp = PIXI.Sprite.from(src);
  sp.alpha = alpha; sp.width = w * k; sp.height = h * k;
  sp.position.set(x - (w * (k - 1)) / 2, y - (h * (k - 1)) / 2);
  return sp;
}

let fade = null;
/** The round, soft-edged mask of a big picture on the map (a seal of a mark), of radius r (the frame's). */
export function fadeMask(r) {
  if (!fade || fade.destroyed) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 64 / PIC_OUT, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    fade = PIXI.Texture.from(c);
  }
  const m = new PIXI.Sprite(fade);
  m.anchor.set(0.5); m.width = m.height = r * PIC_OUT * 2;
  return m;
}
