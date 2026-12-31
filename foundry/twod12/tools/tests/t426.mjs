// Run with: node tools/tests/run.mjs (or node tools/tests/t426.mjs)
// v0.0.652 (Lucas, checklist on v0.0.651): rd-why-not "allow manually toggling on/off": an Effect that doesn't apply (c.force, set by rollinput for
// every Effect chip it lists as not matching) can be switched on by hand; it then counts in the sums and is sent in fx; an n/a without force (no AP
// for the extra die) stays off. rd-multi "allow collapsing targeted creatures too (expanded by default)": each target's block in "Each target" /
// "Their Saves" / the Defenses folds on its heading (st.fold["t:<group>:<uuid>"]), open by default, folded it reads its sum; not saved per user.
globalThis.foundry ??= { utils: {} };
const ROOTURL = new URL("../../", import.meta.url).href;
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- an Effect that doesn't apply, counted by hand");
console.log("rollinput marks every non-matching Effect chip:", (src("module/rollinput.mjs").match(/start: m\.match \? begins\(\) : "na", force: !m\.match,/g) ?? []).length);
const dn = { id: "fx1:0", fx: "fx1:0", scope: "shared", row: "banes", kind: "bane", n: 1, label: "Daunted", start: "na", force: true, why: "you don't see Ogre Chieftain now", where: "on you" };
const ap = { id: "syn:die", scope: "shared", row: "damage", kind: "emp", label: "Extra die", start: "na", why: "no AP left", pinned: true };
const inp = { name: "Shot", versions: [{ ap: 1, traits: [], meta: {}, tiers: {} }], ap: 1, roll: { mod: 2, name: "Weapon" }, chips: [dn, ap], creatures: [{ uuid: "orc", name: "Orc", def: "AD", dc: 13 }] };
const st = RD.newState(inp); st.fold["g:roll"] = true;
let l = RD.lineOf(dn, st);
console.log("at first:", l.state, "|", l.text, "| a button:", /<button type="button" data-act="chip" data-id="fx1:0" aria-pressed="false" class="rd-ltog force">/.test(RD.dialogHtml(inp, st)), "| sent:", RD.result(inp, st).fx.includes("fx1:0"), "| Banes:", RD.creatureCalc(inp, st, "orc").banes);
RD.toggleChip(st, dn);
l = RD.lineOf(dn, st);
console.log("switched on:", l.state, "|", l.text, "| sent:", RD.result(inp, st).fx.includes("fx1:0"), "| Banes:", RD.creatureCalc(inp, st, "orc").banes);
RD.toggleChip(st, dn);
console.log("off again:", RD.lineOf(dn, st).state, "| sent:", RD.result(inp, st).fx.includes("fx1:0"));
RD.toggleChip(st, ap);
console.log("no AP: stays off:", RD.chipOn(ap, st), "| not a button:", !/data-id="syn:die"/.test(RD.dialogHtml(inp, st)));

console.log("--- each target's block folds");
const multi = { ...inp, multi: true, chips: [{ id: "c1", fx: "c1", scope: "orc", row: "boons", kind: "boon", n: 1, label: "Prone", start: "on" }],
  creatures: [{ uuid: "orc", name: "Orc", def: "AD", dc: 13 }, { uuid: "gob", name: "Goblin", def: "AD", dc: 12 }] };
const ms = RD.newState(multi); ms.fold["g:each"] = true; ms.fold["g:def"] = true;
let h = RD.dialogHtml(multi, ms);
console.log("open by default:", (h.match(/<div class="rd-gsub open"><button type="button" class="rd-gsubh" data-act="grp" data-key="t:(each|def):(orc|gob)" aria-expanded="true">/g) ?? []).length, "of 4");
ms.fold["t:each:orc"] = true;
h = RD.dialogHtml(multi, ms);
const orc = h.match(/<div class="rd-gsub"><button[^>]*data-key="t:each:orc"[\s\S]*?<\/button><\/div>/)?.[0] ?? "";
console.log("the orc folded:", !!orc, "| reads its sum:", orc.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), "| its lines gone:", !/Prone/.test(orc));
console.log("not remembered per user:", JSON.stringify(RD.savedFolds(ms.fold)));
