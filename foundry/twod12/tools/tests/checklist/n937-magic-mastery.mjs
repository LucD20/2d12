// foundry/to-test.md, n937-magic-mastery (v0.0.937): "Mastery with a Path or a School".
// Do: Open the Mastery tab of Kaela (level 1).  Expect: It lists Path: Fire and School: Evocation with the rank each step gives.
// Do: Set Path: Fire to 9. In a combat with an Orc Warrior, cast Fire Bolt and use Basic Attack, then end it as overcome (a normal encounter).
// Expect: The window offers the weapon, Path: Fire and School: Evocation.
// Do: Choose Path: Fire.
// Expect: The chat says that Kaela gains 1 Path: Fire Mastery (10): "Fire Affinity 2! Choose a new spell whose Affinities you meet."
// Do: Open her Spells tab.  Expect: It reads Fire 2.
import { magicKit, aim, use, check, done } from "./_c-magic.mjs";
const K = await magicKit();
const MA = await K.mod("mastery");
const ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
const STEPS = "10 Affinity 2 20 Affinity 3 30 Affinity 4 45 Affinity 5 60 Affinity 6", flat = t => t.replace(/\s+/g, " ");
const tab = flat(await K.tab(ka, "mastery")), block = n => tab.slice(tab.indexOf(n)).slice(0, 160);
check("the Mastery tab lists Path: Fire with the rank each step gives (10 rank 2 ... 60 rank 6; the sheet's template drawn from its model)", tab.includes("Path: Fire") && block("Path: Fire").includes(STEPS), tab.slice(0, 600));
check("and School: Evocation, the same", tab.includes("School: Evocation") && block("School: Evocation").includes(STEPS), tab.slice(0, 600));
const spells0 = flat(await K.tab(ka, "spells"));
check("her Spells tab reads Fire 1 before", /\bFire 1\b/.test(spells0), spells0.slice(0, 300));

await MA.setMastery(ka, "path-fire", 9, "Path: Fire");
K.place(ka, 5, 5); K.place(orc, 6, 5);
const c = await K.fight(ka, orc); aim(ka, orc);
const dirk = K.own(ka, "Dirk", "weapon"); if (!dirk.system.wielded) await dirk.update({ "system.wielded": true });
await use(K, ka, K.own(ka, "Fire Bolt", "action"), { tier: 2 });
await use(K, ka, K.own(ka, "Basic Attack", "action"), { tier: 2, opts: { weaponId: dirk.id } });

// the end of the encounter: escalation.mjs's own deleteCombat hook asks; the pick windows are answered through their test door (__twod12Pick)
const asked = [], n0 = K.messages.length;
globalThis.__twod12Pick = o => {
  const m = o.model(), opts = m.sections[0].rows[0].opts, want = ["overcome", "yes", "path-fire"].find(k => opts.some(x => x.k === k)) ?? null;
  asked.push({ name: m.name, opts: opts.map(x => x.l), want }); o.pick?.("one", want); return o.result();
};
K.endCombat(); game.combats.length = 0;
Hooks.callAll("deleteCombat", c, {}, "gm");
for (let i = 0; i < 40 && K.messages.length < n0 + 2; i++) await K.ash.settle(30);
const last = asked.at(-1);
check("ended as Overcome, a normal encounter: the window offers the weapon (Dirk), Path: Fire and School: Evocation", asked[0]?.want === "overcome" && asked[1]?.want === "yes" && last?.want === "path-fire" && [...last.opts].sort().join() === "Dirk,Path: Fire,School: Evocation", asked);
const said = K.messages.slice(n0).map(m => flat(K.text(m.content)));
check('the chat says "Kaela gains 1 Path: Fire Mastery (10): Fire Affinity 2! Choose a new spell whose Affinities you meet."', said.some(t => t.replace(/ ([!:.])/g, "$1").includes("Kaela gains 1 Path: Fire Mastery (10): Fire Affinity 2! Choose a new spell whose Affinities you meet.")), said);
const spells = flat(await K.tab(ka, "spells"));
check("her Spells tab reads Fire 2", /\bFire 2\b/.test(spells) && !/\bFire 1\b/.test(spells), spells.slice(0, 300));
done();
