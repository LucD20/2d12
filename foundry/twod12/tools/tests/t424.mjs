// Run with: node tools/tests/run.mjs (or node tools/tests/t424.mjs)
// v0.0.650 (the roll dialog, option D, step 6): a Save Action's "Their Saves": what the dialog shows for a target equals what its Save card starts
// with: the dialog's sum (rolldlg.mjs theirSave) against inline.mjs saveExtraMods with the cfg actions.mjs builds (calc.mjs saveTurned, the
// Nonlethal switch) and the target's own row. And the Save card's "Roll all" reads saveStartMods, the same function rollinput.mjs reads.
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.Combat ??= class {}; globalThis.Hooks ??= { on() {}, once() {} }; globalThis.CONFIG ??= {}; globalThis.foundry ??= {}; globalThis.foundry.utils ??= { deepClone: o => JSON.parse(JSON.stringify(o)), debounce: f => f, setProperty() {} }; globalThis.foundry.applications ??= { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }; globalThis.game ??= { settings: { get: () => true } };
globalThis.game ??= { user: { isGM: true, targets: new Set() }, settings: { get: () => false } };
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const I = await import(ROOTURL + "module/inline.mjs");
const { saveTurned, bbCount, bbResolve } = await import(ROOTURL + "module/calc.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const v = { ap: 2, cost: "2 AP", traits: [], meta: {}, tiers: { 1: { parts: [] }, 2: { parts: [] }, 3: { parts: [] } } };
// the targets' own (what rollinput.mjs gets from saveStartMods): the orc is Vulnerable 1, the goblin behind Low cover from the area
const rows = { orc: { mods: [{ id: "syn:save:vul", name: "Vulnerable 1", boons: 0, banes: 1, match: true }] }, gob: { mods: [{ id: "syn:save:cover", name: "Low cover", boons: 1, banes: 0, bb: "field", match: true }] } };
const inp = { name: "Blood Bloom", ap: 2, multi: true, versions: [v], roll: { mod: 3, name: "Power" },
  save: { label: "Body Save", dc: 14, targets: { orc: { attr: "Body", mod: 2, mods: rows.orc.mods }, gob: { attr: "Body", mod: 1, mods: rows.gob.mods } } },
  chips: [{ id: "syn:exh", fx: "syn:exh", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Exhausted 1", start: "on" },
    { id: "syn:nl", scope: "shared", row: "damage", kind: "boon", n: 1, special: "nl", label: "Nonlethal: +1 Boon on each Save", start: "off" }],
  creatures: [{ uuid: "orc", name: "Orc Warrior", def: "DC", dc: 14 }, { uuid: "gob", name: "Goblin Sneak", def: "DC", dc: 14 }] };
// the card's side, as actions.mjs builds cfg (the user's Boons and Banes from the dialog, then saveTurned)
const cardStart = (st, uuid) => {
  // independent of the dialog's own sums: the user's Boons and Banes as actions.mjs reads them (the ids sent in fx, then what was added by hand)
  const r0 = RD.result(inp, st), fxOn = inp.chips.filter(c => r0.fx.includes(c.fx));
  const ub0 = fxOn.filter(c => c.kind === "boon").reduce((t, c) => t + c.n, 0) + r0.boons, un0 = fxOn.filter(c => c.kind === "bane").reduce((t, c) => t + c.n, 0) + r0.banes;
  const own = saveTurned(ub0, un0, r0.favored === "on", r0.doomed === "on"), cfg = { attr: "body", boon: 0, bane: 0 };
  if (RD.result(inp, st).switchNl) { cfg.boon += 1; cfg.nlSwitched = true; }
  if (own.boons) { cfg.boon += own.boons; cfg.userBanes = own.boons; }
  if (own.favored) cfg.userDoomed = true;
  const all = I.saveExtraMods(cfg, rows[uuid]), n = bbCount(all.map(m => ({ boons: m.boons, banes: m.banes, bb: m.bb }))), r = bbResolve(n.boons, n.banes, all.some(m => m.favored), all.some(m => m.doomed));
  return `${n.boons}/${n.banes}/${r.state}`;
};
const shown = (st, uuid) => { const t = RD.theirSave(inp, st, uuid); return `${t.boons}/${t.banes}/${t.state}`; };
const cases = [["as it opens", st => st], ["3 Banes by hand", st => { for (let i = 0; i < 3; i++) RD.addManual(st, "shared", "bane"); return st; }], ["Doomed by hand", st => { RD.addManual(st, "shared", "doom"); return st; }],
  ["Nonlethal switched", st => { RD.toggleChip(st, inp.chips[1]); return st; }], ["2 Boons (they don't count)", st => { RD.addManual(st, "shared", "boon"); RD.addManual(st, "shared", "boon"); return st; }]];
for (const [name, f] of cases) { const st = f(RD.newState(inp)); console.log(`${name}: orc ${shown(st, "orc")} card ${cardStart(st, "orc")} | gob ${shown(st, "gob")} card ${cardStart(st, "gob")} | equal: ${shown(st, "orc") === cardStart(st, "orc") && shown(st, "gob") === cardStart(st, "gob")}`); }
const st = RD.newState(inp); for (let i = 0; i < 2; i++) RD.addManual(st, "shared", "bane"); st.fold["g:each"] = true;
const L = RD.ledger(inp, st).find(g => g.id === "each");
console.log("Their Saves:", L.foldText);
for (const s of L.subs) console.log(`  ${s.name} [${s.def}]: ${s.lines.map(l => `${l.amount} ${l.name}`).join(" | ")}`);
console.log("Roll all reads saveStartMods:", src("module/inline.mjs").includes("const { fx: fxList, extra: extraMods } = saveStartMods(actor, cfg, await liveRow(st, row), fromSet);"), "| rollinput too:", src("module/rollinput.mjs").includes("I.saveStartMods(ta,"));
