// Run with: node tools/tests/run.mjs (or node tools/tests/t658.mjs; build the packs first)
// v0.0.992 (Lucas, 2026-12-25: "Apply condition: C, with the count down not having second, it disappears if you click anywhere else"): a click puts the
// condition on at once, its strip corrects it in place (condstrip.mjs, effects.mjs amendEffect). Here the real items, on a stand-in of a creature.
import { rag, check, done } from "./checklist/_rag.mjs";
const K = await rag();
const [E, S, C, RQ] = await Promise.all(["effects", "condstrip", "conditions", "rulequery"].map(K.mod));
const orc = K.actor("Orc Warrior"), kaela = K.actor("Kaela (level 1)"), it = n => K.item(n, "conditions"), f = k => [...orc.effects][0]?.flags.twod12[k];
const names = () => [...orc.effects].map(e => e.name).sort().join(", ") || "none", clear = () => orc.deleteEmbeddedDocuments("ActiveEffect", [...orc.effects].map(e => e.id));
/** On with its defaults, then each button in turn, as the strip does it. */
async function put(name, ...clicks) {
  await clear();
  const item = it(name), ch = C.condChoices(item.system), asked = await S.askFirst(item, orc);
  await E.createEffect(orc, item, E.originInfo(orc.uuid), asked.over);
  const fx = [...orc.effects].find(e => e.flags.twod12.effectUuid === item.uuid), id = fx.id;
  for (const [k, v] of clicks) await E.amendEffect(fx, item, C.overOf(S.stateAfter(S.stateOf(fx), k, v), ch));
  return { fx, same: fx.id === id, says: C.condShort(name, S.stateOf(fx), ch) };
}
let r = await put("Hindered"); check("one click: Hindered, until removed", names() === "Hindered" && r.says === "Hindered" && f("duration").until === "", [names(), r.says]);
r = await put("Hindered", ["value", "2"], ["dur", "eot"]); check("then 2 and EoT: the same Effect, Hindered 2 (EoT)", r.same && names() === "Hindered 2" && f("value") === 2 && f("ends").duration.until === "endOfTurn" && r.says === "Hindered 2 (EoT)", [names(), r.says, f("ends")]);
r = await put("Hindered", ["value", "2"], ["value", "0"]); check("back to None: no value, no number in its name", names() === "Hindered" && f("value") == null && r.says === "Hindered", [names(), f("value")]);
r = await put("Vulnerable", ["value", "3"], ["dur", "fading"]); check("Vulnerable 3 (Fading) lasts 3 rounds", f("remaining") === 3 && r.says === "Vulnerable 3 (Fading)", r.says);
r = await put("Vulnerable", ["dur", "fading"], ["value", "2"]); check("and follows its value", f("remaining") === 2);
r = await put("Pressed", ["rounds", "3"], ["dur", "own"]); check("3 rounds, then until removed: no end is left", !f("ends").duration && f("duration").until === "", f("ends"));
r = await put("Staggered", ["x", "encounter"]); check("Staggered names Encounter: its name and its rule", /Staggered \(Encounter\)/.test(names()) && JSON.stringify(f("rules")).includes("action:frequency:encounter"), [names(), f("rules")]);
check("and the rules read it", RQ.effectRules(r.fx).some(x => x.blocksActions));
await clear();
const im = it("Imperiled"); await E.createEffect(orc, im, E.originInfo(kaela.uuid), { duration: { until: "", rounds: 1 } });
const top = [...orc.effects].find(e => e.name === "Imperiled"); await E.amendEffect(top, im, { duration: { until: "rounds", rounds: 2 } });
const low = [...orc.effects].find(e => e.flags.twod12.linkedTo === top.id);
check("what it brings (Vulnerable 3) lasts as long", low?.name === "Vulnerable 3" && low.flags.twod12.remaining === 2 && low.flags.twod12.ends.duration.rounds === 2, [names(), low?.flags.twod12.ends]);
await clear();
check("asked first: a source, Dazed's value, another type; nothing else", S.askedFirst(it("Provoked").system) === "origin" && S.askedFirst(it("Dazed").system) === "value" && S.askedFirst(it("Staggered").system, { add: true }) === "x" && !S.askedFirst(it("Prone").system) && !S.askedFirst(it("Hindered").system, { add: true }));
const cs = [{ id: "t1", uuid: "A1", name: "Orc", img: "o.png", num: 1 }, { id: "t2", uuid: "A2", name: "Secret", img: "s.png", num: 2, hideName: true }];
const ask = S.stripHtml({ name: "Provoked", sys: it("Provoked").system, st: S.freshState(it("Provoked").system), who: "Orc", ask: "origin", creatures: cs });
check("the source: pictures with numbers, a hidden name never written, no other row", ask.includes("Provoked: by whom?") && !ask.includes("Secret") && ask.includes('aria-label="Creature 2"') && (ask.match(/ac-row/g) ?? []).length === 1);
const on = S.stripHtml({ name: "Provoked", sys: it("Provoked").system, st: { value: 1, valued: true, dur: "own", rounds: 1, origin: "A2" }, who: "Orc", creatures: cs });
check("on: the source marked, Undo, no seconds, no hover text", /data-v="t2" aria-pressed="true"/.test(on) && on.includes('data-act="undo"') && !/closes in|title=|data-tooltip/.test(on) && !on.includes("Secret"));
const win = { W: 1000, bottom: 700, w: 336, h: 200 }, tok = { left: 450, right: 550, top: 300, bottom: 400 };
check("its place: away from the palette, else past it, else inside", JSON.stringify([S.stripPlace({ ...win, token: tok, pal: { left: 560, right: 950 } }), S.stripPlace({ ...win, W: 1400, token: { ...tok, left: 100, right: 200 }, pal: { left: 210, right: 600 } }), S.stripPlace({ ...win, token: { ...tok, top: 650 } })]) === JSON.stringify([{ left: 104, top: 300 }, { left: 610, top: 300 }, { left: 560, top: 492 }]),
  [S.stripPlace({ ...win, token: tok, pal: { left: 560, right: 950 } }), S.stripPlace({ ...win, W: 1400, token: { ...tok, left: 100, right: 200 }, pal: { left: 210, right: 600 } }), S.stripPlace({ ...win, token: { ...tok, top: 650 } })]);
const MP = await K.mod("mappick"); check("a click on the map: the smaller of two creatures in one square", MP.boxAt([{ id: "big", x: 0, y: 0, w: 200, h: 200 }, { id: "small", x: 100, y: 100, w: 50, h: 50 }], { x: 120, y: 120 }) === "small" && MP.boxAt([], { x: 0, y: 0 }) === null);
done();
