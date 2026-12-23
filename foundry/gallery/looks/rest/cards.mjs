// A compendium card's faces from the live code, as the card gallery builds them (foundry/gallery/gallery.mjs oneVersionFace): the chat card of a
// Tier 2 result and the roll window's input. Needs foundry/gallery/data.json (node tools/gallery/data.mjs, from foundry/twod12).
import { enrichHTML } from "./lib.mjs";
export const data = await (await fetch("../../data.json")).json();
export function asItem(d) { const s = d.system ?? {}; return { id: d.id, uuid: d.id, name: d.name, type: d.type, img: String(d.img ?? "").replace(/^systems\/twod12\//, "../../../twod12/"), getFlag: (sc, k) => d.flags?.twod12?.[k], system: { ...s, traits: new Set(s.traits ?? []), versions: s.versions ?? [], actions: s.actions ?? [] } }; }
globalThis.fromUuid = async u => { const d = data.names[u]; return d ? asItem({ ...d, id: u.split(".").pop() }) : null; };
globalThis.fromUuidSync = u => { const d = data.names[u]; return d ? asItem({ ...d, id: u.split(".").pop() }) : null; };
const { registerInline } = await import("../../../twod12/module/inline.mjs"); registerInline();
export const CL = await import("../../../twod12/module/cardlines.mjs"), CFG = await import("../../../twod12/module/config.mjs");
export const CC = await import("../../../twod12/module/chatcards.mjs"), ACT = await import("../../../twod12/module/actions.mjs"), AC = await import("../../../twod12/module/actioncard.mjs");
export const enrichCard = async (t, doc) => CFG.highlightText(await enrichHTML(t ?? "", doc ? { relativeTo: doc } : {}));
export const item = name => { const d = data.cards.find(c => c.name === name); return d ? asItem(d) : null; };
export async function parts(it0, vi = 0) {
  const it = it0.system, v = it.versions[vi], card = await CL.versionCardLines(it0, v, { enrich: enrichCard });
  const fxn = { all: [], t1: [], t2: [], t3: [] }, cardCtx = { item: it0, weapon: null, isWeapon: it.traits.has("weapon"), attrMode: "", attrVal: 2 };
  const mk = v.noTiers ? { outcomes: {}, effectsHtml: v.effects ? await enrichCard(v.effects, it0) : "", dist: CFG.distanceText(it), areaHtml: "" } : await ACT.attackModelParts({ it, item: it0, version: v, weapon: null, cardCtx, fxn, fxNames: () => "", areaSize: 0, chip: "Weapon" });
  return { it, v, card, mk, freq: CFG.effectiveFrequency(it), cost: it.reaction ? `${v.ap}R` : `${v.ap} AP`, crit: v.critical ? await enrichCard(v.critical, it0) : "" };
}
/** The chat card of the Action's result on one creature (Tier 2). */
export async function resultCard(name, target = "Orc Warrior") {
  const it0 = item(name), p = await parts(it0);
  const m = { name: it0.name, freq: p.freq, cost: p.cost, traitsHtml: "", tline: { targets: p.it.targets ?? "", dist: p.mk.dist ?? "", names: [target] }, flavor: p.it.flavor ?? "", card: p.card };
  const row = { name: target, uuid: "t1", total: 15, dc: 15, dcLabel: "AD", d1: [6], d2: [7], boonFaces: [], baneFaces: [], sources: [], mods: [{ v: 2, label: "Weapon" }], tier: 2, base: 2, crit: false, doubles: false };
  return CC.cardContent({ ...m, kind: "attack", hasDamage: true, outcomes: p.mk.outcomes, effectsHtml: p.mk.effectsHtml, effectsFrom: 2, critHtml: p.crit, rows: [row] });
}
/** One Version as the roll window's input reads it (rolldlg.mjs's inp.versions[]). */
export async function rollVersion(it0, vi = 0) {
  const p = await parts(it0, vi);
  return { ap: p.v.ap, cost: p.cost, traits: [...p.it.traits].map(k => ({ key: k, label: CFG.TWOD12.traits[k] ?? k, group: CFG.traitGroupOf(k) })), meta: { targets: p.it.targets ?? "", dist: CFG.distanceText(p.it), vs: CFG.vsText(p.it, { rolls: true }) },
    tiers: p.mk.outcomes, crit: p.crit, effects: p.mk.effectsHtml, effectsFrom: 2, noTiers: !!p.v.noTiers, card: p.card };
}
