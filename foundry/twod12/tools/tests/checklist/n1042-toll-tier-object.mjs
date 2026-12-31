// foundry/tested-by-code.md, n1042-toll-tier-object (v0.1.36): a movement's price in damage (Crooked Step), an attack with no [Mod] (Opportunity Attack), who
// damaged you lately (Thrill of the Kill), a rule about the Tier it came from (Frays of Sleep), and the cards of the level 2 review's group 1.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const TL = await K.mod("toll"), HK = await K.mod("hooks"), RQ = await K.mod("rulequery"), E = await K.mod("effects"), SP = await K.mod("split"), O = await K.mod("objects"), CV = await K.mod("cover"), ON = await K.mod("once"), DM = await K.mod("damage"), AX = await K.mod("actions"), IN = await K.mod("inline");
const find = (name, type) => K.raw[type].find(i => i.name === name);
const give = (name, who, by, cause = {}) => E.applyEffects([K.item(name, "effects").uuid], [who.uuid], { ...E.originInfo(by.uuid), cause });
const lostR = a => a.system.damage.mindLethal + a.system.damage.mindNonlethal;
const orc = K.actor("Orc Warrior"), tir = K.actor("Tirza (level 1)"), th = K.actor("Thaugrim (level 1)");
await T.fight([orc, 3, 3], [tir, 8, 8], [th, 5, 5]);
const c = game.combat.combatants.find(x => x.actor === orc);
while (game.combat.combatant !== c) await T.end();

console.log("--- 1. Crooked Step's toll");
await give("Crooked Step", orc, tir, { actionName: "Crooked Step", tier: 1 });
const owes = a => !!HK.tollFor(orc, a);
check("an Advance and an Evade owe it", owes({ traits: ["move"], basicKey: "advance" }) && owes({ traits: [], basicKey: "safeMovement" }));
const ask = async (a, words) => { const p = TL.tollAsk(c, orc, a); const b = await T.until(() => T.bar()); const text = b ? K.text(b.outerHTML) : ""; await T.press(T.button(words, b)); return { res: await p, text }; };
const r0 = lostR(orc), fell = await ask({ traits: [], basicKey: "safeMovement" }, /^Move 1/);
check("the bar names the damage and the other choice", /1d10!/.test(fell.text) && /Move 1, then Prone/.test(fell.text), fell.text);
check("an Evade that refuses it is cut to 1 square, and will fall", fell.res?.cap === 1 && !!c.getFlag(F, "tollFall") && lostR(orc) === r0, [fell.res, c.getFlag(F, "tollFall")]);
check("asked once a turn", !owes({ traits: ["move"], basicKey: "advance" }));
await T.end(); while (game.combat.combatant !== c) await T.end();
const n0 = K.messages.length, paid = await ask({ traits: ["move"], basicKey: "advance" }, /^Take/), card = K.messages.slice(n0).find(m => m.getFlag(F, "ccDmg"));
check("paid: the whole movement, and a [R] Psychic damage card on it", paid.res && paid.res.cap === null && !!card && /"pool":"M"/.test(JSON.stringify(card.getFlag(F, "ccDmg"))) && /"sub":"Ps"/.test(JSON.stringify(card.getFlag(F, "ccDmg"))) && lostR(orc) > r0, [paid.res, card?.getFlag(F, "ccDmg")]);
await give("Crooked Step (Stumble)", orc, tir, { actionName: "Crooked Step", tier: 3 });
check("Tier 3's Stumble shortens an Evade by 1", HK.evadeBonus(orc) === -1, HK.evadeBonus(orc));

{
  // the whole movement: refused, moved, fallen; also when the Evade is turned into an Advance on the bar; the 1 AP Evade the Stumble leaves with nothing
  const MV = await K.mod("move"), ct = game.combat.combatants.find(x => x.actor === th), mine = async () => { do await T.end(); while (game.combat.combatant !== ct); };
  const prone = () => th.statuses.has("prone"), item = th.itemTypes.action.find(i => i.getFlag(F, "basic") === "safeMovement"), evade = async () => { const p = MV.handleMove({ ...IN.parseInline("Move", "evade|3"), who: "self", quiet: true }, { actor: th, token: th.token.object }); await T.press(T.button(/^Move 1/, await T.until(() => T.bar()))); return p; };
  for (const swap of [false, true]) {
    for (const e of [...th.effects]) if (/Crooked|Prone/.test(e.name)) await e.delete();
    await give("Crooked Step", th, tir, { actionName: "Crooked Step", tier: 1 }); await mine(); await evade();
    const cut = ct.getFlag(F, "evadeMove"), before = prone(); if (swap) await MV.evadeAsAdvance(ct.id, { quiet: true });
    await MV.chargeMovement(ct, 1); await T.until(prone);
    check(`refused, an Evade ${swap ? "used as an Advance " : ""}moves 1 square, then Prone, and it ends`, cut === 1 && !before && prone() && !ct.getFlag(F, "tollFall"), [cut, before, T.names(th), ct.getFlag(F, "tollFall")]);
  }
  for (const e of [...th.effects]) if (/Crooked|Prone/.test(e.name)) await e.delete();
  await give("Crooked Step (Stumble)", th, tir, { actionName: "Crooked Step", tier: 3 });
  const why = await Promise.all(item.system.versions.map(v => MV.evadeTooShort(th, item, v.effects)));
  check("the 1 AP Evade says it has no square left before its AP is spent; the 2 AP one works", !!why[0] && why[1] === "", why);
  await orc.setFlag(F, "hurtBy", { combat: "old", by: [tir.uuid] }); await DM.noteHurtBy(orc, th.uuid);
  check("an old world's record of who damaged them is replaced", JSON.stringify(orc.getFlag(F, "hurtBy").by.map(x => x.uuid)) === JSON.stringify([th.uuid]), orc.getFlag(F, "hurtBy"));
}

console.log("--- 2. An attack with no [Mod]");
const cfg = IN.parseInline("Use", "Basic Attack|ap:0|mod:no|label:Basic Attack");
const oa = [...K.raw.actions, ...K.raw.features ?? []].find(i => i.name === "Opportunity Attack");
check("the chip says it, and the card uses it", cfg.noMod === true && /@Use\[Basic Attack\|ap:0\|mod:no/.test(JSON.stringify(oa ?? "")), cfg);
const v = { ap: 1, t1: [{ pool: "B", useW: true, wCount: 1, useAt: true }], t2: [{ pool: "B", dice: "1d6", useAt: true }, { pool: "B", useAt: true }], t3: [] }, w = SP.noModVersion(v);
check("its written [Mod] leaves, the weapon's dice stay, a line of [Mod] alone goes", w.t1[0].useW && !w.t1[0].useAt && w.t2.length === 1 && !w.t2[0].useAt && v.t1[0].useAt, w);

console.log("--- 3. Who damaged them lately");
await DM.noteHurtBy(orc, th.uuid); const lately = () => ON.damagedLately(th, orc, game.combat);
check("just now: yes", lately() === true);
do await T.end(); while (game.combat.combatant?.actor !== th);
check("their next turn starts: no", lately() === false, orc.getFlag(F, "hurtBy"));
await DM.noteHurtBy(orc, th.uuid); await T.end(); check("damaged on their own turn: yes after it", lately() === true);

console.log("--- 4. A rule about the Tier it came from");
const n = (name, tier) => RQ.effectNumbers(find(name, "effects").system.rules, { cause: { tier } });
check("Frays of Sleep: its Tier 1 rule counts on a Tier 1 only", n("Frays of Sleep", 1)[1] === 1 && n("Frays of Sleep", 2)[1] === 0, [n("Frays of Sleep", 1), n("Frays of Sleep", 2)]);

console.log("--- 5. Brittle Frost, Heat Shimmer, Weapon Infusion");
{
  const g = K.actor("Goblin Sneak"); K.place(g, 9, 3); const has = () => T.names(g).filter(x => /^Brittle Frost/.test(x));
  await give("Brittle Frost (Tier 2)", g, tir, { actionName: "Brittle Frost", tier: 2 }); await give("Brittle Frost (Tier 1)", g, tir, { actionName: "Brittle Frost", tier: 2 });
  check("the Overcast's Tier 1 Effect takes the Tier 2 one's place", has().length === 1 && has()[0].startsWith("Brittle Frost (Tier 1)"), has());
  const st = find("Brittle Frost", "actions").system.overcast.stretches.find(s => s.gives.includes(K.item("Brittle Frost (Tier 1)", "effects").uuid.split(".").at(-1)));
  check("the stretch gives it to a Tier 2", !!st && st.tiers.map(Number).join() === "2" && /who:targets/.test(st.gives), st);
  const holds = () => RQ.rulesOfType(g, "stats").filter(x => x.rule.subtype === "Bl").length;
  const before = holds(); await g.update({ "system.tags": ["metal"] }); check("a Metal creature has its Weak Blunt", before === 0 && holds() === 1, [before, holds()]);
}
const mv = (k, tr) => AX.movesUser(new Set(tr), {}, k);
check("Stand and Break Free don't move their user, a Climb does", !mv("stand", ["move"]) && !mv("breakFree", ["move"]) && mv("climb", ["move"]));

console.log("--- 6. Objects");
const a = { B: { l: 5, n: 1 }, M: { l: 4, n: 0 }, subs: [] };
check("only Vigor damage breaks an object", O.objectDamage(a, []) === 6, O.objectDamage(a, []));
check("a [Phantom] Action's damage does nothing to it", O.objectDamage(a, ["phantom"]) === 0);
// a line that ends in a placed object stops at its square's edge: its own walls don't count, another wall on the way does
{
  const pil = K.actor("Ash Templar"), tok = K.place(pil, 12, 12), id = tok.id ?? tok.object?.document?.id, was = { w: canvas.walls, b: CONFIG.Canvas?.polygonBackends };
  await pil.setFlag(F, "object", { solid: true, breakAt: 5 }); for (const d of [tok, tok.object?.document]) if (d) (d.flags ??= {}).twod12 = { ...(d.flags.twod12 ?? {}), placed: true };
  const own = [[1200, 1200, 1300, 1200], [1300, 1200, 1300, 1300], [1300, 1300, 1200, 1300], [1200, 1300, 1200, 1200]].map(c => ({ document: { c, move: 20, sight: 0, flags: { twod12: { solidOf: id } } } }));
  const other = { document: { c: [1000, 1100, 1000, 1400], move: 20, sight: 20, flags: {} } }, edge = { document: { c: [1200, 1200, 1200, 1300], move: 20, sight: 20, flags: {} } };
  const cross = (a, b, [x1, y1, x2, y2]) => { const s = (o, u, v) => (u.x - o.x) * (v.y - o.y) - (u.y - o.y) * (v.x - o.x), A = { x: x1, y: y1 }, B = { x: x2, y: y2 }; return s(a, b, A) * s(a, b, B) < 0 && s(A, B, a) * s(A, B, b) < 0; };
  const with_ = list => { canvas.walls = { placeables: list }; CONFIG.Canvas ??= {}; CONFIG.Canvas.polygonBackends = Object.fromEntries(["sight", "move"].map(t => [t, { testCollision: (a, b) => list.some(w => w.document[t] && cross(a, b, w.document.c)) }])); };
  const far = { x: 850, y: 1240 }, mid = { x: 1250, y: 1250 }, past = { x: 1550, y: 1260 };
  with_(own); const alone = CV.wallBlocks(far, mid), back = CV.wallBlocks(mid, far), through = CV.wallBlocks(far, past);
  with_([...own, other]); const behind = CV.wallBlocks(far, mid);
  with_([...own, edge]); const onEdge = CV.wallBlocks(far, mid);
  check("a line to it (or from it) isn't stopped by its own walls; one through it is", !alone && !back && through, [alone, back, through]);
  check("a wall between, or drawn on its edge, stops the line", behind && onEdge, [behind, onEdge]);
  canvas.walls = was.w; CONFIG.Canvas.polygonBackends = was.b;
}
done();
