// Small shared pieces of the movement tests: the kit and the pure movement modules (moverules.mjs, movepay.mjs).
export * from "./_kit.mjs";
import { kit } from "./_kit.mjs";
export async function mv() { const K = await kit(); return { K, MR: await K.mod("moverules"), MP: await K.mod("movepay") }; }
