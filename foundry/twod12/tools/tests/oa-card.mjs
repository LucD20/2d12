// v0.0.407 (Stage 0 in Foundry): Opportunity Attack is no longer a Basic Action. The tests that check its moment and its granted Weapon Attack read it
// from its made-up copy in made-up-cards.json, as gen-basic.mjs would.
globalThis.foundry ??= {}; globalThis.foundry.applications ??= { api: { DialogV2: {}, ApplicationV2: class {} } };   // gen.mjs reads it at load
const { basicEntry } = await import(new URL("../cardgen.mjs", import.meta.url).href), { MADE_UP_CARDS } = await import("./_made-up-cards.mjs");
export const OA = basicEntry(MADE_UP_CARDS.talents.find(c => c.foundry?.basic === "opportunityAttack"));
export const OA_IS_BASIC = "opportunityAttack" in (await import(new URL("../../module/basic-data.mjs", import.meta.url).href)).BASIC_ACTIONS;
