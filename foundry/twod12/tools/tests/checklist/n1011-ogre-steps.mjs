// foundry/tested-by-code.md, n1011-ogre-steps (v0.1.6): a large creature's straight move over plain floor costs its squares, whatever Foundry's own price says (Lucas, 2026-12-26: 4 squares between the pews read 5).
import { mapKit, check, done } from "./_a-map.mjs";
import { table } from "./_b-table.mjs";
const K = await mapKit(); await table();
const M = await K.mod("move"), { rulerTrace } = await K.mod("rulertrace");
Object.defineProperty(canvas, "regions", { configurable: true, value: { placeables: [] } });
const ogre = K.place(K.actor("Ogre Chieftain"), 5, 5), tob = K.place(K.actor("Tobin (level 1)"), 1, 1);
CONFIG.Token.movement ??= {}; CONFIG.Token.movement.actions = { walk: { label: "Walk", getCostFunction: () => (from, to, step) => (globalThis.__dear ? step + 1 : step) } };
M.installDarknessCost();
const price = (doc, n, dear) => { globalThis.__dear = dear; const f = CONFIG.Token.movement.actions.walk.getCostFunction(doc, {}); let sum = 0; for (let k = 0; k < n; k++) sum += f({ i: doc.y / 100, j: doc.x / 100 - k }, { i: doc.y / 100, j: doc.x / 100 - k - 1 }, 1, {}); return sum; };
check("the Ogre's 4 squares cost 4 with Foundry's plain price", price(ogre, 4, false) === 4, price(ogre, 4, false));
check("and 4 when Foundry reads each step 1 dearer", price(ogre, 4, true) === 4, price(ogre, 4, true));
check("a Medium creature still takes Foundry's price (a homebrew region)", price(tob, 1, true) === 2, price(tob, 1, true));
const first = rulerTrace(); price(ogre, 4, true); const log = JSON.parse(rulerTrace());
check("rulerTrace: the first call starts, the second gives the steps with both prices", /Drag the token/.test(first) && log.length === 4 && log.every(l => l.foundry === 2 && l.out === 1), log[0]);
done();
