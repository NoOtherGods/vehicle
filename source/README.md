# Working files for nights.html

Edit these, not `nights.html`, which is built from them.

- `game.js`: the nights, faults, tests, dialogue, Expert mode and tools
- `bay.js`: the 3D scenes
- `build.py`: joins them with the engine in `../garage.html`. Run `python3 source/build.py`

- `cases.py`: one page per night for testing a single truck. Pick the difficulty and the cause, start in the garage. Run `python3 source/cases.py OUTDIR`

## Tests

Run the build first. They need Node and Playwright. From `source/tests`:

- `node hit.js`: tap targets that overlap, and Expert's traps
- `node miss.js`, `node missx.js`: missing 3D parts
- `node uniq.js`, `node xchk.js`: each fault leaves its own evidence
- `node tbot.js touch nogl n3,1`: finds and fixes an Expert case by hand
- `node pn.js mouse nogl easy n1 - skip1 leave`: plays the whole game
- `node sv.js`, `node hn.js`, `node les.js mouse nogl n1,0`: saves, the quiet scares, the meter lesson
- `node lkb.js out.png "n1|inj|engine|||"`: a picture of a view
