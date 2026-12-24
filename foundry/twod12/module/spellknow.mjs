// v0.0.979 (Lucas, 2026-12-24: "NPCs should have paths and schools, mostly for flavor, but also to identify spells being cast"; the chat card: "B";
// the mockup foundry/mockups/npc-hands-magic): who knows the spell that was cast. The rule is Chapter 10's, "Knowing the spell": a creature that
// notices the casting knows the spell's Path if its rank in it is at least the one the spell writes, and its School the same way; with every rank met
// it knows which spell it is. Read once, when the card is posted (what each creature could notice then), and kept in the message's flag "knows";
// only the GM sees it, as a closed fold under the card.
import { actorMagicRanks, isSpellAction, parseSpellRanksFull } from "./magic.mjs";
import { esc } from "./util.mjs";

/** Pure: what a creature with these ranks knows of a spell: { spell, met: [{ kind: "Path" | "School", label }] }; null when the spell writes no rank. */
export function knowsOf(ranks, spellRanks) {
  const have = actorMagicRanks(ranks), need = typeof spellRanks === "string" ? parseSpellRanksFull(spellRanks) : spellRanks;
  const all = [...(need?.paths ?? []).map(p => ({ ...p, kind: "Path", have: have.paths[p.key] })), ...(need?.schools ?? []).map(s => ({ ...s, kind: "School", have: have.schools[s.key] }))];
  if (!all.length) return null;
  const met = all.filter(x => x.have >= x.rank);
  return { spell: met.length === all.length, met: met.map(({ kind, label }) => ({ kind, label })) };
}

/**
 * The creatures on the other side of the caster that notice the casting, each with what it knows: [{ name, spell, met }], or null (no spell, no rank
 * written, a [Subtle] casting, no caster on the map). In a fight: the fight's creatures; else those on the scene. level(observer, caster): the
 * Senses level ("unsensed": it doesn't notice).
 */
export function whoKnows(item, traits, caster, tokens, level) {
  if (!caster || !isSpellAction(item) || traits?.has?.("subtle")) return null;
  const need = parseSpellRanksFull(item.system?.ranks), side = Number(caster.document?.disposition);
  if (!need.paths.length && !need.schools.length) return null;
  const rows = [];
  for (const t of tokens ?? []) {
    if (!t?.actor || t === caster || Number(t.document?.disposition) === side || t.actor.statuses?.has?.("dead")) continue;
    let lv = "clear"; try { lv = level(t, caster); } catch (e) { /* a sense that can't be read: it counts as noticing */ }
    if (lv === "unsensed") continue;
    rows.push({ name: t.name ?? t.document?.name ?? t.actor.name, ...knowsOf(t.actor, need) });
  }
  return rows.length ? rows : null;
}

/** Pure: the fold's HTML; "" when nobody knows anything. */
export function knowsHtml(rows) {
  const some = (rows ?? []).filter(r => r.spell || r.met?.length);
  if (!some.length) return "";
  const what = r => (r.spell ? "<b>the spell</b>" : r.met?.length ? r.met.map(m => `${esc(m.kind)}: <b>${esc(m.label)}</b>`).join(", ") : "nothing");
  return `<details class="cc-knowf"><summary><i class="fa-solid fa-eye-slash" role="img" aria-label="Only you see this"></i><span>Who knows the spell</span><b>${some.length} of ${rows.length}</b><svg class="cc-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L8 6L4 9.5Z"/></svg></summary>`
    + `<div class="ck-rows">${rows.map(r => `<div class="ck-row${r.spell || r.met?.length ? "" : " no"}"><span>${esc(r.name)}</span><span>${what(r)}</span></div>`).join("")}</div></details>`;
}

/** renderChatMessageHTML (after ccRender): the GM's fold, under the card and outside its frame. */
export function renderKnows(msg, html) {
  if (!globalThis.game?.user?.isGM) return;
  const el = html?.[0] ?? html, root = el?.querySelector?.(".twod12.chat.cc"), h = root ? knowsHtml(msg?.getFlag?.("twod12", "knows")) : "";
  if (h && !root.querySelector(".cc-knowf")) root.insertAdjacentHTML("beforeend", h);
}
