// foundry/to-test.md, n857-hammer-then-beak (v0.0.880, Rev 1): "Hammer Then Beak: two Basic Attacks on the Situational tab". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const htb = K.item("Hammer Then Beak", "actions"), v = htb.system.versions[0], fx = K.byUuid(v.fx.all[0].uuid);
const g = fx.system.rules.filter(r => r.ruleType === "grants");
check("used, it gives an Effect granting two Basic Attack uses, the first Blunt and the second Pierce, with the weapon that caused it", g.length === 2 && g.every(r => r.action.name === "Basic Attack" && r.actionAs === "uses" && r.useCount === 1 && r.withCauseWeapon && r.askOnHud) && g[0].damageSubtype === "Bl" && g[1].damageSubtype === "Pi", g);
check("the card itself has no button (its text links the book, no inline button)", !/@(?!Book\b|UUID\b)\w+\[/.test(v.effects) && v.noTiers, v.effects);
check("the uses last until the end of her turn", fx.system.ends.duration.until === "endOfTurn");
needsEyes("The Situational tab listing both at 0 AP, each opening the Basic Attack's window with the Nadziak on Blunt then Pierce, not Doomed, against any creature, and leaving when used.");
done();
