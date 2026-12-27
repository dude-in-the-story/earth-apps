# Globe vs. Gleason status

Last updated December 27, 2026.

## Live now

A rebuild of the first Globe vs. Gleason, on the Earth Apps design.

- **Two maps:** satellite globe on top, Gleason map below, with a divider to resize them and a button to fill the screen with either one
- **Morph:** from the dock slider, the play button, or the Two maps / Morph switch
- **Routes:** add by city, airport code or a typed point. Four to try, 16 real emergency diversions, or your own diversion
- **Numbers:** globe, flight time, Gleason, straight line, plus every number and the nonstop flights on file in a sheet
- **Color matched:** yellow route on both maps, teal straight line on the Gleason map, same colors on their numbers
- **Explain:** behind the question mark, with how much the map stretches east to west at each latitude
- **Sharing:** the address holds the routes, so a link opens the same thing
- **Updates:** checks for a newer version, like the other apps. Nothing is loaded from other sites

## Where the first version's features went

| Before | Now |
| --- | --- |
| Route cards above the maps | The route button at the top, and the dock numbers |
| Maps and Morph buttons | Two maps / Morph switch, and the slider |
| km and mi buttons | Metric switch in Options |
| Light and dark themes | One dark look, like the other apps |
| Plain land and sea colors | The satellite Earth from Earth and Sky |
| Reset zoom button | Shows up on a map once you've zoomed. Double tap works too |
| Add sheet with two tabs | Route button, then Add a route or Emergency landings |

The first version is in the git history, before December 27, 2026.

## Decisions

| Decision | Why |
| --- | --- |
| No sentences over the maps | Jeremy's call. They covered the routes, and the numbers are in the dock |
| Line colors match the dock numbers | Jeremy's call. You can see which distance is which line |
| Globe on top, Gleason below, at every size but a phone on its side | Jeremy likes it that way |
| Kept the address flight-paths.html | Old links keep working |
| Data carried over as is | The airports, cities and flights were already right |
| Earth picture shared with Earth and Sky | Same look, and one copy to keep up to date |

## Known limits

- Only run in a simulated phone browser so far, not on a real phone.
- Earth is treated as a perfect sphere, which is off by under half a percent.
- Flight time is the globe distance at 800 to 950 km/h, plus 45 minutes. Not a schedule.
- The list of flight numbers is from standing data and may be out of date.
- Diversion turn points are rough, so their flown distances are estimates.
