// foundry/to-test.md, n936-gate-spells (v0.0.936): "Only the active Gate's spells".
// Setup: Import a new Ragde (level 1), in combat with an Orc Warrior, with no Gate active.
// Do: Try Fault Line and Heat Shimmer.
// Expect: Both are refused: "Gate Spells: they can't use Earth spells" (or Fire spells).
// Do: Activate the Earth Gate with Channel Elements and use Fault Line, then try Heat Shimmer.
// Expect: Fault Line works, Heat Shimmer is refused.
// Do: Switch to the Fire Gate and use Heat Shimmer.
// Expect: It works, and Fault Line's Difficult Terrain stays on the map.
import { magicKit, aim, use, check, done } from "./_c-magic.mjs";
const K = await magicKit();
const AF = await K.mod("areafx");
const start = async () => { K.clear(); const r = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"); K.place(r, 5, 5); K.place(orc, 8, 5); const c = await K.fight(r, orc); aim(r, orc); return { r, orc, c }; };
/** The Action used as the sheet uses it (its area placed by clicks): { cards, warn }. */
const act = async (r, name, { squares = [], mode = null } = {}) => {
  K.notes.length = 0;
  const x = await K.clicks(squares, () => use(K, r, K.own(r, name, "action"), { tier: 2, opts: mode ? { mode, rdState: { ap: 1 } } : { rdState: { ap: 2 } } }));
  return { cards: x.msgs.map(m => K.text(m.content)), warn: K.notes.filter(n => n.kind === "warn").map(n => n.text) };
};
const gates = r => r.effects.filter(e => /Gate/.test(e.name)).map(e => e.name);
const refused = (x, kind) => !x.cards.length && x.warn.length === 1 && x.warn[0].includes(`Gate Spells: they can't use ${kind} spells`), worked = (x, name) => !x.warn.length && x.cards.some(t => t.startsWith(name));
const line = () => K.scene.regions.find(g => g.name.startsWith("Fault Line")), rough = () => (line()?.flags.twod12.zone.cells ?? []).map(k => { const [i, j] = k.split(",").map(Number); return !!AF.areaDifficult(orc.token, [{ i, j }]); });

const { r, orc, c } = await start();
const a1 = await act(r, "Fault Line", { squares: [[6, 5], [9, 5]] }), a2 = await act(r, "Heat Shimmer", { squares: [[9, 8]] });
check('no Gate active: Fault Line is refused, "Gate Spells: they can\'t use Earth spells"', !gates(r).length && refused(a1, "Earth"), a1);
check('no Gate active: Heat Shimmer is refused, "Gate Spells: they can\'t use Fire spells"', refused(a2, "Fire"), a2);

const e = await act(r, "Channel Elements", { mode: "Earth Gate" });
check("Channel Elements, Earth Gate: it is active", worked(e, "Channel Elements") && gates(r).join() === "Living Stone (Earth Gate)", gates(r));
const b1 = await act(r, "Fault Line", { squares: [[6, 5], [9, 5]] });
check("Fault Line works: its card is posted, and its Line is Difficult Terrain on the map (4 squares)", worked(b1, "Fault Line") && rough().length === 4 && rough().every(Boolean), { b1, line: line()?.name, rough: rough() });
const b2 = await act(r, "Heat Shimmer", { squares: [[9, 8]] });
check("Heat Shimmer is refused", refused(b2, "Fire"), b2);

await K.round(c, 2);
const f = await act(r, "Channel Elements", { mode: "Fire Gate" });
check("the next turn, Channel Elements, Fire Gate: only the Fire Gate is active", worked(f, "Channel Elements") && gates(r).join() === "Fire Gate", gates(r));
const c1 = await act(r, "Heat Shimmer", { squares: [[9, 8]] });
check("Heat Shimmer works: its card is posted and its Burst is on the map", worked(c1, "Heat Shimmer") && K.scene.regions.some(g => g.name.startsWith("Heat Shimmer")), c1);
check("Fault Line's Difficult Terrain stays on the map", rough().length === 4 && rough().every(Boolean), rough());

// the switch made in the same turn (the start of the encounter's free Gate, then 1 AP on his turn; or twice in one turn)
const s = await start();
await act(s.r, "Channel Elements", { mode: "Earth Gate" }); await act(s.r, "Channel Elements", { mode: "Fire Gate" });
const d = await act(s.r, "Fault Line", { squares: [[6, 5], [9, 5]] });
check("switched in the same turn: the Earth Gate ends too, and Fault Line is refused again", gates(s.r).join() === "Fire Gate" && refused(d, "Earth"), { gates: gates(s.r), faultLineWarned: d.warn, why: "rulequery.mjs enforceExclusivity (v0.0.937, for [Woven]) spares an Effect of the same Action, round and turn with another slug: two uses of Channel Elements in one turn read as one" });
done();
