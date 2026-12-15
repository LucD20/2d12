// v0.0.730 (Lucas, 2026-12-10: "Lets fix the hotbar", screenshots: the docked bar lost its ten slots once a macro was created, its page arrows left):
// the HUD no longer moves Foundry's own hotbar element into itself (each of Foundry's redraws could leave the HUD holding a bar without its slots).
// It draws its own ten slots from the same data (game.user.getHotbarMacros, ui.hotbar.page), and Foundry's bar stays where Foundry puts it,
// hidden while the HUD shows the macros (body.twod12-hot-docked): its number keys still run the macros.
import { trace } from "./trace.mjs";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Pure: the ten slots of a page. entries: [{ slot, macro: { id, name, img } | null }] (Foundry's getHotbarMacros), page 1 to 5. */
export function hotbarModel(entries = [], page = 1) {
  const p = Math.min(5, Math.max(1, Math.trunc(Number(page)) || 1)), by = new Map((entries ?? []).map(e => [Number(e?.slot), e?.macro ?? null]));
  const slots = [];
  for (let k = 1; k <= 10; k++) {
    const n = (p - 1) * 10 + k, m = by.get(n) ?? null;
    slots.push({ n, key: k % 10, macro: m ? { id: m.id ?? "", name: m.name ?? "", img: m.img ?? "" } : null });
  }
  return { page: p, slots };
}
/** Pure: its HTML (the page row ▲ N ▼ over two columns of five). */
export function hotbarHtml(model) {
  const li = s => `<li class="slot${s.macro ? " full" : ""}" data-thb-slot="${s.n}"${s.macro ? ` data-macro-id="${esc(s.macro.id)}" draggable="true"` : ""} role="button" tabindex="0" aria-label="${esc(s.macro?.name || `Slot ${s.key}`)}">${s.macro?.img ? `<img src="${esc(s.macro.img)}" alt="">` : ""}<span class="key">${s.key}</span></li>`;
  return `<div class="thb-page"><button type="button" data-thb="prev" aria-label="Previous page">▲</button><span class="page-number">${model.page}</span><button type="button" data-thb="next" aria-label="Next page">▼</button></div><ol class="thb-slots">${model.slots.map(li).join("")}</ol>`;
}

const pageNow = () => Math.min(5, Math.max(1, Number(globalThis.ui?.hotbar?.page) || 1));
async function setPage(p) {
  const hb = globalThis.ui?.hotbar, n = ((p - 1 + 5) % 5) + 1;
  if (typeof hb?.changePage === "function") await hb.changePage(n);
  else if (hb) { hb.page = n; await hb.render?.(); }
  refreshHudHotbar();
}

/** Draws (or redraws) the HUD's bar in this element. */
export function drawHudHotbar(el) {
  if (!(el instanceof HTMLElement)) return;
  let entries = [];
  try { entries = game.user?.getHotbarMacros?.(pageNow()) ?? []; } catch (e) { entries = []; }
  const model = hotbarModel(entries, pageNow());
  el.innerHTML = hotbarHtml(model);
  trace("hotbar", { op: "draw", page: model.page, full: model.slots.filter(s => s.macro).length });
  if (!el.__thbBound) { bind(el); el.__thbBound = true; }
}
/** Every HUD bar on the page, drawn again (after a macro or the hotbar changed). */
export function refreshHudHotbar() { for (const el of document.querySelectorAll(".twod12-hotbar")) drawHudHotbar(el); }

const macroOf = li => (li?.dataset?.macroId ? game.macros?.get?.(li.dataset.macroId) ?? null : null);
function bind(el) {
  el.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-thb]");
    if (b) { ev.preventDefault(); return setPage(pageNow() + (b.dataset.thb === "next" ? 1 : -1)); }
    const li = ev.target.closest("li[data-thb-slot]"); if (!li) return;
    ev.preventDefault();
    const m = macroOf(li);
    if (m) return m.execute?.();
    // an empty slot: a new macro there, its sheet open (as Foundry's bar does)
    const made = await Macro.implementation.create({ name: game.i18n?.localize?.("DOCUMENT.New")?.replace?.("{type}", "Macro") || "New Macro", type: "script", scope: "global" }, { renderSheet: true });
    if (made) await game.user.assignHotbarMacro(made, Number(li.dataset.thbSlot));
  });
  el.addEventListener("keydown", ev => {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const li = ev.target.closest?.("li[data-thb-slot]"); if (!li) return;
    ev.preventDefault();
    li.click();
  });
  el.addEventListener("contextmenu", async ev => {
    const li = ev.target.closest("li[data-thb-slot]"); if (!li) return;
    ev.preventDefault();
    const m = macroOf(li);
    if (ev.shiftKey) return game.user.assignHotbarMacro(null, Number(li.dataset.thbSlot));   // Shift+right-click: the slot emptied
    if (m) m.sheet?.render?.(true);
  });
  el.addEventListener("dragstart", ev => {
    const li = ev.target.closest("li[data-thb-slot]"), m = macroOf(li); if (!m) return;
    ev.dataTransfer?.setData("text/plain", JSON.stringify({ type: "Macro", uuid: m.uuid, slot: Number(li.dataset.thbSlot) }));
  });
  el.addEventListener("dragenter", ev => { const li = ev.target.closest("li[data-thb-slot]"); if (li) li.classList.add("drag-over"); });
  el.addEventListener("dragleave", ev => { const li = ev.target.closest("li[data-thb-slot]"); if (li && !li.contains(ev.relatedTarget)) li.classList.remove("drag-over"); });
  el.addEventListener("dragover", ev => { if (ev.target.closest("li[data-thb-slot]")) ev.preventDefault(); });
  el.addEventListener("drop", async ev => {
    const li = ev.target.closest("li[data-thb-slot]"); if (!li) return;
    li.classList.remove("drag-over");
    ev.preventDefault();
    let data = null;
    try { data = JSON.parse(ev.dataTransfer?.getData("text/plain") || "null"); } catch (e) { data = null; }
    if (!data) return;
    const slot = Number(li.dataset.thbSlot);
    trace("hotbar", { op: "drop", type: data.type ?? "?", slot });
    // the system's own drops (an Action, a weapon, an Effect, a Condition chip: hotbar.mjs) and any module's, as on Foundry's bar
    if (data.type !== "Macro" && Hooks.call("hotbarDrop", globalThis.ui?.hotbar, data, slot) === false) return;
    if (data.type === "Macro") {
      const m = data.uuid ? await fromUuid(data.uuid).catch(() => null) : null;
      if (m) await game.user.assignHotbarMacro(m, slot, { fromSlot: Number(data.slot) || undefined });
      return;
    }
    // another document: a macro that opens its sheet
    const doc = data.uuid ? await fromUuid(data.uuid).catch(() => null) : null;
    if (!doc) return;
    const m = await Macro.implementation.create({ name: `${game.i18n?.localize?.("Display") || "Display"} ${doc.name}`, type: "script", img: doc.img ?? undefined, command: `const d = await fromUuid(${JSON.stringify(doc.uuid)}); d?.sheet?.render(true);` });
    if (m) await game.user.assignHotbarMacro(m, slot);
  });
}

/** The hooks that redraw it: the hotbar's page or slots, a macro's name or picture. */
export function registerHudHotbar() {
  Hooks.on("renderHotbar", () => refreshHudHotbar());
  Hooks.on("updateUser", (u, ch) => { if (u?.id === game.user?.id && ch && "hotbar" in ch) refreshHudHotbar(); });
  for (const h of ["createMacro", "updateMacro", "deleteMacro"]) Hooks.on(h, () => refreshHudHotbar());
}
