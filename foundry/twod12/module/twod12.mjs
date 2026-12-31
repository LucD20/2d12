import { noteNames } from "./facts.mjs";
import { maskMessage, watchScreen } from "./namemask.mjs";
import { renderKnows } from "./spellknow.mjs";
import { registerAuraHooks } from "./aura.mjs";
import { registerDownHooks } from "./down.mjs";
import { registerConditionRules } from "./conditions.mjs";   // v0.0.314 (pack AU): Frightened, Dazed, Bleed, Grabbed
import { registerZoneHooks } from "./zone.mjs";   // v0.0.261 (Consecrated Ground)
import { rxRender, rxClick, canPan, registerReactionSettings, registerMomentHooks, closeStale } from "./moment.mjs";   // v0.0.272 (pack RX): the Reactions message
import { registerLeanHooks } from "./lean.mjs";
import { registerLeanBar } from "./leanbar.mjs";   // v0.0.843 (the Lean redesign)
import { registerMasteryHooks } from "./mastery.mjs";
import { registerChatScroll } from "./chatscroll.mjs";   // v0.0.343
import { registerFearLine } from "./fearline.mjs";   // v0.0.345
import { renderReports } from "./rxreport.mjs";   // v0.0.930: the Reactions report under a card
import { renderJobs, giveJob, giveSame } from "./byhand.mjs";   // v0.1.52
import { statesAuto } from "./autolevel.mjs";
import { renderFollow, renderDamageUsed, registerDamageUsed, addHealButton } from "./followup.mjs";
import { registerChecklist, startChecklist } from "./checklist.mjs";   // v0.0.425
import { registerZoneTip } from "./zonetip.mjs";   // v0.0.350   // v0.0.347
import { registerMarkHooks } from "./mark.mjs";
import { registerDemoralizedMark } from "./demoralmark.mjs";
import { registerObjects } from "./objects.mjs";
import { registerEvadeAfter } from "./evadeafter.mjs";   // v0.0.880: an Action's own Evade waits for its damage and the stacks it opens
import { registerSpeedLinks } from "./speedmods.mjs";   // v0.0.879 (E10, Borrowed Pace): a Speed that reads another creature's   // pack TALENTS-PT: a placed object's walls
import { registerLoE } from "./loe.mjs";
import { registerFlankOverlay } from "./flankoverlay.mjs";
import { registerMapFacts } from "./mapfacts.mjs";   // v0.0.793 (P3): X:engaged, user:flanks, a roll's user:ally / user:enemy
import { registerRangeOverlay } from "./rangeoverlay.mjs";
import { registerToolbox } from "./toolbox.mjs";
import { solidTiles, tileConfigSolid } from "./corners.mjs";
import { registerLightRadius } from "./lightradius.mjs";
import { registerRegionSnap } from "./regionshape.mjs";
import { chatChips } from "./chatchips.mjs";
import { registerEscalationHooks, registerMomentumSetting, escalationAll } from "./escalation.mjs";
import { registerExplodingDice } from "./explode.mjs";   // v0.0.407 (Stage 0 in Foundry): the book's exploding dice
import { registerStateHooks } from "./states.mjs";
import { registerBloodHooks } from "./blood.mjs";   // v0.0.604: a bloodline's stacks (the Sorcerer: Fire Bloodline)
import { registerInitiativeSettings, registerInitiativeSocket } from "./initwindow.mjs";
import { registerArmorHooks } from "./armor.mjs";
import { registerFloatText } from "./floattext.mjs";
import { registerRollAnim } from "./rollanim.mjs";
import { registerRiffs } from "./riffs.mjs";
import { registerTriggerFx } from "./triggerfx.mjs";
import { registerImpactFx } from "./impactfx.mjs";
import { registerAreaVisuals } from "./areavisuals.mjs";
import { registerEffectEditor } from "./fxeditor.mjs";
import { registerAppliedEditor } from "./fxapplied.mjs";
import { registerClock, moveClock } from "./clock.mjs";
import { registerSleep, bumpExhausted } from "./sleep.mjs";
import { registerHudHp } from "./hudhp.mjs";   // v0.0.500: the Token HUD's Vigor and Resolve boxes
import { registerStatusPalette } from "./statuspal.mjs";   // v0.0.500: the status palette in groups, with names
import { registerTokenFx } from "./tokenfx.mjs";
import { registerTokenHalo } from "./tokenhalo.mjs";   // v0.0.629: the condition icons as discs round the token (the setting conditionDiscs)   // v0.0.626: the token's condition icons (Lucas's mockup D with A)
import { registerCondLine } from "./condline.mjs";   // v0.0.504: every token's conditions (v0.0.621: the "Show conditions" button, no longer Alt)
import { registerLight, globalLightMax } from "./light.mjs";
import { registerLightOverlay } from "./lightoverlay.mjs";
import { CharacterData, NpcData, FolkData, ClassData, FeatureData, ActionData, WeaponData, EffectData, TalentData, ArmorData, GearData } from "./data.mjs";
import { registerEffectHooks, setupPanel, wrapConditions, shadowedEffects, pendingSteps } from "./effects.mjs";
import { registerTurnDock } from "./turndock.mjs";   // v0.0.362: the Turn Breakdown dock
import { registerHealthBar } from "./healthbar.mjs";
import * as CC from "./chatcards.mjs";   // v0.0.283 (pack chat-cards)
import { registerInline, handleInline, saveRoll, retargetSave, registerInlineSocket } from "./inline.mjs";
import { CharacterSheet, NpcSheet, TwoD12ItemSheet, registerSheetHooks } from "./sheets.mjs";
import { registerHandSetting } from "./hands.mjs";
import { grantClassFeatures } from "./grants.mjs";
import { classLevelChange } from "./classwindow.mjs";
import { rollDamage, openDamage, retargetAction } from "./actions.mjs";
import { damageButton, registerSocket } from "./damage.mjs";
import { TWOD12 } from "./config.mjs";
import { TwoD12Combat, registerCombatHooks } from "./combat.mjs";
import { registerPathfinding } from "./pathfind.mjs";   // v0.0.689 (playtest 26): the route a drag takes
import { registerUnthreatened } from "./unthreatened.mjs";
import { registerHeld } from "./held.mjs";
import { registerSustain } from "./sustain.mjs";   // v0.0.939: [Sustained], 1 AP a round
import { registerExtend } from "./extend.mjs";   // v0.0.867 (E8): an Effect's time extended, and the extension's Line of Effect
import { registerMovement, endMovement, evadeAsAdvance, clearLooseMove, rulerInfo, undoMoveShortcut, undoLastMove } from "./move.mjs";
import { registerBasicHooks, refreshAllBasics } from "./basic.mjs";
import { catalog } from "./catalog.mjs";
import { registerSenses, giveHearing, addHearing, hearingOnPrepare } from "./senses.mjs";
import { withMode } from "./modes.mjs";
import { giveVision, syncVision, globalLight, visionInfo } from "./vision.mjs";
import { lightInfo } from "./sightgate.mjs";
import { hearInfo } from "./senses.mjs";   // v0.0.317: why a token hears (or not)
import { registerLightLabel, registerLightTool, sliderInfo } from "./lightlabel.mjs";
import { registerDamageReport } from "./damagelog.mjs";
import { drawTyped, typedCtx, typedDone, labelOf, saveUse } from "./typedmsg.mjs";
import { registerEncounterLog } from "./enclog.mjs";
import { registerAssessSocket, bindAssessCard } from "./assess.mjs";   // v0.0.655 (Assess): the GM writes what a player learned
import { updateUseButtons, useGrant, registerGrantCardHooks } from "./freeuse.mjs";
import { registerVersionTabs } from "./preview.mjs";
import { registerCarousel, renderCarousel } from "./carousel.mjs";
import { registerTracker, growable } from "./tracker.mjs";   // v0.0.963: the Combat tab in the Order tab's look
import { bindInitCard } from "./initcard.mjs";
import { registerRefresh, refreshFromCompendium, askRefresh } from "./refresh.mjs";
import { GROUPS } from "./config.mjs";
import { registerDragCopy } from "./drag.mjs";
import { registerTheme, LOOKS, applyLook, lookChanged, applyCoreUi, coreUiChanged } from "./theme.mjs";
import "./artcard.mjs";   // v0.0.942 (Lucas, n866): loaded with the system, so the first click's place is known (it was loaded by that click, and the card opened at the top right)
import { frameMessage } from "./chatframe.mjs";
import * as HUD from "./hud.mjs";
import { WEAPON_DOC } from "./weaponprops.mjs";
import { registerSettingsUi } from "./settingsui.mjs";
import { registerSettingsWindow, openSettingsWindow } from "./settingswin.mjs";
import { registerAutomationSettings } from "./autolevel.mjs";
import { registerFirstSignIn, openFirstSignIn } from "./firstsignin.mjs";

Hooks.once("init", () => {
  try { registerExplodingDice(); } catch (e) { console.warn("twod12 | exploding dice", e); }   // v0.0.407: a die written with ! (explode.mjs)
  growable(CONFIG.ui?.combat);   // v0.1.26: the popped-out Combat window
  try { registerTheme(); } catch (e) { console.warn("twod12 | theme", e); }
  try { registerSettingsUi(); } catch (e) { console.warn("twod12 | settings UI", e); }
  try { registerAutomationSettings(); registerFirstSignIn(); } catch (e) { console.warn("twod12 | first sign in", e); }   // v0.1.50: AP, movement and Reactions by hand; the first sign in window
  try { registerSettingsWindow(); } catch (e) { console.warn("twod12 | settings window", e); }   // v0.0.801: the 2d12 Settings window
  try { HUD.registerHudSettings(); HUD.registerHud(); globalThis.__twod12Hud = HUD; } catch (e) { console.warn("twod12 | HUD", e); }   // v0.0.376 (STYLE-2): the HUD   // v0.0.369 (STYLE-1): dark (the default) or light, on <html>
  registerReactionSettings();   // v0.0.272 (pack RX): the Reactions message's auto-skip timer
  // v0.0.202 (Lucas): tooltips wait a little longer before they show (Foundry's own wait is 0.5 s); a client setting.
  const tipDelay = v => { const TM = foundry.helpers?.interaction?.TooltipManager ?? globalThis.TooltipManager; if (TM) TM.TOOLTIP_ACTIVATION_MS = Math.max(0, Number(v) || 0); };
  game.settings.register("twod12", "tooltipDelay", { name: "Hover delay (ms)", hint: "Foundry's default: 500.", scope: "client", config: true, type: Number, default: 900, range: { min: 0, max: 3000, step: 100 }, onChange: tipDelay });
  tipDelay(game.settings.get("twod12", "tooltipDelay"));
  registerSenses();
  import("./hide.mjs").then(m => m.registerHide()).catch(e => console.warn("twod12 | Hide", e));   // v0.0.513: the Hide package
  import("./hidemark.mjs").then(m => m.registerHideMarks()).catch(e => console.warn("twod12 | Hide marks", e));   // v0.0.515: to whom it is Hidden or Unsensed
  import("./mapmark.mjs").then(m => m.registerLineFade()).catch(e => console.warn("twod12 | line fade", e));   // v0.0.515: lines show for 5 seconds
  try { hearingOnPrepare(); } catch (e) { console.warn("twod12 | Hearing on every token", e); }   // v0.0.319: every token hears (in memory)
  registerSleep();
  registerHudHp();
  registerStatusPalette();
  registerCondLine();
  registerTokenFx();
  registerTokenHalo();
  registerClock();
  registerEffectEditor();
  registerAppliedEditor();
  registerArmorHooks();
  registerEscalationHooks();
  registerMomentumSetting();   // v0.0.243 (pack R)
  registerStateHooks();   // v0.0.243: Bloodied / Strained announced, the Escalation hooks
  registerBloodHooks();   // v0.0.604: Stoke's release unused at the end of the turn loses 1 stack
  registerInitiativeSettings();   // v0.0.310: Initiative opens for the players; NPCs in the players' window
  import("./hooks.mjs").then(m => m.registerStrikeState()).catch(e => console.warn("twod12 | strike state", e));   // v0.0.411: Shifting Aim
  registerAuraHooks();
  registerDownHooks();
  registerZoneHooks();
  import("./areafx.mjs").then(m => m.registerAreaHooks()).catch(e => console.warn("twod12 | area hooks", e));   // v0.0.327 (PACK ZONE)
  import("./trail.mjs").then(m => m.registerTrailHooks()).catch(e => console.warn("twod12 | Trail hooks", e));   // v0.0.613 (Cinder Stride: a Trail)
  registerLeanHooks();
  registerLeanBar();
  registerMasteryHooks();
  registerChatScroll();   // v0.0.343: the chat stays at its bottom when a card grows
  registerFearLine();   // v0.0.345: a selected Frightened creature shows its source on the map
  registerDamageUsed();   // v0.0.347
  registerZoneTip();   // v0.0.350: hovering a placed area shows what it does
  try { registerChecklist(); } catch (e) { console.warn("twod12 | test checklist", e); }   // v0.0.425: the Test checklist (GM, a world setting)
  registerMarkHooks();
  registerDemoralizedMark();
  registerObjects();
  registerSpeedLinks();
  registerEvadeAfter();
  registerLoE();   // Line of Effect, Cover height and Show flanking in the token controls (v0.0.165; moved from the token HUD in v0.0.302)
  registerFlankOverlay();   // v0.0.302
  registerRangeOverlay();
  registerToolbox();   // v0.0.487: single Token Controls button opening the 2d12 Tools drawer
  game.settings.register("twod12", "sheetHelp", { name: "Action and Talent sheets: show help", hint: "The grey explanations on the Details tab of Action and Talent sheets. Also switched with the Show help box on the tab.", scope: "client", config: false, type: Boolean, default: true });
  game.settings.register("twod12", "effectHelp", { name: "Effect sheet: show help", hint: "Short explanations under each line of an Effect's Details tab. Also switched with the Show help box on the tab.", scope: "client", config: false, type: Boolean, default: false });
  registerHandSetting();
  game.settings.register("twod12", "conditionDiscs", { name: "Conditions as discs around the token", hint: "Off: square plates down the token's sides. Reloads the page.", scope: "client", config: true, type: Boolean, default: true, requiresReload: true });   // v0.0.629 (Lucas: "the discs as an optional setting, on by default")
  game.settings.register("twod12", "auraOutlines", { name: "Aura outlines in combat", hint: "Off: an Aura shows only while you hover its token.", scope: "client", config: true, type: Boolean, default: true });
  registerFloatText();
  registerRollAnim();
  registerRiffs();
  registerTriggerFx();
  registerImpactFx();
  registerAreaVisuals();
  wrapConditions(CONFIG.Actor.documentClass?.prototype);   // after registerSleep: it wraps the Exhausted rule
  CONFIG.time.roundTime = 10;   // 1 round is 10 seconds of world time
  registerLight();
  registerLightOverlay();
  CONFIG.TWOD12 = TWOD12;
  registerRefresh();
  // v0.0.196 (Lucas): Evade from the keyboard (Shift+E by default; Configure Controls can change it): Evade 1 AP with the selected token.
  game.keybindings.register("twod12", "quickEvade", { name: "Evade", hint: "Uses Evade with your selected token: choose 1 AP (Evade 1) or 2 AP (half your Speed); its movement starts at once.", editable: [{ key: "KeyE", modifiers: ["Shift"] }],
    onDown: () => { import("./actions.mjs").then(m => m.quickBasic("safeMovement")); return true; } });
  // v0.0.221 (Lucas, pack K): shortcuts for common Actions of the selected token, and End turn. Configure Controls can change them.
  const quick = (key, name, hint, code) => game.keybindings.register("twod12", key, { name, hint, editable: [{ key: code, modifiers: ["Shift"] }], onDown: () => { import("./actions.mjs").then(m => m.quickBasic(key === "quickAttack" ? "basicWeaponAttack" : key === "quickRally" ? "rally" : "advance")); return true; } });
  quick("quickAdvance", "Advance", "Uses Advance with your selected token: their movement starts at once.", "KeyA");
  quick("quickAttack", "Basic Attack", "Uses Basic Attack with your selected token (an NPC: their Basic attack).", "KeyW");
  quick("quickRally", "Steel Yourself", "Uses Steel Yourself with your selected token (choose its version).", "KeyR");
  game.keybindings.register("twod12", "quickEndTurn", { name: "End turn", hint: "Ends the current turn when it is yours (the combat strip's Next turn).", editable: [{ key: "KeyQ", modifiers: ["Shift"] }],
    onDown: () => {
      const cb = game.combat;
      if (!cb?.started) { ui.notifications.warn("No combat has started."); return true; }
      if (!game.user.isGM && !cb.combatant?.isOwner) { ui.notifications.warn("It is not your turn."); return true; }
      import("./combat.mjs").then(m => m.endTurnFor(cb));
      return true;
    } });
  for (let n = 1; n <= 9; n++) game.keybindings.register("twod12", `favorite${n}`, { name: `Favorite ${n}`, hint: `Uses Favorite ${n} of your selected token (the Favorites' order on their sheet).`, editable: [{ key: `Digit${n}`, modifiers: ["Alt"] }],
    onDown: () => { import("./actions.mjs").then(m => m.quickFavorite(n)); return true; } });
  // v0.0.215 (Lucas, playtest 2): the two buttons (the token controls since v0.0.302) as shortcuts, for speed in play.
  game.keybindings.register("twod12", "lineOfEffect", { name: "Line of Effect", hint: "Shows or hides the Line of Effect lines of your selected token (the token controls' button).", editable: [{ key: "KeyL", modifiers: ["Shift"] }],
    onDown: () => { import("./loe.mjs").then(m => m.loeShortcut()); return true; } });
  game.keybindings.register("twod12", "coverHeight", { name: "Cover height calculation", hint: "Opens the side view of your selected token and its first target (the token controls' button).", editable: [{ key: "KeyH", modifiers: ["Shift"] }],
    onDown: () => { import("./loe.mjs").then(m => m.heightShortcut()); return true; } });
  // v0.0.496 (Lucas): Ctrl+Z undoes the last combat movement (refunding 2d12 movement/AP & Foundry's movementHistory), falling through to Foundry's default Ctrl+Z otherwise.
  game.keybindings.register("twod12", "undoMovement", {
    name: "Undo movement",
    hint: "Undoes the last combat movement of your selected (or active) token, refunding both 2d12 movement/AP and Foundry's movement history.",
    editable: [{ key: "KeyZ", modifiers: ["Control"] }],
    precedence: globalThis.CONST?.KEYBINDING_PRECEDENCE?.PRIORITY ?? 1,
    onDown: () => undoMoveShortcut()
  });
  CONFIG.Combat.documentClass = TwoD12Combat;
  game.twod12 = {
    firstSignIn: () => openFirstSignIn(),   // v0.1.50: opens it again
    settingsWindow: () => openSettingsWindow(),   // v0.0.801: the 2d12 Settings window
    dockInfo: () => import("./turndock.mjs").then(m => m.dockInfo()),   // v0.0.363: where the Turn Breakdown and its button went
    rulerTrace: () => import("./rulertrace.mjs").then(m => m.rulerTrace()),   // v0.1.6: what each square of a drag was priced, and why
    coreUi: () => import("./coreui.mjs").then(m => m.coreUiInfo()),   // v0.1.60: which of Foundry's names styles/core.css uses this Foundry has
    themeInfo: () => import("./theme.mjs").then(m => m.themeInfo()),   // v0.0.597: which color scheme each surface follows
    perfInfo: () => import("./perf.mjs").then(m => m.perfInfo()),   // v0.0.894 (Lucas, Fight 2's notes): what keeps running when the table slows down
    catalog,
    addHearing,
    syncVision,
    globalLight,
    visionInfo,
    lightInfo, hearInfo,
    sliderInfo,
    refreshBasics: refreshAllBasics,
    refreshFromCompendium: (opts = {}) => (Object.keys(opts).length ? refreshFromCompendium(opts) : askRefresh()),   // v0.0.190: a macro can call it
    escalation: (delta = 1, actors = null) => escalationAll(delta, actors),
    shadowedEffects,
    rulerInfo,
    undoMove: () => undoLastMove(),
    solidTiles: (on = true) => solidTiles(on),
    time: s => moveClock(Number(s) || 0),
    tokenIcons: t => import("./tokenfx.mjs").then(m => m.tokenIconsInfo(t)),   // v0.0.628: what is drawn on the selected token's icons
    newCharacter: () => import("./createwin.mjs").then(m => m.openCreateWindow()),   // v0.0.664: the character creation window
    exhausted: (delta = 1, actor = canvas.tokens?.controlled[0]?.actor ?? game.user.character) => bumpExhausted(actor, Number(delta) || 0),
    trace: (tag, data) => import("./trace.mjs").then(m => m.trace(tag, data)),
    debugSnapshot: opts => import("./trace.mjs").then(m => m.debugSnapshot(opts)),
    leadCheck: () => import("./leadcheck.mjs").then(m => m.openLeadCheck()),
    useItem: ref => import("./hotbar.mjs").then(m => m.useItem(ref)),   // v0.0.725: what the hotbar's macros call (they were never defined)
    toggleCondition: id => import("./hotbar.mjs").then(m => m.toggleCondition(id)),
    autoChecklist: () => import("./checklist.mjs").then(m => m.autoChecklistApi())   // v0.0.779: in-Foundry auto-checklist runner & stager
  };
  for (const g of GROUPS)
    game.settings.register("twod12", `group_${g.key}`, {
      name: `Turn order color: ${g.label}`,
      hint: "On the Combat Strip and the combat tracker. A token's group is its Disposition.",
      scope: "client",
      config: true,
      type: new foundry.data.fields.ColorField({ required: true, nullable: false, initial: g.color }),
      default: g.color,
      onChange: () => {
        renderCarousel();
        ui.combat?.render();
      }
    });
  game.settings.register("twod12", "moveOutsideCombat", {
    name: "Show movement reach outside combat",
    hint: "Nothing is tracked or paid.",
    scope: "world",
    config: true,
    type: Boolean,
    default: false
  });
  game.settings.register("twod12", "ownMoveCorners", {
    name: "No cutting wall corners",
    hint: "Forced Movement never cuts a corner.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });
  game.settings.register("twod12", "regionSnapCorners", { name: "Snap drawn Regions to the grid", hint: "A circle becomes an Emanation or Burst; a rectangle or polygon snaps its corners.", scope: "world", config: true, type: Boolean, default: true });
  // v0.0.616 (Lucas, checklist v0.0.615 save-rollall-mods, image 1: "a wall problem, for non-grid aware walls"): how far in a target's corners are
  // taken for Cover and Line of Effect, so a wall drawn a few pixels inside a square's edge doesn't block the line to its corner (cover.mjs)
  try { registerPathfinding(); } catch (e) { console.warn("twod12 | Pathfinding", e); }
  game.settings.register("twod12", "wallTolerance", { name: "Wall tolerance for Cover (%)", hint: "How far inside a square its corners sit for Cover and Line of Effect. Raise it if a wall drawn just inside a square blocks a line.", scope: "world", config: true, type: Number, range: { min: 4, max: 20, step: 1 }, default: 15 });   // v0.0.621 (Lucas, wall-tolerance: "set default as 15")
  game.settings.register("twod12", "showOdds", { scope: "client", config: false, type: Boolean, default: false });   // v0.0.283: replaced by Designer mode (kept so old worlds read it)
  // v0.0.283 (pack chat-cards, brief section 5): the chat message settings of the new cards
  game.settings.register("twod12", "designerMode", { name: "Designer mode", hint: "Tier odds, the Ruler's numbers and damage averages on chat cards; the automation diamonds on the sheets.", scope: "client", config: true, type: Boolean, default: false,
    onChange: () => { for (const a of foundry.applications.instances.values()) if (a.document?.documentName === "Actor" && a.rendered) a.render(); } });
  game.settings.register("twod12", "hideEnemyDefenses", { name: "Hide enemy Defenses from players", hint: "Also hides the Critical threshold. Players still see each roll's Tier; the GM sees every number.", scope: "world", config: true, type: Boolean, default: false });
  // v0.0.293 (Lucas): the roll dialog's average damage and chance of each Tier, under each Tier
  game.settings.register("twod12", "rollDialogStats", { name: "Averages and Tier odds in the roll window", hint: "While enemy Defenses are hidden, players see only the averages.", scope: "world", config: true, type: String, choices: { all: "Everyone", gm: "GM only", none: "Hidden" }, default: "all" });
  game.settings.register("twod12", "hideTargetDetails", { name: "Hide targets' damage details from players", hint: "Hides Weak, Resist, Immune, Guard and damage taken on players' damage cards. Bloodied and Strained stay visible.", scope: "world", config: true, type: Boolean, default: false });
  game.settings.register("twod12", "look", { name: "Look", hint: "Classic: painted icons, leather and bronze on the sheets, the HUD, the chat cards and Foundry's interface.", scope: "client", config: true, type: String, choices: LOOKS, default: "modern", onChange: v => lookChanged(v) });   // v0.0.926
  applyLook();
  game.settings.register("twod12", "styleFoundry", { name: "Style Foundry's interface", hint: "The sidebar, the hotbar, the chat and Foundry's windows take the look each player picked. Switch it off if a module's theme clashes with it.", scope: "world", config: true, type: Boolean, default: true, onChange: v => coreUiChanged(v) });   // v0.1.60
  applyCoreUi();
  game.settings.register("twod12", "typeThemePicks", { scope: "client", config: false, type: Object, default: {} });   // v0.0.946: the theme of a type, chosen in a 2d12 world (theme.mjs watchSheetConfig)
  // v0.0.941 (the order as a HUD tab; Lucas, 2026-12-23: "it keeps the top part free for people who prefer this way")
  game.settings.register("twod12", "turnOrder", { name: "Turn order", hint: "At the top of the screen: the Combat Strip. In the HUD: an Order tab beside Situational and Target; the top of the screen stays free.", scope: "client", config: true, type: String, choices: { strip: "At the top of the screen", tab: "In the HUD" }, default: "strip", onChange: () => { renderCarousel(); HUD.renderHud?.(); } });
  game.settings.register("twod12", "highlightTraits", { name: "Color game words in cards", hint: "Attributes, Modifiers, Boons and Banes, traits and damage subtypes.", scope: "client", config: true, type: Boolean, default: true });
  game.settings.register("twod12", "skipDefeatedDefaulted", { scope: "world", config: false, type: Boolean, default: false });
  CONFIG.Actor.dataModels = { character: CharacterData, npc: NpcData };
  CONFIG.Item.dataModels = { folk: FolkData, class: ClassData, feature: FeatureData, action: ActionData, weapon: WeaponData, armor: ArmorData, gear: GearData, effect: EffectData, talent: TalentData };

  const { DocumentSheetConfig } = foundry.applications.apps;
  DocumentSheetConfig.registerSheet(Actor, "twod12", CharacterSheet, { types: ["character"], makeDefault: true, label: "2d12 Sheet" });
  DocumentSheetConfig.registerSheet(Actor, "twod12", NpcSheet, { types: ["npc"], makeDefault: true, label: "2d12 NPC Sheet" });
  // v0.0.441 (pack SHEETS-HUD): the one-page NPC sheet (v0.0.375) and its world setting "New NPCs open with" are retired: the small NPC sheet
  // replaces it. An NPC still set to it opens the NPC sheet (the GM's client clears the flag once, at ready).
  // v0.1.13: the names a rule's slug can't give back ("Living Stone (Earth Gate)"), for the rules' words
  Hooks.once("ready", () => noteNames([...game.packs].filter(p => p.documentName === "Item").flatMap(p => [...p.index]).concat([...game.items]).filter(x => ["action", "effect"].includes(x.type)).map(x => x.name)));
  Hooks.once("ready", async () => {
    if (!game.user?.isGM) return;
    for (const a of game.actors?.contents ?? []) {
      if (a.getFlag?.("core", "sheetClass") !== "twod12.NpcStatBlockSheet") continue;
      try { await a.unsetFlag("core", "sheetClass"); } catch (e) { console.warn("twod12 | the retired one-page sheet", a.name, e); }
    }
    // v0.0.493 (Lucas playtest): enable Foundry's Combat Tracker "Skip Defeated" by default once per world (a GM who turns it off later keeps their choice).
    try {
      if (!game.settings.get("twod12", "skipDefeatedDefaulted")) {
        const cfg = game.settings.get("core", "combatTrackerConfig") ?? {};
        if (!cfg.skipDefeated) await game.settings.set("core", "combatTrackerConfig", { ...cfg, skipDefeated: true });
        await game.settings.set("twod12", "skipDefeatedDefaulted", true);
      }
    } catch (e) { console.warn("twod12 | Skip Defeated default", e); }
  });
  DocumentSheetConfig.registerSheet(Item, "twod12", TwoD12ItemSheet, { types: ["folk", "class", "feature", "action", "weapon", "armor", "gear", "effect", "talent"], makeDefault: true, label: "2d12 Item Sheet" });

  registerHealthBar();
  registerSheetHooks();
  // Difficult Terrain: the core "Modify Movement Cost" behavior with an Allies / Enemies filter.
  const Base = foundry.data?.regionBehaviors?.ModifyMovementCostRegionBehaviorType;
  if (Base && CONFIG.RegionBehavior) {
    const f = foundry.data.fields;
    // v0.0.880 (Lucas's console: "targets: 0 is not a valid choice"): the choices are an object, so Foundry's form saves the key, not its place
    class DifficultTerrainBehavior extends Base {
      static defineSchema() {
        return { ...super.defineSchema(), targets: new f.StringField({ initial: "all", choices: { all: "Everyone", allies: "Allies", enemies: "Enemies" }, label: "Affects" }), originDisposition: new f.NumberField({ initial: 1, integer: true }) };
      }
      _getTerrainEffects(token, segment) {
        const d = token.disposition ?? token.document?.disposition ?? 0, od = this.originDisposition;
        const ok = this.targets === "all" || (this.targets === "allies" && d === od) || (this.targets === "enemies" && d !== 0 && d !== od);
        return ok ? super._getTerrainEffects(token, segment) : [];
      }
    }
    CONFIG.RegionBehavior.dataModels.difficultTerrain = DifficultTerrainBehavior;
  }
  registerInline();
  game.settings.register("twod12", "tagList", { name: "Creature Tags", hint: "Separated by commas.", scope: "world", config: false, type: String, default: TWOD12.defaultTags.join(", ") });   // v0.0.816 (Lucas: not a setting): the book's Tags
  game.settings.register("twod12", "defaultSceneMade", { scope: "world", config: false, type: Boolean, default: false });   // v0.0.164: a new world gets one plain scene, once
  game.settings.register("twod12", "quickInsertOffered", { scope: "world", config: false, type: Boolean, default: false });   // v0.0.164: Quick Insert switched on once per world
  game.settings.register("twod12", "diceSoNiceOffered", { scope: "world", config: false, type: Boolean, default: false });
  game.settings.register("twod12", "diceSoNiceOff", { scope: "world", config: false, type: Boolean, default: false });   // v0.0.766: Dice So Nice switched off once per world   // v0.0.696: Dice So Nice switched on once per world alongside Quick Insert
  game.settings.register("twod12", "rollAnim", { name: "Roll animation", hint: "The dice fly to a bar at the bottom; a click or Space skips it.", scope: "client", config: true, type: Boolean, default: false });   // v0.0.763 (Lucas: "disable dice so nice and the animation by default, just so tests are faster"): off until switched on
  game.settings.register("twod12", "fastDiceDefaults2", { scope: "client", config: false, type: Boolean, default: false });   // v0.0.763: the two switched off once per client
  game.settings.register("twod12", "triggerCallouts", { name: "Trigger callouts", hint: "When a Reaction, a Passive or Escalation triggers: a card above the HUD and a ping on its token.", scope: "client", config: true, type: Boolean, default: true });
  game.settings.register("twod12", "diagonalsApplied", { scope: "world", config: false, type: Boolean, default: false });
  game.settings.register("twod12", "unlockPacks", { name: "Keep the system's compendiums unlocked", hint: "A system update rebuilds them and loses any edit.", scope: "world", config: true, type: Boolean, default: true, onChange: () => import("./basic.mjs").then(m => m.unlockSystemPacks()) });   // v0.0.191
  game.settings.register("twod12", "tokenDefaultsV215", { scope: "world", config: false, type: Boolean, default: false });   // v0.0.215: core token rotation off, once
  game.settings.register("twod12", "ringFitGridV865", { scope: "world", config: false, type: Boolean, default: false });   // v0.0.865: core ring fit mode Grid, once

  // Initiative is an Attribute Check rolled by TwoD12Combat#rollInitiative; this formula is only a fallback.
  CONFIG.Combat.initiative = { formula: "1d12 + @attributes.instinct", decimals: 0 };

  const CI = id => `systems/twod12/icons/conditions/token/${id}.svg`;   // v0.0.626: the token set (a plate); the sheets read the line (util.mjs glyphStyle)
  CONFIG.statusEffects = [
    ["bloodied", CI("bloodied")],
    ["strained", CI("strained")],
    ["desperate", CI("desperate")],
    ["dying", CI("dying")],
    ["shattered", CI("shattered")],
    ["unconscious", CI("unconscious")],
    ["prone", CI("prone")],
    ["hindered", CI("hindered")],
    ["immobilized", CI("immobilized")],
    ["leaning", CI("leaning")],
    ["obscured", CI("obscured")],
    ["hidden", CI("hidden")],
    ["unsensed", CI("unsensed")],
    ["vulnerable", CI("vulnerable")],
    ["empowered", CI("empowered")],   // v0.0.407: no value; Enfeebled is gone (book, Chapter 8)
    ["exhausted", CI("exhausted")],
    ["imperiled", CI("imperiled")],
    ["squeezing", CI("squeezing")],
    ["slowed", CI("slowed")],
    ["quickened", CI("quickened")],
    // v0.0.314 (pack AU, the conditions as items): the conditions pass's eight (book, Chapter 8); the HUD applies their Effect items (wrapConditions)
    ["lingering", CI("lingering")],   // v0.0.945: its id was bleed
    ["blinded", CI("blinded")],
    ["half-blinded", CI("half-blinded")],
    ["deafened", CI("deafened")],   // v0.1.4 (Lucas, 2026-12-26; book, Chapter 8)
    ["daunted", CI("daunted")],   // the core rework E1 (Lucas, 2026-11-21): Frightened is Daunted (v0.0.527: the one-time pass that renamed a world's applied Frightened is gone)
    ["dazed", CI("dazed")],
    ["pressed", CI("pressed")],   // v0.0.412 (Thwart Cut)
    ["grabbed", CI("grabbed")],
    ["provoked", CI("provoked")],   // the Scoundrel's Foundry pass (Chapter 8): was Taunted
    ["riled", CI("riled")],
    ["staggered", CI("staggered")],
    ["winded", CI("winded")],
    ["dead", CI("dead")]
  ].map(([id, img]) => ({ id, name: id.split("-").map(w => w[0].toUpperCase() + w.slice(1)).join("-"), img }));
  // v0.0.314: Blinded took Foundry's blind status; v0.0.316 (Lucas: the Hearing ripple went with it): it is the system's own status, and the sight
  // gate (sightgate.mjs) and the Senses (senses.mjs perceive) read it, so only Sight is gone
});

/** Cards that are finished (damage rolled / applied) are shown short: title, result and effects. Clicking the title shows the whole card again. */
function collapsibleCards(msg, html) {
  const el = html instanceof HTMLElement ? html : html?.[0];
  const root = el?.querySelector?.(".twod12.chat.action, .twod12.chat.dmg");
  if (!root || root.dataset.tcInit || msg.getFlag("twod12", "collapsed") === undefined) return;
  root.dataset.tcInit = "1";
  if (msg.getFlag("twod12", "collapsed")) root.classList.add("collapsed");
  const head = root.querySelector(":scope > .ahead");
  head?.classList.add("clickable");
  head?.addEventListener("click", () => root.classList.toggle("collapsed"));
}
// v0.0.664 (the sheets pass, item 4): the Actors directory's "New character" button opens the creation window (createwin.mjs)
Hooks.on("renderActorDirectory", (app, html) => {
  try {
    const el = html?.[0] ?? html ?? app.element;
    if (!game.user?.can?.("ACTOR_CREATE") || el.querySelector(".twod12-newchar")) return;
    const bar = el.querySelector(".header-actions") ?? el.querySelector(".directory-header");
    if (!bar) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "twod12-newchar"; b.innerHTML = '<i class="fa-solid fa-user-plus" aria-hidden="true"></i> New character';
    b.addEventListener("click", () => import("./createwin.mjs").then(m => m.openCreateWindow()));
    bar.append(b);
  } catch (e) { console.warn("twod12 | the New character button", e); }
});
Hooks.on("renderChatMessageHTML", (msg, html) => { try { drawTyped(msg, html); } catch (e) { console.warn("twod12 | a typed message's card", e); } });   // v0.0.916: a typed message with chips is a card
Hooks.on("renderChatMessageHTML", collapsibleCards);
// v0.0.358 (Lucas: "just the message by itself; no title, no time, no trash bin"): a message that is only one of the system's lines shows no header
// (the right-click menu still deletes it)
// v0.0.617 (Lucas, checklist v0.0.616 judge-down-line, image 1): a trigger card once used or skipped is one such line too (the frame put the name,
// "To:" and the time inside its one-line flex row, which squeezed its text into a tall empty-looking card)
Hooks.on("renderChatMessageHTML", (msg, html) => { try { const el = html?.[0] ?? html, c = el?.querySelector?.(".message-content"); if (c && c.children.length === 1 && (c.firstElementChild.classList.contains("sysline") || c.firstElementChild.classList.contains("turnend") || c.firstElementChild.classList.contains("rxr-line") || c.firstElementChild.classList.contains("cc-trigger-settled")) && !c.textContent.replace(c.firstElementChild.textContent, "").trim()) el.classList.add("twod12-bare"); } catch (e) { /* cosmetic */ } });
// v0.0.283 (pack chat-cards): the new cards are drawn for each viewer from their model (chatcards.mjs); Designer mode's marks on the older cards
function ccRender(msg, html) {
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el) return;
  let designer = false, hideDef = false, hideTgt = false;
  try { designer = game.settings.get("twod12", "designerMode") === true; hideDef = game.settings.get("twod12", "hideEnemyDefenses") === true; hideTgt = game.settings.get("twod12", "hideTargetDetails") === true; } catch (e) { /* not registered yet */ }
  if (!designer) el.querySelectorAll(".twod12.chat .autodia").forEach(x => x.remove());
  const m0 = msg.getFlag?.("twod12", "cc"), card = el.querySelector(".cc-card"), chainRun = msg.getFlag?.("twod12", "chainRun");
  const m = m0 && chainRun ? { ...m0, chain: chainRun } : m0;   // v0.0.783 ([Chain]): the links, drawn from the card's live state (chainrun.mjs)
  if (!m || !card) return;
  const owns = uuid => { try { const d = fromUuidSync(uuid); const a = d?.documentName === "Actor" ? d : d?.actor; return !!a?.isOwner; } catch (e) { return game.user.isGM; } };
  const view = CC.viewOf({ gm: game.user.isGM, hideDef, hideTgt, designer, author: msg.isAuthor, owns });
  const tmp = document.createElement("div");
  tmp.innerHTML = CC.renderCard(msg.getFlag("twod12", "ccApplied") ? { ...m, locked: true } : m, view);
  if (tmp.firstElementChild) card.replaceWith(tmp.firstElementChild);
  // v0.0.294 (brief section 13): the granted uses' rows (appended after the card by freeuse.mjs) go into the non-roll card's slot, before the Flavor
  const slot = el.querySelector(".cc-card .cc-slot");
  if (slot) el.querySelectorAll(".twod12.chat.cc > .tline.grantrow").forEach(r => slot.append(r));
}
Hooks.on("renderChatMessageHTML", ccRender);
Hooks.on("renderChatMessageHTML", (msg, html) => { try { renderKnows(msg, html); } catch (e) { console.warn("twod12 | who knows the spell", e); } });   // v0.0.979: the GM's fold under a spell's card
Hooks.on("renderChatMessageHTML", bindAssessCard);   // v0.0.977: the GM's answer to Other
Hooks.on("renderChatMessageHTML", (msg, html) => { if (msg?.getFlag?.("twod12", "chainRun")) import("./chainrun.mjs").then(m => m.bindChainCard(msg, html)).catch(() => {}); });   // v0.0.783: a [Chain] card's controls
// v0.0.388 (pack ONE): the damage is written into its attack card and the Damage button goes; the GM rolls it again from the message's menu
// (only while no row is applied: undo first). V13 and V14 call the hook getChatMessageContextOptions (V12: getChatLogEntryContext).
const rollAgainItem = () => ({
  name: "Roll the damage again", icon: '<i class="fa-solid fa-dice"></i>',
  condition: li => { const m = game.messages.get((li?.dataset ?? li?.[0]?.dataset)?.messageId); const d = m?.getFlag("twod12", "ccDmg"); return game.user.isGM && !!m?.getFlag("twod12", "action") && !!m?.getFlag("twod12", "cc")?.dmg && !(d?.rows ?? []).some(r => r.applied); },
  callback: li => { const m = game.messages.get((li?.dataset ?? li?.[0]?.dataset)?.messageId); if (m) rollDamage(m, { again: true }); }
});
Hooks.on("getChatMessageContextOptions", (_app, items) => { try { items.push(rollAgainItem()); } catch (e) { console.warn("twod12 | roll again", e); } });
Hooks.on("getChatLogEntryContext", (_app, items) => { try { items.push(rollAgainItem()); } catch (e) { console.warn("twod12 | roll again", e); } });
// v0.0.249 (Lucas): a rung Passive's effect comes as soon as the Escalation reaches its rung (the encounter's start, a Critical, the hook, the GM's valve)
Hooks.on("twod12.escalationChanged", async actor => { if (!game.user.isActiveGM) return; try { const { applyReachedEffects } = await import("./automation.mjs"); await applyReachedEffects(actor); } catch (e) { console.warn("twod12 | the rung's effects", e); } });
Hooks.on("renderChatMessageHTML", (msg, html) => { import("./startstack.mjs").then(m => m.bindStartStack(msg, html)).catch(() => {}); });   // v0.0.345: the start-of-the-encounter stack
Hooks.on("renderChatMessageHTML", (msg, html) => { import("./automation.mjs").then(m => m.bindTriggerCard(msg, html)).catch(() => {}); });   // v0.0.604: Direction 3 trigger chat cards
Hooks.on("renderChatMessageHTML", (msg, html) => { try { renderFollow(msg, html); renderJobs(msg, html); renderReports(msg, html, canPan); renderDamageUsed(msg, html); addHealButton(msg, html); } catch (e) { console.warn("twod12 | follow-ups", e); } });   // v0.0.347: follow-ups inside their card; the Damage button used
Hooks.on("renderChatMessageHTML", bindInitCard);   // v0.0.206: the Initiative card's rows open on click
Hooks.on("renderChatMessageHTML", chatChips);   // v0.0.180: no line between trait groups at the start or end of a wrapped row
// v0.0.177: a light of size N reaches an N Emanation (the half square Foundry leaves out is added), and Regions snap to whole squares.
Hooks.once("setup", () => { try { registerMapFacts(); } catch (e) { console.warn("twod12 | map facts", e); } });
Hooks.once("setup", () => { try { registerLightRadius(); } catch (e) { console.warn("twod12 | light radius", e); } });
registerRegionSnap();   // v0.0.178: a Region drawn by hand is snapped to whole squares when it is created (a circle becomes the area of its size)
// Corners (v0.0.170): a "Solid" checkbox in the Tile settings (a solid Tile blocks the corners it covers).
Hooks.on("renderTileConfig", (app, html) => { try { tileConfigSolid(app, html); } catch (e) { console.warn("twod12 | Tile settings", e); } });
// v0.0.525 (B3-077): a "Thick wall" checkbox in the Wall settings (a thick wall blocks Hearing and Tremorsense)
Hooks.on("renderWallConfig", (app, html) => { import("./senses.mjs").then(m => m.wallConfigThick(app, html)).catch(e => console.warn("twod12 | Wall settings", e)); });
Hooks.on("renderChatMessageHTML", updateUseButtons);
Hooks.on("renderChatMessageHTML", frameMessage);   // v0.0.372 (Lucas: B): no Foundry box; the name, time and trash in the card (last, after the cards are drawn)
Hooks.on("renderChatMessageHTML", rxRender);   // v0.0.272: Use / Pass for the row's owner, Skip all others for the GM, the timer
Hooks.on("renderChatMessageHTML", (msg, html) => { try { maskMessage(msg, html); } catch (e) { console.warn("twod12 | hidden names in the chat", e); } });   // v0.0.996: the last one: a name its token hides from this player
Hooks.once("ready", registerVersionTabs);
Hooks.once("ready", () => { try { watchScreen(); } catch (e) { console.warn("twod12 | hidden names on the screen", e); } });   // v0.0.997
Hooks.once("ready", () => { startChecklist().catch(e => console.warn("twod12 | test checklist", e)); });   // v0.0.425: the Test checklist's bar (GM, when its setting is on)
// v0.0.361 (PACK PERF, D36): the same four on the old renderChatMessage hook are gone (the system is V14 only: if it still fired, they ran
// twice per message and the Reactions card bound its listeners twice)

// "Roll Damage" buttons on action cards (delegated so it works regardless of chat re-rendering).
Hooks.once("ready", () => { try { registerInitiativeSocket(); } catch (e) { console.warn("twod12 | initiative socket", e); } });   // v0.0.310: the players' Initiative windows
/** v0.0.418: the chips whose name opens the item they name (a left click on the name); the others are used wherever they are clicked.
 *  v0.0.440 (Lucas, checklist: "left-click or right-click Grabbed opened the book page"): a condition is applied wherever it is clicked; a
 *  right-click opens its rule. */
const NAMES_ITEM = new Set(["Effect", "Use"]);
const BOUND_DOCS = new WeakSet();
function bindDocumentHandlers(doc) {
  if (!doc || BOUND_DOCS.has(doc)) return;
  BOUND_DOCS.add(doc);
  const win = doc.defaultView ?? globalThis.window;
  doc.addEventListener("contextmenu", ev => {
    const b = ev.target.closest?.("[data-ctx][data-row]");
    if (!b || !b.closest(".cc-card")) return;
    ev.preventDefault(); ev.stopPropagation();
    doc.querySelectorAll(".cc-ctxmenu").forEach(x => x.remove());
    const kind = b.dataset.ctx === "adjust" ? "ccAdjust" : "ccApply", row = b.dataset.row;
    const menu = doc.createElement("div");
    menu.className = "cc-ctxmenu"; menu.setAttribute("role", "menu");
    menu.innerHTML = [["1", "Apply full"], ["0.5", "Apply half", "rounded up"], ["2", "Apply double"]].map(([f, l, note]) => `<button type="button" role="menuitem" data-twod12="${kind}" data-row="${row}" data-factor="${f}">${l}${note ? ` <small>${note}</small>` : ""}</button>`).join("");
    menu.dataset.messageId = b.closest("[data-message-id]")?.dataset.messageId ?? "";
    menu.classList.add("floating");
    doc.body.append(menu);
    menu.addEventListener("click", () => setTimeout(() => menu.remove(), 0));
    const r = b.getBoundingClientRect(), mh = menu.offsetHeight, mw = menu.offsetWidth;
    const below = r.bottom + 2 + mh <= (win?.innerHeight ?? 800) - 8;
    menu.style.top = `${Math.round(below ? r.bottom + 2 : Math.max(8, r.top - 2 - mh))}px`;
    menu.style.left = `${Math.round(Math.max(8, Math.min(r.right - mw, (win?.innerWidth ?? 1200) - mw - 8)))}px`;
    setTimeout(() => doc.addEventListener("pointerdown", function away(e) { if (!menu.contains(e.target)) { menu.remove(); doc.removeEventListener("pointerdown", away, true); } }, true), 0);
  }, true);
  doc.addEventListener("contextmenu", async ev => {
    const inl = ev.target.closest?.("[data-twod12-inline]");
    if (!inl || ["Book", "Pause"].includes(inl.dataset.twod12Inline)) return;
    ev.preventDefault(); ev.stopPropagation();
    try { const { openChip } = await import("./inline.mjs"); await openChip(inl.dataset.twod12Inline, JSON.parse(inl.dataset.cfg), { message: game.messages.get(inl.closest("[data-message-id]")?.dataset.messageId) ?? null }); } catch (err) { console.warn("twod12 | chip's rule", err); }
  }, true);
  // v0.0.986: a weapon property's name is a link drawn as text: Enter opens it too
  doc.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.matches?.("[data-cc-book]")) { ev.preventDefault(); ev.target.click(); } });
  doc.addEventListener("dragstart", ev => {
    const inl = ev.target.closest?.("[data-twod12-inline]");
    if (!inl || !["Condition", "Effect", "Boon"].includes(inl.dataset.twod12Inline)) return;
    if (!inl.closest?.(".chat-message, .message, #chat-log")) return;
    try { ev.dataTransfer.setData("text/plain", JSON.stringify({ type: "twod12Chip", kind: inl.dataset.twod12Inline, cfg: JSON.parse(inl.dataset.cfg), messageId: inl.closest("[data-message-id]")?.dataset.messageId ?? "", ...(inl.dataset.typed !== undefined ? { typed: inl.dataset.typed, typedLabel: labelOf(inl) } : {}) })); } catch (err) { /* no data */ }
  });
  doc.addEventListener("click", async ev => {
    const inl = ev.target.closest?.("[data-twod12-inline]");
    if (!inl) { const rd = ev.target.closest?.(".cc-rider, .cc-srow, .cc-tier, .cc-out"); if (rd && /Pushed|Pulled|Slid|Reposition/.test(rd.textContent ?? "")) console.warn(`twod12 | pushed-button diagnostic: a click on "${(rd.textContent ?? "").trim().slice(0, 80)}" found no button; its HTML:`, rd.innerHTML.slice(0, 400)); }
    if (inl) {
      ev.preventDefault();
      if (NAMES_ITEM.has(inl.dataset.twod12Inline) && !ev.target.closest?.("i, img, svg, .ti-use")) {
        try { const { openChip } = await import("./inline.mjs"); if (await openChip(inl.dataset.twod12Inline, JSON.parse(inl.dataset.cfg), { message: game.messages.get(inl.closest("[data-message-id]")?.dataset.messageId) ?? null })) return; } catch (err) { console.warn("twod12 | chip name", err); }
      }
      const cm = game.messages.get(inl.closest("[data-message-id]")?.dataset.messageId) ?? null, cx = { message: cm, ...typedCtx(inl) };
      if (cm && await giveSame(cm, inl.dataset.twod12Inline, JSON.parse(inl.dataset.cfg))) return;   // v0.1.52
      try { await handleInline(inl.dataset.twod12Inline, JSON.parse(inl.dataset.cfg), cx); await typedDone(inl, cm, cx); } catch (err) { console.error("twod12 | inline roll failed", err); }
      return;
    }
    const fd = ev.target.closest?.(".cc-fade");
    if (fd && !ev.target.closest?.("a, button")) {
      ev.preventDefault();
      fd.classList.toggle("open");
      return;
    }
    const bk = ev.target.closest?.("[data-cc-book]");   // v0.0.986: a weapon property's name opens its rule
    if (bk) { ev.preventDefault(); return (await import("./inline.mjs")).openBook({ ref: bk.dataset.ccBook, doc: WEAPON_DOC }); }
    const tg = ev.target.closest?.("[data-cc-toggle], [data-cc-more]");
    if (tg) {
      ev.preventDefault();
      const card = tg.closest(".cc-card"), id = tg.dataset.ccToggle;
      const panel = id !== undefined ? card?.querySelector(`[data-cc-panel="${CSS.escape(id)}"]`) : tg.closest(".cc-trow, .chn-it")?.querySelector(".cc-adjrow");   // v0.0.785: a [Chain] Save row carries its damage ledger
      const open = !panel?.classList.contains("open");
      panel?.classList.toggle("open", open); tg.setAttribute("aria-expanded", String(open));
      return;
    }
    const b = ev.target.closest?.("[data-twod12]");
    if (!b) return;
    const msg = game.messages.get(b.closest("[data-message-id]")?.dataset.messageId);
    if (!msg) return;
    if (b.dataset.twod12 === "byHand") { ev.preventDefault(); return giveJob(msg, b.dataset.job); }   // v0.1.52: what the card holds, given now
    if (b.dataset.twod12 === "endMove") return endMovement(b.dataset.combatant);
    if (b.dataset.twod12 === "clearMove") return clearLooseMove();
    if (b.dataset.twod12 === "evadeAdvance") return evadeAsAdvance(b.dataset.combatant);
    if (b.dataset.twod12 === "saveRoll") await saveRoll(msg, Number(b.dataset.idx));
    else if (b.dataset.twod12 === "saveRollAll") await (await import("./inline.mjs")).saveRollAll(msg);
    else if (b.dataset.twod12 === "retargetSave") await retargetSave(msg);
    else if (b.dataset.twod12 === "retargetAction") await retargetAction(msg);
    else if (b.dataset.twod12 === "useGrant") await useGrant(msg, b.dataset.effectId, Number(b.dataset.index) || 0, b.dataset.target ?? "");
    else if (b.dataset.twod12 === "cancelGrant") await (await import("./freeuse.mjs")).cancelGrant(msg, b.dataset.effectId);
    else if (b.dataset.twod12 === "rollDamage") await openDamage(msg, { shift: !!ev.shiftKey });   // v0.0.764: the damage window (Shift: the other of "Skip roll dialog")
    else if (/^cc(Apply|ApplyAll|Undo|Adjust|DmgTarget)$/.test(b.dataset.twod12)) await (await import("./ccdamage.mjs")).ccDamageClick(b.dataset.twod12, b, msg);
    else if (b.dataset.twod12 === "ccCard") await (await import("./ccdamage.mjs")).openCardWindow(msg);
    else if (b.dataset.twod12 === "zoneEnd") await (await import("./areafx.mjs")).zoneEndClick(b);
    else if (b.dataset.twod12 === "fxEnd") { const fx = await fromUuid(b.dataset.fx); if (!fx) ui.notifications.info("It has already ended."); else if (fx.isOwner) await fx.delete(); else ui.notifications.warn("Only its owner or the GM can end it."); }
    else if (b.dataset.twod12 === "ccOpenSrc") (await import("./ccdamage.mjs")).openSource(msg);
    else if (b.dataset.twod12 === "ccSaveDamage") await (await import("./inline.mjs")).saveDamage(msg);
    else if (/^rx[A-Z]/.test(b.dataset.twod12)) await rxClick(msg, b, ev);
    else if (b.dataset.twod12 === "applyAfter") { const { applyAfter } = await import("./actions.mjs"); await applyAfter(msg, b.dataset.side ?? "", Number(b.dataset.step) || 0); }
    else await damageButton(b.dataset.twod12, b, msg);
  });
}
Hooks.once("ready", async () => {
  bindDocumentHandlers(document);
  Hooks.on("renderApplicationV2", (_app, el) => { if (el?.ownerDocument && el.ownerDocument !== document) bindDocumentHandlers(el.ownerDocument); });
  try { (await import("./hotbar.mjs")).registerHotbarDrop(); } catch (e) { console.warn("twod12 | hotbarDrop", e); }
  Hooks.on("dropCanvasData", (cv, data) => {
    if (data?.type !== "twod12Chip") return;
    const hits = canvas.tokens.placeables.filter(t => t.visible && t.actor && t.bounds.contains(data.x, data.y)), token = hits[hits.length - 1];
    if (!token) { ui.notifications.warn("Drop it on a token."); return false; }
    const cm = game.messages.get(data.messageId) ?? null;
    import("./inline.mjs").then(async m => { await m.dropChip(data.kind, data.cfg, token.document, cm); if (cm && data.typed !== undefined) await saveUse(cm, data.typed, { label: data.typedLabel, names: [token.name] }); }).catch(err => console.warn("twod12 | a dropped chip", err));
    return false;
  });
  registerSocket();
  registerInlineSocket();
  import("./chainrun.mjs").then(m => m.registerChainSocket()).catch(e => console.warn("twod12 | chain socket", e));   // v0.0.783 ([Chain])
  try { (await import("./encstart.mjs")).registerEncStart(); } catch (e) { console.warn("twod12 | start of the encounter", e); }   // v0.0.613 (I5)
  try { (await import("./ccdamage.mjs")).registerCcSocket(); } catch (e) { console.warn("twod12 | chat cards socket", e); }
  // Default diagonal rule: alternating 1/2/1 (applied once, GM only).
  if (game.user.isGM && !game.settings.get("twod12", "diagonalsApplied")) {
    try {
      if (game.settings.settings.has("core.gridDiagonals")) await game.settings.set("core", "gridDiagonals", CONST.GRID_DIAGONALS.ALTERNATING_1);
      await game.settings.set("twod12", "diagonalsApplied", true);
    } catch (err) { console.warn("twod12 | could not set the default grid diagonals", err); }
  }
  registerEffectHooks();
  try { registerTurnDock({ pendingSteps }); } catch (e) { console.warn("twod12 | Turn Breakdown", e); }
  registerConditionRules();
  registerCombatHooks();
  registerMovement();
  registerSustain();
  registerExtend();   // v0.0.867 (E8, Hold the Hex)
  registerHeld();   // v0.1.1: Grabbed ends out of Reach, Dragging
  registerUnthreatened();   // v0.0.829: the Effects that end when their origin stops threatening (it was inside registerMovement)
  registerBasicHooks();
  registerCarousel();
  registerTracker();
  registerDragCopy();
  registerGrantCardHooks();
  import("./socket.mjs").then(({ registerSocketHandler }) => registerSocketHandler("affected", async d => (await import("./affected.mjs")).onAffected(d), { gmOnly: true }));   // v0.1.35
  import("./noroll.mjs").then(m => m.registerNoRollHooks()).catch(e => console.warn("twod12 | non-roll cards", e));   // v0.0.294
  registerMomentHooks();   // v0.0.272 (pack RX): the movement moments
  closeStale().catch(e => console.warn("twod12 | Reactions", e));
  registerDeadHooks();
  registerDamageReport();
  registerEncounterLog();   // v0.0.223
  registerAssessSocket();   // v0.0.655
  setupPanel();
});

// v0.0.185: the Level before a change, for the class window (each new level in turn; a lower Level removes what the higher levels gave).
Hooks.on("preUpdateActor", (actor, changes, options) => { if (foundry.utils.hasProperty(changes, "system.level")) options.twod12FromLevel = actor.system.level; });
Hooks.on("updateActor", (actor, changes, options, userId) => {
  if (!["character", "npc"].includes(actor.type)) return;
  // Level up: the class window for a class with levels, else grant newly available class features (only on the client that made the change).
  if (userId === game.user.id && foundry.utils.hasProperty(changes, "system.level") && options.twod12Class !== "skip")
    classLevelChange(actor, options.twod12FromLevel, actor.system.level).then(done => { if (!done) grantClassFeatures(actor); });
  // Bloodied / Strained follow the damage thresholds.
  if (game.user.isActiveGM && statesAuto() && foundry.utils.hasProperty(changes, "system.damage")) {
    actor.toggleStatusEffect("bloodied", { active: actor.system.bloodied });
    actor.toggleStatusEffect("strained", { active: actor.system.strained });
  }
});

// Removing a weapon or feature also removes the actions it granted.
Hooks.on("deleteItem", (item, options, userId) => {
  if (userId !== game.user.id || !item.parent) return;
  const key = item.type === "weapon" ? "weaponId" : (item.type === "feature" ? "featureId" : (item.type === "talent" ? "talentId" : null));
  if (!key) return;
  const ids = item.parent.items.filter(i => i.getFlag("twod12", key) === item.id).map(i => i.id);
  if (ids.length) item.parent.deleteEmbeddedDocuments("Item", ids);
});


/**
 * An NPC that goes Down (Chapter 4, NPCs Going Down) dies with more Lethal damage (the Dead condition, an overlay on its token) and falls Unconscious
 * with more Nonlethal damage, whichever of Vigor and Resolve ran out first; equal, the GM chooses (a pick window). If it is healed it is back. v0.0.433 (the Bestiary audit): Unconscious and the
 * GM's choice were missing (a Down NPC on more Nonlethal damage stayed up: it threatened, flanked and took its turns).
 */
const askingDown = new Set();
async function checkDead(actor, hurt = false) {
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
function registerDeadHooks() {
  // A Down creature whose damage drops below its Health Pool is no longer Down and wakes up at once.
  Hooks.on("preUpdateActor", (actor, changes, options) => { options.twod12WasDown = !!actor.system?.atZero; options.twod12OldDamage = actor.system?.totalDamage ?? 0; });
  Hooks.on("updateActor", async (actor, changes, options) => {
    if (!game.user.isActiveGM || !options.twod12WasDown || !statesAuto()) return;
    // Back above zero: no longer Down, and an Unconscious creature wakes up.
    if (!actor.system?.atZero) {
      if (actor.statuses?.has("unconscious") && !actor.getFlag("twod12", "exhaustedOut")) await actor.toggleStatusEffect("unconscious", { active: false });   // Exhausted holds it asleep (sleep.mjs)
      for (const s of ["desperate", "dying", "shattered"]) if (actor.statuses?.has(s)) await actor.toggleStatusEffect(s, { active: false });
      return;
    }
    // Going Down, Desperate, Dying and Shattered (the choices, the Tables and the Checks): down.mjs.
  });
  Hooks.on("updateActor", (actor, changes, options) => checkDead(actor, (actor.system?.totalDamage ?? 0) > (options?.twod12OldDamage ?? Infinity)));   // damage while Unconscious and Down: decided again
  Hooks.on("updateToken", token => { if (token.actor && !token.actorLink) checkDead(token.actor); });
}


// New characters are Friendly and linked to their token (with the vision of their Senses); new NPCs are Hostile.
// v0.0.215 (Lucas, playtest 2): every new creature's token shows its bars always, to everyone, and doesn't rotate.
Hooks.on("preCreateActor", (actor, data) => {
  const bars = globalThis.CONST?.TOKEN_DISPLAY_MODES?.ALWAYS ?? 50;
  if (data?.prototypeToken?.displayBars === undefined) actor.updateSource({ "prototypeToken.displayBars": bars });
  if (data?.prototypeToken?.lockRotation === undefined) actor.updateSource({ "prototypeToken.lockRotation": true });
});
Hooks.on("preCreateActor", actor => {
  if (actor.type === "character") { actor.updateSource({ "prototypeToken.disposition": 1, "prototypeToken.actorLink": true }); giveHearing(actor); giveVision(actor); }
  else if (actor.type === "npc") { actor.updateSource({ "prototypeToken.disposition": -1 }); giveHearing(actor); giveVision(actor); }   // v0.0.679: and vision (vision.mjs)   // v0.0.318 (Lucas): NPCs hear too (a Blinded Grave Wisp)
});
// v0.0.318: a token placed from an actor made before (or from the compendium) gets the Hearing mode too
Hooks.on("preCreateToken", doc => {
  // v0.0.346 (Lucas, playtest 4: "tokens from the compendium still don't have Display Bars: Always"): every creature's token shows its bars, to everyone
  try { if (["character", "npc"].includes(doc.actor?.type)) doc.updateSource({ displayBars: globalThis.CONST?.TOKEN_DISPLAY_MODES?.ALWAYS ?? 50 }); } catch (e) { /* keep Foundry's */ }
  try {
    if (!["character", "npc"].includes(doc.actor?.type)) return;
    const w = withMode(doc.toObject().detectionModes, "hearing");   // v0.0.319: in the shape this Foundry stores
    if (w.changed) doc.updateSource({ detectionModes: w.value });
  } catch (e) { console.warn("twod12 | Hearing on a new token", e); }
});




// v0.0.215 (Lucas, playtest 2): Foundry's own token auto-rotation is turned off once per world (the GM can turn it back on in Core settings).
Hooks.once("ready", async () => {
  try {
    if (!game.user.isActiveGM || game.settings.get("twod12", "tokenDefaultsV215")) return;
    for (const key of ["core.tokenAutoRotate", "core.autoRotate", "core.tokenRotation"]) if (game.settings.settings.has(key)) { const [ns, k] = key.split("."); await game.settings.set(ns, k, false); }
    await game.settings.set("twod12", "tokenDefaultsV215", true);
  } catch (e) { console.warn("twod12 | token rotation default", e); }
});

// v0.0.865 (Lucas, 2026-12-19: "Set 'dynamic token rings fit modes' to Grid by default"): once per world (the GM can change it back in Core settings)
Hooks.once("ready", async () => {
  try {
    if (!game.user.isActiveGM || game.settings.get("twod12", "ringFitGridV865")) return;
    if (game.settings.settings.has("core.dynamicTokenRingFitMode")) await game.settings.set("core", "dynamicTokenRingFitMode", "grid");
    await game.settings.set("twod12", "ringFitGridV865", true);
  } catch (e) { console.warn("twod12 | token ring fit mode default", e); }
});

Hooks.once("ready", () => { try { registerLightLabel(); } catch (e) { console.warn("twod12 | light level label", e); } });

registerLightTool();   // the light level button of the lighting controls (before the controls are drawn)


// ---- World defaults (v0.0.164) ----
// Scenes are made with Global Illumination on, unless the scene's data says otherwise.
Hooks.on("preCreateScene", (scene, data) => {
  if (foundry.utils.getProperty(data, "environment.globalLight.enabled") === undefined) scene.updateSource({ "environment.globalLight.enabled": true });
  // v0.0.681 (the darkness audit): it goes off by itself where the rules' Darkness starts (the Darkness slider past 1 - "Darkness below", 0.6)
  if (foundry.utils.getProperty(data, "environment.globalLight.darkness.max") === undefined) scene.updateSource({ "environment.globalLight.darkness.max": globalLightMax() });
});
// v0.0.763 (Lucas: "disable dice so nice and the animation by default, just so tests are faster. Dont remove the funcionality"): once per client,
// the Roll animation and Dice So Nice's own "Enable 3D dice" are switched off; turning either back on later (Configure Settings) is respected.
Hooks.once("ready", async () => {
  try {
    // v0.0.766: Dice So Nice itself is switched off as a module, once per world (below, with the recommended modules)
    if (game.settings.get("twod12", "fastDiceDefaults2")) return;
    await game.settings.set("twod12", "rollAnim", false);
    await game.settings.set("twod12", "fastDiceDefaults2", true);
  } catch (e) { console.warn("twod12 | dice defaults", e); }
});
Hooks.once("ready", async () => {
  if (!game.user.isActiveGM) return;
  // A new world gets one plain scene (no image), active, once: deleting it later doesn't bring it back.
  try {
    if (!game.settings.get("twod12", "defaultSceneMade")) {
      if (!game.scenes.size) await Scene.create({ name: "Default Scene", active: true, navigation: true });
      await game.settings.set("twod12", "defaultSceneMade", true);
    }
  } catch (e) { console.warn("twod12 | default scene", e); }
  // Recommended modules (system.json): switched on once per world when installed, with the modules they need. Switching them off later is respected.
  try {
    const recommended = [
      { id: "quick-insert", flag: "quickInsertOffered", label: "Quick Insert (Ctrl + Space)" }
    ];   // v0.0.766 (Lucas: "just make the module disabled by default"): Dice So Nice is no longer switched on
    const toEnable = [];
    for (const r of recommended) {
      if (game.settings.get("twod12", r.flag)) continue;
      const mod = game.modules.get(r.id);
      if (!mod) continue;   // not installed: nothing to do (system.json recommends it)
      await game.settings.set("twod12", r.flag, true);
      if (!mod.active) toEnable.push({ ...r, mod });
    }
    // v0.0.766: Dice So Nice switched off once per world (playtests are faster); switching it back on in Manage Modules is respected
    const dsnOff = !game.settings.get("twod12", "diceSoNiceOff") && !!game.modules.get("dice-so-nice")?.active;
    if (!game.settings.get("twod12", "diceSoNiceOff")) await game.settings.set("twod12", "diceSoNiceOff", true);
    if (toEnable.length || dsnOff) {
      const config = foundry.utils.deepClone(game.settings.get("core", "moduleConfiguration") ?? {});
      if (dsnOff) config["dice-so-nice"] = false;
      for (const { id, mod } of toEnable) {
        const needs = [...(mod.relationships?.requires ?? [])].map(r => r.id).filter(dep => game.modules.get(dep));
        for (const dep of [id, ...needs]) config[dep] = true;
      }
      await game.settings.set("core", "moduleConfiguration", config);
      const names = toEnable.map(x => x.label).join(" and ");
      ui.notifications.info(`2d12: ${[names ? `${names} ${toEnable.length > 1 ? "are" : "is"} now on` : "", dsnOff ? "Dice So Nice is now off" : ""].filter(Boolean).join("; ")} for this world. Reloading...`);
      foundry.utils.debouncedReload();
    }
  } catch (e) { console.warn("twod12 | recommended modules", e); }
});
