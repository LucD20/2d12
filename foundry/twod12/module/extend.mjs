// v0.0.867 (E8 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: "Build it directly"): an Effect's time extended by a button,
// @Extend[witch|rounds:1|loe:yes|once:yes]{...} (Hold the Hex: "Extend that condition or effect by 1 round. If you lose Line of Effect to the target, the
// extension ends (its original duration still runs as normal)"). The button's creature extends an Effect on its target that one of its own Actions
// with the trait gave (the applied Effect's cause), one that lasts a number of rounds. The extension is part of the Effect's time (its remaining
// rounds, as durationStep counts them) and is kept apart in flags.twod12.extension = { rounds, originUuid, loe }: when the extender loses Line of
// Effect to the bearer, those rounds come off again (the Effect ends if nothing is left). The active GM writes it and watches it.
// v0.0.940 (Lucas, 2026-12-23: "once per hex"): once:yes leaves out what was extended before; the flag stays, with 0 rounds, when the extension is
// lost. The same Effect applied again is a new one, without the flag.
import { esc } from "./roll.mjs";
import { sysLine } from "./sysmsg.mjs";
import { registerSocketHandler, emitSocket } from "./socket.mjs";
const F = "twod12";

/** Pure: may `originUuid` extend this applied Effect (its flags.twod12) with an Action of the trait (none: any of its Actions)? */
export function extendable(flags, originUuid, trait = "") {
  const c = flags?.cause ?? {};
  return !!originUuid && c.originUuid === originUuid && (!trait || (c.traits ?? []).map(String).includes(trait)) && flags?.duration?.until === "rounds";
}
/** Pure: was it extended before (an extension since lost counts)? */
export const wasExtended = flags => !!flags?.extension;
/** Pure: applied Effects grouped by the Action that gave them (their cause's), in order: [{ name, list }]; one with no Action named is alone. */
export function byAction(fxs) {
  const out = [];
  for (const e of fxs) {
    const act = String(e.flags?.[F]?.cause?.actionName ?? ""), g = act ? out.find(x => x.act === act) : null;
    if (g) g.list.push(e); else out.push({ act, name: act || e.name, list: [e] });
  }
  return out;
}
/** Pure: the rounds an applied Effect has left (flags.twod12). */
const left = fl => Number(fl?.remaining ?? fl?.duration?.rounds) || 0;
/** Pure: the write that extends an Effect by n rounds (a second extension adds to the first; it keeps its Line of Effect ending once it had it). */
export function extendUpdate(fl, n, originUuid, loe = false) {
  const ex = fl?.extension ?? null;
  return { [`flags.${F}.remaining`]: left(fl) + n, [`flags.${F}.extension`]: { rounds: (Number(ex?.rounds) || 0) + n, originUuid, loe: !!loe || !!ex?.loe } };
}
/** Pure: the extension lost: its rounds come off what is left. { end: true } when nothing is left, else the write. */
export function dropExtension(fl) {
  const rem = left(fl) - (Number(fl?.extension?.rounds) || 0);
  return rem <= 0 ? { end: true } : { end: false, update: { [`flags.${F}.remaining`]: rem, [`flags.${F}.extension`]: { rounds: 0, originUuid: "", loe: false } } };
}

const tokenOf = actor => actor?.token?.object ?? actor?.getActiveTokens?.()[0] ?? null;
async function noLoE(a, b) {
  const ta = tokenOf(a), tb = tokenOf(b);
  if (!ta || !tb) return false;
  const { coverBetween } = await import("./cover.mjs");
  return !!coverBetween(ta, tb)?.noLoE;
}

/** The button: the card's creature extends one of its Effects (given with the trait) on the creature targeted, else the card's target. */
export async function handleExtend(cfg, ctx = {}) {
  const f = ctx.message?.getFlag?.(F, "action");
  let user = null; try { const d = f?.actorUuid ? await fromUuid(f.actorUuid) : null; user = d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { user = null; }
  user ??= ctx.actor ?? null;
  if (!user) return ui.notifications.warn("This button works from the card of the Action that extends.");
  if (!user.isOwner) return ui.notifications.warn(`Only ${user.name}'s player (or the GM) can use it.`);
  const mine = new Set(user.getActiveTokens?.().map(t => t.id) ?? []);
  let cardTok = null; try { const u = f?.targets?.[0]?.uuid; const d = u ? await fromUuid(u) : null; cardTok = d?.object ?? null; } catch (e) { cardTok = null; }
  const tok = [...(game.user?.targets ?? [])].find(t => t.actor && !mine.has(t.id)) ?? (cardTok && !mine.has(cardTok.id) ? cardTok : null);
  if (!tok?.actor) return ui.notifications.warn("Target the creature first.");
  const trait = String(cfg.trait ?? ""), n = Math.max(1, Number(cfg.rounds) || 1);
  const all = [...tok.actor.effects].filter(e => !e.disabled && extendable(e.flags?.[F], user.uuid, trait));
  const fxs = cfg.once ? all.filter(e => !wasExtended(e.flags?.[F])) : all;
  const what = trait ? `your [${trait[0].toUpperCase()}${trait.slice(1)}] Actions` : "your Actions";
  if (!fxs.length && all.length) return ui.notifications.warn(`Everything ${what} gave ${tok.name} was already extended once.`);
  if (!fxs.length) return ui.notifications.warn(`${tok.name} has no condition or effect from ${what} that lasts a number of rounds.`);
  if (cfg.loe && (await noLoE(user, tok.actor))) return ui.notifications.warn(`No Line of Effect to ${tok.name}.`);
  // v0.0.936 (the book: "Extend everything that [Witch] Action applied to the target"): one Action's conditions and effects together; asked when several gave some
  const groups = byAction(fxs);
  let group = groups[0];
  if (groups.length > 1) {
    const { pickOne } = await import("./pickwindow.mjs");
    const k = await pickOne({ title: `Extend: ${tok.name}`, name: "Which Action?", sub: tok.name, icon: "fa-hourglass-half", text: `Extend everything it gave by ${n} round${n === 1 ? "" : "s"}.`,
      options: groups.map((g, i) => ({ k: String(i), l: g.name, sub: g.list.map(e => `${e.name} (${left(e.flags?.[F])} round${left(e.flags?.[F]) === 1 ? "" : "s"} left)`).join(", ") })), cancel: "Cancel" });
    group = groups[Number(k)];
    if (k === null || k === undefined || k === "" || !group) return;
  }
  for (const fx of group.list) {
    const data = { effectUuid: fx.uuid, rounds: n, originUuid: user.uuid, loe: !!cfg.loe };
    if (fx.isOwner) await doExtend(data); else if (!emitSocket("extendEffect", data, { requireGm: true })) return;
  }
  const names = group.list.map(e => e.name);
  // the Judge card's pattern (actions.mjs appliedOnCard): what it did is a word beside its target on the card
  if (ctx.message) await (await import("./actions.mjs")).appliedOnCard(ctx.message, tok.name, `${names.join(", ")} +${n} round${n === 1 ? "" : "s"}`,
    `<b>${esc(names.join(", "))}</b> on <b>${esc(tok.name)}</b> last${names.length === 1 ? "s" : ""} ${n} more round${n === 1 ? "" : "s"}.`);
}
async function doExtend({ effectUuid, rounds, originUuid, loe }) {
  const fx = await fromUuid(effectUuid);
  if (!fx) return;
  await fx.update(extendUpdate(fx.flags?.[F], Number(rounds) || 1, originUuid, loe));
}

const dropping = new Set();
/** Active GM: an extension whose creature has no Line of Effect to the bearer any more loses its rounds (the Effect ends if none are left). */
export async function checkExtensions() {
  if (!game.user?.isActiveGM || !canvas?.tokens) return;
  for (const t of canvas.tokens.placeables ?? []) {
    const a = t.actor;
    if (!a) continue;
    for (const e of [...(a.effects ?? [])]) {
      const ex = e.flags?.[F]?.extension;
      if (e.disabled || !ex?.loe || !ex.originUuid) continue;
      let o = null; try { o = fromUuidSync(ex.originUuid); } catch (err) { o = null; }
      const oa = o?.documentName === "Actor" ? o : o?.actor ?? null;
      if (oa && !(await noLoE(oa, a))) continue;
      const key = e.uuid;
      if (dropping.has(key)) continue;
      dropping.add(key);
      try {
        const r = dropExtension(e.flags?.[F]);
        if (r.end) await e.delete(); else await e.update(r.update);
        await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: a }), content: sysLine("fa-hourglass-end", `The extension of <b>${esc(e.name)}</b> on <b>${esc(t.name)}</b> ends (${esc(oa?.name ?? "its creature")} has no Line of Effect to it)${r.end ? ": it ends" : ""}.`, "fxm") });
      } catch (err) { if (!/does not exist/i.test(String(err?.message ?? err))) console.warn("twod12 | extension check", err); }
      finally { dropping.delete(key); }
    }
  }
}

/** The hooks (twod12.mjs, at ready): the GM writes an extension a player asked for, and checks the extensions after a move or a wall changes. */
export function registerExtend() {
  registerSocketHandler("extendEffect", doExtend, { gmOnly: true });
  let timer = null;
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => checkExtensions().catch(e => console.warn("twod12 | extension check", e)), 300); };
  Hooks.on("updateToken", (doc, ch) => { if (["x", "y", "elevation"].some(k => k in (ch ?? {}))) soon(); });
  // a movement's hooks can fire while the token is still on its way (zone.mjs, v0.0.270): checked again once it has landed, and at each turn
  Hooks.on("moveToken", () => { soon(); setTimeout(soon, 1500); });
  Hooks.on("updateCombat", (c, ch) => { if ("turn" in (ch ?? {}) || "round" in (ch ?? {})) soon(); });
  for (const h of ["createWall", "updateWall", "deleteWall", "deleteToken"]) Hooks.on(h, soon);
}
