# Curvature Calculator, working files

The live page is [`hulldown.html`](../../hulldown.html) at the top of the repo. It is packed from this folder, so edits belong here. It replaced the app called Hull Down on December 27, 2026, and kept the address so old links work.

| Here | What it is |
| --- | --- |
| `SPEC.md` | What the app is and the rules it follows |
| `STATUS.md` | What's live, decisions and known limits |
| `src/app.html` | Layout, styles and sheets |
| `src/optics.js` | The math |
| `src/places.js` | Places, building heights and outlines |
| `src/draw.js` | Draws the side view and what you see |
| `src/ui.js` | Words, controls, sheets, saving |
| `src/update.js` | Checks for a newer version and loads it |
| `build.py` | Packs it all into one page |
| `tests/` | Checks and a picture tool |

## Build and test

- `python3 build.py` makes `dev.html` to try.
- `python3 tests/check.py` checks the math and clicks through the controls. Needs Python's `playwright` and Google Chrome.
- `python3 build.py ship` also updates the live page and its line in `versions.json`. Commit both.
- `python3 tests/look.py 'name|js'` saves a picture of a screen to `tests/shots/`.

## Sources

- Chicago heights: [The Skyscraper Center](https://www.skyscrapercenter.com/index.php/city/chicago)
- Toronto heights, floors and positions: [Wikipedia](https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Toronto)
- Mount Orizaba, 2,097 ft: [Wikipedia](https://en.wikipedia.org/wiki/Mount_Orizaba)
- Marseille to Canigou, 252.4 km: [IMCCE, Paris Observatory](https://www.imcce.fr/newsletter/medias/2021/02/docs/Notre_dame_de_la_garde_new.pdf)
- Shore spots, and some Chicago positions and floor counts, were typed in from general knowledge and not checked against a source.
