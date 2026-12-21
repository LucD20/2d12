// foundry/to-test.md, n872-heat-haze-frequency (v0.0.872, Rev 1): "Heat Haze's toggle keeps the Encounter use".
// Do: In a started combat, have Ragde (level 1) use Heat Haze's 0 AP from the sheet (the roll dialog), then its 1 AP blast; in another encounter, the
// 1 AP first, then the 0 AP.
// Expect: The dialog shows no Area for the 0 AP. After the 0 AP, the 1 AP has no "Used this encounter" warning; after the 1 AP, the 0 AP has none
// either, and the 1 AP does.
import { rag, check, needsEyes, src, done } from "./_rag.mjs";
const K = await rag();
const r = K.actor("Ragde (level 1)"), hh = K.own(r, "Heat Haze");
const v0 = K.version(r, "Heat Haze", "0"), v1 = K.version(r, "Heat Haze", "1");
check("Heat Haze is an Encounter Action; its 0 AP Version is marked as not spending it (noFrequency), the 1 AP isn't", hh.system.frequency === "encounter" && v0.noFrequency === true && !v1.noFrequency, { f: hh.system.frequency, v0: v0.noFrequency, v1: v1.noFrequency });
check("the 0 AP Version places no Area (noArea)", v0.noArea === true);
const uses = ["module/actions.mjs", "module/freeuse.mjs", "module/rolldlg.mjs", "module/rollinput.mjs"].filter(f => /noFrequency/.test(src(f)));
check("the use and the warning read noFrequency (source text)", uses.length >= 1, uses);
needsEyes("The \"Used this encounter\" warning in the roll window in each order (0 AP then 1 AP; 1 AP then 0 AP): the Version's flag is checked, the window's warning is not.");
done();
