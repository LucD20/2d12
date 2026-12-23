// foundry/to-test.md, n938-climbing (v0.0.938): "Climbing makes Actions Doomed".
// Setup: In a combat, choose Climb as the movement of Sylwen (level 1)'s token (Token HUD).
// Do: Open Basic Attack's roll window on an Orc Warrior.  Expect: It shows "Climbing (Doomed)", on.
// Do: Open the Climb Action's roll window.  Expect: It has no such chip.
// Do: Drop the Climb Feature on her and open Basic Attack's window again.  Expect: The chip is gone.
// Do: Remove the Feature, set her movement back to Walk and open Basic Attack's window.  Expect: No such chip.
import { table, fight, aim, use, check, needsEyes, note, done } from "./_b-table.mjs";
const K = await table();
const G = await K.mod("grants"), RD = await K.mod("rolldlg");
const syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"), tok = K.place(syl, 0, 0); K.place(orc, 4, 0);
await fight(K, [syl, orc]);
aim(syl, orc);
const climb = r => (r.inp?.chips ?? []).filter(c => c.label === "Climbing (Doomed)"), open = n => use(K, syl, K.own(syl, n, "action"), { tier: null, state: st => { (st.fold ??= {})["g:roll"] = true; } });   // the real useAction up to its window, "The roll" unfolded; the window is closed
const state = r => RD.creatureCalc(r.inp, r.st, r.inp.creatures?.[0]?.uuid).state;
tok.movementAction = "climb";   // what Foundry's Token HUD writes
let r = await open("Basic Attack");
check('climbing: Basic Attack\'s window shows "Climbing (Doomed)", on', r.windows === 1 && climb(r).length === 1 && climb(r)[0].start === "on" && RD.chipOn(climb(r)[0], r.st), climb(r));
check("it is on the window as drawn, and the roll against the orc is Doomed", r.html.includes("Climbing (Doomed)") && r.lines.some(l => l.name === "Climbing (Doomed)" && l.state === "on") && state(r) === "doomed", { state: state(r), lines: r.lines.map(l => `${l.name}:${l.state}`) });
{ const folded = K.text(RD.dialogHtml(r.inp, { ...r.st, fold: {} })).replace(/\s+/g, " ");
  check('with "The roll" folded (how the window opens the first time) its line says Doomed', /The roll · Doomed/.test(folded) && !folded.includes("Climbing"), folded.slice(-260));
  note('the window opens with "The roll" folded: it reads "The roll · Doomed", and names "Climbing (Doomed)" once that line is opened.'); }
r = await open("Climb");
check("the Climb Action's window has no such chip", r.windows === 1 && !climb(r).length && !r.html.includes("Climbing (Doomed)"), climb(r));
await G.handleDrop(syl, K.item("Climb", "features"));
const feat = K.own(syl, "Climb", "feature");
check("the Climb Feature is on her", !!feat);
r = await open("Basic Attack");
check("with the Feature, still climbing: the chip is gone, the roll isn't Doomed", r.windows === 1 && tok.movementAction === "climb" && !climb(r).length && state(r) !== "doomed", climb(r));
await feat.delete();
r = await open("Basic Attack");
check("the Feature removed, still climbing: the chip is back (so the next step's Walk is what takes it away)", climb(r).length === 1, climb(r));
tok.movementAction = "walk";
r = await open("Basic Attack");
check("back to Walk: no such chip", r.windows === 1 && !climb(r).length && state(r) !== "doomed", climb(r));
needsEyes("Climb picked in the Token HUD's movement choice, and the chip's look in the roll window (what it says and does is checked).");
done();
