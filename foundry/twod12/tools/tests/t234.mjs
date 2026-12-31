// Run with: node tools/tests/run.mjs (or node tools/tests/t234.mjs)
// v0.0.345 (playtest 4, Step 2, the rules; book first): the start-of-the-encounter stack (Ch. 2), Daunted's Difficult Terrain and its line on
// the map (Ch. 8), Marked Quarry's extra damage of the weapon's subtype ("7 + 2 Pi" on the damage card).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = n => fs.readFileSync(ROOT + n, "utf8"), book = n => fs.readFileSync(ROOT + "../../book/" + n, "utf8");
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep(); Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {} }; globalThis.game = { settings: { get: () => false }, user: { isGM: true } };

// 1. The book
console.log("Ch. 2 has the stack:", book("rules-src/02-turns.md").includes("### The Start of the Encounter") && book("rules-src/02-turns.md").includes("each of them waits in a **stack**, in the turn order. The GM can change that order"));
console.log("Daunted:", book("rules-src/08-conditions.md").includes("every square that brings you closer to the source is [[Difficult Terrain]] for you"), "| no 'can't willingly move closer' left:", !book("rules-src/08-conditions.md").includes("can't willingly move closer"));
const { MADE_UP_CARDS } = await import("./_made-up-cards.mjs");
console.log("Test Card 74:", JSON.stringify(MADE_UP_CARDS.archer, null, 1).includes("those Actions deal [V] [Mod] extra damage (the same subtype as your weapon) on a Tier 1."), "| Diamond:", /"name": "Test Card 74"[\s\S]*?"automation": "diamond"/.test(JSON.stringify(MADE_UP_CARDS.archer, null, 1)));

// 2. The stack (pure)
const S = await import(ROOTURL + "module/startstack.mjs");
let st = S.newStack([{ actorUuid: "A.chris", name: "Chris", source: "Test Card 75", html: "choose" }, { actorUuid: "A.krysta", name: "Krysta", source: "Test Card 75", html: "choose" }, { actorUuid: "A.orc", name: "Orc", source: "Ambush", html: "x" }]);
st = S.moveRow(st, 1, -1);
console.log("Krysta moved first:", st.order.join(","), "| the top can't go up:", S.moveRow(st, 1, -1).order.join(","));
st = S.startResolve(st);
console.log("resolving: now", st.cur, "| no moving now:", S.moveRow(st, 2, -1).order.join(","));
st = S.nextRow(st); st = S.nextRow(st, true);
console.log("states:", st.rows.map(r => `${r.name}:${r.state}`).join(" "), "| cur", st.cur);
st = S.nextRow(st);
console.log("resolved:", S.resolved(st), "| the card says it:", S.stackHtml({ ...st, first: "Chris" }).includes("<b>Chris</b>'s turn begins."));
const h0 = S.stackHtml(S.newStack([{ actorUuid: "A", name: "Lana", source: "Test Card 75", html: "choose" }]));
console.log("before: Begin (was Resolve, v0.0.783) and arrows for the GM only:", h0.includes('<div class="ss-ft ss-gm"><button type="button" class="ui-btn ui-btn-primary ss-begin" data-ss="begin">') && h0.includes('class="ss-grip ss-gm"'), "| combat start posts it:", src("module/mark.mjs").includes("postStartStack(combat)"), "| @Use names its creature:", src("module/automation.mjs").includes("|actor:${actor.uuid}") && src("module/freeuse.mjs").includes("cfg.actor ? await fromUuid(cfg.actor)"));

// 3. Daunted: a Movement limit as Difficult Terrain
const R = await import(ROOTURL + "module/fxrules.mjs");
const mig = R.normRule({ ruleType: "limits", movement: { direction: "closerToOrigin", is: "difficultTerrain" } });
console.log("the rule:", mig.ruleType, mig.movement.direction, mig.movement.is, "|", R.plainText(R.sentence(mig, { originName: "the Ogre" })), "| label:", R.ruleLabel(mig));
const { docs: docs0 , MADE_UP_MORE } = await import(ROOTURL + "tools/tests/_made-up.mjs");
const docs = [...docs0, ...MADE_UP_MORE];   // v0.0.411 (pack F3): pack R's class cards (MADE_UP_MORE) after the compendium's
const fr = docs.find(d => d.name === "Daunted");
const frMove = (fr.system.rules ?? []).find(r => r.ruleType === "limits" && r.movement);
console.log("the Daunted condition:", JSON.stringify(frMove && { movement: frMove.movement, when: frMove.when }), "|", /closer to it is Difficult Terrain/.test(fr.system.description));
const mv = src("module/move.mjs");
console.log("the cost counts it:", (mv.includes('limits.some(l => l.how === "difficult" && moveLimitBreaks(l.dir, limitSquares(from, l.token), limitSquares(at, l.token))') && mv.includes("limits: moveLimitsOf(doc) })")), "| no refusal for it:", src("module/moveplan.mjs").includes('if (l.how === "difficult") continue;'));
const FL = await import(ROOTURL + "module/fearline.mjs");
console.log("the line's label:", FL.fearLabel({ name: "Daunted", source: "Ogre Chieftain", how: "difficult", dir: "closer", seen: true }), "|", FL.fearLabel({ name: "Daunted", source: "Ogre Chieftain", how: "difficult", dir: "closer", seen: false }));

// 4. Marked Quarry: [Mod] of the weapon's subtype, shown before it
const C = await import(ROOTURL + "module/chatcards.mjs");
console.log("pool line:", C.poolBlock([{ pool: "B", sub: "Pi", total: 7 }, { pool: "B", sub: "Pi", total: 2 }]).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), "| two subtypes:", C.poolBlock([{ pool: "B", sub: "Sl", total: 6 }, { pool: "B", sub: "Fi", total: 4 }]).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
const mq = docs.find(d => d.name === "Test Card 74" && d.type === "action").system.rules.find(x => x.extraDamage).extraDamage[0];
console.log("Test Card 75's damage:", mq.dice, mq.subtype, "| the roll resolves W to the weapon:", src("module/actions.mjs").includes('subtype: b.sub === "W" ? (weapon?.system?.subtype ?? "") : b.sub'), "| the sheet offers it:", src("module/fxsheet.mjs").includes('["W", "The weapon\'s"]'));
