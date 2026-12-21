// foundry/to-test.md, n829-pressed-walks-away (v0.0.880, Rev 2): "An Effect that ends when its origin stops threatening". (Do / Expect: see foundry/to-test.md.)
import { check, needsEyes, done, kit } from "./_kit.mjs";
const K = await kit();
const E = await K.mod("effects");
const ave = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior");
await K.give(ave, "Pressed", { value: 1, origin: orc, over: { endWhenUnthreatened: true } });
const p = ave.effects.find(e => e.name.startsWith("Pressed"));
check("Pressed (threaten:yes) goes on Aveline with the Orc as its origin and ends when its origin stops threatening her", !!p && p.origin === orc.uuid && !!JSON.stringify(p.flags.twod12).match(/originStopsThreatening"?:\s*true/), { origin: p?.origin, flags: JSON.stringify(p?.flags?.twod12 ?? {}).slice(0, 300) });
needsEyes("It leaving at once when the orc walks 3 squares away, and when applied from 3 squares away, each with one chat line \"Pressed ends on … (Orc Warrior no longer threatens it)\".");
done();
