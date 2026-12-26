# Earth and Sky status

Last updated December 26, 2026.

## Live now

- **Sun:** day path, midnight sun, polar night, analemma, Earth fixed, two what-ifs
- **Moon:** phases, tilted orbit, 24-hour Moon and finder, month view, correct face and tilt for the place
- **Eclipses:** solar, lunar and selenelion lists, both views, a good spot or your own place
- **Ground:** satellite color, real coast directions, generic skylines and hills
- **Planets:** the five you can see, telescope view with real phase, tilt and size, and the yearly path with the backward loop
- **Stars:** live star trails of 1 to 24 hours, and yearly parallax and aberration for six stars
- **Finder:** in the compass, points you to Polaris, the Sun, the Moon or a planet
- **Lens:** natural by default (straight lines stay straight), wide and fisheye in the compass
- **Picker:** the subject name at the top opens a list

## Next

1. **Missions:** ride along on real flights, with a first-person view. In progress.
2. **Phone feedback:** everything here has only been run in a simulated phone browser.

## Open test failure

`tests/check.py` reports one failure, "Leaving an eclipse goes home". It expects Los Angeles, but an earlier step in the same test moves to Sydney first. It looks like a mistake in the test, not the app. Not changed yet.

## Decisions

| Decision | Why |
| --- | --- |
| Two panes, always together | Comparing the motion with what you see is the point of the app |
| Always a globe, no flat Earth data or model | It isn't correct |
| Hypotheticals allowed if labeled | They are interesting, and they show what causes what |
| No tilt slider | Turned down. No tilt is an on or off switch |
| Natural lens by default, wide and fisheye as buttons | Asked for a view with no distortion |
| Sun and Moon enlarged by the same amount in an eclipse | Keeps the shape of the bite true |
| Hills and skyline left out of selenelions | Both horizons have to be clear to see it |
| Clean, uncluttered, great color | One thing per place, everything else in a sheet |

## Known limits

- Selenelion times are this app's own calculation. They assume a clear horizon and average air, so real weather can shift them by a minute or so.
- Earth is treated as a perfect sphere for the viewer's position. Solar eclipse coverage lands within about 1 percentage point of the library.
- Skylines and hills are stand-ins, not the real ones.
- Coast directions come from a map with about 20 km per pixel, so small bays and islands are missed.
