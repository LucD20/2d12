// v0.0.995 (Lucas, 2026-12-25: "we should likely make it trigger once and you choose who you are using it on", "Build design A"; the mockup
// foundry/mockups/reaction-one-window): one Action's damage on several creatures waits together. Each creature's damage is worked out in turn and
// stops at the gate; once every one is there, one Reactions moment asks about them all; then they land one after the other, in their order.
import { numbersOf } from "./initmodel.mjs";
// Pure: moment.mjs damageMoment is what stops at the gate, moment.mjs damageMoments what is asked.

/**
 * Pure: runs the jobs so that what they hold is asked about once. jobs: [gate => Promise]; a job calls `await gate(entry, mark)` at most once, with what
 * waits (null: it waits with the others, nothing to ask); mark() is called once the question is over, before anything lands; a job that never calls it just runs. open(entries): asks; resolves an answer for each entry.
 * One job alone gets no gate. Resolves the jobs' results, in order; the first error is thrown once all of them are over.
 */
export async function landTogether(jobs, open) {
  if (jobs.length < 2) { const out = []; for (const j of jobs) out.push(await j(null)); return out; }
  const held = [], runs = [];
  for (const [k, job] of jobs.entries()) {
    let there; const at = new Promise(r => { there = r; });
    const gate = (entry, mark) => new Promise(go => { held.push({ k, entry, go, mark }); there(); });
    runs[k] = Promise.resolve().then(() => job(gate)).then(value => ({ value }), error => ({ error }));
    await Promise.race([at, runs[k]]);   // the next one starts once this one waits (or is over): the questions a row asks come one at a time
  }
  const ask = held.filter(h => h.entry);
  let got = [];
  try { got = ask.length ? await open(ask.map(h => h.entry)) : []; } catch (e) { console.warn("twod12 | several creatures' damage", e); }
  for (const h of held) try { h.mark?.(); } catch (e) { console.warn("twod12 | several creatures' damage", e); }
  for (const h of held) { h.go(got[ask.indexOf(h)] ?? { used: [] }); await runs[h.k]; }
  const out = await Promise.all(runs), bad = out.find(x => x.error);
  if (bad) throw bad.error;
  return out.map(x => x.value);
}
/** Pure: the rows in groups that can wait together: a creature is in each group once (a second hit on it reads what the first one left). */
export function groupsOnce(keys, idOf) {
  const out = [];
  for (const k of keys) { const id = idOf(k), g = out.find(x => !x.some(y => idOf(y) === id)); if (g) g.push(k); else out.push([k]); }
  return out;
}

/**
 * Pure: the choices of one Reaction whose trigger holds for several creatures at once. rows, struck: [{ key, at (the event's place), choice, why }].
 * A key's first row stands for all; it gets `among` (every creature, the ones out of reach with their `why`) when the user picks one.
 */
export function choicesOf(rows, struck = []) {
  const by = new Map();
  for (const r of rows) { if (!by.has(r.key)) by.set(r.key, []); by.get(r.key).push(r); }
  return [...by.values()].map(list => {
    const ok = [...list].sort((a, b) => a.at - b.at).filter((r, k, l) => l.findIndex(x => x.at === r.at) === k), first = ok[0];   // v0.1.9: a creature once (its damage and its fall are two events)
    const no = first.choice ? struck.filter(s => s.key === first.key && !ok.some(o => o.at === s.at)) : [];
    if (!first.choice || ok.length + no.length < 2) return first;
    return { ...first, among: [...ok, ...no].sort((a, b) => a.at - b.at) };
  });
}
/** Pure: what waits on one of the creatures: "15 → 8, Bloodied" (halved), "15", or why it can't be picked. o: { why, held, after, state }. */
export const waitText = o => (o?.why ? String(o.why) : Number.isFinite(o?.took) ? `took ${o.took}${o.state ? `, ${o.state}` : ""}` : `${o?.held ?? 0}${Number.isFinite(o?.after) ? ` \u2192 ${o.after}` : ""}${o?.state ? `, ${o.state}` : ""}`);
/** Pure: "Durgan and Kaela", "Durgan, Kaela and Sylwen". */
export const listNames = names => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
/** Pure (v0.1.9): what damage did: "A and B go Down", "A goes Down, C takes 5 damage"; with more than four, a count. list: [{ name, dealt, down }]. */
export function landedWords(list) {
  const down = list.filter(x => x.down), up = list.filter(x => !x.down), who = l => (l.length > 4 ? `${l.length} creatures` : listNames(l.map(x => x.name)));
  const took = up.length > 4 ? [`${up.length} creatures take damage`] : up.map(x => `${x.name} takes <b>${x.dealt}</b>`);
  return [down.length ? `${who(down)} go${down.length > 1 ? "" : "es"} Down` : "", ...took].filter(Boolean).join(", ") + (up.length && up.length <= 4 ? " damage" : "");
}
/** Pure (v0.1.9): a moment's key, a part for each creature it is about ("down:<uuid> down:<uuid>"). */
export const keyParts = key => String(key ?? "").split(" ").filter(Boolean);
/** v0.0.418 (Lucas, playtest 5: two "Goblin Sneak" rows): creatures of the same name are numbered (1, 2...) in the combat's order. */
// v0.0.472 (Lucas, checklist v0.0.471, log-allies: "Goblin Sneak: 2 / 1"; "Sylwen (Elf Archer, Quick Shots)"): names as the log writes them: the
// sheet's parenthesis dropped, and numbered by the combat's creatures (two Goblin Sneaks in the fight: "Goblin Sneak 2" even when only one dealt damage)
export const baseName = n => String(n ?? "").replace(/\s*\([^()]*\)\s*$/, "").replace(/\s+\d+$/, "").trim();
export function fightNumbers(combat) {
  const turns = combat?.turns ?? [...(combat?.combatants ?? [])];
  // v0.1.12: the number the Initiative window showed (init.num) is kept, so a creature has one number before and after the roll and through a Swap
  const root = t => baseName(t.token?.name ?? t.name), nums = numbersOf(turns.map((t, i) => ({ id: i, root: root(t), own: (t.getFlag?.("twod12", "init") ?? t.flags?.twod12?.init)?.num ?? "" }))), numbered = new Map();
  for (const [i, t] of turns.entries()) { const b = root(t), n = nums[i]; if (!n) continue; for (const k of [t.actor?.uuid, t.actorId, t.tokenId, t.token?.actor?.uuid].filter(Boolean)) numbered.set(k, `${b} ${n}`); }
  return numbered;
}
