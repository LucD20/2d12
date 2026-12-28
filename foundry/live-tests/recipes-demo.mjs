// Three real tests of foundry/to-test.md, as examples of how a recipe is written (README.md, "Writing a recipe"). They go into dist only while the six groups'
// files are empty; the groups own these claims, and may copy from here.
const DUR = "Durgan (level 1)", AVE = "Aveline (level 1)", ORC = "Orc Warrior", OGRE = "Ogre Chieftain";
const place = c => c?.actor?.name;

export default {
  // one step through the HUD, a window measured, the roll window answered with a Tier
  "n1021-how-demoralize": {
    async setup(t) {
      await t.spawn(DUR, { col: 8, row: 9, name: "Durgan" });
      await t.spawn(ORC, { col: 11, row: 9, name: "Orc" });
      await t.combat(["Durgan", "Orc"], { order: ["Durgan", "Orc"] });
      await t.turnOf("Durgan"); await t.select("Durgan"); await t.target("Orc");
    },
    parts: [
      { claim: "n1021-how-demoralize#1", text: "the window that asks how to Demoralize is small, on the screen, and smaller than the roll window after it", async run(t) {
        await t.use("Durgan", "Demoralize");
        const ask = await t.window(/Demoralize/), small = t.box(ask.element);
        t.check("it is on the screen", t.inView(ask.element), small);
        await t.click(t.need(t.$(".pa-opt, [data-k]", ask.element), "a way to Demoralize in the window"));
        const yes = t.$(".application.pickwin [data-confirm]"); if (yes) await t.click(yes);
        const roll = await t.window("rolldlg", { timeout: 5000 }), big = t.box(roll.element);
        t.check("smaller than the roll window", small.width * small.height < big.width * big.height, `${small.width} x ${small.height}, the roll window ${big.width} x ${big.height}`);
        const msg = await t.roll({ tier: 3 });
        t.check("the roll is made against the orc", msg?.getFlag("twod12", "cc")?.rows?.some(r => /Orc/.test(r.name)), msg ? "a card with no row for the orc" : "no card came");
      } }
    ]
  },

  // timing, frame by frame; the same thing asked in both looks; a look for Lucas
  "n998-next-compact": {
    async setup(t) {
      for (const [n, c, r] of [[AVE, 7, 9], [DUR, 7, 11], [ORC, 11, 9], [OGRE, 12, 11]]) await t.spawn(n, { col: c, row: r });
      await t.combat(null, { order: [AVE, ORC, DUR, OGRE] });
      await t.select(AVE);
    },
    parts: [
      { claim: "n998-next-compact#1", text: "the pictures have moved within 200 ms of a press on Next", async run(t) {
        await t.setting("turnOrder", "tab"); await t.select(AVE);
        const next = await t.until(() => t.$("#twod12-hud .gl-next"), { what: "the Next button over the HUD" }), was = t.fight.combatant.id, at = t.now();
        await t.click(next);
        const log = await t.sample(() => t.fight.combatant.id !== was && t.text("#twod12-hud .gl-name") === t.fight.combatant.name, 1200), hit = log.find(x => x.value);
        t.check("the name over the HUD is the new creature's in under 200 ms", hit && hit.at - at < 200, hit ? `${Math.round(hit.at - at)} ms` : "not in 1.2 s");
      } },
      { claim: "n998-next-compact#2", text: "the order's edge meets the HUD's edge, in Modern and in Classic", async run(t) {
        await t.setting("turnOrder", "tab"); await t.select(AVE);
        for (const look of ["modern", "classic"]) { await t.look(look); t.near(`the right edges, in ${look}`, t.box("#twod12-hud .h3-glance").right, t.box("#twod12-hud .hud-main").right); }
      } },
      { claim: "n998-next-compact#1", kind: "look", text: "in Classic the three places look right", question: "No visual Classic, os botões Next e a ordem dos turnos sobre a HUD combinam com o resto da HUD?", async run(t) {
        await t.setting("turnOrder", "tab"); await t.look("classic"); await t.select(AVE);
      } }
    ]
  },

  // damage, a question answered in a window, a later part that needs the one before it
  "n1031-fall-place": {
    async setup(t) {
      for (const [n, c, r] of [[AVE, 7, 9], [DUR, 7, 11], [ORC, 8, 10], [OGRE, 12, 11]]) await t.spawn(n, { col: c, row: r });
      await t.combat(null, { order: [AVE, ORC, DUR, OGRE] });
    },
    parts: [
      { claim: "n1031-fall-place#1", text: "Durgan falls in the orc's turn: his place is just before the orc's, and it is still the orc's turn", async run(t) {
        const dur = t.who(DUR), s = dur.actor.system;
        await t.turnOf(ORC);
        await t.health(dur, { vigor: s.pool - 1 });   // one point under his Health Pool: Vigor alone at 0 only Bloodies him
        const hit = await t.damage(dur, { vigor: 3, from: ORC });
        const down = await t.window("pw-down", { timeout: 6000 });
        await t.click(t.need([...t.$$(".kf-foot button", down.element)].find(b => /collapse|give up/i.test(b.textContent)), "Collapse in the Down window"));
        await t.until(() => dur.actor.statuses.has("unconscious"), { what: "Durgan Unconscious" }); await t.sleep(500);
        const names = t.fight.turns.map(c => c.name), i = names.indexOf(t.who(ORC).name);
        t.equal("it is still the orc's turn", place(t.fight.combatant), t.who(ORC).name);
        t.equal("Durgan stands right before the orc", names[i - 1], dur.name);
        t.check("the damage has landed", hit.landed);
      } },
      { claim: "n1031-fall-place#3", needs: "n1031-fall-place#1", text: "healed, Durgan keeps the new place and has one turn in the round", async run(t) {
        const dur = t.who(DUR), before = t.fight.turns.map(c => c.name);
        await t.health(dur, { vigor: 0 }); await t.until(() => !dur.actor.statuses.has("unconscious"), { what: "Durgan awake" });
        t.equal("the order is the same", t.fight.turns.map(c => c.name), before);
        const round = t.fight.round, had = [];
        for (let i = 0; i < t.fight.turns.length; i++) { had.push((await t.endTurn()).name); }
        t.equal("each creature had one turn", [...had].sort(), [...before].sort());
        t.equal("a round later", t.fight.round, round + 1);
      } }
    ]
  }
};
