// foundry/tested-by-code.md, breaking-point (v0.1.58; the heart: v0.1.77; the words: v0.1.80): the first time Bloodied or Strained.
// Do: Hit Durgan with an attack that takes his Vigor to 0. Expect: One line says this is a Breaking Point and offers Prone. Clicked twice, he is Prone, once. The heart on his sheet breaks.
// Do: Heal him to full and take his Vigor to 0 again. Expect: No second line in this fight. The heart stayed broken while his Vigor was full.
// Do: Heal him to full and end the encounter. Expect: The heart is whole again.
import { check, needsEyes, done } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world(), { K, $$, text } = B;
const S = await K.mod("healthshape"), CD = await K.mod("ccdamage"), BH = await K.mod("byhand"), AS = await K.mod("actor-sheets");
(await K.mod("states")).registerStateHooks();
{ const up = K.MiniActor.prototype.update; K.MiniActor.prototype.update = async function (ch = {}, o = {}) { return up.call(this, foundry.utils.expandObject(ch), o); }; }   // a change reaches its hooks as an object, not as paths, as in Foundry
const dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), td = K.place(dur, 5, 5), to = K.place(orc, 6, 5);
const fight = await B.fight([[orc, 20], [dur, 10]]);
let from = 0;
const lines = () => K.messages.slice(from).filter(m => /Breaking Point/.test(m.content));
const attack = { actor: orc, title: "Basic Attack", originUuid: to.uuid, strike: true, save: false, traits: ["arms", "melee", "strike", "weapon"], targets: [{ uuid: td.uuid, name: "Durgan", tier: 2, g: 0 }] };
const hit = async n => { await CD.postCcDamage({ ...attack, groups: [{ tier: 2, comps: [{ pool: "B", sub: "Sl", total: n, formula: String(n) }] }] }); await B.pause(300); };
const whole = async () => { await dur.update({ "system.damage": { bodyLethal: 0, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 } }); await B.pause(200); };
/** Which symbols of his sheet's bars are in two halves ("v": the heart), from what the sheet writes on its element. */
const broken = () => {
  const said = /data-h="([^"]*)"/.exec(S.healthHtml("sheet", S.healthOfSys(dur.system)))[1].split(" ").map(Number), keys = ["v", "vm", "g", "gm", "r", "rm", "nl", "bv", "br"];
  const drawing = S.shapeSvg("sheet", 300, Object.fromEntries(keys.map((k, i) => [k, said[i]])), { art: S.HEALTH_ART.modern }).inner;
  return ["v", "r", "g"].filter(k => new RegExp(`id="hs\\d+b${k}a"`).test(drawing)).join();
};

check("before it: no symbol broken", broken() === "", broken());
await hit(dur.system.bdt + 3);
const said = document.createElement("div"); said.innerHTML = lines()[0]?.content ?? "";
check("the attack took his Vigor to 0", dur.system.vigorLeft === 0 && dur.system.bloodied && !dur.system.atZero, dur.system.damage);
check("one line says it is a Breaking Point and offers Prone alone", lines().length === 1 && /Durgan is Bloodied for the first time: a Breaking Point/.test(text(said)) && $$('[data-twod12="byHand"]', said).map(text).join() === "Prone", [lines().length, text(said)]);
check("Prone doesn't come by itself", !dur.statuses.has("prone"), [...dur.statuses]);
check("the heart on his sheet is broken, the others whole", broken() === "v", broken());
const msg = lines()[0], job = BH.jobsOf(msg)[0], prone = () => [...dur.effects].filter(e => e.statuses?.has("prone")).length;
let given = 0; for (const h of ["createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) Hooks.on(h, e => { if (e.statuses?.has?.("prone")) given++; });
await Promise.all([BH.giveJob(msg, job.id), BH.giveJob(msg, job.id)]); await BH.giveJob(msg, job.id); await B.pause(100);
check("clicked twice at once, then again: Prone, once, given a single time", prone() === 1 && given === 1, [prone(), given]);
BH.renderJobs(msg, said);
check("the line then shows a check in place of the chip", !$$('[data-twod12="byHand"]', said).length && $$(".fa-check", said).length === 1, said.innerHTML.slice(0, 400));

await whole();
check("healed to full: the heart is still broken", dur.system.vigorLeft === dur.system.bdt && broken() === "v", [dur.system.vigorLeft, broken()]);
from = K.messages.length; await hit(dur.system.bdt + 3);
check("Vigor at 0 again: Bloodied, and no second line", dur.system.bloodied && lines().length === 0, lines().map(m => m.content.slice(0, 200)));
await whole();
const asked = []; dur.sheet = { rendered: true, render(o) { asked.push(o); return this; } }; AS.registerSheetHooks();
await fight.delete(); await B.pause(300);
check("the encounter over: the heart is whole again", !game.combat && broken() === "", [!!game.combat, broken()]);
check("an open sheet is drawn again as the encounter ends", asked.length > 0, asked.length);
needsEyes("The heart's two halves on the real sheet.");
done();
