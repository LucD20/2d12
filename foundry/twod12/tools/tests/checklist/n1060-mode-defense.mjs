// foundry/tested-by-code.md, n1060-mode-defense (v0.1.73): a [Split] Action's mode rolls against the Defense its block prints.
import { bench, check, done } from "./_x-d.mjs";
const T = await bench(), K = T.K, SP = await K.mod("split"), DF = await K.mod("defense"), CM = await K.mod("cardmodel"), CF = await K.mod("config");
const ave = K.actor("Aveline (level 2)"), orc = K.actor("Orc Warrior");
const strike = K.own(ave, "Tempest Strike", "action"); Object.assign(orc.system, { armorDC: 15, wardDC: 11 });
const against = (item, mode, kind) => DF.computeDC(SP.splitView(item, mode), orc, "", { kind }, ave);
for (const [mode, kind] of [["weapon", "weapon"], ["power", "power"]]) { const r = against(strike, mode, kind); check(`Tempest Strike, ${mode} mode: the orc's Armor Defense`, r.defense === "armor" && r.dc === 15, r); }
// a mode that writes nothing keeps its own: Weapon, Armor; Power, Ward (Rime Strike)
const plain = { ...strike, system: { ...strike.system, traits: strike.system.traits, distance: strike.system.distance, vs: "", versions: strike.system.versions.map(v => ({ ...v, modeVs: "" })) } };
check("a Power mode that names no other Defense: Ward", against(plain, "power", "power").defense === "ward", against(plain, "power", "power"));
const rolls = i => CM.cardModel(i).versions.map(v => v.roll?.text).join(" / ");
check("its card prints both", rolls(strike) === "Arms vs. Armor Defense / Power vs. Armor Defense", rolls(strike));
check("the other card prints Ward", rolls(plain) === "Arms vs. Armor Defense / Power vs. Ward Defense", rolls(plain));
check("each mode has the Distance of its block", SP.splitView(strike, "weapon").system.distance === "weapon" && SP.splitView(strike, "power").system.distance === "reach");
check("the short line of the card says AD once", CF.vsText(strike.system) === "AD", CF.vsText(strike.system));
check("and of the other, both", CF.vsText(plain.system) === "AD (Weapon mode) or WD (Power mode)", CF.vsText(plain.system));
done();
