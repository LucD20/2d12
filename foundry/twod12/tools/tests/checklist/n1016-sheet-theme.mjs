// foundry/to-test.md, n1016-sheet-theme (v0.1.6): "Sheets follow Foundry's theme".
// Setup: Foundry's own theme on Dark.
// 1. Do: Open Durgan (level 1)'s sheet.   Expect: It is dark.
// 2. Do: Open the sheet's settings window (Configure Sheet) and save it with nothing changed, then open another character's sheet.   Expect: Both are still dark.
// "Foundry's own theme" is two settings, the Interface's and the Applications', and the sheets follow the second: step 1 is run with both on Dark, and with
// the Interface on Dark and Applications left on Default (Lucas's own case, v0.0.606).
// How: the real sheet on a small page (_x-a.mjs), in the state that broke it (Lucas, v0.1.6: "back to Default Theme Light"): Foundry keeps "every character
// Light" from another world, so it draws the window light. Configure Sheet is Foundry's own window: here a stand-in with its two field names, sent through the
// system's own renderDocumentSheetConfig hook. A script in Foundry does the same with the real window.
import { check, needsEyes, done } from "./_kit.mjs";
import { world, fire, settle, Sheet, Elem } from "./_x-a.mjs";
const W = await world(), { K } = W;
const scheme = s => ["theme-dark", "theme-light"].filter(c => s.element?.classList.contains(c)).join() || "none";
const setFoundry = (iface, applications) => game.settings.set("core", "uiConfig", { colorScheme: { interface: iface, applications } });
await game.settings.set("core", "sheetThemes", { defaults: { Actor: { character: "light" } }, documents: {} });
Sheet.cameAs = ["themed", "theme-light"];

await setFoundry("dark", "");
const first = await W.open(K.actor("Durgan (level 1)")); await settle();
check("the Interface on Dark, Applications on Default: Durgan's sheet is dark", scheme(first) === "theme-dark", first.element.className);
await setFoundry("light", "");
const light = await W.open(K.actor("Durgan (level 1)")); await settle();
check("and it does follow the Interface: on Light it is light (the control)", scheme(light) === "theme-light", light.element.className);
await setFoundry("dark", "dark");
const dur = await W.open(K.actor("Durgan (level 1)")); await settle();
check("both on Dark: Durgan's sheet is dark, though its window came light", scheme(dur) === "theme-dark", dur.element.className);

/** Foundry's Configure Sheet as the system reads it: a form with the type's theme and the sheet's own (hand-made data). */
const configure = (doc, own = "light") => { const f = new Elem("form"); f.innerHTML = `<select name="defaultTheme"><option value="">Default</option><option value="light"${own === "light" ? " selected" : ""}>Light</option><option value="dark">Dark</option></select><select name="theme"><option value=""></option></select><button type="submit">Save</button>`;
  document.body.append(f); Hooks.callAll("renderDocumentSheetConfig", { document: doc }, f); return f; };
const f = configure(dur.document), sel = f.querySelector('[name="defaultTheme"]');
sel.value = "light";   // what Foundry itself puts there when it draws the field again
fire(f, "submit"); await settle(); f.remove();
const other = await W.open(K.actor("Aveline (level 1)")); await dur.render(); await settle();
check("Configure Sheet saved with nothing changed (hand-made data): Durgan's sheet is still dark", scheme(dur) === "theme-dark", [dur.element.className, game.settings.get("twod12", "typeThemePicks")]);
check("and so is another character's, opened after it", scheme(other) === "theme-dark", [other.element.className, game.settings.get("twod12", "typeThemePicks")]);
// the same window does work: a theme picked by hand counts, so the check above is not blind
const g = configure(dur.document), pick = g.querySelector('[name="defaultTheme"]'); pick.value = "light"; fire(pick, "change"); fire(g, "submit"); await settle(); g.remove(); await dur.render(); await settle();
check("a theme picked by hand there does count (the control)", scheme(dur) === "theme-light", dur.element.className);
needsEyes("Foundry's own Configure Sheet window, and the colors drawn");
done();
