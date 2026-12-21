// foundry/to-test.md, rules-climb-cost (v0.0.880, Rev 1): "Climbing costs 2 squares a square, 1 with the Climb Feature; Foundry's ruler too". (Do / Expect: see foundry/to-test.md.)
import { mv, check, needsEyes, done } from "./_mv.mjs";
const { K, MP } = await mv();
const RQ = await K.mod("rulequery");
const syl = K.actor("Sylwen (level 1)");
const modes = () => RQ.rulesOfType(syl, "limits").map(x => x.rule.movementMode).filter(Boolean);   // as move.mjs clumsyMove reads them
check("without the Feature: climbing is clumsy for Sylwen (each square costs 2), walking isn't (movepay.mjs clumsyIn)", MP.clumsyIn("climb", modes()) && !MP.clumsyIn("walk", modes()), modes());
const feat = K.item("Climb", "features");
await syl.createEmbeddedDocuments("Item", [feat.toObject()]);
check("with the Climb Feature dropped on her sheet: climbing is native (1 a square)", !MP.clumsyIn("climb", modes()), modes());
needsEyes("Foundry's own ruler no longer adding its climbing cost on top (4 then 2 squares), and the movement area agreeing.");
done();
