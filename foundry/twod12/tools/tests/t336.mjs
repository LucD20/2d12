// Run with: node tools/tests/run.mjs (or node tools/tests/t336.mjs)
// v0.0.543 (Lucas, playtest 13): Backhand's damage went to the selected token (the ogre) instead of Durgan: a Reaction's card (used against its
// triggering creature) deals its damage to its own targets; Dying Flare "glitched, targeting the Wisp": a Reaction whose triggering creature is its
// owner is not aimed at its owner (the user's targets are cleared; its Area decides).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
const inl = src("module/inline.mjs"), mo = src("module/moment.mjs");
console.log("a Reaction's card: its own targets:", inl.includes("export function reactionCardTokens(ctx)") && inl.includes("rx?.triggerUuid && rx.targets?.length ? cardTargetTokens({ message: ctx.message }) : []"));
console.log("doDamage takes them before the selected tokens:", inl.includes("(reactionCardTokens(ctx).length ? reactionCardTokens(ctx) : handTargetTokens({}))"));
console.log("a Reaction about its owner is not aimed at it:", mo.includes("const selfRx = !group && actorOf(tdoc)?.uuid === actor.uuid;") && mo.includes("const tok = selfRx || group ? null :"));
