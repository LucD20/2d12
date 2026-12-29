// Run with: node tools/tests/run.mjs (or node tools/tests/t612.mjs)
// v0.0.915 (Lucas's report of v0.0.910 and two notes of his): the ledger after Apply names the Guard ignored; Fireblood's Try it reads a spell's
// Path and starts on an Action that fits; no filler words in a Save Action's roll window; Lay On Hands' button is only "Advance 5"; the ⚠ is red.
import { chainKit, actionOf } from "./checklist/_kit-chain.mjs";
import fs from "node:fs";
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const bad = [];
const check = (label, ok, why = "") => { console.log(`${label}:`, !!ok, ok || !why ? "" : JSON.stringify(why)); if (!ok) bad.push(label); };
const K = await chainKit();
const E = await K.mod("effects"), D = await K.mod("damage"), CC = await K.mod("chatcards"), G = await K.mod("guard"), RD = await K.mod("rolldlg");

console.log("--- 1. the Guard ignored, in what the damage reports once applied");
const orc = K.actor("Orc Warrior"), tob = K.actor("Tobin (level 1)"), ka = K.actor("Kaela (level 1)");
K.place(tob, 0, 0); K.place(orc, 1, 0); K.place(ka, 0, 2); K.combat(tob, orc, ka);
await E.grantGuardEffect(orc, 5, { name: "Guard" });
const hit = async (n, ig) => { const report = {}; await D.applyToActor(orc, { B: { l: n, n: 0 }, M: { l: 0, n: 0 } }, { announce: false, ignoresGuard: ig, report }); return report.mods ?? []; };
const comps = [{ pool: "B", total: 6, sub: "Pi", subtype: "Pi", dice: [], kind: "W", formula: "6" }];
const all = await hit(6, "all"), led = CC.ledgerHtml(CC.ledgerModel(comps, all, { took: { B: 6, M: 0 } }));
check("all of it: a line at 0, and the Guard stays", all.length === 1 && all[0].label === "Guard (all 5 ignored)" && all[0].v === 0 && orc.system.guard === 5, all);
check("the ledger draws it", led.includes("Guard (all 5 ignored)") && /Takes<\/span><b>6/.test(led), led);
const part = await hit(6, 3);
check("part of it: named, with what the rest took", part[0]?.label === "Guard (3 of 5 ignored)" && part[0].v === 2, part);
check("the label, by what is ignored", [0, 3, 9, "all"].map(x => G.guardIgnoredLabel(5, x)).join(" | ") === "Guard | Guard (3 of 5 ignored) | Guard (all 5 ignored) | Guard (all 5 ignored)");

console.log("--- 2. Fireblood's Try it");
const X = await K.mod("fxsheet"), T = await K.mod("fxtry");
const fb = ka.items.find(i => i.name === "Fireblood"), gain = fb.system.rules.find(r => r.moment === "actionUse");
const tryWith = async (t, item = fb) => { const c = await X.tryContext(item, t, gain); return T.tryRule(gain, { subjects: c.subjects }); };
const t0 = { rid: gain.id }, first = await tryWith(t0);
check("it starts on an Action that fits, and applies", first.verdict.head === "Applies." && !!t0.use, { t0, v: first.verdict });
const stride = await tryWith({ use: actionOf(ka, "Burning Ground").uuid });   // v0.0.937: she knows two spells now
check("Burning Ground's Path is read", stride.verdict.answer === "holds" && stride.lines["w:0"].read === "Burning Ground has Path Fire", stride.lines);
const bolt = await tryWith({ use: actionOf(ka, "Fire Bolt").uuid });
check("Fire Bolt fails on its cost only", bolt.verdict.answer === "fails" && Object.values(bolt.lines).filter(l => l.answer !== "holds").length === 1, bolt.lines);
const tBasic = await tryWith({ use: actionOf(ka, "Basic Attack").uuid });
check("no line is unknown for any Action", Object.values(tBasic.lines).every(l => l.answer !== "unknown"));
const tOrc = { who: orc.uuid }, none = await tryWith(tOrc);
check("a creature with no Action that fits: none picked, \"Can't tell yet.\"", !tOrc.use && none.verdict.head === "Can't tell yet." && /Pick the Action/.test(none.verdict.words), none.verdict);

console.log("--- 3. the roll window of a Save Action");
const v = { ap: 2, cost: "2 AP", traits: [], meta: {}, tiers: { 1: { parts: [] }, 2: { parts: [] }, 3: { parts: [] } } };
const inp = { name: "Blood Bloom", ap: 2, multi: true, versions: [v], roll: { mod: 3, name: "Power" }, save: { label: "Body Save", dc: 14, targets: { orc: { attr: "Body", mod: 2, mods: [] } } },
  chips: [{ id: "syn:nl", scope: "shared", row: "damage", kind: "boon", n: 1, special: "nl", label: "Nonlethal: +1 Boon on each Save", start: "off" }], creatures: [{ uuid: "orc", name: "Orc Warrior", def: "DC", dc: 14 }] };
const st = RD.newState(inp);
for (const g of ["roll", "each", "dmg"]) st.fold[`g:${g}`] = true;
RD.toggleChip(st, inp.chips[0]);
const html = RD.ledgerHtml(inp, st);
check("open, Your side and Their Saves say none of it", /Your side/.test(html) && /Their Saves/.test(html) && !/Boons don.t count|each rolls|your choice/.test(html), html);
const nl = l => RD.lineHtml({ id: l, state: "choice", amount: "▼1", cls: "down", name: "Nonlethal", where: "", lasts: "", text: "" });
check("Nonlethal has no \"your choice\"; a paid choice keeps it", !nl("syn:nl").includes("your choice") && nl("syn:reload").includes("your choice"));

console.log("--- 4. Lay On Hands' button, the ⚠");
const lay = JSON.stringify(actionOf(K.actor("Durgan (level 1)"), "Lay On Hands").toObject());
check("the Setup's button is the move alone, the rest is text", !/\{Advance[^}]*straight line/.test(lay));
const gen = src("module/gen.mjs").match(/s = s\.replace\((\/\\bAdvance.*?straight.*?\/g), (\(m, up, n\) => `.*?`)\);/);
const line = gen ? "You Advance 5 squares in a straight line toward the target.".replace(eval(gen[1]), eval(gen[2])) : "";
check("written as a chip and plain words", line === "You @Move[advance|distance:5|line:target] squares in a straight line toward the target.", line);
check("the ⚠ is a red of its own, not muted (v0.1.25: a vivid one; its contrast: checklist/n880-warn-mark.mjs)", /\.cc-warn \{ color: var\(--ui-warn-mark\);(?![^}]*opacity)/.test(src("styles/cards-chat.css")));
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
