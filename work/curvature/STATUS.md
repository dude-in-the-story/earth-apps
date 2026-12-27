# Curvature Calculator status

Last updated December 27, 2026.

## Live now

- **Real places:** Chicago (11 towers), Toronto (10), Catalina Island, Mount Canigou, each with real spots to stand
- **Set your own:** building, cargo ship, sailboat, lighthouse, wind turbine, mountain, person
- **Side view:** drag it to change the distance, drag yourself to change your height, stretched or true scale
- **Your view:** drag, pinch, tap a building, or see it with no zoom
- **The air in real units:** refractive index at the water and 100 ft up, and the temperature change behind it
- **Light bend:** a tile, so the bottom slider bends the light live, plus a sheet with the light path drawn over the real Earth, or the Earth flattened instead
- **Curved or flat**, metric, all the numbers, a link to share
- **Updates:** checks for a newer version, like the other apps

## Next

1. **Phone feedback:** this has only been run in a simulated phone browser.
2. **Idea, not agreed:** load your own photo and line it up with the prediction.

## Decisions

| Decision | Why |
| --- | --- |
| Two views, always together | The old page showed one at a time, so you never saw why |
| Same address, new name | Old links keep working, and the name now says what it is |
| Flat kept as a labeled what-if | The old app compared globe and flat, and it's the quickest way to see what the curve does |
| Air set to 0.17 | It gives the horizon distance navigators use, 1.17 x the square root of eye height in feet |
| The air bends the light, not the Earth | Jeremy's call, and it's what really happens. Flattening the Earth is kept as an option because calculators use it. Both give the same answer |
| The air never changes the side view's scale | It used to, so the building looked like it moved closer |
| Dropped: camera tilt, focal length, grid, sideways offset, custom Earth radius, pressure and temperature, unit converter | They were most of the clutter. Air is one setting now |

## Known limits

- Assumes open, calm water the whole way. Land, waves and haze aren't modeled.
- Air bending is one number for the whole path. Real air varies, and mirages aren't drawn.
- The flat what-if leaves the air out.
- The refractive index and temperature note assumes 15 C air at sea level pressure, and the same change per foot all the way up.
- Earth is treated as a sphere. That moves long distances by a fraction of a percent.
- The small buildings and the outlines of Catalina and Canigou are stand-ins. The named heights are real.
- Floors are counted as if they were all the same height.
