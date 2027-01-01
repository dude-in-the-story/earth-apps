# Electrostatic — specification

Compare Newtonian gravity and the hypothetical electrostatic force needed to reproduce it. The live app is the self-contained root file `electrostatic.html`.

- Inputs: object mass, planet mass, planet radius, altitude, Newtonian or custom target acceleration, measured signed electric field or idealized signed planet charge.
- Walkthrough: Newton's law, numeric gravitational force, Coulomb's law, equivalent spherical planet charge, shared inverse-square cancellation (when using Newton's target), final numeric object charge. Use signed field for downward direction.
- Results: force, charge per kg, electron imbalance, ideal isolated conducting sphere energy/potential/surface field and nominal air-breakdown comparison.
- Energy analogies: 1 kW household and 1 MW 1,000-home aggregate, explicitly energy-equivalent durations rather than power output; constant-force fall work separately.
- Label local measured field vs inferred spherical charge, Newtonian approximation, and hypothetical assumptions. Field defaults to 100 V/m; no fixed field at altitude is claimed.
- Design: dark, glassy, mint/gold/blue semantic palette, responsive scrolling, launcher back link, reset, readable formula substitutions.
- No external dependencies or personal data.
