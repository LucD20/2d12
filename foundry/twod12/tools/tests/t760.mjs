// Run with: node tools/tests/run.mjs t760 (build the packs first)
// v0.1.16: the homebrew wiki (wiki/, one source, Lucas 2026-12-26), read from its pages: every piece of its kit passes the check, its "Reads" line is what the
// sheet says today, it can be pasted into { }, and it does in play what the guide says; every recipe it names exists; the words it quotes in bold are on
// the sheets. A guide that stops being true stops the release.
import fs from "node:fs";
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
import { recipes, saidOf, GUIDE } from "./_recipes.mjs";
const H = await homebrew(), { K, R, E } = H; await winKit(); (await K.mod("mapfacts")).registerMapFacts();
const [A, C, IC, D, SP, M, AU, RQ, BO, CD] = await Promise.all(["aftersteps", "combat", "itemcode", "data", "speedmods", "moment", "aura", "rulequery", "bonus", "ccdamage"].map(m => K.mod(m)));
const WIKI = new URL("./", GUIDE), PAGES = Object.fromEntries(fs.readdirSync(WIKI).filter(f => f.endsWith(".md")).map(f => [f, fs.readFileSync(new URL(f, WIKI), "utf8")]));
const text = Object.entries(PAGES).filter(([f]) => f !== "kit-text.md").map(([, t]) => t).join("\n"), KIT = recipes(GUIDE, "G"), F = foundry.data.fields;
const root = t => IC.nodeOf(new F.SchemaField(D[{ action: "ActionData", feature: "FeatureData", effect: "EffectData" }[t]].defineSchema()), F);
const said = x => [...saidOf(R, x), ...(x.sys.versions ?? []).flatMap(v => A.parseAfter(v.after ?? "").map(s => A.stepSentence(s, false)))].join(" / ");

console.log("--- the kit: no issue, its sentence is the sheet's, and it can be pasted into { }");
for (const g of KIT) {
  const all = [g, ...g.also], issues = all.flatMap(x => R.itemIssues(x.sys, { host: x.host })), words = [said(g), ...g.also.map(a => `${a.name}: ${said(a)}`)].filter(Boolean).join(" / ");
  const bad = all.flatMap(x => IC.checkItem(JSON.stringify(x.sys, null, 2), x.host, root(x.host), { name: x.name ?? g.title }).errors.map(e => e.text));
  check(`G${g.n} ${g.title}`, !issues.length && words === g.reads && !bad.length, { issues, bad, words });
}

console.log("--- the kit in play");
const world = {}, real = v => (Array.isArray(v) ? v.map(real) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, real(x)])) : typeof v === "string" ? Object.entries(world).reduce((s, [k, u]) => s.split(k).join(u), v) : v);
const G = t => KIT.find(g => g.title === t), sys = t => real(structuredClone(G(t).sys)), fx = (t, ref) => { const it = H.effect(t, [], sys(t)); world[ref] = it.uuid; return it; };
const frostbite = fx("Frostbite", "Item.frostbite"), frost = fx("Frost", "Item.frost");
{ const s = real(structuredClone(G("Biting Cold").also[0].sys)); world["Item.chilled"] = H.effect("Chilled", [], s).uuid; }
const scene = async () => { const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([me, 0, 0], [orc, 1, 0]); const c = await fight(K, [me, orc]); for (const x of c.combatants) await x.setFlag("twod12", "ap", 9); aim(me, orc); return { me, orc }; };
const held = (a, n) => a.effects.filter(e => new RegExp(`^${n}`).test(e.name)).map(e => e.name).join() || "none";
const roll = w => { const b = K.rollButtons(w)[0]; if (b) K.press(w, b); };
{
  const { me, orc } = await scene(); H.own(me, "feature", "Cold Blood", sys("Cold Blood")); const spike = H.own(me, "action", "Ice Spike", sys("Ice Spike")), burst = H.own(me, "action", "Ice Burst", sys("Ice Burst"));
  const speed = Number(orc.system.moveSpeed ?? orc.system.speed); await H.put(orc, frostbite, me); orc.prepare();
  check("Frostbite: Speed 2 lower, Weak 2 Cold, 2 rounds or a Body Save", Number(orc.system.moveSpeed ?? orc.system.speed) === speed - 2 && RQ.rulesOfType(orc, "stats").some(x => x.rule.stat === "weakness" && x.rule.amount === 2), [speed, orc.system.moveSpeed]);
  const got = []; for (let i = 0; i < 3; i++) { await K.useWin(me, spike, roll); await pause(20); got.push(held(me, "Frost")); }
  check("three Ice Spikes: Frost 1, 2, 3", got.join() === "Frost,Frost 2,Frost 3" || got.join() === "Frost 1,Frost 2,Frost 3", got);
  const dice = o => BO.collectBonuses(me, new Set(["power", "ranged", "__action", "__name:Ice Burst"]), 2, { target: o, mod: 3, item: burst }).map(x => `${x.effect}: ${x.dmg} ${x.sub ?? ""}`).join("; ");
  const cold = dice(orc); await K.useWin(me, burst, roll); await pause(20);
  check("Ice Burst: spends the 3, and gives none back", held(me, "Frost") === "none", held(me, "Frost")); check("Ice Burst: 1d8 Cold more against Frostbite", /1d8/.test(cold), cold);
  for (const e of [...orc.effects]) orc.effects.delete(e.id); check("without Frostbite: no more", !/1d8/.test(dice(orc)), dice(orc));
  const before = K.messages.length; await K.useWin(me, burst, roll); check("with no Frost: refused", K.messages.length === before, K.messages.length - before);
}
{
  const { me, orc } = await scene(), f = H.own(me, "feature", "Biting Cold", sys("Biting Cold")), on = () => AU.sourcesOf([{ id: "me", actor: me, document: me.token }]).filter(s => s.token.id === "me" && s.aura.size === 2).length;
  const well = on(); await K.hurt(me, "bloodied"); check("Biting Cold: an Aura only while Bloodied", !well && on() === 1, [well, on()]); void f; void orc;
  const ch = game.items.get([...game.items].find(i => i.name === "Chilled").id); await H.put(orc, ch, me); const banes = t => E.modifierList(orc, new Set(t), [me]).filter(m => m.match && m.name === "Chilled").length; check("Chilled: a Bane on a Save, none on a Strike", banes(["save", "__save"]) === 1 && banes(["strike", "__action"]) === 0, [banes(["save", "__save"]), banes(["strike", "__action"])]);
}

{
  const { me, orc } = await scene(); await orc.token.update?.({ disposition: -1 }); H.own(me, "action", "Ice Shell", sys("Ice Shell"));
  const P = a => ({ actor: a, token: a.token.object ?? a.token, at: a.token.object ?? a.token }), goes = async (to, traits) => (await M.collectTriggered({ point: "trigger", moment: "damage", user: P(orc), targets: [P(to)], source: { traits, direct: true } })).rows.map(r => `${r.item.name} on ${r.target.actor.name}`).join("; ") || "nothing";
  const got = [await goes(me, ["melee", "strike"]), await goes(me, ["ranged", "strike"]), await goes(orc, ["melee", "strike"])];
  check("Ice Shell: offered when a Melee attack hurts you, on you; not for a Ranged one, nor for another", got[0] === `Ice Shell on ${me.name}` && got[1] === "nothing" && !got[2].includes("Ice Shell"), got);
  const ground = fx("Frozen Ground", "Item.frozen-ground"), ice = H.own(me, "action", "Freeze the Ground", sys("Freeze the Ground")), z = await (await K.mod("zone")).zoneOf(ice.system.versions), row = z?.zone?.inside?.[0], reach = d => !!R.rowReaches(row, { originDisposition: 1, disposition: d });
  check("Freeze the Ground: its area takes Frozen Ground's Zone, Difficult Terrain for enemies only", !!ground && row?.row === "difficultTerrain" && reach(-1) && !reach(1), z);
}

console.log("--- what the guide points at");
{
  const have = new Set(recipes().map(r => `R${r.n}`)), named = [...new Set([...text.matchAll(/\bR(\d+)\b/g)].map(m => `R${m[1]}`))]; check("every recipe it names exists", named.length > 10 && named.every(n => have.has(n)), named.filter(n => !have.has(n)));
  const slug = h => h.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s/g, "-"), dead = [];
  for (const [f, t] of Object.entries(PAGES)) for (const [, to, at] of t.matchAll(/\]\(([^)#]+)(?:#([^)]+))?\)/g)) { const u = new URL(to, WIKI); if (!fs.existsSync(u) || (at && ![...fs.readFileSync(u, "utf8").matchAll(/^#+ (.+)$/gm)].some(m => slug(m[1]) === at))) dead.push(`${f}: ${to}${at ? `#${at}` : ""}`); }
  check("every link leads to a page and a heading; the home page lists every page", !dead.length && Object.keys(PAGES).every(f => f === "README.md" || PAGES["README.md"].includes(`(${f})`)), dead);
  const src = [...fs.readdirSync(new URL("../../module/", import.meta.url)).filter(f => /^(fx|actionsheet|aftersteps|facts|config|item-sheet)/.test(f)).map(f => fs.readFileSync(new URL(`../../module/${f}`, import.meta.url), "utf8")), fs.readFileSync(new URL("../../templates/item-sheet.hbs", import.meta.url), "utf8")].join("\n");
  // bold words that are Foundry's own, the item's kinds, or a sentence's stress; every other one is a label of the sheets
  const OWN = new Set(["Items", "Effect", "Action", "Feature", "Armor", "Weapon", "Gear", "GM:", "bold", "rule", "bonus", "origin", "Zone", "Aura", "Traits", "Damage", "Two Versions with the same AP"]);
  const bold = [...new Set([...text.matchAll(/\*\*([^*`]+)\*\*/g)].map(m => m[1].trim()))].filter(b => !OWN.has(b) && !/[.?:]$/.test(b));
  const miss = bold.filter(b => !src.toLowerCase().includes(b.toLowerCase())); check(`the ${bold.length > 40 ? "labels" : "few labels"} it quotes are on the sheets`, bold.length > 40 && !miss.length, miss);
}
done();
