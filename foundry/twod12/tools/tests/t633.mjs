// Run with: node tools/tests/run.mjs (or node tools/tests/t633.mjs)
// v0.0.944 (Lucas, 2026-12-23, the HUD's Weapon line: "Weapon (1 sq., thrown 4 / 8 / 12 sq.)" hid the Basic Attack's name; "Apply options 1 and b"):
// the line's short Distance, each distinct Range once with the main hand first, the line's CSS (the name keeps a floor, the Distance is cut).
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href, src = n => fs.readFileSync(new URL(n, ROOTURL), "utf8");
globalThis.foundry = globalThis.foundry ?? { utils: {} };
const SM = await import(ROOTURL + "module/sheetmodel.mjs");
const LO = await import(ROOTURL + "module/loadout.mjs");
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra)?.slice(0, 300)}` : ""}`); };

console.log("--- the short form of a Weapon Action's Distance");
const S = SM.shortWeaponDistance;
check("a Thrown weapon in hand and thrown", S("Weapon (1 sq., thrown 4 / 8 / 12 sq.)") === "1 sq. \u00b7 thrown 4 / 8 / 12", S("Weapon (1 sq., thrown 4 / 8 / 12 sq.)"));
check("a melee weapon", S("Weapon (1 sq.)") === "1 sq.");
check("a Reach 2 Long weapon", S("Weapon (1 / 2 sq.)") === "1 / 2 sq.");
check("a bow", S("Weapon (10 / 20 / 40 sq.)") === "10 / 20 / 40 sq.");
check("thrown for a [Ranged] Action", S("Weapon (4 / 8 / 12 sq., thrown)") === "thrown 4 / 8 / 12");
check("an NPC's text is kept", S("Reach (2)") === "Reach (2)");
check("a spell's Distance is kept", S("6 / 12 / 18 sq.") === "6 / 12 / 18 sq.");
check("Self is kept", S("Self") === "Self");
check("the dash is kept", S("\u2014") === "\u2014");

console.log("--- each distinct Range once");
const J = SM.hudWeaponDistances;
check("two Dirks: once", J(["Weapon (1 sq., thrown 4 / 8 / 12 sq.)", "Weapon (1 sq., thrown 4 / 8 / 12 sq.)"]) === "1 sq. \u00b7 thrown 4 / 8 / 12");
check("a sword and a Dirk: the shared Range once, in order", J(["Weapon (1 sq.)", "Weapon (1 sq., thrown 4 / 8 / 12 sq.)"]) === "1 sq. \u00b7 thrown 4 / 8 / 12");
check("a Dirk and a bow", J(["Weapon (1 sq., thrown 4 / 8 / 12 sq.)", "Weapon (6 / 12 / 18 sq.)"]) === "1 sq. \u00b7 thrown 4 / 8 / 12 \u00b7 6 / 12 / 18 sq.");
check("a sword and a bow", J(["Weapon (1 sq.)", "Weapon (10 / 20 / 40 sq.)"]) === "1 sq. \u00b7 10 / 20 / 40 sq.");
check("two Arming Swords: once", J(["Weapon (1 sq.)", "Weapon (1 sq.)"]) === "1 sq.");
check("a weapon the Action can't use (no text) is left out", J(["\u2014", "Weapon (10 / 20 / 40 sq.)"]) === "10 / 20 / 40 sq.");
check("none: empty", J([]) === "");

console.log("--- the main hand first");
const w = (id, hand, wielded = true, hands = 1) => ({ id, system: { wielded, hand, hands, traits: new Set() } });
const sword = w("sword", "off"), bow = w("bow", "main"), worn = w("worn", "", false);
check("the off hand's weapon listed first goes after the main hand's", LO.mainHandFirst([sword, bow, worn], [sword, bow]).map(x => x.id).join() === "bow,sword");
check("a weapon not in hand goes last", LO.mainHandFirst([sword, bow, worn], [worn, sword, bow]).map(x => x.id).join() === "bow,sword,worn");
check("the order inside a rank is kept", LO.mainHandFirst([sword, bow, worn], [worn, w("w2", "", false)]).map(x => x.id).join() === "worn,w2");
check("a weapon in both hands first", LO.mainHandFirst([w("maul", "", true, 2)], [w("maul", "", true, 2)]).map(x => x.id).join() === "maul");

console.log("--- the HUD line's CSS: the name keeps its floor, the Distance is the part cut");
const css = src("styles/hud.css");
const rule = sel => (css.match(new RegExp(`\\.twod12-hud ${sel.replace(/[.>]/g, m => "\\" + m)}\\s*\\{([^}]*)\\}`)) ?? [])[1] ?? "";
const nameRule = rule(".hb-ln > b"), distRule = rule(".h3-dist");
check("the name has a min-width above 0", /min-width:\s*(\d+)px/.test(nameRule) && Number(nameRule.match(/min-width:\s*(\d+)px/)[1]) >= 40, nameRule);
check("the name keeps its width (no shrink) up to a cap", /flex:\s*1 0 auto/.test(nameRule) && /max-width:\s*\d+%/.test(nameRule), nameRule);
check("a granted line's name is not capped", /max-width:\s*none/.test(rule(".hb-gr .hb-ln > b")), rule(".hb-gr .hb-ln > b"));
check("the Distance can shrink", /flex:\s*0 1 auto/.test(distRule) && /min-width:\s*0/.test(distRule), distRule);
check("the Distance is cut with an ellipsis", /overflow:\s*hidden/.test(distRule) && /text-overflow:\s*ellipsis/.test(distRule), distRule);
check("the HUD line reads every weapon it could use (hud.mjs hudActionDistance)", /export function hudActionDistance/.test(src("module/hud.mjs")) && /dist: hudActionDistance\(actor, i, changedSys\(i\)\)/.test(src("module/hud.mjs")));
check("the sheet's row reads the main hand's weapon", /mainHandFirst\(a\.itemTypes\.weapon, heldFirst\(weaponCandidates\(a, i\)\)\)\[0\]/.test(src("module/actor-sheets.mjs")));
check("the roll dialog's order is the same rule", /const ord = mainHandFirst\(actor\.itemTypes\?\.weapon \?\? \[\], held\)/.test(src("module/actions.mjs")));

console.log(fails ? `\n${fails} FAILED` : "\nall passed");
process.exit(fails ? 1 : 0);
