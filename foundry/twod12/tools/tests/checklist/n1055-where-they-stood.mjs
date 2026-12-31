// foundry/tested-by-code.md, n1055-where-they-stood (v0.1.58): Footwork Lure's Slide into the square its user left, and Tempest Strike's second Push.
import { bench, check, done, pause, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, IN = await K.mod("inline"), ST = await K.mod("stood");
const tob = K.actor("Tobin (level 2)"), ave = K.actor("Aveline (level 2)"), dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"), wolf = K.actor("Wolf"), ogre = K.actor("Ogre Chieftain");
const at = a => [Math.round(a.token.x / 100), Math.round(a.token.y / 100)], went = async (a, x, y) => { await a.token.update({ x: x * 100, y: y * 100 }); };
const chips = async msg => [...(await T.post(msg)).querySelectorAll(".twod12-inline")].filter(a => a.dataset.twod12Inline === "Move").map(a => JSON.parse(a.dataset.cfg));
/** The card's movement buttons, read from the text its Action has. */
const cfgs = (a, n, v = 0) => [...K.own(a, n, "action").system.versions[v].effects.matchAll(/@Move\[([^\]]*)\]/g)].map(m => IN.parseInline("Move", m[1]));
const press = (cfg, a, msg, target) => IN.handleInline("Move", cfg, { actor: a, message: msg, targets: [{ uuid: target.token.uuid, name: target.name, tier: 2 }] });

console.log("--- 1. Footwork Lure");
const lure = async (big = orc, where = [6, 5], others = []) => {
  await T.fight([tob, 5, 5], [big, ...where], ...others); await tob.unsetFlag(F, "usage"); T.aim(tob, big);
  const r = await T.use(tob, "Footwork Lure", w => T.roll(w, 2)); const msg = r.msgs.find(m => /@Move|twod12-inline|into/.test(m.content)) ?? r.msgs[0]; return msg;
};
const [evade, slide] = cfgs(tob, "Footwork Lure");
check("the card has an Evade, then a Slide into the start", evade.kind === "evade" && slide.kind === "slid" && slide.into === "start", [evade, slide]);
let msg = await lure();
check("the card says it reads where they stood", ST.asksStart(msg.content), String(msg.content).slice(0, 1500));
await press(slide, tob, msg, orc); check("before the Evade: refused, the orc stays", at(orc).join() === "6,5", at(orc));
msg = await lure(); await press(evade, tob, msg, orc); await went(tob, 4, 5); await press(slide, tob, msg, orc);
check("after the Evade: the orc stands where Tobin stood, with nothing to pick on the map", at(orc).join() === "5,5" && !T.placing(), at(orc));
msg = await lure(); await press(evade, tob, msg, orc); await went(orc, 9, 9); await went(tob, 4, 5); await press(slide, tob, msg, orc);
check("a target no longer next to that square: stays", at(orc).join() === "9,9", at(orc));
msg = await lure(orc, [6, 5], [[gob, 1, 1]]); await press(evade, tob, msg, orc); await went(tob, 4, 5); await went(gob, 5, 5); await press(slide, tob, msg, orc);
check("somebody else took that square: they don't fit, and nobody collides", at(orc).join() === "6,5" && at(gob).join() === "5,5", at(orc));
{ await T.fight([tob, 5, 5], [orc, 6, 5]); orc.token.width = orc.token.height = 2; T.aim(tob, orc); await tob.unsetFlag(F, "usage"); const r = await T.use(tob, "Footwork Lure", w => T.roll(w, 2)); msg = r.msgs[0]; await press(evade, tob, msg, orc); await went(tob, 4, 4);
  const p = press(slide, tob, msg, orc); await T.until(() => T.placing(), 1500).catch(() => null); const asked = T.placing(); if (asked) { await T.map(7.5, 5.5); const no = at(orc).join(); await T.map(5.5, 5.5); await T.map(5.5, 5.5); await p; check("a 2 by 2 creature has two ways to cover that square: asked, and only those", no === "6,5" && at(orc).join() === "5,5", at(orc)); } else check("a 2 by 2 creature: asked", false, at(orc));
  orc.token.width = orc.token.height = 1; }
{ await T.fight([tob, 5, 5], [ogre, 6, 5]); T.aim(tob, ogre); await tob.unsetFlag(F, "usage"); const r = await T.use(tob, "Footwork Lure", w => T.roll(w, 2)); msg = r.msgs[0]; await press(evade, tob, msg, ogre); await went(tob, 4, 5); const p = press(slide, tob, msg, ogre); const q = await T.until(() => T.windows().find(x => /Steadi/.test(K.text(x.element?.innerHTML ?? ""))), 1000).catch(() => null); if (q) await q.close(); await Promise.race([p, pause(1500)]); const S = ogre.system.steadiness ?? 0; check("the Ogre Chieftain's Steadiness still counts", S > 0 ? at(ogre).join() === "6,5" : at(ogre).join() !== "6,5", [S, at(ogre)]); }

console.log("--- 2. Tempest Strike");
for (const v of [0, 1]) { const c = cfgs(ave, "Tempest Strike", v); check(`Mode ${v + 1}: the target Pushed 2, then the enemies near it Pushed 1 from its start`, c.length === 2 && c[0].distance == 2 && c[1].from === "start" && c[1].area === 1 && c[1].side === "enemies" && c[1].pick, c); }
await T.fight([ave, 5, 5], [orc, 6, 5], [gob, 6, 4], [dur, 7, 6], [wolf, 9, 5]); T.aim(ave, orc);
msg = await ChatMessage.create({ content: K.own(ave, "Tempest Strike", "action").system.versions[0].effects, flags: { [F]: { action: { actorUuid: ave.uuid, name: "Tempest Strike", targets: [{ uuid: orc.token.uuid, name: orc.name }] } } } });
await ST.noteStood({ message: msg }); await went(orc, 8, 5);
const near = ST.nearStart({ message: msg }, orc.token.object, 1).map(t => t.actor.name).filter(n => !/Aveline/.test(n)).sort();
check("who was adjacent before the Push: the goblin and Durgan, not the wolf beside it now", near.length === 2 && near.some(n => /Goblin/.test(n)) && near.some(n => /Durgan/.test(n)), near);
const o = ST.startOrigin({ message: msg }, orc.token.object); check("the Push is from where the orc stood", o.document.x === 600 && o.document.y === 500, o.document);
const p2 = press(cfgs(ave, "Tempest Strike")[1], ave, msg, orc); const bar = await T.until(() => [...T.page.querySelectorAll(".twod12-linebar")].find(b => /Tempest|Push/.test(b.textContent)), 1500), text = K.text(bar?.outerHTML ?? "");
check("the bar offers the goblin only (an ally isn't an enemy)", /Goblin/.test(text) && !/Durgan|Wolf/.test(text), text);
await T.press(T.button(/Goblin/, bar)); await T.until(() => T.placing(), 800).catch(() => null); await T.map(6.5, 3.5); await pause(80);
const left = [...T.page.querySelectorAll(".twod12-linebar")].find(b => /rest stay/.test(b.textContent)), stop = left && T.button(/rest stay/, left); if (stop) await T.press(stop); await Promise.race([p2, pause(1500)]);
check("the goblin is Pushed 1, away from there", at(gob).join() === "6,3", at(gob));
check("kept on the card, for the other players", !!msg.getFlag(F, "stood")?.[gob.token.id], msg.flags);
done();
