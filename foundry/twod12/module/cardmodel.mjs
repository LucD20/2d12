// Pack CARD-ONE step 2 (Lucas, 2026-11-17: one card for every place it shows): the card model. One pure description of an Action card in the
// Structure (book/cards/card-structure.md, "THE STRUCTURE, WHOLE"; the book's own model is book/cards.py structure(), written to
// book/cards/structure.json by the book's build, and test t260 keeps the two together): what the card says and in which order. Every face draws
// from it (actioncard.mjs: the sheet's open card, the HUD's, the item sheet's, the hover card, the chat's Send and Card button, the class window;
// next: the roll dialog, the chat result, the stat block), so a part added to a card is added here once and every face gets it.
// The text is kept as written, with how it is shown (fmt): "esc" (escaped), "hl" (escaped and highlighted), "rich" (enriched: the buttons),
// "rich-esc" (escaped, then enriched). A face enriches; the model never does (it stays pure: no Foundry, no async).
import { TWOD12, effectiveFrequency, distanceText, distanceNote, areaText, vsText, areaButton } from "./config.mjs";
import { rawTierLine } from "./preview.mjs";
import { distanceShort } from "./sheetmodel.mjs";
import { rollSource } from "./rollsource.mjs";
import { tierLabel } from "./cardview.mjs";
import { tierOfLabel } from "./util.mjs";
import { overcastRows } from "./magic.mjs";
import { priceTail, timeWord } from "./price.mjs";
import { actionLineRules, lineState } from "./hooks.mjs";
import { modeView } from "./split.mjs";

export const MODE_NAME = { weapon: "Weapon mode", power: "Power mode" };
const ROLL_WORDS = ["signature", "arms", "power", "body", "mind", "appeal", "instinct"];   // v0.0.541: Arms is the roll (Weapon only needs a weapon)
const DEF = { AD: "Armor Defense", WD: "Ward Defense" }, DEF_KEYS = ["armor", "ward"];

/** Pure: the roll line's label and text ("Attack" "Arms vs. Armor Defense", "Save" "Appeal"), or null when the Action makes no roll. */
export function rollLine(it, vs) {
  if (!(it.versions ?? []).some(v => !v.noTiers)) return null;
  const t = it.traits ?? new Set(), has = k => t.has?.(k) ?? false;
  if (has("save")) return { label: "Save", text: String(vs || "").replace(/\s*Save$/, "") || "the target's choice" };
  // a [Signature] Action rolls the Signature Modifier, whatever else it is (the book: "Signature vs. Armor Defense")
  // an Action written [Weapon] alone (a hand-made item) still reads "Arms vs.", as it rolls (rollsource.mjs)
  const words = (has("signature") ? ["signature"] : ROLL_WORDS.filter(k => has(k) || (k === "arms" && has("weapon") && !has("power")))).map(k => (TWOD12.traits[k] ?? TWOD12.attributes[k] ?? k));
  // the core rework A7 (book, Chapter 1, Attribute DCs): an Attribute is rolled against the target's DC of that Attribute ("Body vs. Body DC");
  // "Body or Instinct" (the one used to roll) against "the same Attribute's DC"; Break Free's Check against the Action DC
  const ATTR = /^(Body|Mind|Appeal|Instinct)$/;
  const def = DEF[vs] ?? (ATTR.test(vs) ? `${vs} DC` : / or /.test(vs ?? "") && it.vs === "roll" ? "the same Attribute's DC" : vs);
  return def ? { label: it.rollLabel ? String(it.rollLabel) : it.vs === "assess" ? "Check" : it.vs === "action" && !["power", "arms", "signature", "weapon"].some(x => it.traits?.has?.(x) ?? (it.traits ?? []).includes?.(x)) ? "Roll" : "Attack",   /* v0.1.31: Eclipse, a Power roll against the Action DC, is an Attack */   /* v0.0.655: Assess; v0.0.670: Break Free's roll is an Attribute Action roll ("Roll", the book's rollLabel) */ text: `${words.length ? `${words.join(" or ")} ` : ""}vs. ${def}` } : null;
}
/** Pure: how a Version's three Tier texts are written: one line ("Tier 1 or 2" / "Tier 2 or 3" / "Tiers 1–3") or three. cells: [t1, t2, t3]. */
export function tierLines(cells, save, noDamage, orTiers = "", written = "") {
  // v0.0.429 (CARD-ONE step 6): a card that writes only some Tiers (Circling Shot: no Tier 1 line) shows only those
  const all = tierLinesAll(cells, save, noDamage, orTiers);
  return written ? all.filter(([l]) => !/^Tier (\d)$/.test(l) || written.includes(l.slice(-1))) : all;
}
function tierLinesAll(cells, save, noDamage, orTiers = "") {
  const none = c => /^(No effect\.?|&mdash;)$/.test(String(c).trim());
  if (cells[0] === cells[1] && cells[1] === cells[2]) return [[tierLabel("all"), cells[0]]];
  // v0.0.426: the card's own "Tier 2 or 3" / "Tier 1 or 2" (load.mjs keeps it as orTiers), with damage too (Trick Shots' Pin and Startle)
  if (orTiers === "23" && cells[1] === cells[2]) return [["Tier 1", cells[0]], ["Tier 2 or 3", cells[1]]].filter(([l, c]) => l !== "Tier 1" || !none(c));
  if (orTiers === "12" && cells[0] === cells[1]) return [["Tier 1 or 2", cells[0]], ["Tier 3", cells[2]]].filter(([l, c]) => l !== "Tier 3" || !none(c));
  if (noDamage && save && cells[0] === cells[1] && none(cells[2])) return [["Tier 1 or 2", cells[0]]];
  if (noDamage && !save && none(cells[0]) && cells[1] === cells[2]) return [["Tier 2 or 3", cells[1]]];
  return [1, 2, 3].map(n => [`Tier ${n}`, cells[n - 1]]);
}
/** The first Tier a tierLines label stands for ("Tiers 1–3" 1, "Tier 2 or 3" 2, "Tier 3" 3): util.mjs (v0.0.431: the Save card reads it too). */
export { tierOfLabel };

const L = (label, text, fmt) => ({ label, text: String(text ?? ""), fmt });
/** Pure (v0.0.613, I9: "2 or 3 AP" on every surface, the slash retired): the costs of a card's Versions in words. ["1 AP","2 AP","3 AP"] -> "1, 2 or 3 AP". */
export function costWords(costs) {
  const c = (costs ?? []).filter(Boolean);
  if (c.length < 2) return c[0] ?? "";
  const m = c.map(x => String(x).match(/^(\d+)\s*(AP|R)$/i));
  if (!m.every(Boolean) || new Set(m.map(x => x[2].toUpperCase())).size > 1) return c.slice(0, -1).join(", ") + " or " + c.at(-1);
  const unit = m[0][2].toUpperCase() === "R" ? "R" : " AP", n = m.map(x => x[1]);
  return `${n.slice(0, -1).join(", ")} or ${n.at(-1)}${unit}`;
}
/** Pure (v0.0.613, I9 C): what a Tier's text gains over its base Version's ({ pre, add, post } around the part added; null when they are equal). */
export function addedPart(base, text) {
  const a = String(base ?? ""), b = String(text ?? "");
  if (a === b || !b) return null;
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  while (i > 0 && /\S/.test(b[i - 1]) && /\S/.test(b[i] ?? " ")) i--;   // whole words
  return { pre: b.slice(0, i), add: b.slice(i, b.length - j), post: b.slice(b.length - j) };
}
/** Pure: a Version's Tier n as written, with no creature: its damage and its rider (the key that decides how the Tiers are grouped). */
export function rawCell(it, v, n) {
  // the Bestiary's rebuild (2026-11-25, the Orc Warrior's Basic attacks drawn with no creature read "1d4! + [Mod]"): a Structure card writes its
  // [Mod] where it counts (rollsource.mjs: nothing is added by the kind of roll), so the card with no creature adds none either
  const { dmg, effects } = rawTierLine(v[`t${n}`] ?? [], v[`x${n}`], n >= 2 && !it.structure && !it.traits?.has?.("save") && (it.traits?.has?.("weapon") || v.mode === "weapon"));
  return dmg ? `${dmg}${effects.length ? ` | ${effects.join("; ")}` : ""}` : (effects.join("; ") || "&mdash;");
}

/**
 * Pure: the card model of an Action (item: { name, system } with traits a Set). opts: { actor (for the roll line's Modifier), weapon (for the
 * Distance), fists }. Returns { name, frequency, cost, reaction, flavor, traits, automation, grid: { distance, distTip, area, areaButton, target },
 * top: [line], versions: [{ ap, cost, mode, heading, own: { traits, distance, target }, roll, lines: [line] }], special, prose, modifiers } where a
 * line is { label, text, fmt } or a Tier line { label, tier: n, kind: "tier" }. One Version: its lines follow top; several: a block each.
 */
export function cardModel(item, { actor = null, weapon = null, fists = false } = {}) {
  const it = item.system ?? {}, versions = it.versions ?? [], save = !!it.traits?.has?.("save");
  const costOf = v => `${timeWord(it, v.ap)}${priceTail(v, { surge: true })}`;   // v0.1.15: with its Surge and the Effect it spends, as the book writes a cost
  const vs = vsText(it, { src: actor?.system?.attributes ? rollSource(actor.system, it) : null, fists });
  const rl = rollLine(it, vs);
  // pack TALENTS-PT (Rime Strike): a [Split] Action writes its roll in each mode's block ("Attack: Arms vs. Armor Defense" / "Power vs. Ward Defense")
  const split = !!it.traits?.has?.("split") && versions.some(v => v.mode === "weapon" || v.mode === "power");
  const modes = split || versions.some(v => v.modeVs || v.modeTraits?.length);
  const defName = (k, dflt) => (k === "armor" ? DEF.AD : k === "ward" ? DEF.WD : dflt);   // the Defense a mode names (Tempest Strike's Power mode: Armor Defense)
  const splitRoll = v => (v.mode === "weapon" ? L("Attack", `Arms vs. ${defName(v.modeVs, DEF.AD)}`, "esc") : v.mode === "power" ? L("Attack", `Power vs. ${defName(v.modeVs, DEF.WD)}`, "esc") : null);
  const modeRoll = v => { const m = modeView(item, v.mode).system, l = rollLine(m, vsText(m)); return l && L(l.label, l.text, "esc"); };   // an Art's Mode that names a Defense
  const top = [];
  if (it.requirements) top.push(L("Requirement", it.requirements, "hl"));
  if (it.prerequisites) top.push(L("Prerequisite", it.prerequisites, "esc"));
  if (it.reaction && it.triggerText) top.push(L(it.reactionKind === "interrupt" ? "Interrupt" : "Trigger", it.triggerText, "rich-esc"));
  if (it.setup) top.push(L("Setup", it.setup, "rich"));
  const effectAt = top.length;   // v0.0.429: where an Effect written above the roll goes (before the card's own lines and the roll)
  for (const l of it.lines ?? []) top.push(L(l.label || "Note", l.text, "rich"));
  // the core rework batch 2 & 3 (book, Chapter 2, Effect Timing): a Bloodied / Strained line written above the roll (plus class basicLine rules on Basic Attack)
  const SL = { ...(it.stateLines ?? {}) };
  // v0.0.767 (Lucas on v0.0.765: Sworn Blade's line on Smite didn't show): a Feature's line after the Tiers (RL) is the whole Action's, so it is
  // drawn on every Version's block (Smite's 2 AP too), not only on the last one as the card's own Bloodied / Strained line is
  const RL = {};
  const bLines = actionLineRules(actor, item, weapon ?? undefined);   // v0.0.763: any Action's card, not only the Basic Attack
  for (const { rule: r } of bLines) {
    const st = lineState(r), to = /Before$/.test(st) ? SL : RL;
    if (st && r.line && !r.spendForDice) to[st] = to[st] ? `${to[st]} ${r.line}` : r.line;
    if (Number(r.extraDice) > 0 && st === "strainedBefore") {   // v0.1.3 (R22): the one line the roll reads it on (actions.mjs strainedExtraD)
      const txt = `On a Tier ${Number(r.extraDiceTier) || 3}, this Action deals ${Math.max(1, Number(r.extraDice) || 1)}[D] more.`;
      SL[st] = SL[st] ? `${SL[st]} ${txt}` : txt;
    }
  }
  for (const [k, label] of [["bloodiedBefore", "Bloodied"], ["strainedBefore", "Strained"], ["eitherBefore", "Bloodied/Strained"]]) if (String(SL[k] ?? "").trim()) top.push(L(label, SL[k], "rich"));
  // v0.0.509 (Steady Draw): a class line written as a Special on Basic Attack (its once-an-encounter 2dE button)
  for (const { rule: r } of bLines) if (r.spendForDice && String(r.line ?? "").trim()) top.push(L("Special", r.line, "rich"));
  // v0.0.804 (Lucas on v0.0.803, armor-arming-doublet: "Didnt appear"): a line with no target state (the Arming Doublet's on Stand and Break Free)
  // was drawn nowhere; it is a line of its own, named by its source ("Arming Doublet: you can Evade 1.")
  for (const { rule: r, item: src } of bLines) {
    const t = String(r.line ?? "").trim();
    if (!t || r.spendForDice || lineState(r)) continue;
    const m = t.match(/^([^:@[]{1,40}):\s*(.+)$/);
    top.push({ ...L(m ? m[1] : (src?.name ?? "Special"), m ? m[2] : t, "rich"), worn: true });   // v0.0.813: kept on a rolled card too (chatcards.mjs)
  }
  if (rl && !modes) top.push(L(rl.label, rl.text, "esc"));
  // v0.0.525 (B2-015, Shake Off): a Version whose roll a button makes writes the book's roll line, the button at its end (rich: it is enriched)
  else if (!rl && !modes) { const bc = versions.find(v => String(v.chipRoll ?? "").trim() && (v.chipTiers ?? []).length === 3); if (bc) top.push(L("Save", bc.chipRoll, "rich")); }
  const versionModel = v => {
    const lines = [];
    // v0.0.520 (the cleanup audit, B2-015; book/cards.py _version_lines): a Version's own Requirement first (Crawl's 2 AP)
    if (String(v.requirements ?? "").trim()) lines.push(L("Requirement", v.requirements, "hl"));
    if (v.special) lines.push(L("Special", v.special, "rich"));
    if (!v.noTiers) {
      const noDmg = ![1, 2, 3].some(n => (v[`t${n}`] ?? []).length);
      for (const [label] of tierLines([1, 2, 3].map(n => rawCell(it, v, n)), save, noDmg, v.orTiers ?? "", v.tiersWritten ?? "")) lines.push({ label, tier: tierOfLabel(label), kind: "tier" });
      if (v.critical) lines.push(L("Critical", v.critical, "rich"));
    }
    const chipT = (v.chipTiers ?? []).length === 3 && String(v.chipRoll ?? "").trim() ? v.chipTiers : null;   // v0.0.525 (B2-015): its three Tiers, as written
    if (chipT) chipT.forEach((t, n) => lines.push(L(`Tier ${n + 1}`, t, "rich")));
    else if (String(v.effects ?? "").trim()) lines.push(L(it.structure || v.noTiers ? "Effect" : save ? "Tier 1 or 2" : "Tier 2 or 3", v.effects, "rich"));
    // the core rework batch 2: a Bloodied / Strained line after the Tiers (this Action's damage counts); on the last Version's block when there are several
    // v0.0.678 (Get Under Its Skin): a line its block writes itself (ownState) is drawn in that block, not on the last one
    const ownedBy = k => versions.find(o => (o.ownState ?? []).includes(k));
    for (const [k, label] of [["bloodied", "Bloodied"], ["strained", "Strained"], ["either", "Bloodied/Strained"]]) {
      const own = ownedBy(k) ?? versions[versions.length - 1], mine = String(SL[k] ?? "").trim() && (v === own || (String(v.adds ?? "").trim() && Number(v.base) === Number(own.ap)));
      const vOwn = String(v.stateLines?.[k] ?? "").trim();   // v0.0.864 (E4): a Mode's own line (Elemental Blast's Fire Gate)
      const txt = [vOwn ? v.stateLines[k] : mine ? SL[k] : "", RL[k] ?? ""].filter(x => String(x).trim()).join(" ");
      if (txt) lines.push(L(label, txt, "rich"));
    }   // v0.0.688 (playtest 26): a Version built on the owner shows it too, in full (its face says "As the 2 AP Version")
    for (const x of v.extraLines ?? []) lines.push(L(x.label, x.text, "rich"));   // v0.0.613: a block's own labeled line (Smite's Afterglow)
    // v0.0.613 (card-structure part 3 revised, I9 C): a costlier Version that writes what it adds: the card draws its face (the book's lines:
    // "As the 2 AP Version, with ..." and its own lines); `resolved` keeps its lines in full for the faces that show a chosen Version (the roll
    // dialog, the chat card), with `added`: what each Tier gains over the Version it builds on
    const face = String(v.adds ?? "").trim() && (v.face ?? []).length ? v.face.map(x => L(x.label ?? "", x.text, "rich")) : null;
    const baseV = face ? versions.find(o => o !== v && Number(o.ap) === Number(v.base)) : null;
    const added = baseV ? Object.fromEntries([1, 2, 3].map(n => [n, addedPart(rawCell(it, baseV, n), rawCell(it, v, n))]).filter(([, a]) => a)) : {};
    return {
      ap: v.ap, cost: costOf(v), mode: v.mode ?? "", heading: v.mode ? `${MODE_NAME[v.mode] ?? v.mode}${priceTail(v, { surge: true })}` : costOf(v),   // v0.1.16: a Mode says what it spends too
     
      own: { traits: v.modeTraits ?? [], distance: v.modeDistance ? distanceShort(({ weapon: "Weapon", reach: "Reach", self: "Self" })[v.modeDistance] ?? v.modeDistance) : "",   /* pack TALENTS-PT: a mode's "weapon" / "reach" key as the book writes it */ target: v.modeTargets ?? "" },
      roll: v.modeVs && !DEF_KEYS.includes(v.modeVs) ? L("Save", TWOD12.attributes[v.modeVs] ?? v.modeVs, "esc") : split && !v.noTiers ? splitRoll(v) : v.modeVs ? modeRoll(v) : null, lines: face ?? lines, source: v,
      ...(face ? { resolved: lines, adds: v.adds, base: Number(v.base) || 0, added } : {})
    };
  };
  const vms0 = versions.map(versionModel);
  // v0.0.520 (the cleanup audit, B2-038; book/cards.py structure()): Versions whose lines are all the same are printed once (Seek: the cost says
  // "1 / 2 AP", the Target line says what changes); each Version keeps its Use button (the faces read allVersions)
  const sig = vm => priceTail(vm.source) + JSON.stringify(vm.lines.map(l => (l.kind === "tier" ? [l.label, ...[1, 2, 3].map(n => rawCell(it, vm.source, n))] : [l.label, l.text])));
  const merged = vms0.length > 1 && !modes && vms0.every(vm => !vm.mode && !vm.roll && !vm.own.traits.length && !vm.own.distance && !vm.own.target && sig(vm) === sig(vms0[0]));
  const vms = merged ? [{ ...vms0[0], heading: costWords([...new Set(vms0.map(vm => vm.cost))]), merged: true }] : vms0;
  // v0.0.429 (CARD-ONE step 6): one Version whose Effect the card writes above the roll (Rebuke, Reckoning, Hit and Run): it goes there
  if (vms.length === 1 && vms[0].source?.effectFirst) { const k = vms[0].lines.findIndex(l => l.label === "Effect"); if (k >= 0) top.splice(effectAt, 0, ...vms[0].lines.splice(k, 1)); }
  const proseText = String(it.description ?? ""), overcast = overcastRows(it);
  return {
    name: item.name ?? "", ranks: it.ranks ?? "", frequency: effectiveFrequency(it), cost: costWords([...new Set(versions.map(costOf))]), reaction: !!it.reaction,
    flavor: it.flavor ?? "", traits: [...(it.traits ?? [])], automation: it.automation ? { rank: it.automation, note: it.automationNote ?? "" } : null,
    grid: { distance: distanceShort(distanceText(it, weapon)).replace(/^—$/, ""), distTip: distanceNote(it, weapon), area: areaText(it), areaButton: areaButton(it), target: it.targets ?? "" },
    top, modes, versions: vms, allVersions: vms0, merged,
    special: it.special ? L("Special", it.special, "rich") : null,
    after: overcast.length ? [{ ...L("Overcast", overcast.join(" "), "rich"), rows: overcast }] : [],   // v0.0.952: a spell's Overcast, a stretch a row
    prose: !it.structure && !it.special && !(it.lines ?? []).length && proseText.replace(/<[^>]+>/g, "").trim() ? proseText : ""   // v0.0.429: a Basic Action's Specials are lines
  };
}

/**
 * v0.0.441 (pack SHEETS-HUD; Lucas, 2026-11-18, the sheets' "Option 1"): the SHORT card, opened under an Action's bar on a sheet. The bar already
 * says the cost (its stamps are the Use buttons), the name with its automation diamond, Distance · Vs. and the Frequency, so the short card leaves
 * out what it would repeat. Pure: what a face drops from the full card (the model decides; actioncard.mjs buildActionCard({ short }) draws it).
 * A Mode's own Distance and Save stay (the bar shows only the Action's).
 */
export const SHORT_CARD = { flavor: false, rankWord: false, distance: false, rollLine: false, yourRoll: false, useButtons: false };
/** Pure: a card model with the short card's lines left out (the top's Attack / Save line; the grid's Distance). */
export function shortModel(m) {
  // the roll line is the only "Attack" / "Save" line written escaped (a card's own lines are enriched)
  return { ...m, flavor: "", grid: { ...m.grid, distance: "" }, top: m.top.filter(l => !((l.label === "Attack" || l.label === "Save") && l.fmt === "esc")), short: true };
}

/** Pure: the model's labeled lines in order, one Version's after the top or each block's under its heading ("# 2 AP"): for tests and parity. */
export function modelLabels(m) {
  const out = m.top.map(l => l.label);
  if (m.versions.length === 1) out.push(...m.versions[0].lines.map(l => l.label));
  else for (const v of m.versions) out.push(`# ${v.heading}`, ...(v.roll ? [v.roll.label] : []), ...v.lines.map(l => l.label).filter(Boolean));   // v0.0.613: an unlabeled line ("As the 2 AP Version, ...") has no label
  if (m.special) out.push(m.special.label);
  out.push(...(m.after ?? []).map(l => l.label));   // v0.0.604
  return out;
}
