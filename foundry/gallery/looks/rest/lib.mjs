// What every page of this mockup shares: the look and theme from the address, the least of Foundry the live modules need (the card gallery's
// stubs, foundry/gallery/gallery.mjs), stand-ins for Font Awesome (not in the repository), a Foundry window's frame, a caption.
//   gN.html?look=modern|classic&theme=dark|light
export const q = new URLSearchParams(location.search);
export const THEME = q.get("theme") === "light" ? "light" : "dark", LOOK = q.get("look") === "classic" ? "classic" : "modern";
document.body.classList.add(`theme-${THEME}`);
document.documentElement.classList.add("twod12-type");
document.documentElement.classList.toggle("look-classic", LOOK === "classic");
export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const deepClone = o => JSON.parse(JSON.stringify(o ?? null));
export const SETTINGS = { highlightTraits: true, designerMode: false, enforceHands: true, carousel: true, carouselHideDead: false, showOdds: true, lightDimBelow: 0.7, lightDarkBelow: 0.4, timeBar: true };
const enrichers = [];
export async function enrichHTML(text, options = {}) {
  let s = String(text ?? "");
  for (const e of enrichers) {
    const re = new RegExp(e.pattern.source, e.pattern.flags.includes("g") ? e.pattern.flags : e.pattern.flags + "g"), parts = []; let last = 0;
    for (const m of s.matchAll(re)) { parts.push(s.slice(last, m.index)); try { const el = await e.enricher(m, options); parts.push(el ? (el.outerHTML ?? String(el)) : m[0]); } catch (err) { parts.push(m[0]); } last = m.index + m[0].length; }
    parts.push(s.slice(last)); s = parts.join("");
  }
  return s.replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, "<a class=\"content-link\">$1</a>");
}
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, DialogV2: {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: { enrichHTML } } }, sheets: {}, handlebars: {} }, utils: { deepClone, setProperty() {}, getProperty: (o, k) => k.split(".").reduce((a, b) => a?.[b], o), debounce: f => f, mergeObject: (a, b) => ({ ...a, ...b }), randomID: () => "id" + Math.random().toString(36).slice(2, 8) }, abstract: {}, data: { fields: {} }, documents: {}, canvas: {} };
globalThis.CONFIG = { TextEditor: { enrichers }, statusEffects: [], time: {}, Canvas: {} };
globalThis.game = { settings: { get: (s, k) => SETTINGS[k] ?? false, register() {}, settings: new Map() }, user: { isGM: true, id: "gm", targets: new Set(), getFlag: () => undefined }, users: [], combat: null, combats: [], items: [], actors: [], messages: { contents: [] }, packs: new Map(), i18n: { localize: k => k }, time: { worldTime: 0 } };
globalThis.Hooks = { on() {}, once() {}, call() {}, callAll() {} };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.canvas = { tokens: { placeables: [], controlled: [] }, scene: null };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "Token", "TokenDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;

/* Font Awesome's stand-ins: the older mockups' drawings (mockups/npc-hud-icons.mjs) and a few lines of this mockup's own */
const { ICONS } = await import("../../../mockups/npc-hud-icons.mjs");
const LINE = {   // 24 x 24, stroked
  "backward-step": "M18 5v14L8 12zM6 5v14", "power-off": "M12 3v8M6.5 6.5a8 8 0 1 0 11 0", "chevron-left": "M15 5l-7 7 7 7", "magnifying-glass": "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20",
  "ruler": "M3 16L16 3l5 5L8 21zM7 14l1.5 1.5M10 11l1.5 1.5M13 8l1.5 1.5", "border-all": "M4 4h16v16H4zM12 4v16M4 12h16", "ghost": "M5 20V11a7 7 0 0 1 14 0v9l-2.5-2-2.3 2-2.2-2-2.2 2-2.3-2zM9.5 10.5v1M14.5 10.5v1",
  "clock": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2", "moon": "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z", "circle-half-stroke": "M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18", "bed": "M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M6.5 9.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z",
  "mountain": "M3 19l6-11 3.5 5.5L15 10l6 9z", "arrows-up-down": "M8 4v16M5 7l3-3 3 3M16 20V4M13 17l3 3 3-3", "people-group": "M12 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6.5 19v-2a5.5 5.5 0 0 1 11 0v2M5 8.5a2 2 0 1 0 0 4M19 8.5a2 2 0 1 1 0 4M2.5 18v-1.5a3 3 0 0 1 2-2.8M21.5 18v-1.5a3 3 0 0 0-2-2.8",
  "border-none": "M4 4h2M9 4h2M14 4h2M19 4h1v1M4 9v2M4 14v2M4 19v1h1M9 20h2M14 20h2M20 9v2M20 14v2M19 20h1v-1", "vector-square": "M5 5h3v3H5zM16 5h3v3h-3zM5 16h3v3H5zM16 16h3v3h-3zM8 6.5h8M8 17.5h8M6.5 8v8M17.5 8v8",
  "palette": "M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.5-1.5-.5-2.5S14.5 15 16 15h2a3 3 0 0 0 3-3 9 9 0 0 0-9-9zM7.5 12h.01M9.5 8h.01M14.5 7.5h.01", "toolbox": "M4 9h16v10H4zM9 9V6h6v3M4 13h16M11 12v2M13 12v2",
  "forward": "M4 6l7 6-7 6zM13 6l7 6-7 6z", "backward": "M20 6l-7 6 7 6zM11 6l-7 6 7 6z", "calendar-days": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", "shoe-prints": "M7 4c2 0 3 2 3 4s-1 3-1 5H6c0-2-1-3-1-5s0-4 2-4zM6 15h3v2a1.5 1.5 0 0 1-3 0zM17 7c2 0 2 2 2 4s-1 3-1 5h-3c0-2-1-3-1-5s1-4 3-4z",
  "eye-low-vision": "M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 4l16 16", "arrows-to-dot": "M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM4 12h4M16 12h4M12 4v4M12 16v4", "circle-dot": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  "people-arrows": "M7 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4 19v-3a3 3 0 0 1 6 0v3M14 19v-3a3 3 0 0 1 6 0v3M10 13h4M12.5 11.5L14 13l-1.5 1.5", "layer-plus": "M12 4l8 4-8 4-8-4zM4 13l8 4 8-4", "wand-sparkles": "M4 20L14 10M17 3l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z",
  "circle-xmark": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9l6 6M15 9l-6 6", "circle-check": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.5l3 3 5-6", "clock-rotate-left": "M4 5v4h4M4.5 9A8.5 8.5 0 1 1 3.5 12M12 8v4.5l3 1.5", "bars": "M4 6h16M4 12h16M4 18h16",
  "floppy-disk": "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6", "filter": "M4 5h16l-6 7v6l-4 2v-8z", "sun": "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2", "cloud-sun": "M8 5v1.5M4 9H2.5M4.5 5.5l1 1M7 17h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.5 1A3 3 0 0 0 7 17zM6 9a2.5 2.5 0 0 1 4-1",
  "compass-drafting": "M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM11 7L6 20M13 7l5 13M4 13a9 9 0 0 0 16 0", "bezier-curve": "M4 18c0-9 16-3 16-12M3 17h2v2H3zM19 5h2v2h-2z", "tags": "M3 4h7l9 9-7 7-9-9zM7 8h.01M13 4l9 9-6 6", "cube": "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  "scale-balanced": "M12 4v16M7 20h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z", "chart-column": "M4 4v16h16M8 16v-5M12 16V8M16 16v-7", "square-plus": "M4 4h16v16H4zM12 8v8M8 12h8", "link": "M10 14a4 4 0 0 0 5.5 0l3-3a4 4 0 0 0-5.5-5.5l-1 1M14 10a4 4 0 0 0-5.5 0l-3 3a4 4 0 0 0 5.5 5.5l1-1",
  "backward-fast": "M20 6l-7 6 7 6zM12 6l-7 6 7 6zM4 6v12", "forward-fast": "M4 6l7 6-7 6zM12 6l7 6-7 6zM20 6v12", "angles-left": "M12 6l-6 6 6 6M18 6l-6 6 6 6", "angles-right": "M6 6l6 6-6 6M12 6l6 6-6 6", "rotate": "M4 5v5h5M20 19v-5h-5M5 10a7.5 7.5 0 0 1 13-2.5M19 14a7.5 7.5 0 0 1-13 2.5",
  "user-group": "M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 20v-2a6 6 0 0 1 12 0v2M16 5.5a3 3 0 0 1 0 5.5M18 14a5 5 0 0 1 3 4.5V20", "eraser": "M9 20h11M5 15l9-9 5 5-9 9H7z", "border-top-left": "M4 20V4h16M9 20h2M14 20h2M20 9v2M20 14v2M20 19v1h-1"
};
export const icons = html => html.replace(/<i class="(fa-(?:solid|regular|duotone) fa-([a-z0-9-]+))([^"]*)"([^>]*)><\/i>/g, (m, c, n, rest, attrs) => {
  if (/\bautodia\b/.test(rest)) return `<i class="${c}${rest} mk-fa"${attrs}>&#9670;</i>`;   // a glyph, as Foundry draws it: its outline is a text stroke
  if (ICONS[n]) return `<i class="${c}${rest} mk-fa"${attrs}><svg class="ic" viewBox="${ICONS[n][0]}" aria-hidden="true"><path d="${ICONS[n][1]}"/></svg></i>`;
  if (LINE[n]) return `<i class="${c}${rest} mk-fa"${attrs}><svg class="ic ln" viewBox="0 0 24 24" aria-hidden="true"><path d="${LINE[n]}"/></svg></i>`;
  (globalThis.MK_MISSING ??= new Set()).add(n); return m; });
export const art = html => html.replace(/(src|href)="systems\/twod12\//g, '$1="../../../twod12/').replace(/src="icons\/svg\/[^"]*"/g, 'src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"');
export const A = "../../../twod12/art/";
export const IMG = { aveline: `${A}pcs/aveline.png`, durgan: `${A}pcs/durgan.png`, kaela: `${A}pcs/kaela.webp`, sylwen: `${A}pcs/sylwen.webp`, orc: `${A}npcs/orc-warrior.png`, ogre: `${A}npcs/ogre-chieftain.png`, goblin: `${A}npcs/goblin-sneak.png` };
/** One surface on the page: a caption and its box. `id` names it for the size check. */
export function surface(id, caption, html, { cls = "", style = "" } = {}) {
  const el = document.createElement("section"); el.className = `mk-s ${cls}`; el.dataset.s = id; if (style) el.style.cssText = style;
  el.innerHTML = `<h6 class="mk-cap">${esc(caption)}</h6><div class="mk-box">${icons(art(html))}</div>`;
  document.getElementById("page").append(el); return el.querySelector(".mk-box");
}
/** A Foundry window (ApplicationV2's frame): the classes the live window has, its header and content. */
export const win = (title, cls, inner, { w = 460, h = 0, content = "", tag = "section" } = {}) => `<div class="application ${cls} themed theme-${THEME}" style="width:${w}px;${h ? `height:${h}px;` : ""}"><header class="window-header"><h1 class="window-title">${esc(title)}</h1><button type="button" class="header-control mk-x" aria-label="Close">&times;</button></header><${tag} class="window-content ${content}">${inner}</${tag}></div>`;
export async function ready() {
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  if (globalThis.MK_MISSING?.size) console.log("icons with no stand-in:", [...globalThis.MK_MISSING].join(" "));
  document.body.dataset.ready = "1";
}
