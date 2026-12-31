// What the window says and sets. Names, hints, choices and defaults of the settings that exist are the code's (twod12/module/*.mjs, 2026-12-31).
// full / partial / none: the value each level gives a switch. key: the setting's key, when it has one today.
export const LEVELS = [
  { id: "full", name: "Full automation", text: "Damage, conditions and AP are applied for you. You still click every Save, and Use or Pass on a Reaction." },
  { id: "partial", name: "Partial automation", text: "The system counts AP, movement and Escalation, and offers Reactions. You press a button for whatever changes a creature." },
  { id: "none", name: "No automation", text: "The system rolls and writes the cards. You apply the rest from the card, the HUD or the sheet." }
];
const T = (id, name, hint, scene, full, partial, none, on, off, o = {}) => ({ id, name, hint, scene, full, partial, none, on, off, ...o });
export const SWITCHES = [
  { group: "Attacks", list: [
    T("boons", "Boons and Banes", "Flanking, cover, senses and conditions already count when the roll window opens. You can still untick any of them.", "boons", 1, 1, 0, "The three lines are ticked when the window opens.", "The lines start unticked."),
    T("hands", "Require a free hand", "An Action that needs a free hand (Handle, Reload) is blocked while both hands are full, and Release is offered. Off: a warning only.", "hands", 1, 0, 0, "Reload stops and asks what to release.", "Reload goes ahead with a warning.", { key: "enforceHands" }),
    T("damage", "Apply damage automatically", "Damage lands on each target as soon as it is rolled. Off: each target waits for a click on Apply. A Vigor or Resolve choice always waits for its pick.", "damage", 1, 0, 0, "Rolling the damage applies it.", "The card waits for Apply.", { key: "autoApplyDamage" }),
    T("conditions", "Conditions and Effects", "They land with the damage or the Save. Off: click their chips on the card, or drag them onto a token.", "conditions", 1, 0, 0, "Pressed 2 lands with the hit.", "Pressed 2 lands when you click its chip."),
    T("states", "Bloodied, Strained and Down", "Set and removed as damage and healing reach them.", "states", 1, 0, 0, "The hit that empties Vigor also sets Bloodied.", "You set Bloodied from the token's palette.")
  ] },
  { group: "Turns", list: [
    T("ap", "AP", "Paid when an Action or a Reaction is used. The + and \u2212 on the Combat Strip always work.", "ap", 1, 1, 0, "Smite takes its 2 AP.", "You take the 2 AP yourself."),
    T("movement", "Movement", "A drag on your turn spends squares, then AP, and can't pass through an enemy's space. A drag past your AP gives a warning.", "movement", 1, 1, 0, "The drag shows its cost and spends 1 AP.", "The token moves and nothing is spent."),
    T("turn", "Turn start and end", "Lingering damage lands and durations run out by themselves.", "turn", 1, 0, 0, "Ending the turn deals the Lingering damage and removes Pressed.", "You type the damage and remove Pressed."),
    T("escalation", "Escalation", "Rises by 1 at the start of every round after the first.", "escalation", 1, 1, 0, "It rises as round 3 starts.", "Round 3 starts, then you raise it.")
  ] },
  { group: "Reactions and areas", list: [
    T("reactions", "Offer Reactions", "A Reaction is offered at its trigger, with Use and Pass. Off: use it from the HUD or the sheet.", "reactions", 1, 1, 0, "The Orc Warrior moves and Rebuke is offered.", "You see the move and use Rebuke from the HUD."),
    T("timer", "Skip unanswered Reactions", "A Reaction left unanswered for 1 minute is skipped; 2d12 Settings has the time. Off: it waits for an answer, or for the GM.", "timer", 1, 0, 0, "The clock runs out and Rebuke is skipped.", "Rebuke stays until someone answers.", { key: "reactionTimerOn", needs: "reactions", needsText: "Needs Offer Reactions." }),
    T("zones", "Auras and Zones", "Their Effects come and go as creatures enter and leave.", "zones", 1, 0, 0, "Kaela gains Hearthward's Boon on entering and loses it on leaving.", "You click the Boon for Kaela, and it stays on until you remove it.")
  ] }
];
const ON = (scene, on, off, o = {}) => ({ kind: "bool", media: [["on", "On", on, scene], ["off", "Off", off, scene]], ...o });
export const ME = [
  { group: "Look", list: [
    { key: "look", name: "Look", hint: "Classic: painted icons, leather and bronze on the sheets, the HUD and the chat cards.", def: "modern", kind: "look", choices: { modern: "Modern", classic: "Classic" } }
  ] },
  { group: "Sound", list: [
    { key: "rollSounds", name: "Roll sounds", hint: "Guitar: a note for each number and a riff for the result, one set for heroes and one for enemies.", def: "steel", kind: "sound", choices: { steel: "Steel and leather", guitar: "Guitar" }, plays: { steel: [["steel", "Play"]], guitar: [["heroes", "Play hero"], ["enemies", "Play enemy"]] } },
    { key: "combatSfx", name: "Hit and collision sounds", hint: "At Foundry's Interface volume. Off also silences the roll sounds and the chime.", def: true, kind: "sound", choices: { on: "On", off: "Off" }, plays: { on: [["hit", "Play"]] } },
    { key: "rxChime", name: "Chime when you can react", hint: "At Foundry's Interface volume.", def: true, kind: "sound", choices: { on: "On", off: "Off" }, plays: { on: [["chime", "Play"]] } }
  ] },
  { group: "Rolling", list: [
    { key: "rollAnim", name: "Roll animation", hint: "The dice fly to a bar at the bottom; a click or Space skips it.", def: false, ...ON("rollanim", "The dice add up before the card appears.", "The card appears at once.") },
    { key: "hudSkipDialog", name: "Roll without the roll and damage windows", hint: "For a Version clicked in the HUD and a card's Damage. Shift-click does the opposite.", def: false, ...ON("skip", "One click rolls.", "The roll window opens first, with the odds.") }
  ] },
  { group: "Map", list: [
    { key: "turnOrder", name: "Turn order", hint: "In the HUD it is a tab beside Situational and Target, and the top of the screen stays free.", def: "strip", kind: "pick", still: true, choices: { strip: "At the top of the screen", tab: "In the HUD" }, media: [["strip", "At the top of the screen", "The Combat Strip.", "order"], ["tab", "In the HUD", "The Order tab.", "order"]] },
    { key: "areaFx", name: "Area animations", hint: "On Zones, Auras and areas. Low: fewer particles.", def: "subtle", kind: "pick", grid: true, choices: { normal: "Full", subtle: "Low", static: "Outlines only", off: "Off" }, media: [["normal", "Full", "", "areafx"], ["subtle", "Low", "", "areafx"], ["static", "Outlines only", "", "areafx"], ["off", "Off", "", "areafx"]] },
    { key: "floatText", name: "Floating numbers over tokens", hint: "Damage, healing and conditions over the token.", def: true, kind: "bool", media: [["on", "On", "The hit and the condition show for a moment.", "floats", "slash"], ["off", "Off", "The bars and the discs still change.", "floats", "off"]] },
    { key: "floatStyle", name: "Floating numbers: style", hint: "With a slash: a cut mark on a hit and its number. Numbers only: no cut mark.", def: "slash", kind: "pick", needs: "floatText", needsText: "Needs Floating numbers over tokens.", choices: { slash: "With a slash", plain: "Numbers only" }, media: [["slash", "With a slash", "", "floats"], ["plain", "Numbers only", "", "floats"]] },
    { key: "conditionDiscs", name: "Conditions as discs around the token", hint: "Off: square plates down the token's sides.", reload: true, def: true, still: true, ...ON("discs", "Discs around the token.", "Plates down its side.") },
    { key: "triggerCallouts", name: "Trigger callouts", hint: "When a Reaction, a Passive or Escalation triggers: a card above the HUD and a ping on its token.", def: true, ...ON("callouts", "Rebuke announces itself.", "Only its result shows.") }
  ] }
];
