// Run with: node tools/tests/run.mjs (or node tools/tests/t584.mjs)
// v0.0.866 (Lucas's notes of 2026-12-19, group 2): an Aura reads a moving token at its movement's destination (aura.mjs atLanding) and is drawn
// only where it is in sight; the hit slash's ticker no longer stops with the jolt (impactfx.mjs); an Art's card stands by the point pressed when the
// pressed element is gone (artcard.mjs anchorRect); the HUD's stamps lie over the line's end, out of its flow (hud.css).
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const AU = await import(ROOTURL + "module/aura.mjs");
const AC = await import(ROOTURL + "module/artcard.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 300)}` : ""}`); };

console.log("--- 1. An Aura reads a moving token where its movement ends");
const doc = { x: 100, y: 200, width: 1, height: 1, elevation: 0 }, tok = { id: "t1", document: doc };
const moved = AU.atLanding(tok, { x: 500, y: 200 });
check("on its way: read at the destination", moved.document.x === 500 && moved.document.y === 200 && moved.id === "t1", moved.document);
check("its other data kept (size, elevation)", moved.document.width === 1 && moved.document.elevation === 0);
check("the document itself untouched", doc.x === 100);
check("arrived, or no movement: the token itself", AU.atLanding(tok, { x: 100, y: 200 }) === tok && AU.atLanding(tok, undefined) === tok);
const { tokenDistance } = await import(ROOTURL + "module/light.mjs");
const other = { id: "t2", document: { x: 600, y: 200, width: 1, height: 1, elevation: 0 } };
check("the distance follows the destination (5 squares at the start, 1 at the end)", tokenDistance(tok, other) === 5 && tokenDistance(moved, other) === 1, [tokenDistance(tok, other), tokenDistance(moved, other)]);
const aura = src("module/aura.mjs");
check("moveToken records the destination and refreshes", /Hooks\.on\("moveToken"[^\n]*landing\.set[^\n]*poke\(\)/.test(aura));
check("the refresh measures through atLanding", /tokenDistance\(at\(a\), at\(b\)\)/.test(aura));
check("drawn only for a token seen now, only its edges and squares in sight", /t\.visible !== false && \(game\.user\.isGM \|\| !t\.document\.hidden\)/.test(aura) && /outlineSegments\(cells, gs\)\.filter\(/.test(aura) && /if \(seen\(\{ x: c\.x \+ gs \/ 2/.test(aura));

console.log("--- 2. The hit slash ends on its own");
const fx = src("module/impactfx.mjs"), slash = fx.slice(fx.indexOf("export function playHitSlash"), fx.indexOf("export function playWallSlam"));
check("the mesh's release ends only the jolt, not the drawing", /fx\.stop = \(\) => \{ joltOn = false; \};/.test(slash) && !/fx\.stop = runTicker/.test(slash));
check("the slash is removed at its end", /if \(el >= dur\)[\s\S]{0,120}g\.destroy\(\)/.test(slash));

console.log("--- 3. An Art's card stands by what was pressed");
const rect = { left: 10, top: 20, right: 60, bottom: 40, width: 50, height: 20 };
check("the element on the screen: its box", AC.anchorRect(rect, { x: 5, y: 5 }, 1000, 800) === rect);
const pt = AC.anchorRect({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }, { x: 300, y: 400 }, 1000, 800);
check("the element gone or empty: the point pressed", pt.left === 300 && pt.right === 300 && pt.top === 400 && pt.bottom === 400, pt);
check("neither: the middle", AC.anchorRect(null, null, 1000, 800).left === 320);

console.log("--- 4. The HUD's stamps don't change the line's size");
const css = src("styles/hud.css"), at = css.indexOf(".twod12-hud .hb-ln:not(.pass) > .hb-sts {"), rule = css.slice(at, css.indexOf("}", at));
// v0.0.894 (Lucas, Fight 2's notes: "lets leave things fixed"; "the button is currently overlapping the distance"): the stamps keep their own room
check("in the flow with a fixed room, hidden until a hover", !/position: absolute/.test(rule) && /visibility: hidden/.test(rule) && /flex: none/.test(rule) && !/display: none/.test(rule));
check("the Distance and the pools never hide on a hover", !/:is\(:hover, :has\(:focus-visible\)\) > \.h3-(dist|esc)/.test(css));

console.log(fails ? `${fails} failed` : "all ok");
if (fails) process.exitCode = 1;
