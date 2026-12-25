// foundry/tested-by-code.md, n986-weapon-line (v0.0.986): "One Roll: in hand, thrown or Fists on the Weapon line".
import { check, needsEyes, done } from "./_kit.mjs";
import { winKit, buttonsOf } from "./_d-window.mjs";
import { aim, actionOf, arm } from "./_kit-chain.mjs";
const K = await winKit();
const syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"), ba = actionOf(syl, "Basic Attack");
const fight = K.combat(syl, orc);
const dirk = syl.itemTypes.weapon.find(w => w.name === "Dirk");
const setup = async squares => { for (const c of fight.combatants) await c.setFlag("twod12", "ap", 3); K.stage([syl, 0, 0], [orc, squares, 0]); for (const w of syl.itemTypes.weapon) await w.update({ "system.wielded": w === dirk, "system.dropped": false, "system.hand": "" }); aim(syl, orc); };
const way = (w, label) => buttonsOf(K.winHtml(w)).find(b => b.dataset.act === "use" && b.words === label);
const read = w => { const h = K.winHtml(w), t = K.text(h); return { uses: buttonsOf(h).filter(b => b.dataset.act === "use").map(b => `${b.words}${/aria-pressed="true"/.test(b.tag) ? "*" : ""}${b.disabled ? " off" : ""}`).join(" | "), rolls: K.rollButtons(w).map(b => b.words).join(" | "), t }; };

await setup(1);
const seen = [];
const r = await K.useWin(syl, ba, (w, n) => { seen.push(read(w)); w.st.forceTier = 2; if (n < 3) K.press(w, way(w, n === 1 ? "Dirk, thrown" : "Fists")); else K.press(w, K.rollButtons(w)[0]); });
check("it opens on the Dirk, with the three ways and one Roll", seen[0]?.uses === "Dirk* | Dirk, thrown | Fists" && seen[0].rolls === "Roll", seen[0]);
check("thrown: [Ranged], its Range, 1 less on Tiers 2 and 3, Doomed next to an enemy, and it says the Dirk leaves the hand", /Ranged/.test(seen[1]?.t) && /Distance: Thrown 4 \/ 8 \/ 12/.test(seen[1].t) && /1d4!\+2/.test(seen[0].t) && /1d4!\+1/.test(seen[1].t) && /3d12|Doomed/.test(seen[1].t) && /leaves your hand/.test(seen[1].t), seen[1]);
check("Fists: their own Tiers, 1 Bane with only the off hand free", seen[2]?.uses === "Dirk | Dirk, thrown | Fists*" && /Bl/.test(seen[2].t) && /▼1/.test(seen[2].t), seen[2]);
const msg = r.msgs.find(m => m.flags.twod12?.cc);
check("nothing was rolled before Roll: one card", r.msgs.filter(m => m.flags.twod12?.cc).length === 1 && r.windows.length === 3, r.windows.length);
check("the attack is the Fists', and she keeps the Dirk", syl.items.get(msg?.flags.twod12.action.weaponId)?.name === "Fists" && msg.flags.twod12.cc.weapon.name === "Fists" && dirk.system.wielded, msg?.flags.twod12.action.weaponId);

await setup(1);
const th = await K.useWin(syl, ba, (w, n) => { w.st.forceTier = 2; K.press(w, n === 1 ? way(w, "Dirk, thrown") : K.rollButtons(w)[0]); });
check("thrown and rolled: the Dirk left her hand", th.msgs.find(m => m.flags.twod12?.cc)?.flags.twod12.action.thrown === true && !dirk.system.wielded, dirk.system.wielded);

await setup(6); let far; await K.useWin(syl, ba, w => { far = read(w); });
check("6 squares away: it opens on thrown, the others struck with the reason", far.uses === "Dirk off | Dirk, thrown* | Fists off" && /Dirk, Fists: Orc Warrior out of range \(1\)/.test(far.t), far);

await setup(1); await arm(K, syl, "Buckler", "off"); let two;
const d = await K.useWin(syl, ba, (w, n) => { if (n === 1) K.press(w, buttonsOf(K.winHtml(w)).find(b => b.dataset.act === "thr" && b.dataset.t === "throw")); else { two = read(w); w.st.forceTier = 2; K.press(w, K.rollButtons(w)[0]); } });
check("two held weapons: no Fists, a Roll each, the Dirk's says thrown by its column's toggle, and it is thrown", two?.uses === "" && two.rolls === "Roll · Dirk (thrown) | Roll · Buckler" && d.msgs.find(m => m.flags.twod12?.cc)?.flags.twod12.action.thrown === true, two);
await setup(1); await arm(K, syl, "Buckler", "off"); let back;
await K.useWin(syl, ba, (w, n) => { const b = t => buttonsOf(K.winHtml(w)).find(x => x.dataset.act === "thr" && x.dataset.t === t); if (n === 1) K.press(w, b("throw")); else if (n === 2) K.press(w, b("hand")); else back = read(w); });
check("and back in hand", back?.rolls === "Roll · Dirk | Roll · Buckler", back);

const tob = K.actor("Tobin (level 1)");   // someone else: Sylwen made her 3 Strikes
K.stage([tob, 0, 0], [orc, 1, 0]); for (const w of tob.itemTypes.weapon) await w.update({ "system.wielded": w.name === "Dirk", "system.hand": "" }); aim(tob, orc);
const q = await K.useWin(tob, actionOf(tob, "Basic Attack"), null, { skipDialog: true });
check("Skip roll dialog: the held weapon, as before", q.windows.length === 0 && tob.items.get(q.msgs.find(m => m.flags.twod12?.cc)?.flags.twod12.action.weaponId)?.name === "Dirk", q.windows.map(w => w.html).map(K.text));
needsEyes("That the window stays where it was when a use is chosen.");
done();
