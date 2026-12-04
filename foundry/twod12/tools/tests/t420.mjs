// Run with: node tools/tests/run.mjs (or node tools/tests/t420.mjs)
// v0.0.647 (the roll dialog, option D, step 3): the ledger (rolldlg.mjs ledger / ledgerHtml / lessOf): every line state, a line never moves when
// switched, the fixed row's buttons are the same after any click, the folded group's sum, lessOf's kept Boons and Banes equal bbCount's.
const ROOTURL = new URL("../../", import.meta.url).href;
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const { bbCount } = await import(ROOTURL + "module/calc.mjs");
const v = { ap: 1, cost: "1 AP", traits: [], meta: { vs: "AD" }, tiers: { 1: { parts: [] }, 2: { parts: [] }, 3: { parts: [] } } };
const inp = {
  name: "Quick Shots", ap: 1, versions: [v], roll: { mod: 3, name: "Finesse" }, multi: false,
  chips: [
    { id: "prone", fx: "prone", scope: "orc", row: "boons", kind: "boon", n: 1, label: "Prone", start: "on", text: "Attacks against it gain 1 Boon", where: "on Orc Warrior", lasts: "EoT" },
    { id: "cov", fx: "cov", scope: "orc", row: "banes", kind: "bane", n: 2, bb: "field", label: "Medium cover", start: "on", tip: "Against Orc Warrior: Medium cover" },
    { id: "rng", fx: "rng", scope: "orc", row: "banes", kind: "bane", n: 1, bb: "field", label: "Long range", start: "on", tip: "Range 10" },
    { id: "dn", fx: "dn", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Daunted", start: "na", why: "you don't see Ogre Chieftain now" },
    { id: "opt", fx: "opt", scope: "shared", row: "boons", kind: "boon", n: 1, label: "Steady", start: "off" },
    { id: "syn:nl", scope: "shared", row: "banes", kind: "bane", n: 1, special: "nl", label: "Nonlethal", start: "off" },
    { id: "pass:rz", bonusKey: "rz", scope: "shared", row: "passives", kind: "pass", label: "Radiant Zeal", tag: "+1d6 Ho", start: "on" }
  ],
  notices: [{ text: "Find the Gap: Low cover ignored", active: true, why: "it lowers cover" }],
  creatures: [{ uuid: "orc", name: "Orc Warrior", def: "AD", dc: 13 }], rollModes: [["publicroll", "Public roll"]]
};
const st = RD.newState(inp);
const L = RD.ledger(inp, st);
console.log("groups:", L.map(g => `${g.id}${g.open ? "+" : "-"}`).join(" "), "| all folded at first:", L.every(g => !g.open));
for (const g of L) console.log(`  ${g.title}: ${g.foldText}${g.right ? ` [${g.right}]` : ""}`);
console.log("states:", L[0].lines.map(l => `${l.name}=${l.state}`).join(", "));
console.log("damage:", L.find(g => g.id === "dmg").lines.map(l => `${l.amount} ${l.name}=${l.state}`).join(", "));
console.log("the less line says why:", L[0].lines.find(l => l.id === "rng").text);
console.log("the n/a line says why:", L[0].lines.find(l => l.id === "dn").text);
// a line never moves: the order of the ids is the same after switching any of them
const order = s => RD.ledger(inp, s).flatMap(g => g.lines.map(l => l.id)).join(",");
const before = order(st);
let same = true;
for (const id of ["prone", "cov", "opt", "syn:nl", "pass:rz"]) { const s2 = RD.newState(inp, st); RD.toggleChip(s2, inp.chips.find(c => c.id === id)); if (order(s2) !== before) same = false; }
console.log("a switched line keeps its place:", same);
// the fixed row: open the roll group; its buttons (data-act and data-k in order) are the same after any click
const rowOf = s => { s.fold["g:roll"] = true; const h = RD.dialogHtml(inp, s); return (h.match(/<div class="rd-addrow"[\s\S]*?<\/div>/) ?? [""])[0].match(/data-act="\w+" data-scope="\w+" data-k="\w+"/g).join(" "); };
const r0 = rowOf(RD.newState(inp));
const s3 = RD.newState(inp); for (const k of ["boon", "boon", "bane", "fav", "plus", "minus", "minus"]) RD.addManual(s3, "shared", k);
console.log("the buttons never change:", rowOf(s3) === r0, "| counted on them:", /data-k="boon" aria-label="Add 1 Boon by hand \(2 added\)"/.test(RD.dialogHtml(inp, s3)), "| the +1 / −1 sum:", (RD.dialogHtml(inp, s3).match(/<span class="rd-n flat[^"]*"[^>]*>([^<]*)</) ?? [])[1]);
RD.stepManual(s3, "shared", "boon"); RD.stepManual(s3, "shared", "boon");
console.log("− to zero:", /data-act="unq" data-scope="shared" data-k="boon" aria-label="Take 1 Boon away" disabled/.test(RD.dialogHtml(inp, s3)), "| still the same buttons:", rowOf(s3) === r0);
// lessOf against bbCount: the kept Boons and Banes add up to bbCount's
const all = [...RD.chipsOf(inp, st, "shared"), ...RD.chipsOf(inp, st, "orc")];
const less = RD.lessOf(all, st), on = all.filter(c => RD.chipOn(c, st) && (c.kind === "boon" || c.kind === "bane"));
const kept = kind => on.filter(c => c.kind === kind).reduce((t, c) => t + (less[c.id] ? less[c.id].kept : c.n), 0);
const n = bbCount(on.map(c => (c.kind === "boon" ? { boons: c.n, bb: c.bb } : { banes: c.n, bb: c.bb })));
console.log("lessOf:", JSON.stringify(less), "| kept = bbCount:", kept("boon") === n.boons && kept("bane") === n.banes);
const s4 = RD.newState(inp); RD.addManual(s4, "shared", "fav"); RD.addManual(s4, "shared", "doom");
console.log("Favored and Doomed:", JSON.stringify(RD.lessOf(RD.chipsOf(inp, s4, "shared"), s4)));
// the HTML: an n/a line is not a button; a fixed notice is not one; no hover text
const h = RD.dialogHtml(inp, (() => { const s = RD.newState(inp); for (const g of ["roll", "dmg", "def"]) s.fold[`g:${g}`] = true; return s; })());
console.log("n/a not a button:", /<div class="rd-line na"><div class="rd-ltog">/.test(h), "| notice fixed:", /<div class="rd-line fixed"><div class="rd-ltog">/.test(h), "| no data-tooltip:", !/data-tooltip/.test(h), "| no chip:", !/rd-chip|rd-offtog|rd-chipwrap/.test(h));
