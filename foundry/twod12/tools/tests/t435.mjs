// Run with: node tools/tests/run.mjs (or node tools/tests/t435.mjs)
// v0.0.661 (the sheets pass, item 2, phase 6; Lucas's answer 12; book, Chapter 11: a character has one of its folk's three features, changed on a Rest
// only during Stage 0): the Folk window asks for one of the three (module/folkwindow.mjs), Confirm waits for it; the lock (free before the class, then
// Stage 0 after a Rest, a GM always); the Rest swap offers it during Stage 0; the grant replaces the one the character had (module/grants.mjs).
globalThis.foundry ??= { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
const ROOTURL = new URL("../../", import.meta.url).href;
const W = await import(ROOTURL + "module/folkwindow.mjs");
const P = await import(ROOTURL + "module/pickwindow.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const dwarf = { name: "Dwarf", system: { attributes: { body: 1, mind: 1, appeal: -1, instinct: 1 }, vigor: 4, resolve: 1, speed: 4, reach: 1, steadiness: 1, size: 3 } };
const human = { name: "Human", system: { attributes: {}, pickTwo: true, pickHealth: true, vigor: 3, resolve: 2, speed: 5, reach: 1, size: 3 } };
// v0.0.675 (feature-B): each feature carries its cost, Frequency, card and first line; the section is three rows, the chosen one unfolded
const feats = [{ uuid: "A.1", name: "Stone Blood", cost: "0R", freq: "Encounter", gist: "Reduce the damage by 3.", card: "<div class=\"acard\">CARD-A1</div>" }, { uuid: "A.2", name: "Rooted Line", cost: "0R", freq: "Encounter", gist: "You aren't moved.", card: "<div>CARD-A2</div>" }, { uuid: "F.3", name: "Stone-Sense", cost: "Passive", freq: "", gist: "You sense stone.", card: "<div>CARD-F3</div>" }];
const rowsOf = h => [...h.matchAll(/data-k="([^"]+)" aria-pressed="(true|false)"[^>]*?( disabled)?>.*?class="ff-nm">([^<]+)<\/span><span class="ff-gist">([^<]*)</g)].map(x => `${x[4]}${x[2] === "true" ? " (chosen)" : ""}${x[3] ? " off" : ""}: ${x[5]}`);
const sec = m => m.sections.find(s => s.title === "Folk feature");
const m0 = W.folkPickModel(dwarf, { chosen: [], side: "" }, { feats });
console.log("the Dwarf, nothing chosen:", sec(m0).pill, "| complete:", m0.complete, "|", m0.message, "| rows:", rowsOf(sec(m0).html).join(" / "), "| cards unfolded:", (sec(m0).html.match(/ff-o/g) ?? []).length);
const s1 = W.folkPick({ chosen: [], side: "" }, "feat", "A.1"), m1 = W.folkPickModel(dwarf, s1, { feats });
console.log("Stone Blood chosen:", sec(m1).pill, sec(m1).done, "| complete:", m1.complete, "| on:", rowsOf(sec(m1).html).filter(r => /chosen/.test(r)).join(), "| its card unfolded:", /class="ff-o"><div class="acard">CARD-A1/.test(sec(m1).html), "| the others folded:", !/CARD-A2|CARD-F3/.test(sec(m1).html), "| confirm:", m1.confirm, "|", m1.message);
const h = W.folkPickModel(human, { chosen: ["body"], side: "", feature: "A.1" }, { feats });
console.log("the Human with one Attribute and a feature:", h.complete, "|", h.message);
const hn = W.folkPickModel(human, { chosen: ["body", "mind"], side: "" }, { feats });
console.log("the Human with two Attributes and no feature:", hn.complete, "|", hn.message);
console.log("a folk with no features asks nothing:", !sec(W.folkPickModel(dwarf, {}, {})), W.folkPickModel(dwarf, {}, {}).complete);
const html = P.pickWindowHtml(m1);
console.log("drawn as a list of choices:", html.includes('data-row="feat" data-k="A.1" aria-pressed="true"') && html.includes('class="ff-r"'), "| no hover text:", !/data-tooltip|\stitle="/.test(html));
console.log("--- the lock");
for (const [w, o] of [["before the class", { hasClass: false }], ["Stage 0, no Rest", { hasClass: true }], ["Stage 0, after a Rest", { hasClass: true, rested: true }], ["Stage 1, after a Rest", { hasClass: true, stage: 1, rested: true }], ["the GM at Stage 1", { gm: true, hasClass: true, stage: 1 }], ["an NPC", { character: false, hasClass: true, stage: 2 }]])
  console.log(`  ${w}:`, W.folkFeatureLock(o) || "free");
const ml = W.folkPickModel(dwarf, { feature: "A.1" }, { feats, featLocked: "Locked: the folk feature can only change during Stage 0." });
console.log("locked: the others off, the reason shown:", rowsOf(sec(ml).html).join(" / "), "|", sec(ml).sub);
const both = W.folkPickModel(human, { chosen: ["body", "mind"], side: "", feature: "A.1" }, { feats, locked: "Locked: your level 1 is confirmed." });
console.log("the Attributes locked but the feature free (after a Rest): a confirm:", !!both.confirm, "| both locked: Close only:", W.folkPickModel(human, { chosen: ["body", "mind"], feature: "A.1" }, { feats, locked: "x", featLocked: "y" }).confirm === false);
const fw = src("module/folkwindow.mjs"), gr = src("module/grants.mjs"), as = src("module/actor-sheets.mjs");
console.log("--- wiring: the dropped folk grants the chosen one:", gr.includes("await grantFolkFeature(actor, res.feature)"), "| the old one goes first (and what it granted):", gr.includes('i.getFlag(F, "grantedBy") === "folk"') && gr.includes('["featureId", "talentId"].some(k => gone.has(i.getFlag(F, k)))'),
  "| a Feature through grantFeature, an Action as a copy:", gr.includes('if (doc.type === "feature") return grantFeature(actor, doc, "folk");'), "| the sheet's Choices changes it unless locked:", fw.includes("if (!featLocked && res.feature && res.feature !== folkFeatureOf(actor))"),
  "| the Rest swap offers it during Stage 0:", as.includes('{ k: "folk", l: "Folk feature" }') && as.includes('if (level === "folk")'));
console.log("the first line read from a card:", W.cardGist('<div class="st-l"><b>Trigger</b><span>You take damage.</span></div><div class="st-l"><b>Effect</b><span>Reduce it by <b>3</b> &amp; stand.</span></div><div class="st-l"><b>Tier 1</b><span>x</span></div>'), "|", W.cardGist('<div class="st-l"><b>Passive</b><span>You sense stone.</span></div>'));
