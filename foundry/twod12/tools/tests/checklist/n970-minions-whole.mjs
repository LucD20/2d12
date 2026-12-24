// foundry/tested-by-code.md, n970-minions-whole (v0.0.970): every Minion counts its whole CV in the Encounter Score.
import { kit, check, done, src } from "./_kit.mjs";
const K = await kit();
const { buildEncounterSummary } = await K.mod("encounterbuilder"), { encounterScore } = await K.mod("roundrules"), { FIGHT_COUNTS } = await K.mod("npcbuildertab");
const cv = K.actor("Goblin Sneak").system.cv, of = qty => buildEncounterSummary([{ cv, minion: true, qty }], 4).score;
check("8 Goblin Sneaks: 20, Easy", of(8).score === 20 && of(8).band === "Easy", JSON.stringify(of(8)));
check("12: 44, Normal", of(12).score === 44 && of(12).band === "Normal", JSON.stringify(of(12)));
check("no note about half-price Minions", !/half-price/i.test(src("module/encounterbuilder.mjs")));
check("the NPC Builder's fights of Minions read the same score", FIGHT_COUNTS.minion.includes(8) && encounterScore(Array(8).fill(cv), 4).score === 20);
check("a fight with one Minion a PC is as before (3 Standards and 4 Minions: 66)", encounterScore([100, 100, 100, 30, 30, 30, 30], 4).score === 66, encounterScore([100, 100, 100, 30, 30, 30, 30], 4).score);
done();
