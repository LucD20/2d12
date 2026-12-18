// Run with: node tools/tests/run.mjs (or node tools/tests/t577.mjs)
// v0.0.854 (Lucas, 2026-12-18, the armor pass's willing rule; book, Chapter 2, Willing and Unwilling): "An Action that rolls against a willing
// creature is Favored; a Save or a Check that you want to fail is Doomed", chosen before the dice. The roll window offers "Willing target" (Favored)
// for each target that is the roller or its ally, off, and on by itself for an Unconscious target (rollinput.mjs willingChips); a Check or a Save
// window offers "I want to fail" (Doomed), off (checkwindow.mjs checkInput). No chat line.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const RI = await import(ROOTURL + "module/rollinput.mjs");
const CW = await import(ROOTURL + "module/checkwindow.mjs");
const ES = await import(ROOTURL + "module/escalation.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const who = (name, side, st = []) => ({ uuid: `Actor.${name}`, name, side, statuses: new Set(st) });

console.log("--- 1. Willing target (Favored)");
const aveline = who("Aveline", "pc"), tobin = who("Tobin", "pc"), orc = who("Orc", "npc"), sleeper = who("Sleeping Orc", "npc", ["unconscious"]), downAlly = who("Sylwen", "pc", ["unconscious"]);
ES.setMapGate("side", (a, b) => (a.side === b.side ? "ally" : "enemy"));
const all = [tobin, orc, sleeper, downAlly];
const creatures = all.map(a => ({ uuid: a.uuid, name: a.name }));
const chips = RI.willingChips(aveline, creatures, { multi: true, perT: all.map(a => ({ actorUuid: a.uuid, actor: a })) });
for (const c of chips) console.log(`  ${c.label} on ${c.scope.slice(6)}: ${c.kind}, starts ${c.start}`);
const of = n => chips.find(c => c.scope === `Actor.${n}`);
check("an ally: offered, off", of("Tobin")?.start === "off" && of("Tobin")?.kind === "fav" && of("Tobin")?.row === "boons");
check("an enemy: not offered", !of("Orc"));
check("an Unconscious target (enemy or ally): on by itself", of("Sleeping Orc")?.start === "on" && of("Sylwen")?.start === "on");
const one = RI.willingChips(aveline, [{ uuid: aveline.uuid, name: "Aveline" }], { targetToken: { actor: aveline } });
check("the roller targeting themself: offered", one.length === 1 && one[0].start === "off");
ES.setMapGate("side", null);
check("no map (no side known): only the Unconscious", RI.willingChips(aveline, creatures, { multi: true, perT: all.map(a => ({ actorUuid: a.uuid, actor: a })) }).map(c => c.scope).join() === "Actor.Sleeping Orc,Actor.Sylwen");
check("only on a roll against others, not a Save Action", src("module/rollinput.mjs").includes("if (c.rollsAtOthers && !c.saveAct) for (const w of willingChips(actor, creatures, c)) chips.push(w);"));

console.log("--- 2. I want to fail (Doomed)");
const inp = CW.checkInput({ attrKey: "body", baseMod: 2, dc: 13 });
const fail = inp.chips.find(c => c.id === "def:fail");
console.log(`  ${fail?.label}: ${fail?.kind}, starts ${fail?.start}`);
check("a Check or a Save offers it, Doomed, off", fail?.kind === "doom" && fail?.start === "off" && fail?.row === "banes");

check("an Attribute Action roll doesn't offer it (noFail)", !CW.checkInput({ attrKey: "appeal", baseMod: 2, dc: 13, noFail: true }).chips.some(c => c.id === "def:fail") && src("module/inline.mjs").includes('noFail: kind !== "Save" && cfg.rollKind === "action"'));
console.log("--- 3. no chat line, no hover text");
check("neither chip has a tip", chips.every(c => !c.tip) && !fail?.tip);

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
