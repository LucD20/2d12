// foundry/tested-by-code.md, n948-your-roll (v0.0.948): '"Your roll" lists what applies'.
import { kit, check, done } from "./_kit.mjs";
const K = await kit(), AC = await K.mod("actioncard");
const tob = K.actor("Tobin (level 1)"), dirk = tob.itemTypes.weapon.find(w => /dirk/i.test(w.name));
const shown = n => AC.rollStripSources(tob, K.own(tob, n, "action")).chips.map(c => `${c.label}${c.applies ? "" : " (struck)"}`);
check("his Dirk is in hand", !!dirk?.system.wielded, dirk?.name);
check("Basic Attack: Dirty Fighting, and it applies", shown("Basic Attack").some(x => /^Dirty Fighting(?!.*struck)/.test(x)), shown("Basic Attack"));
check("Heckle: neither Dirty Fighting nor Noisy", !shown("Heckle").some(x => /Dirty Fighting|Noisy/.test(x)), shown("Heckle"));
check("Hide: Noisy", shown("Hide").some(x => /Noisy/.test(x)), shown("Hide"));
await dirk.update({ "system.wielded": false });
check("with the Dirk put away, Basic Attack no longer shows Dirty Fighting", !shown("Basic Attack").some(x => /Dirty Fighting/.test(x)), shown("Basic Attack"));
done();
