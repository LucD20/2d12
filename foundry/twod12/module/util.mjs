// Small helpers shared by every module (no Foundry needed, so the tests can load them).

/**
 * v0.0.277 (Lucas: "forced deletion key -=ignoreTerrain using legacy syntax" on every turn start): removes a key in an update.
 * unset("flags.twod12.lean") is { "flags.twod12.lean": ForcedDeletion } where Foundry has it (V14), else the old { "flags.twod12.-=lean": null }.
 */
export function unset(path) {
  const FD = globalThis.foundry?.data?.operators?.ForcedDeletion;
  if (FD) return { [path]: new FD() };
  const k = String(path).split(".");
  k[k.length - 1] = `-=${k[k.length - 1]}`;
  return { [k.join(".")]: null };
}

/** v0.0.916: a chip's handler tells who it went to (actors, tokens, { name } or names; [] = nobody was targeted), when the click asked: ctx.went, a
 *  typed chat message's (typedmsg.mjs). A window closed, a roll given up: it tells nothing. */
export function wentTo(ctx, list) {
  const w = ctx?.went; if (!w) return;
  const names = [list ?? []].flat().map(x => (typeof x === "string" ? x : x?.name)).filter(Boolean);
  if (names.length) w.names.push(...names); else w.none = true;
}
/** Escape text for HTML (text and double-quoted attributes). */
/** v0.0.295 (Lucas): the Vs. value in its color: AD and WD as the NPC Builder (the Weapon / Power Modifier's), an Attribute (or its Save) in the Attribute's. */
export const VS_COLORS = { ad: "#9a4a00", wd: "#5b3a9e", body: "#7a1626", mind: "#17327a", appeal: "#6b4e00", instinct: "#14532d" };
export function vsColored(vs) {
  const e = String(vs ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return e.replace(/\b(AD|WD)\b|\b(Body|Mind|Appeal|Instinct)( Save)?\b/g, (m, d, a) => `<span class="vsv" style="color:${VS_COLORS[(d ?? a).toLowerCase()]};font-weight:700">${m}</span>`);
}
/** v0.0.314 (pack AU, the AD / WD coloring): the kind of a Vs. word for its color class ("ad", "wd", "adwd", an Attribute, or ""): "AD", "WD 13", "AD/WD", "Bo", "App Save". */
export function vsKind(label) {
  const t = String(label ?? "").trim();
  if (/^AD\b.*\bWD\b/i.test(t)) return "adwd";
  if (/^AD\b/.test(t)) return "ad";
  if (/^WD\b/.test(t)) return "wd";
  const a = t.match(/^(Bo|Mi|Ap|In)/i);
  return a ? ({ bo: "body", mi: "mind", ap: "appeal", in: "instinct" })[a[1].toLowerCase()] : "";
}
/** v0.0.623 (the conditions' line icons, tools/gen-condition-icons.mjs): is this one of the system's condition icons (drawn as a glyph)? */
export const isCondGlyph = img => String(img ?? "").includes("systems/twod12/icons/conditions/");
/** v0.0.623: the inline mask of a glyph (inline, so the path resolves against the page as an <img>'s does, not against a stylesheet). */
export const glyphStyle = img => { const u = String(img ?? "").replace(/['"()\\\s]/g, "").replace("/icons/conditions/token/", "/icons/conditions/"); /* v0.0.626: the line, not the token's plate */ return `-webkit-mask-image:url('${u}');mask-image:url('${u}')`; };
/** v0.0.623: a picture: a condition icon as a mask filled with the theme's ink (.ui-glyph; it reads in dark and light), else the image itself. */
export const condGlyphHtml = (img, cls = "") => (isCondGlyph(img)
  ? `<span class="ui-glyph${cls ? ` ${cls}` : ""}" style="${glyphStyle(img)}" aria-hidden="true"></span>`
  : `<img${cls ? ` class="${cls}"` : ""} src="${String(img ?? "").replace(/"/g, "&quot;")}" alt="">`);
/** v0.0.907: a condition's painted picture (icons/conditions/painted, tools/icon-art.mjs COND_ART), for a sheet's list and the effects dock; any other picture as it is. */
export const condPic = img => String(img ?? "").replace(/(twod12\/icons\/conditions\/)(?:token\/|painted\/)?([^/]+\.svg)$/, "$1painted/$2");
export const condPicHtml = img => `<img src="${condPic(img).replace(/"/g, "&quot;")}" alt="">`;
export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/** The first Tier a card's Tier label stands for ("Tiers 1–3" 1, "Tier 1 or 2" 1, "Tier 2 or 3" 2, "Tier 3" 3): the card model's (cardmodel.mjs
 *  re-exports it) and the Save card's quiet Tier lines (chatcards.mjs, v0.0.431). */
export const tierOfLabel = l => (/^Tiers? 1/.test(l) ? 1 : /^Tier 2/.test(l) ? 2 : 3);

/** The hover text of an effect or ability: its own "Hover text" if it has one, else the start of its description (plain text). */
/**
 * v0.0.253 (Lucas): the hover card of an effect or condition (a tooltip in the system's style): the name with its duration, a short description
 * (the item's, cut to its first sentences), and a small line with the controls. Shown through data-tooltip (Foundry renders it as HTML).
 */
export const shortText = (text, max = 260) => {
  const t = String(text ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max), end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  return (end > max * 0.4 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, "") + "\u2026").trim();
};
export const fxTipHtml = ({ name, dur = "", text = "", what = "", source = "", controls = "" }) => {   // v0.0.267: what (the effect's settings in a line)
  const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return `<div class="twod12 fxtip"><div class="ft-head"><b>${e(name)}</b>${dur ? `<span class="ft-dur">${e(dur)}</span>` : ""}</div>${text ? `<div class="ft-text">${e(shortText(text))}</div>` : ""}${what ? `<div class="ft-what">${e(shortText(what, 200))}</div>` : ""}${source ? `<div class="ft-src">${e(source)}</div>` : ""}${controls ? `<div class="ft-ctl">${e(controls)}</div>` : ""}</div>`;
};
/** v0.0.256: the attributes that make an element show an HTML card on hover: Foundry 13 reads data-tooltip-html, older versions data-tooltip (both are written). */
// v0.0.420 (Lucas, 2026-11-18, the tooltip review: "remove both", the hover cards among them): no hover card; kept as a name for its callers
export const tipAttrs = () => "";
export const hoverOf = (hover, description) => {
  const h = String(hover ?? "").trim().replace(/\{origin\}/g, "its origin");   // v0.0.323: the built text of an effect with no origin yet
  if (h) return h;
  return String(description ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().slice(0, 240);
};

/**
 * v0.0.358 (Lucas: "always use the first name of the actor, unless it is 'The'"): a creature's short name. "Aveline (Human Paladin, Smite, level 1)"
 * and "Aveline Dawnshield" are "Aveline"; "Ogre Chieftain" is "Ogre"; a name that starts with "The" keeps its next word ("The Herald", not "The").
 * Every place that shows only a first name uses it (the flanking overlay, the system's one-line chat messages).
 */
export function firstName(name) {
  const full = String(name ?? ""), w = full.replace(/\s*\([^()]*\)\s*$/, "").trim().split(/\s+/).filter(Boolean);
  if (!w.length) return full;
  return /^the$/i.test(w[0]) && w[1] ? `${w[0]} ${w[1]}` : w[0];
}
/**
 * The names in a line of HTML shortened to first names. names: the creatures' full names (the scene's tokens, the world's actors). Two creatures
 * that would get the same first name ("Ogre Chieftain", "Ogre Brute") keep their names without the parenthesis instead. Pure.
 */
export function shortNames(html, names) {
  const escH = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const list = [...new Set((names ?? []).map(n => String(n ?? "").trim()).filter(Boolean))], count = new Map();
  for (const n of list) { const f = firstName(n); count.set(f, (count.get(f) ?? 0) + 1); }
  const short = n => (count.get(firstName(n)) > 1 ? n.replace(/\s*\([^()]*\)\s*$/, "").trim() || n : firstName(n));
  let out = String(html ?? "");
  for (const n of list.sort((a, b) => b.length - a.length)) { const s = short(n); if (s === n) continue; for (const form of new Set([escH(n), n])) if (out.includes(form)) out = out.split(form).join(form === n ? s : escH(s)); }
  return out;
}

/* ---- v0.0.361 (PACK PERF): fewer redraws ---- */
/** The Combat flags that are only logs or the undo snapshot: a change of these alone redraws no sheet, strip or Zone (D27, D28, D30, D40). */
export const LOG_FLAG_KEYS = new Set(["encl", "dmgl", "enclog", "dmglog", "snapshot", "enclogAbbr", "encSnap"]);
/** Pure: is this update's diff only log lines (or the old snapshot)? `ch` is what the update hook receives. */
export function logOnlyChange(ch) {
  if (!ch || typeof ch !== "object") return false;
  const top = Object.keys(ch).filter(k => k !== "_id" && k !== "_stats");
  if (top.length !== 1 || top[0] !== "flags") return false;
  const fl = Object.keys(ch.flags ?? {});
  if (fl.length !== 1 || fl[0] !== "twod12") return false;
  const keys = Object.keys(ch.flags.twod12 ?? {});
  return keys.length > 0 && keys.every(k => LOG_FLAG_KEYS.has(k.replace(/^-=/, "")));
}
const soon = new Map();
/**
 * D27: an open window is drawn again once, `ms` after the last of a burst of asks (a turn start writes several documents, each with its hooks).
 * Only an app that is still open is drawn. Returns nothing; the draw is not awaited.
 */
export function renderSoon(app, ms = 60) {
  if (!app) return;
  clearTimeout(soon.get(app));
  soon.set(app, setTimeout(() => { soon.delete(app); try { if (app.rendered) app.render(); } catch (e) { console.warn("twod12 | redraw", e); } }, ms));
}
/** D30, D32, D40: `fn` runs once on the next animation frame, however often it is asked before then (setTimeout 16 ms where there are no frames). */
export function perFrame(fn) {
  let asked = false;
  const raf = globalThis.requestAnimationFrame ?? (f => setTimeout(f, 16));
  return () => { if (asked) return; asked = true; raf(() => { asked = false; fn(); }); };
}

/** v0.0.373: run fn after the earlier calls for the same key have finished (a per-creature queue; automation.mjs's turn-start Effects). */
const fxQueue = new Map();
export function oneAtATime(actor, fn) {
  const key = actor?.uuid ?? String(actor ?? "");
  const run = (fxQueue.get(key) ?? Promise.resolve()).catch(() => {}).then(fn);
  fxQueue.set(key, run);
  run.finally(() => { if (fxQueue.get(key) === run) fxQueue.delete(key); }).catch(() => {});
  return run;
}

/**
 * v0.0.614 (Lucas, playtest of v0.0.612: "ActiveEffect … does not exist!" in the console): deletes a creature's ActiveEffects, only those still
 * on it. Two paths often reach the same effect (a token's move and an area's refresh, an effect's own end and a cascade): the second one found it
 * gone, and the server refused its whole batch. The ids are checked just before the call; one gone meanwhile is dropped and the rest retried.
 */
// v0.0.616 (Lucas, checklist v0.0.615: "ActiveEffect … does not exist!" at the end of a combat): two cleanups of the same creature at once
// (each read the ids before the other deleted them) are run one after the other, a chain a creature, so the second reads what is left
const deleteChains = new Map();
export function deleteEffects(actor, ids, opts = {}) {
  const key = actor?.uuid ?? actor?.id ?? "";
  if (!key) return deleteEffectsNow(actor, ids, opts);
  const run = (deleteChains.get(key) ?? Promise.resolve()).then(() => deleteEffectsNow(actor, ids, opts));
  const tail = run.catch(() => {});
  deleteChains.set(key, tail);
  tail.then(() => { if (deleteChains.get(key) === tail) deleteChains.delete(key); });
  return run;
}
async function deleteEffectsNow(actor, ids, opts = {}) {
  const fx = actor?.effects;
  const there = id => (typeof fx?.has === "function" ? fx.has(id) : typeof fx?.get === "function" ? !!fx.get(id) : Array.isArray(fx) ? fx.some(e => e?.id === id) : true);
  const live = () => [...new Set((ids ?? []).map(x => x?.id ?? x).filter(Boolean))].filter(there);
  const first = live();
  if (!first.length) return [];
  try { return await actor.deleteEmbeddedDocuments("ActiveEffect", first, opts); } catch (e) {
    if (!/does not exist/i.test(String(e?.message ?? e))) throw e;
    const rest = live();
    return rest.length ? actor.deleteEmbeddedDocuments("ActiveEffect", rest, opts).catch(() => []) : [];
  }
}

/**
 * v0.0.617 (Lucas, checklist v0.0.616: "After clicking on the token to target, after using Judged, I couldnt select anything, had to change tools"):
 * a pick on the map makes the tokens unclickable while it is open. Two at once (Judge's question at the start of the encounter, then its target)
 * each saved and restored the layer's state, and the second put back the "off" the first had set. A count: the first keeps the original, the
 * last restores it. Returns the release (safe to call twice).
 */
export function holdTokenClicks(layer = globalThis.canvas?.tokens) {
  if (!layer) return () => {};
  if (!layer.__twod12NoPick) layer.__twod12PickOrig = layer.interactiveChildren;
  layer.__twod12NoPick = (layer.__twod12NoPick || 0) + 1; layer.interactiveChildren = false;
  let done = false;
  return () => {
    if (done) return; done = true;
    layer.__twod12NoPick = Math.max(0, (layer.__twod12NoPick || 1) - 1);
    if (!layer.__twod12NoPick) { layer.interactiveChildren = layer.__twod12PickOrig !== false; delete layer.__twod12PickOrig; }
  };
}

/** v0.0.911: the hues a heading can fade from (styles/primitives.css "Washes"): a Frequency, an Attribute, a pool, the Effects tab's two lists, a Path. */
export const WASHES = ["atwill", "turn", "round", "encounter", "daily", "reaction", "body", "mind", "appeal", "instinct", "vigor", "resolve", "cond", "fx",
  "air", "astral", "death", "earth", "fire", "nature", "veil", "water"];
/** Pure: the class of a heading's wash, with its space (" wh-round"); "" for what has no hue. */
export const wash = key => (WASHES.includes(key) ? ` wh-${key}` : "");

/**
 * v0.1.3 (the Effects review): an Aura or a Zone whose row reads what its own Effect changes ("while its origin has no Fire Resistance", giving its
 * origin Fire Resistance; the same through two Auras) would give it and take it at every refresh, for ever. givesInTurn: true when this give is the
 * third of one Effect to one creature within 3 seconds with nothing moved (where: the places of the creature and of the area): it is left off, the GM
 * told once. outOfReach: a creature no such row reaches now (keys: the rows that do) may be given it again.
 */
const givenAt = new Map(), leftOff = new Set();
export function givesInTurn(actorUuid, key, name = "", where = "") {
  const k = `${actorUuid}|${key}`, now = Date.now();
  if (leftOff.has(k)) return true;
  const was = givenAt.get(k), times = (was?.where === where ? was.times : []).filter(t => now - t < 3000);
  times.push(now); givenAt.set(k, { where, times });
  if (times.length < 3) return false;
  leftOff.add(k);
  console.warn(`twod12 | ${name || "an Effect"} is given and taken away in turn: its area's row reads something the Effect changes; left off`);
  globalThis.ui?.notifications?.warn?.(`${name || "An Effect"} is given and taken away in turn: its area's row reads something the Effect changes. It is left off.`);
  return true;
}
export function outOfReach(actorUuid, keys) {
  for (const k of [...leftOff]) if (k.startsWith(`${actorUuid}|`) && !keys.has(k.slice(actorUuid.length + 1))) { leftOff.delete(k); givenAt.delete(k); }
}
/** Pure: is this creature Down (at 0), or Unconscious, or dead? */
export const isDown = actor => !!(actor?.system?.atZero || actor?.statuses?.has?.("unconscious") || actor?.statuses?.has?.("dead"));
