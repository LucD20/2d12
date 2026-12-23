// foundry/to-test.md, n915-save-window (v0.0.915): "A Save Action's roll window, shorter". (Do / Expect: see foundry/to-test.md.)
// The real roll window's HTML (_d-window.mjs), its groups opened, its buttons pressed through its own click handler.
import { check, note, done } from "./_kit.mjs";
import { winKit, buttonsOf } from "./_d-window.mjs";
import { aim, actionOf } from "./_kit-chain.mjs";
const K = await winKit();
const RD = await K.mod("rolldlg");
const ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
K.stage([ka, 0, 0], [orc, 1, 0]); K.combat(ka, orc); aim(ka, orc);
const btn = (w, f) => buttonsOf(K.winHtml(w)).find(f), nlBtn = w => btn(w, b => b.dataset.act === "chip" && b.dataset.id === "syn:nl");
const nlLine = w => /<div class="rd-line [^"]*"><button[^>]*data-id="syn:nl"[\s\S]*?<\/button>/.exec(K.winHtml(w))?.[0] ?? "";
const save = w => RD.theirSave(w.inp, w.st, orc.uuid), snap = w => ({ html: K.winHtml(w), text: K.text(K.winHtml(w)), titles: K.ledger(w).map(g => g.title), save: save(w), nl: nlLine(w), dc: w.inp.save?.dc });
let off, bane, on;
await K.useWin(ka, actionOf(ka, "Blood Bloom"), w => {
  for (const t of ["Your side", "Their Saves", "The damage"]) K.press(w, btn(w, b => b.dataset.act === "grp" && b.words.startsWith(t)));   // the three groups, opened by their headings
  off = snap(w);
  RD.addManual(w.st, "shared", "bane"); RD.addManual(w.st, "shared", "boon"); RD.addManual(w.st, "shared", "bane"); bane = snap(w);
  RD.removeManual(w.st, "shared", "bane"); RD.removeManual(w.st, "shared", "boon");
  K.press(w, nlBtn(w)); on = snap(w);
});
check('Blood Bloom\'s window has "Your side", "Their Saves" and "The damage", open', ["Your side", "Their Saves", "The damage"].every(t => off.titles.includes(t) && new RegExp(`aria-expanded="true"[^>]*>(?:(?!</button>)[\\s\\S])*<b>${t}</b>`).test(off.html)), off.titles);
const FILL = /Boons don.t count|1 Boon on every Save|each Bane:|each rolls/i;
check('no "Boons don\'t count; each Bane: 1 Boon on every Save" and no "each rolls ... against ...", words and tooltips (also with a Bane, with Nonlethal)', [off, bane, on].every(x => !FILL.test(x.html)), off.text);
const pow = ka.system.powerMod, inst = orc.system.attributes.instinct;
check(`the numbers: the Save DC is 11 + her Power Modifier (${11 + pow}), the orc's Save its Instinct (+${inst})`, off.dc === 11 + pow && off.text.includes(`Instinct Save · DC ${11 + pow}`) && off.text.includes(`Instinct +${inst} vs DC ${11 + pow}`) && off.save.mod === inst && !off.save.boons && !off.save.banes, [off.dc, off.save]);
check(`the numbers: 2d4! + ${pow}, 1d4! + ${pow} and ${pow} Fi on the three Tiers`, new RegExp(`Tier 1 Vigor 2d4! \\+ ${pow} Fi Tier 2 Vigor 1d4! \\+ ${pow} Fi Tier 3 Vigor ${pow} Fi`).test(off.text), off.text);
check("the numbers: her Banes left over still turn into Boons on the Save (2 Banes, 1 Boon: 1), her Boons into nothing", bane.save.boons === 1 && bane.save.banes === 0, bane.save);
check("the numbers: Nonlethal is 1 Boon on each Save", on.save.boons === 1 && /▲1 each Save/.test(K.text(on.nl)), on.save);
note('"The same as before" is checked against the rules (Save DC 11 + Modifier, a Bane left over is a Boon on the Saves, Nonlethal 1 Boon), not against v0.0.914 itself.');

let bOff, bOn;
await K.useWin(ka, actionOf(ka, "Basic Attack"), w => { K.foldsOpen(w); bOff = snap(w); K.press(w, nlBtn(w)); bOn = snap(w); });
for (const [n, a, b] of [["Blood Bloom", off, on], ["Basic Attack", bOff, bOn]])
  check(`${n}: Nonlethal has no "your choice", off or on`, /Nonlethal/.test(a.nl) && /aria-pressed="false"/.test(a.nl) && /aria-pressed="true"/.test(b.nl) && !/your choice/i.test(a.nl + b.nl), [a.nl, b.nl]);
check("(the words are still there for a paid choice, so the check above can see them)", /your choice/.test(RD.lineHtml({ id: "syn:reload", state: "choice", amount: "", cls: "", name: "Reload", where: "", lasts: "", text: "" })));
done();
