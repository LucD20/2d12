// Run with: node tools/tests/run.mjs (or node tools/tests/t205.mjs)
// v0.0.266 (Lucas's test of v0.0.265): a Grant's second "and on [a result], ..." line (Overwatch: Hindered on a Tier 2+, Pushed on a Critical), the
// ticket badge short, the uses "to a different creature each time" as a choice; a Version's effect "when the target is Down" (Deathmark); the
// "Ignores cover" setting with its levels (Aim); the Marked Quarry and Cover links.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = {};
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {} }; globalThis.game = { settings: { get: () => true }, user: { id: "u1" } };
const src = f => fs.readFileSync(ROOT + f, "utf8");
const F = await import(ROOTURL + "module/freeuse.mjs");
const E = await import(ROOTURL + "module/escblock.mjs");
const CG = await import(ROOTURL + "tools/cardgen.mjs");
const v = { ap: 1, noTiers: false, x1: "", x2: "", x3: "", critical: "", effects: "A shot." };
const g = { on: "t2", does: "text", text: "The target is @Condition[hindered|rounds:eot]{Hindered (EoT)}.", on2: "crit", does2: "text", text2: "The target is also @Move[pushed|distance:2]{Pushed 2}." };
const out = F.withGrantLine(v, g);
console.log("two lines:", JSON.stringify({ x1: out.x1, x2: out.x2, x3: out.x3, critical: out.critical }));
const b = E.grantBadges(g, null);
console.log("badges short:", JSON.stringify(b.short), "| long:", JSON.stringify(b.long));
const { MADE_UP_CARDS } = await import("./_made-up-cards.mjs");
const cards = f => MADE_UP_CARDS[f] ?? JSON.parse(fs.readFileSync(ROOT + "../../book/cards/" + f, "utf8")).cards;
const dm = CG.cardSystem(cards("archer").find(c => c.name === "Test Card 31"), x => x), aim = CG.cardSystem(cards("talents").find(c => c.name === "Test Card 02"), x => x);
console.log("Test Card 31: a step when the target goes Down (v0.0.360; was the Effect's mode \"down\"):", /^@Effect\[[^\]]*\|who:targets\|when:target:becomes:down\]$/.test(dm.versions[0].after) && !dm.versions[0].fx.all.length, "| the Quarry link (a book link since v0.0.360):", dm.versions[0].effects.includes("@Book[Test Card 75]{Test Card 75}"), "| Test Card 02's Cover link:", aim.versions[0].effects.includes("@Book[Cover]{Low cover}"));
const dmg = src("module/damage.mjs"), dc = src("module/dmgcard.mjs"), ac = src("module/actions.mjs"), fxs = src("module/fxsheet.mjs"), rq = src("module/rulequery.mjs");
console.log("down effects come by themselves, the Effects button stays:", dmg.includes("async function applyDownEffects(f, actor, targetUuid, msg = null)") && dmg.includes('const isConditional = x => x.mode === "conditional" || x.mode === "down"') && dc.includes('x.mode === "conditional" || x.mode === "down"'));
console.log("cover ignored on the roll:", ac.includes('coverIgnored(actor, ["", "low", "medium", "high"][cov.banes] ?? "", rollSet, opts.grant?.effect?.id ?? null, actionSlugOf(item), ta)') && src("module/automation.mjs").includes("export function coverIgnored("));
console.log("the editor: the uses' choice, the second line, the cover chips:", src("module/fxlines.mjs").includes('L("distinctTargets"') && fxs.includes("fr-dent") && fxs.includes("tog(`ignores.${k}`"));
