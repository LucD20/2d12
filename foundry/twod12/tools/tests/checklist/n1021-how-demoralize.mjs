// foundry/to-test.md, n1021-how-demoralize (v0.1.7): "How you Demoralize".
// Setup: A fight with Tobin (level 1) and two Orc Warrior 3 squares away.
// Do: Use Demoralize on the orc.
// Expect: A small window asks "How do you do it?": Look or gesture, Voice or noise. The roll window then shows the trait you picked.
// Do: Give the other orc Deafened and use Demoralize on it.
// Expect: No question; the roll window says Visual.
// On the whole system started (_x-d.mjs): the question's real window, its button pressed, then the real roll window. The orcs' sight and hearing are senses.mjs's own.
import { bench, check, needsEyes, done } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const tobin = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"), deaf = K.actor("Orc Warrior", { name: "Deaf orc" });
/** Demoralize used on this orc, the question answered with this choice; the question, and the traits the roll window shows. */
const go = async (at, k = "") => {
  await T.fight([tobin, 2, 2], [orc, 5, 2], [deaf, 5, 4]); T.aim(tobin, at);
  let traits = "";
  const r = await T.use(tobin, "Demoralize", async w => { traits = K.text(w.element.querySelector(".rdc-traits")?.innerHTML); await w.close(); }, {}, async q => { await T.press(k ? q.element.querySelector(`[data-k="${k}"]`) : null); });
  return { asks: r.asks, traits, rolls: r.wins.length };
};
const look = await go(orc, "visual"), voice = await go(orc, "auditory"), q = look.asks[0];
check('one window asks "How do you do it?" before the roll window', look.asks.length === 1 && q?.before === 0 && q.title === "Demoralize" && q.text.includes("How do you do it?"), look.asks.map(a => a.text));
check("its two answers are Look or gesture, and Voice or noise", [...q?.html.matchAll(/class="pa-t">([^<]*)</g) ?? []].map(m => m[1]).join(" / ") === "Look or gesture / Voice or noise", q?.html);
check("Look or gesture: the roll window then shows Visual", look.rolls === 1 && /Visual/.test(look.traits) && !/Auditory/.test(look.traits), look.traits);
check("Voice or noise: the roll window then shows Auditory", voice.rolls === 1 && /Auditory/.test(voice.traits) && !/Visual/.test(voice.traits), voice.traits);
await K.give(deaf, "Deafened");
const d = await go(deaf);
check("a Deafened orc: no question", d.asks.length === 0 && d.rolls === 1, d.asks.map(a => a.text));
check("a Deafened orc: the roll window says Visual", /Visual/.test(d.traits) && !/Auditory/.test(d.traits), d.traits);
needsEyes("In Foundry: the question's window on the screen, and small.");
done(); process.exit();
