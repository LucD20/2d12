// System Settings organization (Option A: collapsible accordions + live search + scope/reload filters).
// Groups Foundry's native `twod12` SettingsConfig rows in-place so Foundry's native form bindings,
// color pickers, sliders, menu buttons, and single Save Changes button continue working unchanged.

const F = "twod12";

export const SETTINGS_GROUPS = [
  {
    id: "combat",
    label: "Combat & Automation",
    icon: "fa-solid fa-swords",
    desc: "Damage application, Initiative, movement rules, and optional campaign rules.",
    defaultOpen: true,
    keys: [
      "autoApplyDamage",
      "enforceHands",
      "initPlayersOpen",
      "initNpcsForPlayers",
      "moveOutsideCombat",
      "ownMoveCorners",
      "regionSnapCorners",
      "momentum",
      "restSwapAttributes"
    ]
  },
  {
    id: "reactions",
    label: "Reactions",
    icon: "fa-solid fa-bolt",
    desc: "Auto-skip timers, chat notices, map overlays, HUD prompts, and chime.",
    defaultOpen: true,
    keys: [
      "reactionTimerOn",
      "reactionTimer",
      "rxNobodyLine",
      "rxNobodySeconds",
      "reactionOverlay",
      "rxHud",
      "rxFloat",
      "rxChime"
    ]
  },
  {
    id: "visibility",
    label: "Information & Roll Display",
    icon: "fa-solid fa-eye",
    desc: "What players see on roll dialogs, damage cards, and rules text.",
    defaultOpen: false,
    keys: [
      "hideEnemyDefenses",
      "hideTargetDetails",
      "rollDialogStats",
      "highlightTraits",
      "designerMode"
    ]
  },
  {
    id: "hud",
    label: "HUD & Combat Strip",
    icon: "fa-solid fa-sliders",
    desc: "Action HUD, party strip, Combat Strip, group colors, and quick tools.",
    defaultOpen: false,
    keys: [
      "hudShow",
      "hudSkipDialog",
      "hudHotbar",
      "hudParty",
      "carousel",
      "carouselHideDead",
      "group_friendly",
      "group_neutral",
      "group_hostile",
      "group_secret",
      "timeBar",
      "tooltipDelay"
    ]
  },
  {
    id: "fx",
    label: "Canvas, Effects & Audio",
    icon: "fa-solid fa-sparkles",
    desc: "Area FX, floating damage, collision sounds, aura outlines, and scene lighting.",
    defaultOpen: false,
    keys: [
      "areaFx",
      "floatText",
      "floatStyle",
      "combatSfx",
      "mapMotion",
      "auraOutlines",
      "lightDimBelow",
      "lightDarkBelow"
    ]
  },
  {
    id: "world",
    label: "World Data & Maintenance",
    icon: "fa-solid fa-screwdriver-wrench",
    desc: "Compendium updates, unlock state, custom creature tags, and QA checklist.",
    defaultOpen: false,
    keys: [
      "refreshMenu",
      "unlockPacks",
      "tagList",
      "testChecklist"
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
  hideEnemyDefenses: "next",
  hideTargetDetails: "next",
  highlightTraits: "next",
  designerMode: "next"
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
  if (reload === "next") return '<span class="t12-sb t12-sb-next">Next roll / card</span>';
  return '<span class="t12-sb t12-sb-instant">Instant</span>';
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
function organizeSettingsSection(root) {
  if (!root) return;
  const section = root.querySelector('section[data-tab="twod12"], section[data-category="twod12"], [data-category="twod12"].tab, .tab[data-tab="twod12"]');
  if (!section || section.dataset.t12Organized === "1") return;
  const rows = [...section.querySelectorAll(":scope > .form-group")];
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
      <input type="search" class="t12-set-search" placeholder="Filter 2d12 settings (e.g. damage, hud, reload, reaction)..." aria-label="Filter 2d12 settings" />
      <div class="t12-set-pills" role="group" aria-label="Scope filter">
        <button type="button" class="t12-set-pill on" data-scope="all">All</button>
        <button type="button" class="t12-set-pill" data-scope="world">World</button>
        <button type="button" class="t12-set-pill" data-scope="client">Client</button>
      </div>
      <button type="button" class="t12-set-pill t12-set-reload-btn" data-reload="1"><i class="fa-solid fa-rotate"></i> Reload (${reloadCount})</button>
    </div>
    <div class="t12-set-legend">
      <span><span class="t12-sb t12-sb-instant">Instant</span> applies right away</span>
      <span><span class="t12-sb t12-sb-next">Next roll / card</span> applies to new rolls</span>
      <span><span class="t12-sb t12-sb-reload"><i class="fa-solid fa-rotate"></i> Reload</span> requires refresh</span>
    </div>
  `;

  const listWrap = document.createElement("div");
  listWrap.className = "t12-set-groups";

  const groupNodes = new Map();
  for (const g of SETTINGS_GROUPS) {
    const items = entries
      .filter(e => e.cat === g.id)
      .sort((a, b) => (a.order - b.order) || (a.origIndex - b.origIndex));
    if (!items.length) continue;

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
      <span class="t12-set-desc">${g.desc}</span>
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

  // Preserve any section heading (h2/h3) if Foundry placed one at the top
  const heading = section.querySelector(":scope > h2, :scope > h3, :scope > .category-header");
  if (heading) heading.after(toolbar, listWrap, emptyEl);
  else section.prepend(toolbar, listWrap, emptyEl);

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

/** Register the `autoApplyDamage` setting and attach the SettingsConfig organizer hook. */
export function registerSettingsUi() {
  if (typeof game !== "undefined" && game.settings?.register) {
    game.settings.register(F, "autoApplyDamage", {
      name: "Auto-apply rolled damage",
      hint: "Automatically apply rolled damage to targeted creatures when a damage roll completes (rows requiring a Vigor/Resolve choice stay ready to apply manually). Off: click Apply on the damage card.",
      scope: "world",
      config: true,
      type: Boolean,
      default: false
    });
  }
  if (typeof Hooks !== "undefined") {
    Hooks.on("renderSettingsConfig", (_app, html) => {
      const root = html instanceof HTMLElement ? html : html?.[0];
      organizeSettingsSection(root);
    });
  }
}
