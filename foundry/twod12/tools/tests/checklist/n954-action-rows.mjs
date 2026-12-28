// foundry/to-test.md, n954-action-rows (v0.0.954): "Smaller Action rows".
// 1. Do: Open the Actions tab of Aveline (level 1) and of the Orc Warrior, with Designer mode off.
//    Expect: Smaller names and AP chips, lower rows. The distance is quieter than the name; the Defense (AD) is bright and bold. No diamond after a name.
// 2. Do: With both sheets open, turn on Designer mode in the settings.   Expect: The diamonds show after the names at once, without closing a sheet.
// 3. Do: Click the AP chip of Smite on Aveline (level 1).   Expect: The roll window opens; the chip is still easy to hit.
// How: the real sheets on a small page (_x-a.mjs); the setting's own onChange; the chip's own click. Sizes and colors need a browser.
import { check, needsEyes, done } from "./_kit.mjs";
import { world, words, pause, target, openWindows, settle } from "./_x-a.mjs";
const W = await world(), { K } = W;
const av = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior"); K.place(av, 0, 0); K.place(orc, 1, 0);
const sa = await W.open(av), so = await W.open(orc);
const rows = s => s.element.querySelectorAll('.tab[data-tab="actions"] .ps2-oa'), dia = s => rows(s).filter(r => r.querySelector(".ps2-bar .autodia"));
const rated = (s, a) => rows(s).filter(r => a.items.get(r.dataset.itemId)?.system.automation);

console.log("--- 1. Designer mode off");
const smite = K.own(av, "Smite", "action"), row = rows(sa).find(r => r.dataset.itemId === smite.id), dv = row?.querySelector(".ps2-dv");
check("Smite's row has its name, its AP chips and its distance, the Defense apart in bold", words(row?.querySelector(".ps-nm")) === "Smite" && row.querySelectorAll("button.ps2-st").map(words).join() === "2 AP,3 AP" && words(dv) === "Weapon (1 sq.) · AD" && dv.querySelectorAll("b").map(words).join() === "AD", row?.innerHTML.slice(0, 700));
check("no diamond after a name, on either sheet", rows(sa).length > 3 && rows(so).length > 3 && !dia(sa).length && !dia(so).length, [rows(sa).length, rows(so).length, dia(sa).length, dia(so).length]);
needsEyes("the sizes and the colors of the rows");

console.log("--- 2. Designer mode on, both sheets open");
const was = [sa.element, so.element];
await game.settings.set("twod12", "designerMode", true); await settle(60);
check("the diamonds show on Aveline's open sheet, after each rated Action's name", rated(sa, av).length > 3 && dia(sa).length === rated(sa, av).length && dia(sa).every(r => r.querySelector(".ps-nm .autodia, .ps-nm + .autodia")), [rated(sa, av).length, dia(sa).length, dia(sa)[0]?.innerHTML.slice(0, 500)]);
check("and on the Orc Warrior's", rated(so, orc).length > 1 && dia(so).length === rated(so, orc).length, [rated(so, orc).length, dia(so).length]);
check("no sheet was closed for it", sa.element === was[0] && so.element === was[1] && was.every(e => e.isConnected));

console.log("--- 3. Smite's AP chip");
target(orc); av.token.object.control();
const chips = () => rows(sa).find(r => r.dataset.itemId === smite.id).querySelectorAll("button.ps2-st");
chips()[0].click(); await pause(300);
const w = openWindows("RollWindow")[0];
check("the chip opens Smite's roll window", /^Smite/.test(words(w?.element.querySelector(".window-content"))) && w.inp.name === "Smite", words(w?.element).slice(0, 200));
const ap2 = w?.st.ap; await w?.close(); await pause(50);
chips()[1].click(); await pause(300); const w3 = openWindows("RollWindow")[0];
check("each of Smite's two chips opens the window at its own cost: 2 AP, 3 AP", ap2 === 2 && w3?.st.ap === 3, `the 2 AP chip: ${ap2} AP, the 3 AP chip: ${w3?.st.ap} AP`); await w3?.close();
needsEyes("the chip is easy to hit");
done();
