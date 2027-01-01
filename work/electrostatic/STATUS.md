# Electrostatic — status

## 2026-12-31 · First release
- Standalone calculator added to the Earth Apps launcher.
- Implemented Newtonian gravity and signed electrostatics, numeric substitutions, energy equivalents, and responsive dark styling.
- Passed `node work/electrostatic/tests/check.js`: equations, polarity, energy, source/target modes, zero-field validation, reset and recovery.
- Browser checks are provided in `work/electrostatic/tests/check.py` (requires Python Playwright and a functioning Chromium; set CHROMIUM_PATH if needed). Attempted locally; installed Chromium wrapper lacks its browser binary, so browser layout and actual-device rendering not verified in this environment.
