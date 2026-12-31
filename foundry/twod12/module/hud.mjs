// v0.0.376 (PACK STYLE-2; the brief foundry/mockups/npc-hud-brief.md): the HUD across the bottom of the screen. It follows the selection only
// (one token: its HUD; several: the list; none: the player's character, or the GM's empty bar), in the dark table look (module/hudmodel.mjs draws
// it). A Version's stamp opens the roll dialog on that Version ("Skip roll dialog", a per-player setting, rolls at once; Shift does the other);
// right-click opens the Action card (a PC's menu also pins the Version to the Quick row). The hotbar becomes a row inside it (a setting), and the
// pick bar (pickbar.mjs) asks its question in the HUD's middle while a choice waits. Client settings: Show the HUD, Skip roll dialog, Hotbar in the HUD.
import { glanceRect } from "./hudtop.mjs";
import { tokenPic } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { emptyHudHtml, hudPanelHtml, HUD_SAVES } from "./hudmodel.mjs";
import { hasSurge, inEncounter } from "./escalation.mjs";
import { spendCant, spendLine, timeWord } from "./price.mjs";
import { partyStripHtml, tokenBarHtml, rightHtml, sideView, marksHtml, escHtml, condPopHtml, surgePopHtml, HUD_TABS_PC, HUD_TABS_NPC, FREQ_ORDER, FREQ_LABEL, rxLead, poolsOf } from "./hudview.mjs";
// v0.0.941: the Order tab reads carousel.mjs (whose combat.mjs needs Foundry's Combat at load): loaded once Foundry is there, so the tests' stubs can import this file
let CAR = null;
const orderMode = () => (CAR ? CAR.orderMode() : "strip");
const orderModel = () => CAR?.orderModel() ?? null;
if (typeof globalThis.Combat !== "undefined") import("./carousel.mjs").then(m => { CAR = m; }).catch(e => console.warn("twod12 | HUD: the Order tab", e));
import { listHidden, gateHidden } from "./usage.mjs";   // v0.0.726
import { actionGroup, groupRows } from "./sheetmodel.mjs";   // v0.0.642 (action-groups A)
import { cardLink, installNameLinks } from "./sitnames.mjs";   // v0.0.592 (R8)
import { shownAsk, nextLineHtml } from "./sitframe.mjs";   // v0.0.593 (G9 / P27 B): one question at a time
import { UI_HEX, costsR, TWOD12 as TWOD12_CFG } from "./config.mjs";
const TWOD12_SUBS = TWOD12_CFG?.subtypes ?? {};   // v0.0.880: a granted use's damage subtype by its name
import { effectPolarity as rulePolarity, shadowed, isNegative, hasCore, effectRules, offersOf } from "./rulequery.mjs";
import { weaponCandidates as hudWeaponsFor, heldFirst } from "./fists.mjs";   // v0.0.880: a Weapon Action's Distance on its line reads the weapon the sheet reads; v0.0.944: every weapon that fits
import { mainHandFirst } from "./loadout.mjs";
import { reachWith } from "./hands.mjs";
import { squaresBetween, distanceState } from "./distance.mjs";   // v0.0.969
import { hudWeaponDistances, shortWeaponDistance } from "./sheetmodel.mjs";
import { syncPicks, pickAsked, hotPick } from "./rxpick.mjs";   // v0.0.995
import { tokenNameShown } from "./sitnames.mjs";
import { offerAsked, offerWord, offerOf, openOffer } from "./offer.mjs";   // v0.0.993

const F = "twod12";
const st = { open: "", actorUuid: "", pop: null, card: null, cardId: "", tab: "act", rx: null, rxs: new Map(), chimed: new Set(), view: "main", rview: "main", sitWas: false, sitKey: "", targetIdx: 0 };   // v0.0.446: the right column's tab
let root = null, timer = null;
const setting = (k, d) => { try { return game.settings.get(F, k); } catch (e) { return d; } };

export function registerHudSettings() {
  const redraw = () => renderHud();
  game.settings.register(F, "hudShow", { name: "Show the Action HUD", hint: "The bar at the bottom with the selected token's Actions.", scope: "client", config: true, type: Boolean, default: true, onChange: () => { redraw(); CAR?.renderCarousel(); } });   // v0.0.941: the strip comes back while the HUD is hidden
  game.settings.register(F, "hudSkipDialog", { name: "Roll without the roll and damage windows", hint: "For a Version clicked in the HUD and a card's Damage. Shift-click does the opposite.", scope: "client", config: true, type: Boolean, default: false });
  game.settings.register(F, "hudHotbar", { name: "Macro hotbar inside the HUD", hint: "At the right end of the Action HUD. Reloads the page.", scope: "client", config: true, type: Boolean, default: true, requiresReload: true, onChange: redraw });
  // v0.0.390 (PACK HUD2): the party strip, the fold, and the Reaction alert (Lucas: "it can pass unnoticed"), each its own setting
  game.settings.register(F, "hudParty", { name: "Party strip when nothing is selected", hint: "A card for each PC.", scope: "client", config: true, type: Boolean, default: true, onChange: redraw });
  game.settings.register(F, "hudFolded", { name: "HUD folded", scope: "client", config: false, type: Boolean, default: false, onChange: redraw });
  // v0.0.588 (playtest 19): the order of the HUD's Actions dragged by this user, per character and tab ({ actorId: { act: [ids], basic: [ids] } })
  game.settings.register(F, "hudOrder", { name: "HUD order", scope: "client", config: false, type: Object, default: {}, onChange: redraw });
  game.settings.register(F, "rxChime", { name: "Chime when you can react", hint: "At Foundry's Interface volume.", scope: "client", config: true, type: Boolean, default: true });
  game.settings.register(F, "rxFloat", { name: "Reaction name over the token", hint: "Shown until the Reaction is used or passed.", scope: "client", config: true, type: Boolean, default: true });
  // v0.0.461 (the map notes' redesign): the attention ring's slow ripple (still when off, or with the browser's reduced motion)
  game.settings.register(F, "mapMotion", { name: "Pulse on tokens that wait", hint: "Off: still gold rings. Your browser's reduced-motion setting also stops them.", scope: "client", config: true, type: Boolean, default: true });
  game.settings.register(F, "rxHud", { name: "Reaction prompt in the HUD", hint: "The HUD opens its Situational section with Use and Pass.", scope: "client", config: true, type: Boolean, default: true, onChange: redraw });
}

/* ------------------------------------------------------------------ the model */
/** v0.0.390: the roll an Action makes, as the HUD's line says it: "Weapon +2 vs AD · Strike", and "next: +1 Bane" on an At-will Action already used this turn. */
let RL = null;
async function rollLibs() {
  if (RL) return RL;
  const [{ rollSource }, { vsText, distanceText }, { modText }, { atWillUses }, { distanceShort }] = await Promise.all([import("./rollsource.mjs"), import("./config.mjs"), import("./cardview.mjs"), import("./usage.mjs"), import("./sheetmodel.mjs")]);
  return (RL = { rollSource, vsText, modText, atWillUses, distanceText, distanceShort });
}
function rollLine(actor, item) {
  if (!RL) return "";
  try {
    const it = item.system, src = RL.rollSource(actor.system ?? {}, it), vs = RL.vsText(it, { src });
    const bits = [];
    if (src?.kind && vs) bits.push(`${RL.modText(src.chip, src.mod)} vs ${vs}`);
    else if (vs) bits.push(`vs ${vs}`);
    if (it.traits?.has?.("strike")) bits.push("Strike");
    const uses = game.combat?.started ? RL.atWillUses(actor, item) : 0;
    if (uses > 0 && /atwill|at-will/i.test(String(it.frequency ?? ""))) bits.push(`next: +${uses} Bane`);
    if (it.reaction && it.triggerText) bits.push(String(it.triggerText).replace(/<[^>]+>/g, ""));
    return bits.join(" · ");
  } catch (e) { return ""; }
}
/** v0.0.621: an Action's Distance on its HUD line ("6 sq.", "1 / 2 sq.", "Self"); "" when it has none. Needs rollLibs() loaded. */
export function hudDistance(it, weapon = null) {
  if (!RL) return "";
  const d = RL.distanceShort(RL.distanceText(it, weapon));
  return d === "—" ? "" : shortWeaponDistance(d);
}
/**
 * v0.0.944 (Lucas, 2026-12-23: "Apply options 1 and b"): a Weapon Action's line reads every held weapon it could use, main hand first, and shows
 * each distinct Range once ("1 sq. · 10 / 20 / 40 sq." for a sword and a bow; two Dirks: "1 sq. · thrown 4 / 8 / 12"); the line read the first
 * weapon in item order before, which could be the off hand's. A linked weapon (a Weapon Technique's) is read alone.
 */
const hudLineWeapons = (actor, item, it) => {
  const linked = actor.items?.get?.(item.getFlag?.(F, "weaponId"));
  return linked || !it.traits?.has?.("weapon") ? [linked].filter(Boolean) : mainHandFirst(actor.itemTypes?.weapon ?? [], heldFirst(hudWeaponsFor(actor, item)));
};
/** v0.0.969: how the line's Action stands at n squares from the target (distance.mjs distanceState). */
export const hudDistanceState = (actor, item, it, n) => (RL ? distanceState(n, { text: RL.distanceText(it), traits: it.traits, weapons: it.traits?.has?.("weapon") ? hudLineWeapons(actor, item, it) : [], reach: reachWith(actor, item) }) : "");
export function hudActionDistance(actor, item, it) {
  if (!RL) return "";
  const ws = hudLineWeapons(actor, item, it);
  if (!it.traits?.has?.("weapon") || actor.items?.get?.(item.getFlag?.(F, "weaponId"))) return hudDistance(it, ws[0] ?? null);
  if (!ws.length) return hudDistance(it, null);
  return hudWeaponDistances(ws.map(w => RL.distanceShort(RL.distanceText(it, w))));
}
const quickKeys = actor => new Set(actor?.getFlag?.(F, "hudQuick") ?? []);
async function apNow(actor) {
  try {
    if (!game.combat?.started) return null;
    const { combatantOf, getAP, getRAP } = await import("./combat.mjs");
    const c = combatantOf(actor, game.combat);
    return c ? { ap: getAP(c), rap: getRAP(c) } : null;
  } catch (e) { return null; }
}
/** The squares from this creature to the target its card shows (NaN: none). */
function aimSquares(actor, token = null) {
  const ts = [...(game.user?.targets ?? [])].filter(t => t?.actor), tt = ts[ts.length ? ((st.targetIdx % ts.length) + ts.length) % ts.length : 0];
  const me = token ?? actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null;
  try { return tt && me && tt !== me && globalThis.canvas?.grid ? squaresBetween(me, tt) : NaN; } catch (e) { return NaN; }
}
async function actionsOf(actor, token = null) {
  const { FREQ_COLORS, effectiveFrequency } = await import("./config.mjs");
  const { versionButtons } = await import("./cardview.mjs");
  const { effectiveAp } = await import("./hooks.mjs");   // v0.0.428
  let pc = null;
  try { const { pcModel } = await import("./pcsheet.mjs"); pc = await pcModel(actor.sheet, {}); } catch (e) { console.warn("twod12 | HUD: the sheet's model", e); }
  const rows = new Map([...(pc?.sections ?? []).flatMap(s => s.rows ?? []), ...(pc?.spells?.all ?? []), ...(pc?.basic ?? []).flatMap(c => c.rows ?? [])].map(r => [r.id, r]));
  const now = await apNow(actor), quick = quickKeys(actor), escNow = Number(actor.system?.escalation) || 0;
  // v0.0.881 (Lucas: "The ranges on the HUD didnt update with Reach Spell"): the Distance as its `changesAction` rules change it now
  const { actionChangesFor } = await import("./hooks.mjs"), { changedView } = await import("./split.mjs");
  const changedSys = i => { try { return changedView(i, actionChangesFor(actor, i, { newAction: true }))?.system ?? i.system; } catch (e) { return i.system; } };
  const aimAt = aimSquares(actor, token);
  const one = (i, onlyAps = null) => {
    const it = i.system, freq = effectiveFrequency(it), row = rows.get(i.id), vs = it.versions ?? [];
    const lock = Number(it.escalation) > 0 && escNow < Number(it.escalation);
    const btns = versionButtons(vs.map(v => effectiveAp(actor, i, v)), { reaction: costsR(it), free: costsR(it) && !it.reaction, inCombat: !!now, ap: now?.ap ?? 0, rap: now?.rap ?? 0, cant: vs.map(v => spendCant(actor, v)) });   // v0.0.428: the cost a passive lowers
    const why = lock ? `Needs Escalation ${it.escalation}` : row?.offWhy ?? "";
    const list = vs.map((v, k) => ({ ap: v.ap, label: timeWord(it, v.ap, { short: true }), off: lock || !!row?.off || !!btns[k]?.off, lock, used: /used|spent/i.test(why), why: why || btns[k]?.why || "", fav: quick.has(`${i.id}:${v.ap}`) }))
      .filter(v => !onlyAps || onlyAps.includes(Number(v.ap)));
    return { id: i.id, name: i.name, freq: freq || "none", fq: FREQ_COLORS[freq] ?? FREQ_COLORS.none, roll: rollLine(actor, i), spends: spendLine(it), pools: poolsOf(changedSys(i)?.versions ?? vs), dist: hudActionDistance(actor, i, changedSys(i)), band: hudDistanceState(actor, i, changedSys(i), aimAt), dim: lock || (list.length > 0 && list.every(v => v.off)),   /* playtest 7 (Quick Shots at 1 AP wasn't faded): faded when no Version can be paid, as when it is spent */ versions: list, pc: actor.type !== "npc",
      offer: offerAsked(it) ? offerWord(offerOf(i)) : "", basic: !!i.getFlag(F, "basic"), bkey: i.getFlag(F, "basic") || "", basicAttack: !!it.basicAttack, reaction: !!it.reaction, grp: actionGroup({ basicKey: i.getFlag(F, "basic") || "", category: it.category, traits: it.traits }), escalation: Number(it.escalation) || 0, minAp: Math.min(99, ...vs.map(v => Number(v.ap) || 0)) };
  };
  // v0.0.418 (playtest 5, D6: Seizing Cut showed though Durgan lacked the Mastery): a Technique not unlocked is left out, as on the sheet
  return { pc, list: actor.itemTypes.action.filter(i => !listHidden(actor, i)).filter(i => !gateHidden(actor, i)).map(i => one(i)), one };
}
/* v0.0.390 (PACK HUD2): the models of the new HUD (module/hudview.mjs draws them). */
const nn = v => Math.max(0, Math.trunc(Number(v)) || 0);
async function combatOf(actor) {
  try {
    // v0.0.443 (Lucas: "Token HUD shows 'Out of combat' while combat is prepared but not started; it should mimic the sheet's behavior"): a
    // creature in a combat shows its marks once it is a combatant, started or not, as the sheet does
    if (!game.combat) return null;
    const C = await import("./combat.mjs"), U = await import("./usage.mjs");
    const c = C.combatantOf(actor, game.combat);
    return c ? { ap: C.getAP(c), max: C.apShownMax(c), slowed: C.apSlowedTaken(c), rap: C.getRAP(c), rapMax: C.rapMaxOf(c), strikes: U.strikesUsed(actor), c } : null;
  } catch (e) { return null; }
}
async function healthOf(actor) {
  const s = actor.system ?? {}, d = s.damage ?? {};
  const { healthTags, downState } = await import("./sheetmodel.mjs");
  // the Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks): a Minion shows its ticks (one bar), to everyone who sees its HUD
  const bars = s.isMinion ? [{ name: "Ticks", cls: "t", max: nn(s.ticksMax), left: nn(s.ticksLeft), nl: 0, ticks: true }] : [
    { name: "Vigor", cls: "v", max: nn(s.bdt), left: nn(s.bdt) - nn(s.bodyDamage), nl: nn(d.bodyNonlethal) },
    { name: "Resolve", cls: "r", max: nn(s.mdt), left: nn(s.mdt) - nn(s.mindDamage), nl: nn(d.mindNonlethal) }
  ];
  const statuses = actor.statuses ?? new Set(), dn = downState(s, statuses), t = healthTags(s);
  const tag = dn.down ? { cls: "down", text: dn.state } : statuses.has?.("unconscious") ? { cls: "down", text: "Unconscious" } : t.bloodied && t.strained ? { cls: "hurt", text: "Bloodied, Strained" } : t.bloodied ? { cls: "hurt", text: "Bloodied" } : t.strained ? { cls: "hurt", text: "Strained" } : null;
  return { bars, tag, guard: nn(s.guard) };
}
async function escOf(actor) {
  const { ESC_MAX } = await import("./escalation.mjs");
  const s = actor.system ?? {}, has = actor.type !== "npc" || !!s.useEscalation;   // the Bestiary's rebuild (2026-11-25): no NPC has Escalation by default (Elite Escalation is deprecated)
  return has ? { n: nn(s.escalation), max: nn(ESC_MAX) } : null;
}
/** v0.1.35: which way an Effect leans: by its rules; where they don't say, a negative one (its own mark; the book's Conditions) is a debuff. No list of names. */
const effectPolarity = e => { const p = rulePolarity(e); return p === "neutral" && isNegative(e) ? "debuff" : p; };
const num = e => {
  const g = Math.trunc(Number(e.getFlag?.(F, "guardLeft")));
  if (Number.isFinite(g) && g > 0) return g;
  const v = Math.trunc(Number(e.getFlag?.(F, "value")));
  if (Number.isFinite(v) && v > 0) return v;
  const m = String(e.name ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim().match(/\s(\d+)$/);
  return m ? Number(m[1]) : 0;
};
function condsOf(actor, durationText) {
  const off = shadowed(actor);   // v0.1.41: one line an effect, as on the token: the faint ones are in the dock and on the sheet
  return [...(actor.effects ?? [])].filter(e => !e.disabled && !off.has(e.id) && !e.getFlag?.(F, "wound") && !e.getFlag?.(F, "grants")?.length).map(e => {
    const name = String(e.name ?? "").replace(/\s*\([^)]*\)\s*$/, "");
    return { id: e.id, name: num(e) && !/\s\d+$/.test(name) ? `${name} ${num(e)}` : name, dur: durationText(e), img: e.img ?? e.icon ?? "", pol: effectPolarity(e) };   // v0.0.441: its picture (D4)
  });
}
/** A party card (and the cards of several selected tokens). */
async function partyCard(actor, token = null) {
  const s = actor.system ?? {}, h = await healthOf(actor), cb = await combatOf(actor), e = await escOf(actor);
  const { durationText } = await import("./sheet-common.mjs");
  const { statBreakdowns } = await import("./statbreak.mjs");
  const sb = statBreakdowns(actor);
  const cls = actor.itemTypes.class?.[0], sp = actor.itemTypes.folk?.[0];
  const speed = sb.speed.total, base = sb.speed.baseRef;
  return {
    key: token?.id ? `t:${token.id}` : `a:${actor.id}`, name: token?.name ?? actor.name, img: tokenPic(token) || tokenPic(actor.prototypeToken) || actor.img,
    sub: actor.type === "npc" ? rankLabel(actor) : [sp?.name, cls?.name, s.level ?? 1].filter(Boolean).join(" "),
    ad: sb.ad.total, adCls: sb.ad.cls, wd: sb.wd.total, wdCls: sb.wd.cls, speed, speedCls: sb.speed.cls, speedTip: speed !== base ? `Speed ${speed} (base ${base}${s.exhausted ? `; Exhausted ${s.exhausted}` : ""})` : "",
    rally: actor.type === "npc" ? "—" : `${nn(s.rallyLeft)}/${nn(s.rallyMax)}`, guard: h.guard, tag: h.tag?.cls === "hurt" ? null : h.tag, bars: h.bars,   // v0.0.418 (Lucas, playtest 5, F2): Bloodied / Strained off the strip (Down stays)
    marks: cb ? marksHtml({ ...cb, showStrikes: false }) : "",   // v0.0.539: back as it was (Lucas meant the combat strip at the top, v0.0.539)
    esc: e && cb ? escHtml(e.n, e.max) : "",
    cond: condsOf(actor, durationText).map(c => `${c.name}${c.dur ? ` (${c.dur})` : ""}`).join(" · ")
  };
}
/** The party: the player characters (a player sees them too: Lucas, "for everyone"). */
const partyActors = () => (game.actors?.contents ?? []).filter(a => a.type === "character" && a.hasPlayerOwner);
/** The Action lines of a tab, grouped in columns by Frequency (three lines a column; Basic: "+N more" past four columns). */
/**
 * v0.0.588 (Lucas, playtest 19). Pure: a tab's lines in their order. The defaults: the Actions tab by AP (an Action of several Versions by its
 * cheapest; 0 first), then by name; the Basic tab by name; the Reactions as they come. A user's dragged order (saved, a list of ids) wins; an
 * Action it doesn't list takes its default place after the listed ones.
 */
export function hudSorted(lines, tab, saved = null) {
  const byName = (a, b) => String(a.name).localeCompare(String(b.name));
  const base = tab === "act" || tab === "spell" ? [...lines].sort((a, b) => (Number(a.minAp) || 0) - (Number(b.minAp) || 0) || byName(a, b)) : tab === "basic" ? [...lines].sort(byName) : [...lines];
  if (!Array.isArray(saved) || !saved.length) return base;
  const at = id => { const i = saved.indexOf(id); return i < 0 ? Infinity : i; };
  return base.map((l, k) => ({ l, k })).sort((x, y) => (at(x.l.id) - at(y.l.id)) || (x.k - y.k)).map(x => x.l);
}
/** v0.0.588: a saved order moved by a drag: `id` goes before `beforeId` (or last); ids is the tab's order as shown. Pure. */
export function moveInOrder(ids, id, beforeId = null) {
  const out = ids.filter(x => x !== id), i = beforeId ? out.indexOf(beforeId) : -1;
  out.splice(i < 0 ? out.length : i, 0, id);
  return out;
}
const orderKey = actor => actor?.id ?? "";
/** v0.0.921 (Lucas): the Basic Actions in alphabetical order. Pure. */
export const basicOrder = list => [...list].sort((x, y) => String(x.name).localeCompare(String(y.name)));
function colsOf(lines, { per = 99, maxCols = 6, grouped = false } = {}) {
  const cols = [];
  for (const k of FREQ_ORDER) {
    // v0.0.642 (Lucas's pick, action-groups A): the Actions tab's Frequencies hold the ungrouped lines, then "Spells", then "Weapon" (Granted not grouped)
    const ls = grouped && k !== "granted" ? groupRows(lines.filter(l => l.freq === k)) : lines.filter(l => l.freq === k);
    // v0.0.396 (Lucas: "Merge frequencies instead of adding a new header"): a second column of the same Frequency has an empty header (its rule runs on)
    for (let i = 0; i < ls.length; i += per) cols.push({ key: k, label: i === 0 ? FREQ_LABEL[k] : "", cont: i > 0, fq: ls[0].fqColor, lines: ls.slice(i, i + per) });
  }
  if (cols.length <= maxCols) return cols;
  const shown = cols.slice(0, maxCols), rest = cols.slice(maxCols).flatMap(c => c.lines);
  shown[maxCols - 1] = { ...shown[maxCols - 1], more: `+${rest.length} more`, moreIds: rest.map(l => l.id) };
  st.moreIds = rest.map(l => l.id);
  return shown;
}
const lineOf = a => ({
  id: a.id, name: a.name, freq: a.freq, fqColor: a.fq, minAp: a.minAp, dist: a.dist ?? "", band: a.band ?? "", pools: a.pools ?? "", sub: a.versions.every(v => v.off) && a.versions.some(v => v.used) ? (a.versions.find(v => v.why)?.why ?? "used") : [a.roll, a.spends ? `spends ${a.spends}` : ""].filter(Boolean).join(" \u00b7 "),
  used: a.versions.length > 0 && a.versions.every(v => v.used),   // v0.0.393: "used" only when spent (not when short of AP)
  escTag: a.escalation ? `E${a.escalation}` : "",
  // v0.0.453 (Lucas, playtest 6: "Token hud shouldnt prevent clicking on used actions. Just give a warning, like using from the sheet"): only an
  // Escalation lock blocks; a spent Frequency or too few AP open the roll dialog, which says so (rolldlg.mjs warnings)
  // v0.0.478 (Lucas's checklist, ice-pillar: Rime Strike showed "1 AP" "1 AP", its two modes): one stamp for each cost (the mode is chosen after)
  stamps: a.versions.filter((v, k, all) => all.findIndex(x => x.label === v.label) === k).map(v => ({ ap: v.ap, label: v.label, off: v.off, why: v.why, lock: !!v.lock })),
  offer: a.offer ?? "",   // v0.0.993: when this Reaction is offered (offer.mjs)
  grp: a.grp ?? "",   // v0.0.642: Weapon / Spells / "" (sheetmodel actionGroup)
  dim: !!a.dim   // v0.0.478 (Lucas's checklist, hud-faded-ap: Quick Shots at 1 AP wasn't faded): the line carries actionsOf's dim (v0.0.477 set it, the line dropped it)
});
/** The bar's model for one creature. */
async function barModel(actor, token = null) {
  await rollLibs();
  const s = actor.system ?? {}, npc = actor.type === "npc";
  const { list } = await actionsOf(actor, token);
  const h = await healthOf(actor), cb = await combatOf(actor), e = await escOf(actor);
  const { durationText } = await import("./sheet-common.mjs");
  const usable = l => !l.used;
  // the lines of each tab
  // v0.0.391 (Lucas: "the granted action hud should be inserted in the actor hud"): a line per use left, each named for the creature it goes to (the
  // card's targets still free, as the card's buttons and the old grant bar did), a Cancel under the column; the separate grant bar is off while the HUD is on
  const grants = [], cancels = [];
  const FU = await import("./freeuse.mjs");
  for (const ef of actor.effects ?? []) {
    if (ef.disabled) continue;
    const source = String(ef.name ?? "").replace(/\s*\([^)]*\)\s*$/, "");
    (ef.getFlag?.(F, "grants") ?? []).forEach((g, index) => {
      if (!(g.left > 0)) return;
      const action0 = FU.actionsFor(actor, g.spec)[0]?.name ?? String(g.spec ?? "").replace(/^(category|trait):/i, "");
      const action = g.sub ? `${action0} (${TWOD12_SUBS?.[g.sub] ?? g.sub})` : action0;   // v0.0.880 (Hammer Then Beak): "Basic Attack (Blunt)"
      let free = [];
      try { free = FU.grantTargetOrder(FU.grantCardTargets(actor, ef.id), g.used ?? [], 0).filter(t => !(g.used ?? []).includes(t?.uuid)); } catch (e) { free = []; }
      for (let k = 0; k < g.left; k++) { const t = free[k]; grants.push({ id: "", name: t?.name ? `${action} \u2192 ${t.name}` : action, freq: "granted", fqColor: UI_HEX.gold, sub: `from ${source}`, wait: !!g.wait, grant: { effect: ef.id, index, target: t?.uuid ?? "" }, stamps: [{ ap: nn(g.ap), label: `${nn(g.ap)} AP` }] }); }
      if (!cancels.some(x => x.effect === ef.id)) cancels.push({ effect: ef.id, source });
    });
  }
  const inBasicTab = a => a.basic && a.bkey !== "basicWeaponAttack";
  const saved = setting("hudOrder", {})?.[orderKey(actor)] ?? {};   // v0.0.588: this user's order, if dragged
  const inSpells = a => !npc && a.grp === "spell" && !a.reaction;   // v0.0.946 (Lucas: "should we create a spell tab in the Token HUD?"): a PC's; an NPC's stay with its Attacks
  const act = hudSorted(list.filter(a => !inBasicTab(a) && !a.reaction && !inSpells(a)).map(lineOf), "act", saved.act);
  const spells = hudSorted(list.filter(inSpells).map(lineOf), "spell", saved.spell);
  const rx = list.filter(a => a.reaction).map(lineOf);
  const basic = hudSorted(list.filter(a => inBasicTab(a) && !a.reaction).map(lineOf), "basic", saved.basic);
  // the rx alert: all waiting Reactions this user answers (selected creature + jump strip for others)
  const allRx = setting("rxHud", true) ? (st.rxs.size ? [...st.rxs.values()].flat() : (st.rx ? [st.rx] : [])) : [];
  // v0.0.592 (R8): the triggering creature's name, linked in the sentence
  const srcName = u => { try { const d = u ? fromUuidSync(u) : null; return d?.name ?? d?.actor?.name ?? ""; } catch (e) { return ""; } };
  const nameHidden = u => { try { const d = fromUuidSync(u); return !!d && !tokenNameShown(d); } catch (e) { return false; } };
  const myRxs = allRx.filter(x => x.actorUuid === actor.uuid).map(x => ({ ...x, srcName: srcName(x.src), ...(x.opts ? { opts: x.opts.map(o => ({ ...o, hideName: nameHidden(o.targetUuid) })) } : {}) }));
  const otherRx = allRx.filter(x => x.actorUuid !== actor.uuid).map(x => {
    let who = "";
    try { const d = fromUuidSync(x.actorUuid); who = d?.name ?? d?.actor?.name ?? ""; } catch (e) { /* gone */ }
    return { ...x, who: who || "Other" };
  });
  const wait = myRxs[0] ?? null;
  for (const w of myRxs) rx.forEach(l => { if (l.id === w.itemId) l.ready = true; });
  // v0.0.881 (Lucas, 2026-12-19: "A new Features tab in the Token HUD"; "Features + passives"): the creature's Features (its class's, its Folk's,
  // an NPC's traits) and its Talents, a column each; a click shows the card (buildFeatureCard)
  const featLine = i => ({ id: i.id, name: i.name, freq: "none", pass: true, feat: true, state: "", dist: "", stamps: [] });
  const byName = (x, y) => String(x.name).localeCompare(String(y.name));
  const featCols = [["feature", "Features"], ["talent", "Talents"]].map(([type, label]) => ({ key: type, label, fq: UI_HEX.gold, lines: [...(actor.itemTypes?.[type] ?? [])].sort(byName).map(featLine) })).filter(c => c.lines.length);
  // v0.0.621 (Lucas: "Remove the number of actions on the token hud"): the tabs no longer show the count (hudview.mjs); it stays in the model
  const tabs = (npc ? HUD_TABS_NPC : HUD_TABS_PC).filter(([k]) => k !== "spell" || spells.length).map(([k, label]) => ({ k, label, count: k === "act" ? act.filter(usable).length : k === "spell" ? spells.filter(usable).length : k === "rx" ? rx.filter(usable).length : k === "feat" ? featCols.reduce((n, c) => n + c.lines.length, 0) : basic.filter(usable).length }));
  if (!tabs.some(t => t.k === st.tab)) st.tab = "act";
  // v0.0.441 (the HUD mockup's decision 2, R4): a waiting Reaction no longer opens the Reactions tab: it shows in the Situational section
  const tab = st.tab;
  if (grants.length && !st.tabChosen) st.tab = "act";
  const cols = tab === "rx" ? colsOf(rx) : tab === "basic" ? colsOf(basic, { maxCols: 4 }) : tab === "feat" ? featCols : tab === "spell" ? colsOf(spells) : colsOf(act, { grouped: true });
  // the identity column
  const sg = v => (Number(v) > 0 ? `+${Number(v)}` : Number(v) < 0 ? `−${-Number(v)}` : "0");
  const { statBreakdowns } = await import("./statbreak.mjs");
  const sb = statBreakdowns(actor);
  const speed = sb.speed.total, base = sb.speed.baseRef;
  const defs = [
    { key: "ad", word: "AD", label: "AD", value: sb.ad.total, cls: sb.ad.cls, tip: `Armor Defense ${sb.ad.total}: click for breakdown` },
    { key: "wd", word: "WD", label: "WD", value: sb.wd.total, cls: sb.wd.cls, tip: `Ward Defense ${sb.wd.total}: click for breakdown` },
    { key: "speed", word: "Speed", label: "Spd", value: speed, cls: sb.speed.cls, tip: speed !== base ? `Speed ${speed} (base ${base}${s.exhausted ? `; Exhausted ${s.exhausted}` : ""}): click for breakdown` : "Speed: click for breakdown" },
    // v0.0.418 (Lucas, playtest 5, D2): both Modifiers ("Weapon +2 · Power +1"; it showed only the Weapon one)
    { key: "weapon", word: "Arms", label: npc ? "Atk" : "Arm", value: sg(s.weaponMod ?? 0), tip: "Arms Modifier" }, { key: "power", word: "Power", label: "Pow", value: sg(s.powerMod ?? 0), tip: "Power Modifier" }, { gap: true },
    ...HUD_SAVES.map(([key, label, short]) => ({ word: label, label: short, value: sg(s.attributes?.[key] ?? 0), tip: `${label}: click a Check, Shift-click a Save`, hud: "attr", data: { key } }))
  ];
  // v0.0.606 (playtest 23): Surge moves to .h3-top (clickable editor + change log); Fireblood / class resources move to Situational; core stats row adds Speed, Reach, Size, Steadiness
  // v0.0.937: an NPC that casts spells too; a caster's outside an encounter (the party's Momentum)
  const inEnc = inEncounter(actor), surge = hasSurge(actor) && ((!npc && game.combat?.started) || inEnc || (!npc && [...(actor.itemTypes?.action ?? [])].some(i => i.system?.traits?.has?.("spell")))) ? { value: nn(s.surge ?? 0), log: actor.getFlag?.(F, "surgeLog") ?? [] } : null;
  // v0.0.612 (Lucas): the Situational row for Fireblood is gone; the stacks show as the valued Effect on the token (its pill)
  const SIZE_SHORT = { 1: "T", 2: "S", 3: "M", 4: "L", 5: "H", 6: "G", 7: "C" };
  const SIZE_NAME = { 1: "Tiny", 2: "Small", 3: "Medium", 4: "Large", 5: "Huge", 6: "Gargantuan", 7: "Colossal" };
  const sizeNum = Number(s.size) || 3;
  const meta = {
    speed, speedCls: sb.speed.cls, speedTip: speed !== base ? `Speed ${speed} (base ${base}${s.exhausted ? `; Exhausted ${s.exhausted}` : ""}): click for breakdown` : `Speed ${speed}: click for breakdown`,
    reach: Math.max(1, Number(s.reach ?? s.reachBase) || 1),
    sizeNum, sizeShort: SIZE_SHORT[sizeNum] ?? String(sizeNum), sizeName: SIZE_NAME[sizeNum] ?? `Size ${sizeNum}`,
    steadiness: sb.steady.total, steadinessCls: sb.steady.cls
  };
  const hands = actor.itemTypes.weapon?.length ? await handsOf(actor) : null;
  const conds = condsOf(actor, durationText);
  const cls = actor.itemTypes.class?.[0], sp = actor.itemTypes.folk?.[0];
  // v0.0.441 (pack SHEETS-HUD, D1): the Basic tab as the sheet's four groups, every Basic Action shown (no "+N more")
  const { TWOD12 } = await import("./config.mjs");
  const strikeOf = id => !!actor.items.get(id)?.system?.traits?.has?.("strike");
  const bLines = basic.map(l => ({ ...l, strike: strikeOf(l.id) })), placed = new Set();
  const basicGroups = (TWOD12.hudBasicGroups ?? TWOD12.basicGroups).map(g => ({ label: g.label, lines: g.names.map(n => bLines.find(l => l.name === n)).filter(Boolean) })).filter(g => g.lines.length);
  basicGroups.forEach(g => g.lines.forEach(l => placed.add(l.id)));
  const restB = bLines.filter(l => !placed.has(l.id));
  if (restB.length) { const g = basicGroups.at(-1) ?? basicGroups[basicGroups.push({ label: "Other", lines: [] }) - 1]; g.lines = basicOrder([...g.lines, ...restB]); }
  // Pack 4: capability-driven Situational buttons (lowPosture -> Stand/Crawl, forcedMoveLock/heldInReach -> Break Free, shakeOff / bleed -> Shake Off)
  const statuses = actor.statuses ?? new Set();
  const activeFx = [...(actor.effects ?? [])].filter(e => !e.disabled);
  const pickBasic = k => list.find(a => a.bkey === k);
  const basicBtns = keys => {
    const btns = [];
    for (const k of keys) {
      const a = pickBasic(k); if (!a) continue;
      const it = actor.items.get(a.id)?.system ?? {};
      a.versions.forEach((v, i) => { const sq = /distance:(\d+)/.exec(it.versions?.[i]?.effects ?? "")?.[1]; btns.push({ label: `${a.name}${k === "crawl" && sq ? ` ${sq}` : ""} \u00b7 ${v.label}`, hud: "use", data: { item: a.id, ap: v.ap }, off: v.off && !v.used ? true : v.used, why: v.why, ol: k === "crawl" }); });   // v0.0.593 (G12 / P15 A): Stand and Break Free filled, the Crawls outlined
    }
    return btns;
  };
  const btnsOf = (a, ol = false) => {
    const it = actor.items.get(a.id)?.system ?? {};
    return a.versions.map((v, i) => { const sq = a.bkey === "crawl" ? /distance:(\d+)/.exec(it.versions?.[i]?.effects ?? "")?.[1] : null; return { label: `${a.name}${sq ? ` ${sq}` : ""} \u00b7 ${v.label}`, hud: "use", data: { item: a.id, ap: v.ap }, off: v.off && !v.used ? true : v.used, why: v.why, ol }; });
  };
  // v0.0.632 (I4 slice 1): the Situational tab from data: each "Offers" grant of an active Effect, Condition or passive gives its Action's buttons,
  // grouped by the causes; an offered Action the creature lacks shows off. The status fallback stays for a bare prone / grabbed / immobilized.
  const extras = [];
  let prone = null;
  const srcOf = i => i?._stats?.compendiumSource ?? i?.flags?.core?.sourceId ?? "";
  const findAct = o => list.find(a => { const i = actor.items.get(a.id); return (o.uuid && srcOf(i) === o.uuid); }) ?? list.find(a => String(a.name).toLowerCase() === o.key);
  let offers = [];
  try { offers = offersOf(actor).filter(o => o.key !== "shake off"); } catch (e) { offers = []; }
  const groups = new Map();
  for (const o of offers) {
    const ck = o.causes.map(c => c.name).join(" \u00b7 ");
    if (!groups.has(ck)) groups.set(ck, { lead: ck, tag: o.causes[0]?.kind ?? "Effect", offers: [] });
    groups.get(ck).offers.push(o);
  }
  const covered = new Set();
  for (const g of groups.values()) {
    const btns = [];
    g.offers.forEach((o, n) => {
      const a = findAct(o);
      if (a) { covered.add(a.bkey || a.name); btns.push(...btnsOf(a, n > 0)); }
      else btns.push({ label: o.name, hud: "", data: {}, off: true, why: `Doesn't have ${o.name}`, ol: n > 0 });
    });
    if (btns.length) extras.push({ lead: g.lead, tag: g.tag, text: "", btns });
  }
  const isLowPosture = hasCore(actor, "lowPosture");
  const isHeld = hasCore(actor, "heldInReach") || hasCore(actor, "forcedMoveLock");
  const labelForCore = (cores, fallback) => {
    const hit = activeFx.find(e => effectRules(e).some(r => r.ruleType === "coreBehavior" && cores.includes(r.behavior)));
    return hit ? String(hit.name ?? fallback).replace(/\s*\([^)]*\)\s*$/, "") : fallback;
  };
  if (isLowPosture && !covered.has("stand")) {
    const btns = basicBtns(["stand", "crawl", ...(isHeld && !covered.has("breakFree") ? ["breakFree"] : [])]);
    if (btns.length) prone = { lead: labelForCore(["lowPosture"], "Prone"), tag: "Move", text: "", btns };
  }
  if (!prone && isHeld && !covered.has("breakFree")) {
    const btns = basicBtns(["breakFree"]);
    const heldLead = labelForCore(["heldInReach", "forcedMoveLock"], statuses.has?.("grabbed") ? "Grabbed" : "Immobilized");
    if (btns.length) extras.push({ lead: heldLead, tag: "Move", text: "", btns });
  }
  if (!prone && extras.length && extras[0].btns.length) prone = extras.shift();
  // v0.0.597: a Lingering shows Shake Off in Situational
  try {
    const { shakeOffsOf, bleedText, lingeringTag } = await import("./condrules.mjs");
    const { lings, others } = shakeOffsOf(activeFx);
    if (lings.length) {
      const btns = basicBtns(["shakeOff"]);
      const lead = lings.length > 1 ? `Lingering ×${lings.length}` : "Lingering";
      // v0.0.613 (playtest 24, I3, mockup C): no question; each Lingering on its own line, the GM's ✕ ends it, the GM's Add (beside Shake Off) adds another
      const gm = !!game.user?.isGM;
      const rows = lings.map(({ b, id }) => ({ text: lingeringTag(b), x: gm ? { hud: "lingend", data: { effect: id }, label: `End ${bleedText(b)}` } : null }));
      if (gm) btns.push({ label: "Add", q: true, hud: "lingadd", aria: "Add another Lingering" });
      extras.push({ lead, tag: "Condition", text: "", rows, btns });
    }
    // v0.1.5: another Effect that says Shake Off ends it; the button once, on the Lingering's row when there is one
    for (const [i, o] of others.entries()) extras.push({ lead: o.name, tag: "Effect", text: "Shake Off can end it", btns: lings.length || i ? [] : basicBtns(["shakeOff"]) });
  } catch (e) { console.warn("twod12 | Lingering in the HUD", e); }
  try {
    if (actor.itemTypes.weapon?.length) {
      const { weaponWhere } = await import("./loadout.mjs");
      const unloaded = actor.itemTypes.weapon.filter(w => { const at = weaponWhere(w); return (at === "1h" || at === "2h") && !!w.system?.unloaded; });
      if (unloaded.length) {
        const btns = basicBtns(["reload"]);
        if (btns.length) extras.push({ lead: `Unloaded \u00b7 ${unloaded.map(w => w.name).join(", ")}`, tag: "Weapon", text: "", btns });
      }
    }
  } catch (e) { /* no loadout */ }
  // v0.0.939 (book, Chapter 10, Held Magic): the [Sustained] spells it holds, on its own turn
  try {
    if (cb?.c) { const { sustainRows } = await import("./sustain.mjs"); for (const r of sustainRows(actor, game.combat, cb.c, cb.ap)) extras.push({ lead: r.name, tag: "Sustained", text: `${r.left} round${r.left === 1 ? "" : "s"} left`, btns: [{ label: `Hold \u00b7 ${r.ap} AP`, hud: "sustain", data: { name: r.name, what: "hold" }, off: !!r.off, why: r.off }, { label: "End it", q: true, hud: "sustain", data: { name: r.name, what: "end" } }] }); }
  } catch (e) { console.warn("twod12 | Sustained in the HUD", e); }
  try { extras.push(...(await import("./held.mjs")).heldRows(actor, game.combat, cb?.c)); } catch (e) { console.warn("twod12 | Drag in the HUD", e); }   // v0.1.1: Dragging a creature it holds
  // v0.0.974 (Lucas: "Woven should have a mark on your token AND in the situational tab"): the [Woven] spell it holds, on every turn; End it on its own
  try {
    extras.push(...(await import("./sustain.mjs")).wovenRows(actor, game.combat, cb?.c));
  } catch (e) { console.warn("twod12 | Woven in the HUD", e); }
  // v0.0.512 (playtest 7): a Charge that reached a creature: its Basic Attack (1A) from the Charge's card, in the Situational tab
  let chargeSit = null, hiding = null;
  // v0.0.517 (Lucas: the Hiding entry, layout A, "default to all others"): to whom this creature hides, set or fixed by hand
  try {
    const H = await import("./hide.mjs"), map = actor.getFlag?.(F, "hide") ?? {}, selfTok = actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null;
    const names = Object.fromEntries((canvas.tokens?.placeables ?? []).map(t => [t.id, t.name]));
    const hidThisTurn = !!H.turnStamp() && actor.getFlag?.(F, "hidTurn") === H.turnStamp();
    hiding = H.hidingModel(map, { names, targets: [...(game.user?.targets ?? [])].map(t => ({ id: t.id, name: t.name })), hidThisTurn, selfId: selfTok?.id ?? "", pointed: actor.getFlag?.(F, "pointedOut") ?? {} });   // v0.0.530: Point Out's rows
    if (hiding) { let folded = []; try { folded = JSON.parse(localStorage.getItem("twod12.hideFold") ?? "[]"); } catch (e) { folded = []; } hiding.folded = folded.includes(actor.uuid); }   // v0.0.518: folded by this viewer
  } catch (e) { hiding = null; }
  // v0.0.532 (Lucas, playtest 11): the marks this creature placed (Judged, a Bound Ally) and the conditions with a source it gave (Provoked, Daunted,
  // Grabbed), each with a remove (marks.mjs)
  let placedMarks = null, carriedMarks = null;
  try {
    const MKS = await import("./marks.mjs"), inp = MKS.placedOf(actor);
    let folded = []; try { folded = JSON.parse(localStorage.getItem("twod12.markFold") ?? "[]"); } catch (e) { folded = []; }
    placedMarks = MKS.placedModel({ ...inp, folded: folded.includes(actor.uuid) });
    // v0.0.534 (Lucas on v0.0.533, pt-marks: "add the situational on the target of the mark as well 'Marked by'"): the mirror, on the creature that carries them
    carriedMarks = MKS.placedModel({ ...MKS.carriedOf(actor), dir: "on", folded: !folded.includes(`open:${actor.uuid}`) });   // v0.0.969 (Lucas): "Marked by" starts folded; the list keeps the ones opened
  } catch (e) { placedMarks = null; carriedMarks = null; }
  try {
    const cu = cb?.c?.getFlag?.(F, "chargeUse"), cmsg = cu?.messageId ? game.messages?.get?.(cu.messageId) : null;
    // v0.0.514 (Lucas on v0.0.513: "Charge from it needs to have the blinking as well and a cancel button"): an urgent entry (it pulses, as a Reaction does)
    // v0.0.592 (R8): its name opens its card
    const fa = cmsg?.getFlag?.(F, "action"), cu2 = fa?.actorUuid && fa?.itemId ? `${fa.actorUuid}.Item.${fa.itemId}` : "";
    if (cmsg) chargeSit = { pulse: true, lead: "Charge", leadHtml: cardLink("Charge", cu2), tag: "Strike", text: "", btns: [{ label: "Basic Attack", hud: "chargeuse", data: { msg: cmsg.id } }, { label: "Cancel", q: true, hud: "chargecancel", data: { msg: cmsg.id } }] };
  } catch (e) { /* no Charge waiting */ }
  let tiles = null;
  try { if (actor.itemTypes.weapon?.length) { const { handTiles } = await import("./pcsheet.mjs"); tiles = handTiles(actor.itemTypes.weapon, !!cb); } } catch (e) { tiles = null; }
  // Phase 5: Current Target Glance for the right pane (first targeted token, distance in squares, health tag, active conditions, cover)
  const targets = [...(game.user?.targets ?? [])].filter(t => t?.actor);
  let targetGlance = null;
  if (targets.length) {
    const idx = ((st.targetIdx % targets.length) + targets.length) % targets.length;
    const tt = targets[idx], ta = tt.actor, ts = ta.system ?? {};
    const th = await healthOf(ta);
    const pills = [], seenPills = new Set();
    const pushPill = (text, cls) => {
      const k = String(text ?? "").trim().toLowerCase();
      if (!k || seenPills.has(k)) return;
      seenPills.add(k);
      pills.push({ text, cls });
    };
    if (th.tag) {
      for (const part of String(th.tag.text ?? "").split(/\s*,\s*/)) pushPill(part, th.tag.cls === "down" ? "bane" : "vig");
    }
    const hs = (await import("./hide.mjs")).hideStateOf(actor.getFlag?.(F, "hide"), tt.id);   // v0.0.848: "*" read too
    if (hs) pushPill(hs === "unsensed" ? "Unsensed by Target" : "Hidden from Target", "ok");
    try {
      const { demoralizedTarget } = await import("./usage.mjs");
      if (demoralizedTarget(actor, tt.document?.uuid ?? ta.uuid)) pushPill("Immune to Demoralize", "bane");
    } catch (e) { /* no usage */ }
    for (const c of condsOf(ta, durationText).slice(0, 6)) pushPill(c.name, c.pol === "buff" ? "boon" : c.pol === "debuff" ? "bane" : "");
    let dist = "", cover = "";
    try {
      const selfTok = token ?? actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null;
      // v0.0.601 (playtest 21, Lucas: "shows the squares between you and the enemy, not the distance"; book, Chapter 3): the squares from one
      // creature to the other, not the one they stand on (adjacent is 1, even diagonally; every second diagonal 2; sizes and height counted),
      // the same count as the Range bands and the Reach (move.mjs squaresBetween); it was the gap between the tokens' corners
      if (selfTok && tt && globalThis.canvas?.grid) {
        const n = squaresBetween(selfTok, tt);
        if (Number.isFinite(n)) dist = `${n} sq`;   // v0.0.969 (Lucas): no "Out of reach" here: each Action's Distance is colored instead
        if (globalThis.canvas.grid.isSquare) {
          try {
            const { coverBetween } = await import("./cover.mjs");
            const cov = coverBetween(selfTok, tt);
            if (cov?.level > 0) cover = String(cov.label ?? "").replace(/\s+cover$/i, "");
          } catch (e) { /* no cover */ }
        }
      }
    } catch (e) { dist = ""; }
    const tCls = ta.itemTypes?.class?.[0], tSp = ta.itemTypes?.folk?.[0];
    const tSizeLabel = ts.size ? (SIZE_NAME[Number(ts.size)] ?? (String(ts.size).charAt(0).toUpperCase() + String(ts.size).slice(1))) : "";
    const tSub = ta.type === "npc" ? [rankLabel(ta), tSizeLabel].filter(Boolean).join(" · ") : [tSp?.name, tCls?.name, ts.level ?? 1].filter(Boolean).join(" ");
    targetGlance = {
      name: tt.name ?? ta.name,
      uuid: tt.document?.uuid ?? tt.id ?? "",
      img: tokenPic(tt) || tokenPic(ta.prototypeToken) || ta.img,
      sub: tSub,
      dist,
      pills,
      cover,
      extra: targets.length > 1 ? `+${targets.length - 1} more (${idx + 1}/${targets.length})` : ""
    };
  }
  const handsSummary = hands ? `${hands.text}${hands.note ? ` ${hands.note}` : ""}` : "";
  return {
    h3: true, basicGroups, conds, handsSummary, surge, meta,
    right: { rx: wait, rxs: myRxs, otherRx, grants, cancels, prone, extras, charge: chargeSit, hiding, placed: placedMarks, carried: carriedMarks, tiles, target: targetGlance, targetCount: targets.length, view: st.view, order: orderMode() === "tab" ? orderModel() : null, self: actor?.uuid ?? "", paneW: root?.querySelector(".hud-main .h3-side:not(.it-sside)")?.clientWidth || 298, orderAll: !!st.orderAll },
    npc, name: token?.name ?? actor.name, img: tokenPic(token) || tokenPic(actor.prototypeToken) || actor.img,
    sub: npc ? `${rankLabel(actor)}${s.cv ? ` · CV ${s.cv}` : ""}` : [sp?.name, cls?.name, s.level ?? 1].filter(Boolean).join(" "),
    bars: h.bars, guard: h.guard, tag: h.tag, rally: npc ? null : { left: nn(s.rallyLeft), max: nn(s.rallyMax) },
    marks: cb ? marksHtml(cb) : "", escN: e?.n ?? 0, escMax: e?.max ?? 0, defs, tabs, tab, cols, rxAlert: !!wait,
    side: { hands, conds, condLabel: npc ? "On it" : "On you", rx: wait, grants, cancels },
    folded: !myRxs.length && !!setting("hudFolded", false), cond: conds.map(c => `${c.name}${c.dur ? ` (${c.dur})` : ""}`).join(" · ")
  };
}
async function handsOf(actor) {
  try {
    const { weaponWhere } = await import("./loadout.mjs");
    const held = actor.itemTypes.weapon.map(w => ({ w, at: weaponWhere(w) })).filter(x => x.at === "2h" || x.at === "1h");
    if (!held.length) return { text: "empty", btn: "Draw" };
    return { text: held.map(x => x.w.name).join(", "), note: held.some(x => x.at === "2h") ? "(Both hands)" : "", btn: "Regrip" };
  } catch (e) { return null; }
}

/** A PC's category panel (or an NPC's "Checks"): the rows. */
async function panelRows(actor, cat) {
  const { list } = await actionsOf(actor);
  const act = a => ({ action: a });
  const inBasic = a => a.basic && a.bkey !== "basicWeaponAttack";
  if (cat === "actions") return list.filter(a => !inBasic(a) && !a.reaction && !a.escalation).sort((a, b) => a.minAp - b.minAp).map(act);
  if (cat === "basic") return basicOrder(list.filter(a => inBasic(a) && !a.reaction)).map(act);
  if (cat === "react") return list.filter(a => a.reaction && !a.escalation).map(act);
  if (cat === "esc") {
    const passives = actor.itemTypes.feature.filter(f => Number(f.system?.escalation) > 0).map(f => ({ text: f.name, sub: `Passive, Escalation ${f.system.escalation}${(Number(actor.system?.escalation) || 0) >= Number(f.system.escalation) ? "" : " (not yet)"}` }));
    return [...passives, ...list.filter(a => a.escalation).map(act)];
  }
  if (cat === "checks") return HUD_SAVES.flatMap(([key, label]) => [{ button: `${label} Check`, hud: "attr", data: { key }, sub: "" }, { button: `${label} Save`, hud: "attr", data: { key, save: "1" } }]);
  if (cat === "hands") {
    const { weaponWhere } = await import("./loadout.mjs");
    const where = { "2h": "in both hands", "1h": "in hand", worn: "worn", stowed: "stowed", dropped: "dropped" };
    return [...actor.itemTypes.weapon.map(w => { let at = ""; try { at = where[weaponWhere(w)] ?? weaponWhere(w); } catch (e) { /* unknown */ } return { button: w.name, hud: "open", data: { item: w.id }, sub: at }; }),
      ...actor.itemTypes.gear.map(g => ({ button: g.name, hud: "open", data: { item: g.id }, sub: "gear" })), { button: "The sheet's Hands", hud: "sheet", data: { tab: "items" }, cls: "out" }];
  }
  if (cat === "fx") return [...actor.effects].filter(e => !e.disabled).map(e => ({ button: e.name, hud: "effect", data: { effect: e.id } })).concat([{ button: "The Effects tab", hud: "sheet", data: { tab: "effects" }, cls: "out" }]);
  if (cat === "utility") return [{ button: "Sleep", hud: "rest", data: { k: "sleep" }, sub: "8 hours" }, { button: "Rest", hud: "rest", data: { k: "rest" }, sub: "24 h, safe place" }, { button: "Guard, Rally and the rest: the sheet", hud: "sheet", data: { tab: "actions" }, cls: "out" }];
  return [];
}
const CAT_TITLE = { actions: "Actions", basic: "Basic Actions", react: "Reactions", esc: "Escalation", hands: "Hands and Gear", checks: "Checks and Saves", fx: "Conditions and Effects", utility: "Utility" };

/* ------------------------------------------------------------------ drawing */
/** An NPC's rank as the book writes it ("Elite", not the key "elite"). */
const rankLabel = a => { const k = String(a?.system?.role ?? ""); try { return globalThis.CONFIG?.TWOD12?.npcRoles?.[k]?.label ?? (k.charAt(0).toUpperCase() + k.slice(1)); } catch (e) { return k; } };
function current() {
  const ctrl = globalThis.canvas?.tokens?.controlled ?? [];
  if (st.rx && !game.user.isGM && setting("rxHud", true)) { try { const d = fromUuidSync(st.rx.actorUuid); const actor = d?.documentName === "Actor" ? d : d?.actor; if (actor) return { actor, token: ctrl.find(t => t.actor === actor) ?? null }; } catch (e) { /* gone */ } }
  if (ctrl.length > 1) return { list: ctrl };
  if (ctrl.length === 1 && ctrl[0].actor) return { token: ctrl[0], actor: ctrl[0].actor };
  // v0.0.390: with nothing selected, the party strip (a player too)
  return {};
}
function ensureRoot() {
  if (root?.isConnected) return root;
  root = document.createElement("div");
  root.id = "twod12-hud";
  root.className = "twod12-hud";
  root.innerHTML = '<div class="hud-players"></div><div class="hud-main"></div><div class="hud-ask"></div><div class="hud-hot"></div>';
  // v0.0.379 (Lucas: "still not right placed"): the HUD is placed on the screen itself, from the scene controls' right edge to the sidebar's left
  // edge, not inside Foundry's middle column (whose width Foundry sets); measured again when the window, the sidebar or the controls change
  root.classList.add("floating");
  (document.getElementById("interface") ?? document.body).append(root);
  root.addEventListener("click", onClick);
  root.addEventListener("keydown", ev => {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const card = ev.target.closest?.('[data-hud="party"]');
    if (!card) return;
    ev.preventDefault();
    card.click();
  });
  // v0.0.382: a click anywhere outside the HUD (and its card) closes its panel and unlights its category
  document.addEventListener("pointerdown", ev => { if (root?.isConnected && !root.contains(ev.target) && !st.card?.contains(ev.target)) closePop(); }, true);
  root.addEventListener("contextmenu", onContext);
  // v0.0.588 (Lucas, playtest 19): drag an Action line onto another to put it before that one; saved for this user, this character and this tab
  const lineSel = '[data-hud="line"][data-item-id]';
  root.addEventListener("dragstart", ev => { const l = ev.target.closest?.(lineSel); if (!l?.dataset.itemId) return; ev.dataTransfer?.setData("text/twod12-hud", l.dataset.itemId); if (ev.dataTransfer) ev.dataTransfer.effectAllowed = "move"; });
  root.addEventListener("dragover", ev => { if (ev.target.closest?.(lineSel) && [...(ev.dataTransfer?.types ?? [])].includes("text/twod12-hud")) ev.preventDefault(); });
  root.addEventListener("drop", ev => {
    const to = ev.target.closest?.(lineSel), id = ev.dataTransfer?.getData("text/twod12-hud");
    if (!to || !id || id === to.dataset.itemId || !["act", "spell", "basic"].includes(st.tab)) return;
    ev.preventDefault();
    const actor = current().actor, key = orderKey(actor);
    if (!key) return;
    const shown = [...root.querySelectorAll(lineSel)].map(e => e.dataset.itemId).filter(Boolean);
    const all = foundry.utils.deepClone(setting("hudOrder", {}) ?? {});
    all[key] = { ...(all[key] ?? {}), [st.tab]: moveInOrder(shown, id, to.dataset.itemId) };
    game.settings.set(F, "hudOrder", all);
  });
  window.addEventListener("resize", () => trackPlace(200));
  try {
    let roRaf = 0;
    const ro = new ResizeObserver(() => {
      if (roRaf) return;
      roRaf = requestAnimationFrame(() => { roRaf = 0; trackPlace(320); });
    });
    for (const id of ["ui-right", "sidebar", "sidebar-content", "chat-notifications", "scene-controls", "ui-left"]) { const el = document.getElementById(id); if (el) ro.observe(el); }
  } catch (e) { /* no observer */ }
  return root;
}
/** Pure: the HUD's left, right and bottom offsets (px) from the edges it sits between. */
export function hudBox({ controlsRight = 0, sidebarLeft = 0, width = 0, hotbarTop = null, height = 0 } = {}) {
  const left = Math.round(Math.max(8, controlsRight + 10)), right = Math.round(Math.max(8, width - (sidebarLeft || width) + 10));
  const bottom = hotbarTop === null ? 6 : Math.round(Math.max(6, height - hotbarTop + 6));
  return { left, right, bottom };
}
let placeRaf = 0, placeUntil = 0, lastExpandedLeft = 0, holdRightUntil = 0;
function trackPlace(ms = 420, holdMs = 0) {
  if (holdMs > 0 && typeof performance !== "undefined") holdRightUntil = Math.max(holdRightUntil, performance.now() + holdMs);
  placeRoot();
  if (typeof requestAnimationFrame === "undefined") return;
  placeUntil = Math.max(placeUntil, performance.now() + ms);
  if (placeRaf) return;
  const step = now => {
    placeRoot();
    if (now < placeUntil) { placeRaf = requestAnimationFrame(step); }
    else { placeRaf = 0; fitNames(); }
  };
  placeRaf = requestAnimationFrame(step);
}
function placeRoot() {
  if (!root?.isConnected) return;
  // v0.0.380 (Lucas: "the left corner still not full, when opening the chat the right moves"): only what really sits in the bottom band of the
  // screen counts. Left: the scene controls only when their buttons reach down to the HUD (they stop high up, so the HUD starts at the left edge).
  // Right: the leftmost of the sidebar, its tabs and the chat's floating input when they reach the bottom band (Foundry's #ui-right box is not
  // where they are drawn).
  const W = window.innerWidth, H = window.innerHeight, band = H - 90;
  const vis = el => { const r = el?.getBoundingClientRect?.(); return r && r.width > 0 && r.height > 0 ? r : null; };
  const ctlBottom = Math.max(0, ...[...document.querySelectorAll("#scene-controls button, #scene-controls li")].map(vis).filter(Boolean).map(r => r.bottom));
  const ctl = vis(document.getElementById("scene-controls"));
  // v0.0.384 (Lucas: "the width still doesn't go all the way in fullscreen"): #chat-notifications is a wide, empty area beside the sidebar; only
  // what is drawn there counts (the sidebar and its tabs, the chat's input when it floats over the map)
  const sbContent = document.getElementById("sidebar-content");
  const sbExpanded = typeof globalThis.ui?.sidebar?.expanded === "boolean" ? globalThis.ui.sidebar.expanded : !!sbContent?.classList?.contains("expanded");
  const rightEls = ["sidebar", "sidebar-tabs", "sidebar-content", "chat-message", "chat-form"].map(id => document.getElementById(id)).concat([...document.querySelectorAll(".chat-form, #chat-notifications > *")]);
  const lefts = rightEls.map(vis).filter(r => r && r.bottom > band && r.top < H && r.left > W * 0.35).map(r => r.left);
  let sidebarLeft = lefts.length ? Math.min(...lefts) : W;
  // Guard against transient full-width flash during sidebar tab switch OR Chat-tab collapse (before #chat-notifications mounts)
  const holding = typeof performance !== "undefined" && performance.now() < holdRightUntil;
  if (sidebarLeft < W - 120) lastExpandedLeft = sidebarLeft;
  else if ((sbExpanded || holding) && lastExpandedLeft > W * 0.35 && lastExpandedLeft < W - 120) sidebarLeft = lastExpandedLeft;
  const hb = document.getElementById("hotbar"), hbOut = hb && !root.contains(hb) && hb.offsetParent ? hb.getBoundingClientRect() : null;
  const b = hudBox({ controlsRight: ctl && ctlBottom > band - 20 ? ctl.right : 0, sidebarLeft, width: W, hotbarTop: hbOut ? hbOut.top : null, height: H });
  Object.assign(root.style, { left: `${b.left}px`, right: `${b.right}px`, bottom: `${b.bottom}px` });
}
/** The hotbar into the HUD's right end (a setting), and back out when the setting is off (a reload puts it back exactly). */
function placeHotbar() {
  // v0.0.441 (D3): a creature's bar takes the macro bar at the bottom of its right column (one row of ten); the party strip at the HUD's end
  // v0.0.730 (Lucas: "Lets fix the hotbar"): the HUD's own bar (hudhotbar.mjs), drawn from Foundry's data; Foundry's element stays where
  // Foundry renders it, hidden while docked (body.twod12-hot-docked), so no redraw of Foundry's can leave the HUD with a bar without slots
  const inBar = root?.querySelector(".hud-main .h3-hot"), slot = inBar ?? root?.querySelector(".hud-hot");
  const on = !!setting("hudHotbar", true);
  document.body?.classList?.toggle("twod12-hot-docked", on && !!slot);
  if (!slot) return;
  if (!on) { root.classList.remove("with-hot", "hot-in-bar"); root.querySelector(".twod12-hotbar")?.remove(); return; }
  let bar = root.querySelector(".twod12-hotbar");
  if (!bar) { bar = document.createElement("div"); bar.className = "twod12-hotbar"; import("./hudhotbar.mjs").then(H => H.drawHudHotbar(bar)).catch(e => console.warn("twod12 | the HUD's hotbar", e)); }
  if (bar.parentElement !== slot) slot.append(bar);
  root.classList.add("with-hot"); root.classList.toggle("hot-in-bar", !!inBar);
}
/** Before the HUD's middle is drawn again, the macro bar goes back to its own slot (else it would be thrown away with the old HTML). */
function parkHotbar() { const hb = root?.querySelector(".twod12-hotbar"), park = root?.querySelector(".hud-hot"); if (hb && park && root?.querySelector(".hud-main")?.contains(hb)) park.append(hb); }
/** v0.0.378 (Lucas: "the collapsed pill over the HUD"): Foundry's players list sits above the HUD's left end (collapsed as Foundry keeps it, its own
 *  arrow opens it), which also frees the left column, so the HUD gets that width. Off with the HUD. */
function placePlayers() {
  const pl = document.getElementById("players"), slot = root?.querySelector(".hud-players");
  if (!pl || !slot) return;
  if (pl.parentElement !== slot) slot.append(pl);
}
// v0.0.725 (Lucas on v0.0.724: "you can remove the momentum pill. It isnt really necessary"): v0.0.718's Momentum pill above the HUD is gone
// (the GM still sets Momentum in the combat tracker before the combat, and on the party strip)
/* ------------------------------------------------------------------ v0.0.613 (playtest 24, I2; mockup pt24/hud, option B): Surge's change
 * The badge is drawn with the whole HUD, so its change is found here: the value against the last one drawn for the same creature. The
 * amount (several changes in the same moment summed) shows for SURGE_MS; a redraw in that time continues it where it was. */
export const SURGE_MS = 1900;
/** Pure: is a change still showing at `now`? */
export const surgeLive = (s, now = Date.now()) => !!s && !!s.d && s.at > 0 && now - s.at < SURGE_MS;
/** Pure: the next state after drawing `value` for `uuid` (null: no badge). A first drawing, another creature or no badge shows no change. */
export function surgeStep(prev, uuid, value, now = Date.now()) {
  const v = value === null || value === undefined ? null : Number(value) || 0;
  if (v === null || !prev || prev.uuid !== uuid || prev.value === null || prev.value === undefined) return { uuid, value: v, d: 0, at: 0 };
  if (v === prev.value) return prev;
  const d = v - prev.value + (surgeLive(prev, now) ? prev.d : 0);
  return d ? { uuid, value: v, d, at: now } : { uuid, value: v, d: 0, at: 0 };
}
/** Pure: the amount's words: "+2", "−1". */
export const surgeDelta = d => (d > 0 ? `+${d}` : `\u2212${Math.abs(d)}`);
let surgeSeen = null;
function paintSurge(main) {
  const el = main?.querySelector?.(".h3-surge");
  if (!el) return;
  const now = Date.now();
  if (!surgeLive(surgeSeen, now)) { el.classList.remove("go", "neg", "still"); return; }
  if (el.__twod12SurgeAt === surgeSeen.at) return;   // the same badge, already showing this change
  el.__twod12SurgeAt = surgeSeen.at;
  const fx = el.querySelector(".fx");
  if (fx) fx.textContent = surgeDelta(surgeSeen.d);
  let still = false;
  try { still = game.settings.get("twod12", "mapMotion") === false; } catch (e) { /* no setting */ }
  el.style.setProperty("--surge-t", `-${Math.max(0, now - surgeSeen.at)}ms`);
  el.classList.remove("go");
  void el.offsetWidth;   // a change that lands during the last one starts again
  el.classList.toggle("neg", surgeSeen.d < 0);
  el.classList.toggle("still", still);
  el.classList.add("go");
}
let drawing = false, again = false;
/** v0.0.406: the HUD's middle drawn only when its HTML changed (the same HTML again: no flash of the portrait and the lines). */
function setMain(main, html) { if (main.__twod12Html === html && main.childElementCount) return false; parkHotbar(); const at = orderPlace(main); main.innerHTML = html; main.__twod12Html = html; placeHotbar(); orderPlace(main, at); return true; }
/** v0.0.966: the Order tab's list keeps its place through a redraw, until another creature stands first (a new turn starts at the top). */
export function orderPlace(main, at) {
  const l = main.querySelector?.(".h3-p-init .it-list");
  if (at && l && l.dataset.first === at.first) l.scrollTop = at.top;
  return l ? { first: l.dataset.first, top: l.scrollTop } : null;
}
let waitingSince = 0;
/** Pure (v0.0.998): how long a redraw waits: 150 ms after the last change, never more than 300 ms after the first one (a new turn writes many). */
export const redrawIn = (since, now) => Math.max(0, Math.min(150, since + 300 - now));
export function renderHud() {
  if (typeof document === "undefined") return;
  clearTimeout(timer);
  const now = Date.now(); if (!waitingSince) waitingSince = now;
  // v0.0.406 (Lucas: "Applying some conditions makes the HUD flicker, like Unconscious"): a condition updates the actor, its Effect and the token one
  // after the other; the redraws are gathered (150 ms), one at a time, and a redraw that changes nothing leaves the HUD as it is
  timer = setTimeout(() => { waitingSince = 0; if (drawing) { again = true; return; } drawing = true; drawHud().catch(e => console.warn("twod12 | HUD", e)).finally(() => { drawing = false; glanceMoved(); marksOfRx(); if (again) { again = false; renderHud(); } }); }, redrawIn(waitingSince, now));
}
/** v0.0.995: the creatures the HUD's waiting Reaction can be used for, marked on the map; a click there presses the row. */
function marksOfRx() {
  const rowAt = (rx, n) => root?.querySelector(`.rxp button[data-msg="${rx.msg}"][data-row="${rx.row}"][data-pick="${n}"]`) ?? null;
  const rx = root && !root.hidden ? pickAsked([...st.rxs.values()].flat(), st.actorUuid) : null, on = rx && rowAt(rx, rx.opts.findIndex(o => !o.why)) ? rx : null;
  syncPicks(on, n => rowAt(on, n)?.click(), n => on.opts.forEach((o, k) => rowAt(on, k)?.classList.toggle("hover", k === n)));
  if (on) for (const b of root.querySelectorAll(".rxp button[data-pick]")) { b.onmouseenter = () => hotPick(Number(b.dataset.pick)); b.onmouseleave = () => hotPick(-1); }
}
function renderHudNow() {
  if (typeof document === "undefined") return;
  clearTimeout(timer); waitingSince = 0;
  if (drawing) { again = true; return; }
  drawing = true;
  drawHud().catch(e => console.warn("twod12 | HUD", e)).finally(() => { drawing = false; glanceMoved(); marksOfRx(); if (again) { again = false; renderHud(); } });
}
async function drawHud() {
  const show = setting("hudShow", true);
  if (!show) { if (root) root.hidden = true; document.body?.classList?.remove("twod12-hot-docked"); return; }   // v0.0.730: no HUD, Foundry's own bar shows
  ensureRoot(); root.hidden = false; placeHotbar(); placePlayers(); placeRoot();
  const main = root.querySelector(".hud-main"), cur = current();
  // v0.0.616 (Lucas, checklist v0.0.615 surge-change: "after clicking on the + or -, the surge window closes, it should be kept open"): the
  // change redraws the HUD; the Surge editor open for this creature is opened again on the new bar
  // v0.0.617 (checklist v0.0.616: "the window still kinda flickers a bit"): the same editor is kept (taken out, put back), not closed and opened again
  const surgeWas = root.querySelector(".h3-surgepop") ? st.actorUuid : "", surgeKept = surgeWas && surgeWas === current().actor?.uuid ? root.querySelector(".h3-surgepop") : null;
  closePop({ keepOpen: true, except: surgeKept });   // v0.0.618 ("Still flickers a bit"): it stays on screen during the redraw (it was taken out across the awaits)
  // v0.0.421 (the audit; Lucas, playtest 5, D5: "accepting a Reaction makes the HUD jump"): the classes that size the HUD (the bar's fixed 150 px)
  // change in the same step as its new content, after the data is ready; they were taken off before the awaits, and for that moment the HUD
  // took its natural height (the jump). v0.0.418's min-height (measured in that moment) is gone.
  const shape = (...on) => { root.classList.remove("is-npc", "is-bar", "is-strip", "is-folded"); root.classList.add(...on); };
  // v0.0.390: several tokens selected, or nothing (the party strip): small cards
  if (cur.list || !cur.actor) {
    st.actorUuid = "";
    const waiting = [...main.querySelectorAll(".hb-ask > .twod12-linebar")];
    const mid = root.querySelector(".hud-ask");
    const order = orderMode() === "tab" ? orderModel() : null, party = setting("hudParty", true);   // v0.0.941: the Order pane, with or without the party cards
    if (!cur.list && !party && !order) {
      shape();
      setMain(main, emptyHudHtml(game.user.isGM ? "No token selected." : "No character: select your token."));
      for (const w of waiting) { mid?.append(w); w.classList.add("in-hud", "in-side"); }
      hudAsking();
      return;
    }
    const pairs = cur.list ? cur.list.filter(t => t.actor).map(t => [t.actor, t]) : !party ? [] : partyActors().map(a => [a, (globalThis.canvas?.tokens?.placeables ?? []).find(t => t.actor?.id === a.id) ?? null]);
    const cards = await Promise.all(pairs.map(([a, t]) => partyCard(a, t)));
    // v0.0.407 (Stage 0 in Foundry; Lucas: "Momentum still doesn't show in the strip"): the party's number, 0 to 4, always at the strip's left
    let momentum = "";
    try { const { momentumNow } = await import("./escalation.mjs"); momentum = !cur.list ? String(momentumNow()) : ""; } catch (e) { momentum = ""; }
    const waitingNow = [...new Set([...waiting, ...main.querySelectorAll(".hb-ask > .twod12-linebar")])];
    shape("is-strip");
    // v0.0.941 (the Order tab, I8 A): with no token selected the Order pane sits at the right of the party cards
    if (setMain(main, partyStripHtml({ cards, momentum, side: order ? rightHtml({ order, view: "init", strip: true }) : "" }))) bindOrder(main);
    for (const w of waitingNow) { mid?.append(w); w.classList.add("in-hud", "in-side"); }
    hudAsking();
    st.cards = new Map(pairs.map(([a, t], k) => [cards[k].key, { actor: a, token: t }]));
    return;
  }
  if (cur.actor.uuid !== st.actorUuid) { st.open = ""; st.tab = "act"; st.tabChosen = false; st.sitWas = false; st.sitKey = ""; st.view = st.rview === "init" ? "init" : "main"; st.actorUuid = cur.actor.uuid; }
  const m = await barModel(cur.actor, cur.token);
  // v0.0.441: every question waiting (a Setup's movement and a pick bar can both be up); v0.0.474 (Lucas, checklist v0.0.473: "the situational tab
  // is empty"): one waiting in the HUD's middle (asked with no creature selected) comes along too, into this creature's Situational tab
  // v0.0.592 (G6 / P16 A): the squad's question (.ask-mid) stays in the middle, whatever creature is selected
  const fromMiddle = [...(root.querySelectorAll(".hud-ask > .twod12-linebar:not(.ask-mid)") ?? [])];
  const waiting = [...main.querySelectorAll(".hb-ask > .twod12-linebar"), ...fromMiddle];
  shape("is-bar", ...(m.npc ? ["is-npc"] : []), ...(m.folded ? ["is-folded"] : []));
  if (setMain(main, tokenBarHtml(m))) bindOrder(main);
  surgeSeen = surgeStep(surgeSeen, cur.actor.uuid, m.surge ? m.surge.value : null);
  paintSurge(main);
  if (st.escActor === cur.actor.uuid && m.escN > (st.escLast ?? 0)) {
    const pips = main.querySelectorAll(".hm-esc i.on");
    pips[pips.length - 1]?.classList.add("esc-up");
  }
  st.escActor = cur.actor.uuid;
  st.escLast = m.escN ?? 0;
  const slot = main.querySelector(".hb-bar-wrap:not(.folded) .hb-ask") ?? root.querySelector(".hud-ask");
  const inSide = !!slot?.classList?.contains("hb-ask");
  for (const w of waiting) { slot?.append(w); w.classList.add("in-hud"); w.classList.toggle("in-side", inSide); }
  fitNames(main);
  hudAsking();
  if (surgeKept && surgeWas === cur.actor.uuid) {
    const sb = main.querySelector(".h3-surge");
    if (!sb) surgeKept.remove();
    else { sb.setAttribute("aria-expanded", "true"); const r = sb.getBoundingClientRect(), h = root.getBoundingClientRect(); surgeKept.style.bottom = `${Math.round(h.bottom - r.top + 6)}px`; }
  }
  // v0.0.441 (D3): the hotbar is in the bar's right column (placeHotbar, from setMain); v0.0.446: its Macros tab
}

/**
 * v0.0.395 (Lucas: "Remove the AP buttons. Make it so the font resizes to fit the whole name. Hovering over the action reduces the opacity and
 * shows the AP buttons"): each line's name shrinks (to 0.6rem at the least) until it fits its column; the ellipsis only below that.
 */
export function fitNames(el = root) {
  for (const b of el?.querySelectorAll?.(".hb-ln > b") ?? []) {
    b.style.fontSize = "";
    let size = parseFloat(getComputedStyle(b).fontSize) || 13;
    const min = 9.5;
    b.classList.remove("wrap");
    while (b.scrollWidth > b.clientWidth + 0.5 && size > min) { size = Math.max(min, size - 0.5); b.style.fontSize = `${size}px`; }
    if (b.scrollWidth > b.clientWidth + 0.5) b.classList.add("wrap");   // v0.0.396: still too long at the smallest size: two lines
  }
}
let fitTimer;
if (typeof window !== "undefined") window.addEventListener?.("resize", () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => fitNames(), 120); });

/* ------------------------------------------------------------------ panels, the card, the menu */
const POP_SEL = ".hud-pop, .hud-menu, .hud-hmenu, .h3-condpop, .h3-surgepop, .twod12-sbpop";
function syncPopClass() {
  root?.classList.toggle("has-pop", !!root?.querySelector(POP_SEL));
}
if (typeof document !== "undefined" && !globalThis.__twod12HudEsc) {
  globalThis.__twod12HudEsc = true;
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Escape") return;
    const hasPop = !!root?.querySelector(POP_SEL);
    if (!st.card && !hasPop) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    closePop({ keepOpen: true });
  }, true);
}
function closePop({ keepOpen = false, except = null } = {}) {
  root?.querySelectorAll(POP_SEL).forEach(x => { if (x !== except) x.remove(); });
  root?.querySelectorAll("[data-hud='statpop'][aria-expanded='true']").forEach(x => x.setAttribute("aria-expanded", "false"));
  root?.querySelectorAll(".h3-cmore[aria-expanded='true'], .h3-surge[aria-expanded='true']").forEach(x => x.setAttribute("aria-expanded", "false"));
  root?.querySelectorAll(".h3-hbtn.on").forEach(x => x.classList.remove("on"));
  st.card?.remove(); st.card = null;
  syncPopClass();
  // v0.0.382 (Lucas: "the button is still colored, so I have to click twice"): a closed panel's category is not lit any more
  if (!keepOpen && st.open) { st.open = ""; root?.querySelectorAll(".cat.on").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); }); }
}
async function openPanel(cat, ids = null) {
  const cur = current(); if (!cur.actor) return;
  closePop({ keepOpen: true });
  let rows;
  if (ids) { const { list } = await actionsOf(cur.actor); rows = list.filter(a => ids.includes(a.id)).map(a => ({ action: a })); }
  else rows = await panelRows(cur.actor, cat);
  const wrap = document.createElement("div");
  wrap.innerHTML = hudPanelHtml(ids ? "More" : CAT_TITLE[cat] ?? cat, rows);
  const pop = wrap.firstElementChild;
  root.append(pop);
  syncPopClass();
  const anchor = root.querySelector(ids ? ".hud-more:not([hidden])" : `[data-cat="${cat}"]`);
  if (anchor) { const r = anchor.getBoundingClientRect(), h = root.getBoundingClientRect(); pop.style.left = `${Math.max(0, Math.min(r.left - h.left, h.width - 320))}px`; }
}
async function showCard(actor, item, at) {
  try { return await showCardNow(actor, item, at); } catch (e) { console.warn("twod12 | HUD: the Action card", e); ui.notifications?.warn(`${item.name}: the card could not be drawn (see the console).`); }
}
async function showCardNow(actor, item, at) {
  closePop();
  const { buildActionCard, buildFeatureCard } = await import("./actioncard.mjs");
  const div = document.createElement("div");
  div.className = "twod12-hudcard";
  div.innerHTML = `<button type="button" class="hc-x" aria-label="Close the card">&times;</button>${item.type === "action" ? await buildActionCard(item, { actor, ranks: true }) : await buildFeatureCard(item, { actor })}`;   // v0.0.881: a Feature's or Talent's card
  document.body.append(div);
  const r = at.getBoundingClientRect();
  div.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - div.offsetWidth - 8))}px`;
  div.style.bottom = `${Math.max(8, window.innerHeight - r.top + 8)}px`;
  st.card = div; st.cardId = item.id;
  div.addEventListener("click", ev => {
    if (ev.target.closest(".hc-x")) { ev.preventDefault(); return closePop({ keepOpen: true }); }
    const b = ev.target.closest("[data-action='useVersion'][data-ap]");
    if (b && !b.disabled) { ev.preventDefault(); closePop(); use(actor, item, Number(b.dataset.ap), ev.shiftKey, b.dataset.mode); }   // v0.0.409: an Art's Mode button
  });
  // v0.0.385 (Lucas: "clicking the action again should close the card, not blink it"): a press on this Action's name is left to the click, which closes it
  const sameName = ev => !!ev.target.closest?.(`.ha[data-item-id="${item.id}"] [data-hud="card"], .hb-ln[data-item-id="${item.id}"], .h3-bl[data-item-id="${item.id}"]`);
  setTimeout(() => document.addEventListener("pointerdown", function away(ev) { if (!div.isConnected) { document.removeEventListener("pointerdown", away, true); return; } if (sameName(ev)) return; if (!div.contains(ev.target)) { div.remove(); if (st.card === div) st.card = null; document.removeEventListener("pointerdown", away, true); } }, true), 0);
}
/**
 * v0.0.444 (group 2; Lucas: "When clicking in the weapon in the token hud, open the window above it, like a 'reversed dropdown' menu, instead of
 * all the way to the left. There it should show the weapons you can change it to or if you want to hold with 2h"): the hand tile's menu, opening
 * upward from the tile and kept on the screen (pcsheet.mjs handMenuModel; a row that can't be done now is struck, its reason under it).
 */
async function handMenu(actor, tile) {
  const already = tile.classList.contains("on");
  closePop({ keepOpen: true });
  root?.querySelectorAll(".h3-hbtn.on").forEach(x => x.classList.remove("on"));
  if (already) return;
  const P = await import("./pcsheet.mjs"), cb = await combatOf(actor);
  const weapons = actor.itemTypes?.weapon ?? [];
  const m = P.handMenuModel(weapons, tile.dataset.hand, { inCombat: !!cb, ap: cb ? cb.ap : 99 });
  const { esc } = await import("./util.mjs");
  const rowHtml = r => `<button type="button" class="hm-row${r.off ? " off" : ""}"${r.key && !r.off ? ` data-k="${esc(r.key)}"` : " disabled"}><span class="hm-l">${esc(r.label)}${r.off && r.why ? `<small>${esc(r.why)}</small>` : ""}</span><span class="hm-c">${esc(r.act)} <b>${esc(r.cost)}</b></span></button>`;
  const div = document.createElement("div");
  div.className = "hud-hmenu"; div.setAttribute("role", "menu");
  div.innerHTML = `<div class="hm-h"><b>${esc(m.title)}</b> <small>${esc(m.sub)}</small>${m.warn ? `<span class="hm-w">${esc(m.warn)}</span>` : ""}</div>${m.props?.length ? `<div class="hm-p">${m.props.map(p => `<a role="button" tabindex="0" data-cc-book="${esc(p.ref)}">${esc(p.word)}</a>`).join("")}</div>` : ""}${m.groups.map(g => `<div class="hm-g">${g.map(rowHtml).join("")}</div>`).join("")}`;
  root.append(div);
  syncPopClass();
  tile.classList.add("on");
  const r = tile.getBoundingClientRect(), h = root.getBoundingClientRect();
  div.style.bottom = `${Math.round(h.bottom - r.top + 4)}px`;
  div.style.left = `${Math.round(Math.max(0, Math.min(r.left - h.left, h.width - div.offsetWidth)))}px`;
  div.querySelector("button[data-k]")?.focus({ preventScroll: true });
  const close = () => { div.remove(); tile.classList.remove("on"); syncPopClass(); document.removeEventListener("pointerdown", away, true); };
  const away = e => { if (!div.isConnected) { tile.classList.remove("on"); syncPopClass(); document.removeEventListener("pointerdown", away, true); return; } if (!div.contains(e.target) && !tile.contains(e.target)) close(); };
  document.addEventListener("pointerdown", away, true);
  div.addEventListener("keydown", e => { if (e.key === "Escape") { close(); tile.focus(); } });
  div.addEventListener("click", async e => {
    const k = e.target.closest("button[data-k]")?.dataset.k;
    if (!k) return;
    close();
    if (!(actor.isOwner || game.user.isGM)) return;
    const { spendAP } = await import("./combat.mjs"), L = await import("./hands.mjs"), { sysLine } = await import("./sysmsg.mjs");
    await P.applyHandPick(actor, actor.itemTypes?.weapon ?? [], k, { spendAP, applyRegrip: L.applyRegrip, applyRelease: L.applyRelease, sysLine });
  });
}

/** Open the active conditions & effects popover upward from the +N button in the HUD identity column. */
async function openCondPop(actor, btn) {
  const already = btn.getAttribute("aria-expanded") === "true";
  closePop({ keepOpen: true });
  if (already) return;
  const { durationText } = await import("./sheet-common.mjs");
  const conds = condsOf(actor, durationText);
  if (!conds.length) return;
  const wrap = document.createElement("div");
  wrap.innerHTML = condPopHtml(conds);
  const pop = wrap.firstElementChild;
  pop.tabIndex = -1;
  root.append(pop);
  syncPopClass();
  btn.setAttribute("aria-expanded", "true");
  const r = btn.getBoundingClientRect(), h = root.getBoundingClientRect();
  pop.style.bottom = `${Math.round(h.bottom - r.top + 4)}px`;
  pop.style.left = `${Math.round(Math.max(4, Math.min(r.left - h.left, h.width - pop.offsetWidth - 4)))}px`;
  pop.focus({ preventScroll: true });
  const close = () => { pop.remove(); btn.setAttribute("aria-expanded", "false"); syncPopClass(); document.removeEventListener("pointerdown", away, true); };
  const away = e => { if (!pop.isConnected) { btn.setAttribute("aria-expanded", "false"); syncPopClass(); document.removeEventListener("pointerdown", away, true); return; } if (!pop.contains(e.target) && !btn.contains(e.target)) close(); };
  document.addEventListener("pointerdown", away, true);
  pop.addEventListener("keydown", e => { if (e.key === "Escape") { close(); btn.focus(); } });
}
/** v0.0.724 (Option A): upward click-to-see breakdown popover for AD, WD, Speed, and Steadiness on the Token HUD. */
async function openStatPop(actor, btn) {
  const already = btn.getAttribute("aria-expanded") === "true";
  closePop({ keepOpen: true });
  if (already) return;
  const key = String(btn.dataset.stat ?? "");
  const { statBreakdowns, statBreakdownPopHtml } = await import("./statbreak.mjs");
  const bd = statBreakdowns(actor)[key];
  if (!bd) return;
  const wrap = document.createElement("div");
  wrap.innerHTML = statBreakdownPopHtml(bd);
  const pop = wrap.firstElementChild;
  pop.tabIndex = -1;
  root.append(pop);
  syncPopClass();
  btn.setAttribute("aria-expanded", "true");
  const r = btn.getBoundingClientRect(), h = root.getBoundingClientRect();
  pop.style.bottom = `${Math.round(h.bottom - r.top + 6)}px`;
  pop.style.left = `${Math.round(Math.max(4, Math.min(r.left - h.left, h.width - pop.offsetWidth - 4)))}px`;
  pop.focus({ preventScroll: true });
  const close = () => { pop.remove(); btn.setAttribute("aria-expanded", "false"); syncPopClass(); document.removeEventListener("pointerdown", away, true); };
  const away = e => { if (!pop.isConnected) { btn.setAttribute("aria-expanded", "false"); syncPopClass(); document.removeEventListener("pointerdown", away, true); return; } if (!pop.contains(e.target) && !btn.contains(e.target)) close(); };
  document.addEventListener("pointerdown", away, true);
  pop.addEventListener("keydown", e => { if (e.key === "Escape") { close(); btn.focus(); } });
}
/** v0.0.606 (playtest 23): upward Surge editor & change log popover from the .h3-surge badge. */
async function openSurgePop(actor, btn) {
  const already = btn.getAttribute("aria-expanded") === "true";
  closePop({ keepOpen: true });
  if (already) return;
  const canEdit = !!actor?.isOwner || !!game.user?.isGM;
  const draw = () => surgePopHtml({ value: nn(actor.system?.surge ?? 0), log: actor.getFlag?.(F, "surgeLog") ?? [], canEdit });
  const wrap = document.createElement("div");
  wrap.innerHTML = draw();
  const pop = wrap.firstElementChild;
  pop.tabIndex = -1;
  root.append(pop);
  syncPopClass();
  btn.setAttribute("aria-expanded", "true");
  const r = btn.getBoundingClientRect(), h = root.getBoundingClientRect();
  pop.style.bottom = `${Math.round(h.bottom - r.top + 6)}px`;
  pop.style.left = `${Math.round(Math.max(4, Math.min(r.left - h.left, h.width - pop.offsetWidth - 4)))}px`;
  pop.focus({ preventScroll: true });
  const close = () => { pop.remove(); btn.setAttribute("aria-expanded", "false"); syncPopClass(); document.removeEventListener("pointerdown", away, true); };
  const away = e => { if (!pop.isConnected) { btn.setAttribute("aria-expanded", "false"); syncPopClass(); document.removeEventListener("pointerdown", away, true); return; } if (!pop.contains(e.target) && !btn.contains(e.target)) close(); };
  document.addEventListener("pointerdown", away, true);
  pop.addEventListener("keydown", e => { if (e.key === "Escape") { close(); btn.focus(); } });
  const apply = async (next, why = "Manual edit") => {
    const { setSurgeValue } = await import("./escalation.mjs");
    await setSurgeValue(actor, next, why);
    if (!pop.isConnected) return;
    const tmp = document.createElement("div");
    tmp.innerHTML = draw();
    pop.innerHTML = tmp.firstElementChild.innerHTML;
  };
  pop.addEventListener("click", ev => {
    const b = ev.target.closest("[data-surge-act]");
    if (!b || !canEdit) return;
    ev.stopPropagation();
    const cur = nn(actor.system?.surge ?? 0);
    if (b.dataset.surgeAct === "inc") apply(cur + 1, "Manual edit");
    else if (b.dataset.surgeAct === "dec") apply(cur - 1, "Manual edit");
    else if (b.dataset.surgeAct === "rst") apply(0, "Manual reset");
  });
  pop.addEventListener("change", ev => {
    const inp = ev.target.closest("[data-surge-input]");
    if (!inp || !canEdit) return;
    apply(parseInt(inp.value, 10) || 0, "Manual edit");
  });
}

/** v0.0.381 (Lucas): right-click on a PC's Version stamp pins it to (or unpins it from) the Quick row, at once. */
async function toggleQuick(actor, item, ap) {
  const k = `${item.id}:${ap}`, next = quickKeys(actor);
  if (next.has(k)) next.delete(k); else next.add(k);
  await actor.setFlag(F, "hudQuick", [...next]);
}

/* ------------------------------------------------------------------ clicks */
async function use(actor, item, ap, shift, mode = "") {
  const { useAction } = await import("./actions.mjs");
  const skip = !!setting("hudSkipDialog", false) !== !!shift;
  return useAction(actor, item, { rdState: { ap }, skipDialog: skip, ...(mode ? { mode } : {}) });
}
/** v0.0.407: the GM changes the party's Momentum from the party strip (left-click +1, right-click -1). */
async function momentumClick(ev, d) {
  if (!game.user.isGM || !ev.target.closest?.("[data-hud-mom]")) return false;
  ev.preventDefault();
  const { momentumNow, setMomentum } = await import("./escalation.mjs");
  await setMomentum(momentumNow() + d, "set by the GM");
  return true;
}
async function onClick(ev) {
  if (await momentumClick(ev, 1)) return;
  const b = ev.target.closest("[data-hud]");
  if (!b || b.disabled) return;
  const cur = current(), actor = cur.actor, kind = b.dataset.hud;
  if (kind === "pick") { const t = canvas.tokens.get(b.dataset.token); t?.control({ releaseOthers: true }); return; }
  if (kind === "pickactor") {
    const uuid = b.dataset.actor;
    const t = (canvas.tokens?.placeables ?? []).find(x => x.actor?.uuid === uuid || x.document?.uuid === uuid);
    if (t) { t.control({ releaseOthers: true }); try { canvas.animatePan?.({ x: t.center.x, y: t.center.y, duration: 220 }); } catch (e) { /* no pan */ } }
    return;
  }
  // v0.0.390 (PACK HUD2)
  if (kind === "party") { const c = st.cards?.get(b.dataset.key); if (!c) return; if (ev.detail >= 2) return c.actor.sheet?.render(true); if (c.token) return c.token.control({ releaseOthers: true }); if (!game.user.isGM && c.actor.isOwner) return c.actor.sheet?.render(true); return; }
  if (kind === "fold") { await game.settings.set(F, "hudFolded", !setting("hudFolded", false)); return; }
  if (kind === "rtab") { st.view = ["sit", "tgt", "init"].includes(b.dataset.rtab) ? b.dataset.rtab : "tgt"; st.rview = st.view; return syncSide(); }
  // v0.0.941: the Order tab: a creature's row (a double click opens its sheet), a button of the strip's, "+N more"
  if (kind === "orderpick") return CAR?.orderClick("row", b.dataset.id, { swapok: b.classList.contains("swapok"), shiftKey: ev.shiftKey, dbl: ev.detail >= 2 });
  if (kind === "ordertc") return CAR?.orderClick("tc", b.dataset.tc);
  if (kind === "nexttarget") { st.targetIdx = (st.targetIdx || 0) + 1; return renderHudNow(); }
  if (kind === "cleartarget") { st.targetIdx = 0; try { if (canvas.tokens?.setTargets) canvas.tokens.setTargets([]); else for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); } catch (e) { /* no canvas */ } return renderHudNow(); }   // v0.1.25: Foundry 14 has no User#updateTokenTargets
  if (kind === "tab") { st.tab = b.dataset.tab; st.tabChosen = true; return renderHudNow(); }
  if (kind === "rx") {
    const msg = game.messages.get(b.dataset.msg); if (!msg) return;
    const row = Number(b.dataset.row);
    const list = st.rxs.get(msg.id)?.filter(x => x.row !== row) ?? [];
    if (list.length) st.rxs.set(msg.id, list); else st.rxs.delete(msg.id);
    syncRxHead();
    const { rxClick } = await import("./moment.mjs");
    await rxClick(msg, { dataset: { twod12: b.dataset.k, row: b.dataset.row, ...(b.dataset.pick !== undefined ? { pick: b.dataset.pick } : {}) }, tagName: "DIV" });
    return renderHud();
  }
  if (kind === "close") return closePop();
  if (!actor) return;
  const item = actor.items.get(b.closest("[data-item-id]")?.dataset.itemId ?? b.dataset.item ?? "");
  if (kind === "use" && item) { closePop(); return use(actor, item, Number(b.dataset.ap) || 0, ev.shiftKey); }
  if (kind === "feat" && item) { if (st.cardId === item.id && st.card?.isConnected) return closePop({ keepOpen: true }); return showCard(actor, item, b); }   // v0.0.881: the Features tab
  if (kind === "offer" && item) { if (!(actor.isOwner || game.user.isGM)) return; closePop(); return openOffer(actor, item, b.closest(".hb-ln") ?? b, current().token ?? null); }   // v0.0.993
  if (kind === "line" && item && !ev.target.closest(".hb-st")) { const vs0 = (await actionsOf(actor)).list.find(x => x.id === item.id)?.versions ?? [], first = vs0.find(v => !v.off) ?? vs0.find(v => !v.lock); /* v0.0.453: a spent one too (the dialog warns) */ if (first) { closePop(); return use(actor, item, Number(first.ap) || 0, ev.shiftKey); } return; }
  if (kind === "hidefold") {   // v0.0.518: the Hiding entry folded to its title (or unfolded), for this viewer only
    let folded = []; try { folded = JSON.parse(localStorage.getItem("twod12.hideFold") ?? "[]"); } catch (e) { folded = []; }
    folded = folded.includes(actor.uuid) ? folded.filter(u => u !== actor.uuid) : [...folded, actor.uuid];
    try { localStorage.setItem("twod12.hideFold", JSON.stringify(folded.slice(-50))); } catch (e) { /* no storage */ }
    return renderHud();
  }
  if (kind === "markfold") {   // v0.0.532: the Marks entry folded to its title, for this viewer only (v0.0.534: "Marked by" on its own, "on:<uuid>")
    let folded = []; try { folded = JSON.parse(localStorage.getItem("twod12.markFold") ?? "[]"); } catch (e) { folded = []; }
    const fk = b.dataset.dir === "on" ? `open:${actor.uuid}` : actor.uuid;
    folded = folded.includes(fk) ? folded.filter(u => u !== fk) : [...folded, fk];
    try { localStorage.setItem("twod12.markFold", JSON.stringify(folded.slice(-50))); } catch (e) { /* no storage */ }
    return renderHud();
  }
  // v0.0.613 (playtest 24, I3): the Lingering entry's GM controls: end one, add another (the condition's own palette path, which asks the values)
  if (kind === "lingend") { if (game.user.isGM) { try { await actor.effects.get(b.dataset.effect)?.delete(); } catch (e) { console.warn("twod12 | ending a Lingering", e); } } return renderHud(); }
  if (kind === "lingadd") { if (game.user.isGM) { try { await actor.toggleStatusEffect("lingering", { active: true, twod12Add: true }); } catch (e) { console.warn("twod12 | adding a Lingering", e); } } return renderHud(); }
  if (kind === "markrm") { const MKS = await import("./marks.mjs"); await MKS.removeMark(actor, b.dataset.mk ?? ""); return renderHud(); }   // v0.0.532
  if (kind === "pointrm") { const H = await import("./hide.mjs"); await H.removePointedOut(actor, [b.dataset.obs]); return renderHud(); }   // v0.0.530 (ox-pointout)
  if (kind === "hideflip" || kind === "hiderm" || kind === "hideadd") {   // v0.0.517: the Hiding entry's buttons
    const H = await import("./hide.mjs");
    if (kind === "hideflip") await H.setHideByHand(actor, [b.dataset.obs], H.flipState(b.dataset.state));
    else if (kind === "hiderm") await H.setHideByHand(actor, [b.dataset.obs], b.dataset.back === "all" ? "all" : "");   // v0.0.848: a "found" row goes back to "*"
    else await H.setHideByHand(actor, String(b.dataset.ids ?? "").split(",").filter(Boolean), b.dataset.state);
    return renderHud();
  }
  if (kind === "woven") { const { wovenEnd } = await import("./sustain.mjs"); await wovenEnd(actor, b.dataset.name ?? ""); return renderHud(); }   // v0.0.974
  if (kind === "helddrag") { const { dragClick } = await import("./held.mjs"); await dragClick(actor, b.dataset.token ?? "", { first: !!b.dataset.first }); return renderHud(); }   // v0.1.1
  if (kind === "sustain") { const { sustainClick } = await import("./sustain.mjs"); await sustainClick(actor, b.dataset.name ?? "", b.dataset.what ?? ""); return renderHud(); }   // v0.0.939
  if (kind === "chargecancel") { try { const C = await import("./combat.mjs"), cb = C.combatantOf(actor); await cb?.unsetFlag?.(F, "chargeUse"); } catch (e) { /* gone */ } return renderHud(); }   // v0.0.514: the Charge's Basic Attack given up
  if (kind === "chargeuse") { const msg = game.messages.get(b.dataset.msg); if (msg) { const { chargeUseFromCard } = await import("./freeuse.mjs"); await chargeUseFromCard(actor, msg); } return renderHud(); }   // v0.0.512
  if (kind === "grant") { const { useGrantOf } = await import("./freeuse.mjs"); return useGrantOf(actor, b.dataset.effect, Number(b.dataset.index) || 0, b.dataset.target || ""); }
  if (kind === "grantcancel") { const { cancelGrantOf } = await import("./freeuse.mjs"); return cancelGrantOf(actor, b.dataset.effect); }
  if (kind === "more") return openPanel("more", st.moreIds ?? []);
  if (kind === "condpop") return openCondPop(actor, b);
  if (kind === "surgepop") return openSurgePop(actor, b);
  if (kind === "statpop") return openStatPop(actor, b);
  if (kind === "openitem" && b.dataset.uuid) { try { const doc = await fromUuid(b.dataset.uuid); doc?.sheet?.render(true); } catch (e) { /* gone */ } return; }
  if (kind === "hands") return b.dataset.hand ? handMenu(actor, b) : openPanel("hands");   // v0.0.444 (group 2): the menu above the tile
  if (kind === "steel") { const basic = actor.itemTypes.action.find(i => /steel yourself/i.test(i.name)); if (basic) return use(actor, basic, Math.min(...(basic.system.versions ?? [{ ap: 2 }]).map(v => Number(v.ap) || 0)), ev.shiftKey); return ui.notifications.info("No Steel Yourself on this sheet."); }
  if (kind === "card" && item) { if (st.card?.isConnected && st.cardId === item.id) return closePop({ keepOpen: true }); return showCard(actor, item, b); }
  if (kind === "cat") { const c = b.dataset.cat; if (actor.type !== "npc") { st.open = st.open === c ? "" : c; root.querySelectorAll(".cat").forEach(x => { x.classList.toggle("on", x.dataset.cat === st.open); x.setAttribute("aria-pressed", String(x.dataset.cat === st.open)); }); } return st.open || actor.type === "npc" ? openPanel(c) : closePop(); }
  if (kind === "attr") { const { CharacterSheet } = await import("./actor-sheets.mjs"); return CharacterSheet.rollAttr.call({ actor }, { shiftKey: ev.shiftKey || b.dataset.save === "1" }, { dataset: { key: b.dataset.key } }); }
  if (kind === "open" && item) return item.sheet.render(true);
  if (kind === "effect") { const fx = actor.effects.get(b.dataset.effect); if (fx) { const { openEffectSheet } = await import("./fxopen.mjs"); return openEffectSheet(fx); } return; }
  if (kind === "sheet") { const sh = actor.sheet; sh._activeTab = b.dataset.tab; return sh.render(true); }
  if (kind === "rest") {
    const { completeRest } = await import("./rest.mjs"), { completeSleep } = await import("./sleep.mjs");   // v0.0.582: no Breather
    if (b.dataset.k === "sleep") return completeSleep(actor, { ask: true });
    if (b.dataset.k === "rest") return completeRest(actor);
  }
}
function onContext(ev) {
  if (game.user.isGM && ev.target.closest?.("[data-hud-mom]")) { momentumClick(ev, -1); return; }
  // v0.0.941: the Order tab's Move line: the GM sets the movement left by hand (v0.0.201), as on the strip
  if (game.user.isGM && ev.target.closest?.(".h3-p-init .tp-move") && game.combat?.started && game.combat.combatant) { ev.preventDefault(); ev.stopPropagation(); CAR?.setMoveLeft(game.combat.combatant); return; }
  // v0.0.588: right-click on a tab: its Actions back in the default order (this user only)
  const tabEl = ev.target.closest?.('[data-hud="tab"]');
  if (tabEl && ["act", "spell", "basic"].includes(tabEl.dataset.tab)) {
    ev.preventDefault();
    const actor = current().actor, all = foundry.utils.deepClone(setting("hudOrder", {}) ?? {}), key = orderKey(actor);
    if (all[key]?.[tabEl.dataset.tab]) { delete all[key][tabEl.dataset.tab]; game.settings.set(F, "hudOrder", all); ui.notifications?.info?.(`${tabEl.textContent.trim()}: the default order again.`); }
    return;
  }
  // v0.0.956 (Lucas): right-click on a condition: its value -1, at 1 or without a value it goes
  const cx = ev.target.closest('[data-hud="effect"][data-effect]');
  if (cx) { ev.preventDefault(); const actor = current().actor, fx = actor?.effects.get(cx.dataset.effect); return void import("./effects.mjs").then(m => m.lowerEffect(actor, fx)); }
  // v0.0.390 (PACK HUD2): right-click on AP, Rally or Escalation adjusts it (-1; Shift: +1), for the owner and the GM
  const res = ev.target.closest('[data-hud="res"]');
  if (res) { ev.preventDefault(); return adjust(current().actor, res.dataset.res, ev.shiftKey ? 1 : -1); }
  const ln = ev.target.closest(".hb-ln[data-item-id], .h3-bl[data-item-id]");
  if (ln && ln.dataset.itemId) { ev.preventDefault(); const actor = current().actor, item = actor?.items.get(ln.dataset.itemId); if (!item) return; if (st.card?.isConnected && st.cardId === item.id) return closePop({ keepOpen: true }); return showCard(actor, item, ln); }
  // v0.0.381 (Lucas): right-click on an Action opens its card at once; on a PC's Version stamp it pins or unpins that Version (Quick)
  const ha = ev.target.closest(".ha[data-item-id]");
  if (!ha) return;
  ev.preventDefault();
  const actor = current().actor, item = actor?.items.get(ha.dataset.itemId);
  if (!item) return;
  const v = ev.target.closest(".hv[data-ap]");
  if (v && actor.type !== "npc") return toggleQuick(actor, item, Number(v.dataset.ap));
  if (st.card?.isConnected && st.cardId === item.id) return closePop({ keepOpen: true });   // v0.0.385: again closes it
  return showCard(actor, item, ha);
}

/** v0.0.390: right-click on a resource: AP (the combatant's, "edited" in the chat's line), Rally Points, Escalation. */
async function adjust(actor, res, d) {
  if (!actor || !(actor.isOwner || game.user.isGM)) return;
  if (res === "ap") {
    const C = await import("./combat.mjs"), c = game.combat?.started ? C.combatantOf(actor, game.combat) : null;
    if (!c) return ui.notifications.info("AP are tracked in combat.");
    return C.setAP(c, Math.max(0, C.getAP(c) + d), "edited");
  }
  if (res === "rally") { const s = actor.system ?? {}; const used = Math.min(Math.max(0, (Number(s.rallyUsed) || 0) - d), Number(s.rallyMax) || 0); return actor.update({ "system.rallyUsed": used }); }
  if (res === "esc") {
    if (d > 0) { const { raiseEscalation } = await import("./escalation.mjs"); return raiseEscalation(actor, "gm"); }
    return actor.update({ "system.escalation": Math.max(1, (Number(actor.system?.escalation) || 1) - 1) });
  }
}

/** The pick bar asks in the HUD's middle while a choice waits (pickbar.mjs calls it): the slot, or null when there is no HUD on screen. */
export function hudAskSlot() {
  // v0.0.399 (Lucas: "The pushed HUD isn't merged into the token HUD"): the HUD is position: fixed, and a fixed element has no offsetParent, so
  // this always said "no HUD"; its size says whether it is drawn
  if (!root?.isConnected || root.hidden || !root.getBoundingClientRect().width) return null;
  // v0.0.397 (Lucas: "in the same area as the granted action"): a creature's bar asks in its side panel; the party strip in the middle
  return root.querySelector(".hb-bar-wrap:not(.folded) .hb-ask") ?? root.querySelector(".hud-ask");
}
/** v0.0.592 (the Situational tab, step 4; G6 / P16 A): the HUD's middle panel, for a question about no creature selected (the squad's); null with no HUD. */
export function hudMidSlot() {
  if (!root?.isConnected || root.hidden || !root.getBoundingClientRect().width) return null;
  return root.querySelector(".hud-ask");
}
export const hudAsking = (on, side = false) => {
  if (!root?.isConnected) return;
  const inSide = !!root.querySelector(".hb-ask > .twod12-linebar");
  const inMid = !!root.querySelector(".hud-ask > .twod12-linebar");
  const pinned = !!root.querySelector(".hud-ask > .twod12-linebar.ask-mid");   // v0.0.592: the squad's, beside a creature's bar
  const sideOn = inSide || (!!on && !!side && !inMid);
  const midOn = (inMid && !sideOn) || pinned;
  root.classList.toggle("asking", midOn);
  root.classList.toggle("asking-side", sideOn);
  for (const sl of root.querySelectorAll(".hb-ask, .hud-ask")) syncNext(sl);
  syncSide();
};
/**
 * v0.0.593 (the Situational tab, G9 / P27 B): one question at a time: in a slot holding several, one is shown (the first, unless it is a free
 * movement's End move bar, which waits behind anything else asked: sitframe.mjs shownAsk) and the next one is a line "Next: ..." under it.
 */
function syncNext(slot) {
  slot.querySelectorAll(":scope > .lb-next").forEach(e => e.remove());
  const bars = [...slot.querySelectorAll(":scope > .twod12-linebar:not(.ask-mid)")];
  const k = shownAsk(bars.map(b => ({ free: b.classList.contains("twod12-freebar") || b.classList.contains("twod12-leanbar") })));   // v0.0.843: the Lean bar waits behind any question too
  bars.forEach((b, i) => b.classList.toggle("ask-wait", i !== k));
  if (bars.length < 2) return;
  const nx = bars.find((b, i) => i !== k), line = document.createElement("span");
  line.className = "lb-next";
  line.innerHTML = nextLineHtml(nx.querySelector(".lb-head > b")?.innerHTML ?? "", nx.querySelector(".lb-text")?.textContent ?? "", bars.length - 2);
  bars[k].after(line);
}
/**
 * v0.0.446 (Lucas: "only show the 'Situational' tab when there is something happening. When it happens, change tabs to the situational
 * automatically"): the right column's tab. Urgent items (a Reaction, a question or movement in .hb-ask) always switch the tab when a new one
 * arrives (even if Prone/Granted were already present); when nothing waits any more, back to the tab chosen before.
 */
/** v0.0.616 (hud-range): what identifies a waiting question for the Situational tab's pull: its own key (a movement's bar keeps one while its
 *  squares count down), else its text. Pure on an element. */
export const askKeyOf = el => el?.dataset?.askKey || el?.querySelector?.("[data-ask-key]")?.dataset?.askKey || String(el?.textContent ?? "").trim().slice(0, 60);
/** v0.0.941: the Order tab's rows light their token on the map and give the GM the AP buttons, as the strip's plates do (carousel.mjs). */
function bindOrder(main) {
  for (const el of main.querySelectorAll(":is(.h3-p-init, .h3-glance) [data-hud=\"orderpick\"]")) {
    const ap = !el.closest(".h3-glance");   // v0.0.990: the glance's pictures light their token; the GM's AP buttons stay in the Order tab
    el.dataset.combatantId = el.dataset.id;
    el.addEventListener("mouseenter", () => CAR?.plateEnter(el, game.combat, ap));
    el.addEventListener("mouseleave", () => CAR?.plateLeave(el, game.combat, ap));
  }
}
/** v0.0.990: the glance at the turn order came or went: the Reaction stack and the floating Turn dock stand above it. */
let glanceWas = false;
function glanceMoved() {
  const now = !!glanceRect();
  if (now === glanceWas) return;
  glanceWas = now;
  import("./turndock.mjs").then(m => m.placeDock()).then(() => import("./stackpanel.mjs")).then(m => m.renderStackPanel()).catch(() => null);
}
function syncSide() {
  const side = root?.querySelector(".hud-main .h3-side");
  if (!side) return;
  // v0.0.593 (G9): a moment's block counts each of its Reactions; a question waiting behind the one shown counts too
  const urgEls = [...side.querySelectorAll(".h3-sit-urg > .h3-si:not(.rxg), .h3-sit-urg .rxl, .hb-ask > .twod12-linebar")];
  const jumpEls = [...side.querySelectorAll(".h3-sit-urg > .h3-rxjump")];
  const availEls = [...side.querySelectorAll(".h3-sit-avail > .h3-si, .h3-sit-avail > .hb-gr")];
  const allUrg = [...urgEls, ...jumpEls];
  const total = allUrg.length + availEls.length, has = total > 0, urg = allUrg.length > 0;
  const hasTgt = !!side.querySelector(".h3-p-tgt .tg-card"), hasAny = has || hasTgt;
  const urgKey = allUrg.map(el => askKeyOf(el)).join("|");
  side.classList.toggle("has-sit", has);
  side.classList.toggle("has-tgt", hasTgt);
  side.classList.toggle("has-any", hasAny);
  side.classList.toggle("has-urg", urg);
  const sit = side.querySelector(".h3-sit");
  if (sit) { sit.classList.toggle("on", has); sit.classList.toggle("urg", urg); }
  const cnt = side.querySelector(".h3-rt-sit .h3-rcnt");
  if (cnt) cnt.textContent = total ? String(total) : "";
  // v0.0.539 (rx-slipaway): optional grantWait uses (Slip Away's Interact) stay quiet; immediate attack grants (Double Shot, Rolling Shot, etc.) switch to Situational
  const pull = urg || availEls.some(el => !el.classList.contains("hb-gr") || !el.classList.contains("wait"));
  // v0.0.941: with the Order tab chosen last, only what is urgent pulls Situational, and Order comes back once it is answered
  const toOrder = st.rview === "init" && side.classList.contains("has-init");
  if ((pull && !st.sitWas && !toOrder) || (urg && urgKey !== st.sitKey)) st.view = "sit";
  if (st.view === "sit" && (!has || (toOrder && !urg))) st.view = st.rview;
  st.sitWas = pull;
  st.sitKey = urgKey;
  const v = sideView({ hasSit: has, hasTgt, hasInit: side.classList.contains("has-init"), view: st.view });   // v0.0.941: the Order tab too
  side.dataset.rtab = v;
  side.querySelectorAll(".h3-rt").forEach(b => b.setAttribute("aria-selected", String(b.dataset.rtab === v)));
}

/* ------------------------------------------------------------------ the Reaction alert (v0.0.390; Lucas: "it can pass unnoticed") */
/** Pure: the waiting rows of a Reactions message this user answers: [{ row, actorUuid, itemId, name, cost, lead }]. */
export function waitingFor(stx, userId, isGM = false) {
  if (!stx || stx.done) return [];
  // v0.0.592 (R8): itemUuid (its name opens its card) and src (the triggering creature, whose name in the sentence pings its token)
  return (stx.rows ?? []).filter(r => r.state === "wait" && (r.answerer === userId || (isGM && !r.answerer))).map(r => ({ row: r.i, actorUuid: r.actorUuid, itemId: r.itemId, itemUuid: r.actorUuid && r.itemId ? `${r.actorUuid}.Item.${r.itemId}` : "", src: r.sourceUuid ?? "", name: r.itemName, cost: `${Number(r.ap) || 0}R`, lead: rxLead(r.trigger, stx.lead), ...(r.opts ? { opts: r.opts, ask: r.ask } : r.targetName && r.targetName !== r.name ? { target: r.targetName } : {}) }));
}
/** A soft two-note chime, made by the browser (no sound file), at Foundry's interface volume via the shared rollaudio AudioContext. */
export function chime() {
  import("./rollaudio.mjs").then(({ sharedAudioContext }) => {
    try {
      const ctx = sharedAudioContext(); if (!ctx) return;
      let vol = 0.5; try { vol = Number(game.settings.get("core", "globalInterfaceVolume")) || 0.5; } catch (e) { vol = 0.5; }
      if (vol <= 0) return;
      // v0.0.392 (Lucas: "sounds too tech, we need some more medieval like"): a small bronze hand bell struck twice
      const t = ctx.currentTime, base = 392;
      const out = ctx.createGain(); out.gain.value = 0.16 * vol; out.connect(ctx.destination);
      const strike = (at, k) => [[0.5, 0.35, 2.4], [1, 0.6, 1.8], [1.2, 0.3, 1.4], [1.5, 0.22, 1.1], [2, 0.4, 0.9], [2.74, 0.12, 0.5], [4.2, 0.06, 0.3]].forEach(([r, a, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = base * k * r;
        g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(a, t + at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d);
        o.connect(g).connect(out); o.start(t + at); o.stop(t + at + d + 0.05);
      });
      strike(0, 1); strike(0.32, 1.335);
    } catch (e) { /* no sound */ }
  }).catch(() => {});
}
function syncRxHead() {
  const all = [...st.rxs.values()].flat();
  st.rx = all[0] ?? null;
}
function onRxMessage(msg) {
  const stx = msg?.getFlag?.(F, "rx");
  if (!stx) return;
  const w = waitingFor(stx, game.user.id, game.user.isGM);
  const fresh = w.filter(x => !st.chimed.has(`${msg.id}:${x.row}`));
  fresh.forEach(x => st.chimed.add(`${msg.id}:${x.row}`));
  if (fresh.length && setting("rxChime", true)) chime();
  // Keep every waiting Reaction across all active messages (for multiple PCs or GM NPCs)
  if (w.length) st.rxs.set(msg.id, w.map(x => ({ ...x, msg: msg.id })));
  else st.rxs.delete(msg.id);
  syncRxHead();
  renderHud();
}

/** Pure (v0.0.613, hud-range): does a token's update move the target card's count? Its square, height or size changed, and it is the HUD's
 *  token (selected, or the HUD's actor's) or one of your targets. */
export function rangeMoveRedraws(id, change, { selfIds = [], targetIds = [], actorMine = false } = {}) {
  if (!id || !change) return false;
  if (!["x", "y", "elevation", "width", "height", "texture", "ring"].some(k => k in change)) return false;
  return actorMine || selfIds.includes(id) || targetIds.includes(id);
}

/** v0.0.991 (Lucas: "Token HUD distance colors dont auto-update on move"): while a token slides, Foundry's document holds the place it is drawn at,
 *  so the redraw 150 ms after the move counted from the middle of the way. Drawn once more when the slide is over. */
export async function redrawAfterSlide(token, draw = renderHud) {
  try { const slide = token?.movementAnimationPromise; if (!slide) return false; await slide; } catch (e) { /* cut short: it stands somewhere, count from there */ }
  draw();
  return true;
}

export function registerHud() {
  Hooks.once("ready", () => renderHud());
  installNameLinks();   // v0.0.592 (R8): a creature's name pings its token, an Action's name opens its card
  Hooks.on("createChatMessage", onRxMessage); Hooks.on("updateChatMessage", onRxMessage);
  Hooks.on("deleteChatMessage", msg => { if (st.rxs.delete(msg.id) || st.rx?.msg === msg.id) { syncRxHead(); renderHud(); } });
  for (const h of ["controlToken", "canvasReady", "combatTurn", "combatRound", "deleteCombat", "createActiveEffect", "deleteActiveEffect", "updateActiveEffect"]) Hooks.on(h, () => renderHud());
  // v0.0.998 (Lucas: "the turn order [...] takes a second to move after next"): a new turn or round draws at once; what it writes after is gathered
  Hooks.on("updateCombat", (c, ch) => { if (ch && ("turn" in ch || "round" in ch)) renderHudNow(); else renderHud(); });
  const mine = a => a && (a.uuid === st.actorUuid || (globalThis.canvas?.tokens?.controlled ?? []).some(t => t.actor === a));
  // v0.0.534: a mark placed or removed on another creature's flags redraws the HUD (the selected creature's "Marked by")
  Hooks.on("updateActor", (a, ch) => { const f = ch?.flags?.twod12; if (mine(a) || (st.actorUuid && f && Object.keys(f).some(x => /quarry|marks/.test(x)))) renderHud(); });
  Hooks.on("updateCombatant", (c, ch) => { if ((mine(c?.actor) && JSON.stringify(ch?.flags?.twod12 ?? {}).includes("chargeUse")) || orderMode() === "tab") renderHud(); });   // v0.0.941: the Order tab's marks and seals
  Hooks.on("targetToken", user => { if (user === game.user && (st.actorUuid || orderMode() === "tab")) renderHud(); });
  for (const h of ["createCombatant", "deleteCombatant"]) Hooks.on(h, () => { if (orderMode() === "tab") renderHud(); });
  // v0.0.613 (checklist hud-range: "doesn't update when the token moves"): the target card's squares between are counted again when the HUD's
  // own token or one of your targets moves (its square, height or size); it listened only to targeting
  Hooks.on("updateToken", (doc, ch) => {
    if (!st.actorUuid) return;
    const selfIds = (globalThis.canvas?.tokens?.controlled ?? []).map(t => t.id), targetIds = [...(game.user?.targets ?? [])].map(t => t.id);
    if (rangeMoveRedraws(doc?.id, ch, { selfIds, targetIds, actorMine: doc?.actor?.uuid === st.actorUuid })) { renderHud(); redrawAfterSlide(doc.object); }
  });   // v0.0.517: the Hiding entry's Add follows your targets   // v0.0.512: the Charge's Basic Attack waits in Situational
  for (const h of ["createItem", "updateItem", "deleteItem"]) Hooks.on(h, i => { if (mine(i.parent)) renderHud(); });
  Hooks.on("renderHotbar", app => {
    const el = app?.element instanceof HTMLElement ? app.element : null;
    import("./trace.mjs").then(({ trace }) => trace("hotbar", { op: "render", page: app?.page ?? 0, foundrySlots: el?.querySelectorAll?.("li.slot").length ?? 0, hud: document.querySelectorAll(".twod12-hotbar").length })).catch(() => {});
    if (root) placeHotbar();
  });
  import("./hudhotbar.mjs").then(H => H.registerHudHotbar()).catch(e => console.warn("twod12 | the HUD's hotbar", e));   // v0.0.730
  for (const h of ["collapseSidebar", "changeSidebarTab", "renderSceneControls", "renderChatLog", "renderSidebar"]) Hooks.on(h, () => trackPlace(450, 220));
  for (const h of ["renderPlayers", "renderPlayerList"]) Hooks.on(h, () => { if (root && !root.hidden) placePlayers(); });
  Hooks.on("updateUser", (u, ch) => { if (u.isSelf && "character" in (ch ?? {})) renderHud(); });
}
