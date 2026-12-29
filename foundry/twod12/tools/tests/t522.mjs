// v0.0.773 (merged from pack-726, its v0.0.727): Batch B Motion System, Reduced Motion, GPU Compositing & PIXI Performance Pass
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { sharedAudioContext } from "../../module/rollaudio.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

export default async function run() {
  // 1. Shared motion tokens in tokens.css
  const tokens = read("styles/tokens.css");
  for (const tok of ["--ui-dur-fast", "--ui-dur-mid", "--ui-dur-slow", "--ui-ease-tactical"]) {
    assert.ok(tokens.includes(tok), `tokens.css defines ${tok}`);
  }

  // 2. Reduced-motion coverage across overlays, chrome, stack, cards-chat & GPU-composited animations
  const overlays = read("styles/overlays.css");
  assert.ok(overlays.includes(".twod12-rollanim-layer *") && overlays.includes("prefers-reduced-motion: reduce"), "overlays.css covers rollanim & trigger feed under reduced motion");
  assert.ok(overlays.includes("translateX(-100%)") && overlays.includes("translateX(420%)"), "raScan uses GPU-composited translateX");
  assert.ok(!overlays.includes("will-change: transform, left, top"), "ra-flying-num drops layout properties from will-change");
  assert.ok(read("styles/chrome.css").includes("prefers-reduced-motion: reduce"), "chrome.css respects prefers-reduced-motion");
  assert.ok(read("styles/stack.css").includes("prefers-reduced-motion: reduce"), "stack.css respects prefers-reduced-motion");
  assert.ok(read("styles/cards-chat.css").includes("prefers-reduced-motion: reduce"), "cards-chat.css respects prefers-reduced-motion");
  const hudCss = read("styles/hud.css");
  assert.ok(!hudCss.includes("box-shadow: 0 0 0 2px transparent"), "twod12-surge-blink no longer animates box-shadow");

  // 3. PIXI hot-path optimizations
  const halo = read("module/tokenhalo.mjs");
  assert.ok(halo.includes("entry.posKey === posKey") && halo.includes("entry.layoutKey !== layoutKey"), "tokenhalo.mjs caches haloLayout and dirty-checks position");
  assert.ok(halo.includes("canvas.app?.ticker?.remove?.(tick)"), "tokenhalo.mjs removes ticker on canvasTearDown");
  const rx = read("module/rxoverlay.mjs");
  assert.ok(rx.includes("onZoomStep(() =>") && !rx.includes('"canvasPan"'), "rxoverlay.mjs only redraws on zoom changes during canvasPan (v0.1.25: at each step of the zoom)");
  const light = read("module/lightoverlay.mjs");
  assert.ok(!light.includes('"refreshToken"'), "lightoverlay.mjs does not redraw on hover refreshToken");

  // 4. rollanim.mjs reduced motion, timer-based waitUntil, dead code removal & cleanup
  const ra = read("module/rollanim.mjs");
  assert.ok(ra.includes("prefers-reduced-motion: reduce"), "rollanim.mjs checks prefers-reduced-motion");
  assert.ok(!ra.includes("function updateMeshMotion"), "dead updateMeshMotion removed from rollanim.mjs");
  assert.ok(ra.includes("function waitUntil(") && ra.includes("activeWatchers.delete(messageId)"), "rollanim.mjs uses waitUntil and cleans activeWatchers");

  // 5. Unified AudioContext for Reaction chime in rollaudio.mjs
  assert.equal(typeof sharedAudioContext, "function", "rollaudio.mjs exports sharedAudioContext");
  const hudJs = read("module/hud.mjs");
  assert.ok(hudJs.includes("sharedAudioContext"), "hud.mjs chime() uses rollaudio.mjs sharedAudioContext()");

  return { ok: true };
}
await run();
