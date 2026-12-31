// v0.0.292 (PACK ROLL-DIALOG; brief foundry/mockups/roll-dialog-brief.md): the roll dialog's window. The system's own window (an ApplicationV2 like
// pickwindow.mjs), never a DialogV2. It keeps the state, redraws from rolldlg.mjs on every click, and answers:
//   the roll's data (result()), null (closed), or { restart: true, state, place } when the targets changed on the map or the area is placed again
//   (actions.mjs then runs the Action again with the same choices).
import { boonsAuto } from "./autolevel.mjs";   // v0.1.54
import * as RD from "./rolldlg.mjs";
import { isHeighten, stretchMarks } from "./magic.mjs";
const { ApplicationV2 } = foundry.applications?.api ?? {};

/** v0.0.986: where the window stood when it closed to read the Action again (a new use of the weapon, new targets): the next one opens there. */
let lastPlace = null;
export class RollWindow extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = { classes: ["twod12", "rolldlg"], window: { resizable: true }, position: { width: 580, height: "auto" } };

  /** o: { inp, state, resolve, card(), live (listen to the map's targeting) } */
  constructor(o) {
    super({ window: { title: `${o.inp.save || (o.inp.versions ?? []).every(v => v.noTiers) ? "Use" : "Roll"} \u00b7 ${o.inp.name}` }, ...(lastPlace ? { position: { ...lastPlace } } : {}) });   // v0.0.293: "Use · Opportunity Attack"
    this.o = o; this.inp = o.inp; lastPlace = null; this.st = RD.newState(o.inp, o.state); this.done = false;
    // v0.0.651 (option D, step 7): a group folded or opened stays so for this user, in every roll dialog (a user flag)
    if (!o.state) Object.assign(this.st.fold, RD.savedFolds(game.user?.getFlag?.("twod12", "rollFolds")));
  }

  async _renderHTML() {
    const div = document.createElement("div");
    div.className = "rd";
    div.innerHTML = RD.dialogHtml(this.inp, this.st);
    return div;
  }

  _replaceHTML(result, content) {
    const key = document.activeElement && content.contains(document.activeElement) ? keyOf(document.activeElement) : "", scroll = content.querySelector(".rd-body")?.scrollTop ?? 0;
    content.replaceChildren(result);
    const body = content.querySelector(".rd-body"); if (body) body.scrollTop = scroll;
    // v0.0.648 (option D, step 4): a description taller than its 2 lines fades with "more" and opens on a click (a click again folds it)
    for (const d of content.querySelectorAll(".rd-l2")) {
      const open = d.classList.contains("open"), inner = d.firstElementChild, cut = !open && inner.scrollHeight > inner.clientHeight + 1;
      d.classList.toggle("cut", cut);
      if (cut || open) { d.setAttribute("role", "button"); d.tabIndex = 0; d.setAttribute("aria-expanded", String(open)); }
    }
    if (key) content.querySelector(key)?.focus({ preventScroll: true });
  }

  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    const el = this.element;
    el.addEventListener("click", ev => this._click(ev));
    el.addEventListener("contextmenu", ev => {
      // v0.0.294 (Lucas): a right-click on a quick button that adds a Boon or a Bane takes one step off it
      const qb = ev.target.closest('button[data-act="quick"]');
      if (qb) { ev.preventDefault(); ev.stopPropagation(); RD.stepManual(this.st, qb.dataset.scope, qb.dataset.k); this.render(); }
    });
    el.addEventListener("change", ev => { const f = ev.target.closest("[data-field]"); if (f) { this.st[f.dataset.field] = f.value; if (f.dataset.field === "noTargetDc") this.render(); } });   // v0.0.340: the odds follow the typed DC
    el.addEventListener("keydown", ev => {
      const mk = ev.target.closest?.(".rd-l2[role=button]");
      if (mk && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); this.st.more ??= {}; this.st.more[mk.dataset.more] = !this.st.more[mk.dataset.more]; this.render(); return; }
      if (ev.key === "Enter" && !ev.target.closest("select, textarea") && !(ev.target.closest("button") && ev.target.closest("button").dataset.act !== "roll")) { ev.preventDefault(); this._roll(); }
      else if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); this.close(); }
    });
    // The dialog follows Foundry's targeting (no retarget button in the dialog; an area's creatures come from the area)
    if (this.o.live) this._hook = Hooks.on("targetToken", (user, token) => {
      if (user?.id !== game.user?.id || this.done) return;
      clearTimeout(this._t);
      this._t = setTimeout(() => { if (!this.done && game.user.targets.size) this._finish({ restart: true, state: this.st }); else if (!this.done) { this.inp = { ...this.inp, creatures: [] }; this.render(); } }, 250);
    });
    setTimeout(() => this.element?.querySelector(".rd-go:not([disabled])")?.focus({ preventScroll: true }), 0);
  }

  _chip(id) { return [...(this.inp.chips ?? []), ...Object.keys(this.st.manual ?? {}).flatMap(s => RD.manualChips(this.st, s))].find(c => c.id === id); }

  _untarget(uuid) {
    const left = RD.liveCreatures(this.inp, this.st).length;
    // v0.0.399 (Lucas: "it doesn't allow me to remove all targets"): the last one goes too: untargeted on the map, the dialog shows "No target"
    if (left <= 1) {
      if (this.inp.area) return ui.notifications?.warn("Place the area again to change its creatures.");
      try { for (const t of [...(game.user?.targets ?? [])]) t.setTarget(false, { releaseOthers: false, groupSelection: true }); } catch (e) { console.warn("twod12 | untarget", e); }
      return this._finish({ restart: true, state: this.st });
    }
    this.st.removed.push(uuid); this.render();
  }

  _click(ev) {
    const lt = RD.lineTarget(ev.target), more = lt?.more != null ? { dataset: { more: lt.more } } : null;   // v0.0.654: the whole line switches
    if (more) { ev.preventDefault(); const k = more.dataset.more; this.st.more ??= {}; this.st.more[k] = !this.st.more[k]; return this.render(); }
    // v0.0.335 (Lucas: "clicking on the tier should be anywhere in the tier"): a Tier row of the table forces that result (GM), as its name's button does
    const row = ev.target.closest("tr[data-force], .rdc-l[data-force]");   // v0.0.400: the card's Tier lines too
    if (row && !ev.target.closest("button, a, [data-tooltip] button")) { ev.preventDefault(); const t = Number(row.dataset.force); this.st.forceTier = Number(this.st.forceTier) === t ? 0 : t; return this.render(); }
    const b = lt?.btn ?? ev.target.closest("button[data-act]");
    if (!b || b.disabled) return;
    ev.preventDefault();
    const a = b.dataset.act, st = this.st;
    if (a === "ver") { st.ap = Number(b.dataset.ap); this.inp = RD.showVersion(this.inp, st.ap); }   // v0.1.3: and what counts with it
    else if (a === "wsub") st.weaponSub = b.dataset.sub;
    else if (a === "quick") RD.addManual(st, b.dataset.scope, b.dataset.k);
    // v0.0.647 (option D, step 3): the fixed row: "−" takes one Boon or Bane away; Favored, Doomed and Empowered are switches; a group's heading folds it
    else if (a === "unq") RD.stepManual(st, b.dataset.scope, b.dataset.k);
    else if (a === "qtog") { if (st.manual?.[b.dataset.scope]?.[b.dataset.k]) RD.removeManual(st, b.dataset.scope, b.dataset.k); else RD.addManual(st, b.dataset.scope, b.dataset.k); }
    else if (a === "grp") { st.fold[b.dataset.key] = !st.fold[b.dataset.key]; game.user?.setFlag?.("twod12", "rollFolds", RD.savedFolds(st.fold))?.catch?.(() => null); }
    else if (a === "chip") RD.toggleChip(st, this._chip(b.dataset.id));
    else if (a === "overcast") {
      RD.toggleOvercast(st, b.dataset.kind, b.dataset.id);
      if (isHeighten(b.dataset.id) || stretchMarks([b.dataset.id]).some(m => this.inp.spell?.asked?.includes(m))) return this._finish({ restart: true, again: !this.inp.area?.placed, state: st });   // v0.1.39: the casting's Circle changed: what counts with it is read again; v0.1.47: a stretch a rule asks about, too (an area not placed yet stays so)
    }
    else if (a === "dualbane" && b.dataset.id) { if (st.toggled[b.dataset.id] === false) delete st.toggled[b.dataset.id]; else st.toggled[b.dataset.id] = false; }   // v0.0.449: a weapon column's hand Bane, off or on again
    // v0.0.986: the weapon's use (in hand, thrown, the Fists): the Action is read again with it, nothing is rolled; "thr": a column's Thrown weapon
    else if (a === "use") { if (b.dataset.t === this.inp.uses?.current) return; return this._finish({ restart: true, weaponId: b.dataset.t, state: st }); }
    else if (a === "thr") { const on = b.dataset.t === "throw", w = this.inp.dual?.weapons.find(x => x.id === b.dataset.id); if (!w || !!w.thrown === on) return; st.thr = { ...st.thr, [w.id]: on }; return this._finish({ restart: true, weaponId: this.inp.dual.current, state: st }); }
    else if (a === "untarget") return this._untarget(b.dataset.uuid);
    else if (a === "force") st.forceTier = Number(st.forceTier) === Number(b.dataset.t) ? 0 : Number(b.dataset.t);
    else if (a === "card") { this.o.card?.(); return; }
    else if (a === "place") return this._finish({ restart: true, place: true, state: this.st });
    // v0.0.400 (Lucas: "Target button doesn't work to retarget"; its handler sat in the right-click listener): the creatures targeted now (none: no target)
    else if (a === "targetmode") return this._finish({ restart: true, state: this.st });
    else if (a === "roll") return this._roll(b.dataset.weapon, b.dataset.attr, b.dataset.against);
    else return;
    this.render();
  }

  _roll(weaponId = "", attrKey = "", against = "") {
    // v0.0.939: a Roll against another Defense (or back to its own): the Action runs again with it (and that weapon), these choices kept, and rolls at once
    if (!this.done && against && this.inp.against && (against === "own" ? "" : against) !== this.inp.against.current && !RD.blockedReason(this.inp, this.st))
      return this._finish({ restart: true, rollAfter: true, attrKey: against === "own" ? "" : against, ...(weaponId ? { weaponId } : {}), state: this.st });
    // v0.0.520 (B2-046): the other Attribute's Roll: the Action runs again with that Attribute and these choices, and rolls at once
    if (!this.done && attrKey && this.inp.attrs && attrKey !== this.inp.attrs.current && !RD.blockedReason(this.inp, this.st)) return this._finish({ restart: true, rollAfter: true, attrKey, state: this.st });
    // v0.0.444 (group 2): the other weapon's Roll: the Action runs again with that weapon and these choices, and rolls at once
    if (!this.done && weaponId && this.inp.dual && weaponId !== this.inp.dual.current && !RD.blockedReason(this.inp, this.st)) return this._finish({ restart: true, rollAfter: true, weaponId, state: this.st });
    // v0.0.397 (Lucas): an Area Action's Roll places the area first (the dialog's choices kept), then rolls
    if (!this.done && RD.areaOf(this.inp, RD.versionOf(this.inp, this.st)) && !this.inp.area.placed && !this.inp.area.noPlace) return this._finish({ restart: true, place: true, rollAfter: true, state: this.st });
    if (this.done || RD.blockedReason(this.inp, this.st)) return;
    this._finish({ ...RD.result(this.inp, this.st), state: this.st });
  }

  _finish(value) { if (this.done) return; this.done = true; const p = this.position; lastPlace = value?.restart && !value.rollAfter && p ? { left: p.left, top: p.top } : null; this.o.resolve(value); this.close(); }

  async close(options) {
    if (this._hook) { Hooks.off("targetToken", this._hook); this._hook = null; }
    if (!this.done) { this.done = true; this.o.resolve(null); }
    return super.close(options);
  }
}

/** A selector for the focused control, to give the focus back after a redraw. */
const keyOf = el => {
  const b = el.closest("[data-act], [data-field], [data-more]");
  if (!b) return "";
  const at = ["data-act", "data-kind", "data-id", "data-ap", "data-k", "data-scope", "data-key", "data-uuid", "data-t", "data-field", "data-more"].filter(k => b.hasAttribute(k)).map(k => `[${k}="${CSS.escape(b.getAttribute(k))}"]`).join("");
  return at;
};

/** Pure: has this roll a Boon, a Bane, Favored or Doomed that applies and waits for its tick (none of those the user only offers itself)? */
export const linesToTick = inp => (inp?.chips ?? []).some(c => c.start === "off" && !c.special && (c.fx || /^syn:(doom|tdoom|tfav|pnote)/.test(c.id)));
/** Open the roll dialog and wait for its answer. The tests answer it without a window: globalThis.__twod12RollDialog(inp, RD, o). */
export const askAction = o => {
  if (typeof globalThis.__twod12RollDialog === "function") return Promise.resolve(globalThis.__twod12RollDialog(o.inp, RD, o));
  // v0.0.376 (PACK STYLE-2, the HUD's "Skip roll dialog"): roll at once with the dialog's defaults, unless something stops the roll (then the dialog shows why)
  // v0.1.54: with "Boons and Banes" off, a roll that has lines to tick opens its window all the same (not again once it has been answered: o.state)
  if (o.skip && (o.state || boonsAuto() || !linesToTick(o.inp))) { try { const st = RD.newState(o.inp, o.state); if (!RD.blockedReason(o.inp, st)) return Promise.resolve(RD.result(o.inp, st)); } catch (e) { console.warn("twod12 | Skip roll dialog", e); } }
  return new Promise(resolve => new RollWindow({ ...o, resolve }).render({ force: true }));
};
