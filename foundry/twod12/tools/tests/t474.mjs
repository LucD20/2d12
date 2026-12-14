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
// v0.0.771 (stage 7b): the Tier is the source's (source:tier, a term of Take the Opening's trigger); the card's damage carries it
console.log("moment.mjs allows tier >= 3 on allyStrikeState:",
  mom.includes("tier: Number(from?.tier) || 0 });") && src("module/ccdamage.mjs").includes("tier: Number(r.tier) || 0, traits:"));
