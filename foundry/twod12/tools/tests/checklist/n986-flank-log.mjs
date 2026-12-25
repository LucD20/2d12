// foundry/tested-by-code.md, n986-flank-log (v0.0.986): Darting Blade flanks with the blade its Setup draws; the log's Flanking and a Charge's squares (Lucas's fight, 2026-12-25).
import { mapKit, aim, use, check, done } from "./_a-map.mjs";
import { fight, table, until } from "./_b-table.mjs";
import { actionOf } from "./_kit-chain.mjs";
const K = await mapKit(); await table();
const EL = await K.mod("enclog"), LF = await K.mod("logfacts"), P = await K.mod("chargepick"), FL = await K.mod("flanking");
EL.registerEncLogHooks();
// round 3 of his fight: the orc on L7, Sylwen on M8 with the bow in hand, Tobin opposite on K6 with a Dirk
const syl = K.actor("Sylwen (level 1)"), tob = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior"), ave = K.actor("Aveline (level 1)");
K.place(orc, 11, 6); K.place(syl, 12, 7); const t = K.place(tob, 10, 5), a = K.place(ave, 2, 2);
const c = await fight(K, [syl, tob, orc, ave]);
const acts = () => EL.logOf(c).filter(e => e.k === "act");
/** The Action used: did its roll have Flanking, and what its log line says. */
async function strike(who, name) {
  const n = acts().length; aim(who, orc);
  const r = await use(K, who, actionOf(who, name), { tier: 2, opts: { free: true } });
  await until(() => acts().length > n);
  const e = acts().at(-1)?.d ?? {};
  return { name: e.name, roll: r.lines.some(l => l.name === "Flanking" && l.state === "on"), src: (e.roll?.src ?? []).filter(s => /^Flanking/.test(s.by)).length, log: e.tg?.[0]?.flank ?? 0 };
}
const both = (text, r, want) => check(text, !!r.src === want && !!r.log === want, r);
const held = () => syl.itemTypes.weapon.filter(w => w.system.wielded && w.name !== "Fists").map(w => w.name).join(", ");
check("Sylwen holds the bow, no blade", /Bow/.test(held()) && !/Dirk/.test(held()), held());
check("the bow alone threatens no one, so nobody else gains from it", FL.flankingFor(tob.token.object, orc.token.object).boons === 0);
const dart = await strike(syl, "Darting Blade");
check("Darting Blade with the bow in hand: Flanking in its window", dart.roll, dart);
both("1 Boon for it in the roll, and the log says so", dart, true);
check("the blade was drawn by its Setup", /Dirk/.test(held()), held());
both("Tobin's Basic Attack, opposite the blade: in the log's Flanking too", await strike(tob, /basic attack/i), true);
await a.update({ x: 1000, y: 700 }); await t.update({ x: 1200, y: 500 });   // Aveline K8, Tobin M6: opposite sides of L7
both("Smite, opposite Tobin", await strike(ave, "Smite"), true);
await t.update({ x: 1000, y: 600 }); await syl.token.update({ x: 2000, y: 1500 });   // Tobin beside Aveline, nobody opposite (Tobin itself has Gang Up)
both("Aveline's Basic Attack with nobody opposite: none, in the roll and in the log", await strike(ave, /basic attack/i), false);
check("a Flanking named for its target counts, on a Save (a Bane there) too", LF.flankOf({ sources: [{ name: "Flanking (Orc Warrior)", boons: 1, bb: "field" }] }) === 1 && LF.flankOf({ sources: [{ name: "Flanking", banes: 1 }] }) === 1 && LF.flankOf({ sources: [{ name: "Prone", boons: 1 }] }) === 0 && LF.flankOf(null) === 0);

// a Charge's squares: during the animation doc.x is still the first square
const tl = cell => ({ x: cell.j * 100, y: cell.i * 100 }), go = { path: { cells: [{ i: 5, j: 15 }, { i: 6, j: 14 }, { i: 7, j: 13 }], tl }, stop: { i: 7, j: 13 } };
const at = src => JSON.stringify((({ x, y }) => [x, y])(P.settledAt({ x: 1500, y: 500, _source: src }, go)));
check("the saved position, once it has left the first square (stopped on the way too)", at({ x: 1400, y: 600 }) === "[1400,600]");
check("not saved yet: the line's own last square", at({ x: 1500, y: 500 }) === "[1300,700]" && at(undefined) === "[1300,700]");
check("a line move's shape (Hallowed Stance's Advance)", JSON.stringify(P.settledAt({ x: 0, y: 0 }, { cells: go.path.cells, tl, stop: go.stop })).includes('"x":1300'));
const co = [...c.combatants].find(x => x.actor === orc) ?? c.combatants.find(x => x.actorId === orc.id), od = orc.token;
await od.update({ x: 1500, y: 500 }); await syl.token.update({ x: 1000, y: 500 });
od.move = async pts => { const e = pts.at(-1); od._source = { ...od._source, x: e.x, y: e.y }; };   // Foundry's: the square is saved, doc.x is still being animated
await co.setFlag("twod12", "charge", { min: 3, max: 5, stopRange: 1 }); aim(orc, syl);
const n = K.map.els.length, opened = P.openChargePicker(co, od), bar = K.map.els.slice(n).find(e => /chargebar/.test(e.className ?? ""));
const go2 = bar?.querySelector(".lb-w-go"); if (go2) { go2.disabled = false; go2.click(); }
const chg = () => EL.logOf(c).filter(e => e.k === "move" && e.d.mode === "Charge").at(-1)?.d;
await until(() => chg());
check("the Charge's own log line: from P6 to L6, 4 squares", opened && chg()?.from === "P6" && chg()?.to === "L6" && chg()?.n === 4, chg());
done();
