// Run with: node tools/tests/run.mjs t671 (build the packs first)
// v0.1.3 (the Effects review, R30, R1, R23, R6a, R2a, R29): five readers still asked keys that v0.0.750 renamed, so they did nothing and said
// nothing: a Trail was never placed (Cinder Stride), an area never took its Zone's rounds, an edited light went dark, "with Shake Off" was not found,
// a Zone's damage lost its cause's AP. First the source: no module reads a retired key; then what each reader does now.
import fs from "node:fs";
import { homebrew } from "./_homebrew.mjs";
import { aim, use } from "./checklist/_b-table.mjs";
import { check, done, ROOT } from "./checklist/_kit.mjs";

console.log("--- no module reads a key v0.0.750 renamed");
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " ")).replace(/(^|[\s;{}(),])\/\/[^\n]*/g, "$1");
const RETIRED = [["ends.duration", /\bends\s*(?:\?\.|\.)\s*time\b/], ["save.rolled", /\bsave\s*(?:\?\.|\.)\s*(?:on|when)\b/], ["a light has a size", /\blight\s*(?:\?\.|\.)\s*on\b/],
  ["zone.cause", /\bzone\s*(?:\?\.|\.)\s*ctx\b/], ["where is \"onMap\"", /\bwhere\s*[!=]==?\s*"map"/], ["until", /\btime\s*(?:\?\.|\.)\s*(?:on|mode)\b/]];
const hits = [];
for (const f of fs.readdirSync(`${ROOT}/module`).filter(f => f.endsWith(".mjs")).sort()) strip(fs.readFileSync(`${ROOT}/module/${f}`, "utf8")).split("\n").forEach((l, i) => { for (const [now, re] of RETIRED) if (re.test(l)) hits.push(`${f}:${i + 1} (${now})`); });
check("none", !hits.length, hits);

const H = await homebrew(), { K, R, rule } = H;
console.log("--- a Trail is placed, for its rounds (the shipped Cinder Stride)");
{
  const TR = await K.mod("trail");
  const c = K.actor("Ragde (level 1)"), fx = K.item("Cinder Stride (Trail)", "effects");
  K.place(c, 5, 5); const cb = K.combat(c).combatants.contents[0]; cb.token.object = c.token.object;
  const made = []; K.scene.createEmbeddedDocuments = async (kind, list) => { made.push(...list.map(d => ({ kind, ...d }))); return list.map((d, i) => ({ id: `region${i}`, ...d, getFlag: (s, k) => d.flags?.[s]?.[k] })); };
  const warned = [], old = console.warn; console.warn = (...a) => warned.push(a.map(String).join(" "));
  await cb.setFlag("twod12", "trail", { fx: fx.uuid, name: "Cinder Stride", tokenId: c.token.id, w: 1, h: 1, steps: [{ i: 5, j: 3 }, { i: 5, j: 4 }, { i: 5, j: 5 }] });
  await TR.finishTrail(cb); console.warn = old;
  check("one Region on the scene", made.filter(m => m.kind === "Region").length === 1, { made: made.length, warned });
  check("it lasts 2 rounds", made[0]?.flags?.twod12?.duration?.rounds === 2 || made[0]?.flags?.twod12?.rounds === 2, made[0]?.flags?.twod12);
  check("no warning", !warned.length, warned);
}

console.log("--- an area Action with no rounds of its own takes its Zone's");
{
  const nari = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior");
  for (const t of [...K.scene.tokens]) K.scene.tokens.delete(t.id);
  K.place(nari, 5, 5); K.place(orc, 6, 5); K.combat(nari, orc); aim(nari, orc);
  const zone = H.effect("HB Smoke", [], { where: "onMap", ends: { duration: { until: "rounds", rounds: 3 } }, zone: { area: "fromAction", inside: [{ row: "difficultTerrain", affects: "everyone" }] } });
  const smoke = H.own(nari, "action", "HB Smoke Bomb", { traits: ["area"], area: "1 Emanation", areaCfg: { shape: "emanation", size: 1, targets: "all" }, versions: [{ ap: 1, tiers: false, fx: { all: [{ uuid: zone.uuid, name: zone.name }] } }] });
  // the map only draws the area here: what draws it does nothing, and with no page its confirming bar answers by itself (template.mjs confirmArea)
  const graphics = () => new Proxy(function () {}, { get: (t, k) => (k === "then" ? undefined : graphics()), apply: () => graphics(), construct: () => graphics(), set: () => true });
  globalThis.PIXI = new Proxy({}, { get: () => graphics() }); canvas.controls = graphics(); canvas.interface = graphics();
  const made = []; K.scene.createEmbeddedDocuments = async (kind, list) => { made.push(...list); return list.map((d, i) => ({ id: `area${i}`, ...d, getFlag: (s, k) => d.flags?.[s]?.[k] })); };
  const page = globalThis.document; globalThis.document = undefined;
  let threw = ""; try { await use(K, nari, smoke); } catch (e) { threw = e.stack.split("\n").slice(0, 3).join(" | "); } finally { globalThis.document = page; }
  const f = made[0]?.flags?.twod12;
  check("the Zone is on the map for 3 rounds", f?.zone?.name === "HB Smoke" && f?.duration?.rounds === 3, { threw, made: made.length, dur: f?.duration, zone: f?.zone?.name });
}

console.log("--- the light of an applied Effect, edited (fxapplied.mjs writes its rules, then calls refreshLight)");
{
  const c = K.actor("Kaela (level 1)"), t = K.place(c, 1, 1), lit = (bright, dim) => [rule("senses", { light: { bright, dim } })];
  c.getActiveTokens = (linked, asDocs) => [asDocs ? t : t.object];   // as Foundry's: the documents when they are asked for
  const fx = await H.put(c, H.effect("HB Glow", lit(2, 2), { ends: { duration: { until: "endOfEncounter" } } }), c), now = () => [t.light.bright, t.light.dim];
  check("put on: 2 bright, 4 with its dim", now().join() === "2,4", now());
  await fx.update({ "flags.twod12.rules": lit(1, 4).map(R.normRule) }); await H.E.refreshLight(c);
  check("edited to 1 and 4: still lit", now().join() === "1,5", now());
  await fx.update({ "flags.twod12.rules": [] }); await H.E.refreshLight(c);
  check("the rule taken out: its own light again", now().join() === "0,0", now());
}

console.log("--- an Effect a Save with Shake Off ends (condrules.mjs shakeOffsOf, the HUD's list)");
{
  const C = await K.mod("condrules"), c = K.actor("Kaela (level 1)");
  await H.put(c, H.effect("HB Webbed (Thick)", [], { ends: { save: { attribute: "body", dc: 15, rolled: "withShakeOff" } } }), c);
  await K.give(c, "Lingering", { origin: c });
  const l = C.shakeOffsOf?.(c.effects) ?? { lings: [], others: [] };
  check("the Lingering, and the other Effect by its name", l.lings.length === 1 && l.others.map(o => o.name).join() === "HB Webbed", l);
}
done();
