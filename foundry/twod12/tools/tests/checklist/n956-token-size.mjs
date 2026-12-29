// foundry/to-test.md, n956-token-size (v0.0.965, Rev 2): "Token pictures at the token's size".
// Setup: The same fight, Turn order "In the HUD", with Ragde, Tirza and Durnik Hearthguard as the compendium has them (Dynamic Ring on, Subject Scale 1). Turn the Ogre Chieftain's ring off, with Scale 2.
// Do: Look at them in the Order tab and in the HUD (select one, target another), next to their tokens on the map. Expect: Each figure fills its frame as it fills its ring on the map. What stands out of the ring there passes the frame's edge a little, with no square cut.
// Do: Set Ragde's Subject Scale to 1.3. Expect: He grows in the HUD as on the map.
// Do: Set Turn order back to the strip, then attack with Ragde. Expect: The same in the strip, the roll window and the chat card. Names, AP and Initiative numbers stay readable.
// Do: Have Tirza use Lay a Hex on the ogre. Expect: The mark's seal shows Tirza filling its ring.
// What code answers is the size asked of each picture (--tk: the whole picture against its frame). Foundry's ring starts at 2/3 of its subject's picture (tokenpic.mjs RING_PIC): scale 1 is 1.5.
import { check, needsEyes, note, done } from "./_kit.mjs";
import { world, objects } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
const rag = K.actor("Ragde (level 1)"), tir = K.actor("Tirza (level 1)"), durn = K.actor("Durnik Hearthguard (level 1)"), ogre = K.actor("Ogre Chieftain"), { useAction } = await K.mod("actions");
[[rag, 9, 5], [tir, 9, 7], [durn, 6, 4], [ogre, 7, 5]].forEach(([a, x, y]) => K.place(a, x, y));
check("the compendium's three have a Dynamic Ring with a subject at scale 1", [rag, tir, durn].every(a => a.token.ring.enabled && a.token.ring.subject.texture && a.token.ring.subject.scale === 1), [rag, tir, durn].map(a => a.token.ring));
Object.assign(ogre.token, { ring: { enabled: false }, texture: { ...ogre.token.texture, scaleX: 2, scaleY: 2 } });
const c = await B.fight([[rag, 20], [ogre, 15], [tir, 12], [durn, 10]]);
rag.token.object.control(); ogre.token.object.setTarget(true); await B.hud(600);

/** The pictures of a creature under this element: the size each is asked for against its frame (1: none asked). */
const sizes = (a, r) => { const src = a.token.ring?.enabled ? a.token.ring.subject.texture : a.token.texture.src; return $$("img", r ?? document.createElement("i")).filter(e => e.src === src).map(e => Number(e.style.getPropertyValue("--tk") || 1)); };
const all = (a, r, k) => { const s = sizes(a, r); return s.length > 0 && s.every(x => x === k); };
const fit = { rag: 1.5, tir: 1.5, durn: 1.5, ogre: 2 }, who = { rag, tir, durn, ogre };

// ---- 1
const pane = () => $("#twod12-hud .h3-p-init"), por = () => $("#twod12-hud .hb-por"), tgt = () => $("#twod12-hud .tg-card"), glance = () => $("#twod12-hud .h3-glance");
check("in the Order tab each picture has its token's size: 1.5 with a ring, 2 for the ogre", Object.keys(fit).every(k => all(who[k], pane(), fit[k])), Object.keys(fit).map(k => [k, sizes(who[k], pane())]));
check("so have the selected one's portrait and the target's card", all(rag, por(), 1.5) && all(ogre, tgt(), 2), [sizes(rag, por()), sizes(ogre, tgt())]);
check("a picture bigger than its frame is drawn over it, on a frame of its own (it isn't cut)", $$("img.tkp", pane()).length === 4 && $$("img.tkp", pane()).every(e => e.classList.contains("big") && e.parentElement.classList.contains("tkf") && e.previousElementSibling?.localName === "img"), $$("img.tkp", pane()).map(e => e.className));

// ---- 2
await rag.token.update({ "ring.subject.scale": 1.3 }); await B.hud(500);
check("Subject Scale 1.3: Ragde's pictures in the HUD grow by it (1.5 to 1.95)", [por(), pane(), glance()].every(r => all(rag, r, 1.95)), [por(), pane(), glance()].map(r => sizes(rag, r)));
check("the others' stay", all(tir, pane(), 1.5) && all(durn, pane(), 1.5) && all(ogre, pane(), 2));

{   // Foundry animates the change: each step is written into the token's document, and nothing redraws the HUD at the end
  const o = rag.token.object; rag.token.ring.subject.scale = 1.08; o.animationContexts = new Map([["scale", { to: { ring: { subject: { scale: 1.3 } } } }]]); await rag.token.update({ rotation: 5 }); tir.token.object.control(); rag.token.object.control(); await B.hud(500);
  check("drawn while Foundry animates the change, his pictures have the size it goes to", [por(), pane(), glance()].every(r => all(rag, r, 1.95)), [por(), pane(), glance()].map(r => sizes(rag, r)));
  o.animationContexts.clear(); rag.token.ring.subject.scale = 1.3; await B.hud(500);
}

// ---- 3
await game.settings.set("twod12", "turnOrder", "strip"); await B.hud(500);
const strip = () => $("#twod12-carousel");
check("the strip: the same sizes", !!strip() && !pane() && all(rag, strip(), 1.95) && all(tir, strip(), 1.5) && all(durn, strip(), 1.5) && all(ogre, strip(), 2), strip() && Object.keys(fit).map(k => [k, sizes(who[k], strip())]));
useAction(rag, K.own(rag, "Basic Attack", "action"), {}); const win = () => $(".application.rolldlg"); await B.until(win); await B.pause(30);
note("\"The same in the roll window\": wrong from the start; with one target it has no picture since v0.0.646; with several it has each target's, never the attacker's.");
await B.press($("[data-act=roll]", win())); await B.until(() => $$(".chat-log .cc-attack").length); await B.pause(30);
check("the chat card: Ragde's picture at its size", all(rag, $$(".chat-log li").findLast(l => $(".cc-attack", l)).querySelector(".tw-who"), 1.95), sizes(rag, $(".chat-log")));
{
  await B.next(c); for (const t of [rag, tir]) t.token.object.setTarget(true, { releaseOthers: false }); ogre.token.object.setTarget(false);
  useAction(ogre, K.own(ogre, "Great Sweep", "action"), {}); await B.until(win); await B.pause(30);
  check("the roll window with several targets: each target's picture at its size", all(rag, win(), 1.95) && all(tir, win(), 1.5), [sizes(rag, win()), sizes(tir, win())]);
  B.key("Escape", win()); await B.pause(60);
}
// ---- 4: Lay a Hex is used on herself: the ogre is hexed by the spell after it (Crooked Step, its Save failed)
note("\"Lay a Hex on the ogre\": wrong from the start; its Target is You since v0.0.883; the mark comes with the next [Spell] that gives the ogre something (Crooked Step).");
await B.next(c); await B.dismiss(); ogre.token.object.setTarget(true); tir.token.object.control();
const go = async name => { useAction(tir, K.own(tir, name, "action"), {}); await B.until(win); await B.press($("[data-act=roll]", win())); await B.pause(400); };
await go("Lay a Hex"); const none = objects(B.onToken(ogre)).filter(o => o.kind === "Sprite").length; await go("Crooked Step");
B.faces.push(2, 1, 2, 1, 2, 1); B.press($('.chat-log [data-twod12="saveRoll"]')); await B.until(win); await B.press($("[data-act=roll]", win())); const sp = await B.until(() => objects(B.onToken(ogre)).find(o => o.kind === "Sprite" && o.src === tir.token.ring.subject.texture), 2500);
{
  const seal = sp?.parent, R = Math.max(...(seal ? objects(seal) : []).flatMap(o => o.ops).filter(o => o.op === "drawCircle" && o.args[0] === 0 && o.args[1] === 0).map(o => o.args[2]), 0) / 0.98;
  check("the ogre hexed wears a seal with Tirza's picture", none === 0 && !!sp && ogre.effects.size > 0, { none, fx: ogre.effects.map(e => e.name) });
  check("the picture is as big against the seal's ring as her figure against her own (1.5, a hair under the ring)", R > 0 && Math.abs(sp.width / (2 * R) - 1.5 * 0.96) < 0.01 && sp.width === sp.height, { w: sp?.width, R });
}
needsEyes("The figures against their frames on the real screen, the faded edge, the numbers' readability, the seal on the map.");
done();
