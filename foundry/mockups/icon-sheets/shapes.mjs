// Mockup only (icon-sheets): small shapes the three art files share. Each returns plain SVG text, so an ART entry is still one string.
// The materials these sheets add to icon-art.mjs's MATS (to merge with the art that is kept):
export const MATS_ADD = { bone: ["#fbf4df", "#cdbf9c", "#6e6248"], shade: ["#8088a0", "#3a4054", "#11141d"], psy: ["#ffd6f2", "#e066b8", "#6e1f5a"] };
const SHAFT = "#d9b874";
/** An arrow from (x, y), `len` long, turned `rot` degrees (0 points right). A straight shaft takes a plain color: a bounding-box gradient has no box on it. */
export const arrow = (x, y, rot, len = 18, { head = 6, fl = 1 } = {}) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${1.5 * fl} 0h${len - head - 1.5 * fl + 0.5}" stroke="${SHAFT}" stroke-width="1.400"/><path d="M${len - head}-${(head * 0.45).toFixed(2)} ${len} 0l-${head} ${(head * 0.45).toFixed(2)}z" fill="url(#m-steel)"/><path transform="scale(${fl})" d="M0 0l2-2.200h2.800L3 0l1.800 2.200H2z" fill="#e8f6ff"/></g>`;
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
export const boot = (fill, sole = "#1c0f07") => `<path d="M9 23.200h16.200v1.600c0 .800-.600 1.400-1.400 1.400H10.400c-.800 0-1.400-.600-1.400-1.400z" fill="${sole}"/><path d="M9 3h8v12l6 2.800c1.600.800 2.200 2 2.200 3.700V24H9z" fill="${fill}"/>`;
export const glow = (cx, cy, r, c, op = 0.45) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity="${op}" filter="url(#bl)"/>`;

// ---------- the hand family (round 2): one set of proportions, each drawn as one outline in its material, with thin separations ----------
// Each is drawn in a 32 box and placed by the icon with a transform. `fill` is a material, `ln` the color of the separations (the material's dark).
const SEP = (d, ln, w = 0.55) => `<path d="${d}" stroke="${ln}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const OPEN = "M11.500 @V26.500C9.700 25.300 8.900 23.600 8 22L4.700 17.500c-1.100-1.500 1-3.300 2.300-1.900L10 19V8.300c0-2.100 3-2.100 3 0V6.400c0-2.200 3.100-2.200 3.100 0v1.400c0-2.100 3-2.100 3 0v3.500c0-1.900 2.800-1.900 2.800 0V21c0 2.600-.800 4.300-2.400 5.500V@z";
/** An open hand, fingers up, the wrist leaving downward (to y = end, 40 unless the icon ends it in a cuff). back: the back of the hand (knuckles), else the palm (creases). */
export const openHand = (fill, ln = "#7a4a2c", back = false, end = 40) => `<path d="${OPEN.replace(/@/g, end)}" fill="${fill}"/>${SEP("M13 8.500V17.500M16.100 7.800V17.300M19.100 11.300V17.800", ln)}${back
  ? SEP("M10.600 18.200c.700-.500 1.500-.500 2.200 0M13.700 17.900c.700-.500 1.500-.500 2.200 0M16.800 18.100c.700-.500 1.400-.500 2.100 0M19.600 18.600c.600-.400 1.200-.400 1.800 0", ln)
  : SEP("M10.300 20.200c2.300 1.500 3.300 3.800 2.700 6.300M11.800 19.300c3-1.300 6.800-.900 9.700 1M5.900 17.300l1.200 1.500", ln)}`;
/** A fist from the front (knuckles up, the thumb across the fingers), the wrist leaving downward. */
export const fist = (fill, ln = "#7a4a2c") => `<path d="M11.500 40V23c-2.200-1-3.500-3-3.500-5.800v-6.400c0-3.300 4.100-3.300 4.100-.300 0-3.500 4.100-3.500 4.100-.200 0-3.200 4-3.200 4 .300 0-2.800 3.500-2.800 3.500.400V17c0 2.900-1.200 5-3.200 6v17z" fill="${fill}"/>${SEP("M12.100 10.700v4.800M16.200 10.500v4.800M20.200 10.800v4.800M8.500 15.600c4.500 1 10.500 1 14.800 0", ln)}<path d="M7.300 17.800c0-1.600 1.100-2.500 2.600-2.500h6.300c2.100 0 3.200 1.300 3.200 2.800s-1.100 2.700-3.200 2.700H10c-1.700 0-2.700-1.200-2.700-3z" fill="${fill}" stroke="${ln}" stroke-width=".55"/>${SEP("M16.800 16.600c.900.300 1.300.900 1.300 1.500", ln)}`;
/** A fist gripping a shaft that runs up and down through x = 16 (draw the shaft first): four fingers across it, the thumb over them, a cuff at the left. */
export const grip = (fill, ln = "#7a4a2c", cuff = "url(#m-wood)") => `<path d="M2.500 12.500h5v8.500h-5c-1.300 0-1.300-8.500 0-8.500z" fill="${cuff}"/><path d="M7 12.300c.800-2.300 2.500-3.400 4.800-3.400h8.700c2.600 0 2.600 3.500 .300 3.600 2.700.100 2.700 3.600 0 3.700 2.600.100 2.600 3.500 0 3.600 2.200.100 2.200 3.300-.300 3.300h-8.700c-2.300 0-4-1.100-4.800-3.400z" fill="${fill}"/>${SEP("M12.500 12.500h8.300M12.500 16.200h8.300M12.500 19.800h8.300", ln)}<path d="M8.200 12.600c1.200-3 3.600-4.600 7.300-5.200 2.100-.300 2.800 2.300 .900 2.900-2.300.700-3.600 1.700-4.300 3.500z" fill="${fill}" stroke="${ln}" stroke-width=".55"/>`;
/** A hand pointing right (the index out, three fingers curled, the thumb on top), the arm leaving to the left (to x = -14). */
export const pointing = (fill, ln = "#7a4a2c") => `<path d="M-14 17.300H8.300c.700-2.400 2.200-3.800 4.200-4.100h13.300c2.300 0 2.300 3.300 0 3.300h-5.600c2.300 0 2.300 2.800 0 2.800 2.100 0 2.100 2.700 0 2.700 1.900 0 1.900 2.600 0 2.600h-8c-1.500 0-2.700-.300-3.700.100H-14z" fill="${fill}"/>${SEP("M15.800 16.500h4.400M15.800 19.300h4.400M15.800 22h4.400M15.800 16.500v5.500", ln)}<path d="M10.700 14.300c1-2.300 3-3.600 6-4.200 1.700-.300 2.400 1.900.900 2.600-1.800.700-2.800 1.600-3.300 3.100z" fill="${fill}" stroke="${ln}" stroke-width=".55"/>`;
