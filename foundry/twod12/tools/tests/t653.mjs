// Run with: node tools/tests/run.mjs (or node tools/tests/t653.mjs)
// v0.0.974 (Lucas: "Woven should have a mark on your token AND in the situational tab, so you know you are holding it and people know it as well"):
// who holds a [Woven] spell, the seal on the caster's token for everyone, the Situational tab's row, and End it (sustain.mjs, mark.mjs, hud.mjs).
import { rag, check, done } from "./checklist/_witch2.mjs";
import fs from "node:fs";
const src = f => fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const K = await rag(), SU = await K.mod("sustain"), MK = await K.mod("mark"), FX = await K.mod("effects");
const t = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior"), wolf = K.actor("Wolf");
[[t, 0, 0], [orc, 3, 0], [wolf, 5, 0]].forEach(x => K.place(...x));
const fight = K.combat(t, orc, wolf), cb = [...fight.combatants].find(c => c.actor === t);
const cause = (traits, actionName) => ({ originUuid: t.uuid, actionName, traits, tier: 2 });
const give = (who, name, c) => FX.createEffect(who, K.item(name, "effects"), { actorUuid: t.uuid, round: 1, turn: 0, cause: c });
const seals = () => { const m = MK.readQuarryMarks(); return [...m].flatMap(([u, l]) => l.filter(x => x.kind === "woven").map(x => [u, x.src])); };
const tokOf = a => [...globalThis.canvas.scene.tokens].find(d => d.actor === a)?.uuid;

console.log("--- 1. who holds it");
const W = ["spell", "woven"];
check("the caster, read from the cause's traits", SU.wovenBy({ cause: { originUuid: "a", traits: W } }) === "a" && SU.wovenBy({ zone: { originUuid: "z", cause: { traits: W } } }) === "z");
check("no [Woven] trait, or no flags: nobody", !SU.wovenBy({ cause: { originUuid: "a", traits: ["spell", "sustained"] } }) && !SU.wovenBy(undefined));
check("nothing held: no row, no seal", !SU.wovenOf(t, fight).length && !seals().length);

console.log("--- 2. Borrowed Pace on the orc");
await give(orc, "Borrowed Pace", cause(W, "Borrowed Pace"));
await give(t, "Borrowed Pace (Pace)", cause(W, "Borrowed Pace"));
const g = SU.wovenOf(t, fight);
check("one row: the spell, the creature it is held on, the rounds left", g.length === 1 && g[0].name === "Borrowed Pace" && g[0].on.length === 1 && g[0].left === 2 && g[0].docs.length === 2, g.map(x => [x.name, x.on, x.left, x.docs.length]));
check("the orc holds nothing", !SU.wovenOf(orc, fight).length);
check("one seal, on Tirza's token, with the spell's picture", seals().length === 1 && seals()[0][0] === tokOf(t) && !!seals()[0][1], seals());
const gm = game.user; const real = gm.isGM;
try { Object.defineProperty(gm, "isGM", { value: false, configurable: true, writable: true }); check("a player sees it too", seals().length === 1); } finally { Object.defineProperty(gm, "isGM", { value: real, configurable: true, writable: true }); }

console.log("--- 3. End it");
const turns = [...(fight.turns ?? fight.combatants)];
fight.started = true; fight.turn = turns.findIndex(c => c !== cb);
check("not on another creature's turn", !SU.canEndHeld(fight, cb));
const r1 = SU.wovenRows(t, fight, cb);
check("the row then: its words, no button", r1.length === 1 && /^Held on Orc Warrior.* · 2 rounds left$/.test(r1[0].text) && !r1[0].btns.length, r1);
await SU.wovenEnd(t, "Borrowed Pace");
check("a press then ends nothing", SU.wovenOf(t, fight).length === 1);
fight.turn = turns.indexOf(cb);
check("on its own turn, and outside a fight", SU.canEndHeld(fight, cb) && SU.canEndHeld(null, null));
const html = (await K.mod("hudview")).rightHtml({ view: "sit", extras: SU.wovenRows(t, fight, cb) });
check("the Situational tab shows it, with End it", html.includes("Borrowed Pace") && html.includes("Woven") && html.includes('data-hud="woven"') && html.includes("End it"), html);
await SU.wovenEnd(t, "Borrowed Pace");
check("the spell ends on both creatures, and the seal goes", !SU.wovenOf(t, fight).length && ![...orc.effects].some(e => e.name.startsWith("Borrowed Pace")) && !seals().length);

console.log("--- 4. the HUD and the redraws");
const hud = src("module/hud.mjs");
check("the HUD draws the rows and answers the button", /extras\.push\(\.\.\.\(await import\("\.\/sustain\.mjs"\)\)\.wovenRows\(/.test(hud) && /kind === "woven"/.test(hud));
check("the seal is redrawn when such an Effect comes or goes", /isHexEffect\(effect\.flags\?\.\[F\]\) \|\| wovenBy\(/.test(src("module/mark.mjs")));
done();
