// foundry/to-test.md, n946-gates (v0.0.946): "A Gate's Actions show with their Gate".
// Setup: Import a new Ragde (level 1). In each step look at his sheet's Actions tab and at his Token HUD's Actions and Reactions.
// Do: Look with no Gate active.
// Expect: Channel Elements is there. Elemental Blast (Earth) and (Fire), Living Stone and Heat Haze are not, though the Build tab lists them.
// Do: Use Channel Elements for the Earth Gate.
// Expect: The sheet and the HUD change by themselves: they show Elemental Blast (Earth) and Living Stone.
// Do: On his next turn, switch to the Fire Gate.
// Expect: They show Elemental Blast (Fire) and Heat Haze instead.
// Do: Delete the Gate's Effect.
// Expect: All four are gone again.
// Do: With the Earth Gate active, let an Orc Warrior hit him with a Strike.
// Expect: The Strike still offers Living Stone.
// On the whole system started (_x-d.mjs): the sheet drawn from its template, the HUD as hud.mjs draws it (left alone after each change: it redraws by
// itself), Channel Elements by its Mode's button on the card that opens, an orc's Strike and the Reactions message.
import { bench, check, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, GATED = ["Elemental Blast (Earth)", "Bedrock Fist", "Elemental Blast (Fire)", "Living Stone", "Heat Haze"];
const ragde = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior");
await T.fight([ragde, 2, 2], [orc, 3, 2]); T.aim(ragde);
const tab = async (t, h = null) => { h ??= await T.hud(ragde); await T.press(`[data-hud="tab"][data-tab="${t}"]`, h, 260); return names(".hb-ln b"); };
const names = sel => [...(T.page.getElementById("twod12-hud")?.querySelectorAll(sel) ?? [])].map(b => K.text(b.innerHTML));
const inSheet = async t => { const s = await T.sheet(ragde, t), x = s.tab?.textContent ?? ""; await ragde.sheet.close(); return x; };
/** What the sheet's Actions tab and the HUD's Actions and Reactions show of the four, and of Channel Elements. */
const look = async () => { const s = await inSheet("actions"), h = await T.hud(ragde), hud = [...await tab("rx", h), ...await tab("act", h)]; return { sheet: GATED.filter(n => s.includes(n)).sort().join(), hud: GATED.filter(n => hud.includes(n)).sort().join(), ce: s.includes("Channel Elements") && hud.includes("Channel Elements") }; };
const none = await look(), build = await inSheet("build");
check("no Gate: Channel Elements is there, on the sheet and the HUD", none.ce, none);
check("no Gate: the four aren't on the sheet or the HUD", none.sheet === "" && none.hud === "", none);
check("the Build tab lists the four", GATED.every(n => build.includes(n)), GATED.filter(n => !build.includes(n)));

const EARTH = "Bedrock Fist,Elemental Blast (Earth),Living Stone", FIRE = "Elemental Blast (Fire),Heat Haze", hudNow = () => GATED.filter(n => names(".hb-ln b").includes(n)).sort().join();
await tab("act"); await T.mode(ragde, "Channel Elements", "Earth Gate"); await T.pause(300); const byItself = hudNow();
const earth = await look();
check("the Earth Gate: the sheet and the HUD show Elemental Blast (Earth) and Living Stone", earth.sheet === EARTH && earth.hud === EARTH, earth);
check("the HUD changed by itself", /Elemental Blast \(Earth\)/.test(byItself) && !/Fire/.test(byItself), byItself);
await T.end(); await T.end(); T.aim(ragde); await T.mode(ragde, "Channel Elements", "Fire Gate"); await T.pause(300);
const fire = await look();
check("the Fire Gate on his next turn: Elemental Blast (Fire) and Heat Haze instead", fire.sheet === FIRE && fire.hud === FIRE, fire);
await ragde.effects.find(e => /Fire Gate/.test(e.name))?.delete(); await T.pause(300); const goneNow = hudNow();
const gone = await look();
check("the Gate's Effect deleted: all four are gone again", gone.sheet === "" && gone.hud === "" && gone.ce, gone);
check("the HUD drops them by itself", !!fire.hud && goneNow === "", goneNow);

// the Earth Gate, and an orc's Strike
T.aim(ragde); await T.mode(ragde, "Channel Elements", "Earth Gate"); await T.end(); T.aim(orc, ragde);
const n0 = K.messages.length, hit = await T.use(orc, "Basic Attack", w => T.roll(w, 2)), msg = hit.msgs.find(m => m.getFlag(F, "cc")); if (msg) T.damage(msg, false);
const rx = await T.until(() => K.messages.slice(n0).find(m => /data-twod12="rxUse"/.test(m.content)), 3000), text = rx ? await T.card(rx) : "";
check("with the Earth Gate, an orc's Strike offers Living Stone", /Living Stone 1R/.test(text) && /Strike → Ragde/.test(text), text || K.messages.slice(n0).map(m => K.text(m.content).slice(0, 200)));
needsEyes("The open sheet changing by itself (Foundry redraws it).");
done(); process.exit();
