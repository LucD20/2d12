// Run with: node tools/tests/run.mjs (or node tools/tests/t589.mjs; build the packs first)
// v0.0.871 (Lucas, 2026-12-19: "Build it"; the book, Chapter 2, Toggle): an Effect's ifAppliedAgain.toggles: applied again by the same origin,
// the one it has ends instead (effects.mjs createEffect); useAction switches a Toggle off first, at no cost (effects.mjs toggleOff).
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- 1. The key");
check("kept when on, left out when off", FR.normIfAppliedAgain({ toggles: true }).toggles === true && !("toggles" in FR.normIfAppliedAgain({ toggles: false })) && !("toggles" in FR.normIfAppliedAgain({})));
check("with an exclusive group too", JSON.stringify(FR.normIfAppliedAgain({ exclusiveGroup: "g", toggles: 1 })) === '{"exclusiveGroup":"g","toggles":true}');
check("its summary", FR.ifAppliedAgainSummary({ toggles: true }) === "Toggle: switched off");
check("the editor's switch", /tog\("ifAppliedAgain\.toggles", again\.toggles,/.test(src("module/fxsheet.mjs")));

console.log("--- 2. Switched off");
const SMOKE = "Compendium.twod12.effects.Item.smoke";
globalThis.fromUuid = async u => (u === SMOKE ? { uuid: SMOKE, system: { ifAppliedAgain: { toggles: true } } } : u === "Compendium.x.plain" ? { system: {} } : null);
const fxDoc = (id, eu, origin) => ({ id, origin, getFlag: (s, k) => (k === "effectUuid" ? eu : undefined) });
const deleted = [];
const ragde = { uuid: "Actor.ragde", effects: [fxDoc("e1", SMOKE, "Actor.ragde"), fxDoc("e2", SMOKE, "Actor.other"), fxDoc("e3", "Compendium.x.plain", "Actor.ragde")], deleteEmbeddedDocuments: async (t, ids) => { deleted.push(...ids); return ids; }, effects_ok: true };
ragde.effects.get = id => ragde.effects.find(e => e.id === id);
const r1 = await FX.toggleOff(ragde, { fx: { all: [{ uuid: SMOKE }] } });
check("his own Toggle: switched off, another creature's left", r1 === true && deleted.includes("e1") && !deleted.includes("e2"), deleted);
deleted.length = 0;
check("an Effect that isn't a Toggle: nothing", (await FX.toggleOff(ragde, { fx: { all: [{ uuid: "Compendium.x.plain" }] } })) === false && !deleted.length);
check("no Effect: nothing", (await FX.toggleOff(ragde, { fx: { all: [] } })) === false && (await FX.toggleOff(null, { fx: { all: [{ uuid: SMOKE }] } })) === false);
const ef = src("module/effects.mjs"), act = src("module/actions.mjs");
check("applied again by the same origin: the one it has ends, nothing is put on", /if \(normIfAppliedAgain\(s\.ifAppliedAgain\)\.toggles && origin\?\.actorUuid\) \{[\s\S]{0,250}if \(mine\.length\) \{ await deleteEffects\(actor, mine\.map\(e => e\.id\)\); return; \}/.test(ef));
const iv = act.indexOf("toggleOff(actor, versions[0])"), ia = act.indexOf("ensureFreeHand(actor, item)"), it = act.indexOf("!opts.restart && isOutOfTurn(actor)");
check("useAction asks it before the hand, the turn and the AP", iv > 0 && iv < ia && iv < it);

console.log("--- 3. Heat Haze (Smoke)");
const smoke = JSON.parse(src("packs/_source/effects/heat-haze-smoke.effect.json"));
check("a Toggle", smoke.system.ifAppliedAgain?.toggles === true);
check("the book defines Toggle", /^### Toggle$/m.test(fs.readFileSync(new URL("../../book/rules-src/02-turns.md", ROOTURL), "utf8")));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
