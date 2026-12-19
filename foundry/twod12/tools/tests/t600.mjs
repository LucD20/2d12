// Run with: node tools/tests/run.mjs (or node tools/tests/t600.mjs)
// v0.0.882 (Lucas, 2026-12-19: "Withc: Mind fixed, other is a choice, Kine body fixed, other is a choice"): a class's Attribute pair with
// one Attribute is a fixed increase. It needs no choice, counts in the Attribute list, reads "Mind +1", and the other pairs can't take it.
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const L = await import(ROOTURL + "module/classlevels.mjs");
const CS = await import(ROOTURL + "module/classsheet.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const cls = pairs => ({ levels: [{ sections: [{ id: "a1", title: "Attribute increases", kind: "attr", pairs }] }] });

const witch = cls([{ a: "mind", b: "" }, { a: "body", b: "instinct" }]);
const m = L.levelModel(witch, 1, {}).sections.find(x => x.kind === "attr");
check("the fixed pair needs no choice: Choose 1", m.need === 1 && m.pill === "Choose 1", m.pill);
check("the fixed pair is chosen already", m.pairs[0].fixed && m.pairs[0].chosen === "mind" && !m.pairs[0].free.length, m.pairs[0]);
check("the Attribute list counts it with no pick", JSON.stringify(L.attrList(witch, 1, {})) === '["mind"]', L.attrList(witch, 1, {}));
check("with the choice made", JSON.stringify(L.attrList(witch, 1, { a1: [null, "body"] })) === '["mind","body"]', L.attrList(witch, 1, { a1: [null, "body"] }));
check("the class line reads it", L.attrLine(witch) === "Mind +1, Body or Instinct +1", L.attrLine(witch));
check("the class sheet reads it", CS.attrText(witch) === "Mind +1, Body or Instinct +1", CS.attrText(witch));
const kin = cls([{ a: "body", b: "" }, { a: "body", b: "appeal" }]);
const k = L.levelModel(kin, 1, {}).sections.find(x => x.kind === "attr");
check("another pair can't take the fixed Attribute", JSON.stringify(k.pairs[1].free) === '["appeal"]', k.pairs[1].free);
const old = cls([{ a: "mind", b: "appeal" }, { a: "body", b: "instinct" }]);
check("two-Attribute pairs are unchanged", L.attrLine(old) === "Mind or Appeal +1, Body or Instinct +1" && L.levelModel(old, 1, {}).sections[0].need === 2, L.attrLine(old));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
