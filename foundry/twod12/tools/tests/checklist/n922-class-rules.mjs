// foundry/to-test.md, n922-class-rules (v0.0.922): "Class rules on the Class sheet".
// Do: Open the Kineticist class item in View mode.
// Expect: A Class rules section stands between By Stage and By level, with Complexity, How it plays, Gates, Channel Elements and Elemental Blast.
// Do: Switch it to Edit mode.  Expect: The rich-text editor is still at the bottom.
// Do: Import a new Ragde (level 1) and look under By level.
// Expect: Features has Channel Elements; Earth Gate has Elemental Blast (Earth) and Living Stone; Fire Gate has Elemental Blast (Fire) and Heat Haze.
import { kit, check, needsEyes, note, src, done } from "./_kit.mjs";
const K = await kit();
const IS = await K.mod("item-sheet"), P = await K.mod("pcsheet");
/** The Class sheet's own model and HTML for this class item (item-sheet.mjs _classBook), in View or in Edit. */
const book = (item, edit) => IS.TwoD12ItemSheet.prototype._classBook.call({ _seesCode: () => false, isEditable: true, _edit: edit, _level: 1, item }, item.toObject().system, item.system.description);
const heads = html => [...html.matchAll(/<h2 class="is-h">(.*?)<\/h2>/g)].map(m => K.text(m[1]));
const kin = K.item("Kineticist", "classes"), view = await book(kin, false), h = heads(view.bookSheet);
check("View: Class rules stands between By Stage and By level", h.join(" > ").endsWith("By Stage > Class rules > By level"), h);
const rules = /<h2 class="is-h">Class rules<\/h2>(.*?)<h2 class="is-h">By level<\/h2>/s.exec(view.bookSheet)?.[1] ?? "", text = K.text(rules);
check("its Complexity, with four stars of five", /Complexity:/.test(text) && /aria-label="4 of 5"/.test(rules), text.slice(0, 80));
check("how it plays: the paragraph right after it (fights in stances, one Gate opened at the start)", /^Complexity:[^.]*\(High\) ?The Kineticist fights in stances\./.test(text), text.slice(0, 200));
check("its Gates, under a heading, with Dual Gate and Single Gate", /<h3>Gates<\/h3>/.test(rules) && /Dual Gate:/.test(text) && /Single Gate:/.test(text));
check("Channel Elements and Elemental Blast explained in it", /Channel Elements activates one of your open Gates/.test(text) && /Elemental Blast/.test(text), text.slice(-260));
note(`The section's headings are ${[...rules.matchAll(/<h3>(.*?)<\/h3>/g)].map(m => `"${m[1]}"`).join(" and ")}: how it plays has no heading of its own, and Channel Elements and Elemental Blast are under "Channeling".`);
const edit = await book(kin, true), hbs = src("templates/item-sheet.hbs").split("{{else}}\n<div class=\"twod12 sheet item{{#if styled}}")[0];
check("Edit: no Class rules section, the Description's editor asked for instead", !heads(edit.bookSheet).includes("Class rules") && edit.bookDesc === true && edit.bookEdit === true && view.bookDesc === false, heads(edit.bookSheet));
check("and the editor comes after everything else on the sheet (source text)", hbs.indexOf("{{{bookSheet}}}") > 0 && hbs.indexOf("{{#if bookEdit}}{{formInput fields.description") > hbs.indexOf("{{{bookSheet}}}") && !/\{\{\{bookSheet\}\}\}[\s\S]*\{\{\{bookSheet\}\}\}/.test(hbs));

// Ragde: his own class item's By level, and his sheet's Build tab
const rag = K.actor("Ragde (level 1)"), own = (await book(rag.itemTypes.class[0], false)).bookSheet.split('<h2 class="is-h">By level</h2>')[1].split('<div class="is-lvpane">')[1];
const group = title => { const at = own.search(new RegExp(`<p class="is-grp[^"]*"><b>${title}</b>`)); return at < 0 ? null : K.text(/<ul class="is-list">(.*?)<\/ul>/s.exec(own.slice(at))?.[1]); };
check("By level, Features: Channel Elements", /Channel Elements/.test(group("Features") ?? ""), group("Features"));
check("By level, Earth: Elemental Blast (Earth) and Living Stone, and not Fire's", ["Elemental Blast (Earth)", "Living Stone"].every(n => group("Earth")?.includes(n)) && !/Heat Haze|\(Fire\)/.test(group("Earth")), group("Earth"));
check("By level, Fire: Elemental Blast (Fire) and Heat Haze, and not Earth's", ["Elemental Blast (Fire)", "Heat Haze"].every(n => group("Fire")?.includes(n)) && !/Living Stone|\(Earth\)/.test(group("Fire")), group("Fire"));
const row = () => ({ hands: null, solo: null, fadedWhy: "", open: false });
const m = await P.pcModel({ actor: rag, document: rag, _actionRow: row, _open: new Set(), _weaponsInOrder: () => rag.itemTypes.weapon }, { granted: [] }), out = K.text(m.build.outlineHtml);
check("his Build tab files them the same way (his own copies, under Earth and Fire)", /Channel Elements[\s\S]*\bGates\b[\s\S]*\bEarth\b[\s\S]*Elemental Blast \(Earth\)[\s\S]*Living Stone[\s\S]*\bFire\b[\s\S]*Elemental Blast \(Fire\)[\s\S]*Heat Haze/.test(out) && !/No slot/.test(out), out.slice(0, 900));
needsEyes("The Class rules section and the open editor as they look on the sheet.");
done();
