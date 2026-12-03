// Run with: node tools/tests/run.mjs (or node tools/tests/t414.mjs)
// v0.0.641 (Lucas, after the checklist on v0.0.640): the start-of-the-encounter card moves to the bottom of the chat after each row resolves;
// the "Mark fell" sign steps aside while the same creature's Reaction waits in the stack (its "Judge?" is drawn there).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { randomID: () => "x" } };
const SP = await import(ROOTURL + "module/stackpanel.mjs");
const SS = await import(ROOTURL + "module/startstack.mjs");
console.log("--- 1. the start card to the bottom");
console.log("isLast:", SS.isLast([{ id: "a" }, { id: "b" }], "b"), SS.isLast([{ id: "a" }, { id: "b" }], "a"), SS.isLast([], "a"));
const ss = src("module/startstack.mjs");
console.log("after each row:", ss.includes("st = await save(msg, nextRow(msg.getFlag(F, \"startStack\") ?? st, !ok));\n    msg = await toBottom(msg, st);"), "| posted again, the old deleted:", ss.includes("await msg.delete();"));
console.log("--- 2. one sign at a time");
const list = [{ st: { rows: [{ actorUuid: "A.ave", state: "wait" }, { actorUuid: "A.wisp", state: "use" }] } }, { st: { done: true, rows: [{ actorUuid: "A.dur", state: "wait" }] } }];
console.log("waiting:", [...SP.waitingActors(list)].join(","));
const mk = src("module/mark.mjs");
console.log("the sign steps aside:", mk.includes("if (rxWaiting.has(uuid)) continue;") && mk.includes('Hooks.on("twod12StackWaiting"'), "| the panel tells:", src("module/stackpanel.mjs").includes('Hooks?.callAll?.("twod12StackWaiting", waitingActors(list))'));
