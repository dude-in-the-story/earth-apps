# Earth and Sky status

Last updated December 26, 2026.

## Live now

- **Sun:** day path, midnight sun, polar night, analemma, Earth fixed, two what-ifs
- **Moon:** phases, tilted orbit, 24-hour Moon and finder, month view, correct face and tilt for the place
- **Eclipses:** solar, lunar and selenelion lists, both views, a good spot or your own place
- **Ground:** satellite color, real coast directions, generic skylines and hills
- **Planets:** the five you can see, telescope view with real phase, tilt and size, and the yearly path with the backward loop
- **Stars:** live star trails of 1 to 24 hours, and yearly parallax and aberration for six stars
- **Missions:** 11 real flights and 9 satellites, each with a map and a view from on board, a slider, and a button that flies to the next stop in 5 seconds
- **Finder:** in the compass, points you to Polaris, the Sun, the Moon or a planet
- **Lens:** natural by default (straight lines stay straight), wide and fisheye in the compass
- **Picker:** the subject name at the top opens a list

## Next

1. **Phone feedback:** everything here has only been run in a simulated phone browser.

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
| Nothing enlarged out a spacecraft window | Watching a dot turn into a planet is the whole point |
| Sun and Moon enlarged by the same amount in an eclipse | Keeps the shape of the bite true |
| Hills and skyline left out of selenelions | Both horizons have to be clear to see it |
| Clean, uncluttered, great color | One thing per place, everything else in a sheet |

## Known limits

- Selenelion times are this app's own calculation. They assume a clear horizon and average air, so real weather can shift them by a minute or so.
- Earth is treated as a perfect sphere for the viewer's position. Solar eclipse coverage lands within about 1 percentage point of the library.
- Flight paths land within about 500,000 km of NASA positions held back for testing, on trips of billions of km. Much closer than that near a planet.
- Flyby distances and times were typed in from published mission facts. Only the Voyager ones were checked against a NASA table this time.
- Europa Clipper's Earth flyby time (December 3, 2026) is accurate to the day, not the hour.
- Planets are painted, not photographed. Only Earth and the Moon use real pictures, and the clouds are a sample.
- Saturn's, Uranus's and Neptune's moons aren't drawn. Jupiter's four big ones are.
- Skylines and hills are stand-ins, not the real ones.
- Coast directions come from a map with about 20 km per pixel, so small bays and islands are missed.
