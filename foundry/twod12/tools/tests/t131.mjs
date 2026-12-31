// Run with: node tools/tests/run.mjs (or node tools/tests/t131.mjs)
// v0.0.156 (the Archer, pass 1; v0.0.181: the A1 Archer of the book): Projectile and Shot, the class and its cards from the book, Bow Mastery, the Techniques option in the Mastery tab.
// v0.0.415 (pack CL): templates/actor-sheet.hbs (unused since v0.0.291) is retired to foundry/deprecated/; this test's template checks read actor-sheet-pc.hbs, and a check that prints false was a piece of the old sheet's markup that the redesigned sheet (v0.0.289, v0.0.291) does its own way.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.foundry ??= { utils: {} };
const G = await import(ROOTURL + "module/config.mjs");
const C = await import(ROOTURL + "tools/tests/_made-up.mjs");
const ALLDOCS = [...C.allDocs, ...C.MADE_UP_MORE];   // v0.0.411 (pack F3): pack R's class cards (MADE_UP_MORE) after the compendium's
const get = n => ALLDOCS.find(d => d.name === n && d.type !== "effect") ?? ALLDOCS.find(d => d.name === n);   // v0.0.189: Test Card 88 is also an Effect
console.log("Projectile is a weapon property:", G.TWOD12.weaponTraits.projectile, "| Shot and Save are Action traits:", G.TWOD12.traits.projectile, G.TWOD12.traits.save, "| Crossbow:", [...get("Crossbow").system.traits].sort().join(", "));
const cls = get("Archer").system;
console.log("Archer:", `Health high ${cls.healthHigh} / low ${cls.healthLow} (Stage 1 +${cls.stepHigh1} / +${cls.stepLow1}; Stage 2 +${cls.stepHigh2} / +${cls.stepLow2}; Stage 3 +${cls.stepHigh3} / +${cls.stepLow3}), Rally ${cls.rallyMod} + Stage, Speed +${cls.speedMod}`, "| features:", cls.features.map(f => ALLDOCS.find(d => d.type === "feature" && C.uuidOf("features", d.name) === f.uuid)?.name ?? "?").join(", "));
// v0.0.181 (A1): the book's Archer: the A1 cards, the level list in today's structure, the old cards kept in a folder of their own.
// v0.0.188 (pack C-b, OT): the Repertoire and Escalation options are current cards; Long Draw and Steady Nerves are Talents.
const cards = ["Test Card 39", "Test Card 102", "Test Card 76", "Test Card 60", "Test Card 88", "Volley", "Covering Fire", "Test Card 94", "Test Card 30", "Test Card 124", "Test Card 123", "Test Card 90", "Test Card 92", "Test Card 129", "Test Card 122", "Test Card 117", "Test Card 113", "Test Card 87"];
console.log("cards:", cards.filter(n => !get(n)).length ? "MISSING " + cards.filter(n => !get(n)).join(", ") : `all ${cards.length}`, "| features:", ["Test Card 108", "Thrill of the Kill", "Test Card 64", "Test Card 53", "Test Card 11", "Test Card 86"].every(n => get(n)?.type === "feature") && !get("Test Card 75") && get("Test Card 74")?.type === "action", "| Talents:", ["Test Card 71", "Test Card 114"].every(n => ALLDOCS.some(d => d.type === "talent" && d.name === n)), "| Field Training gone:", !get("Field Training"));
console.log("Test Cards' folder:", cards.slice(11).every(n => get(n).folder === "Test Cards") && ["Test Card 11", "Test Card 86"].every(n => get(n).folder === "Test Cards"), "| current cards in it:", cards.slice(0, 11).filter(n => get(n).folder === "Test Cards").join(", ") || "none");
const row = n => { const s = get(n).system; return `${n}: ${s.frequency} | ${[...s.traits].join(",")} | ${G.vsText({ ...s, traits: new Set(s.traits) }) || "-"}${s.escalation ? ` | ${s.escalation} Esc.` : ""}${s.reaction ? ` | ${s.reactionKind}` : ""}`; };
for (const n of ["Test Card 39", "Test Card 102", "Test Card 76", "Test Card 88", "Test Card 70"]) console.log("  " + row(n));
const tiers = n => get(n).system.versions.map(v => v.noTiers ? `${v.ap}AP: ${v.effects.replace(/<[^>]+>/g, "").slice(0, 120)}${v.fx.all.length ? ` [${v.fx.all.length} effect]` : ""}` : `${v.ap}AP: ` + [1, 2, 3].map(k => v["t" + k].map(i => (i.useW ? "1[W]" : "") + (i.dice ? `${i.dice}${i.subtype ? " " + i.subtype : ""}` : "")).join("+") + (v["x" + k] ? ` "${v["x" + k].replace(/<[^>]+>/g, "")}"` : "")).join(" / ")).join(" || ");
for (const n of ["Test Card 39", "Test Card 102", "Test Card 76"]) console.log("  " + n + " -> " + tiers(n));
const rsSys = get("Test Card 102 (+2d6 Pi)").system;
const rs = (rsSys.rules ?? []).find(r => r.ruleType === "rolls" && r.extraDamage);
const rsD = rs.extraDamage[0];
console.log("Test Card 102 3 AP's extra:", rs.ruleType, rsD.dice, rsD.pool, rsD.subtype, rsD.tiers.join(","), "| ends after:", JSON.stringify(rsSys.ends?.theyUseAction?.when ?? []));
const strip = h => String(h).replace(/<[^>]+>/g, "");
console.log("Test Card 108:", strip(get("Test Card 108").system.description), "| no Actions:", !(get("Test Card 108").system.actions ?? []).length);
console.log("Test Card 75 (the Test Card 74 Action's rules since v0.0.360):", strip(get("Test Card 74").system.description));
console.log("Test Card 53:", get("Test Card 53").system.category, "|", strip(get("Test Card 53").system.description));   // pack R-classes (v0.0.235): Elusive is gone
const nm = u => ALLDOCS.find(d => C.uuidOf(d.type === "action" ? "actions" : "features", d.name) === u)?.name ?? "?";
// v0.0.185 (pack C2): the Archer's levels as sections.
const archer = get("Archer").system;
archer.levels.forEach((l, i) => console.log(`Level ${i + 1}:`, l.sections.map(x => `${x.title} (${x.kind}${x.kind === "repertoire" ? ` ${x.freq}` : ""}${x.mode === "granted" && x.kind === "items" ? " granted" : ""})${x.items.length ? `: ${x.items.map(nm).join(", ")}` : ""}`).join(" | ")));
console.log("Repertoire:", archer.repertoire.map(nm).join(", "), "| Escalation:", archer.escPassives.map(nm).join(", "), "/", archer.escActives.map(nm).join(", "));
const src = n => fs.readFileSync(ROOT + n, "utf8");
const act = src("module/actions.mjs"), main = src("module/twod12.mjs"), tpl = src("templates/actor-sheet-pc.hbs"), m = src("module/mastery.mjs");
console.log("Shot needs a Projectile weapon:", act.includes('is a Projectile Action: it needs a wielded Projectile weapon'), "| a Weapon Action with one is a Shot:", act.includes('hasProp(w, "projectile") ? ["projectile"] : []'));
console.log("Mastery tab: no Techniques option (v0.0.213)", !tpl.includes("Only show usable Techniques in the Actions table"), "| Test Card 11 choice (Test Card 108 gives it)", tpl.includes('data-action="chooseStartMastery"') && m.includes("export async function chooseStartMastery") && m.includes('st.type !== "mastery"'), "| tab for every character", tpl.includes("{{#if showMastery}}<a class=\"tabbtn\""));
