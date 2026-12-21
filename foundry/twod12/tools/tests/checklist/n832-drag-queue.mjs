// foundry/to-test.md, n832-drag-queue (v0.0.832): "Several pieces of one movement are each paid once". (Do / Expect: see foundry/to-test.md.)
import { mv, check, needsEyes, done } from "./_mv.mjs";
const { K, MP } = await mv();
const ave = K.actor("Aveline (level 1)"), walk = ave.system.moveSpeed;
let s = {}, spent = 0;
for (const c of [2, 2]) { const r = MP.spendState(s, { cost: c, walk }); spent += r.spent; s = r.next; }
check(`two quick drags of 2: 4 squares in all, one Advance (${walk} squares) paid once (movepay.mjs spendState)`, spent === 1 && s.moveLeft === walk - 4, { spent, left: s.moveLeft });
let e = { evadeMove: 2 }, out = [];
for (const c of [1, 1, 1]) { const r = MP.spendState(e, { cost: c, walk }); out.push(r); e = r.next; }
check("an Evade of 2 dragged 1 square twice ends after its squares; a third square is never free (it starts an Advance)", out[1].evadeEnded && out[2].useEvade === 0 && out[2].spent === 1, out.map(r => ({ useEvade: r.useEvade, spent: r.spent, ended: r.evadeEnded })));
needsEyes("The waypoint path and the quick drags on the live map (Foundry's movement events arriving in pieces), and no console error.");
done();
