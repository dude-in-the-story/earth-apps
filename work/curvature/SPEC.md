# Curvature Calculator spec

Answers one question: that thing across the water, how much of it should I be able to see?

## The screen

Two views share one scene, laid out like Earth and Sky.

- **From the side:** you, your horizon, the curve and the thing. The white line is the lowest light that reaches you, bent by the air over a real-size curve. Pink dashes show the straight path it would take with no air. Everything under it past the horizon is hidden.
- **What you see:** the view from shore, with the visible and hidden parts measured right on the picture. The hidden part shows through the water as a dashed outline.
- **The answer is a sentence:** "67% of Willis Tower shows. About 35 of its 108 floors are behind the curve."
- **Four numbers, one slider:** distance, your eyes, its height, light bend. Tap one and the slider moves it. Tap it again to type it or pick a spot.
- **The slider shows the answer too:** yellow is how much would show at each point, blue is how much would be hidden.
- **Everything else is in a sheet:** air, units, the full table of numbers, and an explanation written for the current scene.

## Colors with one job

Yellow #FFC65C is what shows. Blue-green #5FE0E6 is what the curve hides. Pink #FF5D8F is you.

## Rules

- Real globe math by default. Flat is a what-if and is always labeled.
- Say when a view is stretched, and by how much. True scale is one tap away.
- Don't hide the uncertainty. Air changes the answer, so show the range.
- Plain words. No "refraction coefficient" on screen.
