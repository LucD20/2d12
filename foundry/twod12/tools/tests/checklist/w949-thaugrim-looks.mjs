// foundry/to-test.md, w949-thaugrim-looks (v0.0.949): "What code can't see: Shove and Trip's buttons, the Dying window".
// Do: When Thaugrim (level 1), with Brutish Grip and both hands full, uses Shove or Trip.
// Expect: The dialog's Body and Signature buttons fit and read well.
// Do: When he is Dying and takes the same damage to both pools.
// Expect: The window asks "which Check" on his player's screen, with the question above its buttons.
// On the whole system started (_x-d.mjs): the roll windows' buttons, and the Down window that a real hit on both pools opens. How they fit is a screen's.
import { bench, check, needsEyes, done } from "./_x-d.mjs";
const T = await bench(), K = T.K, DM = await K.mod("damage");
const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior");
await T.fight([th, 2, 2], [orc, 3, 2]); T.aim(th, orc);
const held = th.itemTypes.weapon.filter(w => w.system.wielded), bars = {};
check("(he has Brutish Grip, and his Mattock is held in both hands)", !!K.own(th, "Brutish Grip", "feature") && held.length === 1 && /Mattock/.test(held[0].name) && Number(held[0].system.hands) === 2, held.map(w => [w.name, w.system.hands]));
for (const n of ["Shove", "Trip"]) await T.use(th, n, async w => { bars[n] = [...w.element.querySelectorAll('.rd-bar button[data-act="roll"]')].map(b => ({ words: b.textContent, off: b.disabled })); await w.close(); });
for (const n of ["Shove", "Trip"]) check(`${n}'s window has a Body button and a Signature button, both on`, ["Roll · Body +2", "Roll · Signature vs. Body +2"].every(x => bars[n]?.some(b => b.words === x && !b.off)), bars[n]);

const hit = (v, r) => DM.applyToActor(th, { B: { l: v, n: 0 }, M: { l: r, n: 0 } }, { from: { uuid: orc.uuid } });
hit(60, 0); await T.until(() => T.win("Down"), 2500); await T.press(T.button("Keep fighting", T.win("Down")?.element), undefined, 300);
check("(he is Dying and keeps fighting)", th.statuses.has("dying") && !th.statuses.has("unconscious"), [...th.statuses]);
hit(3, 3); await T.until(() => T.win("Down"), 2500);
const el = T.win("Down")?.element ?? null, q = el?.querySelector(".kf-q"), btns = [...(el?.querySelectorAll("button[data-k]") ?? [])], html = el?.innerHTML ?? "";
check('the same damage to both pools: a window asks "Which Check do you make?"', /3 Vigor and 3 Resolve damage\. Which Check do you make\?/.test(q?.textContent) && btns.map(b => b.textContent).join() === "Body Check,Mind Check", html.slice(-900));
check("the question comes before its buttons", html.indexOf('class="kf-q"') > 0 && html.indexOf('class="kf-q"') < html.indexOf("Body Check</button>"), html.slice(-900));
needsEyes("Whether the four buttons of Trip fit in the window, and the Down window on his player's own screen.");
done(); process.exit();
