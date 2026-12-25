// foundry/tested-by-code.md, n996-hidden-names-chat (v0.0.996): a hidden name in the Turn dock and the chat (namemask.mjs), and whose names are hidden.
import { check, done, src } from "./_kit.mjs";
import { table } from "./_b-table.mjs";
const K = await table(), [N, D, S] = await Promise.all(["namemask", "turndock", "sitnames"].map(K.mod));
const m = (o, so) => N.masker(o, so), hid = { hidden: ["Orc Warrior (a copy)"], shown: ["Orc Chief", "Durgan"] };
check("the name, with or without its parenthesis, in a sentence and as a possessive", m(hid)("Durgan hits Orc Warrior. Orc Warrior's Save; Orc Warrior (a copy)") === "Durgan hits Creature. Creature's Save; Creature", m(hid)("Durgan hits Orc Warrior. Orc Warrior's Save; Orc Warrior (a copy)"));
check("part of a longer word or name is no name", m({ hidden: ["Orc"], shown: ["Orc Chief"] })("Orcish, Orc Chief, Orc") === "Orcish, Orc Chief, Creature");
check("nothing hidden: nothing to do", m({ hidden: [], shown: ["Orc"] }) === null);
check("one-line messages: the first name too, unless a shown creature has it", m({ hidden: ["Ogre Chieftain"], shown: ["Durgan"] }, { short: true })("Ogre thaws") === "Creature thaws" && m(hid, { short: true })("Orc thaws") === "Orc thaws" && m({ hidden: ["Ogre Chieftain"] })("Ogre thaws") === "Ogre thaws");
const g = m({ hidden: ["Guard", "Fire Elemental"], terms: ["Guard", "Fire"] }, { short: true });
check("a creature named like a rule: the rule's words stay", g("gains Guard 2, takes 5 Fire damage") === "gains Guard 2, takes 5 Fire damage" && g("Guard") === "Creature" && g("Guard's turn") === "Creature's turn" && g(" Fire ") === " Creature ", ["gains Guard 2, takes 5 Fire damage", "Guard", "Guard's turn", " Fire "].map(g));
// whose names: a real scene of tokens, Foundry's default (Display Name: none) on each
const du = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), wolf = { id: "w", name: "Ash Wolf", hasPlayerOwner: false, prototypeToken: { name: "Ash Wolf", displayName: 0, isOwner: false } };
Object.defineProperty(du, "hasPlayerOwner", { value: true, configurable: true }); Object.defineProperty(orc, "hasPlayerOwner", { value: false, configurable: true });
const tok = (a, name, displayName = 0) => ({ name, actor: a, actorId: a.id, displayName, isOwner: false }), scene = (...tokens) => ({ viewed: { tokens }, active: null, get: () => null }), old = [game.scenes, game.actors];
game.user.isGM = false; game.scenes = scene(tok(du, "Durgan"), tok(orc, "The Masked One")); game.actors = [wolf];
const n = N.namesNow();
check("a player's character keeps its name with Foundry's default; the orc's token and its actor's name are hidden", n.shown.includes("Durgan") && n.hidden.includes("The Masked One") && n.hidden.includes(orc.name) && !n.hidden.includes("Durgan"), n);
check("an NPC with no token there any more: its own setting", n.hidden.includes("Ash Wolf"), n.hidden);
check("the turn order too: a party member is never Creature", S.orderName({ name: "Durgan", token: tok(du, "Durgan"), actor: du }) === "Durgan" && S.orderName({ name: "Orc", token: tok(orc, "Orc"), actor: orc }) === "Creature");
[game.scenes, game.actors] = old;
// the dock's title: the viewer's name; the end card's: the real one (it is written for everyone)
K.place(du, 0, 0); K.place(orc, 1, 0); const cb = K.combat(orc, du), c = cb.turns[0];
Object.defineProperty(c.token.document ?? c.token, "displayName", { value: 0, configurable: true }); Object.defineProperty(c.token.document ?? c.token, "isOwner", { value: false, configurable: true });
check("the dock says Creature, the end card is written with the name", D.modelFor(cb, c, { nameOf: S.orderName }).who === "Creature" && D.modelFor(cb, c).who === "Orc Warrior", [D.modelFor(cb, c, { nameOf: S.orderName }).who, D.modelFor(cb, c).who]);
const main = src("module/twod12.mjs"), hooks = [...main.matchAll(/^Hooks\.on\("renderChatMessageHTML", (.*)$/gm)].map(x => x[1]);
check("it is the last thing done to a message, and the dock and the callouts ask for it", /maskMessage/.test(hooks.at(-1)) && /maskEl\(dock\)/.test(src("module/turndock.mjs")) && /maskEl\(card\)/.test(src("module/triggerfx.mjs")), hooks.at(-1));
done();
