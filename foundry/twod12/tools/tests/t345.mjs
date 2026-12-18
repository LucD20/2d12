// Run with: node tools/tests/run.mjs (or node tools/tests/t345.mjs)
// v0.0.592 (the Situational tab's build, steps 3 to 5: foundry/mockups/sit-review, build-plan.md, decisions.md R7, R8, G5 to G7): creatures as their
// token's picture (the list's rows with and without names, the name's visibility by Foundry's token name display, a pick made of tokens turned into
// pictures), the names that ping or open a card, the squad in the HUD's middle panel, and the Charge (its reasons, its words, the tie button that
// flips, the end squares clicked on the map).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
const SF = await import(ROOTURL + "module/sitframe.mjs");
const PB = await import(ROOTURL + "module/pickbar.mjs");
const SN = await import(ROOTURL + "module/sitnames.mjs");
const strip = h => String(h).replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");

console.log("--- (1) a row of the list (R7 / P1 C)");
const row = PB.creatureRowHtml({ id: "t1", label: "Orc Warrior", img: "o.png" }, 0);
console.log(row);
console.log("hidden name:", PB.creatureRowHtml({ id: "t2", label: "Ogre Chieftain", img: "g.png", hideName: true }, 3));
console.log("its name nowhere when hidden:", !PB.creatureRowHtml({ id: "t2", label: "Ogre Chieftain", img: "g.png", hideName: true }, 3).includes("Ogre"));
console.log("a reason, chosen, off:", PB.creatureRowHtml({ id: "t3", label: "Goblin Sneak 3", img: "s.png", num: "3", why: "Too close", on: true, off: true }, 0));
console.log("hidden with a reason keeps the reason:", strip(PB.creatureRowHtml({ id: "t4", label: "Wisp", img: "w.png", hideName: true, why: "Too far" }, 1)));

console.log("--- (2) the pick bar: pictures make the list; all names hidden: four columns (P22)");
const opts = [{ id: "a", label: "Orc Warrior", img: "o.png" }, { id: "b", label: "Goblin Sneak 1", img: "g.png" }];
const pb = PB.pickBarHtml({ text: "<b>Judge</b>: Which creature?", options: opts, cancel: "Cancel" });
console.log("the list's band:", /<span class="lb-side lb-opts lb-cl">/.test(pb), "| two rows:", (pb.match(/class="lb-opt lb-cr/g) ?? []).length, "| Cancel last:", /<span class="lb-acts">.*Cancel<\/button><\/span>$/.test(pb));
console.log("no names:", /lb-opts lb-cl nonames/.test(PB.pickBarHtml({ options: opts.map(x => ({ ...x, hideName: true })) })));
console.log("words stay words:", !/lb-cr/.test(PB.pickBarHtml({ options: [{ id: "x", label: "Stow Dagger" }, { id: "y", label: "Keep in hand" }] })));

console.log("--- (3) a pick of tokens becomes pictures; a word among them keeps words (Ricochet's No ricochet)");
const tok = (id, name, mode, owner) => ({ id, name, document: { id, displayName: mode, isOwner: owner, texture: { src: `${id}.png` } } });
const toks = [tok("o", "Orc Warrior", SN.NAME_MODES.NONE, false), tok("k", "Kaela", SN.NAME_MODES.OWNER, true), tok("g", "Goblin", SN.NAME_MODES.HOVER, false)];
const player = { isGM: false }, gm = { isGM: true };
const asPlayer = PB.withPictures({ options: toks.map(t => ({ id: t.id, label: t.name, token: t })) }, t => SN.tokenNameShown(t, player));
console.log("as a player:", asPlayer.options.map(x => `${x.label}: ${x.img}, name ${x.hideName ? "hidden" : "shown"}`).join(" | "));
const asGM = PB.withPictures({ options: toks.map(t => ({ id: t.id, label: t.name, token: t })) }, t => SN.tokenNameShown(t, gm));
console.log("as the GM:", asGM.options.map(x => `${x.label} ${x.hideName ? "hidden" : "shown"}`).join(" | "));
const mixed = { options: [{ id: "o", label: "Orc Warrior", token: toks[0] }, { id: "no", label: "No ricochet" }] };
console.log("mixed unchanged:", PB.withPictures(mixed) === mixed, "| pics: false unchanged:", PB.withPictures({ ...mixed, pics: false, options: [mixed.options[0]] }).options[0].img === undefined);

console.log("--- (4) the name's visibility (Foundry's token name display)");
for (const [k, m] of Object.entries(SN.NAME_MODES)) console.log(`${k}: player not owner ${SN.nameShown({ mode: m })}, owner ${SN.nameShown({ mode: m, owner: true })}, GM ${SN.nameShown({ isGM: true, mode: m })}`);

console.log("--- (5) R8: names that ping, Actions that open their card");
console.log(SN.pingLink("Orc Warrior", "Scene.s.Token.o"));
console.log(SN.cardLink("Judge", "Actor.a.Item.j"));
console.log("no uuid: plain text:", SN.cardLink("Rally", "") === "Rally");
console.log(SN.linkFirst("Orc Warrior moves next to <b>Orc Warrior</b>", "Orc Warrior", "[ping]"));
console.log("not inside a tag:", SN.linkFirst('<span title="Orc Warrior">x</span> Orc Warrior', "Orc Warrior", "[ping]"));
console.log("no tooltip on a link:", !/title=|data-tooltip/.test(SN.pingLink("A", "b") + SN.cardLink("A", "b")));

console.log("--- (6) the Charge (G7): its reasons, its words, the tie button");
for (const p of [{ need: 1, min: 3, max: 7 }, { need: 9, min: 3, max: 7 }, { need: 4, min: 3, max: 7, line: false }, { need: 4, min: 3, max: 7 }]) console.log(JSON.stringify(p), "->", JSON.stringify(SF.chargeReason(p)));
const W = o => SF.chargeWords({ min: 3, max: 7, rw: "Reach", name: "Orc Warrior", stopSq: 4, ...o });
console.log("before a target:", JSON.stringify(W({})), "| none can be:", JSON.stringify(W({ none: true })));
console.log("picked:", JSON.stringify(W({ target: true })));
console.log("blocked, out of Reach:", JSON.stringify(W({ target: true, blocked: true, inReach: false })));
console.log("blocked, in Reach:", JSON.stringify(W({ target: true, blocked: true, inReach: true })));
console.log("too far:", JSON.stringify(W({ target: true, tooFar: true, inReach: false })));
console.log("too close:", JSON.stringify(W({ target: true, short: true })));
console.log("an end chosen out of Reach:", JSON.stringify(W({ target: true, inReach: false })));
console.log("tie:", SF.tieFlipHtml(true, "left"), SF.tieFlipHtml(true, "right"), SF.tieFlipHtml(false));
console.log("labels:", SF.tieLabel("left"), "/", SF.tieLabel("right"));
console.log("blocked: the button still reads Charge:", SF.chargeButtons({ target: true, blocked: true }).goLabel);

console.log("--- (7) L2 B: the end squares");
const sqs = [0, 1, 2, 3, 4, 5, 6];
console.log("ends from 3, last 5:", SF.chargeEnds(sqs, 3, 5).join(","), "| last beyond the line:", SF.chargeEnds(sqs, 3, 20).join(","));
const cells = sqs.map(n => ({ i: 0, j: n }));
console.log("a click on square 4:", SF.chargeEndAt(cells, SF.chargeEnds(sqs, 3, 5), { i: 0, j: 4 }), "| on square 1 (under the minimum):", SF.chargeEndAt(cells, SF.chargeEnds(sqs, 3, 5), { i: 0, j: 1 }), "| off the line:", SF.chargeEndAt(cells, SF.chargeEnds(sqs, 3, 5), { i: 2, j: 4 }));
console.log("a large creature (2 x 2), a click inside its space at square 5:", SF.chargeEndAt(cells, SF.chargeEnds(sqs, 3, 5), { i: 1, j: 5 }, 2, 2));

console.log("--- (8) the code");
const mv = (src("module/move.mjs") + src("module/chargepick.mjs")), cb = src("module/combat.mjs"), hud = src("module/hud.mjs"), css = src("styles/hud.css"), ov = src("styles/overlays.css");
console.log("the Charge: every enemy a row:", mv.includes("pickEl.innerHTML = cands.map(x => creatureRowHtml("), "| its title links its card:", mv.includes("<b>${cardLink(cardName, cardUuid)}</b>"), "| an end square clicked:", mv.includes("chargeEndAt(info.full.cells, info.ends, cellAt(p), W, H)"), "| no Charge anyway:", !/goLabel: blocked \? "Charge anyway"/.test(src("module/sitframe.mjs")));
console.log("the squad in the middle:", cb.includes("pickBar({ hold: false, mid: true,"), "| the middle slot:", hud.includes("export function hudMidSlot()"), "| it stays there:", hud.includes('.hud-ask > .twod12-linebar:not(.ask-mid)'));
console.log("the links' listener:", hud.includes("installNameLinks();"), "| the map hover outlines a row:", src("module/pickbar.mjs").includes('Hooks.on("hoverToken"') && mv.includes('Hooks.on("hoverToken"'));
for (const sel of [".lb-opts.lb-cl {", ".lb-opts.lb-cl.nonames", "button.lb-cr.on img", "button.lb-cr.hover", "button.lb-cr:disabled", ".twod12-linebar.ask-mid .lb-acts { margin-top: auto;", "text-decoration-style: dashed;"]) console.log(`hud.css ${sel}:`, css.includes(sel));
console.log("the floating bar too:", ov.includes(".twod12-linebar .lb-opts.lb-cl") && ov.includes(".twod12-linebar button.lk"));
