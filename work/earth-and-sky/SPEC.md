# Earth and Sky spec

Progress and next steps are in [STATUS.md](STATUS.md).

Earth and Sky shows what is happening in space beside what you see from the ground, on the same date, at the same moment, from the same place.

## Design

The sky is the palette. The controls take their color from the sky being shown, so the whole app turns gold at sunset and near black at night.

- **One time strip:** its color is the day’s real sky, dark to dawn to blue to dusk. In Year it runs through the months.
- **Five colors with fixed jobs:** ink #060812 for space, amber #FFC857 for the Sun, ember #FF8A4C for a low Sun, pink #FF5D8F for you, ice #CFE3FF for orbits.
- **Type:** the phone’s own system font, large, with steady-width numbers.
- **One thing per place:** the place name sits in the sky, the time sits by Play, and everything else opens in a sheet.

## The screen

Two panes share one clock and one place. The space pane shows how things move, and the sky pane shows what that looks like from where you stand.

In landscape or on a computer, space is on the left and your sky is on the right. On an upright phone, space is on top. The subject picker sits above, and date, play and the time strip sit below.

- **Divider:** drag it to resize. Tap the full-screen button on either pane to fill the screen, and tap again to come back.
- **Matching marks:** a line runs from you to the object in space, and the object has the same color in your sky. If it is below your horizon, the line goes dashed and the sky pane says so.
- **Looking around:** drag and pinch work inside each pane. The page itself never zooms.
- **First open:** Sun, Close-up, Los Angeles, right now, paused.
- **After that:** it reopens where you left off, and the link holds the subject, place and time so a view can be shared.

## What you can watch

There are four subjects, plus eclipses and missions. The name at the top opens the list. Changing the subject keeps the date, the place and the space view.

| Watching | Orbit | Close-up | Your sky |
| --- | --- | --- | --- |
| Sun | Earth going around the Sun, axis always pointing the same way | Earth spinning, day side and night side, your latitude circled | The Sun’s path today, midnight sun, polar night, analemma |
| Moon | Earth and Moon going around the Sun | The Moon’s tilted orbit around Earth | The Moon’s path today, its phase, 24-hour Moon |
| Planets | Earth and the chosen planet on their orbits | The chosen planet and which side is lit | The planet among the stars, including when it appears to back up |
| Stars | Earth’s orbit, with a line to the chosen star | Earth spinning, axis extended to the celestial pole | Star trails, plus the yearly star wobble in a magnified inset |

Planets means all seven besides Earth. The list is a checklist: any mix, Select all, Deselect all, or Only for one at a time. With several on:

- **Orbit** shows every orbit. If the farthest is more than 6 times the nearest, distances are squeezed so the inner planets stay readable.
- **Close-up** gives each planet its own telescope view, each zoomed to fit. Tap one to see it alone.
- **Your sky** shows every path, and names the planets that are up but out of view at the edge you'd turn toward.
- **Year** gives each planet's path among the stars its own box.

### Missions

Ride along on a real flight. The top pane is a map and the bottom pane is the view out the window.

- **Flights:** Apollo 11, Artemis II, Parker Solar Probe, MESSENGER, Perseverance, Europa Clipper, Juno, Cassini, Voyager 1 and 2, New Horizons
- **In orbit:** Space Station, GPS, a weather satellite, Webb, SOHO, and orbiters at the Moon, Mars, Jupiter and Saturn
- **Map:** Whole trip shows the Sun and planet orbits. Nearby shows the closest planet or moon to scale, with the path bending around it.
- **Your ship:** you ride just behind and above it. It is a simple 3D model, lit from where the Sun really is, dark in a planet's shadow, and pointing the way the real one does (dish at Earth, shield at the Sun). Dragging swings you around it. The rocket button hides it for a clear view out the window, and zooming in fades it out.
- **Beyond the ship:** everything at its true size and distance, never enlarged. Auto looks at the next stop, keeps the planet in frame through the closest point, then turns to the next one. Ahead, Behind, Sun and Earth are in the compass. Drag to look around, pinch to zoom.
- **Moving through it:** slide, or tap the yellow button. It only ever says Start, Pause or Start over. The round button starts over at any time. Tap the date to fly to any stop in 5 seconds. The trip runs in 5 seconds, 30 seconds or 2 minutes, or at 1 day, 1 hour, 1 minute or 1 second per second. The button says it short: 30s trip, 1s = 1 day, Real time.
- **Slider:** gives more room to the hours near a planet, so a flyby isn't over in a blink

Paths come from NASA/JPL Horizons positions, joined with two-body gravity. Close to a planet the path is the actual flyby curve, using the real distance and time. Say so plainly where something isn't real: Apollo 11 is rebuilt from its timeline, Europa Clipper after today is the plan, and satellites in orbit have the right orbit but not a live position.

### Other worlds

Stand on the Moon or any planet and look up. It opens from the list, or by searching for the world where you'd pick a place.

- **Your sky:** the Sun, that world's moons, every other planet and the stars, where they'd really be. Saturn's rings arch over the sky. Moons in their planet's shadow go dark.
- **Space:** Moons shows their orbits, spaced out to fit. Close-up shows the globe and where you're standing.
- **Time:** the slider is one local day, noon to noon, whatever that lasts there. Play speeds along at one local day every 12 seconds.
- **Finding things:** the compass lists that world's moons, the Sun and the planets. Moons that are up but out of view are named at the edge.
- **Size:** the Sun and moons are drawn 6 times bigger, all by the same amount, and shrink to true size as you zoom in.
- **Made up, and says so:** the ground, clouds and sky colors. Venus is seen from above its clouds, because nothing is visible from under them. The gas giants have no ground, so you float at the cloud tops.

Moons: Phobos and Deimos; Io, Europa, Ganymede and Callisto; Enceladus, Tethys, Dione, Titan and Iapetus; Miranda, Ariel, Umbriel, Titania and Oberon; Triton.

### Eclipses

Eclipses opens a list to pick from: solar, lunar and selenelion. Each row says what you would see from your own place. Coming up lists the next 8 years and grows. Past 100 years goes back a decade at a time, newest first. Type a year, or pick a date from the calendar, to jump anywhere from 1900 to 2100.

- **Picking one** goes to a good spot to see it, with one tap to use your own place instead. The time strip then covers just the eclipse.
- **Solar:** the space view shows the Moon’s shadow crossing the globe and the track of the deepest eclipse. The sky shows the bite, the ring or the corona.
- **Lunar:** the space view shows the Moon crossing Earth’s shadow. The sky shows it darken and turn copper.
- **Selenelion:** the eclipsed Moon and the Sun both above the horizon. The app finds the minutes and the place, and explains how bent light makes it possible.
- **Sizes:** the Sun and Moon are enlarged by the same amount during a solar eclipse, so the shape of the bite is right.

### The ground

The ground takes its color from satellite imagery of the place, with water in the directions where there is water. Cities get a generic skyline, and hills are stand-ins. Rise and set times assume a clear horizon.

## Controls and time

Only these stay on screen. Everything else goes behind one More button.

- **Space view:** Orbit or Close-up
- **Where:** the place name opens a sheet with search, cities and a latitude slider. Tapping the globe also works.
- **When:** the time strip, plus the date, which opens a sheet with exact date, time, equinoxes, solstices and Now
- **Play:** play or pause, speed, and Day or Year
- **Facing:** the compass in the sky pane opens N, E, S, W, Up and Auto, the lens (Natural, Wide or Fisheye), and the finder for Polaris, the Sun, the Moon and the planets. Natural is the default and keeps straight lines straight.
- **Explain:** the question mark says why the sky looks the way it does right now, and offers three guided views

### Play has two modes

- **Day:** time runs continuously, about 12 seconds per day at 1×. Use it for sunrise to sunset, midnight sun and star trails.
- **Year:** each step jumps exactly one day, about 12 seconds per year at 1×. Use it for the analemma and the planets. For the Moon it covers one month, new Moon to new Moon. Without it, a year of play strobes through 365 nights.

### Nothing resets

Trails and paths are calculated from the current date, place and settings, not recorded as time plays. Changing any control redraws them immediately. Star trails in Spin & Orbit already work this way.

### Behind More

- Earth fixed: the same motion seen from a camera that rides and turns with the globe, off by default
- What if: no tilt, or a perfectly round orbit, as on or off switches. No tilt slider.
- Stars in daylight
- How real is this: what is exact, what is drawn larger than life, and where the data comes from

## Accuracy rules

Everything is based on a globe, and no flat Earth data or model is used anywhere. The app opens on reality. Hypotheticals are welcome, as long as they start from the real globe, change one named thing and are labeled while on.

Both panes draw from the same calculated positions, so they cannot disagree.

- **Positions:** Astronomy Engine 2.1.19, the library Midnight Moon and Star Wobble already use, for the Sun, Moon and planets on the exact date.
- **Date range:** 1900 to 2100.
- **Horizon:** sunrise, sunset and “up all day” use the upper edge of the disc and include the atmosphere bending light, as almanacs do.
- **Stars:** real stars at their real positions and brightness, about 3,200 of them. No filler stars.
- **Earth’s map:** NASA satellite imagery, with city lights on the night side.
- **Sizes and distances:** the space pane is compressed to fit a screen and says so. Angles, directions and timing are real.
- **Star wobble:** magnified in its inset, with the true size printed beside it.

### Hypotheticals

- **Earth fixed** changes the camera, not the physics. Your sky looks exactly the same with it on or off.
- **What if** changes the physics, so your sky changes too. The screen says “What if” the whole time, and one tap returns to reality.
- **The math:** Astronomy Engine only knows the real Earth, so what-ifs use Spin & Orbit’s simpler orbit math on the same globe.

### Checks before release

| Check | Expected |
| --- | --- |
| Los Angeles, Dec 21, Sun at its highest | About 32.5° up, due south |
| McMurdo, Dec 21 | Sun up all 24 hours |
| North Pole, Dec 21 | Sun down all 24 hours |
| 75°N, Sep 29, 2026 | Moon up all day, matching Midnight Moon |
| Los Angeles, facing north | Polaris within 1° of 34° up |
| Mars, mid-January to early April 2027 | Backs up against the stars, most opposite the Sun around Feb 19 or 20 |
| Proxima Centauri wobble | Parallax 0.77″, aberration about 20.5″ |

## What comes from each app

Spin & Orbit is the starting point, since it already has both panes, the Orbit and Close-up toggle and live star trails.

| App | What Earth and Sky takes | What stays behind |
| --- | --- | --- |
| Spin & Orbit | Two panes, space view toggle, places list, analemma, star trails, Earth fixed, the tilt and orbit switches | Three separate modes, random stars, rough continents |
| Season Sky | Solstice and equinox shortcuts, tap the globe to pick a place, plain-English summary | Its own Sun and Moon math |
| Midnight Moon | Moon orbit view, 24-hour Moon and Sun finder, almanac horizon rule | The dense control panel |
| Orrery | Planet orbits and the look of the planets | Moons of other planets, comets, asteroid belts |
| Star Wobble | Star list, parallax and aberration math, magnified patch, test stars (labeled as made up) | The three separate plates |

Flerf, Globe vs. Gleason and Hull Down are not part of this app.

### How it is built

- **File:** one self-contained page, `earthandsky.html`, like the other apps.
- **Drawing:** WebGL 2 for the globe, sky and stars, with lines and labels on top. No 3D library to load.
- **Library and data:** Astronomy Engine, stars and Earth images are inside the file, so the app keeps working if an outside library host is down.
- **Look:** see Design, with the same top buffer for the phone status bar.

## Build order

The Sun comes first because it exercises both panes, both space views and both Play modes.

1. **Frame and Sun:** layout, shared clock, places, both Play modes, midnight sun and analemma. Try it on a phone before going further.
2. **Moon:** tilted orbit, phases, 24-hour Moon and the finder.
3. **Stars:** star trails, then the wobble inset.
4. **Planets:** orbits and backing up. The sky pane follows the stars here, not the horizon, because that is the only way the backward loop shows.

5. **Eclipses**, then **Missions**.

All five are live. Each step is a working app. The launcher card goes live with step 1 and lists only what works.

### Launcher

Earth and Sky is the first card. The existing eight stay below it, unchanged.

> **Earth and Sky:** See how Earth and the Moon move in space next to what that looks like from the ground. The Sun, the Moon and every eclipse, any date, any place.

### Done means

- Every check in the accuracy table passes.
- The app always runs the newest version. It checks each time it opens or comes back to the front, and updates itself. If you're in the middle of something, it asks first. Options also has Check for updates.
- Changing the subject, place, view or speed never resets the date or stops play.
- Both panes and Play fit on an upright phone without scrolling.
- Motion stays smooth on a real phone.

## Open questions

- [ ] Should the launcher card wait until all four subjects work?

Assumed no: it goes live with the Sun.

- [x] Should the older apps come off the launcher once Earth and Sky covers them? Yes, on December 27, 2026. The files stay.

Assumed no: all eight stay.
