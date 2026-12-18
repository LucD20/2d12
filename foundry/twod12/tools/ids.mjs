// The compendium content's stable ids (v0.0.683: one place, so tools/gen-basic.mjs can write an Effect's uuid into a Basic Action, as content.mjs does
// for the other cards: Feint's Tier 2 / 3 Boon, the Effect item "Feint (Boon)").
import crypto from "node:crypto";
export const SYSTEM = "twod12";
const B62 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
/** A stable 16 character id from a name, so the content keeps the same ids every time it is built. */
export const idOf = (kind, name) => {
  const h = crypto.createHash("sha1").update(`${kind}:${name}`).digest();
  return Array.from({ length: 16 }, (_, i) => B62[h[i] % 62]).join("");
};
export const uuidOf = (pack, name) => `Compendium.${SYSTEM}.${pack}.Item.${idOf("Item", name)}`;
/** {{fx:Name}} to the Effect's uuid (the Effects compendium); v0.0.850: {{cond:Name}} to a Condition's (the Conditions compendium: Drop Prone's Prone). */
export const resolveFx = s => String(s).replace(/\{\{fx:([^}]+)\}\}/g, (m, n) => uuidOf("effects", n)).replace(/\{\{cond:([^}]+)\}\}/g, (m, n) => uuidOf("conditions", n));
