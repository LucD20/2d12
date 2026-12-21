// foundry/to-test.md, last-gasp (v0.0.889, Rev 5): "Last Gasp: Dying Flare before the Evade". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const M = await K.mod("moment"), EA = await K.mod("evadeafter"), AS = await K.mod("assess");
const w = K.actor("Grave Wisp"), df = K.own(w, "Dying Flare", "action");
check("Dying Flare is a Last Gasp Reaction on the wisp's own fall: it goes off by itself (moment.mjs)", M.isLastGasp(df) && df.system.reaction && df.system.trigger.when.includes("target:becomes:down"));
check("its 1 Emanation asks a Save of the creatures around", df.system.areaCfg?.shape === "emanation" && df.system.areaCfg.size === 1 && df.system.traits.has("save"));
const cc = { hasDamage: true }, landed = { rows: [{ applied: true }] }, notYet = { rows: [{ applied: false }] }, downOpen = [{ key: "down:wisp", done: false }];
check("the Evade waits until the damage has landed (evadeafter.mjs evadeMayStart)", !EA.evadeMayStart(cc, notYet, []));
check("and while the Down stack (Dying Flare) is open", !EA.evadeMayStart(cc, landed, downOpen) && EA.evadeMayStart(cc, landed, [{ ...downOpen[0], done: true }]));
check("a Darting Blade with no damage starts the Evade at once", EA.evadeMayStart({ hasDamage: false }, null, downOpen));
const acts = w.itemTypes.action.filter(i => !i.getFlag("twod12", "basic")).map(i => ({ name: i.name, uuid: i.uuid, lastGasp: M.isLastGasp(i) }));
check("Assess's Last Gasp line names Dying Flare (assess.mjs lastGaspText)", /Last Gasp:.*Dying Flare/.test(K.text(AS.lastGaspText(acts))), AS.lastGaspText(acts));
needsEyes("The order on the table: the damage card, then Dying Flare's card and Sylwen's Save, then her Evade.");
done();
