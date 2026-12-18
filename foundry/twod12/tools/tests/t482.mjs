// Run with: node tools/tests/run.mjs (or node tools/tests/t482.mjs)
// v0.0.727 (Lucas's checklist on v0.0.726): one warning for an Action used anyway, no "One roll against" line, Shove's Follow as data
// (follow:yes, line:<token id>), Tumble's DC from its card's targets, the hotbar docks Foundry's live element.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath as rootPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const src = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const act = src("module/actions.mjs"), sh = src("module/actor-sheets.mjs"), rd = src("module/rolldlg.mjs"), inl = src("module/inline.mjs"), mv = (src("module/move.mjs") + src("module/forcedmove.mjs"));
console.log("sneak-gate, one warning:", act.includes("if (!opts.offWarned) ui.notifications.warn"), (sh.match(/override: true, offWarned: true/g) ?? []).length);
console.log("no One roll against:", !rd.includes("One roll against"));
console.log("follow is data:", inl.includes('key === "follow"'), mv.includes("const follow = !!cfg.follow;"), !mv.includes('getFlag?.(F, "basic") === "shove"'));
const basic = src("module/basic-data.mjs").split("\n").find(l => l.startsWith("  shove:")) ?? "";
console.log("Shove's pushes follow:", (basic.match(/@Move\[pushed\|distance:\d\|follow:yes\]/g) ?? []).length);
console.log("Follow names its target:", mv.includes("|line:${target.id ?? target.document?.id"), mv.includes("canvas.tokens?.get?.(cfg.line)"));
console.log("Tumble DC from the card:", inl.includes("const cardTargets = () =>"));
// v0.0.730: the HUD draws its own bar from Foundry's data (hudhotbar.mjs) in place of docking the live element
console.log("hotbar live element:", src("module/hudhotbar.mjs").includes("game.user?.getHotbarMacros?.(pageNow())"), src("module/hud.mjs").includes('op: "render", page'));
console.log("a chip's straight line opens the picker:", mv.includes('const ok = await pickStraightLine(actor, token, { max: n, target: lineTok, title: actName || "Advance" });'));
