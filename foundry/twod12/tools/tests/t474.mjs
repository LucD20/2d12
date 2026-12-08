// Run with: node tools/tests/run.mjs (or node tools/tests/t474.mjs)
// v0.0.719 (Playtest 29 Rules Q2: Take the Opening triggers on Bloodied/Strained OR Tier 3 ally Strike).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath as rootPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const src = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

const sc = JSON.parse(fs.readFileSync(path.join(ROOT, "../../book/cards/stage0/scoundrel.json"), "utf8"));
const tto = sc.cards.find(c => c.name === "Take the Opening");
console.log("Take the Opening trigger:", tto.body[0].text);
console.log("ccdamage passes tier:", src("module/ccdamage.mjs").includes("strike: !!s.strike, tier: Number(r.tier) || 0"));
const mom = src("module/moment.mjs");
console.log("moment.mjs allows tier >= 3 on allyStrikeState:",
  mom.includes("if (!becameState(ev.before, ev.state, S) && !(Number(ev.tier) >= 3)) continue;") &&
  mom.includes("((dealt > 0 && becameState(extra.before, extra.state)) || tier >= 3)"));
