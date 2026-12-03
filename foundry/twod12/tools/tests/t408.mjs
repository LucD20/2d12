// Run with: node tools/tests/run.mjs (or node tools/tests/t408.mjs)
// v0.0.632 (I4 slice 1, Lucas's steps 1, 2, 3 and 5): the Situational tab from data. A grant of an Action with amode "offers" (only while it
// lasts) puts that Action's buttons in the Situational tab; Shake Off is implied by an Ends that is a Shake Off Save. Through every layer: the
// model (normRule keeps "offers" only for an Action while it lasts), the sentence and label, the query (offersOf, causes merged), the polarity
// (an offer is no buff), the editor ("Offers it"), the reader (hud.mjs), the content (Prone, Immobilized, Grabbed).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { statusEffects: [] };
const R = await import(ROOTURL + "module/fxrules.mjs");
const Q = await import(ROOTURL + "module/rulequery.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const ok = (c, m) => { if (!c) throw new Error(m); };

const o = R.normRule({ kind: "grant", itemType: "action", itemName: "Stand", amode: "offers", when: "lasts" });
const t = R.normRule({ kind: "grant", itemType: "action", itemName: "Stand", amode: "offers", when: "turn" });
const fx = R.normRule({ kind: "grant", itemType: "effect", itemName: "Hindered", amode: "offers", when: "lasts" });
console.log("model: offers kept:", o.amode, "| at a moment:", t.amode, "| on an Effect:", fx.amode);
ok(o.amode === "offers" && t.amode === "has" && fx.amode === "has", "model");
console.log("sentence:", R.plainText(R.sentence(o, { originName: "Aveline" })));
console.log("label:", R.ruleLabel ? R.plainText(R.ruleLabel(o)) : "(no ruleLabel export)");

const F = "twod12";
const eff = (name, rules, extra = {}) => ({ id: name, name, disabled: false, statuses: new Set(extra.statuses ?? []), flags: { [F]: { rules, ends: extra.ends ?? {}, source: { isCondition: !!extra.cond } } }, getFlag(s, k) { return this.flags[s]?.[k]; } });
const offer = n => ({ kind: "grant", itemType: "action", item: `Compendium.twod12.actions.Item.${n}`, itemName: n, amode: "offers", when: "lasts" });
const actor = { type: "character", name: "Aveline", statuses: new Set(["prone", "grabbed"]), items: { contents: [], get: () => null, filter: () => [] }, itemTypes: {}, system: {},
  effects: [eff("Prone", [offer("Stand"), offer("Crawl")], { cond: true, statuses: ["prone"] }), eff("Grabbed", [offer("Break Free")], { cond: true }), eff("Immobilized", [offer("Break Free")], { cond: true }),
    eff("Burning", [], { ends: { save: { on: true, when: "shakeOff" } } }), eff("Hex", [], { ends: { save: { on: true, when: "shakeOff" } } })] };
let offers = [];
try { offers = Q.offersOf(actor); } catch (e) { console.log("offersOf threw:", e.message); }
console.log("offersOf:", offers.map(x => `${x.name} <- ${x.causes.map(c => `${c.name} (${c.kind})`).join(", ")}`).join(" | "));
ok(offers.length === 4 && offers.find(x => x.name === "Break Free").causes.length === 2 && offers.find(x => x.name === "Shake Off").causes.length === 2, "offersOf");
console.log("causeName:", Q.causeName({ name: "Effect: Hide (Tier 3)" }));
console.log("polarity: Prone with offers is", Q.effectPolarity(actor.effects[0]));

const pane = V.fxTabHtml({ host: "effect", name: "Prone", rules: [o], sel: o.id });
console.log("editor: Offers it:", pane.includes("Offers it"), "| note:", pane.includes("The Situational tab shows the Action"));
ok(pane.includes("Offers it"), "editor");

const hud = src("module/hud.mjs");
console.log("reader: hud reads offersOf:", hud.includes("offersOf(actor)"), "| status fallback kept:", hud.includes('if (isLowPosture && !covered.has("stand"))'), "| lacks it:", hud.includes("Doesn't have"));
const offersIn = n => { const p = ROOT + `packs/_source/conditions/${n.toLowerCase()}.effect.json`; const d = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null; return (d?.system?.rules ?? []).filter(r => r.amode === "offers").map(r => r.itemName); };
console.log("content: Prone", offersIn("Prone"), "| Immobilized", offersIn("Immobilized"), "| Grabbed", offersIn("Grabbed"));
ok(offersIn("Prone").join() === "Stand,Crawl" && offersIn("Grabbed").join() === "Break Free", "content");
