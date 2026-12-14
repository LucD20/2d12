// 2d12 Tools drawer: consolidates the system's Token Controls buttons (map overlays, 3D height calculators,
// world clock, and GM utilities) behind one clean Token Controls button so Foundry's toolbar stays uncluttered.
import { esc } from "./util.mjs";
import { loeShown, setLoEFollow, heightShortcut, redraw as redrawLoE } from "./loe.mjs";
import { flankingShown, toggleFlanking } from "./flankoverlay.mjs";
import { condLineShown, toggleCondLine } from "./condline.mjs";   // v0.0.625: Show Conditions
import { rangeRingsShown, toggleRangeRings } from "./rangeoverlay.mjs";
import { lightOverlayShown, toggle as toggleLightOverlay } from "./lightoverlay.mjs";
import { AreaHeightWindow } from "./areaheight.mjs";
import { WorldClock } from "./clock.mjs";
import { openBuilder } from "./builder.mjs";
import { toggleDamageReport } from "./damagelog.mjs";
import { toggleEncounterLog } from "./enclog.mjs";

let open = false, panel = null;

/** Pure: describe the grouped tool entries for a user (GM tools only for GMs). */
export function toolboxGroups({ isGM = false, active = {} } = {}) {
  const groups = [
    {
      title: "Map",
      items: [
        { id: "loe", label: "Line of Effect and Cover", sub: "", icon: "fa-bezier-curve", toggle: true, on: !!active.loe },
        { id: "range", label: "Weapon Range and Reach", sub: "", icon: "fa-bullseye", toggle: true, on: !!active.range },
        { id: "flank", label: "Flanking", sub: "", icon: "fa-people-arrows", toggle: true, on: !!active.flank },
        { id: "cond", label: "Conditions under tokens", sub: "", icon: "fa-tags", toggle: true, on: !!active.cond },
        { id: "light", label: "Light levels", sub: "Bright clear, Dim yellow, Dark red", icon: "fa-lightbulb", toggle: true, on: !!active.light }
      ]
    },
    {
      title: "Height and time",
      items: [
        { id: "height", label: "Cover height", sub: "", icon: "fa-mountain" },
        { id: "areaheight", label: "Area height", sub: "", icon: "fa-cube" },
        { id: "clock", label: "Clock", sub: "", icon: "fa-clock" }
      ]
    }
  ];
  if (isGM) {
    groups.push({
      title: "GM",
      items: [
        // v0.0.725 (Lucas on v0.0.724: "allow it to be opened without needing a combat started"): the Encounter Builder from the drawer too
        { id: "ebuilder", label: "Encounter builder", sub: "", icon: "fa-scale-balanced" },
        { id: "enclog", label: "Encounter log", sub: "", icon: "fa-book-open" },
        { id: "report", label: "Damage report", sub: "", icon: "fa-chart-column" },
        { id: "button", label: "Chat button", sub: "", icon: "fa-square-plus" }
      ]
    });
  }
  return groups;
}

/** Pure: HTML for the floating 2d12 Tools drawer. */
export function toolboxHtml(opts = {}) {
  const groups = toolboxGroups(opts);
  const activeCount = groups.flatMap(g => g.items).filter(x => x.toggle && x.on).length;
  const body = groups.map(g => `<section class="tbx-sec"><h4>${esc(g.title)}</h4><div class="tbx-list">${g.items.map(it =>
    `<button type="button" class="tbx-btn${it.toggle ? " is-tog" : ""}${it.on ? " on" : ""}" data-tool="${esc(it.id)}"${it.toggle ? ` aria-pressed="${it.on}"` : ""}>` +
    `<span class="tbx-ic"><i class="fa-solid ${esc(it.icon)}" aria-hidden="true"></i></span>` +
    `<span class="tbx-txt"><span class="tbx-lbl">${esc(it.label)}</span>${it.sub ? `<span class="tbx-sub">${esc(it.sub)}</span>` : ""}</span>` +
    `${it.toggle ? `<span class="tbx-pill${it.on ? " on" : ""}">${it.on ? "ON" : "OFF"}</span>` : '<span class="tbx-go"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></span>'}` +
    `</button>`).join("")}</div></section>`).join("");
  return `<div class="tbx-head"><span class="tbx-ttl"><i class="fa-solid fa-compass-drafting" aria-hidden="true"></i> 2d12 Tools${activeCount ? ` <span class="tbx-cnt">${activeCount} on</span>` : ""}</span><button type="button" class="tbx-close" data-tool="close" aria-label="Close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div><div class="tbx-body">${body}</div>`;
}

const currentActive = () => ({ loe: loeShown(), range: rangeRingsShown(), flank: flankingShown(), cond: condLineShown(), light: lightOverlayShown() });
export const anyOverlayActive = () => Object.values(currentActive()).some(Boolean);

function runTool(id) {
  if (id === "close") return closeToolbox();
  if (id === "loe") setLoEFollow(!loeShown());
  else if (id === "range") toggleRangeRings(!rangeRingsShown());
  else if (id === "flank") { toggleFlanking(!flankingShown()); redrawLoE(); }
  else if (id === "light") toggleLightOverlay(!lightOverlayShown());
  else if (id === "cond") toggleCondLine(!condLineShown());
  else if (id === "height") { heightShortcut(); closeToolbox(); return; }
  else if (id === "areaheight") { AreaHeightWindow.open(); closeToolbox(); return; }
  else if (id === "clock") { WorldClock.open(); closeToolbox(); return; }
  else if (id === "ebuilder") { import("./encounterbuilder.mjs").then(m => m.openEncounterBuilder()); closeToolbox(); return; }
  else if (id === "enclog") { toggleEncounterLog(); closeToolbox(); return; }
  else if (id === "report") { toggleDamageReport(); closeToolbox(); return; }
  else if (id === "button") { openBuilder(); closeToolbox(); return; }
  renderToolbox();
  syncControlButton();
}

function syncControlButton() {
  try {
    const btn = document.querySelector('#controls [data-tool="twod12-tools"], #scene-controls [data-tool="twod12-tools"], button[data-tool="twod12-tools"]');
    if (btn) btn.classList.toggle("active", open || anyOverlayActive());
  } catch (e) { /* no DOM */ }
}

let awayHandler = null, resizeHandler = null;
function positionPanel() {
  if (!panel) return;
  try {
    const btn = document.querySelector('#controls [data-tool="twod12-tools"], #scene-controls [data-tool="twod12-tools"], button[data-tool="twod12-tools"]');
    const r = btn?.getBoundingClientRect?.();
    const ph = panel.offsetHeight || 460;
    const hud = document.querySelector(".twod12-hud:not([hidden])");
    const hr = hud?.getBoundingClientRect?.();
    const bottomLimit = hr && hr.width > 0 && hr.height > 0 ? Math.min(window.innerHeight - 12, hr.top - 8) : window.innerHeight - 12;
    const maxTop = Math.max(12, Math.round(bottomLimit - ph));
    if (r && r.width > 0) {
      const left = Math.round(r.right + 10);
      const top = Math.max(12, Math.min(Math.round(r.top), maxTop));
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
      return;
    }
  } catch (e) { /* fallback */ }
  panel.style.left = "110px";
  panel.style.top = "84px";
}

function renderToolbox() {
  if (!panel) return;
  panel.innerHTML = toolboxHtml({ isGM: !!game.user?.isGM, active: currentActive() });
  positionPanel();
}

export function closeToolbox() {
  const restoreFocus = !!(panel && document.activeElement && panel.contains(document.activeElement));
  open = false;
  if (awayHandler) { document.removeEventListener("pointerdown", awayHandler, true); awayHandler = null; }
  if (resizeHandler) { window.removeEventListener("resize", resizeHandler); resizeHandler = null; }
  panel?.remove();
  panel = null;
  syncControlButton();
  if (restoreFocus) {
    try { document.querySelector('#controls [data-tool="twod12-tools"], #scene-controls [data-tool="twod12-tools"], button[data-tool="twod12-tools"]')?.focus?.({ preventScroll: true }); } catch (e) { /* no focus */ }
  }
}

export function toggleToolbox(force = null) {
  const next = force === null ? !open : !!force;
  if (!next) return closeToolbox();
  open = true;
  if (!panel) {
    panel = document.createElement("aside");
    panel.id = "twod12-toolbox";
    panel.className = "twod12 twod12-toolbox";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "2d12 Tools");
    panel.addEventListener("click", ev => {
      const b = ev.target.closest("button[data-tool]");
      if (b) { ev.preventDefault(); ev.stopPropagation(); runTool(b.dataset.tool); }
    });
    document.body.appendChild(panel);
    awayHandler = ev => {
      if (!panel?.isConnected) return closeToolbox();
      if (panel.contains(ev.target)) return;
      if (ev.target?.closest?.('[data-tool="twod12-tools"]')) return;
      closeToolbox();
    };
    document.addEventListener("pointerdown", awayHandler, true);
    resizeHandler = () => positionPanel();
    window.addEventListener("resize", resizeHandler);
  }
  renderToolbox();
  syncControlButton();
  try { panel?.querySelector("button[data-tool]")?.focus?.({ preventScroll: true }); } catch (e) { /* no focus */ }
}

/** Add the single 2d12 Tools button to Foundry's Token Controls (V12 array or V13+/V14 keyed object). */
export function addToolboxControl(controls) {
  const tool = {
    name: "twod12-tools",
    title: "2d12 tools",
    icon: "fa-solid fa-compass-drafting",
    button: true,
    visible: true,
    active: open || anyOverlayActive()
  };
  if (Array.isArray(controls)) {
    const tc = controls.find(c => c.name === "token");
    if (tc && !tc.tools.some(x => x.name === tool.name)) tc.tools.push({ ...tool, onClick: () => toggleToolbox() });
    return;
  }
  const tc = controls?.tokens ?? controls?.token;
  if (!tc?.tools) return;
  tc.tools[tool.name] = { ...tool, order: Object.keys(tc.tools).length + 1, onChange: () => toggleToolbox() };
}

export function registerToolbox() {
  Hooks.on("getSceneControlButtons", controls => { try { addToolboxControl(controls); } catch (e) { console.warn("twod12 | toolbox control", e); } });
  Hooks.on("canvasTearDown", () => closeToolbox());
  globalThis.window?.addEventListener?.("keydown", ev => { if (ev.key === "Escape" && open) { ev.preventDefault(); ev.stopPropagation(); closeToolbox(); } });
}
