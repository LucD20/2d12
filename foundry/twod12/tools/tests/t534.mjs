// Run with: node tools/tests/run.mjs (or node tools/tests/t534.mjs)
// v0.0.781 (the audit of v0.0.771-780): (a) an "after they use an Action" rule reads its Rules name (automation.mjs afterUseRules, name);
// (b) a Basic Action's own Speed (speedmods.mjs basicSpeed: a dragged Advance, Evade's label, Crawl's warning); (c) the readers fixed by reading
// their source: the moments' Rules name, the auto-started moves' stamp, a token's number kept, a faint instance's disc, a Boon's card slug.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const SM = await import(ROOTURL + "module/speedmods.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const { slugOf } = await import(ROOTURL + "module/facts.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const fx = (name, rules) => ({ id: `fx${++seq}`, name, origin: "", disabled: false, statuses: new Set(),
  flags: { twod12: { rules: rules.map(r => FR.normRule(r)), effectUuid: `Item.${name}`, slug: slugOf(name), duration: { until: "", rounds: 1 } } }, getFlag });
const pc = (name, effects = [], speed = 5) => ({ id: name, name, uuid: `Actor.${name}`, type: "character", effects, items: [], itemTypes: {}, statuses: new Set(),
  system: { escalation: 0, speed, moveSpeed: speed, speedMinus: 0, attributes: { body: 1 } }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] });

console.log("--- (a) Aveline: \"after she uses Smite\"");
const smiteRule = { id: "r1", ruleType: "atMoment", moment: "actionUse", does: "givesEffect", effect: { uuid: "Item.zeal" }, when: ["user:is:self", "action:name:smite"] };
const aveline = pc("Aveline", [fx("Zeal of Smite", [smiteRule])]);
const by = n => AU.afterUseRules(aveline, null, "givesEffect", { traits: ["strike"], paid: 1, ...(n ? { name: n } : {}) }).length;
console.log(`her use of Smite: ${by("smite")} | of Judge: ${by("judge")} | no name: ${by("")}`);
check("the rule answers its Action by name", by("smite") === 1 && by("judge") === 0 && by("") === 0);

console.log("--- (b) Tobin: +1 Speed, only Advance");
const adv = { id: "r1", ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus", when: ["action:name:advance"] };
const tobin = pc("Tobin", [fx("Fleet Feet", [adv])]);
console.log(`standing ${tobin.system.moveSpeed} | Advance ${SM.basicSpeed(tobin, "advance")} | Evade ${SM.basicSpeed(tobin, "safeMovement")} | Crawl ${SM.basicSpeed(tobin, "crawl")}`);
check("a Basic Action's own Speed counts its rules", SM.basicSpeed(tobin, "advance") === 6 && SM.basicSpeed(tobin, "safeMovement") === 5 && SM.basicSpeed(tobin, "crawl") === 5);

console.log("--- (c) the readers");
const src = f => fs.readFileSync(new URL(`module/${f}`, ROOTURL), "utf8");
const A = src("actions.mjs"), M = src("moment.mjs"), MV = src("move.mjs");
const strip = s => String(s).replace(/\s*\((?!\d+\))[^)]*\)\s*$/, "");
console.log(`"Obscured by Goblin (2)" -> "${strip("Obscured by Goblin (2)")}" | "High cover (Doomed)" -> "${strip("High cover (Doomed)")}"`);
check("a token's number stays, a tag goes (chatcards.mjs, the chips)", strip("Obscured by Goblin (2)") === "Obscured by Goblin (2)" && strip("High cover (Doomed)") === "High cover"
  && (src("chatcards.mjs").match(/\(\?!\\d\+\\\)\)/g) ?? []).length === 2 && A.includes("(?!\\d+\\))"));
check("the moments read the Rules name (useMoment, strikeMoment, the miss hooks)", M.includes("action: { item, ...use }") && M.includes("name: slug || name")
  && A.includes("slug: actionSlugOf(item), msgId: cmsg?.id") && A.includes("crit: !!t.chk?.crit, use: { item, ...used } });") && src("automation.mjs").includes("tier: Number(tier) || null, crit }], action: use, weapon: use.weapon });"));   // v0.1.3: the item says its own (useFactsOf)
check("the auto-started moves carry their Action (Charge, Trail, Evade, the banner, a chain)", (A.match(/stampChip\("Move", parseInline\("Move", /g) ?? []).length === 5 && A.includes("|action:${own}"));
check("a dragged move is an Advance", (MV.match(/basicSpeed\(c\.actor, "advance"\)/g) ?? []).length === 2);
check("a faint instance gets no disc", src("tokenhalo.mjs").includes("return { sprite: sp, drop: true }") && src("tokenhalo.mjs").includes("all.filter(i => !i.drop)"));
check("a Boon carries its card's slug; gainView reads the slug field", src("inline.mjs").includes("...(slug ? { slug } : {})") && src("effects.mjs").includes("slug: `boon-${cfg.slug}`")
  && src("effects.mjs").includes("slugOf(item?.system?.slug || shortName(item?.name ?? \"\"))"));
const I = src("inline.mjs");
// v0.0.783 ([Chain]): the v0.0.782 loop inside doCheck is gone; a [Chain] card's runner walks the links, one doCheck a link (ctx.vsCreature)
const CR = src("chainrun.mjs");
check("v0.0.783: Tumble's links are walked by the chain's runner (a Tier 1 stops it: its chainStops); no loop in doCheck; no Bane for the others", !I.includes("if (cfg.dcTargets && !cfg.vsAttr && !ctx.vsCreature && list0.length > 1)") && !I.includes("if (t <= 1)")
  && I.includes("if (ctx.vsCreature) return [ctx.vsCreature];") && I.includes("return { dc: Math.max(...dcs), banes: 0, names:")
  && CR.includes("vsCreature: target, chainLink: d.link") && CR.includes("chainStopHolds(ch.stops, facts)"));
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
