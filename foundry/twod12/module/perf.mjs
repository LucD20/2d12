// v0.0.894 (Lucas, Fight 2's notes: "My game got extremely slow [...] after using Fault Line [...] Refreshed fixed it"): game.twod12.perfInfo()
// prints what keeps running on this client, so a slow table can be read before the refresh clears it: the canvas ticker's listeners, the map's
// pointer listeners, the busiest hooks, the live area animations, the frame rate. It changes nothing.
import { areaVisualCount } from "./areavisuals.mjs";

const tickerCount = tk => { let n = 0, l = tk?._head?.next; while (l && n < 10000) { n++; l = l.next; } return n; };
const hookCount = name => { try { return (Hooks.events?.[name] ?? []).length; } catch (e) { return -1; } };

export async function perfInfo() {
  const tk = canvas?.app?.ticker, st = canvas?.stage;
  const fps = Math.round(tk?.FPS ?? 0);
  const out = {
    fps,
    tickerListeners: tickerCount(tk),
    stagePointermove: st?.listenerCount?.("pointermove") ?? -1,
    stagePointerdown: st?.listenerCount?.("pointerdown") ?? -1,
    windowKeydown: "not countable",
    areaAnimations: areaVisualCount(),
    hooks: Object.fromEntries(["refreshToken", "updateToken", "updateRegion", "refreshRegion", "sightRefresh", "controlToken", "hoverToken", "updateActor", "createChatMessage"].map(h => [h, hookCount(h)])),
    regions: canvas?.scene?.regions?.size ?? 0, walls: canvas?.scene?.walls?.size ?? 0, tokens: canvas?.tokens?.placeables?.length ?? 0
  };
  console.log("twod12 | perfInfo", JSON.stringify(out));
  return out;
}
