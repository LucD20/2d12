// foundry/to-test.md, n881-hud (v0.0.881): "The Features tab, and the AP stamps let go". (Do / Expect: see foundry/to-test.md.)
import { check, needsEyes, done, kit } from "./_kit.mjs";
const K = await kit();
const HV = await K.mod("hudview");
check("the HUD has a Features tab for PCs and NPCs (hudview.mjs HUD_TABS_PC / _NPC)", HV.HUD_TABS_PC.some(([k, l]) => k === "feat" && l === "Features") && HV.HUD_TABS_NPC.some(([k, l]) => k === "feat" && l === "Features"));
needsEyes("Features and Talents in their own columns, a click showing the card above the line and a second closing it, the stamps hiding as the mouse leaves, and the Templar's tab listing its traits or \"Nothing here.\".");
done();
