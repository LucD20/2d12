// Group 11: the Action card (actioncard.mjs buildActionCard / buildFeatureCard / buildSoloCard; preview.mjs buildWeaponCard, soloChatHtml) in each
// place the system shows it. The wrappers round the card are the card gallery's (foundry/gallery/gallery.mjs WRAP), copied.
import { draw, ready, win, item, AC, THEME } from "./lib2.mjs";
const PV = await import("../../../twod12/module/preview.mjs");
const smite = item("Smite"), rebuke = item("Rebuke") ?? item("Shield of Faith"), feat = ["Radiant Zeal", "Sworn Blade", "Judge"].map(item).find(i => i?.type === "feature") ?? null, long = item("Binding Light");
const card = (it, o = { use: false }) => (it.type === "action" ? AC.buildActionCard(it, o) : AC.buildFeatureCard(it));
const sheet = c => `<div class="application twod12 twod12-actor themed theme-${THEME}" style="width:520px"><div class="window-content" style="padding:0"><div class="twod12 sheet pcs ps2"><div class="ar ps-row open"><div class="ar-card">${c}</div></div></div></div></div>`;
await draw("ac-tip", "Hover card (Foundry's tooltip, #tooltip): an Encounter Action with two Versions; a Reaction", async () => `<div class="mk-row"><aside id="tooltip" class="active mk-static" role="tooltip">${await card(smite)}</aside><aside id="tooltip" class="active mk-static" role="tooltip">${await card(rebuke)}</aside></div>`);
await draw("ac-row", "Under a sheet's row (.ar-card): the whole card; the short card of the Actions tab", async () => `<div class="mk-row">${sheet(await card(long))}${sheet(await AC.buildActionCard(smite, { short: true }))}</div>`);
if (feat) await draw("ac-feat", "A Feature's card under its row, and the same in the HUD's card (.twod12-hudcard)", async () => `<div class="mk-row">${sheet(await card(feat))}<div class="twod12-hudcard mk-static"><button type="button" class="hc-x" aria-label="Close the card">&times;</button>${await card(smite)}</div></div>`);
await draw("ac-item", "In an item sheet (.rawwrap, the solo card) and sent to chat (.solocard)", async () => `<div class="mk-row">${win("Smite", "twod12 item twod12-styled", `<div class="twod12 sheet item sk"><div class="rawwrap">${await AC.buildSoloCard(smite)}</div></div>`, { w: 460 })}<ol id="chat-log" class="mk-chat"><li class="chat-message message flexcol"><div class="message-content">${PV.soloChatHtml(await AC.buildSoloCard(rebuke))}</div></li></ol></div>`);
await draw("ac-dlg", "In the card window a chat card's Card button opens (ccdamage.mjs CardWindow, .cc-window)", async () => win("Binding Light", "twod12 cc-window", await AC.buildSoloCard(long), { w: 440 }));
await ready();
