// Run with: node tools/tests/run.mjs (or node tools/tests/t231.mjs)
// v0.0.339 to v0.0.341 (Lucas: "run these fixes"; "just make buttons normally"): the Tier text keeps its normal buttons and the "After the damage"
// chain does the same thing by itself (no marker, no state); the per-card text overrides are gone; Open Season's Vulnerable is its chain; a
// Reaction an Aura brings reaches as far as the Aura; "only a creature you threaten" is off the Action sheet.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
globalThis.foundry = { utils: {} }; globalThis.Hooks = { on() {} };
const C = await import(ROOTURL + "tools/tests/_made-up.mjs");
const ALLDOCS = [...C.docs, ...C.MADE_UP_MORE];   // v0.0.411 (pack F3): pack R's class cards (MADE_UP_MORE) after the compendium's
const v = (n, k = 0) => ALLDOCS.find(d => d.type === "action" && d.name === n).system.versions[k];
for (const [n, f] of [["Rebuke", "x1"], ["Test Card 54", "x3"], ["Test Card 76", "critical"], ["Word of Radiance", "x3"], ["Bulwark of Faith", "effects"], ["Test Card 81", "effects"]])
  console.log(`${n} ${f}: ${v(n)[f]} | its chain: ${v(n).after}`);
const all = JSON.stringify(ALLDOCS.filter(d => d.type === "action").map(d => d.system.versions));
console.log("no chain marker left:", !all.includes("chain:yes"), "| no state module:", !fs.existsSync(ROOT + "module/chainchips.mjs"));
const { MADE_UP_CARDS } = await import("./_made-up-cards.mjs");
const cards = JSON.stringify([...MADE_UP_CARDS.paladin, ...MADE_UP_CARDS.archer, ...MADE_UP_CARDS.gear], null, 1);
console.log("the per-card text overrides left (only Test Card 70's: its Hindered is an Effect by Tier, not a chain):", [...cards.matchAll(/"foundry": \{\s*"(x[123]|critical)": "([^"]{0,40})/g)].map(m => `${m[1]}: ${m[2]}`).join(" | "));
const mo = fs.readFileSync(ROOT + "module/moment.mjs", "utf8"), sh = (fs.readFileSync(ROOT + "templates/item-sheet.hbs", "utf8") + fs.readFileSync(ROOT + "module/actionsheet.mjs", "utf8"));
// v0.0.771 (stage 7b): a Reaction's reach is a term of its trigger and its Distance line; the Aura's reach and "only a creature you threaten" are gone
console.log("no Within or threat field left:", !mo.includes("momentRange") && !mo.includes("momentThreat") && !sh.includes("momentThreat"));
console.log("ranks:", ["Word of Radiance", "Bulwark of Faith", "Rebuke", "Test Card 54", "Test Card 81"].map(n => `${n} ${ALLDOCS.find(d => d.type === "action" && d.name === n).system.automation}`).join(", "));
