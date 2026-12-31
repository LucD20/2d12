// System Settings organization (Option A: collapsible accordions + live search + scope/reload filters; v0.0.799: grouped by who they touch).
// Groups Foundry's native `twod12` SettingsConfig rows in-place so Foundry's native form bindings,
// color pickers, sliders, menu buttons, and single Save Changes button continue working unchanged.

const F = "twod12";
// v0.0.801: set on ready by settingswin.mjs when the rows left Foundry's form (a cycle-free import: settingswin.mjs imports this file)
export const settingsWindowState = { hidden: false };

// v0.0.799 (Lucas, 2026-12-16: "reorganize them [...] write their descriptions more clearly"): the groups by who they touch. The GM's groups
// (world: the same for everyone at the table) come first, then the player's own (client: this browser only); `who` draws the divider between them.
export const SETTINGS_AUDIENCES = {
  world: { label: "For the whole table", sub: "Set by the GM." },
  client: { label: "Just for you", sub: "Saved in this browser only." }
};
export const SETTINGS_GROUPS = [
  {
    id: "rules",
    who: "world",
    label: "Rules",
    icon: "fa-solid fa-scale-balanced",
    desc: "",
    defaultOpen: true,
    keys: [
      "autoBoons",
      "autoApplyDamage",
      "autoConditions",
      "autoStates",
      "enforceHands",
      "autoAp",
      "autoMovement",
      "autoTurns",
      "autoEscalation",
      "autoZones"
    ]
  },
  {
    id: "turns",
    who: "world",
    label: "Initiative and Reactions",
    icon: "fa-solid fa-bolt",
    desc: "",
    defaultOpen: true,
    keys: [
      "initPlayersOpen",
      "initNpcsForPlayers",
      "offerReactions",
      "reactionTimerOn",
      "reactionTimer",
      "rxNobodyLine",
      "rxNobodySeconds"
    ]
  },
  {
    id: "map",
    who: "world",
    label: "Movement, walls and light",
    icon: "fa-solid fa-map",
    desc: "",
    defaultOpen: false,
    keys: [
      "moveOutsideCombat",
      "ownMoveCorners",
      "wallTolerance",
      "regionSnapCorners",
      "lightDimBelow",
      "lightDarkBelow"
    ]
  },
  {
    id: "visibility",
    who: "world",
    label: "What players see",
    icon: "fa-solid fa-eye",
    desc: "Numbers the GM can hide from players.",
    defaultOpen: false,
    keys: [
      "hideEnemyDefenses",
      "hideTargetDetails",
      "rollDialogStats"
    ]
  },
  {
    id: "world",
    who: "world",
    label: "World tools",
    icon: "fa-solid fa-screwdriver-wrench",
    desc: "",
    defaultOpen: false,
    keys: [
      "styleFoundry",
      "refreshMenu",
      "unlockPacks",
      "testChecklist"
    ]
  },
  {
    id: "hud",
    who: "client",
    label: "Action HUD and Combat Strip",
    icon: "fa-solid fa-sliders",
    desc: "",
    defaultOpen: false,
    keys: [
      "hudShow",
      "hudSkipDialog",
      "hudParty",
      "hudHotbar",
      "turnOrder",
      "carousel",
      "carouselHideDead",
      "group_friendly",
      "group_hostile",
      "group_neutral",
      "group_secret",
      "timeBar"
    ]
  },
  {
    id: "alerts",
    who: "client",
    label: "Reaction alerts",
    icon: "fa-solid fa-bell",
    desc: "",
    defaultOpen: false,
    keys: [
      "rxHud",
      "rxFloat",
      "reactionOverlay",
      "rxChime",
      "triggerCallouts",
      "mapMotion"
    ]
  },
  {
    id: "fx",
    who: "client",
    label: "Map and animations",
    icon: "fa-solid fa-sparkles",
    desc: "",
    defaultOpen: false,
    keys: [
      "pathfinding",
      "conditionDiscs",
      "auraOutlines",
      "areaFx",
      "floatText",
      "floatStyle",
      "rollAnim"
    ]
  },
  {
    id: "sound",   // v0.0.959 (Lucas: "Sound should be in the "me" tab of the settings"): each player's own
    who: "client",
    label: "Sound",
    icon: "fa-solid fa-volume-high",
    desc: "",
    defaultOpen: false,
    keys: [
      "heroSounds",
      "enemySounds",
      "combatSfx"
    ]
  },
  {
    id: "text",
    who: "client",
    label: "Look, cards and text",
    icon: "fa-solid fa-font",
    desc: "",
    defaultOpen: false,
    keys: [
      "look",
      "highlightTraits",
      "tooltipDelay",
      "designerMode"
    ]
  }
];

/**
 * Reload / application timing per setting key:
 * - "reload": requires a page refresh (Foundry `requiresReload: true`)
 * - "next": applies to newly rendered rolls, cards, or reopened sheets
 * - "instant": takes effect immediately on Save
 */
export const RELOAD_STATUS = {
  hudHotbar: "reload",
  conditionDiscs: "reload",
  hideEnemyDefenses: "next",
  hideTargetDetails: "next",
  highlightTraits: "next",
  designerMode: "next",
  heroSounds: "next",
  enemySounds: "next"
};

/** Classify any `twod12` setting key into its category, sort order, and reload timing. */
export function classifySetting(key) {
  const clean = String(key ?? "").replace(/^twod12\./, "");
  for (let gi = 0; gi < SETTINGS_GROUPS.length; gi++) {
    const idx = SETTINGS_GROUPS[gi].keys.indexOf(clean);
    if (idx >= 0) {
      return {
        key: clean,
        cat: SETTINGS_GROUPS[gi].id,
        order: idx,
        reload: RELOAD_STATUS[clean] ?? "instant"
      };
    }
  }
  if (clean.startsWith("group_")) return { key: clean, cat: "hud", order: 50, reload: "instant" };
  return { key: clean, cat: "world", order: 99, reload: RELOAD_STATUS[clean] ?? "instant" };
}

/** Pure filter predicate for the Settings search/scope/reload toolbar. */
export function matchesSettingsFilter(row, { query = "", scope = "all", reloadOnly = false } = {}) {
  if (scope !== "all" && row.scope !== scope) return false;
  if (reloadOnly && row.reload !== "reload") return false;
  const q = String(query ?? "").trim().toLowerCase();
  if (!q) return true;
  const hay = `${row.key ?? ""} ${row.label ?? ""} ${row.hint ?? ""}`.toLowerCase();
  return hay.includes(q);
}

/** Read a Foundry `twod12` setting's key from a SettingsConfig `.form-group` row. */
function keyOfRow(row) {
  const direct = row.dataset?.settingId ?? row.querySelector("[data-setting-id]")?.dataset?.settingId;
  if (direct) return String(direct).replace(/^twod12\./, "");
  const named = row.querySelector("[name^='twod12.']")?.getAttribute("name");
  if (named) return named.replace(/^twod12\./, "");
  const btn = row.querySelector("button[data-key^='twod12.']")?.dataset?.key;
  if (btn) return btn.replace(/^twod12\./, "");
  const forAttr = row.querySelector("label[for]")?.getAttribute("for");
  if (forAttr) {
    const m = /twod12\.([A-Za-z0-9_]+)/.exec(forAttr);
    if (m) return m[1];
  }
  return "";
}

/** v0.0.613: a row of one of this system's settings or menus (another package's row, "core.x", is not). */
function isOwnRow(row) {
  const id = row.dataset?.settingId ?? row.querySelector("[data-setting-id]")?.dataset?.settingId ?? "";
  if (id) return String(id).startsWith(`${F}.`);
  return !!row.querySelector(`[name^='${F}.'], button[data-key^='${F}.'], label[for*='${F}.']`);
}

/** Determine scope ("world" | "client") of a registered `twod12` setting or menu. */
function scopeOfKey(key) {
  try {
    const reg = game.settings?.settings?.get?.(`${F}.${key}`);
    if (reg?.scope) return reg.scope === "world" ? "world" : "client";
    const menu = game.settings?.menus?.get?.(`${F}.${key}`);
    if (menu) return menu.restricted ? "world" : "client";
  } catch (e) { /* fallback */ }
  return "client";
}

function reloadBadgeHtml(reload) {
  if (reload === "reload") return '<span class="t12-sb t12-sb-reload"><i class="fa-solid fa-rotate"></i> Reload</span>';
  return "";
}

function scopeBadgeHtml(scope) {
  return scope === "world"
    ? '<span class="t12-sb t12-sb-world">World</span>'
    : '<span class="t12-sb t12-sb-client">Client</span>';
}

function decorateRow(row, info) {
  row.classList.add("t12-set-row");
  row.dataset.t12Key = info.key;
  row.dataset.t12Scope = info.scope;
  row.dataset.t12Reload = info.reload;
  const label = row.querySelector(":scope > label");
  if (label && !label.querySelector(".t12-sb-wrap")) {
    const wrap = document.createElement("span");
    wrap.className = "t12-sb-wrap";
    wrap.innerHTML = `${scopeBadgeHtml(info.scope)}${reloadBadgeHtml(info.reload)}`;
    label.append(wrap);
  }
}

/** Transform Foundry's native `twod12` SettingsConfig section into collapsible accordions + filter bar. */
/**
 * v0.0.613 (playtest 24, settings-org-auto: "the settings tab is still the old one" on V14): V13+ (ApplicationV2's SettingsConfig, a
 * CategoryBrowser) files the system's settings under the category "system" (not "twod12"), and its rows may sit in a fieldset inside the tab:
 * the old selector found no section and nothing happened. The section is now the one that holds the rows whose key is a twod12 setting,
 * whatever its id, and the rows are found at any depth; the accordions go where the first row was. Pure on a DOM element.
 */
export function findSettingsRows(root) {
  if (!root?.querySelectorAll) return { section: null, rows: [] };
  const own = [...root.querySelectorAll(".form-group")].filter(r => !r.closest(".t12-set-groups") && isOwnRow(r));
  if (!own.length) return { section: null, rows: [] };
  const section = own[0].closest('section, .tab, [data-tab], [data-category]') ?? own[0].parentElement;
  const host = own[0].parentElement;
  return { section, host, rows: own.filter(r => r.parentElement === host) };
}
function organizeSettingsSection(root) {
  if (!root || settingsWindowState.hidden) return;   // v0.0.801: the rows are in the 2d12 Settings window (settingswin.mjs)
  const { section, host, rows } = findSettingsRows(root);
  if (!section || !host || section.dataset.t12Organized === "1") return;
  if (!rows.length) return;
  section.dataset.t12Organized = "1";
  section.classList.add("t12-set-root");

  const entries = rows.map((el, i) => {
    const key = keyOfRow(el);
    const meta = classifySetting(key);
    const scope = scopeOfKey(key);
    const label = el.querySelector(":scope > label")?.textContent?.trim() ?? "";
    const hint = el.querySelector(":scope > p.hint, :scope > .hint")?.textContent?.trim() ?? "";
    const info = { el, key, cat: meta.cat, order: meta.order, origIndex: i, scope, reload: meta.reload, label, hint };
    decorateRow(el, info);
    return info;
  });

  const reloadCount = entries.filter(e => e.reload === "reload").length;

  const toolbar = document.createElement("div");
  toolbar.className = "t12-set-bar";
  toolbar.innerHTML = `
    <div class="t12-set-bar-row">
      <input type="search" class="t12-set-search" placeholder="Filter" aria-label="Filter 2d12 settings" />
      <div class="t12-set-pills" role="group" aria-label="Scope filter">
        <button type="button" class="t12-set-pill on" data-scope="all">All</button>
        <button type="button" class="t12-set-pill" data-scope="world">World</button>
        <button type="button" class="t12-set-pill" data-scope="client">Client</button>
      </div>
      <button type="button" class="t12-set-pill t12-set-reload-btn" data-reload="1"><i class="fa-solid fa-rotate"></i> Reload (${reloadCount})</button>
    </div>
  `;

  const listWrap = document.createElement("div");
  listWrap.className = "t12-set-groups";

  const groupNodes = new Map(), whoNodes = new Map();
  for (const g of SETTINGS_GROUPS) {
    const items = entries
      .filter(e => e.cat === g.id)
      .sort((a, b) => (a.order - b.order) || (a.origIndex - b.origIndex));
    if (!items.length) continue;
    if (g.who && !whoNodes.has(g.who)) {
      const aud = SETTINGS_AUDIENCES[g.who];
      const head = document.createElement("div");
      head.className = "t12-set-who";
      head.innerHTML = `<span class="t12-set-who-l">${aud.label}</span><span class="t12-set-who-sub">${aud.sub}</span>`;
      listWrap.append(head);
      whoNodes.set(g.who, { head, groups: [] });
    }
    whoNodes.get(g.who)?.groups.push(g.id);

    const det = document.createElement("details");
    det.className = "t12-set-sec";
    det.dataset.cat = g.id;
    det.open = !!g.defaultOpen;

    const grpReload = items.filter(e => e.reload === "reload").length;
    const sum = document.createElement("summary");
    sum.className = "t12-set-sum";
    sum.innerHTML = `
      <span class="t12-set-sum-l">
        <i class="fa-solid fa-chevron-right t12-set-chev"></i>
        <i class="${g.icon} t12-set-ico"></i>
        <span class="t12-set-title">${g.label}</span>
        <span class="t12-set-count">(${items.length})</span>
        ${grpReload ? `<span class="t12-sb t12-sb-reload">${grpReload} reload</span>` : ""}
      </span>
      ${g.desc ? `<span class="t12-set-desc">${g.desc}</span>` : ""}
    `;

    const body = document.createElement("div");
    body.className = "t12-set-body";
    for (const item of items) body.append(item.el);

    det.append(sum, body);
    listWrap.append(det);
    groupNodes.set(g.id, { det, items, countEl: sum.querySelector(".t12-set-count") });
  }

  const emptyEl = document.createElement("p");
  emptyEl.className = "t12-set-empty";
  emptyEl.textContent = "No 2d12 settings match your filter.";
  emptyEl.hidden = true;

  // Preserve any section heading (h2/h3, a fieldset's legend) if Foundry placed one at the top
  const heading = host.querySelector(":scope > h2, :scope > h3, :scope > .category-header, :scope > legend");
  if (heading) heading.after(toolbar, listWrap, emptyEl);
  else host.prepend(toolbar, listWrap, emptyEl);

  const filterState = { query: "", scope: "all", reloadOnly: false };
  const applyFilter = () => {
    const filtering = !!filterState.query.trim() || filterState.scope !== "all" || filterState.reloadOnly;
    let totalShown = 0;
    for (const [id, { det, items, countEl }] of groupNodes) {
      let shown = 0;
      for (const item of items) {
        const ok = matchesSettingsFilter(item, filterState);
        item.el.hidden = !ok;
        if (ok) shown++;
      }
      det.hidden = shown === 0;
      if (countEl) countEl.textContent = filtering ? `(${shown}/${items.length})` : `(${items.length})`;
      if (filtering && shown > 0) det.open = true;
      else if (!filtering) det.open = !!SETTINGS_GROUPS.find(x => x.id === id)?.defaultOpen;
      totalShown += shown;
    }
    for (const { head, groups } of whoNodes.values()) head.hidden = groups.every(id => groupNodes.get(id)?.det.hidden);
    emptyEl.hidden = totalShown > 0;
  };

  toolbar.querySelector(".t12-set-search")?.addEventListener("input", e => {
    filterState.query = e.target.value;
    applyFilter();
  });
  toolbar.querySelectorAll(".t12-set-pills .t12-set-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      filterState.scope = btn.dataset.scope;
      toolbar.querySelectorAll(".t12-set-pills .t12-set-pill").forEach(b => b.classList.toggle("on", b === btn));
      applyFilter();
    });
  });
  toolbar.querySelector(".t12-set-reload-btn")?.addEventListener("click", e => {
    filterState.reloadOnly = !filterState.reloadOnly;
    e.currentTarget.classList.toggle("on", filterState.reloadOnly);
    applyFilter();
  });
}

/** Pure (v0.0.625): the settings window's width: at least 900 px (the 2d12 rows' labels, badges and controls side by side), never wider than the
 *  screen less 40 px; a wider window the user made is kept. */
export function settingsWidth(now, screen) {
  const cur = Number(now) || 0, max = Math.max(480, (Number(screen) || 1280) - 40);
  return Math.min(max, Math.max(cur, 900));
}
/** Register the `autoApplyDamage` setting and attach the SettingsConfig organizer hook. */
export function registerSettingsUi() {
  if (typeof game !== "undefined" && game.settings?.register) {
    game.settings.register(F, "autoApplyDamage", {
      name: "Apply damage automatically",
      hint: "On: damage lands on each target as soon as it is rolled. Off: each target waits for a click on Apply. A Vigor or Resolve choice always waits for its pick.",
      scope: "world",
      config: true,
      type: Boolean,
      default: true   // v0.0.881 (Lucas, 2026-12-19: "Put apply damage automatically on for playtest"; "Default on")
    });
  }
  if (typeof Hooks !== "undefined") {
    // v0.0.616 (Lucas, checklist v0.0.615 pt24-settings: "until I resize the window, it doesnt fit, but then it fits and snaps nicely"): the window
    // measured its size before the sections were organized; it is measured again once they are (the next frame)
    // v0.0.625 (Lucas, checklist v0.0.624: "Still loading with a bad width"): it also opens wide enough for the 2d12 rows (as his resize did)
    const refit = app => { try { requestAnimationFrame(() => { try { app?.setPosition?.({ width: settingsWidth(app?.position?.width, globalThis.window?.innerWidth), height: "auto" }); } catch (e) { /* closed */ } }); } catch (e) { /* no window */ } };
    Hooks.on("renderSettingsConfig", (_app, html) => {
      const root = html instanceof HTMLElement ? html : html?.[0];
      organizeSettingsSection(root);
      refit(_app);
    });
    // v0.0.613 (settings-org-auto): V14's settings window, whatever its class is called, is caught by its id too (the organizer runs once a section)
    Hooks.on("renderApplicationV2", (app, html) => {
      try {
        if (app?.id !== "settings-config" && app?.constructor?.name !== "SettingsConfig") return;
        const root = html instanceof HTMLElement ? html : html?.[0] ?? app?.element;
        organizeSettingsSection(root);
        refit(app);
        // Lucas's checklist on v0.0.835 (the warning with the 2d12 tab working): the grouped settings live in the 2d12 Settings window, so Foundry's
        // tab holds only its buttons and nothing is organized there; the warning is for a window that should have been organized and wasn't
        if (!settingsWindowState.hidden && !root?.querySelector?.(".t12-set-root")) console.warn("[twod12 settings] the 2d12 settings were not found in the settings window", { app: app?.constructor?.name, id: app?.id, tabs: [...(root?.querySelectorAll?.("[data-tab]") ?? [])].map(t => t.dataset.tab).slice(0, 12), twod12Inputs: root?.querySelectorAll?.("[name^='twod12.']").length ?? 0 });
      } catch (e) { console.warn("twod12 | settings window", e); }
    });
  }
}
