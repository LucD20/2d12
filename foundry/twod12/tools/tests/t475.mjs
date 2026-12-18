// Run with: node tools/tests/run.mjs (or node tools/tests/t475.mjs)
// v0.0.720 (Playtest 29 Rules Q3: Shove follow-up Advance into squares the target left, up to post-Steadiness distance).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath as rootPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const src = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

const ba = JSON.parse(fs.readFileSync(path.join(ROOT, "../../book/cards/basic-actions.json"), "utf8"));
const shove = ba.cards.find(c => c.name === "Shove");
console.log("Shove notes:", shove.notes);
const mv = (src("module/move.mjs") + src("module/forcedmove.mjs"));
console.log("move.mjs Shove follow chip:",
  mv.includes("const follow = !!cfg.follow;") &&
  mv.includes('@Move[advance|distance:${result.done}|line:${target.id ?? target.document?.id ?? "target"}]{Follow (Advance ${result.done})}'));   // v0.0.725: a straight line toward the Push's last square; v0.0.727: follow:yes, the pushed token by id
