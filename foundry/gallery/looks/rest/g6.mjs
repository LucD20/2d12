// Group 6: the character creation window (createwin.mjs crHtml) on the compendium's folks, classes and Skill Talents (gallery/data.json), at its
// Folk, Level 1, Skills and Summary steps, and the Choices window of a built character (choiceswin.mjs choicesHtml). The picks are Quick build's.
import { draw, ready, win, docsOf } from "./lib2.mjs";
const CW = await import("../../../twod12/module/createwin.mjs"), CH = await import("../../../twod12/module/choiceswin.mjs");
const order = n => ({ Human: 0, Dwarf: 1, Elf: 2, Paladin: 0, Archer: 1 })[n] ?? 9;
const src = await CW.gatherSrc({ folkDocs: docsOf("folk").sort((a, b) => order(a.name) - order(b.name)), classDocs: docsOf("class").filter(d => d.system.levels?.length).sort((a, b) => order(a.name) - order(b.name)), talentDocs: docsOf("talent").filter(d => d.system.group === "skill") });
let st = CW.crState(src);
const frame = (html, cls = "twod12 crwin", title = "New character") => win(title, cls, html, { w: 860 });
await draw("cr-folk", "Creation window, step 1 (Folk): nothing chosen yet; the step line, the numbers so far, the list at the left, Back disabled", () => frame(CW.crHtml(src, st)));
st = CW.crQuick(src, st); st.name = "Aveline";
const lv = CW.stepsFor(src.classes.find(c => c.uuid === st.cls)).indexOf("Level 1");
// one row's card open, as a click on the row opens it
const firstRow = Object.keys(src.rows).find(u => src.rows[u].type === "action" && CW.crHtml(src, { ...st, step: lv }).includes(u));
await draw("cr-class", "Creation window, step 2 (Class): chosen; the Attribute pairs and the Defense points pressed", () => frame(CW.crHtml(src, { ...st, step: 1 })));
await draw("cr-level", "Creation window, step 3 (Level 1): the granted cards, a choice made, one card open", () => frame(CW.crHtml(src, CW.crAct(src, { ...st, step: lv }, "open", firstRow ?? ""))));
const sk = CW.stepsFor(src.classes.find(c => c.uuid === st.cls)).indexOf("Skills");
await draw("cr-skills", "Creation window, Skills: the points spent, the steppers, the Skill Talent", () => frame(CW.crHtml(src, { ...st, step: sk })));
await draw("cr-sum", "Creation window, Summary: the name plate, everything chosen, Create", () => frame(CW.crHtml(src, { ...st, step: sk + 1 })));
const v = CH.choicesView({ built: true, level: 1, gm: true, chooses: true });
await draw("ch", "Choices window of a built character (the GM's view: confirmed, Close and Save folk)", () => frame(CH.choicesHtml(src, { ...st, step: 2 }, { ...v, openCount: 1, openSlots: 1 }), "twod12 crwin chwin", "Aveline: choices"));
await ready();
