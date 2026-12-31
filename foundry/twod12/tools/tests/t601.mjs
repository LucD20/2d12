// Run with: node tools/tests/run.mjs (or node tools/tests/t601.mjs)
// v0.0.885 (Lucas, the Ash Cult playtest): the HUD's pools ([V], [R]), Shield of Faith's half credited in the Encounter Log, the Gate lock on
// Heat Haze, Stone Blood's Guard by itself, the settled Save card's kept button, and the start-of-the-encounter list waiting on a Mode's pick.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href, src = n => fs.readFileSync(new URL(n, ROOTURL), "utf8");
globalThis.foundry = globalThis.foundry ?? { utils: {} };
const HV = await import(ROOTURL + "module/hudview.mjs");
const inst = (pool, dice = "1d6") => ({ pool, dice });
console.log("--- the HUD's pools");
console.log("Vigor only:", JSON.stringify(HV.poolsOf([{ t2: [inst("B")], t3: [inst("B")] }])), "| Resolve only:", JSON.stringify(HV.poolsOf([{ t2: [inst("M")] }])),
  "| both (one Version each):", JSON.stringify(HV.poolsOf([{ t2: [inst("B")] }, { t2: [inst("M")] }])), "| a chosen pool:", JSON.stringify(HV.poolsOf([{ t3: [inst("C")] }])),
  "| no damage:", JSON.stringify(HV.poolsOf([{ t1: [], t2: [{ pool: "B" }] }])));
console.log("the line shows it before the Distance:", HV.lineHtml({ id: "a", name: "Searing Cut", dist: "1 sq", pools: "V", stamps: [] }).includes('<span class="h3-dist"><span class="h3-pool v">[V]</span>1 sq</span>'));
const EL = await import(ROOTURL + "module/enclog.mjs");
console.log("--- Shield of Faith's half in the Encounter Log");
console.log("a half another creature's card made counts as a card's:", EL.cardShare([{ kind: "reduce", half: true, label: "Shield of Faith", v: 4, byUuid: "Actor.durnik" }]));
console.log("damage.mjs records it with who made it:", src("module/damage.mjs").includes("halfMod(off, r.halfBy, r.halfUuid)"), "| moment.mjs returns who:", src("module/moment.mjs").includes("halfUuid = u.actorUuid"));
console.log("--- the cards");
const p1 = src("tools/party1-playtest.mjs"), folk = JSON.parse(fs.readFileSync(new URL("../../book/cards/stage0/folk.json", ROOTURL), "utf8"));
const cards = Array.isArray(folk) ? folk : folk.cards ?? Object.values(folk);
console.log("Heat Haze is blocked without the Fire Gate:", p1.includes('rules: [{ ruleType: "limits", blocksActions: true, when: ["action:name:heat-haze", { not: "self:effect:fire-gate" }] }]'));
console.log("Stone Blood's Guard is an after step on you:", JSON.stringify(cards.find(c => c.name === "Stone Blood")?.foundry?.version), "| no button text left:", !JSON.stringify(cards.find(c => c.name === "Stone Blood")).includes("@Guard[6]."));
console.log("the Fire Gate's button is three words:", p1.includes("{[HT: Turn]: [V] 2 Fi} (1 round)"));
console.log("--- the chat and the start of the encounter");
console.log("a settled Save card keeps its Effect lines with a button:", src("module/chatcards.mjs").includes('l.label === "Effect" && /data-twod12-inline/.test(l.html ?? "")'));
console.log("the start list waits for the Mode picked:", src("module/encstart.mjs").includes("waitPick: true"), src("module/actions.mjs").includes("if (!picked) done(undefined)"));
console.log("a disc that lies on another token is one layer under the tokens (checklist/grit-disc-order.mjs runs it):", src("module/tokenhalo.mjs").includes("(mesh?.sortLayer ?? TOKENS_LAYER()) - UNDER"));
