// What this mockup's pages share beyond the earlier one's helpers (gallery/looks/rest/lib.mjs and cards.mjs, imported, not copied):
// a compendium document as the live modules read one, and a row of surfaces.
export * from "../../gallery/looks/rest/lib.mjs";
import { surface, icons, art, esc } from "../../gallery/looks/rest/lib.mjs";
import { data, asItem } from "../../gallery/looks/rest/cards.mjs";
export * from "../../gallery/looks/rest/cards.mjs";
// more of Foundry than the earlier pages needed (data.mjs's models, the sheets' base classes, the windows' own base)
const F = globalThis.foundry, Base = class { constructor(o = {}) { this.options = o; } render() { return this; } close() {} };
F.abstract.TypeDataModel ??= class {}; F.abstract.DataModel ??= class {};
F.data.fields = new Proxy({}, { get: () => class { constructor(...a) { this.a = a; } } });
F.applications.api.ApplicationV2 = Base; F.applications.api.DialogV2 = class extends Base { static confirm = async () => false; static prompt = async () => null; static wait = async () => null; };
F.applications.sheets.ActorSheetV2 ??= Base; F.applications.sheets.ItemSheetV2 ??= Base;
F.utils.escapeHTML ??= esc; F.utils.isEmpty ??= o => !o || !Object.keys(o).length; F.utils.duplicate ??= o => JSON.parse(JSON.stringify(o));
/** A document of data.json with what gatherSrc and the card builders ask of it. */
export const doc = (d, uuid = d.id) => { const it = asItem({ ...d, id: uuid }); return { ...it, uuid, toObject: () => ({ system: JSON.parse(JSON.stringify(d.system ?? {})) }) }; };
export const docsOf = type => [...data.cards.filter(c => c.type === type).map(c => doc(c)), ...Object.entries(data.names).filter(([, d]) => d.type === type).map(([u, d]) => doc(d, u))].filter((d, i, a) => a.findIndex(x => x.name === d.name) === i);
/** A surface that did not draw says why, in the page (and in shoot.mjs's errors). */
// Glyphs the earlier mockup has no stand-in for, and Font Awesome classes written after another class (<i class="rx-i fa-solid fa-check">), which its
// icons() does not see: put first, so that it draws them.
const MORE = { "heart-crack": "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.500-7 10-7 10zM12 7.500l-2 3.500 3 2-1.500 3", trophy: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4", pause: "M8 5v14M16 5v14", "cloud-moon": "M7 18h9a3.500 3.500 0 0 0 0-7 5 5 0 0 0-9.500 1A3 3 0 0 0 7 18zM15 4a4 4 0 0 0 5 5 4.500 4.500 0 0 1-5-5z", camera: "M4 8h4l1.500-2h5L16 8h4v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", comment: "M4 5h16v11h-9l-4 4v-4H4z", "id-card": "M3 6h18v12H3zM7 10.500a1.500 1.500 0 1 0 3 0 1.500 1.500 0 0 0-3 0zM6 15.500a3 3 0 0 1 5 0M14 10h4M14 14h4", spinner: "M12 3v4M12 17v4M3 12h4M17 12h4M5.600 5.600l2.800 2.800M15.600 15.600l2.800 2.800M5.600 18.400l2.800-2.800M15.600 8.400l2.800-2.800", equals: "M5 9h14M5 15h14", "map-location-dot": "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14M12 9.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z", "rotate-left": "M4 5v5h5M5 10a7.500 7.500 0 1 1 1.500 7" };
const more = html => html.replace(/<i class="([^"]*?)\s*\b(fa-(?:solid|regular|duotone) fa-[a-z0-9-]+)\b\s*([^"]*)"/g, (m, a, f, b) => `<i class="${f}${a || b ? " " : ""}${[a, b].filter(Boolean).join(" ")}"`)
  .replace(/<i class="(fa-(?:solid|regular|duotone) fa-([a-z0-9-]+))([^"]*)"([^>]*)><\/i>/g, (m, c, n, rest, attrs) => MORE[n] ? `<i class="${c}${rest} mk-fa"${attrs}><svg class="ic ln" viewBox="0 0 24 24" aria-hidden="true"><path d="${MORE[n].replace(/\.500/g, ".5").replace(/\.600/g, ".6").replace(/\.400/g, ".4")}"/></svg></i>` : m);
export async function draw(id, caption, make, opts) {
  try { return surface(id, caption, more(String(await make()).replace(/ loading="lazy"/g, "")), opts); }   // a lazy picture below the fold never loads, and ready() waits for it
  catch (e) { console.error(`${id}: ${e.stack}`); return surface(id, `${caption}: did not draw`, `<pre class="mk-err">${esc(e.stack)}</pre>`); }
}
export const fa = html => icons(art(html));
