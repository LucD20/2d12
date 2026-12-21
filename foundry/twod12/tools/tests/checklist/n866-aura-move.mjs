// foundry/to-test.md, n866-aura-move (v0.0.866): "An Aura applies when its creature's movement ends".
import { needsEyes, done } from "./_kit.mjs";
// Nothing honest is checkable headless: when an Aura applies depends on Foundry's movement events ending and the fog of war on the canvas.
needsEyes("Durnik gaining and losing the Acolyte's Aura Effect as each movement ends, and no Aura outline through the fog of war.");
done();
