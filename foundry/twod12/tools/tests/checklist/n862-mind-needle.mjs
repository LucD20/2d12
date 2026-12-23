// foundry/to-test.md, n862-mind-needle (v0.0.862): "Mind Needle ignores Low Cover". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const t = K.actor("Tirza (level 1)");
await K.learn(t, "Mind Needle");   // v0.0.937: not one of its spells or Talents any more
const mn = K.own(t, "Mind Needle", "action"), hs = K.own(t, "Hexing Stare", "action");
check("Mind Needle's own rule: it ignores Low Cover (for Mind Needle)", (mn.system.rules ?? []).some(r => r.ignores?.lowCover && r.when?.includes("action:name:mind-needle")), mn.system.rules);
check("Mind Needle is a [Strike]; Hexing Stare is a [Save], no Strike", mn.system.traits.has("strike") && hs.system.traits.has("save") && !hs.system.traits.has("strike"));
needsEyes("The roll window: no Low Cover Bane on Mind Needle (naming Mind Needle as what ignores it) and no Cover row on Hexing Stare's Save.");
done();
