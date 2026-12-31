// foundry/to-test.md, n974-woven-seal (v0.0.974): "A Woven spell shows on its caster".
// Setup: A fight with Tirza (level 1) and the Ash Acolyte 3 squares away, on her turn.
// Do: Cast Borrowed Pace on it until its Save is a Tier 1 or 2.
// Expect: Tirza's token has a teal diamond seal with the spell's picture.
// Do: Open her Situational tab, then end her turn and look again.
// Expect: A Borrowed Pace row says "Held on Ash Acolyte" and the rounds left. End it is there on her turn only.
// Do: On her next turn, press End it.
// Expect: The seal, the row and the Acolyte's Effect are gone.
// On the whole system started (_x-d.mjs): the cast and the Save from their windows, the seal as mark.mjs draws it (the calls it makes), the real HUD's rows and buttons.
import { bench, check, note, needsEyes, done } from "./_x-d.mjs";
const T = await bench(), K = T.K, TEAL = 0x3fb8a8;
const run = async (d1, d2) => {
  const tirza = K.actor("Tirza (level 1)"), aco = K.actor("Ash Acolyte");
  await T.fight([tirza, 2, 2], [aco, 5, 2]); T.aim(tirza, aco);
  const bare = T.seals(tirza).length, r = await T.use(tirza, "Borrowed Pace", w => T.roll(w)), msg = r.msgs.find(m => m.getFlag("twod12", "saveCard"));
  return { tirza, aco, bare, tier: msg ? await T.save(msg, d1, d2) : 0, img: K.own(tirza, "Borrowed Pace", "action").img };
};
const row = async a => { const h = await T.hud(a), l = [...h.querySelectorAll("*")].filter(e => /Held on/.test(e.textContent)).at(-1); return { text: K.text(l?.innerHTML), end: h.querySelector('button[data-hud="woven"][data-name="Borrowed Pace"]'), sit: !!h.querySelector('[data-rtab="sit"][aria-selected="true"]') }; };
for (const [d1, d2, tier] of [[3, 4, 1], [6, 9, 2]]) {
  const { tirza, aco, bare, tier: got, img } = await run(d1, d2), s = T.seals(tirza), pic = s[0];
  check(`(a Tier ${tier} on the Acolyte's Save, and it has Borrowed Pace)`, got === tier && T.names(aco).some(n => n.startsWith("Borrowed Pace")), [got, T.names(aco)]);
  check(`a Tier ${tier}: one seal on Tirza's token, a teal diamond`, bare === 0 && s.length === 1 && pic.back[0].points === 4 && pic.back[0].stroke === TEAL, s);
  // v0.1.83: the Effect shows its card's picture too, so it is given another one here: the seal must not follow it
  const fx = aco.effects.find(e => e.name.startsWith("Borrowed Pace")); await fx.update({ img: "icons/svg/aura.svg" });
  const own = fx.img, again = T.seals(tirza)[0]?.pic;
  check(`a Tier ${tier}: the seal has the spell's own picture, not its Effect's generic one (Lucas, v0.1.25)`, !!img && pic?.pic === img && again === img && own === "icons/svg/aura.svg", [pic?.pic, again, img, own]);
  if (tier !== 1) continue;
  const now = await row(tirza);
  check('her Situational tab: Borrowed Pace, "Held on Ash Acolyte"', now.sit && now.text.includes("Held on Ash Acolyte"), now.text);
  check("the row has the rounds left (2), and End it on her turn", /2 rounds left/.test(now.text) && now.end?.textContent === "End it" && !now.end.disabled, [now.text, now.end?.outerHTML]);
  await T.end();
  const off = await row(tirza);
  check("on the Acolyte's turn the row is still there, without End it", off.text.includes("Held on Ash Acolyte") && !off.end, [off.text, off.end?.outerHTML]);
  await T.end();
  const back = await row(tirza);
  check("on her next turn End it is back", back.text.includes("Held on Ash Acolyte") && !!back.end, back.text);
  await T.press(back.end, undefined, 200);
  const after = await row(tirza);
  check("End it: the seal is gone", T.seals(tirza).length === 0, T.seals(tirza));
  check("End it: the row is gone", after.text === "" && !after.end, after.text);
  check("End it: the Acolyte's Effect is gone, and hers", !T.names(aco).length && !T.names(tirza).length, [T.names(aco), T.names(tirza)]);
}
needsEyes("In Foundry: the teal seal drawn on Tirza's token, with its picture loaded.");
done(); process.exit();
