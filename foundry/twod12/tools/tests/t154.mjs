// Run with: node tools/tests/run.mjs (or node tools/tests/t154.mjs)
// v0.0.189 (Lucas's test of v0.0.188): the automation chip, bonus damage named by its source, targeting mode, the swap button, a combatant
// added mid-combat, Pinning Shot and Twin Shot as granted uses, Vanish for 1 round, the four compendium PCs.
// v0.0.415 (pack CL): templates/actor-sheet.hbs (unused since v0.0.291) is retired to foundry/deprecated/; this test's template checks read actor-sheet-pc.hbs, and a check that prints false was a piece of the old sheet's markup that the redesigned sheet (v0.0.289, v0.0.291) does its own way.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = {}; globalThis.Combat = class {};
const cfg = await import(ROOTURL + "module/config.mjs");
const C = await import(ROOTURL + "tools/tests/_made-up.mjs");
const src = f => fs.readFileSync(ROOT + f, "utf8");
console.log("--- the automation chip");
console.log(["gold", "silver", "bronze", "none", ""].map(r => `${r || "(none)"}: ${cfg.autoChip(r).replace(/ data-tooltip="[^"]*"/, "") || "-"}`).join(" | "));
console.log("on the card head:", cfg.cardHead("Smite", "Test Card 35 1", "", "", "gold").includes('autodia auto-gold'), "| the Features tab:", src("templates/actor-sheet-pc.hbs").includes("{{name}}</span>{{{auto}}}"), "| the item sheets' select:", ((src("templates/item-sheet.hbs") + src("module/actionsheet.mjs")).match(/name="system.automation"/g) ?? []).length + (src("module/fxsheet.mjs").includes('"@automation"') ? 1 : 0));   // v0.0.323: the Effect's is in the new tab
const count = {}; for (const d of C.allDocs) if (d.system.automation) count[d.system.automation] = (count[d.system.automation] ?? 0) + 1;
console.log("compendium ranks:", JSON.stringify(count), "| Test Cards have none:", !C.allDocs.some(d => /Test Cards/.test(d.folder ?? "") && d.system.automation));
console.log("--- bonus damage named by its source");
const act = src("module/actions.mjs"), dmg = src("module/dmgcard.mjs");
console.log("the card's bonus row links its source:", act.includes("<b>${srcLink(b.effect, b.srcUuid)}</b>"), "| no None type:", act.includes('${b.sub ? ` ${esc(TWOD12.subtypes[b.sub === "W" ? previewWeapon?.system?.subtype ?? "" : b.sub] ?? "")}` : ""}'), "| the damage card names it (not Untyped):", dmg.includes("const name = c.src ?"), "| passives carry the item's uuid:", src("module/passives.mjs").includes('srcUuid = it.getFlag?.(F, "sourceUuid") || it.uuid'));
console.log("--- targeting mode");
console.log("wired (v0.0.392: no prompt; the roll dialog's 'No target' DC and its Target button):", !act.includes("await pickTargets(") && act.includes("dc: opts.noTargetDc ?? dcInfo.dc,") && fs.readFileSync(new URL("../../module/rolldlg.mjs", import.meta.url), "utf8").includes('data-act="targetmode"'));
console.log("--- combat");
const car = src("module/carousel.mjs");
console.log("swap shown with no ally left (the click warns):", car.includes('<button type="button" class="tp-swap'), "| a creature added mid-combat is shown:", car.includes("for (const c of combat.combatants) if (!turns.includes(c)) turns.push(c);"), "| Mastery only in combat:", src("module/mastery.mjs").includes("if (!c?.started ||"));
console.log("--- cards");
const fx = n => C.allDocs.find(d => d.type === "effect" && d.name === n);
console.log("Test Card 88 and Test Card 123 grant the Weapon Attack:", ["Test Card 88", "Test Card 123"].map(n => (fx(n).system.rules ?? []).some(r => r.ruleType === "grants" && r.action?.name === "Weapon Attack")).join(" "), "| Test Card 124 for 1 round:", fx("Test Card 124 (+1 Defense)").system.description);
for (const p of C.pcs) console.log(`${p.name} (level ${p.system.level}):`, p.items.filter(i => i.flags?.twod12?.classLevel && ["feature", "talent", "action"].includes(i.type)).map(i => i.name).join(", "));
