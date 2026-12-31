// Run with: node tools/tests/run.mjs (or node tools/tests/t540.mjs; build the packs first)
// v0.0.788 (Lucas, "Approve all", on the v0.0.787 proposals): the facts self:armor:<category> (the worn armor's, as passives.mjs categorySources
// reads it), self:solid-ground (the book, Chapter 3, Solid Ground: Fly, Swim, Climb and a Zone row notSolidGround say no; no map: unknown) and
// action:moved-user (actions.mjs movesUser, given at U2); the actionUse moment's damage (MOMENT_PAIRS, automation.mjs applyAfterActionDamage on the
// Lingering's damage path); and the two cards: Living Stone (Earth Gate)'s +1 AD and +1 Steadiness turn on and off, Heat Shimmer gives Shimmering Heat.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FA = await import(ROOTURL + "module/facts.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const AUT = await import(ROOTURL + "module/automation.mjs");
const E = await import(ROOTURL + "module/escalation.mjs");
const AF = await import(ROOTURL + "module/areafx.mjs");
const Z = await import(ROOTURL + "module/zonetip.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const pack = (dir, name) => JSON.parse(fs.readFileSync(new URL(`packs/_source/${dir}/${FA.slugOf(name)}.effect.json`, ROOTURL), "utf8"));
const applied = doc => ({ id: `fx${++seq}`, name: doc.name, origin: "Actor.Ragde", disabled: false, statuses: new Set(),
  flags: { twod12: { rules: RQ.itemRules(doc.system ?? {}), effectUuid: `Item.${doc._id}`, slug: FA.slugOf(doc.name) } }, getFlag });
const armorItem = cat => ({ id: `ar${++seq}`, type: "armor", name: `${cat} armor`, system: { worn: true, category: cat, rules: [] }, getFlag: () => undefined });
const creature = (name, type, effects = [], armor = []) => ({ id: name, name, uuid: `Actor.${name}`, type, effects, items: armor, itemTypes: { armor }, statuses: new Set(),
  system: { escalation: 0 }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] });

console.log("--- 1. the facts and their words");
for (const t of ["self:armor:heavy", { not: "self:armor:heavy" }, "self:armor:none", "self:solid-ground", { not: "action:moved-user" }]) console.log(`  ${JSON.stringify(t)}: "${FA.termWords(t)}"`);
check("the armor slugs are the armorCategories keys", ["none", "light", "medium", "heavy"].every(k => FA.slugTable("armor").toKey.get(k) === k));
check("valid terms; action:moved-user only at U2", !FA.termIssues("self:armor:heavy").length && !FA.termIssues("self:solid-ground").length && !FA.termIssues("action:moved-user", { point: "U2" }).length
  && FA.termIssues("action:moved-user", { point: "R1" }).length > 0 && FA.termIssues("self:armor:plate").length > 0);

console.log("--- 2. self:armor (the worn armor's category)");
const ans = (who, t) => FA.testWhen([t], RQ.standingFacts(who)).answer;
const bare = creature("Ragde", "character"), heavy = creature("Durnik", "character", [], [armorItem("heavy")]), npc = creature("Goblin", "npc");
console.log(`  Ragde (no armor) heavy: ${ans(bare, "self:armor:heavy")}, none: ${ans(bare, "self:armor:none")} | Durnik (Heavy) heavy: ${ans(heavy, "self:armor:heavy")} | Goblin (NPC, none) heavy: ${ans(npc, "self:armor:heavy")}`);
check("a PC answers its category (none with none); an NPC with no armor item answers unknown", ans(bare, "self:armor:heavy") === "fails" && ans(bare, "self:armor:none") === "holds"
  && ans(heavy, "self:armor:heavy") === "holds" && ans(npc, "self:armor:heavy") === "unknown");

console.log("--- 3. self:solid-ground");
check("no gate (no map): unknown", ans(bare, "self:solid-ground") === "unknown");
console.log(`  walk ${AF.solidGroundFrom({ movement: "walk" })} | fly ${AF.solidGroundFrom({ movement: "fly" })} | swim ${AF.solidGroundFrom({ movement: "swim" })} | climb ${AF.solidGroundFrom({ movement: "climb" })} | crawl in a notSolidGround area ${AF.solidGroundFrom({ movement: "crawl", inNotSolid: true })}`);
check("Fly, Swim, Climb and a notSolidGround area say no", AF.solidGroundFrom({ movement: "walk" }) && AF.solidGroundFrom({ movement: "crawl" }) && !AF.solidGroundFrom({ movement: "fly" })
  && !AF.solidGroundFrom({ movement: "swim" }) && !AF.solidGroundFrom({ movement: "climb" }) && !AF.solidGroundFrom({ movement: "walk", inNotSolid: true }));
const row = FR.normRow({ row: "notSolidGround", affects: "everyone", alsoOrigin: true });
console.log(`  the row: ${FR.rowSentence(row)} | tip: ${Z.zoneTipLines({ inside: [row] }).join(" | ")}`);
// on the map: a token at square (1,1), a Zone with the row on (1,1) or elsewhere
const tokOf = (actor, mv = "walk") => { const doc = { id: `t${actor.id}`, x: 100, y: 100, width: 1, height: 1, disposition: 1, movementAction: mv, actor, parent: null }; return { document: doc }; };
const sceneWith = cells => ({ regions: [{ id: "reg", getFlag: (ns, k) => (ns === "twod12" && k === "zone" ? { name: "Quicksand", cells, originUuid: "", originDisposition: -1, inside: [row] } : null) }], tokens: [] });
const onMap = (actor, cells, mv) => { const t = tokOf(actor, mv); globalThis.canvas.scene = t.document.parent = sceneWith(cells); actor.getActiveTokens = () => [t]; AF.forgetAreas(); return AF.solidGroundOf(actor); };
globalThis.canvas = { ...(globalThis.canvas ?? {}), grid: { size: 100, distance: 1, getOffset: p => ({ i: Math.floor(p.y / 100), j: Math.floor(p.x / 100) }) }, tokens: { placeables: [] } };
const g = { off: onMap(bare, ["5,5"], "walk"), inside: onMap(bare, ["1,1"], "walk"), fly: onMap(bare, ["5,5"], "fly") };
console.log(`  Ragde on the map: outside ${g.off} | in the Zone ${g.inside} | flying ${g.fly}`);
check("on the map: the Zone's squares and flying aren't solid ground", g.off === true && g.inside === false && g.fly === false, g);
let ground = true;
E.setGroundGate(() => ground);
check("the gate answers the fact", ans(bare, "self:solid-ground") === "holds" && ((ground = false), ans(bare, "self:solid-ground") === "fails"));

console.log("--- 4. Living Stone (Earth Gate): +1 AD and +1 Steadiness on solid ground, in no Heavy armor");
const ls = pack("effects", "Living Stone (Earth Gate)");
const on = who => RQ.rulesOfType(who, "stats").filter(x => x.effect.name === ls.name).length;
const ragde = creature("Ragde", "character", [applied(ls)]), durnik = creature("Durnik", "character", [applied(ls)], [armorItem("heavy")]), lightR = creature("Kyle", "character", [applied(ls)], [armorItem("light")]);
ground = true; const a = [on(ragde), on(lightR), on(durnik)];
ground = false; const b = on(ragde);
ground = null; const c = on(ragde);
console.log(`  on solid ground: no armor ${a[0]}, Light ${a[1]}, Heavy ${a[2]} | not on solid ground ${b} | not known ${c}`);
check("both rules on with no armor or Light, off in Heavy, off off solid ground or when it can't be told", a[0] === 2 && a[1] === 2 && a[2] === 0 && b === 0 && c === 0);
const why = RQ.rulesOfType(ragde, "stats", { withInactive: true }).find(x => x.effect.name === ls.name)?.why ?? "";
console.log(`  why off (unknown): "${why}"`);
check("the card's rules have no issues", RQ.itemRules(ls.system).every(r => !FR.ruleIssues(r).length), RQ.itemRules(ls.system).map(r => FR.ruleIssues(r)));

console.log("--- 5. the actionUse moment's damage and action:moved-user (Heat Shimmer)");
check("actionUse pairs with damage", FR.MOMENT_PAIRS.actionUse.includes("damage") && FR.MOMENT_PAIRS.actionUse.includes("givesEffect"));
const hs = pack("effects", "Heat Shimmer"), sh = pack("effects", "Shimmering Heat");
const gives = (hs.system.zone?.inside ?? []).find(r => r.row === "givesEffect");
console.log(`  Heat Shimmer's rows: ${FR.insideSentences(hs.system.zone.inside, { originName: "Ragde" }).join(" ")}`);
check("Heat Shimmer's Zone gives Shimmering Heat to every creature inside, its origin too", gives?.affects === "everyone" && gives?.alsoOrigin === true && gives?.effect?.uuid?.endsWith(sh._id));
const shR = RQ.itemRules(sh.system);
console.log(`  Shimmering Heat: ${shR.map(r => FR.sentence(r)).join(" ")}`);
check("its rule has no issues", shR.every(r => !FR.ruleIssues(r).length), shR.map(r => FR.ruleIssues(r)));
const gob = creature("Goblin", "npc", [applied(sh)]);
const hits = moved => AUT.afterUseRules(gob, null, "damage", { traits: ["strike", "melee"], paid: 1, name: "basic-attack", moved }).length;
const mine = { id: "cg", actor: gob, initiative: 1 }, other = { id: "cx", actor: creature("Orc", "npc", []), initiative: 2 };
const turnIs = x => { globalThis.game.combat = { id: "cb", round: 1, turn: x === mine ? 1 : 0, started: true, combatants: [other, mine], turns: [other, mine], combatant: x, getFlag: () => null }; };
turnIs(other); check("outside its own turn: none (v0.1.31)", hits(false) === 0);
turnIs(mine);
console.log(`  a Strike that didn't move it: ${hits(false)} | an Action that moved it: ${hits(true)} | not told: ${hits(null)}`);
check("it deals its damage after a non-moving Action only", hits(false) === 1 && hits(true) === 0 && hits(null) === 0);
globalThis.game.combat = null;

console.log("--- 6. what moved the user (actions.mjs movesUser) and the damage path");
const src = f => fs.readFileSync(new URL(`module/${f}`, ROOTURL), "utf8");
const A = src("actions.mjs"), AU = src("automation.mjs");
const body = A.slice(A.indexOf("const SELF_MOVES"), A.indexOf("/** v0.0.189"));
const movesUser = new Function(`${body.replace("export function", "function")}; return movesUser;`)();
const cases = { "[Move] trait": movesUser(new Set(["move"]), {}), Evade: movesUser(new Set(), { effects: "@Move[evade|1]" }, "safeMovement"), "a Charge chip": movesUser(new Set(["strike"]), { effects: "@Move[charge]" }),
  "Tier 3: you Shift": movesUser(new Set(), { x3: "You @Move[shift 1]." }), "who:self": movesUser(new Set(), { effects: "@Move[pushed 1|who:self]" }),
  "Pushed (a target)": movesUser(new Set(["strike"]), { x3: "@Move[pushed 2]" }), Stand: movesUser(new Set(["move"]), {}, "stand"), "Break Free": movesUser(new Set(["move"]), {}, "breakFree"), "a spell": movesUser(new Set(["spell", "power"]), { effects: "The Area is [OT: Obscured]." }) };
console.log(`  ${Object.entries(cases).map(([k, v]) => `${k}: ${v}`).join(" | ")}`);
check("moves: [Move], Evade, the user's chips; not a target's push or a spell", Object.values(cases).slice(0, 5).every(Boolean) && !cases["Pushed (a target)"] && !cases["a spell"] && !cases.Stand && !cases["Break Free"]);
const fn = AU.slice(AU.indexOf("export async function applyAfterActionDamage"), AU.indexOf("/** v0.0.426"));
check("the damage takes the Lingering's path (postRuleDamage), from its origin, with its cause's traits", /postRuleDamage\(onOf\(r\)/.test(fn) && /postCcDamage\(\{ indirect: true/.test(src("ccdamage.mjs")) && /effectOriginActor\(e\)/.test(fn) && /flagOf\(e, "cause"\)\?\.traits/.test(fn));
check("useAction gives the moved fact to both readers", A.includes("moved: movesUser(useTraits, version, basicKey), on: partiesOf(") && A.includes("applyAfterActionMoments(actor, item, apCost, used)") && A.includes("applyAfterActionDamage(actor, item, apCost, used)"));

console.log(fails ? `${fails} FAILED` : "all ok");
