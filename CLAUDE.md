# Notes for Claude

Read this first, then README.md, then the STATUS.md and SPEC.md of the app you're working on.

## What this repo is

The hub for all the Earth Apps: live pages, work in progress, specs and decisions. If something matters for later, write it here. Don't leave it only in a chat.

- Live apps are the .html files at the top level, served by GitHub Pages. index.html is the launcher.
- Work in progress lives in work/, one folder per app.
- The repo is public. No personal details, passwords, keys or PINs, ever.

## Earth and Sky

earthandsky.html is built. Edit work/earth-and-sky/src/, not the built page. From work/earth-and-sky:

- python3 build.py makes dev.html to try
- python3 tests/check.py runs the checks
- python3 build.py ship updates the live page

Every other app is a single file that is its own source.

## What Jeremy wants

- Two views side by side: what happens in space, and what you see from where you are.
- Always based on a globe. No flat Earth data in Earth and Sky.
- Hypotheticals like "Earth fixed" are welcome when they're labeled.
- No tilt slider.
- Apple-level design: clean, beautiful color, not too much in one place.
- Plain, short words on screen.
- Say plainly when something isn't real, is estimated or is a stand-in.

## Working rules

- Run the checks before shipping. If one fails, find out why. Don't change a check just to make it pass.
- Report failures and anything untested. A simulated phone is not a real phone.
- Update STATUS.md with each release, and SPEC.md when the plan changes.
- Ask before deleting an app or changing how one works beyond what was asked.
