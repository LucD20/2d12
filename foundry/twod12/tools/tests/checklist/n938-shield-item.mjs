// foundry/to-test.md, n938-shield-item (v0.0.938): "Raise Shield is an Item bonus".
// Do: Have Durgan (level 1) use Raise Shield, then hover or open his Armor Defense on the sheet.  Expect: It is higher by his shield's value.
// Do: Open the Raised Shield Effect.  Expect: It reads "+1 bonus to Armor Defense (Item), times its value".
import { table, fight, use, arm, sheetOf, check, needsEyes, note, done } from "./_b-table.mjs";
const K = await table();
const SB = await K.mod("statbreak"), P = await K.mod("pcsheet"), FS = await K.mod("fxsheet"), D = await K.mod("defense");
const dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"); K.place(dur, 0, 0); K.place(orc, 1, 0);
await fight(K, [dur, orc]);
const sheet = await sheetOf(K, dur), box = async () => (await P.pcModel(sheet, {})).defs.main.find(x => x.label === "AD"), pop = () => K.text(SB.statBreakdownPopHtml(SB.statBreakdowns(dur).ad)).replace(/\s+/g, " ");
// the compendium's Durgan holds an Arming Sword and owns no shield: the Do needs one first
if (!dur.itemTypes.weapon.some(w => w.system.traits.has("shield"))) {
  const none = await use(K, dur, K.own(dur, "Raise Shield", "action"), { tier: 2 });
  check("without a shield Raise Shield is refused", !none.msgs.length && !dur.effects.length && K.notes.some(n => /no shield in hand/.test(n.text)), K.notes);
  note("the compendium's Durgan (level 1) owns no shield (Arming Sword only): the test's Do needs \"give him a Round Shield from the compendium, in his off hand\" first.");
}
const { weapon: shield } = await arm(K, dur, "Round Shield", "off");
const before = await box(), was = SB.statBreakdowns(dur).ad.total, value = shield.system.shieldValue;
const r = await use(K, dur, K.own(dur, "Raise Shield", "action"), { tier: 2 });
const fx = [...dur.effects].find(e => e.name.startsWith("Raised Shield")), after = await box();
check("Raise Shield used (its card posted) puts Raised Shield on him", r.msgs.length === 1 && !!fx, { msgs: r.msgs.length, fx: [...dur.effects].map(e => e.name) });
check(`his Armor Defense on the sheet is higher by his shield's value (${value})`, value >= 1 && after.value === before.value + value && after.value === was + value && after.cls === "up", { before, after });
check("its breakdown (a click on it) says so: Raised Shield +1 and the new total", pop().includes(`+${value}`) && /Raised Shield/.test(pop()) && pop().endsWith(`Total ${was + value}`), pop());
check("an attack against his AD meets it", D.computeDC(K.own(orc, "Basic Attack", "action"), dur, "", { kind: "weapon", mod: 0 }).dc === was + value, D.computeDC(K.own(orc, "Basic Attack", "action"), dur, "", { kind: "weapon", mod: 0 }));
// the Effect opened (fxapplied.mjs openApplied draws the applied effect's own settings, flags.twod12.source, with fxsheet.mjs fxTabHtml)
const s = fx.flags.twod12.source, opened = html => [...html.matchAll(/<div class="fl-rs"[\s\S]*?<p>([\s\S]*?)<\/p>/g)].map(m => K.text(m[1]).replace(/\s+/g, " "));
const rules = opened(FS.fxTabHtml({ host: "effect", name: "Raised Shield", rules: s.rules, ends: s.ends, ifAppliedAgain: s.ifAppliedAgain, hover: s.hoverText, applied: { spent: [] }, valuedHost: s.hasValue }));
check('opened, the Effect\'s rule reads "+1 bonus to Armor Defense (Item), times its value"', rules.length === 1 && rules[0].replace(/\.$/, "") === "+1 bonus to Armor Defense (Item), times its value", rules);
const comp = K.item("Raised Shield", "effects").system;
check("and so does the compendium's", opened(FS.fxTabHtml({ host: "effect", name: "Raised Shield", rules: comp.toObject().rules, ends: comp.ends, hover: comp.hoverText, valuedHost: true }))[0]?.startsWith("+1 bonus to Armor Defense (Item)"));
needsEyes("The Armor Defense box and its breakdown open on the sheet, and the Raised Shield Effect's window (their words are checked).");
done();
