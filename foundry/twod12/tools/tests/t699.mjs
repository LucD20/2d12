// Run with: node tools/tests/run.mjs t699 (build the packs first)
// v0.1.FX (Effects review R12): "only N at a time" (ifAppliedAgain.exclusiveGroup) ends the oldest one, whichever client gave them and after a reload:
// the order is the server's time of each (flag appliedAt), not a count each client keeps from its own start. One on a creature the user doesn't own is
// deleted by the GM (the socket message deleteEffect), where the user's own delete was refused.
import { lab } from "./fxlab.mjs";
const { K, E, RQ, item, put, say, done, names } = await lab();
const F = "twod12", GROUP = { ifAppliedAgain: { stacking: "none", exclusiveGroup: "lab-song", exclusiveGroupMax: 2 } };
const orcs = [1, 2, 3].map(() => K.actor("Orc Warrior")), du = K.actor("Durgan (level 1)");
[...orcs, du].forEach((a, i) => K.place(a, i, 0));
const song = item("Lab Song", GROUP), who = () => [...orcs, du].map((a, i) => (names(a).includes("Lab Song") ? (i < 3 ? `Orc ${i + 1}` : "Durgan") : "")).filter(Boolean);
let clock = 1000;
game.time = { ...(game.time ?? {}), get serverTime() { return clock; } };
const give = async a => { clock += 1000; const e = await put(a, song, { origin: du }); return e; };

console.log("--- 1. the most is 2: the third ends the first");
await give(orcs[0]); await give(orcs[1]); await give(orcs[2]);
say("given to Orc 1, Orc 2, Orc 3: still has it", who(), ["Orc 2", "Orc 3"]);

console.log("--- 2. a reload in between, or another client's count");
for (const a of orcs) await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
const list = []; for (const a of orcs.slice(0, 2)) list.push(await give(a));
list[0].flags[F].appliedSeq = 57; list[1].flags[F].appliedSeq = 1;   // Orc 1's was given before a reload (count 57), Orc 2's is the first after it
await give(orcs[2]);
say("Orc 1's (count 57), a reload, Orc 2's (count 1), Orc 3's: still has it", who(), ["Orc 2", "Orc 3"]);
say("each carries its time", orcs.slice(1).map(a => a.effects.find(e => e.name === "Lab Song").getFlag(F, "appliedAt")), [6000, 7000]);

console.log("--- 3. a player gives it: the GM ends the one on a creature the player doesn't own");
const sent = []; game.socket.emit = (ch, m) => sent.push([ch, m]);
const orc2 = orcs[1], fx2 = orc2.effects.find(e => e.name === "Lab Song");
let refused = 0; const del = orc2.deleteEmbeddedDocuments;
Object.defineProperty(orc2, "isOwner", { value: false, configurable: true }); orc2.deleteEmbeddedDocuments = async () => { refused++; throw new Error("User Player lacks permission to delete ActiveEffect"); };
await give(du);
say("the player's own delete isn't tried", refused, 0);
say("the GM is asked", sent, [["system.twod12", { type: "deleteEffect", actorUuid: orc2.uuid, effectId: fx2.id }]]);
orc2.deleteEmbeddedDocuments = del; await fx2.delete();   // what the GM's client does with the message (damage.mjs)
say("then: still has it", who(), ["Orc 3", "Durgan"]);

console.log("--- 4. as before: within one moment the client's own count orders them, and the most 1");
const one = (id, at, seq) => ({ id, name: id, origin: du.uuid, disabled: false, flags: { [F]: { appliedAt: at, appliedSeq: seq, ifAppliedAgain: { exclusiveGroup: "g", exclusiveGroupMax: 1 } } }, getFlag(s, k) { return this.flags[s]?.[k]; } });
const run = async (fx, max) => { const gone = [], a = { uuid: "Actor.x", effects: fx, deleteEmbeddedDocuments: async (t, ids) => gone.push(...ids) }; await RQ.enforceExclusivity(a, du.uuid, { exclusiveGroup: "g", exclusiveGroupMax: max }, { actors: [a] }); return gone; };
say("one moment, counts 5, 4: only 2 at a time ends count 4", await run([one("n5", 9, 5), one("n4", 9, 4)], 2), ["n4"]);
say("only 1 at a time: both go", await run([one("late", 9, 1), one("early", 3, 8)], 1), ["early", "late"]);
done();
