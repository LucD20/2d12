// Run with: node tools/tests/run.mjs (or node tools/tests/t449.mjs)
// v0.0.682 (Lucas, 2026-12-05, on how senses are built: "Do your proposal"): a sense is data; what it needs of a creature is one test in
// senseneeds.mjs, read by the rules (senses.mjs sensesReaching), the map's looks (senseModeDetects), the Senses window and the schema.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = n => fs.readFileSync(new URL(n, ROOTURL), "utf8");
const N = await import(ROOTURL + "module/senseneeds.mjs");
const SW = await import(ROOTURL + "module/sensewindow.mjs");
console.log("the needs:", Object.keys(N.SENSE_NEEDS).join(", "), "| the window's list is theirs:", JSON.stringify(SW.NEEDS) === JSON.stringify(N.needLabels()), "| the schema's:", JSON.stringify(N.needChoices()));
const ctx = (o = {}) => ({ targetActor: { system: { senses: { noHeat: !!o.noHeat } } }, sameGround: () => o.ground ?? true, thickWall: () => !!o.thick });
console.log("heat: warm", N.meetsNeed("heat", ctx()), "| no heat", N.meetsNeed("heat", ctx({ noHeat: true })));
console.log("ground: same", N.meetsNeed("ground", ctx()), "| flying", N.meetsNeed("ground", ctx({ ground: false })), "| a thick wall", N.meetsNeed("ground", ctx({ thick: true })));
let asked = 0; N.meetsNeed("heat", { ...ctx(), sameGround: () => (asked++, true) }); console.log("a need asks only its own checks:", asked === 0);
console.log("any creature:", N.meetsNeed("none", ctx()), N.meetsNeed("", ctx()), "| an unknown need perceives nothing:", N.meetsNeed("thought", ctx()), "| a failing test:", N.meetsNeed("ground", { sameGround: () => { throw new Error("x"); } }));
console.log("looks:", ["none", "heat", "ground", "thought"].map(k => `${k} ${N.needMode(k)}`).join(", "));
console.log("wiring: the rules read it", src("module/senses.mjs").includes("meetsNeed(s.needs, ctx ??= needContext(observer, target, t))"), "| the map's looks", src("module/senses.mjs").includes("needMode(s.needs) === needs"), "| the schema", src("module/data.mjs").includes("needs: choice(needChoices(), \"none\")"), "| no need written in senses.mjs:", !/s\.needs === "/.test(src("module/senses.mjs")));
