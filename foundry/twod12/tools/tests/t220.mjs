// Run with: node tools/tests/run.mjs (or node tools/tests/t220.mjs)
// (the core rework E1, 2026-11-21: Frightened is Daunted) v0.0.314 PACK AU, part 1 (R-Foundry 2's list): the conditions as items (Daunted first), the Elite's Bloodied / Strained phases, Vs. WD and the
// AD / WD coloring. The pure rules (module/condrules.mjs), what the items' settings become on a creature (appliedflags.mjs), the roll's Boons and
// Banes from them (effects.mjs modifierList: Daunted, Provoked; v0.0.672: Taunted became Provoked N, Sickened left, Staggered names its type), the card text that becomes their buttons (gen.mjs convertEffects),
// the Elite's rungs and phases (escalation.mjs) and the Vs. colors (util.mjs vsKind, chatcards.mjs badges).
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.game = { settings: { get: () => false }, time: { worldTime: 0 }, user: { id: "u" }, combat: null, items: [], packs: new Map(), actors: [], socket: { emit() {} } };
globalThis.fromUuidSync = () => null;
void fileURLToPath;
const R = await import(ROOTURL + "module/condrules.mjs");
const { itemRules, itemEnds } = await import(ROOTURL + "module/rulequery.mjs");
const E = await import(ROOTURL + "module/effects.mjs");
const ESC = await import(ROOTURL + "module/escalation.mjs");
const G = await import(ROOTURL + "module/gen.mjs");
const U = await import(ROOTURL + "module/util.mjs");
const FR0 = await import(ROOTURL + "module/fxrules.mjs");
const { docs } = await import(ROOTURL + "tools/content.mjs").catch(() => ({ docs: null }));

console.log("--- the conditions pass's eight, as items (tools/content.mjs, the conditions pack)");
const conds = (docs ?? []).filter(d => d.pack === "conditions" || d.system?.isCondition);
const want = ["Lingering", "Blinded", "Dazed", "Daunted", "Grabbed", "Provoked", "Riled", "Staggered", "Winded"];
for (const n of want) {
  const d = conds.find(x => x.name === n), s = d?.system ?? {}, rs = itemRules(s, "effect"), en = itemEnds(s);
  const flags = [
    rs.some(r => r.sees) ? "whileSeen" : "",
    rs.some(r => r.kind === "limit" && r.noReactions === "all") ? "noReactions" : "",
    rs.some(r => r.kind === "ap" && r.mode === "loseNow") ? "loseAp" : "",
    en.down?.on ? "endsWithOrigin" : ""
  ].filter(Boolean);
  const linked = rs.filter(r => r.kind === "grant" && r.itemType === "effect").map(r => r.itemName || r.item).join(", ");
  console.log(`${n.padEnd(11)} ${d ? "item" : "MISSING"} | valued: ${!!s.valued} | flags: ${flags.join(", ") || "-"} | linked: ${linked || "-"} | rules: ${rs.map(r => r.kind + (r.vs && r.vs !== "any" ? `(${r.vs})` : "") + (r.filter?.any?.length ? `[${r.filter.any.join("/")}]` : "")).join(", ") || "-"}`);
}

console.log("--- what the canonical rules carry on the creature");
const flagsOf = (n, x) => { const d = conds.find(x => x.name === n); const rules = itemRules(d.system, "effect"); return { rules: x ? FR0.chosenBlock(rules, x).rules : rules, ends: itemEnds(d.system) }; };
for (const n of ["Daunted", "Provoked", "Riled", "Staggered", "Dazed", "Grabbed", "Lingering"]) {
  const f = flagsOf(n, n === "Staggered" ? "reactions" : undefined);
  const acts = f.rules.filter(r => r.kind === "act").map(r => ({ banes: r.bb?.banes ?? 0, all: r.filter?.all ?? [], any: r.filter?.any ?? [], vs: r.vs, byValue: !!r.bb?.byValue }));
  const bleeds = f.rules.filter(r => r.kind === "moment" && r.trigger === "turnEnd" && r.do === "damage").map(r => ({ dmg: r.dmg, pool: r.pool, sub: r.sub }));
  console.log(`${n.padEnd(11)} sees ${f.rules.some(r => r.sees)} noReactions ${f.rules.some(r => r.kind === "limit" && r.noReactions === "all")} loseAp ${f.rules.some(r => r.kind === "ap" && r.mode === "loseNow")} endsWithOrigin ${!!f.ends.down?.on} | acts ${JSON.stringify(acts)} | bleeds ${JSON.stringify(bleeds)}`);
}

console.log("--- the Banes in a roll (effects.mjs modifierList)");
const F = "twod12";
const applied = (id, name, f, origin = "Actor.Ogre", value = null) => ({ id, name, origin, disabled: false, statuses: new Set([name.toLowerCase().replace(/\s+\d+$/, "")]), flags: { [F]: { ...f, ...(value ? { value } : {}) } }, getFlag(s, k) { return this.flags[F][k]; } });
const creature = (name, effects = []) => ({ name, uuid: `Actor.${name}`, effects, statuses: new Set(), system: {}, itemTypes: { weapon: [] }, items: [] });
const ogre = creature("Ogre"), goblin = creature("Goblin");
const banes = (me, traits, targets) => E.modifierList(me, new Set(traits), targets).filter(m => m.match).map(m => `${m.name} ${m.banes}`).join(", ") || "none";
const kai = creature("Kai", [applied("f1", "Daunted", flagsOf("Daunted"))]);
console.log("Daunted of the Ogre, an attack on the Goblin:", banes(kai, ["strike", "melee"], [goblin]), "| a Body Save:", banes(kai, ["body", "__save"], []));
ESC.setSeenGate(() => false);
console.log("the Ogre out of Kai's Sight (a wall): the Bane stops:", banes(kai, ["strike"], [goblin]));
ESC.setSeenGate(() => true);
console.log("seen again:", banes(kai, ["strike"], [goblin]));
ESC.setSeenGate(null);
const jared = creature("Jared", [applied("t1", "Provoked 1", flagsOf("Provoked"), "Actor.Ogre", 1)]);
console.log("Provoked 1 by the Ogre: vs the Goblin:", banes(jared, ["strike"], [goblin]), "| vs the Ogre:", banes(jared, ["strike"], [ogre]), "| vs both:", banes(jared, ["strike"], [ogre, goblin]), "| a Check (no target):", banes(jared, ["mind", "__check"], []));
const rin = creature("Rin", [applied("s1", "Provoked 2", flagsOf("Provoked"), "Actor.Ogre", 2)]);
console.log("Provoked 2 by the Ogre: vs the Goblin:", banes(rin, ["strike"], [goblin]), "| vs the Ogre:", banes(rin, ["strike"], [ogre]));
console.log("Challenged keeps its [Strike] and counts only against others:", JSON.stringify(itemRules((docs ?? []).find(d => d.name === "Challenged")?.system, "effect").filter(r => r.kind === "act").map(r => ({ all: r.filter.all, vs: r.vs }))));

console.log("--- the pure rules (condrules.mjs)");
console.log("originOk not:", R.originOk({ vsOrigin: "not" }, "A", ["A"]), R.originOk({ vsOrigin: "not" }, "A", ["B"]), R.originOk({ vsOrigin: "not" }, "A", []), "| only:", R.originOk({ vsOrigin: "only" }, "A", ["A", "B"]), R.originOk({ vsOrigin: "only" }, "A", ["B"]), "| none:", R.originOk({}, "A", []));
console.log("Dazed 1 with 3 AP:", JSON.stringify(R.dazeSplit(3, 1)), "| Dazed 2 with 1 AP:", JSON.stringify(R.dazeSplit(1, 2)), "| Dazed 1 with 0 AP:", JSON.stringify(R.dazeSplit(0, 1)));
const stag = { effects: [applied("g1", "Staggered (Reactions)", flagsOf("Staggered", "reactions"))] };
console.log("Staggered: Reactions off:", R.reactionsOff(stag), "| nothing on:", R.reactionsOff({ effects: [] }), "| a disabled one:", R.reactionsOff({ effects: [{ ...stag.effects[0], disabled: true }] }));
console.log("Bleed's pool: Bo/In", R.bleedPool("", ["body", "instinct"]), "| Mi/Ap", R.bleedPool("", ["mind", "appeal"]), "| [V] (Ap)", R.bleedPool("B", ["appeal"]), "| attrs 'mi/ap':", R.parseAttrs("mi/ap").join(","));
const bl = applied("b1", "Bleed", { ...flagsOf("Lingering"), bleed: { dmg: "1d6", pool: "M", sub: "Ho", attrs: ["mind", "appeal"] } });
console.log("a card's Bleed over the condition's:", JSON.stringify(R.bleedOf(bl)), "->", R.bleedText(R.bleedOf(bl)), "| the bare condition:", R.bleedText(R.bleedOf(applied("b2", "Bleed", flagsOf("Lingering")))), "| DC 15:", R.bleedText({ dmg: "2", attrs: ["body", "instinct"], dc: 15 }));

console.log("--- card text that becomes the buttons (gen.mjs convertEffects)");
for (const t of ["[R] 1d8 Ho; Pushed 2, and Daunted of you for 1 round.", "Daunted of the Grave Wisp (EoT).", "A Strained target also gains Bleed [R] 1d6 Ho (Mi/Ap).", "Bleed 2 (Bo/In; DC 15).",
  "they are Dazed 1 and Hindered (EoT).", "The target is Blinded (EoT).", "The target is Blinded for 1 round.", "Provoked 1 (EoT).", "Provoked 2 (1 round).", "Staggered (Reactions) (EoT).", "Staggered (Round, Encounter) and Dazed 1 (1 round).", "Riled 1 (Fading).", "Grabbed.", "a Daunted creature flees; no longer Staggered."]) console.log(JSON.stringify(t), "->", G.convertEffects(t));
const parsed = (await import(ROOTURL + "module/inline.mjs")).parseInline("Condition", "bleed|dmg:1d6|pool:R|sub:Ho|attrs:mi/ap|dc:15");
console.log("@Condition[bleed|...] parsed:", JSON.stringify(parsed.bleed), "| the cond:", parsed.cond);

console.log("--- the Elite's Escalation (escalation.mjs)");
console.log("phases from the state words:", JSON.stringify(ESC.elitePhases(["Bloodied"])), JSON.stringify(ESC.elitePhases(["Bloodied", "Strained"])), JSON.stringify(ESC.elitePhases(["Down"])));
const ups = [];
const elite = { type: "npc", name: "Ogre Chieftain", system: { useEscalation: true, escalation: 2 }, flags: {}, getFlag(s, k) { return this.flags[k]; }, async update(u) { ups.push(JSON.stringify(u)); if (u["system.escalation"] !== undefined) this.system.escalation = u["system.escalation"]; for (const [k, v] of Object.entries(u)) if (k.startsWith("flags.twod12.escUsed.")) (this.flags.escUsed ??= {})[k.split(".").pop()] = v; } };
globalThis.ChatMessage = { create: async m => ups.push(m.content.replace(/<[^>]+>/g, "")), getSpeaker: () => ({}) };
const cmb = { id: "c1" };
console.log("an Elite's Critical (no Critical hook):", await ESC.raiseEscalation(elite, "crit", { combat: cmb }));
console.log("it becomes Bloodied:", await ESC.raiseEscalation(elite, "bloodied", { combat: cmb, label: "Ogre Chieftain becomes Bloodied (Elite phase)" }), "| again (once):", await ESC.raiseEscalation(elite, "bloodied", { combat: cmb }));
elite.system.escalation = 5;
console.log("then Strained:", await ESC.raiseEscalation(elite, "strained", { combat: cmb, label: "Ogre Chieftain becomes Strained (Elite phase)" }), "| at 6, nothing:", await ESC.raiseEscalation(elite, "gm", { combat: cmb }));
console.log("what it posted:", ups.filter(x => !x.startsWith("{")).join(" || "));

console.log("--- the Vs. colors (util.mjs vsKind; the sheets' pills and the chat badges)");
console.log(["AD", "WD", "AD 13", "WD 14", "AD/WD", "Body Save", "App Save", "Inst", "Bo", "Mi", "DC", ""].map(x => `${JSON.stringify(x)}=${U.vsKind(x) || "-"}`).join(" "));
const CC = await import(ROOTURL + "module/chatcards.mjs");
const html = CC.breakdownHtml({ d1: [6], d2: [7], total: 15, dc: 13, dcLabel: "WD", tier: 2, base: 2, boonFaces: [], baneFaces: [], sources: [] }, { id: "x" });
console.log("the roll's badge:", (html.match(/<span class="cc-badge[^"]*">[^<]*<\/span>/) ?? ["none"])[0]);

console.log("--- v0.0.315 (Lucas on v0.0.314)");
console.log("needs an origin (the HUD asks):", want.map(n => `${n} ${R.needsOrigin(conds.find(x => x.name === n)?.system)}`).join(", "));
console.log("asks its damage (Bleed's window):", want.filter(n => R.hasBleed(conds.find(x => x.name === n)?.system)).join(", "));
const CD = await import(ROOTURL + "module/conditions.mjs");
const bm = CD.bleedModel({ dmg: "1d6", pool: "", sub: "Ho", attrs: ["mind", "appeal"], dc: 13 }, "Goblin");
// v0.0.621 (Lucas picked mockup lingering-window A): the rule as a sentence, its inputs the blanks
const sel = (html, f) => (html.match(new RegExp(`data-field="${f}"[^>]*>(.*?)</select>`)) ?? [])[1]?.match(/<option value="([^"]*)" selected>/)?.[1];
console.log("Bleed's window:", bm.name, "|", bm.sub, "| sentence:", bm.sections[0].html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/\(no type\).*?Unholy|Body \/ Instinct Mind \/ Appeal|the Save's pool \[V\] Vigor \[R\] Resolve/g, "…").trim(), "| chosen: type", sel(bm.sections[0].html, "sub"), "save", sel(bm.sections[0].html, "attrs"), "pool", JSON.stringify(sel(bm.sections[0].html, "pool")), "| the pool it gives:", CD.bleedPoolOf({ pool: "", attrs: ["mind"] }), CD.bleedPoolOf({ pool: "", attrs: ["body"] }), CD.bleedPoolOf({ pool: "B", attrs: ["mind"] }), "| confirm:", bm.confirm, bm.complete, "| empty:", CD.bleedModel({ dmg: "", pool: "", sub: "", attrs: ["body"], dc: 13 }).complete);
const lf = flagsOf("Lingering");
const wb = E.applyBleedOverride(lf.rules, lf.ends, { dmg: "1d6", pool: "M", sub: "Ho", attrs: ["mind", "appeal"], dc: 15 });
const wbRule = wb.rules.find(r => r.kind === "moment" && r.trigger === "turnEnd" && r.do === "damage");
console.log("a card's Bleed goes into the applied effect's own rule (seen and editable):", JSON.stringify({ dmg: wbRule.dmg, pool: wbRule.pool, sub: wbRule.sub, dc: wb.ends.save.dcValue, attr: wb.ends.save.attr }));
const dm = CC.damageCardHtml({ name: "Bleed [V] 1 (Bo/In)", nl: false, noNl: true, note: "Ends with Interact (1 AP) and a Bo/In Save, DC 13.", groups: [{ tier: 0, comps: [{ pool: "B", total: 1, formula: "1" }], riders: [], rows: [0] }], rows: [{ uuid: "x", name: "Grave Wisp" }] });
console.log("Bleed's card: no ↳ box:", !/cc-rider/.test(dm), "| no Lethal tag:", !/cc-nl/.test(dm), "| the note:", (dm.match(/<div class="cc-dnote">([^<]*)<\/div>/) ?? [])[1]);
globalThis.fromUuidSync = u => (u.includes("AjaXvWGAPxEypR0a") ? { documentName: "Actor", name: "Grave Wisp" } : null);
console.log("an origin on the Details tab:", JSON.stringify(R.originView("Scene.s1.Token.AjaXvWGAPxEypR0a.Actor.a1")), "| none:", JSON.stringify(R.originView("")));

console.log("--- v0.0.316 (Lucas on v0.0.315)");
console.log("the origin is the Action's user (else it asks):", want.filter(n => R.needsOrigin(conds.find(x => x.name === n)?.system)).map(n => `${n} ${R.needsOrigin(conds.find(x => x.name === n)?.system)}`).join(", "));
const SG = await import(ROOTURL + "module/sightgate.mjs").catch(e => ({ err: e.message }));
const tk = (id, st = []) => ({ id, actor: { statuses: new Set(st), system: { senses: {} } } });
console.log("a Blinded observer sees no creature by sight (Hearing is another mode):", SG.canSeeByRules ? SG.canSeeByRules(tk("a", ["blinded"]), tk("b")) : SG.err);

console.log("--- v0.0.317 (Lucas on v0.0.316)");
console.log("a rider with buttons flows after the arrow:", CC.riderHtml('<a data-twod12-inline="Move">Pushed 2</a>, and <a data-twod12-inline="Condition">Daunted</a> of you for 1 round.').replace(/<a[^>]*>([^<]*)<\/a>/g, "[$1]"), "| plain words keep the chip:", CC.riderHtml("Pushed 2"));
const empty = CC.saveCardHtml({ kind: "save", name: "Rebuke", saveName: "Appeal Save", dc: 15, creatures: [], tiers: { 1: { parts: [], riders: [] }, 2: { parts: [], riders: [] }, 3: { parts: [], riders: [] } }, tline: { names: [] } }, { ...CC.FULL_VIEW, owns: () => false });
console.log("a Save card with no target says so:", (empty.match(/cc-wait">([^<]*)</) ?? [])[1]);
globalThis.fromUuidSync = u => (u === "Actor.Ogre" ? { name: "Ogre" } : null);
const fr = conds.find(x => x.name === "Daunted").system;
console.log("the name with its origin:", E.withOriginName("Daunted", fr, "Actor.Ogre", { uuid: "Actor.Kai" }), "| no origin:", E.withOriginName("Daunted", fr, "", null), "| its own:", E.withOriginName("Daunted", fr, "Actor.Ogre", { uuid: "Actor.Ogre" }), "| Prone (needs none):", E.withOriginName("Prone", { settings: [] }, "Actor.Ogre", null));

console.log("--- v0.0.319 (Lucas: the Blinded Grave Wisp still had no Hearing mode)");
const MD = await import(ROOTURL + "module/modes.mjs");
console.log("Hearing added to a list:", JSON.stringify(MD.withMode([{ id: "basicSight", enabled: true, range: 0 }], "hearing").value), "| to a record:", JSON.stringify(MD.withMode({ basicSight: { enabled: true, range: 0 } }, "hearing").value), "| to nothing:", JSON.stringify(MD.withMode(undefined, "hearing").value), "| already there:", MD.withMode([{ id: "hearing" }], "hearing").changed, MD.withMode({ hearing: { enabled: true } }, "hearing").changed);
globalThis.CONFIG.Token = { documentClass: class { _prepareDetectionModes() { this.prepared = true; } } };
const SN = await import(ROOTURL + "module/senses.mjs");
console.log("the token's data preparation wrapped:", SN.hearingOnPrepare());
const T = globalThis.CONFIG.Token.documentClass;
const npcTok = Object.assign(new T(), { actor: { type: "npc" }, detectionModes: [{ id: "basicSight", enabled: true, range: 0 }] }); npcTok._prepareDetectionModes();
const recTok = Object.assign(new T(), { actor: { type: "npc" }, detectionModes: { basicSight: { enabled: true } } }); recTok._prepareDetectionModes();
console.log("an NPC token, a list:", npcTok.detectionModes.map(m => m.id).join(", "), "| a record:", Object.keys(recTok.detectionModes).join(", "), "| the original ran:", npcTok.prepared);
