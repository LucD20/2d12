// Run with: node tools/tests/run.mjs (or node tools/tests/t434.mjs)
// v0.0.660 (the sheets pass, item 2, phase 5; foundry/mockups/folk-class-sheets/foundry-plan.md section 8, risk 4): a Class's levels edited on its sheet
// (module/classsheet.mjs reducers; the Levels window retired). On the real Paladin (build the packs first): ids, kinds and picks kept; a group added,
// renamed, removed; every one <-> choose and the count; a card added twice refused; a card moved in and between groups; a group moved; a level padded;
// an Attribute or Talent section never touched; choicesToMake the same after a no-op. The Edit markup: grips, names, × with aria-labels, the drop lines.
globalThis.foundry ??= { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
const ROOTURL = new URL("../../", import.meta.url).href;
const C = await import(ROOTURL + "module/classsheet.mjs");
const L = await import(ROOTURL + "module/classlevels.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
// v0.0.936: the levels above 1 are switched off: levels 2 to 4 are the fixture's
const pal = JSON.parse(src("packs/_source/classes/paladin.class.json"));
pal.system.levels = [pal.system.levels[0], ...JSON.parse(src("tools/tests/class-levels-fixture.json")).paladin.levels];
const lv0 = pal.system.levels;
const ids = lv => lv.map(l => l.sections.map(s => `${s.id}:${s.kind}:${s.pick}`).join(",")).join(" | ");
const show = (lv, n) => (lv[n - 1]?.sections ?? []).map(s => `${s.title} [${s.kind}${s.kind === "items" ? ` ${s.mode}` : ""} ${s.pick}] ${(s.items ?? []).length}`).join("; ");
const g2 = lv0[1].sections.filter(s => s.kind === "items"), [hook, pick] = g2;
console.log("level 2 before:", show(lv0, 2));
console.log("the input unchanged by every reducer:", (() => { const before = JSON.stringify(lv0); C.removeGroup(lv0, 2, pick.id); C.renameGroup(lv0, 2, pick.id, "X"); C.addToGroup(lv0, 2, pick.id, "Z"); return JSON.stringify(lv0) === before; })());
const r1 = C.renameGroup(lv0, 2, pick.id, "  Signature Pick ");
console.log("renamed:", show(r1, 2), "| ids kept:", ids(r1) === ids(lv0), "| an empty name keeps the old:", C.renameGroup(lv0, 2, pick.id, "  ")[1].sections.find(s => s.id === pick.id).title);
const r2 = C.setGroupMode(C.setGroupMode(lv0, 2, pick.id, "granted"), 2, pick.id, "choice");
console.log("every one and back:", JSON.stringify(r2) === JSON.stringify(lv0), "| a wrong mode refused:", JSON.stringify(C.setGroupMode(lv0, 2, pick.id, "bogus")) === JSON.stringify(lv0));
console.log("the count:", [0, 2, 12].map(p => C.setGroupPick(lv0, 2, pick.id, p)[1].sections.find(s => s.id === pick.id).pick).join(" "));
const r3 = C.addToGroup(lv0, 2, pick.id, "Compendium.twod12.actions.Item.new"), r3b = C.addToGroup(r3, 2, pick.id, "Compendium.twod12.actions.Item.new");
console.log("a card added:", show(r3, 2), "| added twice refused:", JSON.stringify(r3b) === JSON.stringify(r3), "| at a place:", C.addToGroup(lv0, 2, pick.id, "N", 0)[1].sections.find(s => s.id === pick.id).items[0]);
const r4 = C.removeFromGroup(r3, 2, pick.id, pick.items.length);
console.log("removed again:", JSON.stringify(r4) === JSON.stringify(lv0));
const r5 = C.moveInGroup(lv0, 2, pick.id, 0, pick.id, 2), items5 = r5[1].sections.find(s => s.id === pick.id).items;
console.log("moved inside its group:", items5.indexOf(pick.items[0]) === 2 && items5.length === pick.items.length);
const r6 = C.moveInGroup(lv0, 2, pick.id, 0, hook.id, 0);
console.log("moved to another group:", show(r6, 2), "| a card the other group holds refused:", JSON.stringify(C.moveInGroup(C.addToGroup(lv0, 2, hook.id, pick.items[0]), 2, pick.id, 0, hook.id, 0)) === JSON.stringify(C.addToGroup(lv0, 2, hook.id, pick.items[0])));
const r7 = C.moveGroup(lv0, 2, pick.id, hook.id);
console.log("a group moved:", show(r7, 2), "| every section kept:", ids(r7).split(/[,|]/).map(s => s.trim()).sort().join() === ids(lv0).split(/[,|]/).map(s => s.trim()).sort().join());
const sec = { ...L.newSection("items"), id: "snew", mode: "granted" };
const r8 = C.addGroup(lv0, 5, sec, "Compendium.twod12.actions.Item.v");
console.log("a level padded:", lv0.length, "->", r8.length, "| level 5:", show(r8, 5), "| the rail's level 5 written:", C.railRows({ levels: r8 })[1].levels[1].written);
const r9 = C.removeGroup(r8, 5, "snew");
console.log("the group removed:", show(r9, 5) === "", "| levels 1 to 4 untouched:", JSON.stringify(r9.slice(0, 4)) === JSON.stringify(lv0.slice(0, 4)));
const l1 = lv0[0].sections, hidden = l1.filter(s => s.kind === "attr" || s.kind === "talent");
console.log("level 1's hidden sections:", hidden.map(s => s.kind).join(", ") || "none", "| never touched:", hidden.every(h => ["removeGroup", "renameGroup", "setGroupPick"].every(f => JSON.stringify(C[f](lv0, 1, h.id, 3)) === JSON.stringify(lv0))));
const info = () => null;
console.log("choicesToMake the same after a no-op:", [1, 2, 3].every(n => L.choicesToMake({ levels: lv0 }, n, info) === L.choicesToMake({ levels: C.setGroupMode(C.setGroupMode(lv0, 2, pick.id, "granted"), 2, pick.id, "choice") }, n, info)));
const e = C.classHtml(C.classModel(pal.system, { name: "Paladin", canEdit: true, edit: true, level: 2 }));
console.log("--- Edit markup: names", (e.match(/data-grp-title=/g) ?? []).length, "| modes", (e.match(/data-action="setGroupMode"/g) ?? []).length, "| count steppers", (e.match(/data-action="stepGroupPick"/g) ?? []).length, "| remove group", (e.match(/data-action="removeGroup"/g) ?? []).length, "| rows ×", (e.match(/data-action="removeFromGroup"/g) ?? []).length, "| drop lines", (e.match(/class="drop-zone is-drop" data-lv="2"/g) ?? []).length, "| Add a group", e.includes('data-action="addGroup"'), "| no Edit levels", !e.includes("editLevels"));
console.log("icon-only buttons named:", [...e.matchAll(/<button[^>]*class="is-(x|sb)"[^>]*>/g)].every(m => /aria-label="/.test(m[0])), "| no hover text:", !/data-tooltip|\stitle="/.test(e));
const e5 = C.classHtml(C.classModel(pal.system, { name: "Paladin", canEdit: true, edit: true, level: 5 }));
console.log("an empty level:", e5.includes("The Paladin gives no card at this level.") && e5.includes('data-lv="5" data-grp="">Drop an Action or a Feature here to start a group'));
const sheet = src("module/item-sheet.mjs");
console.log("--- wiring:", ["addGroup", "removeGroup", "setGroupMode", "stepGroupPick", "removeFromGroup"].every(a => sheet.includes(`${a}: TwoD12ItemSheet.${a}`)), "| asks before removing a group with cards:", sheet.includes("pickConfirm({ title: \"Remove a group\""), "| the Levels window gone:", !fs.existsSync(new URL("module/classeditor.mjs", ROOTURL)) && !sheet.includes("openLevelsEditor"));
