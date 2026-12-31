// foundry/to-test.md, n885-hud-discs (v0.0.885): "The HUD's [V] / [R], the condition discs under a neighbour". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, src, done } from "./_rag.mjs";
const K = await rag();
const HV = await K.mod("hudview");
const tem = K.actor("Ash Templar");
const pools = n => HV.poolsOf(K.own(tem, n, "action").system.versions);
check("the HUD's pools: Searing Cut [V]; Brand of Dread and Call of the Pyre [R] (hudview.mjs poolsOf)", pools("Searing Cut") === "V" && pools("Brand of Dread") === "R" && pools("Call of the Pyre") === "R", { sc: pools("Searing Cut"), bd: pools("Brand of Dread"), cp: pools("Call of the Pyre") });
const line = HV.lineHtml({ id: "a", name: "Brand of Dread", dist: "1 sq", pools: "R", stamps: [] });
check("the line shows it before its Distance, classed by pool (r)", line.includes('<span class="h3-dist"><span class="h3-pool r">[R]</span>1 sq</span>'), line);
check("a disc that lies on another token is one layer under the tokens (source text: tokenhalo.mjs; grit-disc-order.mjs runs it)", src("module/tokenhalo.mjs").includes("(mesh?.sortLayer ?? TOKENS_LAYER()) - UNDER"));
needsEyes("The pool colors, and the discs drawn under the tokens they lie on.");
done();
