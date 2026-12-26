# Earth and Sky status

Last updated December 26, 2026.

## Live now

- **Sun:** day path, midnight sun, polar night, analemma, Earth fixed, two what-ifs
- **Moon:** phases, tilted orbit, 24-hour Moon and finder, month view, correct face and tilt for the place
- **Eclipses:** solar, lunar and selenelion lists, both views, a good spot or your own place
- **Ground:** satellite color, real coast directions, generic skylines and hills
- **Lens:** level horizon by default, fisheye in the compass

## Next

1. **Phone feedback:** the Moon and eclipse release has only been run in a simulated phone browser.
2. **Stars:** star trails that stay live while the latitude slider moves, the axis extended to the celestial pole in Close-up, then the yearly star wobble in a magnified inset. Math is in `starwobble.html`, trails in `spinorbit.html`.
3. **Planets:** Mercury, Venus, Mars, Jupiter and Saturn. The sky pane has to follow the stars, not the horizon, or the backward loop never shows. Test with Mars, mid-January to early April 2027.
4. **Subject picker:** Sun, Moon and Eclipses already fill the top row on a small phone, so Stars and Planets need a new layout for it.

## Open test failure

`tests/check.py` reports one failure, "Leaving an eclipse goes home". It expects Los Angeles, but an earlier step in the same test moves to Sydney first. It looks like a mistake in the test, not the app. Not changed yet.

## Decisions

| Decision | Why |
| --- | --- |
| Two panes, always together | Comparing the motion with what you see is the point of the app |
| Always a globe, no flat Earth data or model | It isn't correct |
| Hypotheticals allowed if labeled | They are interesting, and they show what causes what |
| No tilt slider | Turned down. No tilt is an on or off switch |
| Level horizon by default, fisheye as a button | A wide lens tipped up made the horizon look warped |
| Sun and Moon enlarged by the same amount in an eclipse | Keeps the shape of the bite true |
| Hills and skyline left out of selenelions | Both horizons have to be clear to see it |
| Clean, uncluttered, great color | One thing per place, everything else in a sheet |

## Known limits

- Selenelion times are this app's own calculation. They assume a clear horizon and average air, so real weather can shift them by a minute or so.
- Earth is treated as a perfect sphere for the viewer's position. Solar eclipse coverage lands within about 1 percentage point of the library.
- Skylines and hills are stand-ins, not the real ones.
- Coast directions come from a map with about 20 km per pixel, so small bays and islands are missed.
