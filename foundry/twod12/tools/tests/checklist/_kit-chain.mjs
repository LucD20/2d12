// Shared helpers of the [Chain] and first-party checklist tests (chain-*, n857-*, n858-*, n880-*, loh-*, rx7d-*, dsn-*). They only call the
// system's own modules on the kit's documents; nothing here stands in for a rule.
import { kit, src } from "./_kit.mjs";
const F = "twod12";

/**
 * The kit leaves CONFIG.statusEffects empty; the system fills it at init (module/twod12.mjs, inside its init hook, not exported). Without it
 * effects.mjs createEffect gives a Condition no status ("prone") and actions.mjs can't read "The target is Prone." as a Requirement. This takes
 * the system's own list from twod12.mjs (the array's text, evaluated), so the ids and names are the system's, never typed here.
 */
export function installStatuses() {
  if ((CONFIG.statusEffects ?? []).length) return CONFIG.statusEffects;
  const t = src("module/twod12.mjs");
  const m = /const STATUS_NAME = (\{[^\n]*?\});[^\n]*\n\s*const CI = [^\n]*\n\s*CONFIG\.statusEffects = (\[[\s\S]*?\])\.map\(/.exec(t);
  if (!m) throw new Error("module/twod12.mjs: CONFIG.statusEffects not found as written (the helper _kit-chain.mjs reads its text).");
  const CI = id => `systems/${F}/icons/conditions/token/${id}.svg`;
  const STATUS_NAME = new Function(`return ${m[1]};`)();
  const list = new Function("CI", `return ${m[2]};`)(CI);
  CONFIG.statusEffects = list.map(([id, img]) => ({ id, name: STATUS_NAME[id] ?? id.split("-").map(w => w[0].toUpperCase() + w.slice(1)).join("-"), img }));
  return CONFIG.statusEffects;
}

/** The kit with the system's statuses. */
export async function chainKit() { const K = await kit(); installStatuses(); return K; }

/** A compendium weapon dropped on the actor as a drop does (grants.mjs handleDrop: its Technique comes with it), then held ("main": the others let go; "off"). */
export async function arm(K, actor, name, hand = "main") {
  const G = await K.mod("grants"), w0 = K.item(name, "weapons");
  if (!w0) throw new Error(`No weapon named "${name}" in the weapons pack.`);
  const had = new Set(actor.items.map(i => i.id));
  await G.handleDrop(actor, w0);
  const w = (actor.itemTypes.weapon ?? []).find(i => !had.has(i.id) && i.name === name) ?? null;
  if (!w) return { weapon: null, added: [] };
  if (hand === "main") for (const o of actor.itemTypes.weapon ?? []) if (o.id !== w.id && o.system?.wielded) await o.update({ "system.wielded": false });
  await w.update({ "system.wielded": true, "system.hand": hand === "off" ? "off" : "" });
  return { weapon: w, added: actor.items.filter(i => !had.has(i.id)) };
}
/** The weapon's Mastery set to `value` (the actor flag mastery.mjs reads), as module/checkrecipes3.mjs does. */
export async function setMastery(K, actor, weapon, value) {
  const M = await K.mod("mastery"), group = M.groupOf(weapon);
  await actor.setFlag(F, "mastery", { ...M.masteryOf(actor), [M.masteryKey(group)]: { name: group, value } });
  return group;
}
/** The user's targets are exactly these actors' tokens; `actor`'s token is the one selected. */
export function aim(actor, ...targets) {
  for (const t of [...game.user.targets]) t.setTarget(false);
  for (const t of targets) t.token.object.setTarget(true);
  canvas.tokens.releaseAll();
  actor?.token?.object.control();
}
/**
 * The Action used through actions.mjs useAction, its roll window answered without a window (rollwindow.mjs askAction's own test door,
 * globalThis.__twod12RollDialog): `tier` forces the Tier (the GM's "force" row: no dice luck); tier null closes the window (nothing is used).
 * Returns { inp (the window's model), groups and lines (rolldlg.mjs ledger), warns (every warning the window draws: its rd-warn rows, which are
 * the Frequency's, the Action's and each creature's), html (the window's HTML), msgs (the chat messages it posted), windows (how many times a
 * roll window opened) }.
 */
export async function use(K, actor, item, { tier = 2, opts = {}, state = null } = {}) {
  const A = await K.mod("actions"), RD = await K.mod("rolldlg");
  const before = new Set(K.messages), seen = [];
  const old = globalThis.__twod12RollDialog;
  globalThis.__twod12RollDialog = (inp, RDx, o) => {
    const st = RDx.newState(inp, o.state);
    if (state) state(st, inp);
    let html = ""; try { html = RDx.dialogHtml(inp, st); } catch (e) { html = `dialogHtml threw: ${e.message}`; }
    seen.push({ inp, st, html });
    if (tier === null) return null;
    st.forceTier = tier;
    return { ...RDx.result(inp, st), state: st };
  };
  let error = null;
  try { await A.useAction(actor, item, { noHandle: true, ...opts }); } catch (e) { error = e; } finally { globalThis.__twod12RollDialog = old; }
  if (error) throw error;
  const w = seen.at(-1) ?? null;
  const groups = w ? RD.ledger(w.inp, w.st) : [];
  const lines = groups.flatMap(g => [...(g.lines ?? []).map(l => ({ ...l, group: g.id })), ...(g.subs ?? []).flatMap(s => (s.lines ?? []).map(l => ({ ...l, group: g.id, sub: s.name })))]);
  return { inp: w?.inp ?? null, st: w?.st ?? null, html: w?.html ?? "", groups, lines, warns: [...String(w?.html ?? "").matchAll(/<div class="rd-warn">([\s\S]*?)<\/div>/g)].map(m => K.text(m[1])), msgs: K.messages.filter(m => !before.has(m)), windows: seen.length };
}
/** The actor's Action by name (a pattern or the name, case ignored). */
export const actionOf = (actor, name) => (actor.itemTypes.action ?? []).find(i => (name instanceof RegExp ? name.test(i.name) : i.name.toLowerCase() === String(name).toLowerCase())) ?? null;
/** A world copy of a compendium actor with another name (a second Orc Warrior). */
export const copyOf = (K, name, as) => K.actor(name, { name: as });
