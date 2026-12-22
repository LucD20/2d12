// Mockup only (icon-sheets): small shapes the three art files share. Each returns plain SVG text, so an ART entry is still one string.
// The materials these sheets add to icon-art.mjs's MATS (to merge with the art that is kept):
export const MATS_ADD = { bone: ["#fbf4df", "#cdbf9c", "#6e6248"], shade: ["#8088a0", "#3a4054", "#11141d"], psy: ["#ffd6f2", "#e066b8", "#6e1f5a"] };
const SHAFT = "#d9b874";
/** An arrow from (x, y), `len` long, turned `rot` degrees (0 points right). A straight shaft takes a plain color: a bounding-box gradient has no box on it. */
export const arrow = (x, y, rot, len = 18) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0h${len - 4}" stroke="${SHAFT}" stroke-width="1.400"/><path d="M${len - 6}-2.700 ${len} 0l-6 2.700z" fill="url(#m-steel)"/><path d="M0 0l2-2.200h2.800L3 0l1.800 2.200H2z" fill="#e8f6ff"/></g>`;
/** A footprint (sole and heel) centred on (cx, cy), toes up before the turn. */
export const foot = (cx, cy, rot, fill, op = 1) => `<g transform="rotate(${rot} ${cx} ${cy})" fill="${fill}" opacity="${op}"><ellipse cx="${cx}" cy="${cy - 3}" rx="3.700" ry="5.300"/><ellipse cx="${cx}" cy="${cy + 5.500}" rx="2.700" ry="2.500"/></g>`;
/** An open hand, fingers up, in a 32 box. */
export const hand = fill => `<path d="M10 29v-9l-3.200-4c-1.200-1.600 1-3.200 2.200-1.700l2 2.200V7c0-1.700 2.300-1.700 2.300 0v6h.700V4.800c0-1.700 2.300-1.700 2.300 0V13h.700V6c0-1.700 2.300-1.700 2.300 0v8h.700V9.500c0-1.700 2.300-1.700 2.300 0V21c0 3-1 5-2 8z" fill="${fill}"/>`;
/** A drop whose tip is at (x, y), `s` times a 7 x 10 drop. */
export const drop = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c2 3 3.500 4.500 3.500 6.500a3.500 3.500 0 0 1-7 0C-3.500 4.500-2 3 0 0z" fill="${fill}"/>`;
/** A four-point star centred on (x, y), radius r. */
export const star = (x, y, r, fill) => { const k = r * 0.28; return `<path d="M${x} ${y - r}l${k} ${r - k} ${r - k} ${k}-${r - k} ${k}-${k} ${r - k}-${k}-${r - k}-${r - k}-${k} ${r - k}-${k}z" fill="${fill}"/>`; };
/** A sixteen-point flash centred on (16, 14.5). */
export const flash = (fill, op = 1) => `<path d="M16 0l2.500 9 8-5-5 8 9 2.500-9 2.500 5 8-8-5-2.500 9-2.500-9-8 5 5-8-9-2.500 9-2.500-5-8 8 5z" fill="${fill}" opacity="${op}"/>`;
/** A boot in a 32 box (leg up, toe right), sole on y = 26. */
export const boot = (fill, sole = "#1c0f07") => `<path d="M9 3h8v12l6 2.800c1.600.800 2.200 2 2.200 3.700V24H9z" fill="${fill}"/><path d="M9 24h16.200v2.200H9z" fill="${sole}"/>`;
export const glow = (cx, cy, r, c, op = 0.45) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity="${op}" filter="url(#bl)"/>`;
