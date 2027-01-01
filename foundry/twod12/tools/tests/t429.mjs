// Run with: node tools/tests/run.mjs (or node tools/tests/t429.mjs)
// v0.0.655 (the sheets pass, item 1; book, Chapter 6, Assess; Chapter 14, Assess and Common knowledge): the Basic Action Assess. Its Check (the user's
// best points among the creature's Assess skills, the higher of Mind and Instinct, against its Assess DC), the groups left to learn, Danger's order
// (an Encounter Action first, then the highest AP cost, skipping what it has used or was told), Hurts' and Weak spot's lines, the stat block's lines,
// the card in the book and Foundry, the compendium creatures' lines, and the wiring (actions.mjs, defense, the roll source, the socket).
globalThis.foundry ??= { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
const ROOTURL = new URL("../../", import.meta.url).href;
const A = await import(ROOTURL + "module/assess.mjs");
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- the Check");
const pc = { attributes: { body: 1, mind: 2, appeal: 0, instinct: 1 }, skills: { survival: 1, spellcraft: 3, religion: 2 } };
const show = c => `${c.label} ${c.mod >= 0 ? "+" : ""}${c.mod} (skill ${c.skill || "none"} ${c.pts}, ${c.attr}) vs DC ${c.dc}${c.rare ? " rare" : ""}`;
console.log("orc (Survival):", show(A.assessCheck(pc, { assess: { skills: [{ key: "survival", dc: 13 }], dc: 13 } })));
console.log("two skills (Religion, Spellcraft) the best:", show(A.assessCheck(pc, { assess: { skills: [{ key: "religion", dc: 13 }, { key: "spellcraft", dc: 16 }], dc: 13 } })));
console.log("Instinct chosen:", show(A.assessCheck(pc, { assess: { skills: [{ key: "spellcraft", dc: 13 }], dc: 13 } }, "instinct")));
console.log("no skill:", show(A.assessCheck(pc, { assess: { skills: [], dc: 13 } })), "| no target:", show(A.assessCheck(pc, null)));
console.log("higher Instinct:", show(A.assessCheck({ attributes: { mind: 0, instinct: 2 }, skills: {} }, { assess: { skills: [{ key: "survival", dc: 14 }], dc: 13 } })), "| an unknown skill ignored:", A.assessCheck(pc, { assess: { skills: ["cooking"] } }).skill === "");

console.log("--- the groups");
const ks = list => list.map(g => g.k).join(", ");
console.log("all:", ks(A.openGroups()), "| Hurts and Guard known:", ks(A.openGroups({ groups: ["hurts", "guard"] })), "| no Danger left:", ks(A.openGroups({ groups: ["weak"] }, false)));
const acts = [{ name: "Crushing Grip", frequency: "atwill", ap: 1 }, { name: "Great Sweep", frequency: "round", ap: 2 }, { name: "Hurled Goblin", frequency: "round", ap: 2 },
  { name: "Crack the Ground", frequency: "encounter", ap: 2 }, { name: "Backhand", frequency: "turn", ap: 1, reaction: true }];
const order = []; let skip = [];
for (let n; (n = A.dangerNext(acts, skip)); ) { order.push(n.name); skip = [...skip, n.name]; }
console.log("Danger's order:", order.join(" > "), "| Crack the Ground used:", A.dangerNext(acts, ["crack the ground"])?.name);
console.log("kind:", A.kindName("Orc Warrior 2"), "|", A.kindName("Goblin Sneak (Elite)"), "| key:", A.kindKey("Orc Warrior 3"));
console.log("Hurts:", A.hurtsText({ resist: { Ps: 3 }, weak: { Ho: 3 }, immune: ["Co"] }), "| none:", A.hurtsText({}));
console.log("Weak spot:", A.weakSpot({ body: 10, mind: 12, appeal: 11, instinct: 10 }).text);

console.log("--- the stat block, the book and Foundry");
const { assessLines } = A;
console.log(assessLines({ assess: { skills: [{ key: "survival", dc: 13 }, { key: "religion", dc: 16 }], dc: 13 }, commonKnowledge: "<p>Orcs fight <b>harder</b> once they bleed.</p>" }).join(" | "), "||", assessLines({}).join(" | "));
console.log("skills:", Object.values(TWOD12.skills).map(s => `${s.label} ${s.attrs.map(a => a[0].toUpperCase()).join("/")}`).join(", "));
const book = JSON.parse(fs.readFileSync(new URL("../../book/cards/basic-actions.json", ROOTURL), "utf8")).cards.find(c => c.name === "Assess");
console.log("book card:", book.frequency, book.traits.join("/"), book.vs, book.versions[0].tiers.join(" / "));
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
console.log("Foundry:", BASIC_ACTIONS.assess?.vs, BASIC_ACTIONS.assess?.traits?.join("/"), "| groups:", TWOD12.basicGroups.find(g => g.names.includes("Assess"))?.key, TWOD12.hudBasicGroups.find(g => g.names.includes("Assess"))?.key);
const ch6 = fs.readFileSync(new URL("../../book/rules-src/06-basic-actions.md", ROOTURL), "utf8"), ch11 = fs.readFileSync(new URL("../../book/rules-src/11-folk.md", ROOTURL), "utf8");
console.log("Chapter 6 shows it:", /@@CARD:Advance@@\n\n@@CARD:Assess@@/.test(ch6), "| Quick Study's box gone:", !/Quick Study can't be used yet/.test(ch11));
const C = src("tools/content.mjs");
console.log("compendium lines:", ["goblins come|Goblins come", "Holy things", "Orcs fight", "An ogre throws"].map(t => new RegExp(t).test(C)).join(" "), (C.match(/assess: \{ skills: \[\{ key: "(\w+)", dc: 13 \}\], dc: 13 \}/g) ?? []).length);
const ACT = src("module/actions.mjs");
console.log("wiring:", /basicKey === "assess"\) \{\s*const \{ assessCheck \}/.test(ACT), /assessAfterRoll\(actor, tA/.test(ACT), /vs === "assess"\) return null/.test(src("module/defense.mjs")),
  /it\?\.vs === "assess" \? \{ check: true \}/.test(src("module/rollsource.mjs")), /registerAssessSocket\(\)/.test(src("module/twod12.mjs")));
