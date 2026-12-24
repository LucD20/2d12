// foundry/tested-by-code.md, n979-npc-hands-magic (v0.0.979): an NPC's hands, its Paths and Schools, and who knows a spell that is cast.
import { magicKit, aim, use, check, done, src } from "./_c-magic.mjs";
const K = await magicKit();
const M = await K.mod("magic"), SK = await K.mod("spellknow"), INV = await K.mod("inventory"), L = await K.mod("loadout"), P = await K.mod("pcsheet"), NB = await K.mod("npcbuildertab");
const has = r => Object.entries({ ...r.paths, ...r.schools }).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(", ");

// ---- hands
const orc = K.actor("Orc Warrior"), spear = K.own(orc, "Spear"), axe = K.own(orc, "Handaxe");
let h = K.text(INV.lootHtml(orc));
check("the Loot tab: each weapon says where it is, with no Mastery and no \"Loot only\"", /Handaxe[^]*?Main hand/i.test(h) && !/Mastery|Loot only/.test(h), h);
check("nothing in the off hand: no Banes line", !/on its Strikes/.test(h));
await spear.update(L.weaponMove("1h", "off"));
h = K.text(INV.lootHtml(orc));
check("the Spear in the off hand: 2 Banes on its Strikes", /Off hand: 2 Banes on its Strikes\./.test(h), h);
const tiles = P.handTiles(orc.itemTypes.weapon, true);
check("the hand tiles name both weapons", tiles.length === 2 && /Handaxe/.test(tiles[0].name) && /Spear/.test(tiles[1].name), tiles);
const c0 = await K.fight(orc, K.actor("Aveline (level 1)"));
const hud = await K.hud(orc);
check("the HUD shows them for an NPC", (String(hud).match(/data-hud="hands"/g) ?? []).length === 2, String(hud).slice(0, 200));
await axe.update(L.weaponMove("1h", "off")); await spear.update(L.weaponMove("worn"));
const strike = orc.itemTypes.action.find(i => i.system.basicAttack && i.system.traits.has("weapon") && i.system.traits.has("melee"));
aim(orc, game.combat.combatants.find(c => c.actor !== orc).actor);
const r1 = await use(K, orc, strike, { tier: 2 });
check(`${strike.name} with the Handaxe in the off hand: the roll has the off-hand Banes`, r1.lines.some(l => /Off hand/.test(l.name ?? l.text ?? "")), r1.lines.map(l => l.name));

// ---- ranks
K.clear();
const pr = K.actor("Ash Priest"), ac = K.actor("Ash Acolyte"), wisp = K.actor("Orc Warrior", { name: "Orc 2" });
check("the Ash Priest has the ranks its spell writes", has(M.actorMagicRanks(pr)) === "fire 1, thaumaturgy 1", has(M.actorMagicRanks(pr)));
check("the Ash Acolyte: both its spells' ranks", has(M.actorMagicRanks(ac)) === "fire 1, alteration 1, conjuration 1", has(M.actorMagicRanks(ac)));
check("a creature with no spell has none", has(M.actorMagicRanks(wisp)) === "");
const sheet = await K.sheet(pr), oSheet = await K.sheet(wisp);
check("the Priest's sheet has the Spells tab, with Censer Smoke; the Orc's doesn't", sheet.tabs.some(t => t.k === "spells") && sheet.spells.all.some(r => r.name === "Censer Smoke") && !oSheet.tabs.some(t => t.k === "spells") && !oSheet.spells, sheet.tabs.map(t => t.k));
check("Censer Smoke stays on the Actions tab too", sheet.sections.some(s => s.rows.some(r => r.name === "Censer Smoke")));
let nb = await P.npcBuilderTab(pr);
check("the Builder: Fire and Thaumaturgy can't go under their spell's rank and have no ×", /data-key="fire"/.test(nb.form) && (nb.form.match(/data-d="-1"[^>]*disabled/g) ?? []).length === 2 && !/nbRankDel/.test(nb.form));
check("the stat block's line", /Paths, Schools\s*Fire 1\s*(·|&middot;)\s*Thaumaturgy 1/.test(K.text(nb.preview)), K.text(nb.preview).slice(0, 700));
await pr.update({ "system.magic.paths.fire": 3, "system.magic.paths.death": 1 });
nb = await P.npcBuilderTab(pr);
check("raised by the GM: Fire 3, and Death 1 with its ×", has(M.actorMagicRanks(pr)).includes("fire 3") && /death 1/.test(has(M.actorMagicRanks(pr))) && (nb.form.match(/nbRankDel/g) ?? []).length === 1);
await pr.update({ "system.magic.paths.fire": 0 });
check("lowered to 0: its spell still gives Fire 1", /fire 1/.test(has(M.actorMagicRanks(pr))));
check("the Orc's Builder can add a Path and a School", /Add a Path/.test((await P.npcBuilderTab(wisp)).form) && /Add a School/.test((await P.npcBuilderTab(wisp)).form));

// ---- who knows the spell
check("a rank under the spell's isn't enough", !SK.knowsOf({ paths: { fire: 1 }, schools: {} }, "Fire 2 • Evocation 1").met.length);
check("one of the two: that one", JSON.stringify(SK.knowsOf({ paths: { fire: 2 }, schools: {} }, "Fire 2 • Evocation 1")) === '{"spell":false,"met":[{"kind":"Path","label":"Fire"}]}');
const kaela = K.actor("Kaela (level 1)"), ave = K.actor("Aveline (level 1)");
await wisp.update({ "system.magic.schools.evocation": 1 });
[kaela, ave].forEach((a, i) => K.place(a, 2 + i, 2)); [pr, ac, wisp].forEach((a, i) => K.place(a, 6 + i, 2));
for (const a of [kaela, ave]) a.token.disposition = 1; for (const a of [pr, ac, wisp]) a.token.disposition = -1;
await K.fight(kaela, ave, pr, ac, wisp);
const cast = async (who, name, at) => { const n = K.messages.length; K.ash.turnOf(who); aim(who, at); await K.window(who, name, { tier: 2, area: [] }); return K.messages.slice(n).find(m => m.flags?.twod12?.action); };
const bolt = await cast(kaela, "Fire Bolt", pr), kn = bolt?.flags.twod12.knows;
const said = kn && Object.fromEntries(kn.map(r => [r.name, r.spell ? "spell" : r.met.map(m => `${m.kind} ${m.label}`).join()]));
check(`Kaela casts Fire Bolt (${K.own(kaela, "Fire Bolt").system.ranks}): her enemies only, each with what its ranks tell`, said && Object.keys(said).length === 3 && said["Ash Priest"] === "Path Fire" && said["Ash Acolyte"] === "Path Fire" && said["Orc 2"] === "School Evocation", said);
const fold = K.text(SK.knowsHtml(kn));
check("the fold: 3 of 3, a row each", /Who knows the spell\s*3 of 3/.test(fold) && /Ash Priest\s*Path: Fire/.test(fold), fold);
const smoke = await cast(ac, "Anoint in Ash", ave), k2 = smoke?.flags.twod12.knows;
check("the Acolyte casts Anoint in Ash, a Save: the party's rows (Kaela: the Path)", k2?.length === 2 && k2.find(r => /Kaela/.test(r.name))?.met[0]?.label === "Fire" && !k2.find(r => /Aveline/.test(r.name))?.met.length, k2);
check("a row with nothing says so", /Aveline[^]*nothing/.test(K.text(SK.knowsHtml(k2))));
check("nobody knows anything: no fold", SK.knowsHtml([{ name: "Orc", spell: false, met: [] }]) === "");
const toks = [pr, kaela].map(a => a.token.object), fb = K.own(kaela, "Fire Bolt");
check("a Subtle casting isn't noticed; nor by a creature that can't perceive the caster", SK.whoKnows(fb, new Set(["spell", "subtle"]), toks[1], toks, () => "clear") === null && SK.whoKnows(fb, new Set(["spell"]), toks[1], toks, () => "unsensed") === null);
const slam = await cast(ave, "Basic Attack", pr);
check("an Action that isn't a spell carries nothing", !slam?.flags.twod12.knows);
const html = (() => { let added = ""; const root = { querySelector: () => null, insertAdjacentHTML: (_p, x) => { added = x; } }, el = { querySelector: () => root }; return gm => { added = ""; const was = game.user.isGM; game.user.isGM = gm; SK.renderKnows({ getFlag: () => kn }, el); game.user.isGM = was; return added; }; })();
check("only the GM's screen draws it", !!html(true) && !html(false));
check("the sheet and the chat are wired", src("module/twod12.mjs").includes("renderKnows(msg, html)") && src("module/actor-sheets.mjs").includes("nbRankStep: NpcSheet.nbRankStep"));
done();
