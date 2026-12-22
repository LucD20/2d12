# The light sheet's colors (2026-12-22, B built in v0.0.922)

Lucas: "light mode doesnt look that good anymore, why?", then "draw the mockup but put some others with some different colors", then **"Build B"**.

- `index.html`: today (v0.0.914) beside A to E, each with AP left and at 0 AP (Fable's). `compare.jpg`: the same on one picture. `css/`: each version's tokens and rules.
- `node build.mjs --page` rebuilds the page. A full build now draws "Today" with v0.0.922's own CSS, so don't run it to keep the comparison.
- The build differs from `css/b.css` in three things: its light-only rules are in `@scope` (dark keeps its look), the scrollbar rule is on the sheet itself, and the Effects tab's two headings take the same wash.
