// v0.0.995 (Lucas, 2026-12-25: "we should likely make it trigger once and you choose who you are using it on", "Build design A"; the mockup
// foundry/mockups/reaction-one-window): one Action's damage on several creatures waits together. Each creature's damage is worked out in turn and
// stops at the gate; once every one is there, one Reactions moment asks about them all; then they land one after the other, in their order.
// No imports: moment.mjs damageMoment is what stops at the gate, moment.mjs damageMoments what is asked.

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
    const ok = [...list].sort((a, b) => a.at - b.at), first = ok[0];
    const no = first.choice ? struck.filter(s => s.key === first.key && !ok.some(o => o.at === s.at)) : [];
    if (!first.choice || ok.length + no.length < 2) return first;
    return { ...first, among: [...ok, ...no].sort((a, b) => a.at - b.at) };
  });
}
/** Pure: what waits on one of the creatures: "15 → 8, Bloodied" (halved), "15", or why it can't be picked. o: { why, held, after, state }. */
export const waitText = o => (o?.why ? String(o.why) : `${o?.held ?? 0}${Number.isFinite(o?.after) ? ` \u2192 ${o.after}` : ""}${o?.state ? `, ${o.state}` : ""}`);
/** Pure: "Durgan and Kaela", "Durgan, Kaela and Sylwen". */
export const listNames = names => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
