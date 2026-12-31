import { openEffectSheet } from "./fxopen.mjs";
import { boxesOf, healBoxes, BUCKET_KEYS, gritWith, gritLowered, exhaustedOut } from "./healthboxes.mjs";
import { esc, deleteEffects } from "./util.mjs";
import { exhaustedNowOf, isCardExhausted } from "./rulequery.mjs";
import { sysLine } from "./sysmsg.mjs";   // v0.0.415
// Sleep and Exhausted (see Resting and Exhausted in the rules), driven by the world clock (game.time.worldTime, in seconds).
//   A Sleep renews Daily Actions and reduces Exhausted by 2; at most once every 16 hours. A Rest includes a Sleep.
//   24 hours without a Sleep: Exhausted 1, +1 for every further 24 hours.
//   Exhausted: Speed - value (minimum 1), as many Banes on all Rolls, full Grit - 3 x value (data.mjs, healthboxes.mjs). No full Grit left: Unconscious.
const F = "twod12";
const HOUR = 3600, DAY = 24 * HOUR;
// v0.0.415 (pack CL): a sysLine (was a plain line)
const post = async (actor, html) => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysLine("fa-bed", await foundry.applications.ux.TextEditor.implementation.enrichHTML(html)) });
const now = () => Number(game.time?.worldTime ?? 0);

/** "5 hours", "1 day 3 hours" */
export function hoursText(seconds) {
  const h = Math.max(0, Math.round(seconds / HOUR));
  const d = Math.floor(h / 24), r = h % 24;
  return [d ? `${d} day${d === 1 ? "" : "s"}` : "", r || !d ? `${r} hour${r === 1 ? "" : "s"}` : ""].filter(Boolean).join(" ");
}

/** Is this effect the Exhausted condition? Recognized by its status, by our flag, or by its name ("Exhausted", "Exhausted 2"). */
// v0.0.881: a card's Exhausted Condition (a value flag, no counter flag) is not the counter (rulequery.mjs exhaustedNowOf reads both)
export const isExhaustedFx = e => !!e && (e.getFlag?.(F, "counter") === "exhausted" || e.flags?.[F]?.counter === "exhausted" || ((!!e.statuses?.has?.("exhausted") || /^\s*Exhausted(\s+\d+)?\s*$/i.test(e.name ?? "")) && (e.getFlag?.(F, "value") ?? e.flags?.[F]?.value) == null));

/** Set Exhausted to a value: the number on the creature, and an "Exhausted N" condition to show it. */
export async function setExhausted(actor, n) {
  n = Math.max(0, Math.round(Number(n) || 0));
  // the Grit it has left falls by as much, and Vigor and Resolve stay (healthboxes.mjs gritLowered): in the same write, so no state comes and goes
  const s = actor.system ?? {}, dmg = s.isMinion || !s.damage ? s.damage : gritLowered(boxesOf(s), s.damage, gritWith(s.gritFull ?? s.grit, exhaustedNowOf(actor, n)));
  await actor.update({ "system.exhausted": n, ...(dmg !== s.damage ? { "system.damage": dmg } : {}) });
  const fx = actor.effects.find(isExhaustedFx);
  if (!n) {
    if (fx) {
      if (fx.id && typeof actor.deleteEmbeddedDocuments === "function") await deleteEffects(actor, [fx.id]);
      else { try { await fx.delete(); } catch (e) { if (!/does not exist/i.test(String(e?.message ?? e))) throw e; } }
    }
  } else if (fx && (!actor.effects.has || actor.effects.has(fx.id))) {
    const ch = {};
    if (fx.name !== `Exhausted ${n}`) ch.name = `Exhausted ${n}`;
    if (Number(fx.getFlag?.(F, "value")) !== n) ch[`flags.${F}.value`] = n;
    if (fx.showIcon !== 2) ch.showIcon = 2;
    if (fx.img === "icons/svg/sleep.svg") ch.img = "systems/twod12/icons/conditions/token/exhausted.svg";
    if (Object.keys(ch).length) {
      try { if (!actor.effects.has || actor.effects.has(fx.id)) await fx.update(ch); } catch (e) { if (!/does not exist/i.test(String(e?.message ?? e))) throw e; }
    }
  } else {
    const rules = [
      { id: "exh-core", kind: "core", behavior: "exhaustedSleep" },
      { id: "exh-spd", kind: "value", stat: "speed", val: "-1", byValue: true, min: 1, mode: "inc" },
      { id: "exh-bb", kind: "act", dir: "by", bb: { on: true, boons: 0, banes: 1, byValue: true } }
    ];
    await actor.createEmbeddedDocuments("ActiveEffect", [
      {
        name: `Exhausted ${n}`,
        img: "systems/twod12/icons/conditions/token/exhausted.svg",
        statuses: ["exhausted"],
        showIcon: 2,
        flags: { [F]: { counter: "exhausted", value: n, baseName: "Exhausted", rules } },
        description:
          "<p>Speed lowered by the value (minimum 1), as many Banes on all your Rolls, and full Grit lowered by 3 times the value. With no full Grit left, you fall Unconscious. Each Sleep lowers the value by 2.</p>"
      }
    ]);
  }
  await syncExhausted(actor);
  return n;
}

/** v0.1.59 (the Out-of-Combat Spells): what lasts "until a Sleep" ends when its origin completes one, on whichever creature it is (one with no origin:
 *  its bearer's). Another player's creature: the GM's client takes it off. */
async function endAtSleep(sleeper) {
  const actors = new Map([sleeper, ...(game.actors ?? []), ...[...(game.scenes ?? [])].flatMap(sc => [...(sc.tokens ?? [])].map(t => t.actor))].filter(Boolean).map(a => [a.uuid, a]));
  for (const a of actors.values()) {
    const ids = [...(a.effects ?? [])].filter(e => e.getFlag?.(F, "duration")?.until === "sleep" && (e.origin || a.uuid) === sleeper.uuid).map(e => e.id);
    if (!ids.length) continue;
    if (a.isOwner !== false) await deleteEffects(a, ids);
    else for (const effectId of ids) game.socket?.emit("system.twod12", { type: "deleteEffect", actorUuid: a.uuid, effectId });
  }
}

/** The effects of a completed Sleep (also part of a Rest): Daily Actions renewed, Exhausted - 2, what lasts until a Sleep ends, the clock restarts. */
export async function sleepEffects(actor) {
  const before = Number(actor.system.exhausted ?? 0);
  await actor.update({ [`flags.${F}.dailyUsed`]: [], [`flags.${F}.lastSleep`]: now(), [`flags.${F}.awakeDays`]: 0 });
  const after = before ? await setExhausted(actor, before - 2) : 0;
  await endAtSleep(actor);
  return { before, after };
}

/** The Sleep option of the Recovery button. At most once every 16 hours (anyone can still confirm). */
export async function completeSleep(actor, { force = false, ask = false } = {}) {
  const last = actor.getFlag(F, "lastSleep");
  // v0.0.289 (PACK SHEET): the confirmations in the system's window (pickwindow.mjs)
  const { pickConfirm } = await import("./pickwindow.mjs");
  if (!force && last != null && now() - last < 16 * HOUR) {
    const ok = await pickConfirm({ title: `Sleep: ${actor.name}`, confirm: "Sleep",
      text: `<b>${esc(actor.name)}</b>'s last Sleep ended ${hoursText(now() - last)} ago. Sleep anyway?`, note: "A Sleep can be completed once every 16 hours." });
    if (!ok) return false;
  } else if (ask && !(await pickConfirm({ title: `Sleep: ${actor.name}`, confirm: "Sleep",
    text: "Complete a Sleep, 8 hours of sleep or quiet watch?", note: "You remove all your Nonlethal damage, use your Daily Actions again and reduce Exhausted by 2. Once every 16 hours." }))) return false;
  const { before, after } = await sleepEffects(actor);
  // v0.0.582 (Lucas, 2026-11-29: magic decisions 55 and 56 written into Chapter 4): completing a Sleep removes all Nonlethal damage (the Breather is deleted)
  const dmg = actor.system.damage ?? {}, nlGone = (Number(dmg.bodyNonlethal) || 0) + (Number(dmg.mindNonlethal) || 0);
  if (nlGone) await actor.update({ "system.damage": healBoxes(boxesOf(actor.system), dmg, nlGone, { nonlethal: nlGone }).damage });   // healed as any other heal (Grit first)
  // v0.0.407 (book, Momentum): -1 at each Sleep, once a night for the party (a player's Sleep: the GM's client writes it)
  try { const m = await import("./escalation.mjs"); if (game.user.isGM) await m.momentumAfterSleep(); else m.momentumRequest({ sleeps: 1 }, "the party slept"); } catch (e) { /* no setting */ }
  const { sysCard } = await import("./sysmsg.mjs");
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: sysCard({ title: "Sleep", lead: `${esc(actor.name)} completes a Sleep`, text: `${nlGone ? `${nlGone} Nonlethal damage removed. ` : ""}Daily Actions are renewed${before ? `, and Exhausted goes from ${before} to ${after}` : ""}.` }) });
  return true;
}

/** Exhausted took all of its full Grit: it falls Unconscious (a Sleep starts), and is back once its full Grit is above 0 (book, Chapter 8). */
export async function syncExhausted(actor) {
  if (!["character", "npc"].includes(actor?.type)) return;
  const out = exhaustedOut(actor.system), had = !!actor.getFlag(F, "exhaustedOut"), cold = !!actor.statuses?.has("unconscious");
  if (out === had) return;
  if (out) {
    await actor.setFlag(F, "exhaustedOut", true);
    if (!cold) await actor.toggleStatusEffect("unconscious", { active: true });
    return void (await post(actor, `<b>${esc(actor.name)}</b> is Exhausted ${actor.system.exhaustedNow} and has no full Grit left. They fall <b>Unconscious</b>, start a Sleep, and can't wake up until their full Grit is above 0.`));
  }
  await actor.unsetFlag(F, "exhaustedOut");
  if (cold && !actor.system.atZero) { await actor.toggleStatusEffect("unconscious", { active: false }); await post(actor, `<b>${esc(actor.name)}</b> has Grit again and wakes up.`); }
}
/** A card's Exhausted came, went or changed its value: the Grit it had left falls by as much, Vigor and Resolve stay. was: the full Grit before it. */
async function cardExhausted(actor, was) {
  const s = actor.system ?? {}, d = gritLowered({ ...boxesOf(s), g: was }, s.damage, s.grit);
  if (d !== s.damage) await actor.update({ "system.damage": d });
  await syncExhausted(actor);
}

/** Is Exhaustion counted from the time awake? (A world setting; off lets the clock jump many days.) */
export const trackingExhaustion = () => { try { return !!game.settings.get(F, "trackExhaustion"); } catch (e) { return true; } };

/** Turn the counting on or off. Turning it on starts every character's time awake from now. */
export async function setTracking(on) {
  await game.settings.set(F, "trackExhaustion", !!on);
  if (on) for (const actor of game.actors?.filter?.(a => a.type === "character") ?? []) await actor.update({ [`flags.${F}.lastSleep`]: now(), [`flags.${F}.awakeDays`]: 0 });
  await ChatMessage.create({ content: sysLine("fa-hourglass-half", `Exhaustion from time awake is now <b>${on ? "counted (everyone's time awake starts from now)" : "paused"}</b>.`) });   // v0.0.415: a sysLine
}

/** Exhausted +1 or -1 (a click or a right-click on its condition). Only characters have the value. */
export async function bumpExhausted(actor, delta) {
  if (actor?.type !== "character") return null;
  try {
    return await setExhausted(actor, Number(actor.system.exhausted ?? 0) + delta);
  } catch (e) {
    console.error("twod12 | Exhausted", e);
    globalThis.ui?.notifications?.error?.(`Couldn't change Exhausted: ${e?.message ?? e}`);
    return null;
  }
}

/** A click on the Exhausted condition: +1; with Shift, open its settings instead; with Ctrl, remove it whatever its value. */
export async function exhaustedClick(actor, fx, { shift = false, ctrl = false } = {}) {
  if (shift) { openEffectSheet(fx); return "opened"; }
  if (!actor?.isOwner) return "denied";
  if (ctrl) { await setExhausted(actor, 0); return "removed"; }
  await bumpExhausted(actor, 1);
  return "bumped";
}

/** The token HUD's condition grid: only the tooltip. (The clicks go through Foundry's own status toggle, below: one path, no handlers of ours.) */
export function exhaustedHud(app, html) {
  const root = typeof HTMLElement !== "undefined" && html instanceof HTMLElement ? html : (html?.[0] ?? html ?? app?.element);
  const actor = (app?.document ?? app?.object)?.actor;
  const el = root?.querySelector?.('[data-status-id="exhausted"]');
  if (!el || actor?.type !== "character") return false;
  const n = Number(actor.system.exhausted ?? 0);
  el.setAttribute("aria-label", `Exhausted${n ? ` ${n}` : ""} · Click: +1 · Right-click: −1 · Shift+click: settings · Ctrl+click: remove`);
  return true;
}

/** The modifier keys held right now (Foundry tracks them). */
export function heldModifiers() {
  const d = globalThis.game?.keyboard?.downKeys;
  const any = codes => !!d && codes.some(c => d.has(c));
  return { shift: any(["ShiftLeft", "ShiftRight"]), ctrl: any(["ControlLeft", "ControlRight", "MetaLeft", "MetaRight"]) };
}

/**
 * The Token HUD (and macros) switch a condition with Actor#toggleStatusEffect. For Exhausted, which has a value, that is changed:
 * a click is +1 (Shift: settings, Ctrl: remove) and a right-click (Foundry passes overlay: true) is -1; `active` is ignored (the HUD sends
 * true or false to apply or remove). Foundry's own toggle, which would delete the effect and make a new one without its value, never runs.
 */
export function wrapToggleStatus(proto) {
  const orig = proto?.toggleStatusEffect;
  if (typeof orig !== "function" || orig.twod12) return false;
  const wrapped = async function (statusId, options = {}) {
    if (statusId !== "exhausted" || this.type !== "character") return orig.call(this, statusId, options);
    const find = () => this.effects.find(isExhaustedFx);
    // The HUD tells Foundry to apply or remove it (active: true / false); for a condition with a value that means nothing:
    // a click is +1 and a right-click (overlay) is -1, whatever active says. (Macros: use game.twod12.exhausted.)
    if (this.isOwner) {
      if (options.overlay) await bumpExhausted(this, -1);
      else await exhaustedClick(this, find(), heldModifiers());
    }
    try { globalThis.canvas?.hud?.token?.render?.(); } catch (e) { /* no HUD open */ }
    return find() ?? false;
  };
  wrapped.twod12 = true;
  proto.toggleStatusEffect = wrapped;
  return true;
}

/** v0.1.21 (the rulebook audit, R1-002; book, Chapter 4, Unconscious): is it Down and Unconscious, and neither Dying nor Shattered? After 1 hour of it, it wakes up. */
export const outCold = actor => { const st = actor?.statuses; return !!(st?.has?.("unconscious") && actor.system?.atZero && !st.has("dying") && !st.has("shattered")); };
/** Pure: the damage once it wakes: 1 less than the Health Pool (1 Health left, in Grit); Nonlethal goes first. */
export function wakeDamage(sys) {
  const box = boxesOf(sys), d = sys?.damage ?? {}, over = Math.max(0, BUCKET_KEYS.reduce((n, k) => n + (Number(d[k]) || 0), 0) - Math.max(0, box.v + box.r + box.g - 1));
  const h = healBoxes(box, d, over, { nonlethal: over });
  return { damage: h.damage, healed: h.healed };
}
/** The hour is over: it wakes. */
export async function wakeUp(actor) {
  if (!outCold(actor) || exhaustedOut(actor.system)) return;   // helped, or hit, while the question waited
  const r = wakeDamage(actor.system);
  await actor.update({ "system.damage": r.damage });
  // its damage below its Health Pool wakes it by itself (twod12.mjs registerDeadHooks): both at once, the second one finds no Effect to delete, and the line below went missing (the third live run)
  try { if (actor.statuses?.has("unconscious")) await actor.toggleStatusEffect("unconscious", { active: false }); } catch (e) { if (actor.statuses?.has("unconscious")) throw e; }
  await post(actor, `<b>${esc(actor.name)}</b> wakes up after 1 hour, with 1 Health left (<b>${r.healed}</b> damage removed).`);
}

/** The world clock moved: count the days without a Sleep, the hour of a Down and Unconscious creature. Active GM only. */
async function onWorldTime(worldTime) {
  if (!game.user?.isActiveGM) return;
  for (const actor of game.actors?.filter?.(a => a.type === "character") ?? []) {
    try {
      // v0.1.21 (R1-002): 1 hour Down and Unconscious, and it wakes; nothing heals by the hour (down.mjs writes when it began)
      const since = actor.getFlag(F, "unconsciousAt");
      if (!outCold(actor)) { if (since != null) await actor.unsetFlag(F, "unconsciousAt"); }
      else if (since == null) await actor.setFlag(F, "unconsciousAt", worldTime);
      else if (worldTime - since >= HOUR) { await actor.unsetFlag(F, "unconsciousAt"); wakeUp(actor).catch(e => console.warn(`twod12 | ${actor.name} wakes`, e)); }   // the clock doesn't wait for the answer
      if (!trackingExhaustion()) continue;
      const last = actor.getFlag(F, "lastSleep");
      if (last == null) { await actor.setFlag(F, "lastSleep", worldTime); continue; }   // start counting from now
      const days = Math.floor((worldTime - last) / DAY), applied = Number(actor.getFlag(F, "awakeDays") ?? 0);
      if (days > applied) {
        const n = Number(actor.system.exhausted ?? 0) + (days - applied);
        await actor.setFlag(F, "awakeDays", days);
        await post(actor, `<b>${esc(actor.name)}</b> has gone ${hoursText(worldTime - last)} without a Sleep: <b>Exhausted ${n}</b>.`);
        await setExhausted(actor, n);
      }
    } catch (e) { console.warn(`twod12 | clock check for ${actor.name}`, e); }
  }
}

/** Clock checks run one at a time, in order: the clock can move several times in a row (every round of a combat). */
let queue = Promise.resolve();
export function clockTick(worldTime) {
  queue = queue.then(() => onWorldTime(Number(worldTime) || 0)).catch(e => console.warn("twod12 | clock check", e));
  return queue;
}

export function registerSleep() {
  game.settings.register(F, "trackExhaustion", { scope: "world", config: false, type: Boolean, default: true });
  Hooks.on("updateWorldTime", worldTime => { clockTick(worldTime); });
  Hooks.on("renderTokenHUD", (app, html) => { try { exhaustedHud(app, html); } catch (e) { console.warn("twod12 | token HUD", e); } });
  wrapToggleStatus(globalThis.CONFIG?.Actor?.documentClass?.prototype);
  // An Exhausted condition added or removed by hand (the token HUD) keeps the value in step.
  Hooks.on("createActiveEffect", (e, opts, userId) => {
    const a = e.parent;
    if (userId !== game.user?.id || a?.type !== "character" || !isExhaustedFx(e) || !(Number(a.system.exhausted ?? 0) === 0)) return;
    setExhausted(a, 1).catch(() => {});
  });
  Hooks.on("deleteActiveEffect", (e, opts, userId) => {
    const a = e.parent;
    if (userId !== game.user?.id || a?.type !== "character" || !isExhaustedFx(e) || !(Number(a.system.exhausted ?? 0) > 0)) return;
    a.update({ "system.exhausted": 0 }).then(() => syncExhausted(a)).catch(() => {});
  });
  // a card's Exhausted (on any creature): its full Grit before the change is read first, on the client that makes it
  const card = e => !!e?.parent?.system && e.parent.documentName === "Actor" && isCardExhausted(e), was = (e, d, o) => { if (card(e)) o.twod12Grit = e.parent.system.grit; };
  const after = (e, o, userId) => { if (userId === game.user?.id && Number.isFinite(o?.twod12Grit)) cardExhausted(e.parent, o.twod12Grit).catch(x => console.warn("twod12 | Exhausted", x)); };
  Hooks.on("preCreateActiveEffect", was);
  Hooks.on("preUpdateActiveEffect", was);
  Hooks.on("preDeleteActiveEffect", (e, o) => was(e, null, o));
  Hooks.on("createActiveEffect", after);
  Hooks.on("updateActiveEffect", (e, d, o, userId) => after(e, o, userId));
  Hooks.on("deleteActiveEffect", after);
}
