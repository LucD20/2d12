// Run with: node tools/tests/run.mjs (or node tools/tests/t124.mjs)
// v0.0.144: fixes after Pass A: real weapon dice on chat cards, Weapon Attack 0 on Tier 1, "DC N Attribute Save" labels and @weapon.dc,
// no Defense calculation row on chat cards, automatic effects applied when the Action is used.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
const BD = (await import(ROOTURL + "module/basic-data.mjs")).BASIC_ACTIONS;   // v0.0.227 (pack CS): the Basic Actions are data generated from book/cards
import fs from "node:fs";
const src = n => fs.readFileSync(ROOT + n, "utf8");
const actions = src("module/actions.mjs"), inline = src("module/inline.mjs"), basic = src("module/basic.mjs"), data = src("module/data.mjs"), sheets = src("module/actor-sheets.mjs");
console.log("chat card tiers use tierLines (weapon dice + Modifier):", actions.includes("await tierLines(version[k], n, cardCtx, expandAsText(version[`x${n}`], item.system.versions, version, n))"), "| no Defense calculation row:", !actions.includes('<div class="vsrow">'));
// The Weapon Attack became Basic Attack in the core rework's batch 3 (v0.0.480, Lucas): 1d4! / 1[W] / 1[W] + 1[D], Critical 1d10!; the Weapon Modifier comes from the [Weapon] trait.
const dmg = l => l.map(i => (i.useW ? `${i.wCount}[W]` : i.useD ? `${i.dCount}[D]` : i.dice) + (i.pool === "B" ? "" : ` ${i.pool}`) + (i.subtype ? ` ${i.subtype}` : "")).join(" + ") || "0";
const ba = BD.basicWeaponAttack, bv = ba.versions[0];
console.log(`${ba.name} (${ba.versions.length} Version, ${bv.ap} AP): ${dmg(bv.t1)} / ${dmg(bv.t2)} / ${dmg(bv.t3)}, Critical ${bv.critical}, [Weapon]: ${ba.traits.includes("weapon")}`);
const m = inline.match(/if \(key === "dc"\) \{([^\n]+)/);
const ref = /@(weapon|power|signature|body|mind|appeal|instinct)(?:\.dc)?$/i;
console.log("dc:@weapon.dc reads:", ["@weapon.dc", "@power", "@body.dc", "@Signature.DC", "14", "@foo.dc"].map(v => `${v} ${ref.test(v) ? "ref" : "number"}`).join(" | "), "| parser in place:", !!m && m[1].includes("cfg.dcRef"));
// v0.0.751: the label is rollChipLabel (name, then the DC, always): t13 tests it
console.log("Save label always has its DC:", inline.includes("rollChipLabel(kind, cfg, match[3], dcText)"), "| from the creature's saveDC:", inline.includes("system?.saveDC?.[cfg.dcRef]"));
console.log("creatures have saveDC (Weapon, Power, Signature, each Attribute):", data.includes("m.saveDC = { weapon: 11 + (Number(m.weaponMod) || 0), power: 11 + (Number(m.powerMod) || 0), signature: 11 + (Number(m.signatureMod) || 0),"), "| shown on the sheet's hover:", sheets.includes("(@weapon.dc)") && sheets.includes("(@${k}.dc)"));
console.log("automatic effects on use:", actions.includes("fxOnUse: true") && actions.includes("const autoFor = (t, bon) =>"), "| not again on the damage card:", actions.includes('.filter(x => !f.fxOnUse || x.mode !== "auto")'), "| no Damage button for effects only:", actions.includes('].filter(x => x.mode !== "auto")   // automatic effects are applied'));
// The book is outside the system folder: checked only when it is there (the bundle), so a fresh unzip of the system still passes. A chapter or a card that is gone is an error, not a skip.
const book = ROOT + "../../book/";
if (fs.existsSync(book)) {
  const card = JSON.parse(fs.readFileSync(book + "cards/basic-actions.json", "utf8")).cards.find(c => c.name === "Basic Attack");
  const got = card ? [...card.versions[0].tiers, card.versions[0].critical].join(" / ") : "no card", want = "[V] 1d4! / [V] 1[W] + [Mod] / [V] 1[W] + 1[D] + [Mod] / [V] 1d10!";
  if (got !== want) console.log("the book's Basic Attack card:", got, "| not:", want);
  if (!fs.readFileSync(book + "rules-src/06-basic-actions.md", "utf8").includes("@@CARD:Basic Attack@@")) console.log("Chapter 6 doesn't show the Basic Attack card");
  if (!fs.readFileSync(book + "rules-src/09-glossary.md", "utf8").includes("([V] 1d4! / 1[W] + [Mod] / 1[W] + 1[D] + [Mod]; Critical: [V] 1d10!)")) console.log("the Glossary's Basic Attack line has other damage");
}
