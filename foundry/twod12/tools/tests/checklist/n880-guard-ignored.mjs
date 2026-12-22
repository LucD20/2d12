// foundry/to-test.md, n880-guard-ignored (v0.0.880): "The roll window names the Guard ignored".
// Do: When Tobin (level 1) uses Gap Thrust (the Dirk) on an Orc Warrior with Guard.
// Expect: The roll window's passives show "Ignores Guard: all N"; the damage card's ledger has a line "Guard (all N ignored) 0", before and after Apply.
import { check, needsEyes, done } from "./_kit.mjs";
import { chainKit, aim, use, actionOf } from "./_kit-chain.mjs";
const K = await chainKit();
const B = await K.mod("bonus"), CD = await K.mod("ccdamage"), E = await K.mod("effects");
const tob = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior");
K.place(tob, 0, 0); K.place(orc, 1, 0); K.combat(tob, orc);
await E.grantGuardEffect(orc, 5, { name: "Guard" });
const gt = actionOf(tob, "Gap Thrust");
check("the orc has Guard 5, and Gap Thrust's own rule ignores all Guard (for Gap Thrust)", orc.system.guard === 5 && (gt.system.rules ?? []).some(r => r.ignoresGuard === "all" && r.when.includes("action:name:gap-thrust")), { guard: orc.system.guard, rules: gt.system.rules });
aim(tob, orc);
const r = await use(K, tob, gt, { tier: 2 });
const chip = (r.inp?.chips ?? []).find(c => /^Ignores Guard/.test(c.label ?? ""));
check('the roll window\'s passives show "Ignores Guard: all 5" (its chip; the real useAction)', chip?.row === "passives" && chip.tag === "all 5", chip ?? (r.inp?.chips ?? []).map(c => c.label));
const row = CD.rowPreview([{ pool: "B", total: 6, sub: "Pi", subtype: "Pi" }], orc, { ig: "all" });
check('the damage card\'s row for the orc: "Guard (all 5 ignored)" at 0 (ccdamage.mjs rowPreview)', row.mods.some(m => m.label === "Guard (all 5 ignored)" && m.v === 0), row.mods);
needsEyes("How the chip and the ledger line look in the window and on the card.");
done();
