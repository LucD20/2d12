// The page's words (mockup only).
export const INTRO = `Mockup of 2026-12-22. The painted icons stay as the Classic look; this page draws a second set for the Modern look, today's flat sheet. The 14 subjects are the same as Classic's, so a player who changes look finds the same picture in the same place. Each is drawn three ways. Colors: the dark ground uses <code>subtypeColors</code>, the light ground <code>subtypeInk</code>, and Vigor and Resolve use the sheet's own two inks. Nothing here is in the system.`;
export const TEXT = {
  S: { say: "One color, with cuts where a second color would go. It holds up best at 18 px and matches the weight of the sheet's bold type.",
    weak: "Weakest: Force (a dot in a broken ring can pass for a loading mark), Thunder at 18 px (the clap becomes a jagged lump under the cloud; Classic has the same trouble), Fire (close to any flame icon)." },
  W: { say: "The same shapes with a facet in a second tone of the hue: darker on the dark ground, lighter on the light one. It is the nearest to Classic, and the easiest to read at 56 px.",
    weak: "Weakest: Force again; Blunt and Slash on the dark ground, where the haft is the facet and sinks at 18 px; Acid's slab, for the same reason." },
  L: { say: "A 1.7 stroke with small filled parts, the weight of the tab icons. It is the lightest of the three and sits back in a line of text.",
    weak: "Weakest: Electricity (two bent strokes, the least like lightning), Slash (the open blade can pass for a flag), Cold at 18 px (the small crystals close up), Force." }
};
export const PICK = `My pick is <b>Solid</b> for 18 px, the size these are nearly always seen at. Two-tone is the better picture when the symbol is large (a tooltip, the book), and both share one set of shapes, so Solid in lines and chips with Two-tone at 32 px and over would cost no extra drawing. Line is the one I would drop: next to bold colored words it looks thin, and four of its symbols read worse than their Solid versions.`;
export const NOTES = [
  "Thunder is a storm cloud with a clap bursting in front of it: a nine-point burst, no bolt and no sound waves. Electricity is the only zigzag in the set.",
  "Force keeps Classic's orb and iron ring. One long piece of the ring is still in place and three are thrown toward the upper right.",
  "The brain is seen from the front, two halves with three folds each, on a stem. The heart has no split down the middle in Two-tone, because half a heart reads as half health.",
  "Blunt and Pierce lean right, Slash leans left, so the three hafted weapons differ by direction as well as by head.",
  "The sheet pictures are the real template and stylesheets (v0.0.924) with only the 14 picture addresses changed. The tab icons there are stand-ins: Foundry draws them with an icon font this page does not have."
];
