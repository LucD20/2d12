// foundry/tested-by-code.md, n968-heat-haze-save (v0.0.968): Heat Haze's Save is Instinct (it was read as Body), and every Save Action names its Attribute.
import { rag, check, done } from "./_rag.mjs";
const K = await rag(), { saveActionCfg } = await K.mod("inline"), { rollSourceFor } = await K.mod("hooks");
const r = K.actor("Ragde (level 1)"), hh = K.own(r, "Heat Haze"), v = K.version(r, "Heat Haze", "1");
const cfg = saveActionCfg(r, hh, v, rollSourceFor(r, hh));
check("Heat Haze asks for an Instinct Save", cfg.attr === "instinct", cfg);
check("against DC 13", cfg.dc === 13, cfg.dc);
const { docs, actors } = await import("../../content.mjs");
const all = [...docs, ...actors.flatMap(a => a.items ?? [])].filter(d => d.type === "action" && [...(d.system.traits ?? [])].includes("save") && d.system.versions.some(x => !x.noTiers));
check("there are Save Actions to look at", all.length >= 10, all.length);
const none = all.filter(d => !["body", "mind", "appeal", "instinct"].includes(d.system.vs));
check("each names its Save's Attribute", !none.length, none.map(d => d.name));
done();
