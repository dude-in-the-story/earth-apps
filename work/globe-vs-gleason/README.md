# Globe vs. Gleason, working files

The live page is [`flight-paths.html`](../../flight-paths.html) at the top of the repo. It is packed from this folder, so edits belong here. It was rebuilt on the Earth Apps design on December 27, 2026, and kept its address so old links work.

| Here | What it is |
| --- | --- |
| `SPEC.md` | What the app is and the rules it follows |
| `STATUS.md` | What's live, decisions and known limits |
| `src/app.html` | Layout, styles and the sheet |
| `src/maps.js` | The math, and drawing the globe, the map and the morph |
| `src/routes.js` | Airports, cities, flight numbers and routes |
| `src/ui.js` | Words, controls, sheets, saving |
| `src/update.js` | Checks for a newer version and loads it |
| `data/catalog.b64` | Airports, cities and flight numbers, gzipped JSON in base64. Carried over from the first version |
| `build.py` | Packs it all into one page |
| `tests/` | Checks and a picture tool |

The Earth picture comes from `../earth-and-sky/data/data.js`. Don't move it without changing `build.py` here.

## Build and test

- `python3 build.py` makes `dev.html` to try.
- `python3 tests/check.py` checks the math against a second method and clicks through the controls. Needs Python's `playwright` and Google Chrome.
- `python3 build.py ship` also updates the live page and its line in `versions.json`. Commit both.
- `python3 tests/look.py 'name|js'` saves a picture of a screen to `tests/shots/`.

## Sources

- Airports: [OurAirports](https://ourairports.com/data/), public domain
- Cities: [GeoNames](https://www.geonames.org/export/), CC BY 4.0
- Flight numbers: [Virtual Radar Server standing data](https://github.com/vradarserver/standing-data)
- Earth picture: NASA imagery, by way of [three.js](https://github.com/mrdoob/three.js)
- Diversion turn points are rough. They were carried over from the first version and not checked against a source.
