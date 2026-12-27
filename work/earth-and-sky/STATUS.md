# Earth and Sky status

Last updated December 26, 2026.

## Live now

- **Sun:** day path, midnight sun, polar night, analemma, Earth fixed, two what-ifs
- **Moon:** phases, tilted orbit, 24-hour Moon and finder, month view, correct face and tilt for the place
- **Eclipses:** solar, lunar and selenelion lists, past and future, with a jump to any year or date from 1900 to 2100, both views, a good spot or your own place
- **Ground:** satellite color, real coast directions, generic skylines and hills
- **Planets:** all seven, in a checklist with select all and deselect all, telescope view with real phase, tilt and size, and the yearly path with the backward loop
- **Stars:** live star trails of 1 to 24 hours, and yearly parallax and aberration for six stars
- **Missions:** 11 real flights and 9 satellites, each with a map, a chase view of the ship, a clear window view, a slider, start, pause and start over, and a list of stops under the date
- **Other worlds:** stand on the Moon or any planet, with its moons, Saturn's rings, sunrises, and the other planets
- **Finder:** in the compass, points you to Polaris, the Sun, the Moon or a planet
- **Lens:** natural by default (straight lines stay straight), wide and fisheye in the compass
- **Updates:** checks for a newer version on open and when you come back to it, plus Check for updates in Options
- **Picker:** the subject name at the top opens a list

## Next

1. **Rhea and Mimas:** two moons of Saturn still to add. NASA's site was limiting requests. Put their positions in `data/moon_points.py` and run `data/fit_moons.py`.
2. **Phone feedback:** everything here has only been run in a simulated phone browser.

## Decisions

| Decision | Why |
| --- | --- |
| Two panes, always together | Comparing the motion with what you see is the point of the app |
| Always a globe, no flat Earth data or model | It isn't correct |
| Hypotheticals allowed if labeled | They are interesting, and they show what causes what |
| No tilt slider | Turned down. No tilt is an on or off switch |
| Natural lens by default, wide and fisheye as buttons | Asked for a view with no distortion |
| Ride just behind and above the ship, with a button to hide it | Asked for a slightly third-person view |
| Planets never enlarged on a mission | Watching a dot turn into a planet is the whole point |
| Sun and Moon enlarged by the same amount in an eclipse | Keeps the shape of the bite true |
| Hills and skyline left out of selenelions | Both horizons have to be clear to see it |
| Clean, uncluttered, great color | One thing per place, everything else in a sheet |

## Known limits

- Selenelion times are this app's own calculation. They assume a clear horizon and average air, so real weather can shift them by a minute or so.
- Earth is treated as a perfect sphere for the viewer's position. Solar eclipse coverage lands within about 1 percentage point of the library.
- Flight paths land within about 500,000 km of NASA positions held back for testing, on trips of billions of km. Much closer than that near a planet.
- Flyby distances and times were typed in from published mission facts. Only the Voyager ones were checked against a NASA table this time.
- Europa Clipper's Earth flyby time (December 3, 2026) is accurate to the day, not the hour.
- Ships are simple models made of boxes, tubes and panels. They don't cast shadows on themselves. Apollo 11's nose follows its path, which the real one didn't.
- Planets are painted, not photographed. Only Earth and the Moon use real pictures, and the clouds are a sample.
- Moon positions for Mars, Saturn, Uranus and Neptune are orbits fitted to NASA positions for 2027. They match to about 1 degree then, and drift the further you go from it. Phobos drifts most.
- On missions, only Jupiter's four big moons are drawn.
- Skylines and hills are stand-ins, not the real ones.
- Coast directions come from a map with about 20 km per pixel, so small bays and islands are missed.
