// Run with: node tools/tests/run.mjs t634
// v0.0.945 (Lucas's notes on spells, 2026-12-23): a chosen Overcast stretch written on the Tier it names (magic.mjs withStretches), drawn as a button
// in the roll dialog; the Overcast line a stretch a line; a spell's ranks on the HUD's card; [Magical] not printed on a spell, still read; an Item's
// sheet follows the color scheme.
import { readFileSync } from "node:fs";
import { kit } from "./checklist/_kit.mjs";
const K = await kit();
const ROOT = new URL("../../", import.meta.url).href, mod = n => import(`${ROOT}module/${n}.mjs`), src = p => readFileSync(new URL(p, ROOT), "utf8");
let bad = 0;
const check = (what, ok, got) => { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : `: ${JSON.stringify(got)}`}`); };
const M = await mod("magic"), I = await mod("inline"), RD = await mod("rolldlg"), CFG = await mod("config");
const bloom = K.item("Blood Bloom", "actions"), rows = M.overcastRows(bloom), text = rows.at(-1), v = bloom.system.versions[0];

console.log("--- a stretch on its Tier");
check("the button's key is lingering", /@Condition\[lingering\|dmg:1d4/.test(text) && !/bleed/.test(text), text);
check("one stretch a line", rows.length === 2 && rows[0] === "Carry." && rows[1].startsWith("+1 Surge: "), rows);
const tiersOf = n => M.overcastOfAction(K.item(n, "actions")).path.map(p => p.tiers.join()).join("|"), st = M.overcastOfAction(bloom).path[0];
check("Blood Bloom's adds to Tier 1, Heartfire's to Tier 3, Fire Bolt's to none", tiersOf("Blood Bloom") === "1" && tiersOf("Heartfire") === "3" && tiersOf("Fire Bolt") === "", [tiersOf("Blood Bloom"), tiersOf("Heartfire"), tiersOf("Fire Bolt")]);
const w = M.withStretches(v, [st]);
check("written on Tier 1 only, the card's own Version untouched", /^@Condition\[lingering\|.*\(Bo\/In\)$/.test(w.x1) && !w.x2 && !w.x3 && !v.x1, [w.x1, w.x2, w.x3]);
check("a Tier's own text is kept", M.withStretches({ x1: "Prone." }, [st]).x1.startsWith("Prone; @Condition") && M.withStretches({ x1: "No effect." }, [st]).x1.startsWith("@Condition"));
check("no stretch, or one that names no Tier: the same Version", M.withStretches(v, []) === v && M.withStretches(v, [{ tiers: [], gives: "" }]) === v && M.withStretches(undefined, undefined) === undefined);
const cfg = I.saveActionCfg({ uuid: "Actor.k", system: { attributes: {} } }, bloom, w, { mod: 3 });
check("the Save's Tier 1 deals its damage and gives Lingering by itself", I.saveTierChips(cfg.tiers.t1).length === 1 && !I.saveTierChips(cfg.tiers.t2).length && I.parseParts(cfg.tiers.t1).damage.length === I.parseParts(cfg.tiers.t2).damage.length, cfg.tiers);

console.log("--- the roll dialog");
const path = [{ ...st, html: "each creature <a class=\"twod12-inline\">Lingering</a>", givesHtml: { 1: "<a class=\"twod12-inline\">Lingering</a> [V] 1d4 Fi" } }];
const parsed = M.parseSpellRanksFull("Fire 1 • Evocation 1"), elig = M.spellEligibility({ paths: { fire: 2 }, schools: { evocation: 1 } }, parsed);
const seg = { parts: [{ pool: "B", t: "1d4!", sub: "Fi" }], riders: [] };
const ver = { ap: 2, cost: "2 AP", traits: [], tiers: { 1: seg, 2: seg, 3: seg }, meta: {}, card: { heading: "", top: [], before: [], after: [], roll: null, special: null } };
const inp = { name: "Blood Bloom", ap: 2, versions: [ver], creatures: [], chips: [], roll: { mod: 3, name: "Power" }, spell: { ranks: "Fire 1 · Evocation 1", parsed, actorRanks: elig.actorRanks, elig, innate: true, surge: 3, baseSurge: 0, cap: 3, overcast: { school: ["carry"], path } } };
const state = on => ({ ...RD.newState(inp), overcast: { school: [], path: on ? ["path:0"] : [] }, fold: { "g:overcast": true } });
const tier = (html, n) => html.split(`rdc-tier t${n}`)[1]?.split("rdc-tier")[0] ?? "";
const off = RD.cardHtml(inp, state(false), ver), on = RD.cardHtml(inp, state(true), ver);
check("chosen: Tier 1 shows it, Tiers 2 and 3 don't", tier(on, 1).includes("Lingering") && !tier(on, 2).includes("Lingering") && !tier(on, 3).split("</div>")[0].includes("Lingering"), on);
check("not chosen: no Tier shows it", !off.includes("Lingering"));
const sent = RD.result(inp, state(true)).overcast.path[0];
check("the cast gets what it gives as data, not its drawing", sent.tiers.join() === "1" && sent.gives.startsWith("@Condition[") && M.withStretches(v, [sent]).x1 === sent.gives, sent);
const led = RD.ledgerHtml(inp, state(false));
check("the ledger draws the button, never its code", led.includes('<a class="twod12-inline">Lingering</a>') && !led.includes("@Condition"), led);

console.log("--- [Magical], the ranks, the theme");
check("no spell of the compendium writes [Magical]; Blood Bloom isn't [Ranged]", ["Blood Bloom", "Fire Bolt", "Mind Needle", "Stonebind Grit", "Heartfire"].every(n => !new Set(K.item(n, "actions").system.traits).has("magical")) && !new Set(bloom.system.traits).has("ranged"));
check("the rules still read it", CFG.effectiveActionTraits(bloom.system.traits).has("magical"));
check("the HUD's card asks for the ranks", src("module/hud.mjs").includes("buildActionCard(item, { actor, ranks: true })"));
const TH = await mod("theme"), get = game.settings.get;
game.settings.get = (s, k) => (k === "uiConfig" ? { colorScheme: { applications: "dark", interface: "dark" } } : k === "sheetThemes" ? { defaults: { Item: { action: "light" } }, documents: { "Item.own": "light" } } : get.call(game.settings, s, k));
const el = () => { const c = new Set(["twod12", "item", "themed", "theme-light"]); return { classList: { contains: x => c.has(x), add: (...x) => x.forEach(y => c.add(y)), remove: (...x) => x.forEach(y => c.delete(y)), [Symbol.iterator]: () => c[Symbol.iterator]() } }; };
const drawn = uuid => { const e = el(); TH.followScheme(e, { document: { uuid, documentName: "Item", name: uuid } }); return e.classList.contains("theme-light") ? "light" : "dark"; };
const log = console.log; console.log = () => {}; const a = drawn("Compendium.x"), b = drawn("Item.own"); console.log = log;
check("an Item drawn light by its type's default turns dark; its own Light is kept", a === "dark" && b === "light", [a, b]);
game.settings.get = get;
if (bad) { console.log(`${bad} FAILED`); process.exit(1); }
