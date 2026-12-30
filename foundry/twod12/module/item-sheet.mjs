// The item sheet (every item type; the Details tab of an Effect is written as sentences: fxdetails.mjs).
import { sectionUuids } from "./classlevels.mjs";
import { rollSource } from "./rollsource.mjs";
import { TWOD12, categoryText, traitPicker, npcDamage, costsR } from "./config.mjs";
import { npcSuggest } from "./npcbudget.mjs";
const CH14_BASIC = {
  minion: { low: "1d8 / 1d10", medium: "1d10 / 1 + 1d12", high: "1 + 1d12 / 4 + 1d12" },
  grunt: { low: "1d8 / 1d10", medium: "1d10 / 1 + 1d12", high: "1 + 1d12 / 4 + 1d12" },
  standard: { low: "1d10! / 4 + 1d12!", medium: "1 + 1d10! / 7 + 1d12!", high: "4 + 1d10! / 10 + 1d12!" },
  elite: { low: "1d10! / 4 + 1d12!", medium: "1 + 1d10! / 7 + 1d12!", high: "4 + 1d10! / 10 + 1d12!" }
};
/** v0.0.701 (Ch. 14 rank defaults): suggested NPC Action damage (Low / Moderate / High). */
export function npcActionSuggest(npc, s) {
  const rank = TWOD12.npcRoles[npc?.role] ? npc.role : "standard";
  if ((Number(npc?.stage) || 0) > 0) return npcDamage(rank, s.basicRating || "medium", npc.level).join(" / ");
  const raw = s.basicAttack ? (s.basicRating || "medium") : ({ low: "low", moderate: "medium", high: "high" }[npc?.damageRating] || "medium");
  const band = raw === "low" || raw === "extremeLow" ? "low" : (raw === "high" || raw === "extreme" ? "high" : "medium");
  if (s.basicAttack) return `${CH14_BASIC[rank][band]} (${band === "medium" ? "Moderate" : band === "low" ? "Low" : "High"})`;
  const ap = Math.max(1, ...(s.versions ?? []).map(v => Number(v.ap) || 0)), d = Number(String(s.distance ?? "").match(/\d+/)?.[0] ?? 0);
  return npcSuggest({ rank, rating: band, ap, freq: s.frequency, basic: false, ranged: d > 2 || [...(s.traits ?? [])].includes("ranged") }).text;
}
import { versionRow } from "./actions.mjs";
import { versionStats, fmt } from "./calc.mjs";
import { buildWeaponCard } from "./preview.mjs";
import { openWeaponGenerator } from "./gen.mjs";
import { openActionGenerator } from "./genaction.mjs";
import { enableDragging } from "./drag.mjs";
import { applyTab, dragData } from "./sheet-common.mjs";
import { itemInfo } from "./classwindow.mjs";
import { prereqText, prereqLine } from "./talents.mjs";
import { folkModel, folkHtml, FOLK_FEATURES } from "./folksheet.mjs";
import { classModel, classHtml, pairClick, magicClick, addGroup, removeGroup, renameGroup, setGroupMode, setGroupPick, addToGroup, removeFromGroup, moveInGroup, moveGroup } from "./classsheet.mjs";
import { newSection } from "./classlevels.mjs";
import { costWords } from "./cardmodel.mjs";
import { itemRules } from "./rulequery.mjs";   // v0.0.738: items store their rules sparse
import { condPic } from "./util.mjs";
import { slugOf } from "./facts.mjs";   // v0.0.771: the slug field's default
import { plainText, sentence } from "./fxrules.mjs";   // v0.0.772 (P2, C10): the category's drawbacks in words
const said = rules => rules.map(r => plainText(sentence(r, { host: "armor" }))).join(" ");
const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

const PASSIVE_HOSTS = ["feature", "talent", "weapon", "armor", "gear", "folk"];

export class TwoD12ItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  _activeTab = "description";
  constructor(options = {}) {
    if (["effect", ...PASSIVE_HOSTS].includes(options.document?.type)) options.position = { ...(options.position ?? {}), width: 680 };
    if (options.document?.type === "folk") options.position = { ...(options.position ?? {}), width: 720 };
    if (options.document?.type === "class") options.position = { ...(options.position ?? {}), width: 760, height: 820 };   // v0.0.659: the Class sheet   // v0.0.657: the Folk sheet (the mockup's 700)
    if (options.document?.type === "action") options.position = { ...(options.position ?? {}), width: 900, height: 760 };
    super(options);
  }
  static DEFAULT_OPTIONS = {
    classes: ["twod12", "item"],
    position: { width: 560, height: 680 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      switchTab: TwoD12ItemSheet.switchTab,
      removeLink: TwoD12ItemSheet.removeLink,
      openLinked: TwoD12ItemSheet.openLinked,
      openGenerator: TwoD12ItemSheet.openGenerator,
      generateWeapon: TwoD12ItemSheet.generateWeapon,
      createTechnique: TwoD12ItemSheet.createTechnique,
      createLinkedAction: TwoD12ItemSheet.createLinkedAction,
      togglePrereqMode: TwoD12ItemSheet.togglePrereqMode,
      removePrereq: TwoD12ItemSheet.removePrereq,
      setClassField: TwoD12ItemSheet.setClassField,
      stepClassField: TwoD12ItemSheet.stepField,
      stepField: TwoD12ItemSheet.stepField,
      toggleEdit: TwoD12ItemSheet.toggleEdit,
      pickTab: TwoD12ItemSheet.pickTab,
      pickRow: TwoD12ItemSheet.pickRow,
      pickLevel: TwoD12ItemSheet.pickLevel,
      openCard: TwoD12ItemSheet.openCard,
      setPair: TwoD12ItemSheet.setPair,
      magicClick: TwoD12ItemSheet.magicClick,
      toggleCode: TwoD12ItemSheet.toggleCode,
      setField: TwoD12ItemSheet.setClassField,
      addGroup: TwoD12ItemSheet.addGroup,
      removeGroup: TwoD12ItemSheet.removeGroup,
      setGroupMode: TwoD12ItemSheet.setGroupMode,
      stepGroupPick: TwoD12ItemSheet.stepGroupPick,
      removeFromGroup: TwoD12ItemSheet.removeFromGroup
    }
  };
  static PARTS = { main: { template: "systems/twod12/templates/item-sheet.hbs" } };

  /** v0.0.956: the header shows a condition's painted picture; saving the sheet never writes that one over the item's own (the token's). */
  _processFormData(event, form, formData) {
    const data = super._processFormData(event, form, formData), shown = condPic(this.item.img);
    if (data?.img && shown !== this.item.img && String(data.img).endsWith(shown)) delete data.img;
    return data;
  }
  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const it = this.item,
      s = it.system,
      t = it.type;
    const TE = foundry.applications.ux.TextEditor.implementation;
    const link = async (uuid, extra = {}) => ({ uuid, name: (await fromUuid(uuid))?.name ?? "(missing item)", ...extra });
    const isPassive = PASSIVE_HOSTS.includes(t);
    return Object.assign(ctx, {
      item: it,
      headImg: condPic(it.img),   // v0.0.956 (Lucas): a condition's painted picture, as in the lists and the dock
      system: s,
      fields: s.schema.fields,
      traitPicker: traitPicker(),   // v0.0.179: the Traits drop-down grouped Roll, Requires, Kind, Damage, Keywords
      // v0.0.291 (PACK NPC-SHEET): the Basic attack's rating and the average it suggests (the NPC's role and Stage)
      basicRatings: Object.fromEntries(Object.entries(TWOD12.npcRatings).filter(([k]) => it.parent?.system?.role !== "minion" || k !== "extreme").map(([k, v]) => [k, v.label])),
      basicSuggest: t === "action" && it.parent?.type === "npc" ? npcActionSuggest(it.parent.system, s) : "",   // v0.0.407: the turn budget at Stage 0
      // v0.0.172: the help tips (the grey hints) of the Talent sheet can be hidden.
      helpable: t === "talent",
      sheetHelp: (() => { try { return game.settings.get("twod12", "sheetHelp") !== false; } catch (e) { return true; } })(),
      rawCard: t === "action" ? (this._soloCard = await (await import("./actioncard.mjs")).buildSoloCard(it)) : t === "weapon" ? await buildWeaponCard(it) : "",   // v0.0.322: the new card
      categoryShown: categoryText(s),
      enriched: await TE.enrichHTML(s.description ?? "", { relativeTo: it }),
      vsChoices: TWOD12.vsChoices,
      attrChoices: TWOD12.attributes,
      // Pack 3 (v0.0.607): unified canonical Details rules editor across all 8 item hosts
      fxHost: t === "effect" || t === "action" || isPassive,
      frQ: ["effect", ...PASSIVE_HOSTS, "action", "class"].includes(t),
      codeTab: this._seesCode() && !["class", "folk"].includes(t),   // v0.1.13: { } (itemcode.mjs)
      fxTab: (t === "effect" || isPassive) ? await this._fxTab() : "",
      // v0.0.355 (PACK ACTION-SHEET): the Action's Details tab (actionsheet.mjs; Lucas's mockup A2)
      actionTab: t === "action" ? await this._actionTab() : "",
      fxHeadLine: t === "effect" ? (this._fxExtra?.()?.headLine ?? "") : "",
      isPassiveHost: isPassive,
      // v0.0.771 (P1, C9; Lucas: "Yes to slug"): the name rules know an Action, Feature, Talent or Effect by; blank: its name
      hasSlug: ["action", "feature", "talent", "effect"].includes(t), slugDefault: slugOf(it.name ?? ""),
      freqChoices: TWOD12.frequencies,
      reactionKinds: { interrupt: "Interrupt", trigger: "Trigger" },
      moments: TWOD12.moments,   // v0.0.261
      momentUsedOn: TWOD12.momentTargets,   // v0.0.272 (named so: the template test reads "Targets" as the Targets field)
      isTalent: t === "talent",
      autoRanks: TWOD12.automationRanks,
      // v0.0.186: the Talent's Category and Prerequisites as data (talents.mjs).
      ...(t === "talent" ? {
        talentGroups: TWOD12.talentGroups, prereqKinds: TWOD12.prereqKinds, prereqModes: { all: "all of these", any: "any one of these" },
        traitChoices: Object.fromEntries(Object.entries(TWOD12.traits).sort((a, b) => a[1].localeCompare(b[1]))),
        prereqJoin: s.prereqMode === "any" ? "or" : "and",
        prereqRows: (s.prereqs ?? []).map((p, i) => ({ i, ...p, text: prereqText(p), kindLabel: { talent: "Talent", level: "Level", trait: "a", attribute: "", other: "Other" }[p.kind] ?? "", isTalent: p.kind === "talent", isLevel: p.kind === "level", isTrait: p.kind === "trait", isAttribute: p.kind === "attribute", isOther: p.kind === "other" })),
        prereqShown: prereqLine(s),
        talentNames: [...new Set([...(game.items ?? [])].filter(i => i.type === "talent").map(i => i.name))].sort()
      } : {}),
      talentTraits: t === "talent" ? Object.entries(TWOD12.actionTraits).map(([key, label]) => ({ key, label, checked: s.traits.has(key) })) : [],
      // v0.0.657 (the sheets pass, item 2): the Folk sheet is a printed stat block (folksheet.mjs); the template draws only its Description pane
      ...(t === "folk" ? await this._folkContext(s) : {}),
      ...(t === "class" ? await this._classBook(s, await TE.enrichHTML(s.description ?? "", { relativeTo: it })) : {}),   // v0.0.659: the Class sheet is a printed stat block too (classsheet.mjs)
      defenseKindChoices: TWOD12.defenseKinds,
      modPriorityChoices: { weapon: "the Arms Modifier keeps it", power: "the Power Modifier keeps it" },
      modOrderChoices: { either: "Either way (the player chooses)", weapon: "Arms Modifier is the high one", power: "Power Modifier is the high one" },   // v0.0.305 (pack MOD)
      modLeadChoices: { weapon: "Arms Modifier", power: "Power Modifier" },
      modStage2Choices: { "": "the higher one (default)", weapon: "Arms Modifier", power: "Power Modifier" },
      isFeature: t === "feature",
      isEffect: t === "effect",
      styled: true,   // v0.0.168: the sheet's look; v0.0.185: Class too; v0.0.657: Folk too (its own book look, folksheet.mjs)
      weaponUses: TWOD12.weaponUses,   // v0.0.207
      isAction: t === "action",
      isWeapon: t === "weapon",
      isArmor: t === "armor",
      isGear: t === "gear", gearUseChoices: { "": "Never (only carried)", ...TWOD12.gearUse },   // v0.1.5
      weaponThrown: t === "weapon" && !!it.system.traits?.has?.("thrown"),
      weaponPuncture: t === "weapon" && !!it.system.traits?.has?.("puncture"),   // v0.0.853 (M5): Puncture X (material)
      armorCategories: { light: "Light", medium: "Medium", heavy: "Heavy" },
      armorMaterials: TWOD12.armorMaterials,   // v0.0.851
      // v0.0.772 (P2, C10): the category's drawbacks and rules, read-only under its select (config.mjs armorCategories)
      armorDrawbackLines: t === "armor" ? (() => { const c = TWOD12.armorCategories?.[s.category]; if (!c) return []; return [...(c.drawbacks ?? []).map(k => ({ name: TWOD12.armorDrawbacks?.[k]?.label ?? k, text: said([...(TWOD12.armorDrawbacks?.[k]?.rules ?? []), ...(c.drawbackRules?.[k] ?? [])]) })), ...(c.rules?.length ? [{ name: c.label, text: said(c.rules) }] : [])]; })() : [],
      attrValues: Object.entries(TWOD12.attributes).map(([k, label]) => ({ key: k, label, value: s.attributes?.[k] ?? 0 })),
      choiceList: t === "talent" || t === "feature" ? await Promise.all(s.choiceOptions.map((u, index) => link(u, { index }))) : [],
      actionsList:
        t === "feature" || t === "weapon" || t === "talent" ? await Promise.all(s.actions.map((u, index) => link(u, { index }))) : [],
      weaponTiers: t === "weapon" ? ["t1", "t2", "t3"].map((k, i) => ({ key: k, label: `Tier ${i + 1}`, d: s.damage[k] })) : [],
      poolChoices: TWOD12.pools,
      dieChoices: TWOD12.dice,
      subtypeChoices: TWOD12.subtypes,
      ...(t === "weapon" ? await (async () => { const { weaponGroupOf } = await import("./mastery.mjs"); const auto = weaponGroupOf({ name: it.name, system: { ...it.system, weaponGroup: "" } }); return { weaponGroupChoices: { "": `From its name${auto && TWOD12.weaponGroups[auto] ? ` (${TWOD12.weaponGroups[auto]})` : ": none"}`, ...TWOD12.weaponGroups } }; })() : {}),   // v0.0.343
      versionCount: t === "action" ? s.versions.length : 0,
      versionRows: t === "action" ? this._versionRows() : [],
      onActor: !!it.parent
    });
  }

  /** v0.1.13 (Lucas: "GM"): who sees { }, the item as text (itemcode.mjs). An effect on a creature has its own copy: not there. */
  _seesCode() { return !!game.user?.isGM && !this.fx; }

  /** v0.0.659: the Class sheet's context (classsheet.mjs): the rows of the cards its levels hold, the open one's card, the Escalation hook. */
  async _classBook(s, desc = "") {
    const { buildSoloCard } = await import("./actioncard.mjs");
    const canEdit = !!this.isEditable;
    if (!canEdit) this._edit = false;
    const docs = new Map();
    for (const u of new Set((s.levels ?? []).flatMap(l => (l.sections ?? []).flatMap(sectionUuids)))) docs.set(u, await fromUuid(u).catch(() => null));
    const infos = Object.fromEntries([...docs].map(([u, d]) => [u, barInfo(d, u)]));
    const openDoc = this._open ? docs.get(this._open) : null;
    if (this._open && !openDoc) this._open = "";
    const hookCards = [...docs.values()].filter(Boolean).map(d => ({ name: d.name, rules: itemRules(d.system) }));
    const m = classModel(s, { name: this.item.name, edit: this._edit, canEdit, level: this._level ?? 1, open: this._open ?? "", infos, card: openDoc ? await buildSoloCard(openDoc) : "", hookCards, desc, code: this._seesCode() ? !!this._codeOpen : null });
    return { bookSheet: classHtml(m), bookDesc: m.edit && !m.code, bookEdit: m.edit };
  }

  /** Canonical Details rules tab context for all 8 item hosts (fxsheet.mjs). */
  /** v0.0.657: the Folk sheet's context (folksheet.mjs): its linked cards' rows, the open one's card, the Rules tab in Edit mode. */
  async _folkContext(s) {
    const { buildSoloCard } = await import("./actioncard.mjs");
    const canEdit = !!this.isEditable;
    if (!canEdit) this._edit = false;
    const infos = async list => Promise.all([...(list ?? [])].map(async u => { const d = await fromUuid(u).catch(() => null); return { info: barInfo(d, u), doc: d }; }));
    const feats = await infos(s.features), arts = await infos(s.arts), always = (await infos(s.always)).map(a => a.info);
    const m0 = folkModel(s, { name: this.item.name, edit: this._edit, canEdit, tab: this._tab ?? "features", sel: this._sel ?? 0, feats: feats.map(f => f.info), always, arts: arts.map(a => a.info) });
    const open = m0.sel >= 0 ? feats[m0.sel]?.doc : null;
    const m = folkModel(s, { name: m0.name, feats: m0.feats, always, arts: m0.arts, tab: m0.tab, sel: m0.sel, edit: m0.edit, canEdit,
      card: m0.tab === "features" && open ? await buildSoloCard(open) : "", rules: m0.edit && m0.tab === "rules" ? await this._fxTab() : "" });
    m.code = this._seesCode() ? !!this._codeOpen : null;
    return { bookSheet: folkHtml(m), bookDesc: m.tab === "description" && !m.code, bookEdit: m.edit };
  }

  async _fxTab() {
    const it = this.item, s = it.system, host = it.type;
    const { fxTabHtml, dropInfo } = await import("./fxsheet.mjs");
    const rules = itemRules(s);
    const refs = new Set();
    // v0.0.750 (stage 5): the Effects and Actions a rule names ({ uuid, name }): grants, a moment's Effect, an extra damage's, an Aura's or Zone's rows
    const addInsideRefs = ins => { for (const row of Array.isArray(ins) ? ins : []) if (row?.effect?.uuid) refs.add(row.effect.uuid); };
    for (const r of rules) {
      if (r?.action?.uuid) refs.add(r.action.uuid);
      if (r?.effect?.uuid) refs.add(r.effect.uuid);
      for (const d of r?.extraDamage ?? []) if (d.effect?.uuid) refs.add(d.effect.uuid);
      addInsideRefs(r?.inside);
    }
    const zone = host === "effect" ? (s.zone ?? {}) : {};
    addInsideRefs(zone.inside);
    const items = {};
    for (const u of refs) { try { const d = /^(Compendium|Item|Actor|Scene)\./.test(u) ? await fromUuid(u) : null; const inf = await dropInfo(d); if (inf) items[u] = inf; } catch (e) { /* gone */ } }
    for (const r of rules) { const g = r?.ruleType === "grants" ? (r.action ?? r.effect) : null; if (g && !g.uuid && g.name && !items[`name:${g.name}`]) {
      const d = it.parent?.items?.getName?.(g.name) ?? game.items?.getName?.(g.name);
      if (d) { const inf = await dropInfo(d); if (inf) items[`name:${g.name}`] = inf; }
    } }
    let help = false;
    try { help = !!game.settings.get("twod12", "effectHelp"); } catch (e) { /* not registered */ }
    const anims = [["", "None"], ...Object.entries(CONFIG.Canvas?.lightAnimations ?? {}).map(([k, v]) => [k, (typeof v?.label === "string" && game.i18n?.localize?.(v.label)) || k])];
    const extra = this._fxExtra?.() ?? {};
    this._fr ??= { sel: "", own: false, names: {} };
    const onMap = host === "effect" && s.where === "onMap";
    const zoneAction = onMap ? await (await import("./zone.mjs")).actionPlacing(it.getFlag?.("twod12", "effectUuid") || it.getFlag?.("core", "sourceId") || it._stats?.compendiumSource || it.uuid) : null;
    this._fr.zoneAction = zoneAction;
    // v0.0.755 (Try it): the creatures and the Action picked, as facts
    let tryC = null;
    if (this._fr.try) { try { const { tryContext } = await import("./fxsheet.mjs"); tryC = await tryContext(it, this._fr.try, rules.find(r => r.id === this._fr.try.rid) ?? this._fr.draft, { bearer: this.fx?.parent ?? null }); this._tryAp = tryC.ap; this._fr.try.err = ""; } catch (e) { console.warn("twod12 | Try it", e); this._fr.try.err = String(e?.message ?? e); } }
    return fxTabHtml({
      where: onMap ? "onMap" : "onCreature", zone, zoneAction, canPlace: onMap && !!canvas?.ready && game.user.isGM,
      host, name: it.name, self: host === "action" ? s.slug || slugOf(it.name ?? "") : "", rules, raw: s.rules, ends: s.ends ?? {}, ifAppliedAgain: s.ifAppliedAgain ?? {}, sel: this._fr.sel, own: this._fr.own, line: this._fr.line ?? "", add: this._fr.add || false, pick: this._fr.pick ?? null, newType: !!this._fr.newType, draft: this._fr.draft ?? null, searchRes: this._fr.searchRes ?? null, code: this._fr.code ?? "", try: this._fr.try ?? null, tryOpts: tryC?.opts ?? null, trySubjects: tryC?.subjects ?? null, codeText: this._fr.codeText ?? null, known: this._fr.known ?? null, names: { ...this._fr.names, ...(extra.names ?? {}) }, items,
      originName: extra.originName ?? "", applied: extra.applied ?? null, hover: host === "effect" ? (s.hoverText ?? "") : (s.hover ?? ""), help, lightAnims: anims, valuedHost: !!s.hasValue, rung: !!s.escalationPassive,
      auto: { rank: s.automation ?? "", note: s.automationNote ?? "", ranks: Object.entries(TWOD12.automationRanks ?? {}) },
      adv: { isCondition: !!s.isCondition, negative: !!s.negative, hasValue: !!s.hasValue, valueOptional: !!s.valueOptional, maxValue: Number(s.maxValue) || 0, appliedToUser: !!s.appliedToUser, keepsAfterEncounter: !!s.keepsAfterEncounter }
    });
  }

  /** v0.0.355 (PACK ACTION-SHEET): the Action's Details tab: its data, the names of the Effects it applies, the card and the rules list. */
  async _actionTab() {
    const it = this.item, s = it.system;
    const { actionTabHtml } = await import("./actionsheet.mjs");
    const { parseAfter } = await import("./aftersteps.mjs");
    const { instanceText } = await import("./actions.mjs");
    const { ruleLabel, RULE_TYPES, normRule } = await import("./fxrules.mjs");
    const sys = it.toObject().system;
    sys.traits = [...(s.traits ?? [])];
    const st = (this._as ??= { v: 0, step: 0, show: {}, open: new Set(), stageOpen: -1 });
    const names = {}, lines = {};
    let zoneName = "";
    const refs = new Set();
    for (const v of sys.versions ?? []) {
      for (const t of ["all", "t1", "t2", "t3"]) for (const x of v.fx?.[t] ?? []) refs.add(x.uuid);
      if (v.spends?.uuid) refs.add(v.spends.uuid);
      for (const stp of parseAfter(v.after)) if (stp.kind === "Effect" && stp.head) refs.add(stp.head);
    }
    for (const u of refs) {
      try {
        const d = /^(Compendium|Item|Actor|Scene)\./.test(u) ? await fromUuid(u) : null;
        if (!d) continue;
        names[u] = d.name; lines[u] = String(d.system?.hover || d.system?.autoHover || "").replace(/\{origin\}/g, "you");
        if (d.system?.where === "onMap") zoneName ||= d.name;
      } catch (e) { /* gone */ }
    }
    let help = false;
    try { help = !!game.settings.get("twod12", "effectHelp"); } catch (e) { /* not registered */ }
    const rules = (sys.rules ?? []).map(normRule);
    return actionTabHtml({
      sys, v: st.v, step: st.step, show: st.show, open: st.open, stageOpen: st.stageOpen, names, lines, zoneName, help,
      card: this._soloCard ?? "", rulesTab: await this._fxTab(), rx: { ...(this._rx ?? {}), names: null },   // v0.0.774 (stage 7d): the Reaction listing's view
      ruleLabels: rules.map(r => ({ tile: RULE_TYPES[r.ruleType]?.tile ?? "?", cls: RULE_TYPES[r.ruleType]?.cls ?? "rule", label: ruleLabel(r, { names: {}, host: "action" }) })),
      dmgText: list => (list ?? []).map(instanceText).filter(Boolean).join(" + "), calc: this._versionRows(), onActor: !!it.parent,
      basicRatings: Object.entries(TWOD12.npcRatings ?? {}).filter(([k]) => it.parent?.system?.role !== "minion" || k !== "extreme").map(([k, v]) => [k, v.label]),
      basicSuggest: it.parent?.type === "npc" ? npcActionSuggest(it.parent.system, s) : ""
    });
  }

  /** v0.0.327 (PACK ZONE): "Place on the map" (Set here): the existing area placement with the Zone's shape and size, kept as this Zone; the origin is the
   *  selected token's creature (else the GM's character); ⌖ Change on the placed Zone's card can change it later. */
  async placeZone() {
    const { placeZoneItem } = await import("./zone.mjs");
    await placeZoneItem(this.item);   // v0.0.329: shared with dropping the Effect on the map
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    // v0.0.190 (Lucas): a locked compendium's item (read-only) still opens its Details tab: Foundry disables every button of a read-only
    // sheet, so the tab buttons  are switched back on. The fields stay read-only.
    if (!this.isEditable) this.element.querySelectorAll(".tabbtn, [data-action='openLinked']").forEach(b => { b.disabled = false; });
    this.element.classList.add("twod12-styled");   // v0.0.168 (system.css "Item sheets"); v0.0.657: every type
    // v0.0.657 (the Folk sheet): a row dropped on another row of its list moves there (the grip); a new card dropped on a row is put there
    this.element.querySelectorAll(".is-row.edit:not([data-lv])").forEach(row => {
      row.addEventListener("dragover", ev => ev.preventDefault());
      row.addEventListener("drop", async ev => {
        ev.preventDefault(); ev.stopPropagation();
        const data = dragData(ev), list = row.dataset.list, at = Number(row.dataset.index) || 0;
        const doc = data?.uuid ? await fromUuid(data.uuid).catch(() => null) : null;
        const uuid = doc?.uuid ?? data?.uuid;
        if (!uuid) return;
        const arr = foundry.utils.deepClone(this.item.toObject().system[list] ?? []), from = arr.indexOf(uuid);
        if (from < 0) {
          if (!doc || !["action", "feature"].includes(doc.type)) return ui.notifications.warn("Drop an Action or a Feature here");
          if (list === "features" && this.item.type === "folk" && arr.length >= FOLK_FEATURES) return ui.notifications.warn(`A folk has ${FOLK_FEATURES} features: remove one first.`);
          arr.splice(at, 0, uuid);
        } else { arr.splice(from, 1); arr.splice(at, 0, uuid); }
        if (list === "features") this._sel = arr.indexOf(uuid);
        await this.item.update({ [`system.${list}`]: arr });
      });
    });
    applyTab(this);
    this._drawCode();
    enableDragging(this);
    // Unified canonical Details rules editor across all 8 item hosts
    const frTab = this.element.querySelector(".fr-tab");
    const asTab = this.element.querySelector(".as-tab");
    if (asTab) { import("./actionsheet.mjs").then(m => m.wireActionTab(this, this.element)); import("./fxreaction.mjs").then(m => m.wireReaction(this, this.element)); const inner = this.element.querySelector(".as-rules"); if (inner?.querySelector(".fr-tab")) import("./fxsheet.mjs").then(m => m.wireFxTab(this, inner)); }
    else if (frTab && this.element.querySelector(".fr-tab:not(.cls2):not([data-itemcode])")) import("./fxsheet.mjs").then(m => m.wireFxTab(this, this.element));
    this.element.querySelector("[data-fr-q]")?.addEventListener("click", async ev => {
      ev.preventDefault();
      const on = !this.element.querySelector(".fr-tab")?.classList.contains("fr-helpon");
      this.element.querySelectorAll(".fr-tab").forEach(x => x.classList.toggle("fr-helpon", on));
      ev.currentTarget.classList.toggle("on", on); ev.currentTarget.setAttribute("aria-pressed", String(on));
      try { await game.settings.set("twod12", "effectHelp", on); } catch (e) { /* not registered */ }
    });
    // v0.0.185: the Class's Weapon and Power Modifier selects ("uses X or Y") write the two-Attribute lists.
    this.element.querySelectorAll("[data-modsel]").forEach(el => el.addEventListener("change", async () => {
      const key = el.dataset.modsel, pair = [...this.element.querySelectorAll(`[data-modsel="${key}"]`)].map(x => x.value);
      if (pair[0] === pair[1]) ui.notifications.info("The two Attributes of a Modifier should be different.");
      await this.item.update({ [`system.${key}`]: [...new Set(pair)] });
    }));
    this.element.querySelectorAll("[data-sheethelp]").forEach(el => el.addEventListener("change", async () => {
      el.closest("section.tab")?.classList.toggle("help-off", !el.checked);
      try { await game.settings.set("twod12", "sheetHelp", el.checked); } catch (e) { /* not registered */ }
    }));
    this.element.querySelectorAll("[data-set]").forEach(el =>
      el.addEventListener("change", async () => {
        const set = el.dataset.set;
        const keys = [...this.element.querySelectorAll(`[data-set="${set}"]`)].filter(c => c.checked).map(c => c.dataset.key);
        await this.item.update({ [`system.${set}`]: keys });
      })
    );
    // v0.0.186: a Talent's Prerequisite rows (a new kind starts with its own default: Level 1, an Attribute at 1).
    this.element.querySelectorAll("[data-pfield]").forEach(el =>
      el.addEventListener("change", async () => {
        const arr = foundry.utils.deepClone(this.item.toObject().system.prereqs ?? []), row = arr[Number(el.dataset.pfield)];
        if (!row) return;
        row[el.dataset.field] = el.type === "number" ? Math.trunc(Number(el.value)) || 0 : el.value;
        if (el.dataset.field === "kind") { row.name = ""; row.value = ["level", "attribute"].includes(el.value) ? 1 : 0; }
        await this.item.update({ "system.prereqs": arr });
      })
    );
    this.element.querySelector("[data-prereqadd]")?.addEventListener("change", async ev => {
      const kind = ev.currentTarget.value;
      if (!kind) return;
      const arr = foundry.utils.deepClone(this.item.toObject().system.prereqs ?? []);
      arr.push({ kind, name: "", value: ["level", "attribute"].includes(kind) ? 1 : 0 });
      await this.item.update({ "system.prereqs": arr });
    });
    if (this.item.type === "class" && this._edit) this._wireLevels();
    this.element.querySelectorAll(".drop-zone:not([data-lv])").forEach(zone => {
      zone.addEventListener("dragover", ev => ev.preventDefault());
      zone.addEventListener("drop", async ev => {
        ev.preventDefault();
        ev.stopPropagation();
        const data = dragData(ev);
        const doc = data?.uuid ? await fromUuid(data.uuid) : null;
        if (!doc || !zone.dataset.accept.split(",").includes(doc.type))
          return ui.notifications.warn(`Drop a ${zone.dataset.accept.replace(/,/g, " or ")} here`);
        const list = zone.dataset.list === "escalation" ? (doc.type === "feature" ? "escPassives" : "escActives") : zone.dataset.list;
        const arr = foundry.utils.deepClone(this.item.toObject().system[list]);
        const folk = this.item.type === "folk";
        if ((folk || ["repertoire", "escPassives", "escActives"].includes(list)) && arr.includes(doc.uuid)) return ui.notifications.info(`${doc.name} is already in the list.`);
        if (Number(zone.dataset.max) && arr.length >= Number(zone.dataset.max)) return ui.notifications.warn(`A folk has ${zone.dataset.max} features: remove one first.`);   // v0.0.657
        arr.push(list === "features" && !folk ? { uuid: doc.uuid, level: 1 } : doc.uuid);
        if (folk && list === "features") this._sel = arr.length - 1;
        await this.item.update({ [`system.${list}`]: arr });
      });
    });
  }

  /**
   * v0.0.660 (the sheets pass, item 2, phase 5): the Class sheet's level groups edited in place (they replace the Levels window). Every change goes through
   * classsheet.mjs's pure reducers over the whole levels array. A row's grip moves it inside its group or to another group of the level; a card dropped on a
   * row goes there, on a drop line at the group's end; on an empty level the drop line starts a group; a group's grip moves the group.
   */
  _wireLevels() {
    const el = this.element, n = this._level ?? 1, levels = () => this.item.toObject().system.levels ?? [], save = lv => this.item.update({ "system.levels": lv });
    const cardOf = async ev => {
      const data = dragData(ev), doc = data?.uuid ? await fromUuid(data.uuid).catch(() => null) : null;
      if (!doc || !["action", "feature", "talent"].includes(doc.type)) { ui.notifications.warn("Drop an Action, a Feature or a Talent here"); return null; }
      return doc.uuid;
    };
    el.querySelectorAll("input[data-grp-title]").forEach(i => i.addEventListener("change", ev => { ev.stopPropagation(); save(renameGroup(levels(), n, i.dataset.grpTitle, i.value)); }));
    el.querySelectorAll(".is-row[data-lv]").forEach(row => {
      row.addEventListener("dragstart", () => { this._lvDrag = { grp: row.dataset.grp, i: Number(row.dataset.index) || 0, uuid: row.dataset.uuid }; });
      row.addEventListener("dragend", () => { this._lvDrag = null; });
      row.addEventListener("dragover", ev => ev.preventDefault());
      row.addEventListener("drop", async ev => {
        ev.preventDefault(); ev.stopPropagation();
        const to = row.dataset.grp, at = Number(row.dataset.index) || 0, d = this._lvDrag;
        if (d && dragData(ev)?.uuid === d.uuid) return save(moveInGroup(levels(), n, d.grp, d.i, to, at));
        const u = await cardOf(ev);
        if (u) save(addToGroup(levels(), n, to, u, at));
      });
    });
    el.querySelectorAll(".drop-zone[data-lv]").forEach(zone => {
      zone.addEventListener("dragover", ev => ev.preventDefault());
      zone.addEventListener("drop", async ev => {
        ev.preventDefault(); ev.stopPropagation();
        const to = zone.dataset.grp, d = this._lvDrag;
        if (to && d && dragData(ev)?.uuid === d.uuid) return save(moveInGroup(levels(), n, d.grp, d.i, to, Infinity));
        const u = await cardOf(ev);
        if (!u) return;
        if (!to) return save(addGroup(levels(), n, { ...newSection("items"), mode: "granted" }, u));
        const g = levels()[n - 1]?.sections?.find(x => x.id === to);
        if (g?.items?.includes(u)) return ui.notifications.info("That card is already in the group.");
        save(addToGroup(levels(), n, to, u));
      });
    });
    el.querySelectorAll("[data-grpgrip]").forEach(g => g.addEventListener("dragstart", ev => { this._grpDrag = g.dataset.grpgrip; ev.dataTransfer.setData("text/plain", JSON.stringify({ twod12Group: g.dataset.grpgrip })); ev.stopPropagation(); }));
    el.querySelectorAll(".is-egrp").forEach(box => {
      box.addEventListener("dragover", ev => { if (this._grpDrag) ev.preventDefault(); });
      box.addEventListener("drop", ev => {
        if (!this._grpDrag) return;
        ev.preventDefault(); ev.stopPropagation();
        const from = this._grpDrag; this._grpDrag = null;
        save(moveGroup(levels(), n, from, box.dataset.grp));
      });
    });
  }

  /** Average and expected damage need the actor: its wielded or linked weapon, attribute and attack modifier. */
  _versionRows() {
    const it = this.item,
      s = it.system,
      actor = it.parent,
      isWeapon = s.traits.has("weapon");
    // What the Action rolls and what its damage adds (rollsource.mjs); without an actor, a Weapon Action still shows the [Mod] line.
    const ctx = { weapon: null, attrVal: 0, isWeapon, attrMode: isWeapon ? "t2" : "none", mod: null };
    if (actor?.system?.attributes) {
      const a = actor.system, src = rollSource(a, s);
      if (src.kind === "weapon") {
        const linked = it.getFlag("twod12", "weaponId");
        ctx.weapon = linked ? actor.items.get(linked) : (actor.itemTypes.weapon.find(w => w.system.wielded) ?? null);
      }
      if (src.kind) {
        ctx.attrVal = Number(src.mod) || 0;   // [Mod]: the Modifier used on the roll
        ctx.mod = src.kind === "attribute" ? ctx.attrVal : (src.attrKey || ["class", "role", "typed"].includes(actor.system?.modSource) ? src.mod : null);   // pack MOD: a class/NPC value has no Attribute
        ctx.attrMode = src.attrMode;
      }
    }

    return s.versions.map(v => {
      const row = versionRow(v),
        st = versionStats(v, ctx);
      return {
        ...row,
        noTiers: !!v.noTiers,
        hasExp: !!st.exp && !v.noTiers,
        total: fmt(st.expTotal),
        meanAvg: fmt(st.meanAvg),
        tiers: row.tiers.map((text, i) => ({ text, avg: fmt(st.avg[i]), exp: st.exp ? fmt(st.exp[i]) : null }))
      };
    });
  }

  static async openGenerator() {
    await openActionGenerator({ item: this.item });   // v0.0.136: the whole Action, written like its card
  }
  static async generateWeapon() {
    await openWeaponGenerator({ item: this.item });
  }

  /** A new Action for this weapon (category Weapon Technique), linked to it, and opened. */
  static async createTechnique() {
    const w = this.item,
      wt = w.system.traits;
    const traits = ["strike", "weapon", ...(wt.has("ranged") ? ["ranged"] : ["melee"])];
    const system = {
      category: "Weapon Technique",
      level: 0,
      frequency: "round",   // Weapon Techniques are Round (the Weapon trait no longer means Round on its own)
      traits,
      targets: "One creature",
      versions: [{ ap: 1, noTiers: false, t1: [], t2: [], t3: [], x1: "", x2: "", x3: "", critical: "", effects: "", fx: { all: [], t1: [], t2: [], t3: [] } }]
    };
    if (w.parent) {
      const [a] = await w.parent.createEmbeddedDocuments("Item", [
        { name: `${w.name} Technique`, type: "action", img: w.img, system, flags: { twod12: { weaponId: w.id } } }
      ]);
      a?.sheet.render(true);
    } else {
      const a = await Item.create({ name: `${w.name} Technique`, type: "action", img: w.img, folder: w.folder?.id ?? null, system });
      await w.update({ "system.actions": [...w.system.actions, a.uuid] });
      a.sheet.render(true);
    }
  }
  static async togglePrereqMode() {
    await this.item.update({ "system.prereqMode": this.item.system.prereqMode === "any" ? "all" : "any" });
  }
  static async removePrereq(event, target) {
    const arr = foundry.utils.deepClone(this.item.toObject().system.prereqs ?? []);
    arr.splice(Number(target.dataset.index), 1);
    await this.item.update({ "system.prereqs": arr });
  }
  static switchTab(event, target) {
    this._activeTab = target.dataset.tabTarget;
    applyTab(this);
    this._drawCode();
  }
  /** v0.1.13: the { } view is drawn when it is looked at. */
  _drawCode() { if (this.element.querySelector(".tab.active [data-itemcode], .is-sheet [data-itemcode]")) import("./itemcode.mjs").then(m => m.drawItemCode(this)); }
  static toggleCode() { this._codeOpen = !this._codeOpen; this.render(); }
  /** v0.1.13: a click in the Class sheet's Magic part (classsheet.mjs magicClick). */
  static async magicClick(event, target) {
    if (!this.isEditable) return;
    const { act, set, value, d } = target.dataset, { magic, levels } = magicClick(this.item.toObject().system, { act, set, value, d });
    await this.item.update({ "system.magic": magic, "system.levels": levels });
  }
  static async removeLink(event, target) {
    const list = target.dataset.list;
    const arr = foundry.utils.deepClone(this.item.toObject().system[list]);
    arr.splice(Number(target.dataset.index), 1);
    if (list === "features" && this.item.type === "folk") this._sel = Math.max(0, Math.min(this._sel ?? 0, arr.length - 1));
    await this.item.update({ [`system.${list}`]: arr });
  }
  /** v0.0.374: the Class sheet's buttons side by side (a choice of few): set the field to the button's value. */
  static async setClassField(event, target) {
    const f = target.dataset.field;
    if (f?.startsWith("system.")) await this.item.update({ [f]: target.dataset.value ?? "" });
  }
  /** v0.0.374: the Class sheet's steppers (Rally, Speed, the two Modifiers); v0.0.657: the Folk sheet's (Speed, Reach, Size) too. */
  static async stepField(event, target) {
    const f = target.dataset.field;
    if (!f?.startsWith("system.")) return;
    const cur = Number(foundry.utils.getProperty(this.item, f)) || 0, v = Math.min(Number(target.dataset.max ?? 99), Math.max(Number(target.dataset.min ?? -99), cur + Number(target.dataset.d)));
    if (v !== cur) await this.item.update({ [f]: v });
  }
  static async openLinked(event, target) {
    (await fromUuid(target.dataset.uuid))?.sheet.render(true);
  }
  /** A new Action for this Talent or Feature, linked to it, with the Action generator opened on it. */
  static async createLinkedAction() {
    const t = this.item;
    const system = {
      category: t.system.category || (t.type === "talent" ? "Talent" : "Feature"),
      level: t.system.level ?? 0,
      traits: [],
      targets: "",
      versions: [{ ap: 1, noTiers: false, t1: [], t2: [], t3: [], x1: "", x2: "", x3: "", critical: "", effects: "", fx: { all: [], t1: [], t2: [], t3: [] } }]
    };
    let a;
    if (t.parent) {
      const flag = t.type === "talent" ? "talentId" : "featureId";
      [a] = await t.parent.createEmbeddedDocuments("Item", [
        { name: `${t.name} Action`, type: "action", img: t.img, system, flags: { twod12: { [flag]: t.id } } }
      ]);
    } else {
      a = await Item.create({ name: `${t.name} Action`, type: "action", img: t.img, folder: t.folder?.id ?? null, system });
      await t.update({ "system.actions": [...t.system.actions, a.uuid] });
    }
    a?.sheet.render(true);
    if (a) await openActionGenerator({ item: a });
  }
  /** v0.0.657 (the book-look sheets): Edit / Done (never on a sheet that can't be edited), the tabs, the selected row (its card opens beside the list). */
  static toggleEdit() { if (!this.isEditable) return; this._edit = this._codeOpen || !this._edit; this._codeOpen = false; if (!this._edit && this._tab === "rules") this._tab = "features"; this.render(); }
  static pickTab(event, target) { this._tab = target.dataset.pane; this.render(); }
  static pickRow(event, target) { this._sel = Number(target.dataset.index) || 0; this.render(); }
  /** v0.0.660: the open level's groups (classsheet.mjs reducers). Removing a group that holds cards asks first. */
  static async addGroup() { await this.item.update({ "system.levels": addGroup(this.item.toObject().system.levels ?? [], this._level ?? 1, { ...newSection("items"), mode: "granted" }) }); }
  static async removeGroup(event, target) {
    const n = this._level ?? 1, lv = this.item.toObject().system.levels ?? [], g = lv[n - 1]?.sections?.find(x => x.id === target.dataset.grp);
    if (!g) return;
    if ((g.items ?? []).length && !(await (await import("./pickwindow.mjs")).pickConfirm({ title: "Remove a group", confirm: "Remove", text: `Remove the group ${g.title} and its ${g.items.length} card${g.items.length > 1 ? "s" : ""} from level ${n}?` }))) return;
    await this.item.update({ "system.levels": removeGroup(lv, n, g.id) });
  }
  static async setGroupMode(event, target) { await this.item.update({ "system.levels": setGroupMode(this.item.toObject().system.levels ?? [], this._level ?? 1, target.dataset.grp, target.dataset.value) }); }
  static async stepGroupPick(event, target) {
    const n = this._level ?? 1, lv = this.item.toObject().system.levels ?? [], g = lv[n - 1]?.sections?.find(x => x.id === target.dataset.grp);
    if (g) await this.item.update({ "system.levels": setGroupPick(lv, n, g.id, (Number(g.pick) || 1) + Number(target.dataset.d)) });
  }
  static async removeFromGroup(event, target) { await this.item.update({ "system.levels": removeFromGroup(this.item.toObject().system.levels ?? [], this._level ?? 1, target.dataset.grp, Number(target.dataset.index) || 0) }); }
  /** v0.0.659: the Class sheet's rail (a level opens), its rows (a card opens under its row; a second click closes it) and its Attribute pairs. */
  static pickLevel(event, target) { this._level = Number(target.dataset.level) || 1; this._open = ""; this.render(); }
  static openCard(event, target) { const u = target.dataset.uuid; this._open = this._open === u ? "" : u; this.render(); }
  static async setPair(event, target) {
    const i = Number(target.dataset.pair) || 0, levels = foundry.utils.deepClone(this.item.toObject().system.levels ?? []);
    const pairs = (levels[0]?.sections ?? []).filter(x => x.kind === "attr").flatMap(x => x.pairs ?? []);
    if (!pairs[i]) return;
    Object.assign(pairs[i], pairClick(pairs[i], target.dataset.value));
    await this.item.update({ "system.levels": levels });
  }

}

/** v0.0.657: a linked card's row for the book-look sheets (its cost, name and Frequency); a missing one keeps its place, named so. */
function barInfo(doc, uuid = "") {
  if (!doc) return { uuid, name: "(missing item)", cost: "", fq: "", fqWord: "", missing: true };
  const info = itemInfo(doc), s = doc.system ?? {};
  if (doc.type !== "action") return { uuid: doc.uuid, name: doc.name, cost: "Passive", fq: "", fqWord: "" };
  const aps = [...new Set((s.versions ?? []).map(v => Number(v.ap) || 0))].sort((a, b) => a - b);
  const fq = info.frequency && !["none", ""].includes(info.frequency) ? info.frequency : "";
  return { uuid: doc.uuid, name: doc.name, cost: costWords(aps.map(a => `${a}${costsR(s) ? "R" : " AP"}`)), fq, fqWord: fq ? (TWOD12.frequencies[fq] ?? "") : "" };
}
