// STYLE-1 (v0.0.369): the theme. STYLE-3 (2026-11-17, Lucas: "A", foundry/mockups/style-book.md step 4): the system follows Foundry's own
// color schemes, as dnd5e and Draw Steel do. styles/theme.css (built by tools/build-theme.mjs) puts its dark and light sets inside
// @scope (.theme-dark) / (.theme-light) to (.themed): the chat and the bars on the map follow Foundry's Interface setting, the sheets and
// windows its Applications setting (or a sheet's own theme). The system's own "Theme" setting is gone. <html> keeps .twod12-type (the
// settled type and shapes, both themes).
// Phase 2.5 De-Rigging Pass: universal renderApplicationV2 theme propagation + body-mounted portal theme sync.

import { defineHealth, redrawHealth } from "./healthshape.mjs";
const PORTAL_SEL = "#twod12-stack, .twod12-hud, #twod12-carousel, .twod12-dock, .twod12-toolbox, .twod12-pickbar, .twod12-timebar, #twod12-effects, .twod12-fxtip, .twod12-zonetip, #twod12-lightlevel, #twod12-lightpop, #twod12-apfloat, #twod12-movetag, .twod12-linebar, .twod12-areaside, #twod12-targeting, #twod12-movebar, .twod12-rollanim-layer, .twod12-trig-feed, .twod12-unconscious-veil, .twod12-tests, .twod12-hudcard";
const WIN_SEL = ".twod12, .twod12-actor, .twod12-styled, .classwin, .pickwin, .ckwin, .enclog-app, .dmgreport-win, .clockwin, .twod12-height, .twod12-areaheight";

/** Pure: the classes <html> carries (the theme is Foundry's now; the argument is ignored, kept for old callers). */
export const themeClasses = () => ["twod12-type"];

/** v0.0.926 (Lucas: a "Modern/Classic" version): the player's look, one class on <html>. Modern has none; Classic is look-classic, which styles/look-classic.css
 *  paints and look-classic-tokens.css sizes. The markup and the layout are the same in both (STYLE-MAP.md section 7). */
export const LOOKS = { modern: "Modern", classic: "Classic" };
export const lookNow = () => { try { return game.settings.get("twod12", "look") === "classic" ? "classic" : "modern"; } catch (e) { return "modern"; } };
export function applyLook(look = lookNow(), root = globalThis.document?.documentElement) { root?.classList?.toggle("look-classic", look === "classic"); }
/** The setting changed: this page and every window popped out of it, at once. */
export function lookChanged(look) {
  applyLook(look);
  for (const a of globalThis.foundry?.applications?.instances?.values?.() ?? []) {
    const doc = a?.element?.ownerDocument;
    if (doc && doc !== globalThis.document) applyLook(look, doc.documentElement);
  }
  redrawHealth(); Hooks.callAll("twod12LookChanged");
}

/** v0.1.60: Foundry's own interface in the player's look (styles/core.css), one class on <html>; the GM's setting "Style Foundry's interface" takes it off. */
export const coreUiOn = () => { try { return game.settings.get("twod12", "styleFoundry") !== false; } catch (e) { return true; } };
export function applyCoreUi(on = coreUiOn(), root = globalThis.document?.documentElement) { root?.classList?.toggle("twod12-core", !!on); }
/** The setting changed: this page, every window popped out of it and the messages already drawn, at once. */
export function coreUiChanged(on) {
  applyCoreUi(on);
  for (const a of globalThis.foundry?.applications?.instances?.values?.() ?? []) {
    const doc = a?.element?.ownerDocument;
    if (doc && doc !== globalThis.document) applyCoreUi(on, doc.documentElement);
  }
  themeCoreMessages(globalThis.document, on);
}
/**
 * Foundry draws every chat message as a light element (its parchment), whatever the Interface's scheme. With its interface styled, a message that is not
 * one of our cards takes the Interface's scheme, as ours do (themeChatCards). What Foundry gave it is kept, and given back when the setting goes off.
 */
const SCHEME = ["themed", "theme-dark", "theme-light"], asDrawn = new WeakMap();
export function themeCoreMessages(root, on = coreUiOn(), theme = interfaceTheme()) {
  const list = root?.matches?.(".chat-message") ? [root] : [...(root?.querySelectorAll?.(".chat-message") ?? [])];
  for (const el of list) {
    if (el.closest?.('.chat-popout, [id^="chat-popout"]')) continue;
    if (on && !asDrawn.has(el)) asDrawn.set(el, SCHEME.filter(c => el.classList.contains(c)));
    if (!asDrawn.has(el)) continue;
    const want = on ? ["themed", `theme-${theme}`] : asDrawn.get(el);
    for (const c of SCHEME) el.classList.toggle(c, want.includes(c));
    if (!on) asDrawn.delete(el);
  }
}

/** Put the class on <html> and take off the old theme classes (a world that ran an earlier version). */
export function applyTheme(_theme, root = globalThis.document?.documentElement) {
  if (!root) return;
  root.classList.remove("twod12-dark", "twod12-light");
  root.classList.add(...themeClasses());
}

export function registerTheme() {
  applyTheme();
  try {
    Hooks.on("renderChatMessageHTML", (_msg, html) => themeChatCards(html instanceof HTMLElement ? html : html?.[0]));
    Hooks.on("renderChatMessageHTML", (_msg, html) => themeCoreMessages(html instanceof HTMLElement ? html : html?.[0]));
    // Phase 2.5: ensure all 18 ApplicationV2 / DocumentSheetV2 windows inherit Foundry's Applications color scheme
    // v0.0.606 (playtest 23: PC sheet opened in Light mode when Interface was Dark and Applications was Default): fall back to interfaceTheme()
    Hooks.on("renderApplicationV2", (app, el) => {
      try {
        if (el?.ownerDocument && el.ownerDocument !== globalThis.document) {
          applyTheme(null, el.ownerDocument.documentElement);
          applyLook(lookNow(), el.ownerDocument.documentElement);
          applyCoreUi(coreUiOn(), el.ownerDocument.documentElement);
          defineHealth(el.ownerDocument.defaultView);
        }
        if (el?.matches?.(WIN_SEL)) {
          followScheme(el, app);
        }
      } catch (e) { /* keep Foundry's own classes */ }
    });
    Hooks.once("ready", () => {
      themePortals(globalThis.document);
      watchInterfaceTheme();
    });
  } catch (e) { console.warn("twod12 | chat theme", e); }
}

/**
 * v0.0.389 (Lucas: "my foundry interface is dark but the system is light and i cant change"): Foundry draws a chat message as a light, themed
 * element of its own, so the dark set (scoped to the nearest theme) never reached the system's chat cards. Each system card in the chat log now
 * carries the Interface's theme itself (read from the class Foundry puts on <body>, or the browser's when there is none). A popped-out message
 * stays as Foundry draws it (light).
 */
// v0.0.671 (Lucas on v0.0.670: "Still opening the PCs sheet in light mode"): with no theme class on <body> (Foundry's Interface on Default), the
// theme is dark (the system's direction: dark by default), no longer the browser's preference, which made the sheets light on a light OS while
// Foundry drew its own interface dark. prefersLight is kept for old callers and ignored.
// Lucas's checklist on v0.0.835 ("light mode isnt working"): <body>'s class was the only thing read, so a Foundry that marks the scheme elsewhere
// (on <html>) or later than our first draw left every card, bar and default-scheme window dark. Foundry's own Interface setting is read first now
// (light or dark when chosen), then the class on <body> or <html>; nothing: dark. game.twod12.themeInfo() prints each of them.
const ifaceSetting = () => { try { return game.settings.get("core", "uiConfig")?.colorScheme?.interface ?? ""; } catch (e) { return ""; } };
export function interfaceTheme(body = globalThis.document?.body, _prefersLight = null, { setting = ifaceSetting(), root = globalThis.document?.documentElement } = {}) {
  if (setting === "light" || setting === "dark") return setting;
  for (const el of [body, root]) {
    if (el?.classList?.contains("theme-light")) return "light";
    if (el?.classList?.contains("theme-dark")) return "dark";
  }
  return "dark";
}
const CHAT_THEMED = ".twod12.chat";
export function themeChatCards(root, theme = interfaceTheme()) {
  const cards = root?.matches?.(CHAT_THEMED) ? [root] : [...(root?.querySelectorAll?.(CHAT_THEMED) ?? [])];
  for (const el of cards) {
    if (!el.closest?.(".chat-message") || el.closest?.('.chat-popout, [id^="chat-popout"]')) continue;
    el.classList.add("themed");
    el.classList.toggle("theme-dark", theme === "dark");
    el.classList.toggle("theme-light", theme === "light");
  }
}
/**
 * v0.0.597 (playtest 20: "the PC sheets are light" with the interface dark): what decides each surface's scheme, for the console
 * (game.twod12.themeInfo()): Foundry's two settings, the browser's, <body>'s class (the chat, the HUD, the strip, the stack) and each open sheet's
 * (the sheets and windows follow the Applications setting, or a sheet's own theme).
 */
export function themeInfo() {
  let cs = {}; try { cs = game.settings.get("core", "uiConfig")?.colorScheme ?? {}; } catch (e) { cs = {}; }
  const scheme = el => (el?.classList?.contains("theme-dark") ? "dark" : el?.classList?.contains("theme-light") ? "light" : "none (inherits)");
  // v0.0.673 (Lucas's checklist on v0.0.672: the console folded the object, so the sheets were cut off): each open sheet's classes, the
  // nearest theme class above it, and the colors it really draws; printed as one line of text
  const bg = el => { try { const c = getComputedStyle(el); return `${c.backgroundColor} / ${c.color} / --ui-bg ${c.getPropertyValue("--ui-bg").trim() || "unset"}`; } catch (e) { return "?"; } };
  // v0.0.674 (Lucas on v0.0.673: "sheets": [] with the sheets open): every open window on the page, read from the page itself (not Foundry's list)
  const sheets = [...(globalThis.document?.querySelectorAll?.(".application") ?? [])].map(el => {
    const inner = el.querySelector?.(".twod12.sheet") ?? el.querySelector?.(".window-content");
    const title = el.querySelector?.(".window-title")?.textContent?.trim() || el.id || "?";
    return `${title}: ${scheme(el)} [${[...el.classList].join(" ")}] nearest above: ${el.parentElement?.closest?.(".theme-dark, .theme-light")?.className ?? "none"} | window ${bg(el)} | content ${inner ? bg(inner) : "none"}`;
  });
  const info = { chosenIn2d12: typeThemes(), sheetThemes: sheetThemes() ?? "none", applicationsSetting: cs.applications || "default (the browser's)", interfaceSetting: cs.interface || "default (the browser's)", browserPrefers: globalThis.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light", body: scheme(globalThis.document?.body), html: scheme(globalThis.document?.documentElement), interfaceEl: scheme(globalThis.document?.getElementById?.("interface")), interfaceUsed: interfaceTheme(), sheets };
  console.log("twod12 | themes:", JSON.stringify(info, null, 1));
  return info;
}
/**
 * v0.0.676 (Lucas on v0.0.675, sheet-dark: "All of the PCs sheets begin light, while NPCs are dark", a new world, Interface and Applications on
 * Dark): an actor sheet's scheme, forced on each render: the document's own sheet theme when it has one, else Foundry's Applications setting,
 * else the Interface's (interfaceTheme). A window that came drawn with the other scheme is switched, and the console says once what it carried
 * (the cause is still unknown: the PC and NPC sheets share their classes, template and code).
 */
const told = new Set();
/**
 * v0.0.880 (Lucas, n846: "Durgan's sheet looks dark theme, but clicking to edit it shows 'theme: light'"): the sheet's own theme, set in its
 * Configure Sheet window, read where Foundry may keep it: the window's own option, the document's core flag "theme", or the older "sheetTheme".
 * Before, only "sheetTheme" was read, so a sheet set to Light was drawn in the Applications' scheme instead. "" when it has none.
 * v0.0.900 (Lucas, n846: Configure Sheet says Light, "but the sheet (PC sheet) keeps in dark"): V14 has its own public reader,
 * DocumentSheetConfig.getSheetThemeForDocument (the user's choice for that document); it is asked first.
 * v0.0.942 (Lucas, n846: "revert the default theme to use the system's theme instead of making it light automatically"): Foundry's setting
 * "sheetThemes" keeps a sheet's own choice (documents, by uuid) apart from a default for a whole type (defaults: every character Light). Only the
 * sheet's own choice counts; a type's default gives way to Foundry's color scheme. The readers below are for a Foundry with no such setting.
 */
export const sheetThemes = () => { try { const t = game.settings.get("core", "sheetThemes"); return t && typeof t === "object" && (t.documents || t.defaults) ? t : null; } catch (e) { return null; } };
export function ownSheetTheme(app) {
  const ok = v => (v === "light" || v === "dark" ? v : "");
  const kept = app?.document?.uuid ? sheetThemes() : null;
  if (kept) return ok(kept.documents?.[app.document.uuid]);
  try {
    const read = app?.document ? foundry.applications.apps.DocumentSheetConfig.getSheetThemeForDocument(app.document) : "";
    if (ok(read)) return read;
  } catch (e) { /* no such reader: the older places */ }
  try { return ok(app?.options?.theme) || ok(app?.document?.getFlag?.("core", "theme")) || ok(app?.document?.getFlag?.("core", "sheetTheme")); } catch (e) { return ""; }
}
/**
 * v0.0.946 (Lucas: "Light theme PCs sheets is broken again. Lets solve this once and for all"): the theme chosen in a 2d12 world for a whole type
 * ("Actor.character"). Foundry's own record of it (sheetThemes.defaults) belongs to the user, not to the world: another system's "character" set to
 * Light turned every new 2d12 character light (v0.0.676, v0.0.942), and ignoring it (v0.0.942) made a Light chosen here do nothing. So the choice is
 * kept here when Configure Sheet is saved in this world (watchSheetConfig), and only that one counts.
 */
export const typeKey = doc => (doc?.documentName ? `${doc.documentName}.${doc.type ?? "base"}` : "");
const typeThemes = () => { try { return game.settings.get("twod12", "typeThemePicks") ?? {}; } catch (e) { return {}; } };
export const typeTheme = app => { const v = typeThemes()[typeKey(app?.document)]; return v === "light" || v === "dark" ? v : ""; };

/** Pure: the one order for every window of the system: the sheet's own theme, its type's (chosen in 2d12), Foundry's Applications scheme, the Interface's. */
export function sheetSchemeOf({ docTheme = "", typeTheme = "", applications = "", iface = "dark" } = {}) {
  for (const v of [docTheme, typeTheme, applications]) if (v === "light" || v === "dark") return v;
  return iface === "light" ? "light" : "dark";
}
const appScheme = () => { try { return game.settings.get("core", "uiConfig")?.colorScheme?.applications ?? ""; } catch (e) { return ""; } };
export function forceSheetTheme(el, app = null, iface = interfaceTheme()) {
  if (!el?.classList) return "";
  const applications = appScheme(), docTheme = ownSheetTheme(app), byType = typeTheme(app);
  const target = sheetSchemeOf({ docTheme, typeTheme: byType, applications, iface });
  const light = el.classList.contains("theme-light"), dark = el.classList.contains("theme-dark"), had = light ? "light" : dark ? "dark" : "";
  if (had !== target || (light && dark) || !el.classList.contains("themed")) {
    const key = `${app?.document?.uuid ?? app?.id ?? "?"}|${had}`;
    if (app?.document && had && had !== target && !told.has(key)) { told.add(key); console.log(`twod12 | theme: ${app.document.name ?? app.title ?? "a sheet"} came drawn ${had}; set to ${target}. Applications "${applications}", its own theme "${docTheme}", its type's "${byType}", the window's option "${app?.options?.theme ?? app?.options?.window?.theme ?? ""}", classes [${[...el.classList].join(" ")}].`); }
    el.classList.remove("theme-light", "theme-dark");
    el.classList.add("themed", `theme-${target}`);
  }
  guard(el, app);
  return target;
}
/** Foundry may change a window's classes after we drew it (a saved setting, its live preview): the scheme is put back, once for each change. */
const guarded = new WeakSet();
function guard(el, app) {
  if (typeof MutationObserver === "undefined" || typeof Node === "undefined" || !(el instanceof Node) || guarded.has(el)) return;
  guarded.add(el);
  new MutationObserver(() => { try { forceSheetTheme(el, app); } catch (e) { /* Foundry's own classes stay */ } }).observe(el, { attributes: true, attributeFilter: ["class"] });
}
/** v0.0.945, v0.0.946: every window of the system takes its scheme here, a document's sheet or not (sheetSchemeOf's order). */
export const followScheme = (el, app, iface = interfaceTheme()) => forceSheetTheme(el, app, iface);

/**
 * v0.0.946: Foundry's Configure Sheet window on a document of this world. It shows the type's theme chosen here (not another system's), and its Save
 * keeps it here; the open sheets follow. Its field names are Foundry's (defaultTheme, theme).
 */
export function watchSheetConfig(app, el, after = () => {}) {
  if (!app?.document || !["Actor", "Item"].includes(app.document.documentName) || !el?.querySelector) return false;
  const sel = el.querySelector('[name="defaultTheme"]'); if (!sel) return false;
  const k = typeKey(app.document), mine = typeTheme(app);
  if (!sel.dataset.twod12) {
    sel.dataset.twod12 = "1"; sel.value = mine;
    const form = sel.closest("form") ?? el;
    // v0.1.6 (Lucas: "PCs' sheets are back to Default Theme Light"): only a theme picked by hand in this window counts. A Save that touched another
    // field kept whatever Foundry had put in this one, and turned every character Light
    let picked = false;
    sel.addEventListener?.("change", () => { picked = true; });
    form.addEventListener("submit", () => {
      if (!picked) return;
      const v = sel.value === "light" || sel.value === "dark" ? sel.value : "", now = { ...typeThemes() };
      if (v) now[k] = v; else delete now[k];
      Promise.resolve(game.settings.set("twod12", "typeThemePicks", now)).then(after).catch(e => console.warn("twod12 | theme", e));
    }, { capture: true });
  }
  return true;
}
/** Pure: an element the system puts on the page itself (a bar, a panel, a float), not a window: it follows the Interface. */
export const ownPortal = el => !!el?.classList && !el.classList.contains("application") && (/^twod12-/.test(el.id ?? "") || [...el.classList].some(c => /^twod12(-|$)/.test(c)));
/** Phase 2.5: sync Foundry's Interface theme onto body-mounted HUD/Stack/Carousel/Toolbox portals. */
export function themePortals(root = globalThis.document, theme = interfaceTheme()) {
  const nodes = root?.matches?.(PORTAL_SEL) ? [root] : [...(root?.querySelectorAll?.(PORTAL_SEL) ?? [])];
  if (root?.body) nodes.push(...[...root.body.children].filter(ownPortal));
  for (const el of nodes) {
    el.classList.add("themed");
    el.classList.toggle("theme-dark", theme === "dark");
    el.classList.toggle("theme-light", theme === "light");
  }
}
/** The Interface setting changed (Foundry swaps <body>'s class): the cards, portals, and default-themed windows already drawn follow. */
const schemeKey = key => /^core\.(uiConfig|sheetThemes)$/.test(String(key ?? ""));
export function watchInterfaceTheme() {
  const body = globalThis.document?.body;
  if (!body || typeof MutationObserver === "undefined") return;
  let last = interfaceTheme(body);
  // the first draw too: the portals and cards drawn before ready took the scheme read then
  const follow = (force = false) => {
    const t = interfaceTheme(body);
    if (t === last && !force) return;
    last = t;
    themeChatCards(globalThis.document, t);
    themeCoreMessages(globalThis.document, coreUiOn(), t);
    themePortals(globalThis.document, t);
    for (const a of globalThis.foundry?.applications?.instances?.values?.() ?? []) {
      if (!a?.element?.matches?.(WIN_SEL)) continue;
      followScheme(a.element, a, t);
    }
  };
  const obs = new MutationObserver(() => follow());
  obs.observe(body, { attributes: true, attributeFilter: ["class"] });
  if (globalThis.document.documentElement) obs.observe(globalThis.document.documentElement, { attributes: true, attributeFilter: ["class"] });
  // Foundry's color scheme setting (a client setting): followed when it is saved, whatever class Foundry changes
  // v0.0.946: and a sheet's own theme (sheetThemes); kept by Foundry on the client or as the user's Setting document, so both hooks
  const again = () => { for (const ms of [50, 400]) setTimeout(() => follow(true), ms); };
  try {
    Hooks.on("clientSettingChanged", key => { if (schemeKey(key)) again(); });
    for (const h of ["createSetting", "updateSetting"]) Hooks.on(h, d => { if (schemeKey(d?.key)) again(); });
    Hooks.on("renderDocumentSheetConfig", (app, el) => watchSheetConfig(app, el instanceof HTMLElement ? el : el?.[0], again));
  } catch (e) { /* no hooks */ }
  // v0.0.946: a bar or panel added to the page after the first draw (the strip, the Turn dock, the choice bars) takes the scheme as it is added;
  // before, most of them had none and took the page's
  new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) if (ownPortal(n)) themePortals(globalThis.document); }).observe(body, { childList: true });
  follow(true);
}
