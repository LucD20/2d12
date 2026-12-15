// Run with: node tools/tests/run.mjs (or node tools/tests/t541.mjs; build the packs first)
// v0.0.789 (Lucas, 2026-12-15, "Yes, zone too", to "Should Heat Haze's 'You too' also make its zone burn Ragde?"; book, Chapter 3, Emanation): an
// Emanation's "You too" also covers the Zone its use places. On: every row of the placed Zone reaches the origin (alsoOrigin); off: each row keeps
// its own (Heat Haze's [HT] spares Ragde, Fault Line's Difficult Terrain still holds him). The words (the row's sentence, the card over the area) follow.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FA = await import(ROOTURL + "module/facts.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const Z = await import(ROOTURL + "module/zonetip.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const pack = (dir, name) => JSON.parse(fs.readFileSync(new URL(`packs/_source/${dir}/${FA.slugOf(name)}.effect.json`, ROOTURL), "utf8"));

console.log("--- 1. insideWithOrigin (pure)");
const haze = pack("effects", "Heat Haze"), fault = pack("effects", "Fault Line");
const hz = haze.system.zone.inside, fl = fault.system.zone.inside;
const on = FR.insideWithOrigin(hz, true), off = FR.insideWithOrigin(hz, false);
check("Heat Haze's stored row leaves its origin out (book: the origin decides)", hz.length === 1 && !hz[0].alsoOrigin);
check("You too on: every row reaches the origin; the stored rows are not changed", on.every(r => r.alsoOrigin === true) && !hz[0].alsoOrigin);
check("You too off: the rows as stored", off === hz && !off[0].alsoOrigin);
check("a row that sets alsoOrigin itself keeps it either way (Fault Line)", FR.insideWithOrigin(fl, false)[0].alsoOrigin === true && FR.insideWithOrigin(fl, true)[0].alsoOrigin === true);
check("no rows: nothing to change", FR.insideWithOrigin(undefined, true) === undefined && FR.insideWithOrigin([], true).length === 0);

console.log("--- 2. who it reaches");
const reaches = (rows, isOrigin) => FR.rowReaches(rows[0], { originDisposition: 1, disposition: isOrigin ? 1 : -1, isOrigin });
console.log(`  on: Ragde ${reaches(on, true)}, a Goblin ${reaches(on, false)} | off: Ragde ${reaches(off, true)}, a Goblin ${reaches(off, false)}`);
check("on: the [HT] reaches Ragde and the Goblin; off: the Goblin only", reaches(on, true) && reaches(on, false) && !reaches(off, true) && reaches(off, false));

console.log("--- 3. the words");
const sOn = FR.insideSentences(on, { originName: "Ragde" }).join(" "), sOff = FR.insideSentences(off, { originName: "Ragde" }).join(" ");
console.log(`  on: ${sOn}\n  off: ${sOff}`);
check("the row's sentence names Ragde only when he is in it", /Creatures inside, and Ragde,/.test(sOn) && !/Ragde/.test(sOff) && /Creatures inside take/.test(sOff));
const tipOn = Z.zoneTipLines({ inside: on }), tipOff = Z.zoneTipLines({ inside: off });
console.log(`  the card over the area: on "${tipOn.join(" | ")}" | off "${tipOff.join(" | ")}"`);
check("the card over the area: Everyone (on), Everyone but you (off)", /^Everyone: Hazardous Terrain/.test(tipOn[0]) && /^Everyone but you: Hazardous Terrain/.test(tipOff[0]));
const g = Z.zoneTipGroups(["Everyone but you: Hazardous Terrain, 1d4! Fire", "Allies and you: Guard 2 at the start of their turns", "Enemies: Difficult Terrain", "1 round"]);
console.log(`  groups: ${g.groups.map(x => `${x.who} (${x.lines.join("; ")})`).join(" / ")} | foot: ${g.foot.join("; ")}`);
check("the groups keep \"but you\" and \"and you\" in their heads", g.groups.map(x => x.who).join(",") === "Everyone but you,Allies and you,Enemies" && g.foot[0] === "1 round");
const guard = Z.zoneTipLines({ inside: [{ row: "gainsGuard", affects: "allies", alsoOrigin: true, amount: "2" }] })[0];
check("an allies row that reaches its origin says \"and you\" once", guard === "Allies and you: Guard equal to 2 at the start of their turns", guard);

console.log("--- 4. where the area is placed (template.mjs)");
const T = fs.readFileSync(new URL("module/template.mjs", ROOTURL), "utf8");
const yt = T.slice(T.indexOf("const youToo ="), T.indexOf("\n", T.indexOf("const youToo =")));
check("You too is the origin's own Emanation with the origin among its creatures (the toggle's final answer)", /centerTok\.id === origin\.id/.test(yt) && /tokens\.some\(t => t\.id === centerTok\.id\)/.test(yt), yt);
check("it is worked out after the area bar's answer and before the Zone is written", T.indexOf("const youToo =") > T.indexOf("res.you ?") && T.indexOf("const youToo =") < T.indexOf("if (zone) flags.twod12.zone ="));
check("the placed Zone's rows go through insideWithOrigin", /if \(zone\) flags\.twod12\.zone = \{ \.\.\.zone, \.\.\.\(Array\.isArray\(zone\.inside\) \? \{ inside: insideWithOrigin\(zone\.inside, youToo\) \} : \{\}\)/.test(T));

console.log(fails ? `${fails} FAILED` : "all ok");
