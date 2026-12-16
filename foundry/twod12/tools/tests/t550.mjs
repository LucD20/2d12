// Run with: node tools/tests/run.mjs (or node tools/tests/t550.mjs)
// P1b (foundry/p1b-plan.md, C1 to C8; Lucas 2026-12-15, "All recommended"): a vs: Check against two creatures or more is split by creature
// (Chapter 1, Several Targets): one roll, the dice shared; each creature's DC, its "rolls against them" rules, its Boons and Banes by hand and its
// Favored / Doomed are its own; yours count for all. dc:targets (one DC, one Tier) and a vs: Check against one are unchanged (t549).
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.game.settings ??= { get: () => false };
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const CW = await import(ROOTURL + "module/checkwindow.mjs");
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");
const R = await import(ROOTURL + "module/roll.mjs");
const CC = await import(ROOTURL + "module/chatcards.mjs");
const { ccRowOf } = await import(ROOTURL + "module/actions.mjs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const orc = { uuid: "Actor.orc", name: "Orc Warrior" }, gob = { uuid: "Actor.gob", name: "Goblin Sneak" };

console.log("--- 1. C1: which chips split, and their creatures");
check("chipSplit: vs: with two yes; vs: with one, dc:targets with two, no creature: no",
  IN.chipSplit({ dcTargets: true, vsAttr: "mind" }, [orc, gob]) && !IN.chipSplit({ dcTargets: true, vsAttr: "mind" }, [orc]) && !IN.chipSplit({ dcTargets: true }, [orc, gob]) && !IN.chipSplit({ attr: "appeal" }, [orc, gob]));
check("chipRollTargets: a vs: Check against two gets both (their rules are read)", IN.chipRollTargets({ dcTargets: true, vsAttr: "mind" }, [orc, gob]).length === 2);
check("scopeOfId: yours shared; an Effect on a creature or a syn: against it, that creature's; a creature not in the roll, shared",
  RD.scopeOfId("fx1:0", [orc]) === "shared" && RD.scopeOfId("Actor.orc|fxA:0", [orc, gob]) === "Actor.orc" && RD.scopeOfId("syn:cover|Actor.gob", [orc, gob]) === "Actor.gob" && RD.scopeOfId("Actor.ogre|x:0", [orc, gob]) === "shared");
check("rollinput.mjs uses the same rule", src("module/rollinput.mjs").includes("return scopeOfId(s, creatures, single)"));

console.log("--- 2. C2, C4, C5: the window's model, by creature");
const st = { title: "Appeal Check: Tobin vs Orc Warrior, Goblin Sneak", heading: "Appeal Check", actorName: "Tobin", attrKey: "appeal", baseMod: 2, dc: 13, canTarget: true, rollModes: [], notices: [], notes: [], allowRoutine: true,
  vs: { names: "Orc Warrior, Goblin Sneak", dc: 13, banes: 0, count: 2, attr: "mind", each: [{ name: "Orc Warrior", uuid: "Actor.orc", dc: 13 }, { name: "Goblin Sneak", uuid: "Actor.gob", dc: 12 }] },
  mods: [{ id: "ex:0", name: "Exhausted 1", banes: 1, boons: 0, match: true, where: "on you" }, { id: "Actor.orc|fxA:0", name: "Stone Mind", banes: 2, boons: 0, match: true, where: "Orc Warrior" },
    { id: "Actor.gob|fxB:0", name: "Vulnerable 1", boons: 1, banes: 0, match: true, where: "Goblin Sneak" }] };
const inp = CW.checkInput(st);
console.log("creatures:", JSON.stringify(inp.creatures), "| scopes:", inp.chips.map(c => `${c.label}: ${c.scope}`).join(", "));
check("multi, each creature with its own Mind DC", inp.multi === true && inp.creatures.map(c => `${c.name} ${c.def} ${c.dc}`).join(", ") === "Orc Warrior Mind DC 13, Goblin Sneak Mind DC 12");
check("Exhausted is yours (shared); Stone Mind the Orc's; Vulnerable the goblin's", inp.chips.map(c => c.scope).join() === "shared,Actor.orc,Actor.gob");
const rst = CW.checkState(st);
check("each creature's sum: the Orc 3 Banes (Exhausted and Stone Mind), the goblin 1 Boon and 1 Bane", (RD.creatureCalc(inp, rst, "Actor.orc").banes === 3 && RD.creatureCalc(inp, rst, "Actor.gob").boons === 1), [RD.creatureCalc(inp, rst, "Actor.orc"), RD.creatureCalc(inp, rst, "Actor.gob")].map(k => ({ b: k.boons, n: k.banes })));
RD.addManual(rst, "Actor.gob", "bane"); RD.addManual(rst, "Actor.orc", "doom"); RD.addManual(rst, "shared", "plus");
let res = CW.checkResult(st, rst);
console.log("answer:", JSON.stringify(res));
check("perTarget: a Bane by hand on the goblin only; the Orc Doomed by its block; +1 yours", res.perTarget["Actor.gob"].banes === 1 && res.perTarget["Actor.orc"].banes === 0 && res.perTarget["Actor.orc"].doomed && !res.perTarget["Actor.gob"].doomed && res.mod === "1");
check("fx: every chip on (yours and each creature's); no DC of its own", ["ex:0", "Actor.orc|fxA:0", "Actor.gob|fxB:0"].every(id => res.fx.includes(id)) && res.dc === "");
rst.removed = ["Actor.gob"];
res = CW.checkResult(st, rst);
check("a creature taken out: in removed, out of perTarget and of vs", res.removed.join() === "Actor.gob" && !res.perTarget["Actor.gob"] && res.vs.each.length === 1 && res.vs.names === "Orc Warrior");
check("C5: Target clears the removed creatures and what was added for a creature that left", /this\.rst\.removed = \[\]/.test(src("module/checkwindow.mjs")) && /delete this\.rst\.manual\[k\]/.test(src("module/checkwindow.mjs")));

console.log("--- 3. C6: the roll, a spec a creature, over fixed dice");
const die = n => ({ first: n, total: n, faces: [n], rolls: [] });
const RULES = { "ex:0": { banes: 1, name: "Exhausted 1" }, "Actor.orc|fxA:0": { banes: 2, name: "Stone Mind" }, "Actor.gob|fxB:0": { boons: 1, name: "Vulnerable 1" }, "Actor.ogre|fxC:0": { doomed: true, name: "Dread Mantle" } };
const resolve = ids => ids.reduce((a, id) => { const r = RULES[id]; if (!r) return a; return { boons: a.boons + (r.boons ?? 0), banes: a.banes + (r.banes ?? 0), favored: a.favored, doomed: a.doomed || !!r.doomed, sources: [...a.sources, { name: r.name, boons: r.boons ?? 0, banes: r.banes ?? 0 }] }; }, { boons: 0, banes: 0, favored: false, doomed: false, sources: [] });
const each = [{ uuid: "Actor.orc", name: "Orc Warrior", dc: 13 }, { uuid: "Actor.gob", name: "Goblin Sneak", dc: 12 }, { uuid: "Actor.ogre", name: "Ogre Chieftain", dc: 15 }];
const data = { fx: Object.keys(RULES), boons: "0", banes: "0", mod: "0", perTarget: {} };
const specs = IN.splitSpecs(each, data, { mod: 2, resolve });
console.log("specs:", specs.map(s => `${s.key}: dc ${s.dc}, ${s.boons} Boons ${s.banes} Banes${s.doomed ? ", Doomed" : ""}, from ${s.sources.map(x => x.name).join(" + ")}`).join(" | "));
check("each creature's own rules, Exhausted in all three", specs[0].banes === 3 && specs[1].boons === 1 && specs[1].banes === 1 && specs[2].doomed && specs[2].banes === 1 && !specs[0].doomed);
const dice = { d: [die(9), die(6), die(2)] };
const out = specs.map(sp => ({ key: sp.key, chk: R.resolveShared(dice, sp) }));
console.log("results:", out.map(o => `${o.key}: ${o.chk.total} (DC ${o.chk.dc}) Tier ${o.chk.tier}, kept ${o.chk.d1}/${o.chk.d2}`).join(" | "));
check("the Orc 3 lower than the goblin (its 2 Banes, the goblin's 1 Boon), each its own Tier", out[1].chk.total - out[0].chk.total === 3 && out[0].chk.dc === 13 && out[1].chk.dc === 12);
check("the Doomed Ogre keeps the two lowest of three; the others the first two", out[2].chk.total === 2 + 6 + 2 - 1 && out[0].chk.d1 + "" === "9" && out[0].chk.d2 + "" === "6");
const six = IN.splitSpecs([each[0]], { ...data, fx: ["A|a", "A|b", "A|c"].map(x => x.replace("A", "Actor.orc")) }, { mod: 2, resolve: () => ({ boons: 0, banes: 6, favored: false, doomed: false, sources: [{ name: "Stone Mind", banes: 2 }, { name: "Ward", banes: 2 }, { name: "Glare", banes: 2 }] }) });
const capped = R.resolveShared({ d: [die(9), die(6)] }, six[0]);
console.log("six Banes from three rules:", capped.total, "ba", capped.ba, "state", capped.state || "none");
check("a creature with 6 Banes: at most 4 count, or 5+ makes it Doomed (bbRoll), never 6", capped.ba <= 4 || capped.state === "doomed");
const byHand = IN.splitSpecs(each.slice(0, 2), { ...data, fx: [], boons: "1", perTarget: { "Actor.gob": { banes: 2, favored: true } } }, { mod: 2, resolve });
check("yours by hand count for all; a creature's by hand and its Favored are its own", byHand[0].boons === 1 && byHand[1].boons === 1 && byHand[1].banes === 2 && byHand[1].favored && !byHand[0].favored);

console.log("--- 4. C8: the card, the dice once and a row a creature");
const rows = out.map((o, i) => ccRowOf({ ...o.chk, dcLabel: "Mind DC" }, each[i].name, each[i].uuid, "Appeal"));
const html = CC.checkCardContent({ kind: "attack", name: "Appeal Check vs Orc Warrior, Goblin Sneak, Ogre Chieftain", freq: "", cost: "", traitsHtml: "", flavor: "", hasDamage: false, outcomes: {}, rows, locked: true, shared: { d: dice.d.map(x => x.faces), mod: 2 } });
check("the several-targets layout with one shared bar", /cc-attack many/.test(html) && (html.match(/class="cc-shared"/g) ?? []).length === 1);
check("a row a creature, each its DC", ["Orc Warrior", "Goblin Sneak", "Ogre Chieftain"].every(n => html.includes(n)) && /Mind DC/.test(html));
check("the Orc's row names its rule; the goblin's names Vulnerable", rows[0].sources.some(x => x.name === "Stone Mind") && rows[1].sources.some(x => x.name === "Vulnerable 1") && !rows[1].sources.some(x => x.name === "Stone Mind"));
const I = src("module/inline.mjs");
check("doCheck rolls the split with performMultiCheck, the shared animation and the shared bar", I.includes("performMultiCheck(splitSpecs(") && I.includes("buildSharedRollAnim(multiRoll.dice") && /shared = multiRoll \? \{ d: multiRoll\.dice\.d/.test(I));
check("C7: the once-a-round rules of the creatures left are used up", I.includes("useOnceModifiers(actor, rollTr, chipRollTargets(cfg, live)"));

console.log(fails ? `${fails} failed` : "all ok");
if (fails) process.exitCode = 1;
