// v0.0.702: Hotbar drag-and-drop (hotbarDrop) macro generator & public gameplay API helpers.

/** Pure: build a Macro payload `{ name, img, command }` for a dropped Item or Condition, or null if unsupported. */
export function hotbarMacroCommand(data, doc = null) {
  if (!data || typeof data !== "object") return null;
  if (data.type === "Item") {
    const name = String(doc?.name ?? data.name ?? "").trim();
    const uuid = String(doc?.uuid ?? data.uuid ?? "").trim();
    const img = doc?.img || "icons/svg/dice-target.svg";
    if (!name && !uuid) return null;
    const arg = JSON.stringify(name || uuid);
    return {
      name: name || "Use Item",
      img,
      command: `game.twod12.useItem(${arg});`
    };
  }
  // v0.0.725: a condition dragged from a sheet's list is an ActiveEffect: its status id (or its name) toggles it
  const condId = data.type === "ActiveEffect" ? String([...(doc?.statuses ?? [])][0] ?? doc?.name ?? data.name ?? "").trim().toLowerCase()
    : data.type === "twod12Chip" && data.kind === "Condition" ? String(data.cfg?.head ?? data.cfg?.id ?? "").trim().toLowerCase() : "";
  if (data.type === "ActiveEffect" || (data.type === "twod12Chip" && data.kind === "Condition")) {
    const id = condId;
    if (!id) return null;
    const label = id.charAt(0).toUpperCase() + id.slice(1);
    return {
      name: `Toggle ${label}`,
      img: `systems/twod12/icons/conditions/token/${id}.svg`,
      command: `game.twod12.toggleCondition(${JSON.stringify(id)});`
    };
  }
  return null;
}

/** The creature a hotbar macro acts for: the one selected token you own, else your assigned character. */
function macroActor() {
  const own = (globalThis.canvas?.tokens?.controlled ?? []).filter(t => t.actor?.isOwner);
  return own.length === 1 ? own[0].actor : (game.user?.character ?? null);
}

/** v0.0.725 (Lucas on v0.0.717, hotbar: "As soon as I put it there, it disappeared"; the macros called two functions that did not exist):
 *  game.twod12.useItem(name or uuid): an Action is used as from the sheet; a weapon makes its Basic Attack with it. */
export async function useItem(ref) {
  const key = String(ref ?? "").trim();
  if (!key) return false;
  let actor = macroActor(), item = null;
  if (/^(Actor|Scene|Compendium|Item)\./.test(key)) { try { item = await fromUuid(key); } catch (e) { item = null; } if (item?.parent && !actor) actor = item.parent; }
  if (actor && (!item || item.parent !== actor)) item = actor.items.find(i => i.name === (item?.name ?? key)) ?? actor.items.find(i => i.name.toLowerCase() === String(item?.name ?? key).toLowerCase()) ?? null;
  if (!actor) { ui.notifications.warn("Select your token first."); return false; }
  if (!item) { ui.notifications.warn(`${actor.name} has no ${key}.`); return false; }
  const { useAction } = await import("./actions.mjs");
  if (item.type === "weapon") {
    const own = (await import("./weaponrange.mjs")).npcBasics(actor).find(i => i.getFlag("twod12", "weaponId") === item.id);   // v0.0.984: an NPC's own Basic attack with it
    const ba = own ?? actor.items.find(i => i.type === "action" && i.getFlag("twod12", "basic") === "basicWeaponAttack") ?? actor.itemTypes.action.find(i => i.system?.basicAttack);
    if (!ba) { ui.notifications.warn(`${actor.name} has no Basic Attack.`); return false; }
    await useAction(actor, ba, { weaponId: item.id });
    return true;
  }
  if (item.type !== "action") { item.sheet?.render(true); return true; }
  await useAction(actor, item);
  return true;
}

/** v0.0.725: game.twod12.toggleCondition(id): the condition on or off on every selected token you own (else your character). */
export async function toggleCondition(id) {
  const key = String(id ?? "").trim().toLowerCase();
  if (!key) return false;
  const actors = [...new Set((globalThis.canvas?.tokens?.controlled ?? []).filter(t => t.actor?.isOwner).map(t => t.actor))];
  if (!actors.length && game.user?.character) actors.push(game.user.character);
  if (!actors.length) { ui.notifications.warn("Select your token first."); return false; }
  for (const a of actors) await a.toggleStatusEffect(key);
  return true;
}

/** Register Foundry's `hotbarDrop` hook to create ready-to-click script Macros for Items & Conditions. */
export function registerHotbarDrop() {
  Hooks.on("hotbarDrop", (bar, data, slot) => {
    if (!data || !["Item", "twod12Chip", "ActiveEffect"].includes(data.type)) return;
    if (data.type === "twod12Chip" && data.kind !== "Condition") return;
    (async () => {
      const { trace } = await import("./trace.mjs");
      try {
        const doc = ["Item", "ActiveEffect"].includes(data.type) && data.uuid ? await fromUuid(data.uuid).catch(() => null) : null;
        if (data.type === "Item" && doc && !["action", "weapon", "effect"].includes(doc.type)) { trace("hotbar", { op: "skip", type: doc.type }); return; }
        const spec = hotbarMacroCommand(data, doc);
        if (!spec) { trace("hotbar", { op: "nospec", type: data.type }); return; }
        let macro = game.macros?.find?.(m => m.name === spec.name && m.command === spec.command && m.isOwner);
        if (!macro) macro = await Macro.create({ name: spec.name, type: "script", img: spec.img, command: spec.command, flags: { twod12: { hotbar: true } } });
        const n = Number(slot) || undefined;
        if (macro) await game.user.assignHotbarMacro(macro, n);
        trace("hotbar", { op: "assigned", name: spec.name, slot: n ?? "-", macro: macro?.id ?? "none", inBar: !!Object.entries(game.user.hotbar ?? {}).find(([, v]) => v === macro?.id) });
      } catch (e) { trace("hotbar", { op: "error", msg: String(e?.message ?? e) }); console.warn("twod12 | hotbarDrop", e); }
    })();
    return false;
  });
}
