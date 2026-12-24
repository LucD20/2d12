// A MOCKUP. Who knows the spell, under the spell's chat card (the card itself is the live one: foundry/gallery/gallery.mjs, chatcards.mjs).
// The rule (book, Chapter 10, "Knowing the spell"): you know a spell's Path if your rank in it is at least the one the spell writes, its School the
// same way; with every rank met you know which spell it is. No roll.
//   opt=a: one line of text (the GM's)   opt=b: a closed fold   opt=bopen: the fold, open   opt=player: what a player sees (their own character)
const q = new URLSearchParams(location.search), OPT = q.get("opt") ?? "a";
while (document.body.dataset.ready !== "1") await new Promise(r => setTimeout(r, 30));
const { TWOD12 } = await import("../../twod12/module/config.mjs");
const { ICONS } = await import("../npc-hud-icons.mjs");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ic = n => `<svg class="ck-ic" viewBox="${ICONS[n][0]}" aria-hidden="true"><path d="${ICONS[n][1]}"/></svg>`;

// Made-up: who is in the fight, and their ranks. Each rank is the one its own spells write (bestiary.json: the Ash Acolyte's Anoint in Ash and
// Ashfall, the Ash Priest's Censer Smoke; Kaela's Sorcerer spells). The Orc Warrior and Aveline have none.
const NPCS = [{ name: "Ash Acolyte", ranks: { fire: 1, alteration: 1, conjuration: 1 } }, { name: "Ash Priest", ranks: { fire: 1, thaumaturgy: 1 } }, { name: "Orc Warrior", ranks: {} }];
const MINE = { name: "Kaela", ranks: { fire: 1, evocation: 1 } };

/** The spell's ranks from its bar ("Fire 1 • Alteration 1"): [{ key, label, kind: "Path" | "School", rank }]. */
const ranksOf = text => String(text ?? "").split(/[•·,]/).map(t => t.trim().match(/^(.+?)\s+(\d+)$/)).filter(Boolean).map(([, n, r]) => { const key = n.toLowerCase(); return { key, label: n, kind: TWOD12.paths[key] ? "Path" : "School", rank: Number(r) }; });
/** What a creature knows of a casting: { spell: true } with every rank met, else the Paths and Schools it meets. */
function knows(ranks, need) {
  const met = need.filter(n => (ranks[n.key] ?? 0) >= n.rank);
  return { spell: need.length > 0 && met.length === need.length, met };
}
const part = k => (k.spell ? "the spell" : k.met.map(m => `the ${m.kind}: ${m.label}`).join(", "));

const card = window.MOCK_CARD, need = ranksOf(card?.system?.ranks), host = document.querySelector("#chat-log .twod12.chat.cc");
const eye = `<span class="ck-gm" role="img" aria-label="Only you see this">${ic("eye-slash")}</span>`;
if (host && need.length) {
  const rows = NPCS.map(c => ({ name: c.name, k: knows(c.ranks, need) })), some = rows.filter(r => r.k.spell || r.k.met.length);
  let html = "";
  if (OPT === "player") { const k = knows(MINE.ranks, need); if (k.spell || k.met.length) html = `<div class="cc-know">${eye}<span><b>${esc(MINE.name)}</b> knows ${esc(part(k))}.</span></div>`; }
  else if (OPT === "a") {
    // the creatures that know the same thing share a sentence; one that knows nothing is left out; nobody: no line
    const by = new Map(); for (const r of some) { const p = part(r.k); by.set(p, [...(by.get(p) ?? []), r.name]); }
    if (by.size) html = `<div class="cc-know">${eye}<span>${[...by].map(([p, ns]) => `<b>${ns.map(esc).join(", ")}</b> ${ns.length > 1 ? "know" : "knows"} ${esc(p)}.`).join(" ")}</span></div>`;
  } else if (some.length) {
    html = `<details class="cc-know cc-knowf"${OPT === "bopen" ? " open" : ""}><summary>${eye}<span>Who knows the spell</span><b>${some.length} of ${rows.length}</b><svg class="cc-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L8 6L4 9.5Z"/></svg></summary>`
      + `<div class="ck-rows">${rows.map(r => `<div class="ck-row${r.k.spell || r.k.met.length ? "" : " no"}"><span>${esc(r.name)}</span><span>${r.k.spell ? "<b>the spell</b>" : r.k.met.length ? r.k.met.map(m => `${m.kind}: <b>${esc(m.label)}</b>`).join(", ") : "nothing"}</span></div>`).join("")}</div></details>`;
  }
  host.insertAdjacentHTML("beforeend", html);
} else if (!card) document.body.insertAdjacentHTML("beforeend", '<pre class="mk-err">card not found</pre>');
for (const el of document.querySelectorAll(".gal-card")) el.style.minHeight = "0";
document.body.dataset.ready = "2";
