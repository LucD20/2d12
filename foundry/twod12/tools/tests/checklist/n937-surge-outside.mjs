// foundry/to-test.md, n937-surge-outside (v0.0.940, Rev 2): "Surge when a fight starts".
// Setup: With no combat, set the party's Momentum to 1.
// Do: Start a combat with Tirza (level 1) and an Orc Warrior, look at her Surge on the HUD, and end it as overcome.
// Expect: In the combat her Surge starts at 2 (1, and 1 from Momentum).
import { magicKit, check, done } from "./_c-magic.mjs";
const K = await magicKit();
const E = await K.mod("escalation");
const badge = html => /class="h3-surge"[\s\S]*?<span class="v"><b>(\d+)<\/b>/.exec(html)?.[1] ?? "";
const t = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior");
K.place(t, 5, 5); K.place(orc, 8, 5);
await E.setMomentum(1);
check("the party's Momentum is 1", E.momentumNow() === 1);
await K.fight(t, orc);
check("the combat starts (escalation.mjs's own combatStart hook): her Surge is 2", t.system.surge === 2, t.system.surge);
const html = await K.hud(t);
check("the HUD's Surge badge reads 2 (hud.mjs renderHud's HTML)", badge(html) === "2", K.text(html).slice(0, 200));
// the "1, and 1 from Momentum": the same fight with no Momentum starts at 1
K.clear();
const t0 = K.actor("Tirza (level 1)"); K.place(t0, 5, 5); K.place(orc, 8, 5);
await E.setMomentum(0); await K.fight(t0, orc);
check("1 of the 2 is Momentum's: with Momentum 0 the same combat starts her at 1", t0.system.surge === 1, t0.system.surge);
done();
