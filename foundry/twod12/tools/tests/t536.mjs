// Run with: node tools/tests/run.mjs (or node tools/tests/t536.mjs)
// Obscuring Terrain [OT] (Chapter 3): zone row, In/Out/Through geometry (corner/edge touches don't count),
// Sight-only perception impact in perceive() (Obscured caps Sight; Hidden blocks Sight so Hearing -> Hidden, else Unsensed).
globalThis.foundry ??= { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) }, applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } } };
globalThis.Hooks ??= { on() {} }; globalThis.Combat ??= class {}; globalThis.CONFIG ??= { specialStatusEffects: { BLIND: "blind" } };
globalThis.game ??= { settings: { get: () => true }, combat: null };

const R = await import("../../module/fxrules.mjs");
const A = await import("../../module/areafx.mjs");
const S = await import("../../module/senses.mjs");
const Z = await import("../../module/zonetip.mjs");
const C = await import("../../module/config.mjs");

// 1. Row normalization, tags, prose, tooltip, and text highlight
const rDef = R.normRow({ row: "obscuringTerrain", affects: "everyone", alsoOrigin: true });
const rBush = R.normRow({ row: "obscuringTerrain", affects: "everyone", alsoOrigin: true, level: "hidden", directions: ["in"] });
console.log("default tag:", R.otTag(rDef), "| dirs:", rDef.directions.join(","), "| bush tag:", R.otTag(rBush));
console.log("default sentence:", R.rowSentence(rDef));
console.log("bush sentence:", R.rowSentence(rBush));
console.log("tooltip:", Z.zoneTipLines({ inside: [rDef] }).join(" | "));
console.log("highlight [OT]:", C.highlightText("Area is [OT: Obscured] and [OT: Hidden, In].").includes('<span class="kw-ht">[OT: Obscured]</span>') && C.highlightText("[OT: Hidden, In]").includes('<span class="kw-ht">[OT: Hidden, In]</span>'));

// 2. Geometry: 1x1 OT square at grid (i=1, j=1) => pixels [100..200, 100..200]
const area = { cells: new Set(["1,1"]), name: "Heat Shimmer" };
const center = (i, j) => ({ x: j * 100 + 50, y: i * 100 + 50 });
const hit = (row, oi, oj, ti, tj) => A.obscuringHit(area, row, { obsCells: [{ i: oi, j: oj }], tgtCells: [{ i: ti, j: tj }], obsCenter: center(oi, oj), tgtCenter: center(ti, tj), gs: 100 });
console.log("In (out->in):", hit(rDef, 1, 0, 1, 1), "| In (in->in):", hit(rDef, 1, 1, 1, 1));
console.log("Out (in->out):", hit(rDef, 1, 1, 1, 2));
console.log("Through (crosses):", hit(rDef, 1, 0, 1, 2), "| Through (diag corner touch):", hit(rDef, 0, 1, 1, 0), "| Through (miss):", hit(rDef, 0, 0, 0, 2));
console.log("Bush [In only] out->in:", hit(rBush, 1, 0, 1, 1), "| in->out:", hit(rBush, 1, 1, 1, 2), "| through:", hit(rBush, 1, 0, 1, 2));

// 3. End-to-end perceive() with mock scene + region zone (Bright light)
const makeTok = (id, name, i, j, disp = 1, hearing = 10) => {
  const actor = { uuid: `Actor.${id}`, name, statuses: new Set(), effects: [], items: [], system: { senses: { hearing, darksight: false, dimlight: false, list: [] } }, getFlag: () => null };
  return { id, name, actor, x: j * 100, y: i * 100, center: center(i, j), document: { id, x: j * 100, y: i * 100, width: 1, height: 1, disposition: disp, actor } };
};
const makeScene = (name, row) => ({
  grid: { size: 100 },
  environment: { darknessLevel: 0 },
  regions: [{ id: "reg1", getFlag: (ns, k) => (ns === "twod12" && k === "zone" ? { name, cells: ["1,1"], originUuid: "", originDisposition: 1, inside: [row] } : null) }]
});
globalThis.canvas = { grid: { size: 100, distance: 1 }, tokens: { placeables: [] }, lighting: { placeables: [] }, environment: { darknessLevel: 0 }, scene: null };

const obs = makeTok("obs", "Krysta", 1, 0, 1);
const tgtIn = makeTok("tin", "GoblinIn", 1, 1, -1);
const tgtFar = makeTok("tfar", "GoblinFar", 1, 2, -1);

// [OT: Obscured]
canvas.scene = makeScene("Heat Shimmer", rDef); obs.scene = tgtIn.scene = tgtFar.scene = canvas.scene; A.forgetAreas();
const pIn = S.perceive(obs, tgtIn), pOut = S.perceive(tgtIn, obs), pThru = S.perceive(obs, tgtFar);
console.log("perceive [OT: Obscured] in/out/through:", pIn.level, pOut.level, pThru.level, "| youGain(both Obscured):", S.youGain(pIn.level, pOut.level));

// [OT: Hidden, In] — no combat (not heard -> Unsensed), then in combat (heard -> Hidden), and inside looking out -> Clear
canvas.scene = makeScene("Thick Bush", rBush); obs.scene = tgtIn.scene = canvas.scene; A.forgetAreas();
game.combat = null;
const pBushQuiet = S.perceive(obs, tgtIn);
game.combat = { started: true, combatants: [{ tokenId: "tin", isDefeated: false }] };
const pBushHeard = S.perceive(obs, tgtIn);
const pBushLookOut = S.perceive(tgtIn, obs);
console.log("perceive [OT: Hidden, In] quiet/heard/lookOut:", pBushQuiet.level, pBushHeard.level, pBushLookOut.level);
