// Run with: node tools/tests/run.mjs (or node tools/tests/t419.mjs)
// v0.0.646 (the roll dialog, option D, step 2): the result box's sum row (rolldlg.mjs sumTerms) says what creatureCalc, oddsOf and result() count:
// one target, three targets, Favored on one target only, 6 Banes, a typed DC, the player view. And the bottom bar: the Target button, no total.
const ROOTURL = new URL("../../", import.meta.url).href;
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const { tierProbs } = await import(ROOTURL + "module/calc.mjs");
const v = { ap: 2, cost: "2 AP", traits: [], meta: { targets: "One creature", vs: "AD" }, tiers: { 1: { parts: [] }, 2: { parts: [] }, 3: { parts: [] } } };
const base = {
  name: "Smite", ap: 2, versions: [v], roll: { mod: 2, name: "Signature" }, multi: false, showOdds: true,
  chips: [
    { id: "fr:0", fx: "fr:0", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Frightened", start: "on" },
    { id: "syn:exh", scope: "shared", row: "flat", kind: "minus", n: 1, label: "Exhausted 1 −1", srcName: "Exhausted 1", start: "on" },
    { id: "feint", fx: "feint", scope: "orc", row: "boons", kind: "boon", n: 3, label: "Feint", start: "on" },
    { id: "prone", fx: "prone", scope: "orc", row: "boons", kind: "boon", n: 1, label: "Prone", start: "on" }
  ],
  creatures: [{ uuid: "orc", name: "Orc Warrior", def: "AD", dc: 13 }], rollModes: [["publicroll", "Public roll"]]
};
const row = (inp, st, uuid) => { const s = RD.sumTerms(inp, st, uuid); return `${s.terms.map(t => `${t.big}${t.small ? ` [${t.small}]` : ""}`).join(" ")} = ${s.total} ${s.vs}`; };
// the total is what the odds are computed from: the same tierProbs on the total
const agrees = (inp, st, uuid) => {
  const s = RD.sumTerms(inp, st, uuid), k = RD.creatureCalc(inp, st, uuid), o = RD.oddsOf(k), p = tierProbs(s.total, k.dc, 0, 0, k.state);
  return s.total === k.mod + k.bbAdd && o[0] === Math.round(p[0] * 100) && o[2] === Math.round(p[2] * 100);
};

console.log("--- one target");
let st = RD.newState(base);
console.log(row(base, st, "orc"), "| agrees:", agrees(base, st, "orc"));
let h = RD.dialogHtml(base, st);
console.log("result box:", (h.match(/class="rd-res"/g) ?? []).length, "| sum rows:", (h.match(/class="rd-sum"/g) ?? []).length, "| a ladder in it:", /class="rd-res">[\s\S]*rd-ladder/.test(h));
console.log("bar:", (h.match(/<footer class="rd-bar">[\s\S]*?<\/footer>/) ?? [""])[0].replace(/<option[\s\S]*?<\/option>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), "| Target in the bar:", /<footer class="rd-bar">[\s\S]*data-act="targetmode"[\s\S]*<\/footer>/.test(h), "| no Net badge:", !h.includes("rd-net"));
// a result() with the same chips: the manual Boons it sends are the ones the row names "by hand"
RD.addManual(st, "shared", "bane"); RD.addManual(st, "shared", "plus");
console.log(row(base, st, "orc"), "| agrees:", agrees(base, st, "orc"), "| result() banes by hand:", RD.result(base, st).banes, "| flat:", RD.result(base, st).mod);

console.log("--- 6 Banes");
st = RD.newState(base);
for (let i = 0; i < 9; i++) RD.addManual(st, "shared", "bane");
console.log(row(base, st, "orc"), "| agrees:", agrees(base, st, "orc"));

console.log("--- three targets, Favored on one only");
const multi = { ...base, multi: true, creatures: [{ uuid: "orc", name: "Orc Warrior", def: "AD", dc: 13 }, { uuid: "gob", name: "Goblin Sneak", def: "AD", dc: 12 }, { uuid: "og", name: "Ogre Chieftain", def: "AD", dc: 15 }] };
st = RD.newState(multi);
RD.addManual(st, "gob", "fav");
for (const c of multi.creatures) console.log(c.name, ":", row(multi, st, c.uuid), "| agrees:", agrees(multi, st, c.uuid));
h = RD.dialogHtml(multi, st);
console.log("sum rows:", (h.match(/class="rd-sum"/g) ?? []).length, "| names over them:", (h.match(/<div class="rd-who">/g) ?? []).length, "| bar:", (h.match(/<span class="rd-foot-live"[^>]*>([\s\S]*?)<\/span>/) ?? [])[1]);
const r = RD.result(multi, st);
console.log("result(): Goblin Sneak favored:", r.perTarget.gob.favored, "| Orc not:", !r.perTarget.orc.favored, "| fx:", r.fx.join(","));

console.log("--- a typed DC (no target)");
const none = { ...base, creatures: [{ uuid: "none", name: "No target", def: "DC", dc: 13, owned: true }] };
st = RD.newState(none); st.noTargetDc = 17;
console.log(row(none, st, "none"), "| the DC field in the row:", /class="rd-sum"[\s\S]*data-field="noTargetDc" value="17"/.test(RD.dialogHtml(none, st)), "| bar:", (RD.dialogHtml(none, st).match(/<span class="rd-foot-live"[^>]*>([\s\S]*?)<\/span>/) ?? [])[1]);

console.log("--- the player view");
const pv = { ...base, hideDef: true };
st = RD.newState(pv);
h = RD.dialogHtml(pv, st);
console.log(row(pv, st, "orc"), "| no ladder:", !h.includes("rd-ladder"), "| no 13:", !/vs 13/.test(h));

console.log("--- a Save Action: no result box, the bar keeps its Save line");
const sv = { ...base, save: { label: "Body Save", dc: 14 }, creatures: [{ uuid: "orc", name: "Orc Warrior", def: "AD", dc: 13 }] };
st = RD.newState(sv); RD.addManual(st, "shared", "bane"); RD.addManual(st, "shared", "bane");
h = RD.dialogHtml(sv, st);
console.log("result box:", h.includes("rd-res"), "| bar:", (h.match(/<span class="rd-foot-live"[^>]*>([\s\S]*?)<\/span><span class="rd-bar-act">/) ?? [])[1]?.replace(/<[^>]+>/g, ""));
