// Run with: node tools/tests/run.mjs (or node tools/tests/t427.mjs)
// v0.0.653 (Lucas, 2026-12-04, the Check window's mockup foundry/mockups/pt26/check-window/ and his answers): checkwindow.mjs in the roll dialog's
// option D: the card's head with the roller, "Against", the Tiers; "The roll" open at first (the fixed row, a line a source, the notes); the result
// box with the DC a field; the bar (roll mode, Target, Roll; no Cancel). It answers askRoll's result as before, plus the roll mode, vs and the extra
// sources. Smite's light: its Hide Bane is a rule now (it was a note "Hide isn't written yet").
globalThis.foundry = { applications: { api: { ApplicationV2: class {} } }, utils: {} };
globalThis.game = { settings: { get: () => false } };
const ROOTURL = new URL("../../", import.meta.url).href;
const CW = await import(ROOTURL + "module/checkwindow.mjs");
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const txt = h => h.replace(/<input[^>]*value="(\d+)"[^>]*>/g, "[$1]").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

console.log("--- an Unconscious creature's Body Save: Doomed with its reason, Sickened, Daunted that doesn't apply");
const e = { title: "Body Save", heading: "Body Save", actorName: "Durgan", attrKey: "body", baseMod: 3, dc: 13, doomed: true, doomedLabel: "Unconscious (Doomed)", doomedWhy: "Unconscious: all your Rolls are Doomed",
  rollModes: [["publicroll", "Public Roll"], ["gmroll", "Private GM Roll"]], rollMode: "publicroll", notices: [], notes: [],
  mods: [{ id: "a:0", name: "Sickened 1", banes: 1, boons: 0, match: true, where: "on you", lasts: "EoE", text: "1 Bane." }, { id: "b:0", name: "Daunted", banes: 1, boons: 0, match: false, naWhy: "you don't see Ogre Chieftain now" }] };
let rst = CW.checkState(e), h = CW.checkRollHtml(e, rst);
console.log("head:", txt(h.match(/<div class="rdc-head[^"]*">[\s\S]*?<\/div>/)[0]), "| no Cancel:", !/Cancel/.test(h), "| width:", CW.CheckRollWindow.DEFAULT_OPTIONS.position.width, "| classes:", CW.CheckRollWindow.DEFAULT_OPTIONS.classes.join(" "));
console.log("The roll open at first:", /data-key="ck:roll" aria-expanded="true"/.test(h), "| lines:", [...h.matchAll(/<div class="rd-line (\w+)(?: live)?">[\s\S]*?<span class="rd-lname">([^<]*)<\/span>/g)].map(m => `${m[2]} (${m[1]})`).join(", "));
console.log("sum row:", txt(h.match(/<div class="rd-sum">[\s\S]*?<\/div>/)[0]), "| bar:", txt(h.match(/<footer class="rd-bar">[\s\S]*?<\/footer>/)[0]));
console.log("result:", JSON.stringify(CW.checkResult(e, rst)));
RD.toggleChip(rst, RD.chipsOf(CW.checkInput(e), rst, "shared").find(c => c.id === "b:0"));
RD.addManual(rst, "shared", "boon"); RD.addManual(rst, "shared", "plus"); rst.noTargetDc = 15; rst.rollMode = "gmroll";
RD.toggleChip(rst, RD.chipsOf(CW.checkInput(e), rst, "shared").find(c => c.id === "def:doom"));
console.log("Daunted counted, a Boon and +1 by hand, DC 15, Doomed off, GM roll:", JSON.stringify(CW.checkResult(e, rst)));
console.log("sum row then:", txt(CW.checkRollHtml(e, rst).match(/<div class="rd-sum">[\s\S]*?<\/div>/)[0]));
rst.fold["ck:roll"] = true;
console.log("folded:", txt(CW.checkRollHtml(e, rst).match(/<button type="button" class="rd-gh"[\s\S]*?<\/button>/)[0]));

console.log("--- Tumble's Check against two creatures: the named Bane, Against, Target; a note as a line; the card's Modifier");
const d = { title: "Instinct Check", heading: "Instinct Check", actorName: "Sylwen", attrKey: "instinct", baseMod: 3, dc: 14, adj: 1, adjLabel: "Tumble", vs: { names: "Goblin Sneak, Orc Warrior", dc: 14, banes: 1, count: 2 }, canTarget: true,
  mods: [{ id: "syn:vs", name: "A second creature", banes: 1, boons: 0, match: true }], notices: [], notes: [{ name: "Smite (Bright light 1)", title: "Smite", text: "A note." }], rollModes: [] };
rst = CW.checkState(d); h = CW.checkRollHtml(d, rst);
console.log("Against:", txt(h.match(/<div class="rdc-l"><b>Against[\s\S]*?<\/div>/)[0]), "| Target:", /data-act="targetmode"/.test(h), "| no roll mode:", !/rd-mode/.test(h));
console.log("lines:", [...h.matchAll(/<div class="rd-line (\w+)(?: live)?">[\s\S]*?<span class="rd-amt[^"]*">([^<]*)<\/span>[\s\S]*?<span class="rd-lname">([^<]*)<\/span>/g)].map(m => `${m[2]} ${m[3]} (${m[1]})`).join(", "));
console.log("result:", JSON.stringify(CW.checkResult(d, rst)));
const I = src("module/inline.mjs"), W = src("module/checkwindow.mjs");
// v0.0.771 (P1, C6): Target reads the creatures again and rebuilds the list (their rules on rolls against them)
console.log("the creatures past the first are a named source:", I.includes('const vsMod = v => (v?.banes ? [{ id: "syn:vs", name: v.banes === 1 ? "A second creature"') && I.includes("banes: cfg.bane,\n"), "| Target reads them again:", I.includes("retarget: cfg.dcTargets ? async () => { const l = listNow(), v = vsFor(l);") && W.includes("const { mods, ...r } = (await this.st.retarget?.()) ?? {};"));
console.log("the roll mode reaches the chat: the sheet", src("module/actor-sheets.mjs").includes('rollMode: data.rollMode ?? ""'), "| the card's Check and Save", (I.match(/\.\.\.mode\b/g) ?? []).length, "| Shake Off", I.includes("rolls: chk.rolls, ...rollModeData(data.rollMode)"), "| the Save card has none:", I.includes("noRollMode: true"));

console.log("--- Smite's light: its Hide Bane is a rule");
const C = await import(ROOTURL + "tools/content.mjs");
const sm = Object.values({ ...C, ...await import("./_made-up.mjs") }).filter(Array.isArray).flat().find(x => x?.name === "Smite (Bright light 1)");
console.log(JSON.stringify(sm?.system?.rules?.find(r => r.ruleType === "rolls")?.when), "| no note:", !JSON.stringify(sm?.system?.rules ?? []).includes("Hide isn't written yet"));
