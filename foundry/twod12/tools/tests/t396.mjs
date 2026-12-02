// Run with: node tools/tests/run.mjs (or node tools/tests/t396.mjs)
// v0.0.613 (playtest 24, I9 C: "a costlier Version writes only what it adds"): the card model's cost words and added parts; the faces that show a
// chosen Version (cardlines.mjs, for the roll dialog and the chat card) get it resolved, with what each Tier adds over its base; the roll dialog
// underlines that part and its Roll button names the Version's cost; B15: Heartfire and Fire Bolt roll vs AD.
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href;
fileURLToPath(ROOTURL);
const enrichHTML = async t => String(t ?? "").replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/@(\w+)\[([^\]]*)\](?:\{([^}]*)\})?/g, (m, k, body, lab) => lab ?? body.split("|")[0]);
const deep = () => new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()) });
globalThis.foundry = deep(); globalThis.foundry.utils = { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, statusEffects: [], time: {} }; globalThis.game = { settings: { get: () => false }, user: {}, combat: null }; globalThis.ui = { notifications: { warn() {}, info() {} } };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "TextEditor", "Application", "Token", "TokenDocument", "Region", "RegionDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null;
const C = await import(ROOTURL + "tools/content.mjs");
globalThis.foundry.applications = { api: { ApplicationV2: class {}, DialogV2: {} }, ux: { TextEditor: { implementation: { enrichHTML } } } };
const CM = await import(ROOTURL + "module/cardmodel.mjs"), CL = await import(ROOTURL + "module/cardlines.mjs"), RD = await import(ROOTURL + "module/rolldlg.mjs");
const asItem = d => ({ id: d.name, name: d.name, type: d.type, getFlag: (s, k) => d.flags?.twod12?.[k], system: { ...d.system, traits: new Set(d.system.traits ?? []), versions: d.system.versions ?? [] } });
const get = n => asItem(C.docs.find(d => d.type === "action" && d.name === n));
const ok = (cond, msg) => { if (!cond) throw new Error(msg); };

console.log("costWords:", CM.costWords(["2 AP", "3 AP"]), "|", CM.costWords(["1 AP"]), "|", CM.costWords(["1 AP", "2 AP", "3 AP"]));
console.log("addedPart:", JSON.stringify(CM.addedPart("[V] 1[W] + [Mod] + [R] 2d6! Ho", "[V] 1[W] + [Mod] + [R] 3d6! Ho")), JSON.stringify(CM.addedPart("a", "a")));

for (const n of ["Smite", "Binding Light", "Quick Shots", "Burning Ground"]) {
  const item = get(n), vs = item.system.versions;
  const M = CM.cardModel(item, {});
  console.log(`${n}: cost "${M.cost}"; Versions ${vs.map(v => `${v.ap}${v.adds ? ` (adds over ${v.base})` : ""}`).join(", ")}`);
  for (const v of vs.filter(x => x.adds)) {
    const vm = M.versions.find(x => x.source === v);
    console.log(`  face: ${vm.lines.map(l => `${l.label || "-"}: ${String(l.text).slice(0, 60)}`).join(" | ")}`);
    const card = await CL.versionCardLines(item, v, { enrich: enrichHTML });
    ok(card.tiers.length === 3, `${n} ${v.ap} AP: the resolved Version has its three Tiers`);
    console.log(`  resolved: tiers ${card.tiers.join(", ")}; base ${card.base}; added on ${Object.keys(card.added).join(", ") || "none"}`);
  }
}

// the roll dialog: Smite at 3 AP underlines the third Smite die, and Roll says the cost
const smite = get("Smite"), [s2, s3] = smite.system.versions;
const card3 = await CL.versionCardLines(smite, s3, { enrich: enrichHTML });
const ver = (v, card) => ({ ap: v.ap, cost: `${v.ap} AP`, traits: [], meta: { targets: "", dist: "", vs: "AD" }, tiers: { 1: { parts: [] }, 2: { parts: [] }, 3: { parts: [] } }, crit: "", effects: "", noTiers: false, card });
// the dialog's Tiers as the Action's outcome parts (actions.mjs attackModelParts): [V] 1d8 + 2, [R] Nd6! Ho
const tiersOf = n => Object.fromEntries([1, 2, 3].map(t => [t, { parts: [...(t > 1 ? [{ t: "1d8", pool: "B" }, { t: "2", pool: "B" }] : []), { t: `${n + t - 1}d6!`, pool: "M", sub: "Ho" }] }]));
const V2 = { ...ver(s2, null), tiers: tiersOf(1) }, V3 = { ...ver(s3, card3), tiers: tiersOf(2) };
console.log("Smite's Smite dice (t3), 2 AP / 3 AP:", s2.t3.at(-1).dice, "/", s3.t3.at(-1).dice);
const inp = { name: "Smite", flavor: "", freqLabel: "Round", roll: { name: "Might", mod: 2 }, canForce: false, chips: [], versions: [V2, V3] };
const html = RD.cardHtml(inp, { forceTier: 0, toggled: {}, manual: {}, ap: 3 }, V3);
const adds = [...html.matchAll(/class="rd-add">([^<]*)/g)].map(x => x[1]);
console.log("dialog underlines:", adds.join(" | "));
ok(adds.length === 3, "the 3 AP Version underlines its Smite die on each Tier");
ok(!RD.cardHtml(inp, { forceTier: 0, toggled: {}, manual: {}, ap: 2 }, V2).includes("rd-add"), "the 2 AP Version underlines nothing");
const dlg = RD.dialogHtml({ ...inp, ap: 3 }, { ...RD.newState({ ...inp, ap: 3 }), ap: 3 });
const go = (dlg.match(/class="rd-go"[^>]*>([^<]*)/) ?? [])[1];
console.log("Roll button:", go);
ok(go === "Roll \u00b7 3 AP", "Roll names the Version's cost");

for (const n of ["Heartfire", "Fire Bolt"]) console.log(`${n} vs:`, C.docs.find(d => d.name === n && d.type === "action")?.system.vs);
