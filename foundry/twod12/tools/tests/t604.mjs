// Run with: node tools/tests/run.mjs (or node tools/tests/t604.mjs)
// The Build tab's outline (module/outline.mjs; the mockup foundry/mockups/build-choices), from a class written here for the test (no class or card
// of the game is named in module/): a block a level, Folk and Class in level 1, the class's sections as headings (a group section with its groups),
// a slot not chosen, the Escalation, what is in no section; levels below the character's start folded; a row has no cost.
const R = new URL("../../", import.meta.url).href;
const OL = await import(R + "module/outline.mjs");
const u = n => `U.${n}`;
const levels = [
  { sections: [
    { id: "f", title: "Features", kind: "items", mode: "granted", items: [u("Strike"), u("Guard")] },
    { id: "a", title: "Attribute increases", kind: "attr", pairs: [{ a: "body", b: "mind" }] },
    { id: "doors", title: "Doors", kind: "groups", pick: 2, pickTitle: "Keys", modes: [{ id: "two", name: "Two Doors", groups: 2, text: "two." }, { id: "one", name: "One Door", groups: 1, text: "one." }],
      groups: [{ id: "n", name: "North", grants: [u("North Wind")], items: [u("Frost"), u("Gale")] }, { id: "s", name: "South", grants: [u("South Sun")], items: [u("Ember")] }] },
    { id: "h", title: "Hallmark Action", kind: "items", mode: "choice", pick: 1, items: [u("Cleave"), u("Feint")] },
    { id: "t", title: "Skill Talent", kind: "talent", pick: 1 }] },
  { sections: [{ id: "e", title: "Escalation Hook", kind: "items", mode: "granted", items: [u("Fury")] }, { id: "p", title: "Encounter Pick", kind: "items", mode: "choice", pick: 1, items: [u("Roar"), u("Rush")] }, { id: "t2", title: "Talent", kind: "talent", pick: 1 }] },
  { sections: [{ id: "x", title: "Features", kind: "items", mode: "granted", items: [u("Later")] }] }];
const item = (name, flags, o = {}) => ({ id: name.toLowerCase().replace(/ /g, "-"), type: o.type ?? "action", flags, row: { id: name.toLowerCase().replace(/ /g, "-"), name, img: `icons/${name}.svg`, fqKey: o.fq ?? "none", fq: o.fqName ?? "", sub: o.sub ?? "" } });
const items = [
  item("Strike", { classLevel: 1, classSection: "f" }, { fq: "atwill", fqName: "At-will" }), item("Guard", { classLevel: 1, classSection: "f" }, { type: "feature" }),
  item("North Wind", { classLevel: 1, classSection: "doors", classGroup: "n" }, { fq: "encounter", fqName: "Encounter" }), item("Frost", { classLevel: 1, classSection: "doors", classGroup: "n" }, { fq: "round", fqName: "Round" }),
  item("South Sun", { classLevel: 1, classSection: "doors", classGroup: "s" }), item("Ember", { classLevel: 1, classSection: "doors", classGroup: "s" }, { fq: "round", fqName: "Round" }),
  item("Cleave", { classLevel: 1, classSection: "h" }, { fq: "round", fqName: "Round" }),
  item("Keen Eye", { classLevel: 1, classSection: "t", slot: "class:1:t:0" }, { type: "talent", sub: "Perception" }),
  item("Kin Gift", { grantedBy: "folk" }, { fq: "encounter", fqName: "Encounter" }),
  item("Fury", { classLevel: 2, classSection: "e" }, { type: "feature" }),
  item("Stray", {}, { type: "feature" })];
const folk = { name: "Hillfolk", at: "Body +1", st: [["Vigor", "+3", "v"], ["Resolve", "+2", "r"], ["Speed", "5"], ["Reach", "1"], ["Size", "Medium"], ["Steady", "0"]] };
const cls = { name: "Warden", at: "Mind +1", st: [["Vigor", "30", "v"], ["Resolve", "15", "r"], ["Arms", "+2"], ["Power", "+1"], ["Rally", "6"], ["Armor", "Heavy"]] };
const picks = { 1: { doors: [u("Frost"), u("Ember")], "doors/mode": ["two"], "doors/groups": ["n", "s"] } };
const show = (x, d = 0) => {
  const pad = "  ".repeat(d);
  if (x.slot) return console.log(`${pad}(${x.slot})`);
  if (x.row || x.name) return console.log(`${pad}- ${(x.row ?? x).name}`);
  console.log(`${pad}${[x.k, x.n].filter(Boolean).join(" ")}${x.at ? ` [${x.at}]` : ""}${x.as ? ` <${x.as}>` : ""}${x.st ? ` {${x.st.map(s => s.join(" ")).join(", ")}}` : ""}${x.folded ? " (folded)" : ""}`);
  for (const r of x.rows ?? []) show(r, d + 1);
  for (const k of x.kids ?? []) show(k, d + 2);
};
const m = OL.buildOutline({ level: 2, levels, picks, folk, cls, items, emptySlots: ["class:2:t2:0"] });
for (const l of m.levels) { console.log(`=== Level ${l.n}${l.folded ? " (folded)" : ""}${l.open ? ` | ${l.open} open` : ""}`); for (const p of l.parts) show(p, 1); }
console.log("Escalation:", m.esc.map(e => `${e.label}: ${e.rows.map(r => r.name).join(", ")}`).join(" | ") || "none");
console.log("in no section:", items.filter(i => !m.placed.has(i.id)).map(i => i.row.name).join(", "));
console.log("level 3 is not reached, so not drawn:", !m.levels.some(l => l.n === 3));
const m1 = OL.buildOutline({ level: 1, levels, picks: {}, folk, cls, items: items.filter(i => i.row.name === "Strike") });
console.log("--- level 1, nothing chosen:"); for (const p of m1.levels[0].parts.slice(2)) show(p, 1);
console.log("level 1:", m1.levels[0].folded ? "folded" : "open", `| ${m1.levels[0].open} open`);
console.log("the sheet remembers a fold:", OL.buildOutline({ level: 2, levels, picks, folk, cls, items, fold: k => (k === "L1" ? false : k === "L2" ? true : undefined) }).levels.map(l => `${l.n} ${l.folded ? "folded" : "open"}`).join(", "));
// the HTML: a row is a picture, a name and a Frequency
const html = OL.buildTabHtml({ ...m, other: [{ label: "Feature", rows: [items.at(-1).row] }], next: [], fold: {} }, { open: new Set(["frost"]) });
const rows = [...html.matchAll(/<div class="ol-rw[^"]*"[^>]*>.*?<\/div><div class="ar-card/g)].map(x => x[0]);
const text = h => h.replace(/<div class="ar-card$/, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
console.log("rows:", rows.length, "| each a picture before its name:", rows.every(r => r.indexOf('class="ol-pic"') > 0 && r.indexOf('class="ol-pic"') < r.indexOf("ps-nm")), "| no cost, no Passive, no AP:", !/class="[^"]*(cost|ps-pill)|Passive|\bAP\b|\d ?R\b/.test(rows.join("")));
console.log("a row:", text(rows.find(r => r.includes("Frost"))), "| open:", /^<div class="ol-rw[^"]* open[ "]/.test(rows.find(r => r.includes("Frost"))), "| a Talent's row:", text(rows.find(r => r.includes("Keen Eye"))));
console.log("hooks kept: item id", html.includes('data-item-id="frost"'), "| toggleCard", html.includes('data-action="toggleCard"'), "| the order's list", html.includes('data-order-flag="featureOrder"'), "| one Choices button a level:", (html.match(/data-action="openChoices"/g) ?? []).length, "| folds:", (html.match(/data-action="toggleFold"/g) ?? []).length > 4);
console.log("level 1 starts folded in the HTML:", /data-fold="L1" aria-expanded="false"/.test(html) || /aria-expanded="false"[^>]*data-fold="L1"/.test(html), "| no hover text:", !/data-tooltip|title="/.test(html), "| no hex:", !/#[0-9a-f]{3,6}\b/i.test(html));
const src = (await import("node:fs")).readFileSync(new URL("module/outline.mjs", R), "utf8");
console.log("no class, card or Gate named in outline.mjs:", !/Kineticist|Paladin|Earth|Fire|Gate\b|Hallmark/.test(src.replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, "")));
// "Next levels": a level with nothing written is left out, and the band when none is left
const nextOf = next => { const h = OL.buildTabHtml({ ...m, other: [], next, fold: {} }); return h.includes("Next levels") ? text(h.slice(h.indexOf("ps-next") - 12)) : "no band"; };
console.log("Next levels, 2 written and 3 not:", nextOf([{ level: 2, text: "1 Talent" }, { level: 3, text: "—" }]), "| none written:", nextOf([{ level: 2, text: "—" }, { level: 3, text: "" }]), "| none:", nextOf([]));
// a row's picture: the card's, or Foundry's item picture when it has none; a file that fails to load takes it too
const pic = r => /<img class="ol-pic" src="([^"]*)"/.exec(OL.olRow(r))?.[1];
console.log("picture:", pic({ name: "A", img: "icons/a.svg" }), "| none:", pic({ name: "B", img: "" }), "| undefined:", pic({ name: "C" }), "| never an empty src:", !/src=""/.test(html));
let on; const root = { addEventListener: (t, f, cap) => { on = { t, f, cap }; } }; OL.olPicGuard(root);
const img = { matches: s => s === "img.ol-pic", dataset: {}, src: "systems/twod12/icons/cards/gone.svg" }; on.f({ target: img }); const once = img.src; img.src = "x"; on.f({ target: img });
console.log("a picture that fails:", on.t, "caught on the way down:", on.cap, "| takes", once, "| once only:", img.src === "x", "| another element is left alone:", (() => { const o = { matches: () => false, dataset: {}, src: "y" }; on.f({ target: o }); return o.src === "y"; })());
