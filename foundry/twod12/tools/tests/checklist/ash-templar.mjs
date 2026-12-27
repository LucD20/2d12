// foundry/to-test.md, ash-templar (v0.0.836, Rev 2): "Ash Templar" (a playtest item).
// Do: When the Ash Templar uses Brand of Dread.
// Expect: It rolls Arms vs. Armor Defense and deals [R] Slash.
// Do: When it uses Call of the Pyre and gets a Tier 2 or 3.
// Expect: The card has the Pulled button.
// Do: When it uses Pyre Burst.
// Expect: Its 1 Emanation asks each creature's Instinct Save.
import { npcKit, check, done } from "./_x-e.mjs";
const K = await npcKit();
const tem = K.actor("Ash Templar"), dur = K.actor("Durnik Hearthguard (level 1)"), syl = K.actor("Sylwen (level 1)"), aco = K.actor("Ash Acolyte"), far = K.actor("Thaugrim (level 1)");
await K.start([tem, 5, 5], [dur, 4, 5], [syl, 6, 6], [aco, 5, 4], [far, 7, 5]);

// ---- 1: Brand of Dread
K.ash.face = 7;   // every damage die rolls 7
const [brand] = await K.act(tem, "Brand of Dread", [dur], 2), r = K.ccOf(brand)?.rows?.[0] ?? {};
check("Brand of Dread rolls the templar's Arms Modifier (+2)", r.mods?.some(m => m.label === "Arms" && m.v === 2) && !r.mods.some(m => m.label === "Power"), r.mods);
check("against Durnik's Armor Defense", r.dcLabel === "AD" && r.dc === dur.system.armorDC && dur.system.armorDC !== dur.system.wardDC, { dc: r.dc, label: r.dcLabel, ad: dur.system.armorDC, wd: dur.system.wardDC });
const d = await K.rollDamage(brand), comps = K.dmgOf(d).groups[0].comps; await K.applyAll(d);
const took = K.dmgOf(d).rows[0].applied?.took ?? {};
check("its damage is Slash and lands on Resolve only", comps.length > 0 && comps.every(c => c.sub === "Sl" && c.pool === "M") && K.resolveLost(dur) > 0 && K.resolveLost(dur) === took.M && K.vigorLost(dur) === 0, { comps: comps.map(c => [c.pool, c.sub, c.total]), took, lost: dur.system.damage });

// ---- 2: Call of the Pyre
const pulled = async tier => { await K.fresh(tem); K.ash.turnOf(tem); const [m] = await K.act(tem, "Call of the Pyre", [far], tier); return K.chips(m).filter(c => c.kind === "Move").map(c => `${c.cfg.kind} ${c.label}`).join(); };
const by = [await pulled(1), await pulled(2), await pulled(3)];
check("a Tier 2's card has a Pulled 2 button", by[1] === "pulled Pulled 2", by);
check("a Tier 3's has Pulled 3, and a Tier 1's none", by[2] === "pulled Pulled 3" && by[0] === "", by);

// ---- 3: Pyre Burst
await K.fresh(tem);
const [burst] = await K.act(tem, "Pyre Burst", [], 2), rows = burst?.getFlag("twod12", "saveCard")?.rows ?? [];
check("Pyre Burst asks every creature next to the templar (friend and foe) for a Save, not the one 2 squares away nor itself", rows.map(x => x.name.split(" (")[0]).sort().join() === "Ash Acolyte,Durnik Hearthguard,Sylwen", rows.map(x => x.name));
check("an Instinct Save, one row each", K.ccOf(burst)?.saveName === "Instinct Save" && K.ccOf(burst).creatures.length === 3, { save: K.ccOf(burst)?.saveName });
const save = await K.save(burst, syl, 1);
check("Sylwen's Roll button rolls her Instinct against the templar's DC", save?.tier === 1 && save.row.dc === tem.system.saveDC.power && save.row.mods.some(m => m.label === "Instinct" && m.v === syl.system.attributes.instinct), save?.row);
done();
