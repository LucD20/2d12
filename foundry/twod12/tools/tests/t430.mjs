// Run with: node tools/tests/run.mjs (or node tools/tests/t430.mjs)
// v0.0.656 (the sheets pass, item 2, phase 1; foundry/mockups/folk-class-sheets/foundry-plan.md section 3; Lucas's answer 11): the item type Species
// is renamed Folk (the type, its data model, its readers, its window, the rule host, the texts), and the folk's bodyMod / mindMod are renamed
// vigor / resolve. Nothing named species is left in the system's code, templates, language file, manifest or content (frozen CSS aside).
const ROOTURL = new URL("../../", import.meta.url).href;
const fs = await import("node:fs"), path = await import("node:path");
const root = new URL(ROOTURL).pathname;
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = [...walk("module"), ...walk("templates"), "lang/en.json", "system.json", "tools/content.mjs", ...walk("tools/gallery").filter(f => f.endsWith(".mjs"))];
const hits = f => (fs.readFileSync(path.join(root, f), "utf8").match(/species|\bbodyMod\b|\bmindMod\b/gi) ?? []).length;
console.log("files read:", files.length > 100, "| with species, bodyMod or mindMod:", files.filter(f => hits(f)).join(", ") || "none");
const sys = JSON.parse(fs.readFileSync(path.join(root, "system.json"), "utf8")), lang = JSON.parse(fs.readFileSync(path.join(root, "lang/en.json"), "utf8"));
console.log("type folk in the manifest:", "folk" in (sys.documentTypes?.Item ?? {}), "| label:", lang.TYPES?.Item?.folk, "| the pack's label:", sys.packs.find(p => p.name === "classes")?.label);
const src = f => fs.readFileSync(path.join(root, f), "utf8");
console.log("FolkData registered:", /folk: FolkData/.test(src("module/twod12.mjs")), "| its fields:", /vigor: sint\(\), resolve: sint\(\), pickHealth/.test(src("module/data.mjs")),
  "| the character reads them:", /ssys\?\.vigor \?\? 0/.test(src("module/data.mjs")) && /ssys\?\.resolve \?\? 0/.test(src("module/data.mjs")));
console.log("the window:", fs.existsSync(path.join(root, "module/folkwindow.mjs")), !fs.existsSync(path.join(root, "module/specieswindow.mjs")), "| the rule host:", /t\.folk \?\? \[\]/.test(src("module/passives.mjs")), /folk: "Works as part of this Folk"/.test(src("module/fxsheet.mjs")));
const C = src("tools/content.mjs");
console.log("the three Folk in content:", ["Human", "Dwarf", "Elf"].map(n => new RegExp(`sp\\("${n}"`).test(C)).join(" "), "| PCs name their folk:", (C.match(/folk: "(Human|Dwarf|Elf)"/g) ?? []).length);
