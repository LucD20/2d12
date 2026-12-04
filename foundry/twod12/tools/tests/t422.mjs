// Run with: node tools/tests/run.mjs (or node tools/tests/t422.mjs)
// v0.0.648 (the roll dialog, option D, step 4): a dice rule's line under "The damage" is drawn only when actions.mjs found it changes the dice, its
// tag sits on the Tiers it changes; the Defense's parts (defense.mjs computeDC) add up to its DC and the dialog draws them; a description past 2
// lines is marked for the fade.
const ROOTURL = new URL("../../", import.meta.url).href;
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const tiers = { 1: { parts: [{ pool: "M", t: "1d8", sub: "Ho" }] }, 2: { parts: [{ pool: "M", t: "2d8", sub: "Ho" }] }, 3: { parts: [{ pool: "M", t: "3d8", sub: "Ho" }] } };
const v = (diceBy = null) => ({ ap: 2, cost: "2 AP", traits: [], meta: { vs: "AD" }, tiers, diceBy });
const base = d => ({ name: "Smite", ap: 2, versions: [v(d)], roll: { mod: 2, name: "Signature" }, chips: [],
  creatures: [{ uuid: "orc", name: "Orc Warrior", def: "AD", dc: 14, dcParts: ["10", "+ 3 (Chain Shirt)"], dcFx: [{ name: "Shield of Faith", v: 1 }] }] });
const open = inp => { const st = RD.newState(inp); for (const g of ["roll", "dmg", "def"]) st.fold[`g:${g}`] = true; return st; };

console.log("--- Judged, d8s on Tiers 2 and 3 only");
let inp = base({ name: "Judged", target: "Orc Warrior", tiers: [2, 3] });
let L = RD.ledger(inp, RD.newState(inp)), dmg = L.find(g => g.id === "dmg");
console.log("folded:", dmg.foldText, "| line:", dmg.lines[0].state, dmg.lines[0].amount, dmg.lines[0].name, "|", dmg.lines[0].text);
const h = RD.dialogHtml(inp, open(inp));
const tierTag = n => new RegExp(`rdc-tier t${n}[\\s\\S]*?<span class="rdc-chg">d8 Judged</span>`).test((h.match(new RegExp(`<div class="rdc-l rdc-tier t${n}[\\s\\S]*?</div>`)) ?? [""])[0]);
console.log("the tag on Tier 1:", tierTag(1), "| Tier 2:", tierTag(2), "| Tier 3:", tierTag(3));
console.log("--- no dice rule: no line, no tag");
inp = base(null); L = RD.ledger(inp, RD.newState(inp));
console.log("lines:", L.find(g => g.id === "dmg").lines.length, "| fold:", L.find(g => g.id === "dmg").foldText, "| no tag:", !RD.dialogHtml(inp, open(inp)).includes("d8 Judged"));
console.log("actions.mjs compares the parts with and without the rule:", src("module/actions.mjs").includes("ruleCtx: { ...ruleCtx, profane: false }") && src("module/actions.mjs").includes("JSON.stringify(mk.outcomes?.[n] ?? null) !== JSON.stringify(mk0.outcomes?.[n] ?? null)"));

console.log("--- the Defense's parts");
const def = L.find(g => g.id === "def");
console.log("title:", def.title, "| right:", def.right, "| fold:", def.foldText, "| lines:", def.lines.map(l => `${l.amount} ${l.name}`).join(" | "));
const sum = def.lines.reduce((t, l) => t + Number(String(l.amount).replace("−", "-").replace("+", "")), 0);
console.log("they add up to the DC:", sum === 14);
// computeDC's parts: the base parts and the Effects' apart, adding up to dc (the source, as computeDC needs Foundry's world)
console.log("computeDC returns parts and effects:", /const parts = bits\.slice\(0, bits\.length - bonus\.parts\.length\), effects = bonus\.parts\.map/.test(src("module/defense.mjs")), "| rollinput passes them:", (src("module/rollinput.mjs").match(/dcParts: \w\.dcInfo\.parts/g) ?? []).length);
const pv = { ...base(null), hideDef: true }, dp = RD.ledger(pv, RD.newState(pv)).find(g => g.id === "def");
console.log("player view:", dp.right, dp.foldText, dp.lines.length);

console.log("--- the 2-line fade");
inp = { ...base(null), chips: [{ id: "long", fx: "long", scope: "shared", row: "boons", kind: "boon", n: 1, label: "Long", start: "on", text: "A long sentence. ".repeat(20) }] };
let st = open(inp);
console.log("marked for the fade:", /<span class="rd-l2" data-more="long"><span class="rd-l2in">/.test(RD.dialogHtml(inp, st)), "| the more word:", RD.dialogHtml(inp, st).includes('<span class="rd-more" aria-hidden="true">more</span>'));
st.more.long = true;
console.log("opened:", /<span class="rd-l2 open" data-more="long">/.test(RD.dialogHtml(inp, st)), "| kept across a restart:", RD.newState(inp, st).more.long === true);
console.log("the mask is currentColor, not a hex:", /\.rd-l2\.cut \.rd-l2in \{[^}]*mask-image: linear-gradient\(180deg, currentColor/.test(src("styles/items-dialogs.css")));
