// v0.0.770 (the Effect redesign, stage 7a: the freeze; foundry/mockups/fx-redesign/stage7-proposal.md section 6): the 21 shipped Reactions as
// they are offered, over a corpus of made-up events (sides, distances, pools, states, traits, marks, Tags, Frequencies, hearing, threat, Prone,
// Raised Shield). Shared by t518 (the freeze and the parity). The reactor stands at (0, 0) on the side +1; every event names its creatures by
// letter: R the reactor, A an ally (+1), B a second ally, E an enemy (-1), F a second enemy. Positions are squares. Build the packs first.
import fs from "node:fs";
export const ROOTURL = new URL("../../", import.meta.url).href;

/** The shipped Reactions (packs/_source: every Action with a moment, a PC's or an NPC's copy when no pack has it). */
export function shippedReactions() {
  const out = new Map(), base = new URL("packs/_source/", ROOTURL);
  for (const d of fs.readdirSync(base)) for (const f of fs.readdirSync(new URL(`${d}/`, base)).filter(x => x.endsWith(".json")).sort()) {
    const j = JSON.parse(fs.readFileSync(new URL(`${d}/${f}`, base), "utf8"));
    for (const it of [j, ...(j.items ?? [])]) if (it.type === "action" && (it.system?.moment || it.system?.trigger?.moment) && !out.has(it.name)) out.set(it.name, it);
  }
  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/* ------------------------------------------------------------------ the creatures */
let ids = 0;
/** A token and its creature. o: { disp, items, statuses, effects (names), system, flags, tags, hearing }. */
export function mkTok(id, x, y, o = {}) {
  const items = o.items ?? [], flags = o.flags ?? {};
  const t = { id, name: o.name ?? id, document: { id, uuid: `Scene.s.Token.${id}`, x: x * 100, y: y * 100, width: 1, height: 1, disposition: o.disp ?? 1, hidden: false, elevation: 0 }, setTarget() {} };
  const effects = (o.effects ?? []).map(n => ({ id: `fx${++ids}`, name: n, disabled: false, statuses: new Set(), flags: {}, getFlag: () => undefined }));
  t.actor = {
    documentName: "Actor", uuid: `Actor.${id}`, id, name: o.name ?? id, type: "npc", img: "",
    system: { pool: 30, totalDamage: 0, reach: 1, bloodied: false, strained: false, senses: { hearing: o.hearing ?? 10 }, tags: new Set(o.tags ?? []), ...(o.system ?? {}) },
    statuses: new Set(o.statuses ?? []), effects, itemTypes: { action: items, weapon: [] }, items: { get: i => items.find(x => x.id === i), [Symbol.iterator]: () => items[Symbol.iterator]() },
    getFlag: (ns, k) => (ns === "twod12" ? flags[k] : undefined), getActiveTokens: () => [t], testUserPermission: () => true
  };
  return t;
}
/** A melee claw: gives its creature a threat of 1 (flanking.mjs threatProfile), as its melee Basic attack. */
const claw = () => ({ id: "claw", name: "Claw", type: "action", getFlag: () => undefined, system: { basicAttack: true, traits: new Set(["melee", "strike"]), distance: "", versions: [{ ap: 1, t2: [{ dice: "1d6" }] }], frequency: "atwill" } });
/** The shipped Reaction as an item the readers see (its traits a Set, as the data model makes them). */
export function asItem(it) {
  const s = JSON.parse(JSON.stringify(it.system));
  s.traits = new Set(s.traits ?? []);
  if (!s.versions?.length) s.versions = [{ ap: 1 }];
  return { id: it._id ?? "rx", name: it.name, type: "action", getFlag: () => undefined, system: s };
}

/* ------------------------------------------------------------------ the corpus */
// Each event: { id, kind, ...its creatures and facts }. reactor: the reactor's own state (prone, shield, bloodied, judged (it Judged E), bound
// (A is its Bound Ally)). The kinds: turnEnd, move, use, roll, dmgWould, downWould, landed, forced, save, markDown.
export const CORPUS = [
  { id: "te-enemy-adj", kind: "turnEnd", who: "E", E: [1, 0] },
  { id: "te-enemy-2", kind: "turnEnd", who: "E", E: [2, 0] },
  { id: "te-ally-adj", kind: "turnEnd", who: "A", A: [1, 0] },
  { id: "mv-enemy-leaves-2", kind: "move", who: "E", path: [[2, 0], [3, 0], [4, 0]] },
  { id: "mv-enemy-far", kind: "move", who: "E", path: [[4, 0], [5, 0], [6, 0]] },
  { id: "mv-enemy-into-adj", kind: "move", who: "E", path: [[4, 0], [3, 0], [2, 0], [1, 0]] },
  { id: "mv-enemy-adj-to-adj", kind: "move", who: "E", path: [[1, 0], [1, 1]] },
  { id: "mv-ally-near", kind: "move", who: "A", path: [[1, 0], [2, 0]] },
  { id: "use-enemy-round", kind: "use", who: "E", E: [3, 0], freq: "round", traits: ["arms"], targets: ["A"], A: [0, 1] },
  { id: "use-enemy-encounter", kind: "use", who: "E", E: [3, 0], freq: "encounter", traits: ["arms"], targets: ["A"], A: [0, 1] },
  { id: "use-enemy-atwill", kind: "use", who: "E", E: [3, 0], freq: "atwill", traits: ["arms"], targets: ["A"], A: [0, 1] },
  { id: "use-enemy-round-reaction", kind: "use", who: "E", E: [3, 0], freq: "round", reaction: true, traits: ["arms"], targets: ["A"], A: [0, 1] },
  { id: "use-enemy-round-deaf", kind: "use", who: "E", E: [3, 0], freq: "round", traits: ["arms"], targets: ["A"], A: [0, 1], deaf: "E" },
  { id: "use-enemy-round-far", kind: "use", who: "E", E: [7, 0], freq: "round", traits: ["arms"], targets: ["A"], A: [0, 1] },
  { id: "use-ally-round", kind: "use", who: "A", A: [2, 0], freq: "round", traits: ["arms"], targets: ["E"], E: [3, 0] },
  { id: "use-strike-adj-ally", kind: "use", who: "E", E: [2, 1], freq: "atwill", traits: ["melee", "strike", "weapon"], targets: ["A"], A: [1, 1] },
  { id: "use-strike-adj-ally-shield", kind: "use", who: "E", E: [2, 1], freq: "atwill", traits: ["melee", "strike", "weapon"], targets: ["A"], A: [1, 1], reactor: { shield: true } },
  { id: "use-strike-ally2-shield", kind: "use", who: "E", E: [3, 0], freq: "atwill", traits: ["melee", "strike", "weapon"], targets: ["A"], A: [2, 0], reactor: { shield: true, reach: 2 } },
  { id: "use-strike-self", kind: "use", who: "E", E: [1, 0], freq: "atwill", traits: ["melee", "strike", "weapon"], targets: ["R"], reactor: { shield: true } },
  { id: "roll-t1-self", kind: "roll", who: "E", E: [1, 0], traits: ["melee", "strike", "weapon"], targets: ["R"], tiers: { R: 1 } },
  { id: "roll-t2-self", kind: "roll", who: "E", E: [1, 0], traits: ["melee", "strike", "weapon"], targets: ["R"], tiers: { R: 2 } },
  { id: "roll-t3-self", kind: "roll", who: "E", E: [1, 0], traits: ["melee", "strike", "weapon"], targets: ["R"], tiers: { R: 3 } },
  { id: "roll-t1-ally", kind: "roll", who: "E", E: [3, 0], traits: ["ranged", "strike", "weapon"], targets: ["A"], A: [1, 0], tiers: { A: 1 } },
  { id: "dw-strike-ally", kind: "dmgWould", who: "E", E: [2, 0], target: "A", A: [1, 0], traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], reaches: true },
  { id: "dw-strike-ally-far", kind: "dmgWould", who: "E", E: [7, 0], target: "A", A: [6, 0], traits: ["ranged", "strike", "weapon"], strike: true, direct: true, pools: ["B"], reaches: true },
  { id: "dw-strike-ally-guarded", kind: "dmgWould", who: "E", E: [2, 0], target: "A", A: [1, 0], traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], reaches: false, reactor: { judged: "E" } },
  { id: "dw-allystrike-ally", kind: "dmgWould", who: "B", B: [2, 0], target: "A", A: [1, 0], traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], reaches: true },
  { id: "dw-judged-strike-ally", kind: "dmgWould", who: "E", E: [2, 0], target: "A", A: [1, 0], traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], reaches: true, reactor: { judged: "E" } },
  { id: "dw-judged-spell-ally", kind: "dmgWould", who: "E", E: [2, 0], target: "A", A: [1, 0], traits: ["magical", "spell"], strike: false, direct: true, pools: ["B"], reaches: true, reactor: { judged: "E" } },
  { id: "dw-strike-self-vigor", kind: "dmgWould", who: "E", E: [1, 0], target: "R", traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], reaches: true },
  { id: "dw-strike-self-resolve", kind: "dmgWould", who: "E", E: [1, 0], target: "R", traits: ["power", "strike"], strike: true, direct: true, pools: ["M"], reaches: true },
  { id: "dw-strike-self-prone", kind: "dmgWould", who: "E", E: [1, 0], target: "R", traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], reaches: true, reactor: { prone: true } },
  { id: "dw-strike-self-guarded", kind: "dmgWould", who: "E", E: [1, 0], target: "R", traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], reaches: false },
  { id: "dw-spell-bound", kind: "dmgWould", who: "E", E: [3, 0], target: "A", A: [1, 0], traits: ["magical", "spell"], strike: false, direct: true, pools: ["B"], reaches: true, reactor: { bound: "A" } },
  { id: "dw-spell-bound-far", kind: "dmgWould", who: "E", E: [5, 0], target: "A", A: [3, 0], traits: ["magical", "spell"], strike: false, direct: true, pools: ["B"], reaches: true, reactor: { bound: "A" } },
  { id: "dw-lingering-bound", kind: "dmgWould", who: "E", E: [3, 0], target: "A", A: [1, 0], traits: ["melee", "strike", "weapon"], strike: false, direct: false, pools: ["B"], reaches: true, reactor: { bound: "A" } },
  { id: "dw-lingering-self", kind: "dmgWould", who: "E", E: [3, 0], target: "R", traits: ["melee", "strike", "weapon"], strike: false, direct: false, pools: ["B"], reaches: true },
  { id: "down-self", kind: "downWould", who: "E", E: [1, 0], target: "R", traits: ["melee", "strike"], strike: true, direct: true },
  { id: "down-ally", kind: "downWould", who: "E", E: [2, 0], target: "A", A: [1, 0], traits: ["melee", "strike"], strike: true, direct: true },
  { id: "ld-melee-self", kind: "landed", who: "E", E: [1, 0], target: "R", traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 5 },
  { id: "ld-melee-self-far", kind: "landed", who: "E", E: [3, 0], target: "R", traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 5 },
  { id: "ld-ranged-self", kind: "landed", who: "E", E: [4, 0], target: "R", traits: ["ranged", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 5 },
  { id: "ld-melee-ally", kind: "landed", who: "E", E: [2, 0], target: "A", A: [1, 0], traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 5 },
  { id: "ld-lingering-self", kind: "landed", who: "E", E: [3, 0], target: "R", traits: ["melee", "strike", "weapon"], strike: false, direct: false, pools: ["B"], dealt: 3 },
  { id: "ld-vigor-self-bloodied", kind: "landed", who: "E", E: [2, 0], target: "R", traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 5, before: {}, after: { bloodied: true }, reactor: { bloodied: true } },
  { id: "ld-vigor-self-bloodied-far", kind: "landed", who: "E", E: [4, 0], target: "R", traits: ["ranged", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 5, before: {}, after: { bloodied: true }, reactor: { bloodied: true } },
  { id: "ld-resolve-self-bloodied", kind: "landed", who: "E", E: [2, 0], target: "R", traits: ["power", "strike"], strike: true, direct: true, pools: ["M"], dealt: 5, before: { bloodied: true }, after: { bloodied: true }, reactor: { bloodied: true } },
  { id: "ld-allystrike-bloodies", kind: "landed", who: "A", A: [2, 1], target: "E", E: [1, 0], traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 5, before: {}, after: { bloodied: true }, tier: 2 },
  { id: "ld-allystrike-t3", kind: "landed", who: "A", A: [2, 1], target: "E", E: [1, 0], traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 5, before: {}, after: {}, tier: 3 },
  { id: "ld-allystrike-t3-guard", kind: "landed", who: "A", A: [2, 1], target: "E", E: [1, 0], traits: ["melee", "strike", "weapon"], strike: true, direct: true, pools: [], dealt: 0, before: {}, after: {}, tier: 3 },
  { id: "ld-allystrike-far", kind: "landed", who: "A", A: [5, 1], target: "E", E: [4, 0], traits: ["ranged", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 5, before: {}, after: { strained: true }, tier: 2 },
  { id: "ld-goblin-down", kind: "landed", who: "E", E: [4, 0], target: "A", A: [5, 0], traits: ["ranged", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 9, wentDown: true, tags: { A: ["goblin"] } },
  { id: "ld-goblin-down-far", kind: "landed", who: "E", E: [5, 0], target: "A", A: [0, 7], traits: ["ranged", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 9, wentDown: true, tags: { A: ["goblin"] } },
  { id: "ld-ally-down", kind: "landed", who: "E", E: [4, 0], target: "A", A: [5, 0], traits: ["ranged", "strike", "weapon"], strike: true, direct: true, pools: ["B"], dealt: 9, wentDown: true },
  { id: "fm-enemy-pushes-self", kind: "forced", who: "E", E: [1, 0], target: "R", traits: ["melee", "strike"] },
  { id: "fm-enemy-pushes-ally-adj", kind: "forced", who: "E", E: [2, 1], target: "A", A: [1, 1], traits: ["melee", "strike"] },
  { id: "fm-enemy-pushes-ally-3", kind: "forced", who: "E", E: [4, 0], target: "A", A: [3, 0], traits: ["melee", "strike"] },
  { id: "sv-magical-self", kind: "save", who: "E", E: [3, 0], target: "R", traits: ["magical", "spell", "save"] },
  { id: "sv-mundane-self", kind: "save", who: "E", E: [3, 0], target: "R", traits: ["arms", "save"] },
  { id: "md-judged-falls", kind: "markDown", target: "E", E: [4, 0], reactor: { judged: "E" } }
];

/** The scene of one event around a reactor that holds `item`: { R, A, B, E, F } tokens and the canvas. */
export function scene(ev, item) {
  const r = ev.reactor ?? {}, tags = ev.tags ?? {};
  const flags = {};
  const R = mkTok("R", 0, 0, { disp: 1, items: [item, claw()], statuses: r.prone ? ["prone"] : [], effects: r.shield ? ["Raised Shield"] : [], system: { bloodied: !!r.bloodied, reach: r.reach ?? 1 }, flags, name: "Reactor" });
  const at = (k, d) => ev[k] ?? d;
  const A = mkTok("A", ...at("A", [0, 3]), { disp: 1, tags: tags.A, name: "Ally" });
  const B = mkTok("B", ...at("B", [0, 4]), { disp: 1, tags: tags.B, name: "Ally2" });
  const E = mkTok("E", ...(ev.kind === "move" && ev.who === "E" ? ev.path.at(-1) : at("E", [6, 6])), { disp: -1, tags: tags.E, name: "Enemy", hearing: ev.deaf === "E" ? 0 : 10 });
  if (ev.kind === "move" && ev.who === "A") { A.document.x = ev.path.at(-1)[0] * 100; A.document.y = ev.path.at(-1)[1] * 100; }
  const T = { R, A, B, E };
  if (r.judged) flags.quarry = { uuid: T[r.judged].document.uuid, kind: "judge", name: T[r.judged].name };
  if (r.bound) flags.marks = { bound: { uuid: T[r.bound].document.uuid, name: T[r.bound].name } };
  globalThis.canvas.tokens.placeables = [R, A, B, E];
  return T;
}
