# The encounter score's test (2026-12-01)

Lucas asked to test the encounter score (`bestiary-design.md`, "The budget as a calculation") against the playtests, try upgrades,
and compare. The SIM (`../sim/`) still runs the old frozen Bestiary and class files, so this is a separate, rank-level dice model.

- `pt.py`: the score against the eight playtests on today's numbers (13 to 20).
- `mc.py`: the rank-level fight (today's ranks; PCs of 45.5 Health and about 17.8 a turn; best kill order; Down PCs stop acting; zipper turns).
- `grid.py`: 23 line-ups × 3 to 6 PCs, 1,500 fights each, written to `grid.json` (about 2 minutes).
- `fit.py`, `fit2.py`, `cmp.py`: the first draft against the linear CV and the upgrades (a first-strike term, refit weights).

Run: `python3 grid.py && python3 cmp.py` (Python 3, no packages). The results and the verdict: `bestiary-design.md`, "The score's test".
