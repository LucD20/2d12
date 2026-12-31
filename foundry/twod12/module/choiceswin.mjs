// The one Choices window (Lucas, 2026-12-21; the mockup foundry/mockups/build-choices, part 3): the creation window's layout with three steps,
// Folk / Class / Level N, opened by a level's Choices button on the Build tab. It is the creation window drawn for one character (createwin.mjs
// crHtml with this file's view): no second copy of a rule or of a pane.
//   Before the first class level is confirmed the choices are buttons, with Cancel and Save choices. A class is only ever on a sheet with its
//   level 1 confirmed, so this state is the one a class dropped on a sheet opens (classwindow.mjs dropClassLevels: Save choices adds the class),
//   and the Folk step of a character with a folk and no class yet.
//   After, every choice is text or a see-only row and the footer says so once, with Close. The GM can still correct the folk's choices and its
//   feature, by the Folk window's own locks (folkwindow.mjs folkLockReason, folkFeatureLock): then the Folk step keeps its buttons and Save folk.
//   A level above 1 is see-only: level-ups stay in the class window (Lucas: "Leave as is for now"), and a Talent slot is filled on the sheet.
import { gritSplit } from "./healthboxes.mjs";
import { esc } from "./util.mjs";
import { sectionsAt, isGroups, groupsKey, modeKey } from "./classlevels.mjs";
import { crState, crAct, crHtml, crMissing, crClassResult, gatherSrc, docsOfType } from "./createwin.mjs";
import { buildOutline, olPicGuard } from "./outline.mjs";
import { classTalentSlots } from "./classwindow.mjs";
import { folkLockReason, folkFeatureLock, folkFeatureOf, applyFolkChoices } from "./folkwindow.mjs";
import { magicStepPlan, initMagicState, isLearnable } from "./magic.mjs";
import { TWOD12 } from "./config.mjs";
const { ApplicationV2 } = foundry.applications?.api ?? {};
const F = "twod12";

/** The clicks that only look (a step, a fold, a card opened); every other one changes a choice. */
const LOOK = new Set(["step", "fold", "open", "fopen"]), FOLK = new Set(["hpick", "hside"]);

/**
 * Pure: what the window shows. built: the character has its class (its level 1 is confirmed); level: the "Level N" step; gm; chooses: the folk
 * has a choice (two Attributes, a Health side); character: a PC. The folk's locks are the Folk window's own.
 */
export function choicesView({ built = false, hasClass = built, level = 1, gm = false, chooses = false, character = true, hasFolk = true, magic = false } = {}) {
  const L = Math.max(1, Number(level) || 1);
  // hasClass: a class is on the sheet (also while another is dropped over it): the folk's locks read it
  const folkLock = folkLockReason({ gm, character, hasClass, chooses }), featLock = folkFeatureLock({ gm, character, hasClass });
  // a folk with nothing to choose shows its Attributes in the heading, as a locked one does
  const v = { kind: "choices", level: L, steps: ["Folk", "Class", `Level ${L}`, ...(magic && !built ? ["Magic"] : [])],   // Magic: a caster chooses its Paths, Schools and spells before level 1 is confirmed (its Spells tab shows them after)
    rail: false, talent: true, see: built, built, folkSee: !!folkLock || !chooses, featSee: !!featLock };
  v.folkEdit = hasFolk && (!v.featSee || (chooses && !folkLock));   // something of the folk can still change
  return v;
}
/** Pure: may this click change the state? (a see-only window keeps the clicks that only look, and the folk's when its lock allows them) */
export function choicesAllows(v, act) {
  if (LOOK.has(act)) return true;
  if (FOLK.has(act)) return !v.folkSee;
  if (act === "feat") return !v.featSee;
  return !v.see;
}
/** Pure: the footer. Before level 1: what is missing, Cancel and Save choices. After: the one sentence and Close (the GM: Save folk too). */
export function choicesFoot(v, st, miss) {
  const b = (act, label, primary = false, off = false) => `<button type="button" class="cw-btn${primary ? " primary" : ""}" data-cr="${act}"${off ? " disabled" : ""}>${label}</button>`;
  if (v.built) {
    // on the Level step: what the Build tab counts as open at this level (outline.mjs), and how it is still filled
    const open = st.step === 2 && v.openCount ? ` ${v.openCount} ${v.openCount === 1 ? "choice" : "choices"} open.${v.openSlots ? " Drop a Talent on its slot (Build tab)." : ""}${v.openPicks ? " For a card, go down a level and up again (Change level)." : ""}` : "";
    const msg = st.step === 2 ? `Level ${v.level} is confirmed: these choices can't change.${open}`
      : v.folkEdit ? "Level 1 is confirmed: only the GM can still change the folk." : "Level 1 is confirmed: these choices can't change.";
    return `<footer class="foot"><span class="msg">${esc(msg)}</span><span class="btns">${b("close", "Close")}${v.folkEdit ? b("save", "Save folk", true, miss.some(m => m[0] === 0)) : ""}</span></footer>`;
  }
  return `<footer class="foot"><span class="msg">${esc(miss.find(m => m[0] === st.step)?.[1] ?? miss[0]?.[1] ?? "")}</span><span class="btns">${b("close", "Cancel")}${b("save", "Save choices", true, miss.length > 0)}</span></footer>`;
}
/** Pure: the window's HTML (the creation window's, with this view and footer). */
export const choicesHtml = (src, st, v) => crHtml(src, st, { ...v, foot: miss => choicesFoot(v, st, miss) });

/**
 * Pure: a level's picks as the window's state keeps them, read from a built character: the class copy's record (classPicks), and for each choice
 * the cards the character has from that section (their sources), so a card moved or dropped by hand shows as it is.
 * items: [{ flags, source }] (the twod12 flags, the source uuid).
 */
export function picksOf(cls, level, flagPicks = {}, items = []) {
  const out = { ...flagPicks }, mine = items.filter(i => Number(i.flags?.classLevel) === level);
  for (const s of sectionsAt(cls, level)) {
    const got = mine.filter(i => i.flags?.classSection === s.id || String(i.flags?.slot ?? "").startsWith(`class:${level}:${s.id}:`));
    if (isGroups(s)) {
      if (out[modeKey(s.id)]?.length) continue;
      // no record (a character built by hand): the groups its cards say, and the mode that opens that many
      const ids = (s.groups ?? []).filter(g => got.some(i => i.flags?.classGroup === g.id)).map(g => g.id), mode = (s.modes ?? []).find(m => Number(m.groups) === ids.length);
      if (!ids.length) continue;
      out[groupsKey(s.id)] = ids; if (mode) out[modeKey(s.id)] = [mode.id];
      out[s.id] = got.map(i => i.source).filter(u => (s.groups ?? []).some(g => (g.items ?? []).includes(u)));
    } else if (s.kind !== "attr" && !(s.kind === "items" && s.mode === "granted")) out[s.id] = got.map(i => i.source).filter(Boolean);
  }
  return out;
}

/** Pure: the window's state for a character. a: { folk: { chosen, side, feature }, cls: { attrs, lead, healthHigh, dp, hand } | null, picks, talent }. */
export function choicesState(src, a, { level = 1, step = 2, last = 2 } = {}) {
  const st = { ...crState(src), kind: "choices", step: Math.max(0, Math.min(last, step)), last };
  st.folk = src.folks[0]?.uuid ?? ""; st.cls = src.classes[0]?.uuid ?? "";
  if (a.folk) { st.hPicks = [...(a.folk.chosen ?? [])]; st.hSide = a.folk.side ?? ""; st.feat = a.folk.feature ?? ""; }
  if (a.cls) { st.attrList = [...(a.cls.attrs ?? [])]; st.lead = a.cls.lead || "weapon"; st.healthHigh = a.cls.healthHigh || "vigor"; st.dp = [...(a.cls.dp ?? [])]; }
  st.hand = a.hand === "left" ? "left" : "right";
  st.picks = a.picks ?? {}; st.talent = a.talent ?? "";
  st.level = level;
  return st;
}

/* ------------------------------------------------------------------ the window */
const sourceOf = i => i.getFlag?.(F, "sourceUuid") ?? "";
/** The character's numbers for the line under the steps, as its sheet has them (null before its data is prepared: the window counts them). */
function numbersOf(actor) {
  const s = actor.system ?? {}, hl = s.healthLine;
  if (!hl || !s.attributesBase) return null;
  const dp = s.defensePts ?? {};
  return { a: s.attributesBase, ...gritSplit(hl.vigor, hl.resolve), speed: s.speed ?? 0, arms: s.weaponMod ?? 0, power: s.powerMod ?? 0, armor: TWOD12.defenseBase + (dp.ad ?? 0), ward: (TWOD12.wardBase ?? 12) + (dp.wd ?? 0) };
}

/** What the window needs of a character: its src (createwin.mjs gatherSrc), state and view. cls: a class being dropped (not on the sheet yet). */
export async function gatherChoices(actor, { level = 1, cls = null, owned = [] } = {}) {
  const folk = actor.itemTypes?.folk?.[0] ?? null, own = actor.itemTypes?.class?.[0] ?? null, c = cls ?? own, built = !cls && !!own;
  const L = built ? Math.max(1, Math.min(Number(level) || 1, Math.max(1, Number(actor.system?.level) || 1))) : 1;
  const mine = actor.items.filter(i => ["action", "feature", "talent"].includes(i.type));
  const plan = !built && c ? magicStepPlan(c) : null;
  const src = await gatherSrc({ folkDocs: folk ? [folk] : [], classDocs: c ? [c] : [], levels: [...new Set([1, L])],
    talentDocs: built || !c ? [] : await docsOfType("talent", e => e.system?.group === "skill"), spellDocs: plan ? (await docsOfType("action")).filter(isLearnable) : [], more: built ? mine.map(i => [sourceOf(i), i]) : [] });
  src.owned = owned;
  const gm = !!game.user?.isGM, chooses = !!(folk?.system?.pickTwo || folk?.system?.pickHealth);
  const v = choicesView({ built, hasClass: !!own, level: L, gm, chooses, character: actor.type === "character", hasFolk: !!folk, magic: !!plan });
  const items = mine.map(i => ({ flags: i.flags?.[F] ?? {}, source: sourceOf(i) }));
  const ts = c ? sectionsAt(c.system, 1).find(s => s.kind === "talent") : null;
  const st = choicesState(src, {
    folk: folk ? { chosen: folk.system.chosen ?? [], side: actor.system?.folkHigh ?? "", feature: folkFeatureOf(actor) } : null,
    cls: built ? { attrs: own.getFlag(F, "classAttrs")?.[1] ?? own.system.chosenAttrs ?? [], lead: own.system.modPriority, healthHigh: actor.system?.healthHigh, dp: actor.system?.defensePlaces?.[1] ?? [] } : null,
    hand: actor.system?.mainHand,
    picks: built ? picksOf(own.system, L, own.getFlag(F, "classPicks")?.[L] ?? {}, items) : {},
    talent: built && ts ? (items.find(i => Number(i.flags.classLevel) === 1 && i.flags.classSection === ts.id)?.source ?? "") : ""
  }, { level: L, step: built ? 2 : c ? 1 : 0, last: v.steps.length - 1 });
  if (plan) st.magic = initMagicState(plan);
  if (built) {
    v.numbers = numbersOf(actor) ?? undefined;
    const filled = new Set(actor.items.map(i => i.getFlag?.(F, "slot")).filter(Boolean));
    const slots = classTalentSlots(actor).map(x => x.key).filter(k => !filled.has(k));
    v.openSlots = slots.filter(k => k.startsWith(`class:${L}:`)).length;
    // the count is the Build tab's own (outline.mjs buildOutline), so the two always agree
    v.openCount = buildOutline({ level: Math.max(L, Number(actor.system?.level) || 1), levels: own.system.levels ?? [], picks: own.getFlag(F, "classPicks") ?? {}, emptySlots: slots,
      items: mine.map(i => ({ id: i.id, type: i.type, flags: i.flags?.[F] ?? {}, row: {} })) }).levels.find(l => l.n === L)?.open ?? 0;
    v.openPicks = L > 1 && v.openCount > v.openSlots;
  }
  return { src, st, v };
}

export class ChoicesWindow extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = { classes: ["twod12", "crwin", "chwin"], window: { resizable: true }, position: { width: 860, height: "auto" } };
  /** o: { title, src, st, v, resolve(result | null) }: result is { st } on Save. */
  constructor(o) { super({ window: { title: o.title } }); Object.assign(this, { o, src: o.src, st: o.st, v: o.v, done: false }); }
  async _renderHTML() { const div = document.createElement("div"); div.innerHTML = choicesHtml(this.src, this.st, this.v); return div.firstElementChild; }
  _replaceHTML(result, content) {
    const key = content.querySelector(":focus")?.dataset, sel = key?.cr ? `[data-cr="${key.cr}"][data-v="${CSS.escape(key.v ?? "")}"]${key.w !== undefined ? `[data-w="${CSS.escape(key.w)}"]` : ""}` : "";
    const left = content.querySelector(".cols .left")?.scrollTop ?? 0, own = content.scrollTop;
    content.replaceChildren(result);
    const l = content.querySelector(".cols .left"); if (l) l.scrollTop = left;
    content.scrollTop = own;
    if (sel) content.querySelector(sel)?.focus({ preventScroll: true });
  }
  _onFirstRender(ctx, opts) { super._onFirstRender?.(ctx, opts); olPicGuard(this.element); this.element.addEventListener("click", ev => this._click(ev)); }
  _click(ev) {
    const b = ev.target.closest("[data-cr]");
    if (!b || b.disabled) return;
    const act = b.dataset.cr;
    if (act === "close") return this.close();
    if (act === "save") { if (crMissing(this.src, this.st, this.v).some(m => !this.v.built || m[0] === 0)) return; this.done = true; this.o.resolve({ st: this.st }); return this.close(); }
    if (!choicesAllows(this.v, act)) return;
    this.st = crAct(this.src, this.st, act, b.dataset.v ?? "", b.dataset.w ?? "", b.dataset.x ?? "");
    this.render();
  }
  async close(options) { if (!this.done) { this.done = true; this.o.resolve(null); } return super.close(options); }
}

const nameOf = actor => String(actor?.name ?? "").replace(/\s*\(.*$/, "").trim() || actor?.name || "Character";
const folkRes = st => ({ chosen: [...st.hPicks], side: st.hSide, feature: st.feat });
const show = (actor, g) => new Promise(resolve => new ChoicesWindow({ title: `${nameOf(actor)}: choices`, ...g, resolve }).render({ force: true }));

/** The Build tab's Choices button: the window on that level. What can still change (the folk's choices, by its locks) is saved on Save. */
export async function openChoicesWindow(actor, { level = 1 } = {}) {
  const g = await gatherChoices(actor, { level }), sp = actor.itemTypes?.folk?.[0];
  const res = await show(actor, g);
  if (!res || !sp) return;
  // the Folk window's own locks decide what is saved (folkwindow.mjs)
  const hasClass = !!actor.itemTypes?.class?.length, gm = !!game.user?.isGM, character = actor.type === "character";
  await applyFolkChoices(actor, folkRes(res.st), { locked: folkLockReason({ gm, character, hasClass, chooses: !!(sp.system?.pickTwo || sp.system?.pickHealth) }), featLocked: folkFeatureLock({ gm, character, hasClass }) });
}

/**
 * A class dropped on a sheet: its level 1 in the window, every choice a button. Returns what classwindow.mjs applyLevel takes (crClassResult),
 * with folk (the folk's choices, saved by the caller through the folk's locks) and hand (the main hand), or null (Cancel or closed).
 */
export async function chooseFirstLevel(actor, item, { owned = [] } = {}) {
  const g = await gatherChoices(actor, { cls: item, owned });
  const res = await show(actor, g);
  if (!res) return null;
  return { ...crClassResult(g.src, res.st), folk: g.src.folks.length ? folkRes(res.st) : null, hand: res.st.hand };
}
