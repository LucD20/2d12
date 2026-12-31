// Going Down (Chapter 4: Going Down, Desperate, Dying, Shattered). Run on one client: the first active player who owns the character,
// or the active GM when no player does, so the choices are asked to the person playing it.
//   Reaching the Health Pool: Nonlethal at the full Grit or higher, or some Nonlethal and a Nonlethal blow -> choose Unconscious or Desperate;
//   no Nonlethal -> Dying (Body dominant) or Shattered (Mind dominant; a tie: choose), roll on the Table the first time in the encounter,
//   then choose to collapse (Unconscious) or keep fighting.
//   Desperate and taking Lethal damage -> Dying or Shattered (as above); Nonlethal reaching the full Grit -> choose again; from then on a Check by the
//   Dominant Damage at the end of each turn and at more Nonlethal damage: Tier 1, Unconscious; else you may fall (v0.1.62).
//   Dying or Shattered and fighting, taking damage -> a Body Check (Body damage) or Mind Check (Mind damage): Tier 1 or 2, roll on the Table;
//   then you may collapse.
//   End of each turn while Dying or Shattered -> a Body (Dying) or Mind (Shattered) Check: Tier 1, roll on the Table; collapsed and Tier 3,
//   stabilize with no roll (v0.0.520, the cleanup audit B1-089: no longer Dying or Shattered, still Unconscious). Fighting: then you may collapse.
//   v0.0.520 (B1-091; book, Unconscious): taking damage while both Unconscious and Down -> roll on the Dying or Shattered Table (becoming one first,
//   by the Dominant Damage, if it was neither). v0.0.520 (B1-026; book, Chapter 2, Encounter): the Table rolled outside an encounter is the roll
//   of the encounter that follows (no second roll there).
// The choice (fighting or collapsed) is the actor flag twod12.downChoice; the Table already rolled this encounter: twod12.downTableCombat.
import { turnEnder, atTurnEnd, atMost, holdAtEnd } from "./turnend.mjs";   // v0.0.984: whose turn ended
import { registerSocketHandler, emitSocket } from "./socket.mjs";
import { rollCheck, rollTable } from "./roll.mjs";
import { sysLine } from "./sysmsg.mjs";
import { esc } from "./util.mjs";
import { statesAuto, turnsAuto } from "./autolevel.mjs";
import { nonlethalFull } from "./healthboxes.mjs";
const F = "twod12";

/** The client that handles a character's going Down: its first active player owner, else the active GM. */
export function handlerOf(actor) {
  const player = game.users.find(u => u.active && !u.isGM && actor.testUserPermission?.(u, "OWNER"));
  return player ?? game.users.activeGM ?? null;
}
const mine = actor => handlerOf(actor)?.id === game.user.id;
const has = (actor, s) => !!actor.statuses?.has?.(s);
const setStatus = (actor, s, on) => (has(actor, s) === on ? null : actor.toggleStatusEffect(s, { active: on }));

/** v0.1.7: the Slowed value being Down gives: 1 more than the creature's other Slowed, at most 3 (its rider left out: syncDownSlowed). */
export function downSlowed(actor) {
  let base = 0;
  for (const e of actor?.effects ?? []) if (e.getFlag?.(F, "rider") !== "down" && !e.disabled && e.statuses?.has?.("slowed")) base = Math.max(base, Math.max(1, Math.trunc(Number(e.getFlag(F, "value"))) || 1));
  return Math.min(3, base + 1);
}
// v0.0.289 (PACK SHEET, the standing rule: no Foundry default windows): the choice in the system's pick window. v0.1.7 (Lucas: "Design A", and the
// × "does nothing until the player answers"): the Down window (downwin.mjs); the last option only where no window can answer (a test).
async function ask(actor, question) {
  const { pickMust } = await import("./pickwindow.mjs"), W = await import("./downwin.mjs");
  const p = W.downFacts(actor, downSlowed(actor)), q = question(W, p);
  const k = await pickMust({ title: "Down", cls: "pw-down", width: 510, html: W.downWindowHtml(p, q), options: q.btns.map(([key, l]) => ({ k: key, l })) });
  return k ?? q.btns[q.btns.length - 1][0];
}

/** v0.0.289 (PACK SHEET): the sheet's Keep fighting / Collapse (Give up) while Dying or Shattered. Collapsing asks first (it can't be undone while Down). */
export async function setDownChoice(actor, choice) {
  const kind = has(actor, "dying") ? "dying" : (has(actor, "shattered") ? "shattered" : "");
  if (!kind) return;
  if (choice === "fight") {
    if (has(actor, "unconscious")) return ui.notifications.warn(`${actor.name} is Unconscious: you can't wake up while ${kind === "dying" ? "Dying" : "Shattered"}.`);
    await actor.setFlag(F, "downChoice", "fighting");
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-person-rifle", `<b>${esc(actor.name)}</b> keeps fighting (${kind === "dying" ? "Dying" : "Shattered"}).`) });
  }
  const { pickConfirm } = await import("./pickwindow.mjs");
  const word = kind === "dying" ? "Collapse" : "Give up";
  const ok = await pickConfirm({ title: `${word}: ${actor.name}`, tone: "warn", confirm: word,
    text: `<b>${esc(actor.name)}</b> falls Unconscious.`, note: `While ${kind === "dying" ? "Dying" : "Shattered"} you can't wake up; at the end of each of your turns you make a ${kind === "dying" ? "Body" : "Mind"} Check (Tier 3: stabilize).` });
  if (!ok) return;
  await actor.setFlag(F, "downChoice", "collapsed");
  await setStatus(actor, "unconscious", true);
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-bed", `<b>${esc(actor.name)}</b> ${kind === "dying" ? "collapses" : "gives up"}: Unconscious.`) });
}

/** Dying or Shattered: by the Dominant Damage (a tie: the creature chooses). */
async function dyingKind(actor) {
  const d = actor.system.dominant;
  if (d === "Body") return "dying";
  if (d === "Mind") return "shattered";
  return ask(actor, (W, p) => W.tieQuestion(p));
}

/**
 * The Table marks of this encounter: { combat: id, kinds: ["dying", ...] } (v0.0.176). An older flag (only the combat's id) counted for both
 * conditions; it is read as "Dying and Shattered both rolled" so nothing rolls twice. Pure: the tests use it.
 */
export function firstTimeThisEncounter(flag, cid, kind) {
  if (!flag) return true;
  if (typeof flag === "string") return flag !== cid;
  return flag.combat !== cid || !(flag.kinds ?? []).includes(kind);
}
/** v0.0.520 (the cleanup audit, B1-026): pure: does a Table rolled outside an encounter (the mark "none") count as this encounter's roll? */
export const carriedTable = (flag, cid, kind) => !!flag && typeof flag === "object" && cid !== "none" && flag.combat === "none" && (flag.kinds ?? []).includes(kind);
export function tableMark(flag, cid, kind) {
  const kinds = flag && typeof flag === "object" && flag.combat === cid ? [...(flag.kinds ?? [])] : [];
  return { combat: cid, kinds: [...new Set([...kinds, kind])] };
}

/** Become Dying or Shattered: the Table the first time in this encounter, then collapse or keep fighting. */
async function becomeDying(actor) {
  const kind = await dyingKind(actor);
  await setStatus(actor, "desperate", false);
  await setStatus(actor, kind, true);
  const cid = game.combat?.id ?? "none";
  // v0.0.176 (book, Dying and Shattered): the first time you become Dying in an encounter you roll on the Dying Table, and the first time you
  // become Shattered on the Shattered Table; again in the same encounter, no roll. Each condition counts on its own.
  let lead = `${kind === "dying" ? "Dying" : "Shattered"} again this encounter: no roll on the Table.`;
  const flag = actor.getFlag(F, "downTableCombat");
  if (carriedTable(flag, cid, kind)) await actor.setFlag(F, "downTableCombat", { combat: cid, kinds: [...flag.kinds] });   // v0.0.520: rolled just before this encounter
  else if (firstTimeThisEncounter(flag, cid, kind)) { lead = tableLead(await shown(rollTable(actor, kind)), kind); await actor.setFlag(F, "downTableCombat", tableMark(flag, cid, kind)); }
  await chooseFight(actor, kind, lead);
}

/** Pure (v0.1.7): the window's first line: what the Table gave (rollTable's { total, band }), and the Check before it. */
export const tableLead = (t, kind) => (t?.band ? `You rolled ${t.total} on the ${kind === "dying" ? "Dying" : "Shattered"} Table: ${t.band}.` : "");
export const checkLead = (when, name, r, table = "") => [`${when}: ${name}${Number.isFinite(r?.total) ? ` ${r.total}` : ""}, Tier ${r?.tier}.`, table || "No effect."].join(" ");
/** The roll, once its dice are shown in the chat: the window that says its result waits for them. */
async function shown(roll) {
  const r = await roll;
  if (r?.messageId) try { await (await import("./rollanim.mjs")).whenRevealed(r.messageId); } catch (e) { /* no animation */ }
  return r;
}
async function chooseFight(actor, kind, lead = "") {
  const c = await ask(actor, (W, p) => W.fightQuestion(p, kind, lead));
  if (!has(actor, kind) || has(actor, "unconscious")) return;   // healed, or already Unconscious, while the window waited
  await actor.setFlag(F, "downChoice", c === "fight" ? "fighting" : "collapsed");
  if (c !== "fight") await setStatus(actor, "unconscious", true);
}

/** A Body or Mind Check (never Doomed: these are the checks the rules exempt), posted to the chat. Returns rollCheck's { tier, total }. */
/** v0.1.21 (the rulebook audit, F1-009; Chapter 4): this Check has the creature's Boons and Banes as any Attribute Check (as initwindow.mjs fxFor); it is never Doomed. */
async function downBoons(actor, attr) {
  const { modifierList, resolveModifiers } = await import("./effects.mjs");
  const r = resolveModifiers(actor, modifierList(actor, new Set([attr, "__check"])).filter(m => m.match && !m.info && !m.once).map(m => m.id));
  return { boons: r.boons, banes: r.banes, sources: r.sources, favored: !!r.favored };
}
async function downCheck(actor, attr, title) {
  // playtest 7 (Lucas: "the Dying save uses the old check card"): the Check card of an Action (roll.mjs rollCheck), as the HUD's Checks and Saves
  const mod = Number(actor.system.attributes?.[attr]) || 0, name = CONFIG.TWOD12?.attributes?.[attr] ?? (attr === "mind" ? "Mind" : "Body");
  const r = await shown(rollCheck({ actor, label: title, mod, dc: 13, chips: [`${name} ${mod >= 0 ? "+" : "\u2212"}${Math.abs(mod)}`], ...(await downBoons(actor, attr)) }));   // its message carries the dice
  return r;
}

/** v0.1.62 (book, Desperate): the choice to keep fighting or fall, asked again. */
async function staysUp(actor, lead) {
  const c = await ask(actor, (W, p) => W.nonlethalQuestion(p, lead));
  if (c === "unconscious" && has(actor, "desperate") && !has(actor, "unconscious")) await fall(actor);   // healed or Dying while the window waited: nothing
}
const fall = async actor => { await setStatus(actor, "desperate", false); await setStatus(actor, "unconscious", true); };
/** v0.1.62: Desperate with Nonlethal damage at the full Grit or higher: a Check by the Dominant Damage; Tier 1, Unconscious; else you may fall. */
async function desperateCheck(actor, when, why, rolled = () => {}) {
  const W = await import("./downwin.mjs"), attr = W.desperateAttr(W.downFacts(actor)), name = attr === "body" ? "Body Check" : "Mind Check";
  const chk = await downCheck(actor, attr, `${name} (Desperate, ${why})`);
  if (!has(actor, "desperate") || has(actor, "unconscious")) return rolled();
  if (chk.tier === 1) { await fall(actor); return rolled(); }
  rolled();
  await staysUp(actor, checkLead(when, name, chk));
}
/** Pure: the Check a creature makes at the end of its turn while Down: "dying", "shattered", "desperate" (Nonlethal at its full Grit or higher), or "". */
export const endCheckOf = (statuses, s) => (statuses?.has?.("dying") ? "dying" : statuses?.has?.("shattered") ? "shattered" : statuses?.has?.("desperate") && !statuses.has("unconscious") && s?.atZero && nonlethalFull(s) ? "desperate" : "");

/** Called after an update of a character's damage (old values from before the update). */
export async function afterDamage(actor, before) {
  if (actor.type !== "character" || !mine(actor)) return;
  const s = actor.system;
  if (!s.atZero) return;
  const more = (s.totalDamage ?? 0) > (before.total ?? 0);
  if (!before.down) {
    // Going Down now.
    const lethalHit = (s.lethal ?? 0) > (before.lethal ?? 0);
    if (nonlethalFull(s) || (s.nonlethal > 0 && !lethalHit)) {
      const c = await ask(actor, (W, p) => W.nonlethalQuestion(p));
      if (!actor.system.atZero) return;   // healed while the window waited
      return setStatus(actor, c, true);
    }
    return becomeDying(actor);
  }
  if (!more) return;
  if (has(actor, "desperate")) {
    if ((s.lethal ?? 0) > (before.lethal ?? 0)) return becomeDying(actor);
    if (!nonlethalFull(s)) return;
    if (!nonlethalFull({ grit: s.grit, nonlethal: (before.total ?? 0) - (before.lethal ?? 0) })) return staysUp(actor, `Your Nonlethal damage (${s.nonlethal}) reached your full Grit (${s.grit}).`);
    return desperateCheck(actor, "New Nonlethal damage", "damage");
  }
  // v0.0.520 (the cleanup audit, B1-091; book, Chapter 4, Unconscious): damage while both Unconscious and Down: a roll on the Dying or Shattered
  // Table, after becoming one by the Dominant Damage if it was neither (an Unconscious creature with Nonlethal damage)
  if (has(actor, "unconscious")) {
    let k = has(actor, "dying") ? "dying" : (has(actor, "shattered") ? "shattered" : "");
    if (!k) { k = await dyingKind(actor); await setStatus(actor, k, true); await actor.setFlag(F, "downChoice", "collapsed"); }
    await rollTable(actor, k);
    const cid = game.combat?.id ?? "none";
    await actor.setFlag(F, "downTableCombat", tableMark(actor.getFlag(F, "downTableCombat"), cid, k));
    return;
  }
  const kind = has(actor, "dying") ? "dying" : (has(actor, "shattered") ? "shattered" : "");
  if (!kind) return;
  if (actor.getFlag(F, "downChoice") === "fighting" && !has(actor, "unconscious")) {
    const bodyDelta = (s.bodyDamage ?? 0) - (before.body ?? 0);
    const mindDelta = (s.mindDamage ?? 0) - (before.mind ?? 0);
    // v0.0.938 (book, Dying: "one Check, for the higher damage; on a tie, you choose which")
    const useBody = bodyDelta !== mindDelta ? bodyDelta > mindDelta : (await ask(actor, (W, p) => W.checkQuestion(p, kind, bodyDelta))) === "body";
    const chk = await downCheck(actor, useBody ? "body" : "mind", `${useBody ? "Body" : "Mind"} Check (${kind === "dying" ? "Dying" : "Shattered"}, damage)`);
    const table = chk.tier <= 2 ? tableLead(await shown(rollTable(actor, kind)), kind) : "";
    await chooseFight(actor, kind, checkLead("New damage", useBody ? "Body Check" : "Mind Check", chk, table));
  }
}

/** At the end of a Dying or Shattered creature's turn. rolled (v0.1.21): called once the Check and the Table are over; the choice to keep fighting holds nothing. */
export async function endOfTurn(actor, { force = false, rolled = () => {} } = {}) {
  if (!actor || actor.type !== "character" || (!force && !mine(actor))) return;   // v0.0.289: force, the sheet's button
  const kind = endCheckOf(actor.statuses, actor.system);
  if (!kind) return;
  if (kind === "desperate") return desperateCheck(actor, "End of your turn", "end of turn", rolled);
  const attr = kind === "dying" ? "body" : "mind", collapsed = has(actor, "unconscious");
  const chk = await downCheck(actor, attr, `${attr === "body" ? "Body" : "Mind"} Check (${kind === "dying" ? "Dying" : "Shattered"}, end of turn)`);
  const table = chk.tier === 1 ? tableLead(await shown(rollTable(actor, kind)), kind) : "";
  if (!collapsed) rolled();
  if (collapsed && chk.tier === 3) {
    await setStatus(actor, kind, false);   // v0.0.520 (the cleanup audit, B1-089; book, Dying, Tier 3): stabilizing rolls nothing   // stabilized: no longer Dying or Shattered, still Unconscious
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-heart-pulse", `<b>${esc(actor.name)}</b> stabilizes: no longer ${kind === "dying" ? "Dying" : "Shattered"}, still Unconscious.`) });
    return;
  }
  if (!collapsed) await chooseFight(actor, kind, checkLead("End of your turn", attr === "body" ? "Body Check" : "Mind Check", chk, table));
}

/** Desperate, Dying and Shattered come with Slowed as a rider: Slowed 1, or 1 more than the creature's other Slowed (to at most 3).
 *  The rider is its own effect (flag twod12.rider = "down"), kept in step with the other Slowed effects and removed with the condition. */
export async function syncDownSlowed(actor) {
  if (!actor?.effects) return;
  const down = ["desperate", "dying", "shattered"].some(s => has(actor, s));
  const rider = actor.effects.find(e => e.getFlag?.(F, "rider") === "down");
  if (!down) { if (rider) await rider.delete(); return; }
  const want = downSlowed(actor), why = ["Desperate", "Dying", "Shattered"].find(w => has(actor, w.toLowerCase()));
  const data = { name: `Slowed ${want} (${why})`, "flags.twod12.value": want };
  if (rider) {
    if (rider.img === "icons/svg/stoned.svg") data.img = "systems/twod12/icons/conditions/token/slowed.svg";
    if (Number(rider.getFlag(F, "value")) !== want || rider.name !== data.name || data.img) await rider.update(data);
    return;
  }
  const rules = [{ id: "down-slowed", ruleType: "actionPoints", how: "regainsLess", amount: 1, timesValue: true }];   // v0.0.750 (stage 5): the new shape
  await actor.createEmbeddedDocuments("ActiveEffect", [{ name: data.name, img: "systems/twod12/icons/conditions/token/slowed.svg", statuses: ["slowed"], flags: { twod12: { value: want, rider: "down", baseName: "Slowed", rules } } }]);
}

/**
 * An NPC that goes Down (Chapter 4, NPCs Going Down) dies with more Lethal damage (the Dead condition, an overlay on its token) and falls Unconscious
 * with more Nonlethal damage, whichever of Vigor and Resolve ran out first; equal, the GM chooses (a pick window). If it is healed it is back. v0.0.433 (the Bestiary audit): Unconscious and the
 * GM's choice were missing (a Down NPC on more Nonlethal damage stayed up: it threatened, flanked and took its turns).
 */
const askingDown = new Set();
export async function checkDead(actor, hurt = false) {
  if (!game.user.isActiveGM || actor?.type !== "npc" || !statesAuto()) return;
  const s = actor.system, down = !!s.atZero;
  let want = null;
  if (down) {
    if (s.lethal > s.nonlethal) want = "dead";
    else if (s.nonlethal > s.lethal) want = "unconscious";
    else {
      if (actor.statuses?.has("dead") || (actor.statuses?.has("unconscious") && !hurt) || askingDown.has(actor.uuid)) return;
      askingDown.add(actor.uuid);
      try {
        const { pickOne } = await import("./pickwindow.mjs");
        want = await pickOne({ title: `${actor.name}: Down`,
          text: "Its Lethal and Nonlethal damage are equal. What happens to it?", note: "The GM chooses (Chapter 4, NPCs Going Down).", options: [{ k: "dead", l: "It dies" }, { k: "unconscious", l: "It falls Unconscious" }] });
      } finally { askingDown.delete(actor.uuid); }
      if (!want) return;
    }
  }
  const hasDead = !!actor.statuses?.has("dead");
  if ((want === "dead") !== hasDead) await actor.toggleStatusEffect("dead", { active: want === "dead", overlay: false });
  if (want === "unconscious" && !actor.statuses?.has("unconscious")) await actor.toggleStatusEffect("unconscious", { active: true });
}

/** When the hour after which a Down and Unconscious creature wakes began (sleep.mjs onWorldTime). GM side. */
const hourBegins = actor => actor.setFlag(F, "unconsciousAt", Number(game.time?.worldTime ?? 0));
export function registerDownHooks() {
  for (const h of ["createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) Hooks.on(h, async effect => {
    const actor = effect.parent;
    if (!game.user.isActiveGM || actor?.documentName !== "Actor" || effect.getFlag?.(F, "rider") === "down") return;
    if (h === "createActiveEffect" && effect.statuses?.has?.("unconscious")) {
      try {
        if (!actor.statuses?.has?.("prone")) {
          const { applyCondition, originInfo } = await import("./effects.mjs");
          await applyCondition("prone", [actor], null, originInfo(actor.uuid));
        }
        const held = (actor.itemTypes?.weapon ?? []).filter(w => w.system?.wielded && w.getFlag?.(F, "basic") !== "fists" && !(w.system?.traits?.has?.("barehanded") && String(w.name ?? "").trim().toLowerCase() === "fists"));
        if (held.length) {
          await actor.updateEmbeddedDocuments("Item", held.map(w => ({ _id: w.id, "system.wielded": false, "system.dropped": true, "system.hand": "" })));
          const { sysLine } = await import("./sysmsg.mjs");
          await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-person-falling", `<b>${esc(actor.name)}</b> falls Unconscious (Prone) and drops ${held.map(w => `<b>${esc(w.name)}</b>`).join(", ")}.`) });
        }
        await hourBegins(actor);
      } catch (e) { console.warn("twod12 | Unconscious Prone/drop", e); }
    }
    // v0.1.21 (the audit, R1-002): stabilized, its hour to wake begins
    if (h === "deleteActiveEffect" && ["dying", "shattered"].some(s => effect.statuses?.has?.(s)) && has(actor, "unconscious")) await hourBegins(actor);
    if (!["desperate", "dying", "shattered", "slowed"].some(s => effect.statuses?.has?.(s))) return;
    try { await syncDownSlowed(actor); } catch (e) { console.warn("twod12 | Slowed while Down", e); }
  });
  Hooks.on("preUpdateActor", (actor, changes, options) => {
    const s = actor.system ?? {};
    options.twod12Down = { down: !!s.atZero, total: s.totalDamage ?? 0, lethal: s.lethal ?? 0, body: s.bodyDamage ?? 0, mind: s.mindDamage ?? 0 };   // v0.0.938: mind too (without it all the Resolve damage taken so far counted as the hit's)
  });
  Hooks.on("updateActor", async (actor, changes, options) => {
    if (!options.twod12Down) return;
    if (game.user.isActiveGM && actor.system?.atZero && !options.twod12Down.down && has(actor, "unconscious")) await hourBegins(actor);   // it was asleep
    if (!actor.system?.atZero && options.twod12Down.down && mine(actor)) { if (actor.getFlag(F, "downChoice")) await actor.unsetFlag(F, "downChoice"); return; }
    if (!statesAuto()) return;   // v0.1.52: set by hand
    try { await afterDamage(actor, options.twod12Down); } catch (e) { console.warn("twod12 | going Down", e); }
  });
  Hooks.on("combatTurnChange", (combat, prior) => {
    const c = turnEnder(combat, prior), actor = c?.actor;
    const kind = actor?.type === "character" ? endCheckOf(actor.statuses, actor.system) : "";
    if (!kind) return;
    // v0.1.21 (the audit, R1-006): the first step of the turn's end (turnend.mjs). A player's client rolls it; the GM's, which does the next steps, is told when it is over
    const key = `${combat.id}:${prior?.round}:${c.id}`, gm = !!game.user.isActiveGM;
    if (!turnsAuto()) {   // v0.1.54: held for the End of Turn card (the GM's client writes it)
      if (gm && actor.type === "character") atTurnEnd(prior, "check", async () => holdAtEnd(prior, (await import("./byhand.mjs")).turnJob("check", actor, { dying: "Body Check (Dying)", shattered: "Mind Check (Shattered)", desperate: "Check (Desperate)" }[kind])));
      return;
    }
    if (mine(actor)) atTurnEnd(prior, "check", () => new Promise(rolled => { endOfTurn(actor, { rolled }).catch(e => console.warn("twod12 | Dying/Shattered at the end of the turn", e)).finally(rolled); }))
      .then(() => { if (!gm) emitSocket("downChecked", { key }); });
    else if (gm && actor.type === "character") atTurnEnd(prior, "check", () => atMost(checkOf(key).over, 30000)).finally(() => CHECKS.delete(key));
  });
  registerSocketHandler("downChecked", d => { if (game.user.isActiveGM) checkOf(d.key).done(); });
}
/** GM side: the Checks a player's client rolls at the end of a turn, by "combat:round:combatant": { over (a promise), done }. */
const CHECKS = new Map();
function checkOf(key) {
  if (!CHECKS.has(key)) { const c = {}; c.over = new Promise(r => { c.done = r; }); CHECKS.set(key, c); }
  return CHECKS.get(key);
}

/**
 * v0.0.176 (book, Unconscious): "Unless you are Down, a creature can wake you with the Interact Action (1A)". Down: damage at or above the
 * Health Pool, or Desperate, Dying or Shattered. Returns "" (it can be woken) or why not. Pure: the tests use it.
 */
export function wakeProblem(actor) {
  const st = actor?.statuses;
  if (!st?.has?.("unconscious")) return "isn't Unconscious";
  if (actor.system?.atZero || ["desperate", "dying", "shattered"].some(k => st.has(k))) return "is Down: Interact can't wake a creature that is Down";
  return "";
}

/** Interact with an Unconscious creature targeted: offer to wake it (it stops being Unconscious), or say why it can't be woken. */
export async function offerWake(user, tokens) {
  for (const t of tokens ?? []) {
    const a = t?.actor;
    if (!a?.statuses?.has?.("unconscious")) continue;
    const why = wakeProblem(a);
    if (why) { ui.notifications.warn(`${t.name} ${why}.`); continue; }
    // v0.0.415 (pack CL): the pick window (was a DialogV2) and a sysLine (was a plain line)
    const ok = await (await import("./pickwindow.mjs")).pickConfirm({ title: "Interact: wake", confirm: "Wake", text: `Wake <b>${esc(t.name)}</b>?`, note: "It stops being Unconscious." });
    if (!ok) continue;
    if (a.isOwner) await a.toggleStatusEffect("unconscious", { active: false });
    const { sysLine } = await import("./sysmsg.mjs");
    await ChatMessage.create({ content: sysLine("fa-bell", `<b>${esc(user?.name ?? "Someone")}</b> wakes <b>${esc(t.name)}</b> (Interact)${a.isOwner ? "" : ": the GM removes Unconscious"}.`) });
  }
}
