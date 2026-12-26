// Run with: node tools/tests/run.mjs (or node tools/tests/t736.mjs)
// v0.1.FX (the Effects review; Builder 1's note): the rule editor's "Try it" reads the picked Action as it is: a Reaction only when it is one (it
// asked `reactionKind`, whose default is "trigger": every Action was one), and an AP nobody wrote is unknown, never 0.
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG ??= {}; globalThis.Combat ??= class {};
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: c => c, DialogV2: {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
await import(ROOTURL + "module/config.mjs");
const T = await import(ROOTURL + "module/fxtry.mjs"), V = await import(ROOTURL + "module/fxsheet.mjs");
let bad = 0;
const check = (label, ok, why = "") => { console.log(`${ok ? "ok" : "FAIL"} ${label}${ok ? "" : ` (${why})`}`); if (!ok) bad++; };
const me = { uuid: "Actor.a", name: "Nari", type: "character", documentName: "Actor", system: {}, statuses: new Set(), effects: [], getFlag: () => undefined, getActiveTokens: () => [] };
// as Foundry's data model gives them: reactionKind is "trigger" on every Action
const act = (id, name, system) => ({ uuid: `Actor.a.Item.${id}`, id, name, type: "action", documentName: "Item", parent: me, flags: {}, getFlag: () => undefined, system: { traits: ["strike"], reactionKind: "trigger", reaction: false, ...system } });
const items = [act("1", "Home Strike", { versions: [{ ap: 2 }] }), act("2", "Home Riposte", { reaction: true, versions: [{ ap: 1 }] }), act("3", "Home Draft", { versions: [] }), act("4", "Home Blank", { versions: [{ ap: "" }] }), act("5", "Home Free", { versions: [{ ap: 0 }] })];
me.items = items;
const by = new Map([[me.uuid, me], ...items.map(i => [i.uuid, i])]);
globalThis.game = { actors: [me] }; globalThis.fromUuid = async u => by.get(u) ?? null; globalThis.canvas = { ready: false };
const tryOn = async (when, item) => {
  const rule = { id: "r", ruleType: "changesAction", what: "distance", plus: 1, when: [when] }, t = { rid: "r", who: me.uuid, use: item?.uuid ?? "", other: "", paid: null, hand: {} };
  const c = await V.tryContext(null, t, rule), res = T.tryRule(rule, { subjects: c.subjects });
  return { picked: by.get(t.use)?.name ?? "", ap: c.ap, use: c.opts.use.map(x => x[1]), answer: res.verdict.answer, line: Object.values(res.lines)[0].read };
};
for (const i of items) {
  const re = await tryOn("action:reaction", i), no = await tryOn({ not: "action:reaction" }, i), ap = await tryOn({ atMost: ["action:ap", 1] }, i), paid = await tryOn({ atMost: ["action:paid", 1] }, i);
  console.log(`${i.name}: a Reaction ${re.answer} (${re.line}); not one ${no.answer}; 1 AP or less ${ap.answer} (${ap.line}); cost 1 AP or less ${paid.answer}`);
  const isRe = i.system.reaction, n = i.system.versions[0]?.ap;
  check("a Reaction only when it is one", re.answer === (isRe ? "holds" : "fails") && no.answer === (isRe ? "fails" : "holds"), `${re.answer} / ${no.answer}`);
  const want = Number.isInteger(n) ? (n <= 1 ? "holds" : "fails") : "unknown";
  check("its AP, or unknown", ap.answer === want && paid.answer === want && ap.ap === (Number.isInteger(n) ? n : null), `${ap.answer} / ${paid.answer} / ${ap.ap}`);
}
const first = await tryOn("action:reaction", null);
check("a line on a Reaction starts with a Reaction picked", first.picked === "Home Riposte", first.picked);
console.log(`the list: ${first.use.join(" | ")}`);
check("no 0 AP for an Action with no AP written", !/Draft · 0|Blank · 0/.test(first.use.join()) && /Free · 0 AP/.test(first.use.join()));
console.log(bad ? `${bad} FAILED` : "all ok");
process.exit(bad ? 1 : 0);
