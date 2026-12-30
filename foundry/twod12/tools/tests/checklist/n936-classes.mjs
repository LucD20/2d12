// foundry/to-test.md, n936-classes (v0.0.936): "The Weaponmaster in creation; levels 1 and 2 only".
// Do: Create a character (New character) with Weaponmaster, pressing nothing but the choices.
// Expect: Body +1 and Instinct +1. It asks for Weapon Training (Master of One or Jack of Trades), 2 of 6 Fundamentals and a Skill Talent. Its
// Modifiers are fixed at Arms +2, Power +1.
// Do: Create one with Sorcerer: Fire Bloodline.  Expect: Its Modifiers are fixed at Power +2, Arms +1.
// Do: Open the Paladin and Archer class items.  Expect: Level 2 shows its cards; neither shows anything at level 3 or higher.
// Do: Give Aveline (level 1) level 2.  Expect: She gains Kindled Wrath, and the window asks for a Combat Talent and a Skill Talent.
// The window is the real CreateWindow (createwin.mjs): the test presses a button only if its own HTML has it, enabled.
import { kit, check, needsEyes, note, done } from "./_kit.mjs";
const K = await kit();
const CW = await K.mod("createwin"), CL = await K.mod("classwindow"), IS = await K.mod("item-sheet"), U = await K.mod("util");
Actor.create = async data => { const a = new K.MiniActor(data); game.actors.set(a.id, a); return a; };
const src = await CW.gatherCreate(), uuid = (list, n) => list.find(x => x.name === n)?.uuid ?? "";
const html = w => CW.crHtml(w.src, w.st), missing = w => CW.crMissing(w.src, w.st).map(m => m[1]);
/** The buttons of the step shown: { act, v, w, x, off }. */
const buttons = w => [...html(w).matchAll(/<(?:button|div|a|i|span)\b[^>]*data-cr="[^"]*"[^>]*>/g)].map(([t]) => { const g = k => K.text(new RegExp(`\\bdata-${k}="([^"]*)"`).exec(t)?.[1] ?? ""); return { act: g("cr"), v: g("v"), w: g("w"), x: g("x"), off: /\sdisabled\b/.test(t) }; });
async function press(w, act, v = "", more = {}) {
  const b = buttons(w).find(b => b.act === act && (!v || b.v === v) && Object.entries(more).every(([k, x]) => b[k] === x));
  if (!b || b.off) throw new Error(`no button ${act} ${v} ${JSON.stringify(more)} on step ${w.st.step}`);
  const el = { dataset: { cr: b.act, v: b.v, w: b.w, x: b.x }, disabled: false };
  await w._click({ target: { closest: () => el } });
}
const step = (w, name) => press(w, "step", String(CW.stepsFor(w.src.classes.find(c => c.uuid === w.st.cls)).indexOf(name)));
const pane = w => K.text(html(w).split('<div class="stage')[1].split("<footer")[0].split('<div class="ol-card">')[0]);
const open = () => { const w = new CW.CreateWindow(src); w.render = () => w; w.close = async () => { w.closed = true; }; return w; };
/** Folk, skills, subjects and name: the same for both characters. */
async function common(w, name) {
  await step(w, "Folk"); await press(w, "folk", uuid(src.folks, "Dwarf")); await press(w, "feat", src.folks.find(f => f.name === "Dwarf").feats[0].uuid);
  await step(w, "Skills"); await press(w, "tal", src.talents[0].uuid);
  for (const b of buttons(w).filter(b => b.act === "skill" && b.w === "1").slice(0, 3)) await press(w, "skill", b.v, { w: "1" });
  w.st.subjects = ["Runes", "Stone"]; w.st.name = name;   // the text boxes
}
/** Presses Create; if a class with fixed Modifiers still asks for them with no button, says so, and lets Quick build fill it so the rest can be read. */
async function create(w, who) {
  const left = missing(w), can = left.filter(t => /Modifiers/.test(t)).length ? (await step(w, "Class"), buttons(w).some(b => b.act === "lead")) : true;
  check(`${who}: with every choice pressed, nothing is left and Create works`, !left.length, { left, "a button for it on the Class step": can });
  if (left.length) {
    await step(w, "Summary"); await press(w, "create");
    note(`${who}: Create answered "${K.notes.at(-1)?.text}" and made no character. Quick build then fills it, and the test goes on with that.`);
    await press(w, "quick");
  }
  await step(w, "Summary"); await press(w, "create");
  return [...game.actors].find(a => a.name === w.st.name) ?? null;
}

// ---- the Weaponmaster
let w = open();
await step(w, "Class"); await press(w, "cls", uuid(src.classes, "Weaponmaster"));
let t = pane(w), n = CW.crNumbers(src, w.st);
check("Weaponmaster: Body +1 and Instinct +1, both fixed (no other Attribute offered)", /Attributes Body \+1 Instinct \+1/.test(t) && n.a.body === 1 && n.a.instinct === 1 && n.a.mind === 0 && n.a.appeal === 0 && !buttons(w).some(b => b.act === "attr"), t.slice(-400));
check('its Modifiers are "Arms +2, Power +1", as text, with no button to change them', /Modifiers Arms \+2, Power \+1/.test(t) && n.arms === 2 && n.power === 1 && !buttons(w).some(b => b.act === "lead"), t.slice(-300));
await press(w, "hh", "vigor");
await step(w, "Level 1"); t = pane(w);
const rowsOf = id => buttons(w).filter(b => ["pick", "rowpick"].includes(b.act) && b.v === id).map(b => src.rows[b.w]?.name).filter((x, i, a) => x && a.indexOf(x) === i);
check("it asks for Weapon Training, one of Master of One and Jack of Trades", /Weapon Training choose one/.test(t) && rowsOf("wm1train").sort().join() === "Jack of Trades,Master of One", rowsOf("wm1train"));
check("and for Fundamentals, 2 of 6", /Fundamentals 0 \/ 2/.test(t) && rowsOf("wm1fund").length === 6, rowsOf("wm1fund"));
const row = name => buttons(w).find(b => ["pick", "rowpick"].includes(b.act) && src.rows[b.w]?.name === name);
for (const name of ["Master of One", ...rowsOf("wm1fund").slice(0, 2)]) { const b = row(name); await press(w, b.act, b.v, { w: b.w }); }
check("and nothing else on that step once these are pressed", !CW.crMissing(src, w.st).some(m => m[0] === 2), missing(w));
const before = missing(w);
await step(w, "Skills");
check("and for a Skill Talent (the Skills step)", before.includes("Skill Talent") && /Skill Talent choose one/.test(pane(w)), before);
await common(w, "Test Weaponmaster");
let a = await create(w, "Weaponmaster");
const cards = () => a.items.map(i => i.name);
check("the character made: Arms +2, Power +1, its two Attributes, its Training, its two Fundamentals and its Skill Talent", !!a && a.system.weaponMod === 2 && a.system.powerMod === 1 && [...a.itemTypes.class[0].system.chosenAttrs].join() === "body,instinct"
  && cards().includes("Master of One") && !cards().includes("Jack of Trades") && a.items.filter(i => i.flags.twod12?.classSection === "wm1fund").length === 2 && a.itemTypes.talent.length === 1, { arms: a?.system.weaponMod, power: a?.system.powerMod, cards: a && cards() });

// ---- the Sorcerer
w = open();
await step(w, "Class"); await press(w, "cls", uuid(src.classes, "Sorcerer: Fire Bloodline"));
t = pane(w); n = CW.crNumbers(src, w.st);
check('Sorcerer: its Modifiers are "Arms +1, Power +2", as text, with no button to change them', /Modifiers Arms \+1, Power \+2/.test(t) && n.power === 2 && n.arms === 1 && !buttons(w).some(b => b.act === "lead"), t.slice(-300));
for (const i of ["0", "1"]) { const b = buttons(w).find(b => b.act === "attr" && b.w === i); if (b) await press(w, "attr", b.v, { w: b.w, x: b.x }); }
await press(w, "hh", "resolve");
await step(w, "Level 1"); { const b = buttons(w).find(b => b.act === "pick"); await press(w, "pick", b.v, { w: b.w }); }
await step(w, "Magic");
for (let k = 0; k < 6 && missing(w).some(m => /^(Paths|Schools)/.test(m)); k++) { const kind = missing(w).some(m => /^Schools/.test(m)) ? "school" : "path", b = buttons(w).find(b => b.act === "mrank" && !b.off && b.v.startsWith(kind) && Number(b.x) > 0); if (!b) break; await press(w, "mrank", b.v, { w: b.w, x: b.x }); }
for (let k = 0; k < 8 && missing(w).some(m => /^Spells/.test(m)); k++) { const b = buttons(w).filter(b => b.act === "mspell" && !b.off && !(w.st.magic?.spells ?? []).includes(b.v))[0]; if (!b) break; await press(w, "mspell", b.v); }
await common(w, "Test Sorcerer");
a = await create(w, "Sorcerer");
check("the character made: Power +2, Arms +1", !!a && a.system.powerMod === 2 && a.system.weaponMod === 1, { arms: a?.system.weaponMod, power: a?.system.powerMod });

// ---- the class items
for (const name of ["Paladin", "Archer"]) {
  const item = K.item(name, "classes"), found = [];
  let h = "";
  for (let L = 1; L <= 15; L++) {
    h = (await IS.TwoD12ItemSheet.prototype._classBook.call({ _seesCode: () => false, isEditable: false, _edit: false, _level: L, item }, item.toObject().system, "")).bookSheet;
    const lv = h.split('<div class="is-lvpane">')[1];
    if (L > 2 && (!/Not written yet\./.test(lv) || /class="is-row|<li/.test(lv))) found.push(L);
    if (L <= 2) check(`${name}: level ${L} shows its cards`, /<li class="is-row/.test(lv) && !/Not written yet/.test(lv));
  }
  check(`${name}: levels 3 to 15 each say "Not written yet." and list no card`, !found.length, found);
  check(`${name}: the list of levels marks Stages 1 to 3 "not written"`, [1, 2, 3].every(s => new RegExp(`Stage ${s}</b><span>not written`).test(h)));
}
note("Each level above 2 still lists the rules every class shares (a Skill Talent or a Talent, a Skill point, an Art): they are the core rules', not the class's.");

// ---- Aveline at level 2: the class window opens for the new level, and it is confirmed
const av = K.actor("Aveline (level 1)"), had = av.items.map(i => i.id).sort().join(), had2 = av.items.size;
let win = null;
CL.ClassWindow.prototype.render = function () { win = this; return this; }; Object.getPrototypeOf(CL.ClassWindow.prototype).close ??= async () => {};
await av.update({ "system.level": 2 });
const change = CL.classLevelChange(av, 1, 2);
for (let i = 0; i < 200 && !win; i++) await new Promise(r => setTimeout(r, 5));
const m = win?._model();
check("Aveline to level 2: the window has Features, Combat Talent and Skill Talent", m?.sections?.map(x => x.s.title).join() === "Features,Combat Talent,Skill Talent", m?.sections?.map(x => x.s.title));
win._click({ target: { closest: () => ({ dataset: {}, disabled: false, hasAttribute: k => k === "data-confirm" }) } });
await change;
check("confirmed: she is level 2, keeps her cards and gains Kindled Wrath", av.system.level === 2 && had.split(",").every(i => av.items.get(i)) && av.items.some(i => i.name === "Kindled Wrath"), { level: av.system.level, had: had2, now: av.items.size });
needsEyes("The New character window and the class window at level 2 opening and closing as you press them.");
done();
