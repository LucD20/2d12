// foundry/tested-by-code.md, n1035-damage-once (v0.1.24): a Save card's Damage button is gone as soon as it is pressed. It stood on the card while the
// damage's Effects were under way, and a second click dealt it again (inline.mjs saveDamage; test-reset/bugs-F.md, 3).
import { check, done } from "./_kit.mjs";
import { saveChain, rollThere, cardOn } from "./_x-f-chain.mjs";
const T = await saveChain({ heroes: ["Aveline", "Durgan"] });
await T.gm((K, X) => X.press("begin")); await rollThere(T, "aveline", [2, 5]); await rollThere(T, "durgan", [10, 11], { dc: 1 });
await cardOn(T, "gm", x => /stopped/.test(x.head));
const r = await T.gm(async (K, X) => {
  X.dsn(5); const a = X.actor("Aveline"), b = () => X.chainEl().querySelector('[data-twod12="ccSaveDamage"]');
  const b0 = b(); b0.click(); b0.click(); await X.until(() => X.chain().settled); const once = a.system.totalDamage, again = b(); again?.click(); await X.pause(2500);
  return { again: !!again, once, end: a.system.totalDamage, throws: X.log.filter(l => l.what === "throw").length };
});
check("the damage has landed: the card has no Damage button any more", !r.again, r);
check("the damage was rolled and dealt once", r.throws === 1 && r.end === r.once && r.once > 0, r);
await T.stop(); done();
