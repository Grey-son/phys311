## 2026-11-22 — Reset Condition for Orbit and Escape
Planned: automatically reset the system when a body escapes or is in orbit.
Did: cut the feature.
Why: orbits are unlikely to occur due to the geometries of the levels and
    in the case of escape, the user can reset the level themselves.
## 2026-11-29 — Atmospheres
Planned: atmospheres with different amounts of drag for each planet
Did: cut the feature
Why: too little time, complicates what is an already enjoyable game,
    required changes to rendering, main loop, engine, level system,
    not sure drag would be obvious to the player