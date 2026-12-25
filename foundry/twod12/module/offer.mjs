// v0.0.993 (Lucas, 2026-12-25: "I want players to be able to toggle when a reaction should be offered [...] Always, Never, Only Against: Minion, Grunt,
// Standard, Elite and when in a fight, you can select agaisnt whom (with selection on the map and with token pictures, in case the names are hidden)";
// his pick, design C of foundry/mockups/reaction-offer: "dont close the window after selecting the option, only closing it by clicking away or clicking
// on close"). A Reaction's line in the HUD wears a word; a click on it opens the panel. The choice is a flag on the Action, a player's preference and no
// rule: { mode: "always" | "never" | "only", ranks: [key], tokens: [token id], combat: id }. moment.mjs collectTriggered reads it (offerAllows).
import { NPC_RANKS, rankOf } from "./npcnumbers.mjs";
import { esc } from "./util.mjs";
import { acBtn, acRow, whoBtn, showStrip, closeStrip } from "./condstrip.mjs";
import { tokenPic } from "./tokenpic.mjs";
import { tokenNameShown } from "./sitnames.mjs";
const F = "twod12";

/* ------------------------------------------------------------------ pure */
const RANK_KEYS = Object.keys(NPC_RANKS), list = v => (Array.isArray(v) ? v : []);
/** Pure: the choice as it is now. The creatures picked in another fight are gone: with no rank beside them it is Always again. */
export function offerNow(flag, combatId = "") {
  const mode = ["never", "only"].includes(flag?.mode) ? flag.mode : "always", ranks = RANK_KEYS.filter(k => list(flag?.ranks).includes(k));
  const had = list(flag?.tokens), tokens = combatId && flag?.combat === combatId ? [...had] : [];
  return { mode: mode === "only" && had.length && !tokens.length && !ranks.length ? "always" : mode, ranks, tokens };
}
/** Pure: "" when the Reaction is offered, else why not. vs: { rank, tokenId } of the enemy that sets it off, or null (none: only Never stops it). */
export function offerWhy(offer, vs) {
  if (offer.mode === "never") return "offer: Never";
  if (offer.mode !== "only" || !vs) return "";
  return (vs.rank && offer.ranks.includes(vs.rank)) || offer.tokens.includes(vs.tokenId) ? "" : "offer: not against it";
}
const rankWords = offer => offer.ranks.map(k => NPC_RANKS[k].label);
/** Pure: the word on the Reaction's line. */
export function offerWord(offer) {
  if (offer.mode === "always") return "Always";
  const rs = rankWords(offer), n = offer.tokens.length;
  if (offer.mode === "never" || (!rs.length && !n)) return "Never";
  if (!rs.length) return `Only ${n} picked`;
  return n || rs.length > 2 ? "Limited" : `Only ${rs.join(", ")}`;
}
/** Pure: what the choices add up to. cs: the fight's creatures (offerHtml). */
export function offerWords(offer, cs = []) {
  if (offer.mode === "always") return "Offered every time its Trigger happens.";
  if (offer.mode === "never") return "Not offered until you change this.";
  const rs = rankWords(offer), who = cs.filter(c => offer.tokens.includes(c.id) && !byRank(offer, c)).map(c => (c.hideName ? `creature ${c.num}` : c.name));
  const all = [rs.length ? `any ${rs.length > 1 ? `${rs.slice(0, -1).join(", ")} or ${rs.at(-1)}` : rs[0]}` : "", ...who].filter(Boolean);
  return all.length ? `Offered against ${all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0]}.` : "Nothing is chosen: it is not offered.";
}
/** A creature its rank already covers. Never said of one whose name is hidden: it would show its rank. */
const byRank = (offer, c) => !c.hideName && !!c.rank && offer.ranks.includes(c.rank);
/** Pure: the panel. m: { name, offer, ranks (rank buttons: its enemies have ranks), creatures: [{ id, name, img, num, rank, hideName }], fight }. */
export function offerHtml(m) {
  const o = m.offer, cs = m.creatures ?? [], mode = (k, l) => acBtn("mode", k, l, { on: o.mode === k });
  const only = o.mode !== "only" ? "" : (m.ranks ? acRow("rank", "Rank", RANK_KEYS.map(k => acBtn("rank", k, `<i class="ac-rk rk-${k}" aria-hidden="true"></i>${esc(NPC_RANKS[k].label)}`, { on: o.ranks.includes(k) })).join("")) : "")
    + (cs.length ? acRow("origin", "This fight", cs.map(c => whoBtn(c, o.tokens.includes(c.id) || byRank(o, c))).join("")) : m.fight ? "" : '<p class="ac-fx">Creatures are picked during a fight.</p>');
  return `<p class="ac-head ac-name"><b>${esc(m.name)}</b><small>Reaction</small></p><p class="ac-head">When is it offered?</p><div class="ac-opts ac-modes" role="group" aria-label="When is it offered?">${mode("always", "Always")}${mode("never", "Never")}${mode("only", "Only against")}</div>${only}`
    + `<p class="ac-sum" aria-live="polite">${esc(offerWords(o, cs))}</p><div class="ac-foot"><button type="button" class="ac-b" data-act="close">Close</button></div>`;
}
/** Pure: the choice after a button. A creature its rank covers stays as it is. */
export function offerAfter(offer, f, v, cs = []) {
  const flip = (l, k) => (l.includes(k) ? l.filter(x => x !== k) : [...l, k]);
  if (f === "mode") return { ...offer, mode: v };
  if (f === "rank") return { ...offer, ranks: RANK_KEYS.filter(k => flip(offer.ranks, v).includes(k)) };
  const c = cs.find(x => x.id === v);
  return !c || byRank(offer, c) ? offer : { ...offer, tokens: flip(offer.tokens, v) };
}
/** Pure: is this Action's Reaction asked about at all? (one that goes off by itself is not: moment.mjs isAutoFeature, isLastGasp) */
export function offerAsked(sys) {
  const t = sys?.trigger, has = !!(t?.moment || list(t?.also).length), tr = sys?.traits;
  return has && !!(sys.reaction || sys.reactionUse) && !(tr && (typeof tr.has === "function" ? tr.has("lastgasp") : [...tr].includes("lastgasp")));
}

/* ------------------------------------------------------------------ Foundry */
const combatNow = () => (globalThis.game?.combat?.started ? game.combat.id : "");
/** An Action's choice now. */
export const offerOf = item => offerNow(item?.getFlag?.(F, "offer") ?? null, combatNow());
/** What offerWhy reads of a creature. */
export const offerVs = p => (p?.actor ? { rank: p.actor.type === "npc" ? rankOf(p.actor.system?.role) : "", tokenId: p.token?.id ?? p.token?.document?.id ?? "" } : null);
/** The fight's enemies this user sees, in the turn order, numbered. */
function foesOf(actor, tok) {
  const mine = Number(tok?.document?.disposition ?? actor?.prototypeToken?.disposition ?? 0), out = [];
  for (const c of globalThis.game?.combat?.turns ?? []) {
    const t = c.token?.object;
    if (!t?.actor || t.visible === false || out.some(x => x.id === t.id) || !(mine * Number(t.document?.disposition ?? 0) < 0)) continue;
    out.push({ id: t.id, name: t.document?.name ?? t.name, img: tokenPic(t) || t.actor.img, num: out.length + 1, rank: offerVs({ actor: t.actor, token: t }).rank, hideName: !tokenNameShown(t), tok: t });
  }
  return out;
}
let last = { id: "", at: 0 };
/** Open the panel over the Reaction's line. A click on the word while it is open closes it (the press already did). */
export function openOffer(actor, item, line, tok = null) {
  if (last.id === item.id && Date.now() - last.at < 400) { last = { id: "", at: 0 }; return null; }
  const fight = combatNow(), cs = fight ? foesOf(actor, tok) : [], r = line.getBoundingClientRect(), box = { left: r.left, top: r.top, bottom: r.bottom };
  const m = { name: item.name, fight: !!fight, creatures: cs, ranks: actor.type !== "npc" || cs.some(c => c.rank) };
  let offer = offerOf(item), busy = Promise.resolve(), panel = null;
  const marks = () => (offer.mode === "only" ? cs.map(c => ({ tok: c.tok, num: c.num })) : []);
  const click = (f, v) => {
    offer = offerAfter(offer, f, v, cs); panel?.draw(); panel?.mark(marks());
    const flag = { ...offer, combat: fight };
    busy = busy.then(() => item.update({ [`flags.${F}.offer`]: flag })).catch(e => console.warn("twod12 | when a Reaction is offered", e));
  };
  panel = showStrip({ actor, label: "When it is offered", over: box, asking: true, marks: marks(), on: id => { const c = cs.find(x => x.id === id); return offer.tokens.includes(id) || (c && byRank(offer, c)) ? "hot" : ""; },
    html: () => offerHtml({ ...m, offer }), click, pick: id => click("origin", id), act: () => { closeStrip(); last = { id: "", at: 0 }; }, end: () => { last = { id: item.id, at: Date.now() }; } });
  return panel;
}
