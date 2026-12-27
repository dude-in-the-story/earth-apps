# Flerf, working files

The live page is [`flerf.html`](../../flerf.html) at the top of the repo. It is packed from this folder, so edits belong here.

Flerf shares its look and controls with [Earth and Sky](../earth-and-sky/README.md). `src/` started as a copy of that app's code, so a fix in one may be worth making in the other. The flat model lives only here.

| Here | What it is |
| --- | --- |
| `SPEC.md` | What the app is and how the model works |
| `STATUS.md` | What's live, decisions and known limits |
| `src/app.html` | Layout, styles and sheets |
| `src/core.js` | Time, places, the real sky, drawing basics |
| `src/flat.js` | The flat model: map, dome, lamps and the seven fixes |
| `src/model.js` | Draws the model |
| `src/sky.js`, `src/stars.js`, `src/eclipses.js` | Draw your sky |
| `src/words.js`, `src/explain.js` | On-screen text, explanations, guided views, the ledger |
| `src/ui.js` | Controls, saving, the main loop |
| `src/update.js` | Checks for a newer version and loads it |
| `data/lines.js` | Constellation lines |
| `build.py` | Packs it all into one page |
| `tests/` | Checks and picture tools |

The star list, pictures and astronomy library come from `../earth-and-sky/data` and `../earth-and-sky/vendor`. Don't move those without changing `build.py` here.

## Build and test

- `python3 build.py` makes `dev.html` to try.
- `python3 tests/check.py` checks the math and clicks through the controls. Needs Python's `playwright` and Google Chrome.
- `python3 build.py ship` also updates the live page and its line in `versions.json`. Commit both.
- `python3 tests/look.py 'name|js'` saves a picture of a screen to `tests/shots/`.

## Sources

- Positions: [Astronomy Engine](https://github.com/cosinekitty/astronomy), MIT license
- Stars and constellation lines: [d3-celestial](https://github.com/ofrohn/d3-celestial)
- Earth and Moon pictures: NASA imagery, by way of [three.js](https://github.com/mrdoob/three.js)
