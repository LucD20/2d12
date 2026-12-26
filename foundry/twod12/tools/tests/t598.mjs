// Run with: node tools/tests/run.mjs (or node tools/tests/t598.mjs; build the packs first)
// v0.0.880 (Lucas's report of 2026-12-19 on v0.0.863; archive/foundry-plans/fix-plan-863-report.md): the fixes that can be checked without Foundry. Hide counts
// only the combat's tokens; two @Use of one Action with other settings both stay; a card's warnings are its ⚠ (the reason on hover); the Evade of
// an Action waits for its damage and the Down stacks; a sheet's own theme is read where Foundry keeps it; a Weapon Action's Distance is
// "Weapon (1 sq.)"; the grants rule's damageSubtype and withCauseWeapon (Hammer Then Beak); a damaging Tier's @Effect chips land with it.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const NR = await import(ROOTURL + "module/noroll.mjs");
const CC = await import(ROOTURL + "module/chatcards.mjs");
const EA = await import(ROOTURL + "module/evadeafter.mjs");
const TH = await import(ROOTURL + "module/theme.mjs");
const HI = await import(ROOTURL + "module/hide.mjs");
const FU = await import(ROOTURL + "module/freeuse.mjs");
const CF = await import(ROOTURL + "module/config.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- 1. Hide: the combat's tokens only");
const combat = { started: true, scene: { id: "s1" }, combatants: [{ tokenId: "a" }, { tokenId: "b" }] };
const ids = HI.fightTokenIds(combat, "s1");
check("a started combat on this scene: its tokens", ids instanceof Set && ids.has("a") && ids.has("b") && !ids.has("c"));
check("no combat, or one on another scene: every token counts", HI.fightTokenIds(null, "s1") === null && HI.fightTokenIds({ ...combat, started: false }, "s1") === null && HI.fightTokenIds(combat, "s2") === null);
check("hideCandidates skips a token out of the fight", /if \(inFight && !inFight\.has\(t\.id\)\) continue;/.test(src("module/hide.mjs")));

console.log("--- 2. Two @Use of one Action, Blunt then Pierce");
const use = (sub, label) => `<a class="x" data-twod12-inline="Use" data-cfg="${JSON.stringify({ target: "Basic Attack", weaponSub: sub }).replace(/"/g, "&quot;")}">${label}</a>`;
const html = `<p>The first ${use("Bl", "Basic Attack (Blunt)")} then ${use("Pi", "Basic Attack (Pierce)")}.</p>`;
const kept = NR.inlineUse(html);
check("both buttons stay (their settings differ)", kept.includes("Basic Attack (Blunt)") && kept.includes("Basic Attack (Pierce)"), kept);
const twice = `<p>${use("Bl", "A")} and ${use("Bl", "A")}.</p>`;
check("the same button twice: one", (NR.inlineUse(twice).match(/data-twod12-inline="Use"/g) ?? []).length === 1);

console.log("--- 3. The card's ⚠");
check("no warning: nothing", CC.warnMark([]) === "" && CC.warnMark(undefined) === "");
const mark = CC.warnMark(["Aveline can't use Raven's Beak: the target isn't Prone. Used anyway."]);
check("a warning: the icon, its reason on hover and as its label", /fa-triangle-exclamation cc-warn/.test(mark) && /data-tooltip="Aveline can&#39;t use|data-tooltip="Aveline can't use/.test(mark) && /aria-label=/.test(mark), mark);
check("the attack card carries them", /if \(ccModel && dlgWarns\.length\) ccModel\.warns = /.test(src("module/actions.mjs")) && /\$\{warnMark\(m\.warns\)\}/.test(src("module/chatcards.mjs")));
const wm = src("module/chatcards.mjs").split("export function warnMark")[1].split("\n}\n")[0];
check("the mark draws what the use's checks said, no card name in it", !/name|Raven|Beak/.test(wm), wm);

console.log("--- 4. The Evade waits for the damage and the Down stack");
const hit = { hasDamage: true }, rows = a => ({ rows: a });
check("a card with no damage: at once", EA.evadeMayStart({ hasDamage: false }, null, []));
check("the damage not rolled or not applied: it waits", !EA.evadeMayStart(hit, null, []) && !EA.evadeMayStart(hit, rows([{ applied: null }]), []));
check("applied, a Down stack still open: it waits", !EA.evadeMayStart(hit, rows([{ applied: { took: 3 } }]), [{ key: "down:Actor.w", done: false }]));
check("applied and the stack done: it starts", EA.evadeMayStart(hit, rows([{ applied: { took: 3 } }]), [{ key: "down:Actor.w", done: true }, { key: "", done: false }]));
check("useAction starts it through startAfterLanding", /startAfterLanding\(cmsg, \(\) => handleMove\(mcfg/.test(src("module/actions.mjs")));

console.log("--- 5. A sheet's own theme");
const app = (opt, flags) => ({ options: { theme: opt }, document: { getFlag: (s, k) => flags?.[k] } });
check("the window's option first, then the core flags", TH.ownSheetTheme(app("light", {})) === "light" && TH.ownSheetTheme(app(undefined, { theme: "light" })) === "light" && TH.ownSheetTheme(app(undefined, { sheetTheme: "dark" })) === "dark");
check("none: \"\" (the Applications' scheme decides)", TH.ownSheetTheme(app(undefined, {})) === "" && TH.sheetSchemeOf({ docTheme: TH.ownSheetTheme(app("light", {})), applications: "dark" }) === "light");

console.log("--- 6. Distance: Weapon (1 sq.)");
const pc = { type: "character", system: { reach: 1 } };
const kukri = { name: "Kukri", system: { traits: new Set(["melee"]), range: "1" }, parent: pc, getFlag: () => undefined };
const d = CF.distanceText({ distance: "Weapon", traits: new Set(["weapon", "melee"]), parent: { parent: pc } }, kukri);
console.log(`  "${d}" | no weapon: "${CF.distanceText({ distance: "Weapon", traits: new Set(["weapon", "melee"]) }, null)}"`);
check("a PC's Weapon Action with its weapon: Weapon (1 sq.)", d === "Weapon (1 sq.)", d);
check("with no weapon: Weapon", CF.distanceText({ distance: "Weapon", traits: new Set(["weapon", "melee"]) }, null) === "Weapon");
check("the HUD reads the weapons the sheet reads (v0.0.944: every one that fits, main hand first)", /heldFirst\(hudWeaponsFor\(actor, item\)\)/.test(src("module/hud.mjs")));

console.log("--- 7. Hammer Then Beak: two granted uses on the Situational tab");
const g1 = FR.normRule({ ruleType: "grants", action: { name: "Basic Attack" }, actionAs: "uses", useCount: 1, damageSubtype: "Bl", withCauseWeapon: true, askOnHud: true });
check("the keys are kept on a grant of uses", g1.damageSubtype === "Bl" && g1.withCauseWeapon === true && !FR.ruleIssues(g1).length, FR.ruleIssues(g1));
const known = FR.normRule({ ruleType: "grants", action: { name: "Basic Attack" }, actionAs: "known", damageSubtype: "Bl", withCauseWeapon: true });
check("not on another grant", known.damageSubtype === undefined && known.withCauseWeapon === undefined);
check("a bad subtype goes", FR.normRule({ ruleType: "grants", action: { name: "X" }, actionAs: "uses", damageSubtype: "Blunt damage!" }).damageSubtype === undefined);
const [gr] = RQ.grantsFromRules([g1]);
check("the granted use carries them", gr.sub === "Bl" && gr.causeWeapon === true && gr.wait === true, gr);
const go = FU.grantOpts({ effect: { name: "X" }, grant: { ...gr, weaponId: "w1" } });
check("its use: the subtype and the weapon", go.rdState?.weaponSub === "Bl" && go.weaponId === "w1" && go.free === true, go);
check("a grant that waits on the HUD is no row of the card", /if \(g\.left > 0 && !g\.wait\) effects\.push\(/.test(src("module/freeuse.mjs")));
const fxj = JSON.parse(src("packs/_source/effects/hammer-then-beak-attacks.effect.json")).system;
check("the Effect: Blunt, then Pierce, on the user, until the end of the turn", fxj.rules.map(r => r.damageSubtype).join() === "Bl,Pi" && fxj.appliedToUser === true);
const card = fs.readdirSync(new URL("packs/_source/actions/", ROOTURL)).filter(f => f.startsWith("hammer-then-beak")).map(f => JSON.parse(src(`packs/_source/actions/${f}`)))[0];
const v = card?.system?.versions?.[0] ?? {};
check("the card applies it, no buttons in its text", (v.fx?.all ?? []).length === 1 && !/@Use\[/.test(JSON.stringify(v)), { fx: v.fx, effects: v.effects });

console.log("--- 8. A damaging Tier's @Effect chips (Boss Punch)");
check("they land with its damage, and the Critical row's", /\.tierEffectChips\(xt\), \.\.\.critRow\.conds\]/.test(src("module/actions.mjs")) && /I\.tierEffectChips\(rowText\)\]/.test(src("module/actions.mjs")));
check("a clicked who:targets chip takes its card's targets", /cfg\.who === "targets" && !ctx\.targets\?\.length/.test(src("module/inline.mjs")));

console.log(fails ? `${fails} failed` : "all ok");
if (fails) process.exitCode = 1;
