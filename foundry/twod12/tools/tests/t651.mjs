// Run with: node tools/tests/run.mjs t651
// v0.0.969 (Lucas's playtest notes, 2026-12-24): the turn's diagonals after a Move back, Difficult Terrain paid once, a renamed weapon's Mastery, the
// other Gate's spells off the HUD, the Distances' colors, the Save card's target, the roll window's Surge and its wrapped Roll buttons.
import { kit } from "./checklist/_kit.mjs";
const K = await kit();
const ROOT = new URL("../../", import.meta.url).href, mod = n => import(`${ROOT}module/${n}.mjs`);
let bad = 0;
const check = (what, ok, got) => { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : `: ${JSON.stringify(got)}`}`); };
const P = await mod("movepay"), MO = await mod("moment"), M = await mod("mastery"), U = await mod("usage"), D = await mod("distance"), CC = await mod("chatcards"), RD = await mod("rolldlg"), FX = await mod("mark");

console.log("--- the Wolf in the Burnt Chapel: SW, SW (both into pews), SW, W: 7 squares");
const sq = (x, y) => ({ x: x * 100, y: y * 100 }), way = [sq(18, 3), sq(17, 4), sq(16, 5), sq(15, 6), sq(14, 6)];
const pay = par => { const s = P.diagonalStep(par, 3); return { ...P.spendState({ freeMove: 0, moveLeft: 0 }, { cost: P.legSquares({ ownDist: 5, ownCost: 7, foundryDist: 5, foundryCost: 7 }).squares + s.extra, walk: 7, par: s.par }).next }; };
check("its first Advance uses its 7", pay(0).moveLeft === 0 && pay(0).diagPar === 1, pay(0));
const back = { flags: { diagPar: 0 } };
check("moved back to the start: the count is what it was, so the same way costs 7 again", MO.keptDiagonals(back, 0, way) === 0 && pay(MO.keptDiagonals(back, 0, way)).moveLeft === 0);
check("the count left as it was, it cost 8 (what he saw: 6 left)", pay(1).moveLeft === 6, pay(1));
check("moved back 2 squares: the two diagonals it keeps count", MO.keptDiagonals(back, 2, way) === 0 && MO.keptDiagonals(back, 3, way) === 1 && MO.keptDiagonals({ flags: { diagPar: 1 } }, 3, way) === 0);
check("a region Foundry prices at double isn't added to our price", P.legSquares({ ownDist: 5, ownCost: 7, foundryDist: 5, foundryCost: 8 }).squares === 7);
check("a region only Foundry prices still counts", P.legSquares({ ownDist: 4, ownCost: 4, foundryDist: 4, foundryCost: 6 }).squares === 6);

console.log("--- Matilda");
const th = K.actor("Thaugrim (level 1)"), mat = th.itemTypes.weapon.find(w => /Matilda/.test(w.name));
check("a Mattock by another name", M.groupOf(mat) === "Mattock", M.groupOf(mat));
const rows = M.masteryRows(th).filter(r => /mattock/i.test(r.name));
check("one row in Mastery, with its 10", rows.length === 1 && rows[0].name === "Mattock" && rows[0].value === 10 && rows[0].owned.includes(mat.name), rows);

console.log("--- the other Gate's spells");
const kin = K.actor("Aveline (level 1)");
for (const n of ["Fault Line", "Heat Shimmer"]) await K.learn(kin, n);
await K.learn(kin, "Gate Spells", "feature").catch(() => {});
if (!kin.items.some?.(i => i.name === "Gate Spells") && !kin.itemTypes.feature.some(i => i.name === "Gate Spells")) console.log("NOTE no Gate Spells on her");
const hid = () => ["Fault Line", "Heat Shimmer"].filter(n => U.gateHidden(kin, K.own(kin, n, "action"))).join();
check("no Gate: both are off the HUD", hid() === "Fault Line,Heat Shimmer", hid());
await K.give(kin, "Living Stone (Earth Gate)");
check("the Earth Gate: only the Fire spell is", hid() === "Heat Shimmer", hid());
check("the sheet still lists it", !U.listHidden(kin, K.own(kin, "Heat Shimmer", "action")));

console.log("--- the Distances");
const wp = (traits, range, thrownRange = "") => ({ system: { traits: new Set(traits), range, thrownRange } }), st = (n, o) => D.distanceState(n, o);
const bow = { weapons: [wp(["ranged"], "10/20/40")], traits: new Set(["weapon"]) }, dirk = { weapons: [wp(["melee", "thrown"], "1", "4/8/12")], traits: new Set(["weapon"]) };
check("a bow at 10, 11, 40 and 41", [10, 11, 40, 41].map(n => st(n, bow)).join() === "in,long,long,out", [10, 11, 40, 41].map(n => st(n, bow)));
check("a Dirk at 1, 4, 5 and 13", [1, 4, 5, 13].map(n => st(n, dirk)).join() === "in,in,long,out", [1, 4, 5, 13].map(n => st(n, dirk)));
check("a Long weapon on an adjacent creature", st(1, { weapons: [wp(["melee", "long"], "2")] }) === "long" && st(2, { weapons: [wp(["melee", "long"], "2")] }) === "in");
check("a number, Reach, Self, no target", [st(6, { text: "6" }), st(7, { text: "6" }), st(2, { text: "Reach", reach: 1 }), st(3, { text: "Self" }), st(NaN, { text: "6" })].join() === "in,out,out,,");

console.log("--- the cards and the window");
const save = CC.saveCardHtml({ kind: "save", name: "Anoint in Ash", saveName: "Instinct Save", dc: 13, tiers: {}, creatures: [{ uuid: "a", name: "Thaugrim", result: { tier: 3, total: 20, dice: [], sources: [] } }] });
check("a Save's Tier 3 with nothing to apply still names its target", /class="cc-foot"><span class="cc-ftgt"><b class="cc-tname">Thaugrim/.test(save));
const inp = (o = {}) => ({ name: "X", freq: "round", freqLabel: "Round", creatures: [], versions: [{ ap: 2, cost: "2 AP", noTiers: false }], ...o }), stt = { ap: 2, toggled: {}, fold: {} };
const head = o => /rdc-head[\s\S]*?<\/div>/.exec(RD.cardHtml(inp(o), stt, inp(o).versions[0]))?.[0] ?? "";
check("a spell's own Surge is said beside its AP", /Round · 2 AP · 1 Surge/.test(head({ spell: { baseSurge: 1 } })) && !/Surge/.test(head({ spell: { baseSurge: 0 } })), head({ spell: { baseSurge: 1 } }));
check("an extended hex is told from one that isn't (its Effect's flags)", FX.isHexEffect({ cause: { originUuid: "w", traits: ["witch"] }, extension: { rounds: 1 } }));
if (bad) { console.log(`${bad} failed`); process.exitCode = 1; }
