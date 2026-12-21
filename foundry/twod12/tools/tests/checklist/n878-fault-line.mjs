// foundry/to-test.md, n878-fault-line (v0.0.881, Rev 1): "Fault Line: the Line within 4 squares, the Stone Slab".
// (Do / Expect: see foundry/to-test.md; the Line's placement within 4 squares, the "Too far" rule, the Stone Slab and its breaking.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const LA = await K.mod("linearea"), OB = await K.mod("objects");
const r = K.actor("Ragde (level 1)"), fl = K.own(r, "Fault Line", "action"), v3 = K.version(r, "Fault Line", "3"), lineFx = K.fxOf(v3)[0];
check("Fault Line's Line becomes a Zone of Difficult Terrain for 2 rounds", lineFx?.system?.zone?.shape === "line" && lineFx.system.ends.duration.rounds === 2 && lineFx.system.zone.inside.some(x => x.row === "difficultTerrain"), lineFx?.system?.zone);
const cells = Array.from({ length: 6 }, (_, i) => ({ i }));
check("\"Too far\": a Line counts as within reach only when at least half its squares are (linearea.mjs halfWithin: 3 of 6 ok, 2 of 6 too far)", LA.halfWithin(cells, c => c.i < 3) && !LA.halfWithin(cells, c => c.i < 2));
check("the 3 AP Version's Stone Slab button places it in the Line (in:area) with its Defense from the Action", /@Place\[Compendium\.twod12\.npcs\.Actor\.[^|\]]+\|in:area\|defense:action\]\{Stone Slab\}/.test(v3.effects), v3.effects.slice(0, 300));
const slab = K.actor("Stone Slab"), obj = slab.flags.twod12?.object ?? {};
check("the Stone Slab is a solid object that breaks at 5 damage", obj.solid === true && obj.breakAt === 5 && OB.hitOutcome(5, obj.breakAt) === "breaks" && OB.hitOutcome(4, obj.breakAt) === "nothing", obj);
check("its Defense is the Action's DC: 11 + Ragde's Power Modifier (objects.mjs actionDcOf)", OB.actionDcOf(r.system.powerMod ?? r.system.power) === 11 + Number(r.system.powerMod ?? r.system.power), { power: r.system.powerMod ?? r.system.power });
needsEyes("The placing: a square past 4 or without Line of Effect refused, Esc back to the first click, the red \"Too far: X of 6 squares within 4 sq.\", the button offering only empty squares, the slab blocking movement, and the slabs leaving with the Line after 2 rounds.");
done();
