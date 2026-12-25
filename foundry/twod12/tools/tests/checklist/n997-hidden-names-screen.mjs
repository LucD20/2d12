// foundry/tested-by-code.md, n997-hidden-names-screen (v0.0.997): the names a token hides, everywhere on a player's screen (namemask.mjs watchScreen).
// The watching itself needs a page: it was run in a browser on 2026-12-25 (HUD, window, dialog, notice, tooltip, journal). Here: what is ours, and the map.
import { check, done, src } from "./_kit.mjs";
import { rag } from "./_rag.mjs";
const K = await rag(), [N, S, FO] = await Promise.all(["namemask", "sitnames", "flankoverlay"].map(K.mod));
const el = (own, inside = "") => ({ nodeType: 1, matches: s => s.split(",").some(x => own.includes(x.trim())), querySelector: s => (s.split(",").some(x => inside.includes(x.trim())) ? {} : null) });
const twod = '[class*="twod12"]';
check("ours: a bar, a window of the system, Foundry's dialog with our content", N.isOurs(el([twod])) && N.isOurs(el([".application", twod])) && N.isOurs(el([".application"], [".window-content .twod12"])));
check("not ours: a journal with our links, the chat, another window", !N.isOurs(el([twod, ".journal-sheet"])) && !N.isOurs(el([twod], [".chat-log"])) && !N.isOurs(el([".application"])) && !N.isOurs({ nodeType: 3 }));
const tok = (name, displayName, pc = false) => ({ name, document: { displayName, isOwner: false }, actor: { name, hasPlayerOwner: pc } });
const row = { flankers: [{ token: tok("Orc Warrior", 0), boons: 2, cancels: [] }, { token: tok("Durgan Stone", 0, true), boons: 1, cancels: [] }] };
game.user.isGM = true; const gm = FO.flankedText(row); game.user.isGM = false; const pl = FO.flankedText(row);
check("the flanking label", gm === "Flanked: Orc +2 · Durgan +1" && pl === "Flanked: Creature +2 · Durgan +1", [gm, pl]);
check("a name shown on a hover stays", S.seenName(tok("Ogre", 30)) === "Ogre" && S.seenName(tok("Ogre", 0)) === "Creature");
const old = game.scenes; game.scenes = { viewed: { tokens: [{ name: "Orc Warrior", displayName: 0, actorId: "o", actor: { name: "Orc Warrior" } }] } };
const a = N.maskText("3 squares toward Orc Warrior"); game.user.isGM = true; const b = N.maskText("3 squares toward Orc Warrior"); game.scenes = old;
check("a plate on the map: for a player, not for the GM", a === "3 squares toward Creature" && b === "3 squares toward Orc Warrior", [a, b]);
check("it starts when the world is ready, and every plate asks", /Hooks\.once\("ready", \(\) => \{ try \{ watchScreen\(\)/.test(src("module/twod12.mjs")) && /P\.Text\(maskText\(/.test(src("module/mapmark.mjs")));
done();
