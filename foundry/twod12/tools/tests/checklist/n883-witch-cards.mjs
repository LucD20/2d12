// foundry/to-test.md, n883-witch-cards (v0.0.883): "Hexing Stare, Crooked Step and Feed on Misery".
// Do: Open Tirza (level 1)'s sheet and the Witch's class window; read Hexing Stare, Lay a Hex, Crooked Step and Feed on Misery.
// Expect: Evil Eye is gone: Hexing Stare has its text. The class window's Features are Hexing Stare, Lay a Hex, Hold the Hex and Feed on
// Misery. Crooked Step has no [Witch]; Feed on Misery shows [Witch].
import { kit, check, needsEyes, done } from "./_kit.mjs";
const K = await kit();
const t = K.actor("Tirza (level 1)");
const AC = await K.mod("actioncard"), CM = await K.mod("cardmodel"), CL = await K.mod("classlevels"), CW = await K.mod("classwindow");
const card = async it => K.text(await AC.buildSoloCard(it, { actor: t }));   // the card every face draws (the sheet's, the class window's)

// Evil Eye is gone: no compendium document names it (any pack, any field), Tirza owns none
const evil = Object.entries(K.raw).flatMap(([p, l]) => l.filter(j => /evil.?eye/i.test(JSON.stringify(j))).map(j => `${p}: ${j.name}`));
check("Evil Eye is gone: no compendium document names it, Tirza has no such item", !evil.length && !t.items.some(i => /evil.?eye/i.test(i.name)), evil);
// Hexing Stare has its text: the Mind Save, Riled 2 / Riled 1 for 1 round, no effect on Tier 3 (the card that was Evil Eye's)
const hs = K.own(t, "Hexing Stare", "action"), hsCard = hs ? await card(hs) : "";
check("Tirza has Hexing Stare, a Witch Feature (Round, 1 AP)", !!hs && hs.system.category === "Witch Feature" && /Round · 1 AP/.test(hsCard), hsCard.slice(0, 200));
check("Hexing Stare's card has Evil Eye's text: Save Mind; Tier 1 Riled 2 (1 round); Tier 2 Riled 1 (1 round); Tier 3 No effect",
  /Save Mind Tier 1 .*\{Riled 2\} \(1 round\)\. Tier 2 .*\{Riled 1\} \(1 round\)\. Tier 3 No effect\./.test(hsCard) && /Your gaze settles on them/.test(hsCard), hsCard);
const lay = K.own(t, "Lay a Hex", "action"), layCard = lay ? await card(lay) : "";
check("Lay a Hex's card: Round, 0 AP, \"Your next [Spell] Action this turn gains the [Witch] trait.\"", /Round · 0 AP/.test(layCard) && /Effect Your next \[Spell\] Action this turn gains the \[Witch\] trait\./.test(layCard), layCard);

// the class window's Features: the Witch class item's level 1, as the window's model lists it (classlevels.mjs levelModel, classwindow.mjs itemInfo)
const cls = K.own(t, "Witch", "class"), info = u => CW.itemInfo(fromUuidSync(u));
const model = CL.levelModel(cls.system, 1, { info });
const feats = model.sections.find(s => s.s.title === "Features");
const names = (feats?.list ?? []).map(u => info(u)?.name ?? `(missing ${u})`);
check("the class window's Features (granted) are Hexing Stare, Lay a Hex, Hold the Hex and Feed on Misery, in that order", feats?.kind === "granted" && names.join(", ") === "Hexing Stare, Lay a Hex, Hold the Hex, Feed on Misery", names);
const packCls = K.item("Witch", "classes"), packNames = (CL.sectionsAt(packCls.system, 1).find(s => s.title === "Features")?.items ?? []).map(u => fromUuidSync(u)?.name);
check("the compendium's Witch class lists the same four", packNames.join(", ") === "Hexing Stare, Lay a Hex, Hold the Hex, Feed on Misery", packNames);
check("Tirza's sheet has all four from that section (Class tab: Feed on Misery a Feature, the three Actions under Features)", (() => { const s = CW.classTabSections(t, cls); return s.granted.map(g => g.it.name).join() === "Feed on Misery" && (s.picks.find(p => p.title === "Features")?.items ?? []).map(i => i.name).join(", ") === "Hexing Stare, Lay a Hex, Hold the Hex"; })());

// Crooked Step has no [Witch]
const cs = K.own(t, "Crooked Step", "action"), csModel = CM.cardModel(cs, { actor: t }), csCard = await card(cs);
check("Crooked Step has no [Witch]: not in its traits, not on its card's trait line", !cs.system.traits.has("witch") && !csModel.traits.includes("witch") && !/Witch/.test(csCard.split("Distance:")[0]), csCard.slice(0, 300));
check("Hexing Stare, Lay a Hex and Hold the Hex show [Witch]", ["Hexing Stare", "Lay a Hex", "Hold the Hex"].every(n => K.own(t, n, "action").system.traits.has("witch")) && /Witch/.test(hsCard.split("Distance:")[0]) && /Witch/.test(layCard.split("Target:")[0]));
// Feed on Misery shows [Witch]: the Feature's card (actioncard.mjs buildFeatureCard draws system.traits)
const fom = K.own(t, "Feed on Misery", "feature"), fomCard = await card(fom);
const fomTraits = [...(fom.system.traits ?? [])], packFom = K.rawItem("Feed on Misery", "features");
check("Feed on Misery shows [Witch]: its card has the Witch trait word", /\bWitch\b/.test(fomCard.replace(/^Feed on Misery Feature/, "")),
  { card: fomCard.slice(0, 160), itemTraits: fomTraits, packJsonTraits: packFom?.system?.traits ?? "(no traits key in packs/_source/features/feed-on-misery.feature.json)", note: "tools/party1-playtest.mjs writes traits: [\"witch\"]; data.mjs FeatureData has no traits field, so the build drops it and buildFeatureCard has nothing to draw" });
needsEyes("That the sheet's rows and the class window open these cards and look right (the cards' text and the window's list are checked).");
done();
