// Run with: node tools/tests/run.mjs (or node tools/tests/t421.mjs)
// v0.0.647 (the roll dialog, option D, step 3; the build plan's first guard, "shown, not rolled"): what the ledger shows On (or Counted for less) is
// exactly what result().fx sends, and an Off, Your choice or Doesn't apply line is never sent. One target and several, every switch tried.
const ROOTURL = new URL("../../", import.meta.url).href;
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const v = { ap: 1, cost: "1 AP", traits: [], meta: { vs: "AD" }, tiers: { 1: { parts: [] }, 2: { parts: [] }, 3: { parts: [] } } };
const chips = [
  { id: "prone", fx: "prone", scope: "orc", row: "boons", kind: "boon", n: 1, label: "Prone", start: "on" },
  { id: "cov", fx: "cov", scope: "orc", row: "banes", kind: "bane", n: 2, bb: "field", label: "Medium cover", start: "on" },
  { id: "rng", fx: "rng", scope: "orc", row: "banes", kind: "bane", n: 1, bb: "field", label: "Long range", start: "on" },
  { id: "dn", fx: "dn", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Daunted", start: "na", why: "not now" },
  { id: "opt", fx: "opt", scope: "shared", row: "boons", kind: "boon", n: 1, label: "Steady", start: "off" },
  { id: "hid", fx: "hid", scope: "gob", row: "banes", kind: "doom", n: 1, label: "Hidden", start: "on" },
  { id: "fr", fx: "fr", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Frightened", start: "on" }
];
const one = { name: "A", ap: 1, versions: [v], roll: { mod: 2, name: "Body" }, multi: false, chips, creatures: [{ uuid: "orc", name: "Orc Warrior", def: "AD", dc: 13 }] };
const many = { ...one, multi: true, creatures: [{ uuid: "orc", name: "Orc Warrior", def: "AD", dc: 13 }, { uuid: "gob", name: "Goblin Sneak", def: "AD", dc: 12 }] };
const shownOn = (inp, st) => RD.ledger(inp, st).flatMap(g => [...g.lines, ...(g.subs ?? []).flatMap(s => s.lines)]).filter(l => l.state === "on" || l.state === "less").map(l => chips.find(c => c.id === l.id)?.fx).filter(Boolean).sort().join(",");
const shownOff = (inp, st) => RD.ledger(inp, st).flatMap(g => [...g.lines, ...(g.subs ?? []).flatMap(s => s.lines)]).filter(l => !["on", "less", "fixed"].includes(l.state)).map(l => l.id);
let ok = 0, bad = [];
for (const [name, inp] of [["one target", one], ["two targets", many]]) {
  const ids = chips.filter(c => c.start !== "na").map(c => c.id);
  for (let mask = 0; mask < 1 << ids.length; mask++) {
    const st = RD.newState(inp);
    ids.forEach((id, i) => { if (mask & (1 << i)) RD.toggleChip(st, chips.find(c => c.id === id)); });
    const sent = [...RD.result(inp, st).fx].sort().join(","), on = shownOn(inp, st), off = shownOff(inp, st);
    if (sent === on && !off.some(id => RD.result(inp, st).fx.includes(id))) ok++; else bad.push(`${name} ${mask}: shown ${on} sent ${sent}`);
  }
  console.log(name, ": the lines shown On are the ones sent, in every switch:", bad.length === 0);
}
console.log("cases:", ok, "| mismatches:", bad.slice(0, 3).join(" ; ") || "none");
// the n/a line is never sent, even when someone tries to switch it
const st = RD.newState(one); RD.toggleChip(st, chips.find(c => c.id === "dn"));
console.log("n/a never sent:", !RD.result(one, st).fx.includes("dn"));
