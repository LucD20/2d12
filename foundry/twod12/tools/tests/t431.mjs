// Run with: node tools/tests/run.mjs (or node tools/tests/t431.mjs)
// v0.0.657 (the sheets pass, item 2, phase 2; foundry/mockups/folk-class-sheets/foundry-plan.md; Lucas's answers 1, 2, 5 and 7): the Folk item sheet as a
// printed stat block (module/folksheet.mjs on module/itemview.mjs). The Dwarf and the Human, read and edit: the six lines, the Human's two sentences,
// the rows of the features, the cap of three, the Rules tab in Edit only, no form field in read mode, no hover text, no hex; every folk's +2 / +5; the
// data (flavor, features, arts; Steadiness any number) and the wiring (item-sheet.mjs, the template, the CSS's owner).
globalThis.foundry ??= { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
const ROOTURL = new URL("../../", import.meta.url).href;
const F = await import(ROOTURL + "module/folksheet.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const strip = h => h.replace(/<[^>]*>/g, " ").replace(/&minus;/g, "−").replace(/&times;/g, "x").replace(/\s+/g, " ").trim();

const dwarf = { attributes: { body: 1, mind: 1, appeal: -1, instinct: 1 }, pickTwo: false, vigor: 4, resolve: 1, pickHealth: false, speed: 4, reach: 1, steadiness: 1, size: 3, flavor: "Broad, dense and close to the ground." };
const human = { attributes: { body: 0, mind: 0, appeal: 0, instinct: 0 }, pickTwo: true, vigor: 3, resolve: 2, pickHealth: true, speed: 5, reach: 1, steadiness: 0, size: 3, flavor: "The most varied of the folk." };
const elf = { attributes: { body: -1, mind: 1, appeal: 1, instinct: 1 }, vigor: 1, resolve: 4, speed: 6, reach: 1, steadiness: 0, size: 3 };
const feats = [
  { uuid: "A.1", name: "Stone Blood", cost: "0R", fq: "encounter", fqWord: "Encounter" },
  { uuid: "A.2", name: "Rooted Line", cost: "0R", fq: "encounter", fqWord: "Encounter" },
  { uuid: "F.3", name: "Stone-Sense", cost: "Passive", fq: "", fqWord: "" }
];

console.log("--- the lines");
console.log("Dwarf Attributes:", F.folkAttrText(dwarf), "| Elf:", F.folkAttrText(elf), "| Human:", F.folkAttrText(human));
console.log("Dwarf Health:", strip(F.folkHealthHtml(dwarf)), "| Human:", strip(F.folkHealthHtml(human)), "| pools inked:", /pool-b/.test(F.folkHealthHtml(human)) && /pool-m/.test(F.folkHealthHtml(human)));
console.log("budget (+2 / +5):", [dwarf, human, elf].map(f => { const s = F.folkSum(f); return `${s.attributes}/${s.health}`; }).join(" "), "| size:", F.sizeText(3), F.sizeText(4));

console.log("--- read");
const read = F.folkModel(dwarf, { name: "Dwarf", canEdit: true, feats, card: "<div class=\"twod12 acard d2 st\">CARD</div>" });
const rh = F.folkHtml(read);
console.log(strip(rh));
console.log("no form field in read mode:", !/<input|<textarea|<select/.test(rh), "| Edit button:", /data-action="toggleEdit"[^>]*>Edit</.test(rh), "| first row selected:", /is-bar fq-encounter sel/.test(rh), "| the card beside:", rh.includes("CARD"));
console.log("tabs:", [...rh.matchAll(/data-pane="(\w+)"/g)].map(m => m[1]).join(", "), "| rows draggable to a sheet:", (rh.match(/<li class="is-row" data-uuid="[^"]+" draggable="true">/g) ?? []).length);
const locked = F.folkHtml(F.folkModel(dwarf, { name: "Dwarf", edit: true, canEdit: false, feats }));
console.log("locked compendium (edit asked, can't): no Edit button, no field:", !/toggleEdit/.test(locked) && !/<input/.test(locked));
const sel2 = F.folkModel(dwarf, { name: "Dwarf", feats, sel: 9 });
console.log("sel kept inside the list:", sel2.sel, "| Rules tab asked in read:", F.folkModel(dwarf, { tab: "rules" }).tab, "| empty read:", strip(F.folkHtml(F.folkModel(dwarf, { name: "Dwarf" }))).endsWith("No feature yet."));

console.log("--- edit");
const ed = F.folkModel(human, { name: "Human", edit: true, canEdit: true, feats: feats.slice(0, 2), rules: "<div class=\"fr-tab\">RULES</div>", tab: "features" });
const eh = F.folkHtml(ed);
console.log("fields:", [...eh.matchAll(/name="([^"]+)"/g)].map(m => m[1]).join(", "));
console.log("steppers:", [...new Set([...eh.matchAll(/data-action="stepField" data-field="([^"]+)"/g)].map(m => m[1]))].join(", "), "| Steadiness a number field:", /type="number"[^>]*name="system.steadiness"/.test(eh));
console.log("Done:", /class="is-btn on"[^>]*>Done</.test(eh), "| tabs:", [...eh.matchAll(/data-pane="(\w+)"/g)].map(m => m[1]).join(", "), "| grips:", (eh.match(/is-grip/g) ?? []).length, "| remove:", [...eh.matchAll(/aria-label="(Remove [^"]+)"/g)].map(m => m[1]).join(", "));
console.log("drop line (two of three):", /data-list="features" data-accept="action,feature" data-max="3"/.test(eh), "| Open its sheet:", eh.includes("Open its sheet"));
const full = F.folkHtml(F.folkModel(human, { name: "Human", edit: true, canEdit: true, feats }));
console.log("three: no drop line:", !/data-list="features" data-accept/.test(full));
const rules = F.folkHtml(F.folkModel(human, { name: "Human", edit: true, canEdit: true, tab: "rules", rules: "<div class=\"fr-tab\">RULES</div>", hint: "Active for creatures of this folk." }));
console.log("Rules tab (edit):", rules.includes("RULES") && rules.includes("Active for creatures of this folk."));
const arts = F.folkHtml(F.folkModel(dwarf, { name: "Dwarf", tab: "arts" }));
console.log("Folk Arts:", strip(arts.slice(arts.indexOf("is-tbd") - 10)));
const artsEd = F.folkHtml(F.folkModel(dwarf, { name: "Dwarf", edit: true, canEdit: true, tab: "arts" }));
console.log("Folk Arts edit drop line:", /data-list="arts"/.test(artsEd));

console.log("--- the rules of the look");
const all = [rh, eh, full, rules, arts, artsEd].join("");
console.log("no hover text:", !/\b(title|data-tooltip)=/.test(all), "| no hex:", !/#[0-9a-f]{3,8}\b/i.test(all), "| icon-only buttons labelled:", !/<button(?![^>]*aria-label)[^>]*>(&times;|&minus;|\+)<\/button>/.test(all));

console.log("--- the data and the wiring");
const data = src("module/data.mjs"), is = src("module/item-sheet.mjs"), tpl = src("templates/item-sheet.hbs"), css = src("styles/items-dialogs.css"), content = src("tools/content.mjs");
const fd = data.slice(data.indexOf("class FolkData"), data.indexOf("class FolkData") + 1400);
console.log("FolkData flavor / features / arts:", /flavor: str\(\), features: new ArrayField\(str\(\)\), arts: new ArrayField\(str\(\)\)/.test(fd), "| Steadiness any number:", /steadiness: sint\(\)/.test(fd));
console.log("sheet: the folk context:", is.includes("...(t === \"folk\" ? await this._folkContext(s) : {})"), "| actions:", ["toggleEdit", "pickTab", "pickRow", "stepField"].every(a => is.includes(`${a}: TwoD12ItemSheet.`)), "| setSteadiness gone:", !is.includes("setSteadiness"));
console.log("the cap on drop:", is.includes("A folk has ${FOLK_FEATURES} features") && is.includes("data.max") === false && is.includes("zone.dataset.max"), "| the template's book branch:", tpl.startsWith("{{#if bookSheet}}") && tpl.includes("formInput fields.description") && !tpl.includes("isFolk"));
console.log("CSS in items-dialogs.css (4b):", css.includes("/* 4b. The book-look item sheets") && css.includes(".twod12-type .is-sheet .is-plate"), "| Flavor in content:", (content.match(/sp\("(Human|Dwarf|Elf)"[^\n]*"[A-Z][^"]+: [^"]+\."/g) ?? []).length);
