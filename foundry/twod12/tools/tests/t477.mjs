// v0.0.722: Shove and Trip weapon properties (Round Shield has Shove; hands.mjs allows Shove/Trip without a free hand when wielding a weapon with that property).
import { TWOD12 } from "../../module/config.mjs";
import { hasWeaponManeuverProp, ensureFreeHand } from "../../module/hands.mjs";
import { docs } from "../content.mjs";

const rshield = docs.find(d => d.type === "weapon" && d.name === "Round Shield");
const buckler = docs.find(d => d.type === "weapon" && d.name === "Buckler");
console.log("weaponTraits:", TWOD12.weaponTraits.shove, TWOD12.weaponTraits.trip, "| help:", !!TWOD12.traitHelp.shove, !!TWOD12.traitHelp.trip);
console.log("Round Shield traits:", [...(rshield?.system?.traits ?? [])].sort().join(", "), "| Buckler has shove:", (buckler?.system?.traits ?? []).includes("shove"));

const shoveAct = { name: "Shove", system: { traits: new Set(["body", "handle"]) }, getFlag: (_, k) => (k === "basic" ? "shove" : null) };
const tripAct = { name: "Trip", system: { traits: new Set(["body", "handle", "instinct"]) }, getFlag: (_, k) => (k === "basic" ? "trip" : null) };
const sword = { id: "w1", name: "Arming Sword", system: { wielded: true, hands: 1, traits: new Set(["melee"]) } };
const shield = { id: "w2", name: "Round Shield", system: { wielded: true, hands: 1, traits: new Set(["melee", "shield", "shove"]) } };
const tripWeapon = { id: "w3", name: "Hooked Flail", system: { wielded: true, hands: 1, traits: new Set(["melee", "trip"]) } };

const actorShove = { name: "Durgan", itemTypes: { weapon: [sword, shield] }, effects: [] };
const actorTrip = { name: "Fighter", itemTypes: { weapon: [sword, tripWeapon] }, effects: [] };
console.log("shove prop:", hasWeaponManeuverProp(actorShove, shoveAct), "| trip with shove shield:", hasWeaponManeuverProp(actorShove, tripAct));
console.log("trip prop:", hasWeaponManeuverProp(actorTrip, tripAct), "| shove with trip weapon:", hasWeaponManeuverProp(actorTrip, shoveAct));
console.log("ensureFreeHand (both hands full + Round Shield Shove):", await ensureFreeHand(actorShove, shoveAct));
console.log("ensureFreeHand (both hands full + Trip weapon Trip):", await ensureFreeHand(actorTrip, tripAct));
