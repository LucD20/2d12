// foundry/to-test.md, n938-dying-both-pools (v0.0.938): "Dying, and a hit on both pools".
// Setup: Make Thaugrim (level 1) Dying and keep fighting.
// Do: Deal him 4 Vigor and 2 Resolve damage in one hit.  Expect: One Check only: Body. If he had Resolve damage before this hit, it doesn't count.
// Do: Deal him 2 Vigor and 4 Resolve in one hit.  Expect: One Check only: Mind.
// Do: Deal him 3 and 3 in one hit.  Expect: A window asks which one, then one Check.
import { table, aim, until, pause, check, needsEyes, done } from "./_b-table.mjs";
const K = await table();
const DN = await K.mod("down"), DM = await K.mod("damage"), PW = await K.mod("pickwindow");
DN.registerDownHooks();   // the system's own hooks on the damage written (the Check is theirs)
const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"); K.place(th, 0, 0); K.place(orc, 1, 0); K.combat(orc, th);
// the pick windows answered: "Keep fighting", and `which` for the tie; each window's words and options are kept
const asked = []; let which = "body";
globalThis.__twod12Pick = o => { const html = PW.pickWindowHtml(o.model()), opts = [...html.matchAll(/data-k="([^"]+)"/g)].map(m => m[1]), k = opts.includes("fight") ? "fight" : which; asked.push({ text: K.text(html).replace(/\s+/g, " "), opts }); o.pick("one", k); return o.result(); };
/** One hit through the damage's own road (damage.mjs applyToActor, as a card's Apply): the Checks it posted, the windows it opened. */
const hit = async (vigor, resolve) => {
  const n = K.messages.length; asked.length = 0;
  await DM.applyToActor(th, { B: { l: vigor, n: 0 }, M: { l: resolve, n: 0 } }, { from: { uuid: orc.uuid } });
  await until(() => asked.some(a => a.opts.includes("fight"))); await pause(30);
  const said = K.messages.slice(n).map(m => K.text(m.content).replace(/\s+/g, " "));
  return { checks: said.map(t => /^(Body|Mind) Check/.exec(t)?.[1]).filter(Boolean), ties: asked.filter(a => a.opts.includes("mind")), said };
};
// Dying: his Vigor damage dominant; 15 Resolve damage on him already, far more than any hit below
await hit(th.system.bdt + 1, th.system.mdt - 1);
check("Thaugrim is Dying and keeps fighting, with Resolve damage taken before", th.statuses.has("dying") && !th.statuses.has("unconscious") && th.getFlag("twod12", "downChoice") === "fighting" && th.system.mindDamage > 4, { st: [...th.statuses], mind: th.system.mindDamage });
let r = await hit(4, 2);
check("4 Vigor and 2 Resolve: one Check only, Body, nothing asked", r.checks.join() === "Body" && !r.ties.length, r);
check("the Resolve damage he had before didn't count (he has more of it than this hit's 4 Vigor)", th.system.mindDamage - 2 > 4 && r.checks.join() === "Body", { before: th.system.mindDamage - 2 });
r = await hit(2, 4);
check("2 Vigor and 4 Resolve: one Check only, Mind, nothing asked", r.checks.join() === "Mind" && !r.ties.length, r);
for (const [k, name] of [["body", "Body"], ["mind", "Mind"]]) {
  which = k; r = await hit(3, 3);
  check(`3 and 3: a window asks which one, then one Check (${name} chosen)`, r.ties.length === 1 && r.ties[0].opts.join() === "body,mind" && r.checks.join() === name, r);
}
check('the window asks "The hit dealt as much Vigor as Resolve damage: which Check do you make?", with Body Check (Vigor) and Mind Check (Resolve)', ["The hit dealt as much Vigor as Resolve damage: which Check do you make?", "Body Check (Vigor)", "Mind Check (Resolve)"].every(x => r.ties[0]?.text.includes(x)), r.ties[0]?.text);
needsEyes("The \"which Check\" window opening on the screen of the player who owns Thaugrim (its words and what follows are checked).");
done();
