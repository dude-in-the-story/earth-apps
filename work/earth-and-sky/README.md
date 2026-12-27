# Earth and Sky, working files

The live page is [`earthandsky.html`](../../earthandsky.html) at the top of the repo. It is packed from this folder, so edits belong here.

| Here | What it is |
| --- | --- |
| `SPEC.md` | What the app is and the rules it follows |
| `STATUS.md` | What's live, what's next, decisions and known limits |
| `src/app.html` | Layout, styles and sheets |
| `src/main.js` | The app: state, both views, Sun, Moon, eclipses, controls |
| `src/stars.js` | Planets, stars, finder, and the planet painter |
| `src/missions.js` | Missions: the list, flight paths, map, view from on board |
| `src/worlds.js` | Other worlds: their skies, moons and globes |
| `src/moons.js` | Moon orbits, made by `data/fit_moons.py` from the NASA positions in `data/moon_points.py` |
| `src/ships.js` | 3D models of the spacecraft and the chase view |
| `src/update.js` | Checks for a newer version and loads it. `build.py ship` stamps the page and `versions.json` at the top level; always commit both |
| `src/orbit.js` | Orbit math the missions use |
| `src/flights.js` | Spacecraft positions from NASA/JPL Horizons |
| `data/data.js` | Packed star list and pictures, made by `prep.py` |
| `data/raw/` | The original star catalog and pictures |
| `vendor/` | Astronomy Engine 2.1.19 |
| `build.py` | Packs it all into one page |
| `tests/` | Checks and a screenshot tool |

## Build and test

- `python3 build.py` makes `dev.html` to try.
- `python3 tests/check.py` checks the math and clicks through the controls. Needs Python's `playwright` and Google Chrome.
- `python3 build.py ship` also updates the live page.
- `python3 tests/shot.py NAME` saves a picture of a screen to `tests/shots/`.

## Sources

- Positions: [Astronomy Engine](https://github.com/cosinekitty/astronomy), MIT license
- Spacecraft: [NASA/JPL Horizons](https://ssd.jpl.nasa.gov/horizons/)
- Stars and names: [d3-celestial](https://github.com/ofrohn/d3-celestial) (`data/stars.6.json`, `data/starnames.json`)
- Earth and Moon pictures: NASA imagery, copied from the [three.js](https://github.com/mrdoob/three.js) r160 examples (`examples/textures/planets`)
