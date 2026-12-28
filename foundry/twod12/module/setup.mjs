// Setup: "what happens before the dice are rolled" (see Actions in the rules). Its movement (an Advance or an Evade) is made first, so the roll's range,
// cover and Engaged are read from where the creature ends. The card then shows the Setup without its movement button, because it has been done.
import { esc } from "./util.mjs";
import { askHtml } from "./sitframe.mjs";   // v0.0.529 (the sit-fixed mockup, rule A)
const TAG = /@Move\[([^\]]*)\]/g;

const MOVE_WORD = { advance: "Advance", walk: "Advance", evade: "Evade", charge: "Charge", pushed: "Pushed", pulled: "Pulled", slid: "Slid", reposition: "Reposition" };
const movePlain = (k, rest, braced) => {
  if (braced) return braced;
  const lbl = /label:([^|\]]+)/i.exec(rest ?? "")?.[1]?.trim();
  if (lbl) return lbl;
  const w = MOVE_WORD[String(k).trim().toLowerCase()] ?? "";
  const d = /distance:([^|\]]+)/i.exec(rest ?? "")?.[1]?.trim();
  return w ? `${w}${d && /^\d+$/.test(d) ? ` ${d}` : ""}` : "";
};
/** The Setup text for a card: once its movement has been made before the roll, the movement button becomes plain text (or is dropped when parenthetical / repeating the preceding verb). */
export const setupFor = (text, done) => (done
  ? String(text ?? "")
      .replace(/\s*\(\s*@Move\[[^\]]*\](?:\{[^}]*\})?\s*\)/g, "")
      .replace(/(\b[A-Za-z]+\s+)?@Move\[([^\]|]*)(?:\|([^\]]*))?\](?:\{([^}]*)\})?/g, (m, prev, k, rest, braced) => {
        const w = MOVE_WORD[String(k).trim().toLowerCase()] ?? "";
        if (prev && w && prev.trim().toLowerCase() === w.toLowerCase()) return prev;
        return `${prev ?? ""}${movePlain(k, rest, braced)}`;
      })
      .replace(/[ \t]{2,}/g, " ").trim()
  : String(text ?? ""));

/** The text of a Setup without its buttons, for a dialog. */
// v0.0.461 (found by the map notes' mockup: Strafe's bar read "You {Advance}."): a tag's label stays as its words ("@Move[...]{Advance}" -> "Advance");
// a movement tag with no label reads as its kind and distance ("@Move[evade|distance:1]" -> "Evade 1"); any other tag goes
export const plainSetup = text => String(text ?? "").replace(/\s*\(\s*@\w+\[[^\]]*\](?:\{[^}]*\})?\s*\)/g, "")
  .replace(/@\w+\[[^\]]*\]\{([^}]*)\}/g, "$1")
  .replace(/@Move\[([^\]|]*)(?:\|([^\]]*))?\]/g, (m, k, rest) => movePlain(k, rest, ""))
  .replace(/\s*\(\s*@\w+\[[^\]]*\]\s*\)/g, "").replace(/@\w+\[[^\]]*\]/g, "").replace(/[ \t]{2,}/g, " ").trim();

/**
 * Before the roll: make the movement of the Action's Setup. For each @Move (Advance or Evade) tag the movement is granted (its area is shown on the map), the player moves the token
 * and presses Continue, and then the free movement ends. Returns { ok: false } if the player cancels the Action, and { ok: true, done } otherwise (done: a movement was made).
 * `deps` is for tests: { parse, handleMove, finish, dialog }.
 */
/**
 * v0.0.224 (Lucas, playtest 3: Cut Through's Setup was a plain window): the Setup's movement in the bottom bar (the Line and Charge bars'
 * look): what the Setup says, then Continue (make the roll) or Cancel the Action. Returns "go" or "cancel".
 */
export async function setupBar(o) {
  // v0.0.225 (Lucas): the sheets and windows get out of the way of the map while the bar is up, and come back after.
  let back = async () => {};
  try { back = await (await import("./template.mjs")).stepAside(); } catch (e) { /* nothing to minimize */ }
  const pick = await new Promise(resolve => {
    const bar = document.createElement("div");
    bar.className = "twod12-linebar twod12-setupbar";
    const txt = String(o.text ?? "").trim();
    // v0.0.456 (pack SHEETS-HUD's leftover, the HUD mockup's A4: "4 of 6 squares left"): the squares the movement has left, kept up to date
    const sq = o.squares ?? null, leftNow = () => { try { return Math.max(0, Math.round((Number(game.combat?.combatants?.get(sq.cid)?.getFlag("twod12", sq.key)) || 0) * 100) / 100); } catch (e) { return 0; } };
    const leftHtml = () => (sq ? `<span class="lb-left"><b>${leftNow()}</b> of ${sq.total} square${sq.total === 1 ? "" : "s"} left</span>` : "");
    // v0.0.461 (the map notes, d / h): the filled one first, the key line. v0.0.529 (the sit-fixed mockup, rule A): the frame: the Action's name, the
    // Setup's text, the squares left on a line of their own, the keys, then Continue at the left and Cancel the Action at the right end
    // v0.0.591 (the Situational tab, R1 / P29 A, R6): the title is the Action's name, the text the card's Setup alone (no "Move your token, then
    // Continue."); the count keeps its line
    bar.innerHTML = askHtml({ icon: "fa-person-running", head: esc(o.title ?? "Setup"), text: esc(txt), lines: 2,
      stat: sq ? leftHtml() : null, statCls: "cnt", keys: "<kbd>Enter</kbd> Continue \u00b7 <kbd>Esc</kbd> Cancel the Action",
      left: `<button type="button" class="lb-go fill"><i class="fa-solid ${o.noRoll ? "fa-forward" : "fa-dice"}"></i> ${o.noRoll ? "Continue" : "Continue: the roll"}</button>`, give: '<button type="button" class="lb-give">Cancel the Action</button>' });
    // v0.0.441 (pack SHEETS-HUD, D7: "Strafe's Advance in the HUD's place, not the old floating bar"): in the HUD's Situational section when a
    // creature's bar is on screen, as the pick bar asks; at the bottom of the screen with no HUD
    const hud = globalThis.__twod12Hud ?? null, slot = hud?.hudAskSlot?.() ?? null, side = !!slot?.classList?.contains("hb-ask");
    if (slot) { bar.classList.add("in-hud"); bar.classList.toggle("in-side", side); slot.append(bar); hud.hudAsking(true, side); } else document.body.append(bar);
    const watch = c => { if (sq && c.id === sq.cid) { const el = bar.querySelector(".lb-left b"); if (el) el.textContent = String(leftNow()); } };
    if (sq) Hooks.on("updateCombatant", watch);
    const done = v => { bar.remove(); try { (globalThis.__twod12Hud ?? hud)?.hudAsking?.(false); } catch (e) { /* gone */ } if (sq) Hooks.off("updateCombatant", watch); window.removeEventListener("keydown", key, true); resolve(v); };
    const key = ev => { if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); done("cancel"); } if (ev.key === "Enter" && !/input|textarea/i.test(ev.target?.tagName ?? "")) { ev.preventDefault(); done("go"); } };
    bar.querySelector(".lb-go").addEventListener("click", ev => { ev.preventDefault(); done("go"); });
    bar.querySelector(".lb-give").addEventListener("click", ev => { ev.preventDefault(); done("cancel"); });
    window.addEventListener("keydown", key, true);
  });
  await back();
  return pick;
}

/** Pure (pack TALENTS-PT): the squares a Setup's movement has left (the combatant's free or Evade squares). leftOf: (squares) => number, for the tests. */
export function mustLeft(squares, leftOf = null) {
  if (!squares) return 0;
  if (leftOf) return Math.max(0, Number(leftOf(squares)) || 0);
  try { return Math.max(0, Math.round((Number(game.combat?.combatants?.get(squares.cid)?.getFlag("twod12", squares.key)) || 0) * 100) / 100); } catch (e) { return 0; }
}
export async function runSetup(actor, item, token, deps = {}) {
  const text = item?.system?.setup;
  const parse = deps.parse ?? (await import("./inline.mjs")).parseInline;
  const moves = [...String(text ?? "").matchAll(TAG)].map(m => parse("Move", m[1])).filter(c => c.kind === "advance" || c.kind === "evade");
  if (!moves.length) return { ok: true, done: false };
  const handleMove = deps.handleMove ?? (await import("./move.mjs")).handleMove;
  const finish = deps.finish ?? (async () => {
    const { endMovement, clearLooseMove } = await import("./move.mjs"), { combatantOf } = await import("./combat.mjs");
    const c = game.combat?.started ? combatantOf(actor, game.combat) : null;
    if (c) await endMovement(c.id); else clearLooseMove();
  });
  const ask = deps.dialog ?? setupBar;
  // the audit, X1-001 (book, Chapter 2): a movement the Setup says you must make, disrupted, or one its user can't make (Immobilized; an Evade while
  // Prone): the whole Action is disrupted. Any other lets the rest happen.
  const stops = deps.stops ?? (await (async () => { const { stopsOf } = await import("./movestate.mjs"), { combatantOf } = await import("./combat.mjs"); return () => stopsOf(game.combat?.started ? combatantOf(actor, game.combat) : null); })());
  const stuck = deps.stuck ?? (async cfg => { const { hasCore } = await import("./condrules.mjs"); return hasCore(actor, "forcedMoveLock") || (cfg.kind === "evade" && hasCore(actor, "lowPosture")); });
  let done = false;
  for (const cfg of moves) {
    cfg.who = "self";   // the creature that uses the Action is the one that moves (v0.0.582: was the Self trait)
    if (!deps.dialog) cfg.quiet = true;   // v0.0.224: the bar says it all, no chat line
    const setLog = deps.setLog ?? (await import("./move.mjs")).setSetupLog;   // v0.0.418: the Encounter Log writes the movement inside the Action
    setLog(item.name);
    let granted = false, pick = null;
    const before = cfg.must ? stops() : 0;
    // pack TALENTS-PT (Ricochet: "This Advance doesn't count as leaving your square for other cards"): while it is made, the actor carries stillMove
    // (hooks.mjs: no "left its square", no effect ended for leaving it); deps.still for the tests
    const still = deps.still ?? (async on => { try { if (on) await actor.setFlag("twod12", "stillMove", true); else if (actor.getFlag?.("twod12", "stillMove")) await actor.unsetFlag("twod12", "stillMove"); } catch (e) { console.warn("twod12 | still movement", e); } });
    if (cfg.still) await still(true);
    try {
      // v0.0.714 (A2, Lay on Hands): a straight-line Advance toward the target uses Charge's straight-line tool instead of a free drag; v0.0.776: moveDistance(cfg, actor), the card's distance capped at the Speed (the arguments were swapped: always 1)
      if (cfg.line === "target" && !deps.dialog && !deps.handleMove && token && globalThis.canvas?.ready) {
        const { pickStraightLine } = await import("./chargepick.mjs"), { moveDistance } = await import("./move.mjs");
        const tgt = [...(game.user?.targets ?? [])].find(t => t.id !== token.id) ?? null;
        // v0.0.880 (Lucas, Lay On Hands: "Why does the action say 'Advance 5' if Durgan only has 4 Speed?"): capped by the Speed, the bar says "up to N"
        const max = moveDistance(cfg, actor), capped = max < (Number(cfg.distance) || 0);
        // v0.1.25 (Lucas): its squares are free, as any Setup's (its AP are the Action's own): granted before the picker, what is left ends after it
        const { combatantOf } = await import("./combat.mjs"), c = game.combat?.started ? combatantOf(actor, game.combat) : null;
        if (c && max > 0) { const { grantUpdate } = await import("./movestate.mjs"); await c.update(grantUpdate({ kind: "advance", had: c.getFlag("twod12", "freeMove"), n: max })); }
        let ok = false;
        try { ok = await pickStraightLine(actor, token, { max, target: tgt, title: item.name, text: capped ? "" : plainSetup(text), item }); }
        finally { if (c && max > 0) await finish(); }
        if (!ok) return { ok: false, done: false };
        done = true;
        continue;
      }
      granted = await handleMove(cfg, { actor, token });
      if (!granted && cfg.must && (await stuck(cfg))) return { ok: false, done, disrupted: true };
      if (!granted) continue;   // it said why (not in combat, Immobilized...): the Action goes on without this movement
      // v0.0.456: the squares this movement gives (the combatant's free or Evade squares, just granted), for the bar's "N of M squares left"
      let squares = null;
      try { const { combatantOf } = await import("./combat.mjs"), c = game.combat?.started ? combatantOf(actor, game.combat) : null, key = cfg.kind === "evade" ? "evadeMove" : "freeMove", total = Number(c?.getFlag?.("twod12", key)) || 0; if (c && total > 0) squares = { cid: c.id, key, total }; } catch (e) { squares = null; }
      pick = await ask({
        title: item.name, text: plainSetup(text), squares, noRoll: (item?.system?.versions ?? []).every(v => v?.noTiers),   // v0.0.538 (Lucas, checklist v0.0.536, rv-cards): Lay On Hands has no roll
        window: { title: `${item.name}: Setup` },
        content: `<p>${esc(plainSetup(text))}</p><p>Move your token, then press <b>Continue</b> to make the roll.</p>`,
        buttons: [{ action: "go", label: "Continue", icon: "fa-solid fa-dice", default: true }, { action: "cancel", label: "Cancel the Action", icon: "fa-solid fa-xmark" }],
        rejectClose: false
      });
      // pack TALENTS-PT (book, Chapter 3: a movement you must make: the whole distance): Continue with squares left warns (it doesn't stop: Lucas's
      // "warn, don't block")
      if (pick === "go" && cfg.must && squares && stops() === before) { const left = mustLeft(squares, deps.leftOf); if (left > 0) { const w = `${item.name}: the Setup's movement must be made in full (${left} of ${squares.total} square${squares.total === 1 ? "" : "s"} left). Used anyway.`; try { ui.notifications.warn(w); } catch (e) { /* no UI */ } } }
      await finish();
    } finally { setLog(""); if (cfg.still) { try { await new Promise(r => setTimeout(r, 250)); } catch (e) { /* no timer */ } await still(false); } }   // v0.0.421 (the audit): never left set (an error, a movement not granted); the last drag's moveToken first
    if (cfg.must && stops() > before) return { ok: false, done: true, disrupted: true };
    if (pick !== "go") return { ok: false, done };
    done = true;
  }
  return { ok: true, done };
}

/** Pure (v0.0.512, playtest 7: "Slip Away's Evade 1 then Advance 2 should run by themselves"): a no-roll Reaction whose Effect is only your own movements
 *  ("You @Move[evade|...], then @Move[advance|...]."): their tags in order, [] for anything else (a roll, another button, someone else moved). */
export function autoMoveChain(version, reaction = false) {
  if (!reaction || !version?.noTiers) return [];
  const txt = String(version.effects ?? "").trim();
  if (!/^You\s+@Move\[/i.test(txt) || /@(?!Move\[|Book\[)\w+\[/.test(txt)) return [];   // v0.0.535 (Slip Away): a book link (Interact) is no chip
  const tags = [...txt.matchAll(/@Move\[([^\]]+)\]/g)].map(m => m[1]);
  return tags.every(t => ["evade", "advance"].includes(t.split("|")[0].trim().toLowerCase())) ? tags : [];
}
/**
 * v0.1.7 (Lucas: "Slip away shouldnt trigger if you are prone"; book, Chapter 2, "A Reaction that moves you"): pure: why a Reaction that begins with
 * its user's own movement can't be used, or "". prone: no Evade; immobilized: no movement of its own. A Setup's movement is optional, so it never counts.
 */
export function cantMoveWhy(item, { prone = false, immobilized = false } = {}) {
  const vs = item?.system?.versions ?? [];
  if (!vs.length || (!prone && !immobilized)) return "";
  const stops = v => { const first = autoMoveChain(v, !!item.system.reaction)[0]?.split("|")[0].trim().toLowerCase(); return !!first && (immobilized || first === "evade"); };
  return vs.every(stops) ? (immobilized ? "Immobilized: can't move" : "Prone: can't Evade") : "";
}
