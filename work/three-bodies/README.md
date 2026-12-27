# Three Bodies, working files

The live page is [`threebodies.html`](../../threebodies.html) at the top of the repo. It is packed from this folder, so edits belong here.

| Here | What it is |
| --- | --- |
| `SPEC.md` | What the app is and the rules it follows |
| `STATUS.md` | What's live, decisions and known limits |
| `src/app.html` | Layout, styles and sheets |
| `src/gravity.js` | The math: the careful solver, and the plain fixed-hop one used in Steps |
| `src/scenes.js` | Every scene, what is and isn't solved about each, and the 40 "Surprise me" starts |
| `src/draw.js` | Draws both views |
| `src/ui.js` | Words, walkthrough, controls, sheets, saving |
| `src/update.js` | Checks for a newer version and loads it |
| `build.py` | Packs it all into one page |
| `tests/` | Checks and tools |

## Build and test

- `python3 build.py` makes `dev.html` to try.
- `python3 tests/check.py` checks the math and clicks through the controls. Needs Python's `playwright` and Google Chrome.
- `python3 build.py ship` also updates the live page and its line in `versions.json`. Commit both.
- `python3 tests/look.py 'name|js'` saves a picture of a screen to `tests/shots/`.
- `python3 tests/truth.py` reworks the opening scene to 34 digits, to compare against. Needs gcc.
- `node tests/refine.js` sharpens the published repeating orbits until they close.
- `tests/find.c` searches for starts where a nudge changes who gets thrown out.

## Sources

- Bruns (1887) and Poincaré (1890), no more usable conserved quantities: [arXiv 0803.2258](https://arxiv.org/pdf/0803.2258), [arXiv 1901.07289](https://arxiv.org/pdf/1901.07289)
- Sundman's 1912 series and the 10^8,000,000 terms: [arXiv 0803.2258](https://arxiv.org/pdf/0803.2258)
- Figure eight, 1993 and 2000: [arXiv 1508.02312](https://arxiv.org/pdf/1508.02312)
- The 13 orbits of 2013, and the three kinds known before: [arXiv 1705.00527](https://arxiv.org/pdf/1705.00527v3)
- 12,409 solutions in 2023: [arXiv 2308.16159](https://arxiv.org/abs/2308.16159)
- Nearly all trios end with one thrown out, and the odds approach: [Stone and Leigh, Nature 2019](https://www.nature.com/articles/s41586-019-1833-8)
- 15 meters becoming 150 million km: [Laskar](https://cambridge.org/core/services/aop-cambridge-core/content/view/52EC67065E62AC16665FE717C3515C1E/S0074180900127160a.pdf/marginal-stability-and-chaos-in-the-solar-system.pdf)
- Webb's thruster burns: [STScI](https://jwst-docs.stsci.edu/jwst-observatory-characteristics/jwst-orbit)
- Newton 1687, Euler 1767, Lagrange 1772, the 1913 date for 3-4-5, and "thousands" of Trojans are general knowledge, typed in and not checked against an original.
