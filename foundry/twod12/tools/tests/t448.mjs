// Run with: node tools/tests/run.mjs (or node tools/tests/t448.mjs)
// v0.0.681 (Lucas on v0.0.679, senses-look: "GI off doesn't work for anyone regardless of senses, it makes all black"; the audit): the map and the
// rules agree on Darkness, the senses' modes keep their order and an Infinity range on a V14 record, and the sight gate passes V14's level.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = n => fs.readFileSync(new URL(n, ROOTURL), "utf8");
globalThis.game = { settings: { get: () => { throw new Error("no settings"); } } };
const L = await import(ROOTURL + "module/light.mjs");
console.log("GI off:", L.globalLightOff({ environment: { globalLight: { enabled: false } } }), "| on:", L.globalLightOff({ environment: { globalLight: { enabled: true } } }), "| no scene:", L.globalLightOff(undefined), "| GI turns off past:", L.globalLightMax());
console.log("lightAt reads it:", /globalLightOff\(\) \? "dark"/.test(src("module/light.mjs")), "| new scenes set it:", src("module/twod12.mjs").includes('"environment.globalLight.darkness.max": globalLightMax()'));
const { orderModes } = await import(ROOTURL + "module/senses.mjs").catch(() => ({}));
if (orderModes) {
  const rec = { hearing: { id: "hearing", enabled: true, range: null }, basicSight: { id: "basicSight", enabled: true, range: 0 }, lightPerception: { id: "lightPerception", enabled: true, range: Infinity } };
  const out = orderModes(rec, ["tremorsense", "hearing"]);
  console.log("order:", Object.keys(out).join(", "), "| added range:", out.tremorsense.range, "| kept:", out.hearing === rec.hearing);
} else console.log("senses.mjs needs Foundry to load");
console.log("sight gate passes the level:", src("module/sightgate.mjs").includes("this._canDetect(visionSource, target, config?.level)"), "| logs a failure:", src("module/sightgate.mjs").includes("the rules' sight check failed"));
