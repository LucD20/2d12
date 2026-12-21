// foundry/to-test.md, n832-undo-shared (v0.0.832): "Undo is shared: the GM and the owner undo a creature's last move".
import { needsEyes, done } from "./_kit.mjs";
// Nothing here can be checked headless: it needs two clients (the GM and a logged-in player), Ctrl+Z on each, and a page reload.
needsEyes("Ctrl+Z as the GM and as the player putting Sylwen back where each drag started, with its squares and AP back on both screens, also after a reload; a non-owner can't undo.");
done();
