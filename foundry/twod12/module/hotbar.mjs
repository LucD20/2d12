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
  if (data.type === "twod12Chip" && data.kind === "Condition") {
    const id = String(data.cfg?.head ?? data.cfg?.id ?? "").trim().toLowerCase();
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

/** Register Foundry's `hotbarDrop` hook to create ready-to-click script Macros for Items & Conditions. */
export function registerHotbarDrop() {
  Hooks.on("hotbarDrop", (bar, data, slot) => {
    if (!data || !["Item", "twod12Chip"].includes(data.type)) return;
    (async () => {
      try {
        const doc = data.type === "Item" && data.uuid ? await fromUuid(data.uuid).catch(() => null) : null;
        if (doc && !["action", "weapon", "effect"].includes(doc.type)) return;
        const spec = hotbarMacroCommand(data, doc);
        if (!spec) return;
        let macro = game.macros?.find?.(m => m.name === spec.name && m.command === spec.command && m.isOwner);
        if (!macro) {
          macro = await Macro.create({ name: spec.name, type: "script", img: spec.img, command: spec.command, flags: { twod12: { hotbar: true } } });
        }
        if (macro) await game.user.assignHotbarMacro(macro, slot);
      } catch (e) { console.warn("twod12 | hotbarDrop", e); }
    })();
    return false;
  });
}
