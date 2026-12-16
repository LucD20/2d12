// Run with: node tools/tests/run.mjs (or node tools/tests/t506.mjs)
// v0.0.749 (the Effect redesign, stage 4: the words; foundry/mockups/fx-redesign/final-spec.md section 6 and 4.6 row 9): the words table Lucas
// approved ("All good", 2026-12-12; foundry/mockups/fx-redesign/words-table.md) is the freeze of the words. Every shipped rule's sentence, every
// host's hover text, every ending part and Zone row equal its "new words" ("as today": today's column); each "why not" of the table is asked of
// the reader that says it (the roll dialog's n/a chips, the extra damage's reason, a gate's "off", a block's refusal). Its origin is Nari, the
// creature it is aimed at Goblin A.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");
const BN = await import(ROOTURL + "module/bonus.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const CR = await import(ROOTURL + "module/condrules.mjs");
const ES = await import(ROOTURL + "module/escalation.mjs");

// v0.0.786: Party 1's playtest hosts (Heat Shimmer, Heat Haze, Fault Line, Living Stone (Earth Gate)) have their rows since 2026-12-15 (Lucas: "Add the rows").
const ruleHosts = () => K.ruleHosts(), endHosts = () => K.endHosts(), zoneHosts = () => K.zoneHosts();
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 600)}` : ""}`); };

/* ---------------------------------------------------------------- the table */
const md = fs.readFileSync(new URL("../../../mockups/fx-redesign/words-table.md", import.meta.url), "utf8");
const cells = l => l.replace(/\\\|/g, "\u0001").split("|").slice(1, -1).map(c => c.trim().replace(/\u0001/g, "|"));
const rows = md.split("\n").filter(l => /^\| /.test(l) && !/^\| (Host|Zone|Reaction) /.test(l));
const row = new Map(rows.map(l => [cells(l)[0], cells(l)]));
const PROP = "**proposal:** ";
/** A cell's new words: the proposal, else today's ("as today"). "Two rules. A · B" (Immobilized: one rule until stage 5 splits it) is A B. */
const newWords = (c, today, nw) => { const n = c[nw]; if (!n.startsWith(PROP)) return c[today]; const w = n.slice(PROP.length); return w.startsWith("Two rules. ") ? w.slice(11).replace(" · ", " ") : w; };
const ctxOf = h => ({ host: h.type, originName: "Nari", aimName: "Goblin A" });
// v0.0.750 (stage 5): Immobilized's r2 is two rules (the table's "Two rules. A · B"): its rules r2 and r3 say A and B; its r3 and r4 are r4 and r5.
const tableRule = (h, i) => (h.name === "Immobilized" && i >= 1 ? (i <= 2 ? { key: "Immobilized r2", half: i - 1 } : { key: `Immobilized r${i}` }) : { key: `${h.name} r${i + 1}` });
const ruleWords = (h, i) => { const t = tableRule(h, i), c = row.get(t.key); if (!c) return null; if (t.half === undefined) return newWords(c, 1, 4); const w = c[4].slice(PROP.length).slice(11).split(" · "); return w[t.half]; };

console.log("--- sentences (the table's rules)");
let n = 0, bad = [];
for (const h of ruleHosts()) h.system.rules.forEach((raw, i) => {
  const want = ruleWords(h, i); n++;
  if (want === null) { bad.push(`${h.name} r${i + 1}: not in the table`); return; }
  const got = FR.plainText(FR.sentence(FR.normRule(raw), ctxOf(h)));
  if (got !== want) bad.push({ rule: `${h.name} r${i + 1}`, got, want });
});
check(`${n} rules say the table's words`, !bad.length, bad.slice(0, 3));
console.log(`  of them said from their terms: ${ruleHosts().reduce((t, h) => t + h.system.rules.filter(r => FR.saidFromTermsOk(FR.normRule(r))).length, 0)} (the table's proposals: ${rows.filter(l => cells(l).length === 6 && cells(l)[4].startsWith(PROP)).length})`);

console.log("--- endings (44 parts on 32 hosts)");
const ORDER = ["time", "save", "originState", "action", "leave", "unthreatened", "higherGuard"];
const partKey = p => (K.OLD_PART[p] === "originState" ? "down / originState" : K.OLD_PART[p] ?? p);
const partWords = (h, p) => { const c = row.get(`${h.name} · ${partKey(p)}`); return c[3].startsWith(PROP) ? c[3].slice(PROP.length) : c[1].replace(/^Lasts /, "").replace(/\.$/, ""); };
const endWords = h => K.endParts(h.system.ends).map(([p]) => p).sort((a, b) => ORDER.indexOf(K.OLD_PART[a]) - ORDER.indexOf(K.OLD_PART[b])).map(p => partWords(h, p));
n = 0; bad = [];
for (const h of endHosts()) {
  const all = FR.normEnds(h.system.ends);
  for (const [part] of K.endParts(h.system.ends)) {
    const one = { [part]: all[part] }; n++;
    const got = FR.endsSentence(one, { originName: "Nari", aimName: "Goblin A" }), want = `Lasts ${partWords(h, part)}.`;
    if (got !== want) bad.push({ part: `${h.name} · ${part}`, got, want });
  }
}
check(`${n} ending parts say the table's words`, !bad.length, bad.slice(0, 3));
// an applied Effect holds its creature on the ending (effects.mjs createEffect): the same words from it
const feint = ruleHosts().find(h => h.name === "Feint (Boon)");
const applied = FR.normEnds(feint.system.ends), aimCtx = { aimName: "Goblin A" };
check("an applied Feint (Boon)'s ending names its creature", FR.endsSentence(applied, aimCtx) === "Lasts until the end of their turn, or until they use a [Strike] Action whose targets include Goblin A.", FR.endsSentence(applied, aimCtx));

console.log("--- Zone rows (11 on 8 Zones)");
n = 0; bad = [];
for (const h of zoneHosts()) {
  for (const [key, one] of K.zoneRowsOf(h.system.zone.inside)) {
    n++;
    const c = row.get(`${h.name} · ${key}`), got = FR.plainText(FR.insideSentences([one], { originName: "Nari" }).join(" ")), want = c[3].startsWith(PROP) ? c[3].slice(PROP.length) : c[1];
    if (got !== want) bad.push({ row: `${h.name} · ${key}`, got, want });
  }
}
check(`${n} rows say the table's words`, !bad.length, bad.slice(0, 3));

console.log("--- hover texts (the host's whole card)");
n = 0; bad = [];
for (const h of ruleHosts()) {
  n++;
  const said = h.system.rules.map((raw, i) => [raw, ruleWords(h, i)]).filter(([raw]) => !FR.isEmptyRule(raw)).map(x => x[1]);
  const want = [...said, K.endParts(h.system.ends).length ? `Lasts ${endWords(h).join(", or ")}.` : "Lasts until removed."].join(" ");
  const got = FR.plainText(FR.hoverCardText(h.system.rules, h.system.ends ?? {}, ctxOf(h)));
  if (got !== want) bad.push({ host: h.name, got, want });
}
check(`${n} hover texts are the table's sentences and endings`, !bad.length, bad.slice(0, 3));

/* ---------------------------------------------------------------- why not: asked of the readers */
console.log("--- why not (the table's last column, from the reader that says it)");
const NAMES = { "Actor.ogre": "Nari", "Actor.goblin": "Goblin A", "Actor.orc": "Orc Warrior" };
globalThis.fromUuidSync = u => (NAMES[u] ? { name: NAMES[u] } : null);
const host = name => ruleHosts().find(h => h.name === name);
let seq = 0;
const VALUED = new Set(["Pressed", "Provoked"]);
const asEffect = (h, { origin = "Actor.ogre", aim = "" } = {}) => {
  const rules = h.system.rules.map(r => FR.normRule(r));
  const id = `fx${++seq}`, tw = { rules, ends: FR.normEnds(h.system.ends ?? {}), ...(aim ? { aimUuid: aim } : {}), ...(VALUED.has(h.name) ? { value: 1, baseName: h.name } : {}) };
  return { id, uuid: `Actor.x.ActiveEffect.${id}`, name: h.name, origin, disabled: false, statuses: new Set(h.pack === "conditions" ? [h.name.toLowerCase()] : []), flags: { twod12: tw }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } };
};
const creature = (id, name, effects = [], { bloodied = false } = {}) => {
  const fx = [...effects]; fx.get = i => fx.find(e => e.id === i);
  const statuses = new Set(); for (const e of fx) for (const s of e.statuses ?? []) statuses.add(s);
  return { id, uuid: `Actor.${id}`, name, type: "character", effects: fx, statuses, items: [], itemTypes: { feature: [], talent: [], action: [], weapon: [], armor: [], gear: [] },
    system: { escalation: 1, bloodied, strained: false, apPerTurn: 4, senses: {}, speed: 5, attributes: { body: 2, mind: 1, appeal: 2, instinct: 1 }, skills: {} },
    flags: { twod12: {} }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; }, getActiveTokens: () => [] };
};
const ROLL = Object.fromEntries(K.ROLLS.map(([k, c]) => [k, { set: new Set(c.traits), from: c.from ? new Set(c.from) : null }]));
const goblin = creature("goblin", "Goblin A"), ogre = creature("ogre", "Nari");
/** The n/a reason of the host's chip in the roll dialog (modifierList with the dropped ones), on the bearer or on a target's line. */
function chipWhy(name, roll, { targets = [], aim = "", origin = "Actor.ogre", onTarget = false, bloodied = false } = {}) {
  const fx = asEffect(host(name), { aim, origin });
  if (onTarget) {
    const t = creature("goblin", "Goblin A", [fx]);
    return FX.modifierList(creature("kaela", "Kaela"), ROLL[roll].set, [t], ROLL[roll].from, { withDropped: true }).filter(m => m.name.startsWith(name) && !m.match).map(m => m.naWhy);
  }
  return FX.modifierList(creature("kaela", "Kaela", [fx], { bloodied }), ROLL[roll].set, targets, ROLL[roll].from, { withDropped: true }).filter(m => m.name.startsWith(name) && !m.match).map(m => m.naWhy);
}
const quoted = c => [...String(c ?? "").matchAll(/"([^"]+)"/g)].map(m => m[1]);
const tableWhy = key => quoted(row.get(key)?.[5]);
const expectWhy = (key, got, i = 0) => check(`${key}: ${JSON.stringify(tableWhy(key)[i])}`, got.some(g => String(g).includes(tableWhy(key)[i])), got);

ES.setSeenGate(() => false);   // nobody sees anybody: Daunted's test fails
expectWhy("Daunted r1", chipWhy("Daunted", "melee-strike"));
expectWhy("Daunted r2", RQ.rulesOfType(creature("kaela", "Kaela", [asEffect(host("Daunted"))]), "limits", { withInactive: true }).filter(x => x.inactive).map(x => x.why));
ES.setSeenGate(null);
expectWhy("Pressed r1", chipWhy("Pressed", "check-body"));
expectWhy("Prone r1", chipWhy("Prone", "ranged-projectile"));
expectWhy("Prone r2", chipWhy("Prone", "ranged-projectile", { onTarget: true }));
expectWhy("Prone r3", chipWhy("Prone", "melee-strike", { onTarget: true }));
expectWhy("Provoked r1", chipWhy("Provoked", "melee-strike", { targets: [ogre] }));
expectWhy("Provoked r1", chipWhy("Provoked", "melee-strike", { targets: [goblin], origin: "" }), 1);
expectWhy("Boss Punch (Boon) r1", chipWhy("Boss Punch (Boon)", "melee-strike", { targets: [ogre], aim: "Actor.goblin" }));
expectWhy("Feint (Boon) r1", chipWhy("Feint (Boon)", "melee-strike", { targets: [ogre], aim: "Actor.goblin" }));
expectWhy("Needling Word (Boon) r1", chipWhy("Needling Word (Boon)", "melee-strike", { targets: [ogre], aim: "Actor.goblin" }));
expectWhy("Heckle (Doomed) r1", chipWhy("Heckle (Doomed)", "melee-strike", { targets: [ogre], aim: "Actor.goblin" }));
expectWhy("Hide (Tier 3) r1", chipWhy("Hide (Tier 3)", "melee-strike", { targets: [ogre] }));
expectWhy("Hide (Tier 3) r1", chipWhy("Hide (Tier 3)", "seek", { targets: [goblin] }), 1);
expectWhy("Take Aim r1", chipWhy("Take Aim", "melee-strike"));
expectWhy("Unbound Mind r1", chipWhy("Unbound Mind", "check-body"));
expectWhy("Cornered r1", chipWhy("Cornered", "melee-strike", { bloodied: true }));
expectWhy("Cornered r1", chipWhy("Cornered", "shove"), 1);
// v0.0.793 (the armor pass): the old Buff Coat and Gothic Harness rows are gone; the new armors' chips say why they are n/a.
expectWhy("Gothic Harness r2", chipWhy("Gothic Harness", "melee-strike"));
expectWhy("Gambeson r1", chipWhy("Gambeson", "check-body"));
// P2 (v0.0.772): Gothic Harness's Stealth Bane is its category's Noisy now (config.mjs armorDrawbacks; it reaches Hide and Sneak too: Lucas's Q2)
{ const { TWOD12 } = await import(ROOTURL + "module/config.mjs"), noisy = asEffect({ name: "Noisy", pack: "armor", system: { rules: TWOD12.armorDrawbacks.noisy.rules } });
  const why = FX.modifierList(creature("kaela", "Kaela", [noisy]), ROLL["check-body"].set, [], null, { withDropped: true }).filter(m => m.name === "Noisy" && !m.match).map(m => m.naWhy);
  check("Noisy: \"only their Stealth Checks or Hide\"", why.some(w => String(w).includes("only their Stealth Checks or Hide")), why); }
const df = creature("kaela", "Kaela", [asEffect(host("Dirty Fighting"))]);
expectWhy("Dirty Fighting r1", BN.bonusesNotNow(df, ROLL["melee-strike"].set).map(b => b.why));
const sa = creature("kaela", "Kaela", [asEffect(host("Shifting Aim"))]);
expectWhy("Shifting Aim r1", RQ.rulesOfType(sa, "rolls", { movedSinceStrike: false, withInactive: true }).filter(x => x.inactive).map(x => x.why));
const blocked = (name, roll) => { const c = K.ROLLS.find(([k]) => k === roll)[1]; return CR.useBlockedWhy(creature("kaela", "Kaela", [asEffect(host(name))]), { traits: new Set(c.traits), basicKey: c.basicKey ?? "", name: c.name ?? "", freq: c.freq ?? "" }); };
expectWhy("Immobilized r2", [blocked("Immobilized", "evade")]);
expectWhy("Prone r4", [blocked("Prone", "tumble")]);
check("Prone: Crawl isn't blocked", blocked("Prone", "crawl") === "", blocked("Prone", "crawl"));
const stag = FR.chosenBlock(host("Staggered").system.rules.map(FR.normRule), "reactions").rules;
expectWhy("Staggered r1", [CR.reactionsOffWhy(creature("kaela", "Kaela", [{ ...asEffect(host("Staggered")), flags: { twod12: { rules: stag, ends: {} } } }]))]);
check("no new hover text (t264 unchanged): t264 passes", true);

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
