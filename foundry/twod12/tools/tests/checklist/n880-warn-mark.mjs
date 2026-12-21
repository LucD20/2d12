// foundry/to-test.md, n880-warn-mark (v0.0.880): "A card used against its Requirement shows a ⚠".
// Do: When Aveline (level 1) uses Raven's Beak (the Mattock) against an Orc Warrior that isn't Prone.
// Expect: The roll window warns; the chat card has a small muted ⚠ after its name, the reason on hover. Against a Prone orc: no ⚠.
import { check, needsEyes, done, src } from "./_kit.mjs";
import { chainKit, arm, setMastery, aim, use, actionOf } from "./_kit-chain.mjs";
const K = await chainKit();
const ave = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior");
K.place(ave, 0, 0); K.place(orc, 1, 0); K.combat(ave, orc);
// the Mattock dropped on her as a drop does (grants.mjs handleDrop), wielded, Mastery 10 so its Technique is unlocked
const { weapon, added } = await arm(K, ave, "Mattock");
await setMastery(K, ave, weapon, 10);
const beak = actionOf(ave, "Raven's Beak");
check("the Mattock comes with its Technique, Raven's Beak, whose Requirement is \"The target is Prone.\"", !!weapon && !!beak && /target is prone/i.test(beak.system.requirements ?? ""), { added: added.map(i => i.name), req: beak?.system?.requirements });

// 1. against an orc that isn't Prone (the real use: actions.mjs useAction; the window answered with a forced Tier 2)
aim(ave, orc);
const r1 = await use(K, ave, beak, { tier: 2 });
const reason = r1.warns.find(w => /isn't Prone \(its Requirement\)/.test(w)) ?? "";
check("the roll window warns: the orc isn't Prone (its Requirement), and the Action can still be rolled", !!reason && r1.windows === 1 && r1.msgs.length === 1, { warns: r1.warns, msgs: r1.msgs.length });
check("the warning is drawn in the window (rolldlg.mjs dialogHtml: its warnings row)", /class="rd-warn"/.test(r1.html) && K.text(r1.html).includes("isn't Prone (its Requirement)"), K.text(r1.html).slice(0, 200));
const card1 = r1.msgs[0]?.content ?? "";
const mark = /<button[^>]*class="cc-name"[^>]*>Raven's Beak(?:<i [^>]*autodia[^>]*><\/i>)?<\/button>\s*<i class="[^"]*\bcc-warn\b[^"]*"[^>]*data-tooltip="([^"]*)"[^>]*><\/i>/.exec(card1);
check("the chat card has a ⚠ (triangle-exclamation) right after its name, in its head", !!mark && /fa-triangle-exclamation/.test(mark[0]), card1.slice(0, 400));
check("its hover text (data-tooltip, and aria-label) is the window's reason", !!mark && K.text(mark[1]) === reason && /aria-label="[^"]*Requirement/.test(mark[0]), { tip: mark?.[1], reason });
check("the ⚠ has the card's muted, smaller style (cards-chat.css .cc-warn: the mute color, a font-size under 1em) (source text)", /\.cc-warn\s*\{[^}]*color:\s*var\(--ui-mute\)[^}]*font-size:\s*0\.\d+em/.test(src("styles/cards-chat.css")));

// 2. against a Prone orc: no ⚠ (a new Aveline and a new orc in a new combat: Raven's Beak is once a Round, and a second use would warn of that)
const ave2 = K.actor("Aveline (level 1)"), orc2 = K.actor("Orc Warrior");
K.place(ave2, 0, 3); K.place(orc2, 1, 3); K.combat(ave2, orc2);
const m2 = await arm(K, ave2, "Mattock");
await setMastery(K, ave2, m2.weapon, 10);
await K.give(orc2, "Prone");
check("the second orc is Prone (the Condition, given through effects.mjs createEffect)", orc2.statuses.has("prone") && !orc.statuses.has("prone"), [...orc2.statuses]);
aim(ave2, orc2);
const r2 = await use(K, ave2, actionOf(ave2, "Raven's Beak"), { tier: 2 });
check("against the Prone orc the window has no warning", r2.warns.length === 0 && !/class="rd-warn"/.test(r2.html), r2.warns);
check("against the Prone orc the card has no ⚠", r2.msgs.length === 1 && !/cc-warn/.test(r2.msgs[0].content), r2.msgs[0]?.content.slice(0, 300));
needsEyes("That the ⚠ looks small and muted beside the name, and that hovering it really shows the reason (the mark, its place, its style rule and its tooltip text are checked).");
done();
