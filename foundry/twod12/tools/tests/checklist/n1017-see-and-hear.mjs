// foundry/tested-by-code.md, n1017-see-and-hear (v0.1.7): "[Visual] and [Auditory] refuse who can't see or hear you".
import { mapKit, aim, use, check, needsEyes, done } from "./_a-map.mjs";
const K = await mapKit();
const SN = await K.mod("senses"), TR = await K.mod("traitreach"), MO = await K.mod("moment");
const tob = K.actor("Tobin (level 1)"), syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"), wolf = K.actor("Wolf");
K.place(tob, 3, 5); K.place(syl, 3, 6); K.place(orc, 5, 5); K.place(gob, 5, 6); K.place(wolf, 9, 9);
for (const a of [orc, gob, wolf]) a.token.disposition = -1;
for (const a of [tob, syl]) a.token.disposition = 1;
await K.combat(tob, syl, orc, gob, wolf);
const T = a => a.token.object, own = (a, n) => K.own(a, n, "action"), told = [];
for (const k of ["warn", "info"]) { const f = ui.notifications[k]; ui.notifications[k] = m => { told.push(String(m)); return f?.call(ui.notifications, m); }; }
const traitsOf = r => r?.inp?.versions?.[0]?.traits ?? [];
const heard = re => told.some(t => re.test(t));
const asked = []; let answer = "auditory";
globalThis.__twod12Pick = o => { const opts = o.model().sections[0]?.rows[0].opts; if (!opts) return true; asked.push(opts); if (answer === null) return null; o.pick("one", answer); return o.result(); };
const go = async (a, n, targets, o = {}) => { told.length = 0; asked.length = 0; aim(a, ...targets); return use(K, a, own(a, n), { tier: 1, ...o }); };

// ---- hearing
check("Deafened: hears nothing, whatever its sheet says", SN.hearingRange(orc) === 10 && SN.hears(T(orc), T(tob)));
await K.give(orc, "Deafened");
check("... Hearing 0", SN.hearingRange(orc) === 0 && !SN.hears(T(orc), T(tob)) && !SN.noiseReaches(T(orc), T(tob)));
check("a Deafened creature still sees in the light", SN.perceive(T(orc), T(tob)).level === "clear");

// ---- one target
let r = await go(tob, "Demoralize", [orc]);
check("Demoralize on a Deafened orc: only the look is left, so nothing is asked", !asked.length && !!r?.inp && traitsOf(r).some(t => t.key === "visual"), { asked, told, tr: traitsOf(r) });
r = await go(tob, "Demoralize", [gob]);
check("on a goblin that sees and hears: asked once, the answer is the use's trait", asked.length === 1 && asked[0].every(o => !o.off) && traitsOf(r).some(t => t.key === "auditory") && !traitsOf(r).some(t => t.key === "visual"), { asked, tr: traitsOf(r) });
answer = null; let n = K.messages.length; r = await go(tob, "Demoralize", [gob]);
check("closed: the Action isn't used", K.messages.length === n); answer = "auditory";
await K.give(orc, "Blinded");
n = K.messages.length; await go(tob, "Demoralize", [orc]);
check("Blinded and Deafened: refused, and it says why", K.messages.length === n && heard(/can neither see nor hear/), told);

// ---- several targets: the one it doesn't reach is left out
const sees = await TR.splitReach(["auditory"], T(tob), [T(orc), T(gob)]);
check("[Auditory] on both: the goblin only", sees.ok.length === 1 && sees.ok[0].name === T(gob).name && /can't hear/.test(sees.why[0]), sees.why);
const look = await TR.splitReach(["visual"], T(tob), [T(orc), T(gob)]);
check("[Visual] on both: the goblin only", look.ok.length === 1 && /can't see/.test(look.why[0]), look.why);
check("other Actions ask nothing", (await TR.splitReach(["melee"], T(tob), [T(orc)])).ok.length === 1);

// ---- unsensed to the target: the noise still reaches it, a look doesn't
await tob.setFlag("twod12", "hide", { [gob.token.id]: "unsensed" });
check("a goblin Tobin is Unsensed to: hears an [Auditory] Action, doesn't see a [Visual] one", (await TR.reachWhy(["auditory"], T(tob), T(gob))) === "" && /can't see/.test(await TR.reachWhy(["visual"], T(tob), T(gob))));
await tob.unsetFlag("twod12", "hide");

// ---- the two cards that choose
check("Demoralize asks about its target, Point Out about the allies; no other Basic Action chooses", TR.traitChoiceOf(own(tob, "Demoralize").system)?.forAllies === false && TR.traitChoiceOf(own(tob, "Point Out").system)?.forAllies === true && !TR.traitChoiceOf(own(tob, "Rouse").system) && !TR.traitChoiceOf(own(tob, "Feint").system));
await K.give(syl, "Deafened");
r = await go(tob, "Point Out", [orc]);
check("Point Out at an orc that is Blinded and Deafened, with Sylwen Deafened: allowed, by a gesture", !!r?.inp && !asked.length && traitsOf(r).some(t => t.key === "visual"), { told, asked, tr: traitsOf(r) });

n = K.messages.length; r = await go(tob, "Rouse", [syl]);
check("Rouse on a Deafened ally: refused", K.messages.length === n && !r?.inp && heard(/can't hear/), told);
canvas.grid.isSquare = false;   // an Area with no square grid isn't placed: it takes the creatures aimed at
await go(wolf, "Howl", [tob, syl]);
check("an Area too: the Wolf's Howl leaves Sylwen out, and says so", heard(/Not affected: .*Sylwen.* can't hear/) && ![...game.user.targets].some(t => t.actor === syl) && [...game.user.targets].some(t => t.actor === tob), { told, t: [...game.user.targets].map(t => t.name) });
canvas.grid.isSquare = true;

// ---- Slip Away while Prone
const slip = own(syl, "Slip Away"), C = await K.mod("combat");
await C.setAP(C.combatantOf(syl), 3, "edited");
check("Slip Away: usable on her feet", (await MO.blockedWhy(syl, slip)) === "", await MO.blockedWhy(syl, slip));
await K.give(syl, "Prone");
check("... not while Prone", (await MO.blockedWhy(syl, slip)) === "Prone: can't Evade", await MO.blockedWhy(syl, slip));
const other = own(syl, "Snap Shot");
if (other) check("Snap Shot (its Evade is a Setup) still is", (await MO.blockedWhy(syl, other)) === "", await MO.blockedWhy(syl, other));
needsEyes("the question before Demoralize and Point Out, and the ripple gone for a Deafened creature");
done();
