// v0.0.773 (merged from pack-726, its v0.0.726): Batch A Layout, Chrome Collision, PIXI Animation & Keyboard Stability Pass
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { defaultStackAnchor } from "../../module/stackpanel.mjs";
import { _test as impactTest } from "../../module/impactfx.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");

export default async function run() {
  // 1. Buffed stats use --ui-ok-ink (never --ui-t2-ink) in both Sheet and HUD CSS
  for (const rel of ["styles/actor-sheets.css", "styles/hud.css"]) {
    const css = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert.ok(!css.includes("--ui-t2-ink"), `${rel} must not use --ui-t2-ink for buffed stats`);
    assert.ok(css.includes("--ui-ok-ink"), `${rel} uses --ui-ok-ink for buffed stats`);
  }

  // 2. Zero hardcoded #hex literals in overlays.css; new overlay tokens exist in dark & light tokens.css
  const overlaysCss = fs.readFileSync(path.join(ROOT, "styles/overlays.css"), "utf8");
  const stripped = overlaysCss.replace(/\/\*[\s\S]*?\*\//g, "");
  assert.equal(stripped.match(/#[0-9a-fA-F]{3,8}\b/g), null, "overlays.css has zero hardcoded hex colors");
  const tokensCss = fs.readFileSync(path.join(ROOT, "styles/tokens.css"), "utf8");
  const [, lightPart = ""] = tokensCss.split(".theme-light");
  for (const tok of ["--ui-rx-ink", "--ui-rx-accent", "--ui-ra-t1", "--ui-ra-t2", "--ui-ra-t3"]) {
    assert.ok(tokensCss.includes(tok), `tokens.css defines ${tok} in dark theme`);
    assert.ok(lightPart.includes(tok), `tokens.css defines ${tok} in light theme`);
  }

  // 3. theme.mjs PORTAL_SEL covers key body-mounted portals
  const themeSrc = fs.readFileSync(path.join(ROOT, "module/theme.mjs"), "utf8");
  for (const sel of ["#twod12-effects", ".twod12-rollanim-layer", ".twod12-trig-feed", ".twod12-hudcard", ".twod12-zonetip"]) {
    assert.ok(themeSrc.includes(sel), `theme.mjs PORTAL_SEL includes ${sel}`);
  }

  // 4. defaultStackAnchor tracks sidebar edge and lifts above HUD and floating Turn Dock
  const a1 = defaultStackAnchor({ W: 1920, H: 1080, sidebarLeft: 1620, hudTop: 900, dockTop: 810 });
  assert.equal(a1.right, 308, "Reaction Stack anchors 8px left of sidebar");
  assert.equal(a1.bottom, 278, "Reaction Stack lifts 8px above floating Turn Dock (higher than HUD)");
  const a2 = defaultStackAnchor({ W: 1920, H: 1080, sidebarLeft: 1920, hudTop: 900, dockTop: null });
  assert.equal(a2.right, 12, "Reaction Stack hugs right edge when sidebar is collapsed");
  assert.equal(a2.bottom, 188, "Reaction Stack sits 8px above HUD when Turn Dock is docked");

  // 5. microShake delta tracking preserves user pan and leaves zero pivot drift after overlapping shakes
  const prevCanvas = globalThis.canvas;
  const prevPerf = globalThis.performance;
  try {
    let now = 1000;
    globalThis.performance = { now: () => now };
    const fns = new Set();
    const pivot = { x: 500, y: 300, set(x, y) { this.x = x; this.y = y; } };
    globalThis.canvas = {
      stage: { pivot, destroyed: false },
      app: { ticker: { add: f => fns.add(f), remove: f => fns.delete(f) } }
    };
    impactTest.microShake(6, 100);
    now = 1030;
    for (const f of [...fns]) f();
    // Simulate overlapping shake + user panning by (+40, -25) mid-shake
    pivot.x += 40;
    pivot.y -= 25;
    impactTest.microShake(8, 120);
    now = 1080;
    for (const f of [...fns]) f();
    now = 1200;
    for (const f of [...fns]) f();
    assert.equal(fns.size, 0, "microShake ticker callback removes itself on finish");
    assert.ok(Math.abs(pivot.x - 540) < 1e-6, `pivot.x preserves user pan with zero drift (got ${pivot.x})`);
    assert.ok(Math.abs(pivot.y - 275) < 1e-6, `pivot.y preserves user pan with zero drift (got ${pivot.y})`);
  } finally {
    globalThis.canvas = prevCanvas;
    globalThis.performance = prevPerf;
  }

  // 6. pickbar.mjs gates active bar + stopImmediatePropagation on Enter; actor-sheets.mjs adds host.scrollTop
  const pickSrc = fs.readFileSync(path.join(ROOT, "module/pickbar.mjs"), "utf8");
  assert.ok(pickSrc.includes('bar.classList.contains("ask-wait")'), "pickbar.mjs ignores hidden queued bars");
  const sheetSrc = fs.readFileSync(path.join(ROOT, "module/actor-sheets.mjs"), "utf8");
  assert.ok(sheetSrc.includes("host.scrollTop"), "actor-sheets.mjs statPop accounts for host.scrollTop");
  const mapSrc = fs.readFileSync(path.join(ROOT, "module/mapmark.mjs"), "utf8");
  assert.ok(mapSrc.includes("cancelAnimationFrame(e.raf)"), "mapmark.mjs cancels in-flight lineFadeOut rAF on reveal");

  return { ok: true };
}
await run();
