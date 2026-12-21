// foundry/to-test.md, n865-small-text (v0.0.865): "Small text, the Save window and the token ring". (Do / Expect: see foundry/to-test.md.)
import { check, needsEyes, src, done } from "./_kit.mjs";
const sys = src("module/twod12.mjs");
check("the world sets core's Dynamic Token Ring Fit Mode to Grid once (source text: twod12.mjs)", /game\.settings\.set\("core", "dynamicTokenRingFitMode", "grid"\)/.test(sys) && /ringFitGridV865/.test(sys));
const all = ["module/rolldlg.mjs", "module/checkwindow.mjs", "module/chatcards.mjs", "module/encstart.mjs"].map(src).join("\n").split("\n").filter(l => !/^\s*\/\//.test(l)).map(l => l.replace(/\/\/.*$/, "")).join("\n");
check('no "One roll against DC" in the Save window\'s code, and no "nothing for the targets" (source text)', !/One roll against DC/.test(all) && !/nothing for the targets/.test(all));
needsEyes("The finished Start of the Encounter card with no \"done\" by its title, folded \"Your side\" empty, and \"vs DC\" on the line of the sum's numbers in the Save window.");
done();
