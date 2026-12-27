# Flerf status

Last updated December 27, 2026.

## Live now

A full rebuild of the first Flerf, on the Earth and Sky design.

- **Model:** Dome and Map views, satellite map with city lights, ice wall, glass dome, light in the air, tap the map to move
- **Seven fixes:** each with its own switch, plus all on or all off
- **Subjects:** Sun, Moon, Planets, Stars, Eclipses, and the ledger
- **Everybody point at the Sun:** lines from 16 cities, in Options
- **Guided views:** behind the question mark
- **Sharing:** the address holds the place, time and fixes
- **Updates:** checks for a newer version, like Earth and Sky. Nothing is loaded from other sites, so it works if one is down

## Where the first version's features went

| Before | Now |
| --- | --- |
| Personal dome | Bent light and Dome mirror, with the light's path drawn |
| Southern reflector | Dome mirror. Stars, from anywhere in the south, shows cities looking at one star |
| Spotlight or Observed beam | Shaped beam, off or on |
| Sight-line test | Everybody point at the Sun, in Options |
| Rahu | Shadow object |
| Parallax tab | Stars, then Year |
| Lamp size slider | Gone. Sizes are set for you |
| Choice of reflector star | Gone. It uses Sigma Octantis, the south star |

The first version is in the git history, before December 27, 2026.

## Decisions

| Decision | Why |
| --- | --- |
| All seven fixes on at first open | The app's job is to make the model work, then show the cost |
| Fixes in a strip, not a sheet | You have to see the sky while you flip them |
| Code copied from Earth and Sky, data shared | Earth and Sky stays free of anything flat |

## Known limits

- Only run in a simulated phone browser so far. The model view does more drawing work than Earth and Sky's, so watch for a warm phone or choppy playback.
- The Sun and Moon lamps are drawn much larger than their 37 miles, and gaps between them are enlarged during an eclipse.
- The curve of the light is one that fits. The model doesn't say what the curve should be.
- Star trails can show a thin gap for a moment while a fix is switching.
- Selenelion times, skylines, hills and coasts have the same limits as in Earth and Sky.
