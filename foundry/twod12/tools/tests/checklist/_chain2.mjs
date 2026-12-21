// The [Chain] tests' shared setup: four party members as links, the chain's real state (chainrun.mjs) and its card (chatcards.mjs chainBlockHtml).
export * from "./_rag.mjs";
import { rag } from "./_rag.mjs";
export async function chainSetup(names = ["Aveline (level 1)", "Durgan (level 1)", "Sylwen (level 1)", "Kaela (level 1)"], { kind = "save", stops = [], chips = [{ attr: "body", label: "Body Save · DC 14", src: "" }] } = {}) {
  const K = await rag();
  const CR = await K.mod("chainrun"), CC = await K.mod("chatcards"), FR = await K.mod("fxrules");
  const actors = names.map(n => K.actor(n));
  const ch = CR.newChain({ id: "c1", kind, actorUuid: "Actor.ogre", userName: "Ogre Chieftain", stops, chips, links: actors.map(a => ({ uuid: `Token.${a.id}`, actorUuid: a.uuid, name: a.name })) });
  const card = (c, view = CC.FULL_VIEW) => K.text(CC.chainBlockHtml(c, view));
  const playerView = CC.viewOf ? CC.viewOf({ gm: false }) : null;
  return { K, CR, CC, FR, actors, ch, card, playerView };
}
