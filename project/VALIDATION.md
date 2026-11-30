**Convergence Table**
For a headless run of a controlled shot in level 1
┌─────────┬─────────┬───────┬─────────────────┬───────────────┬─────────────┐
│ (index) │ DT      │ steps │ x(0.25 s) [m]   │ error [m]     │ error ratio │
├─────────┼─────────┼───────┼─────────────────┼───────────────┼─────────────┤
│ 0       │ '1/60'  │ 15    │ '-15.684118023' │ '2.310863e-4' │ '4.007'     │
│ 1       │ '1/120' │ 30    │ '-15.683944604' │ '5.766787e-5' │ '4.046'     │
│ 2       │ '1/240' │ 60    │ '-15.683901188' │ '1.425142e-5' │ '4.200'     │
│ 3       │ '1/480' │ 120   │ '-15.683890330' │ '3.393438e-6' │ '—'         │
└─────────┴─────────┴───────┴─────────────────┴───────────────┴─────────────┘
Implied orders: [ '2.003', '2.016', '2.070' ]
Mean implied order: 2.030
Expected VelocityVerlet order: approximately 2.

**Conservation Results**
| \(index\) | integrator | dt | duration | steps | energyDriftPct | maxEnergyDriftPct | momentumDriftPct | angularMomentumDriftPct | E0 | Efinal | p0 | pFinal | L0 | Lfinal |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 'Velocity Verlet' | 0\.00417 | 60 | 14400 | 4\.31969e\-10 | 9\.95176e\-10 | 2\.69430e\-13 | 3\.55271e\-13 | \-0\.12 | \-0\.11999 | 0\.72111 | 0\.72111 | 1 | 1\.00000 |
| 1 | 'Euler\-Cromer' | 0\.00417| 60 | 14400 | 0\.000381 | 0\.000904 | 4\.40673e\-13 | 6\.92779e\-12 | \-0\.12 | \-0\.11999 | 0\.72111 | 0\.72111 | 1 | 0\.99999 |
Momentum: |Δp|/|p₀| = 2.6943e-13% (Velocity Verlet)
Angular momentum: max |ΔL/L₀| = 3.5527e-13% (Velocity Verlet)
Integrator energy-drift difference (max): 9.0422e-4 percentage points
Stress sweep: 6 maximum-pull launch directions per supplied level; 30 s each; dt=1/240 s; e=1; friction=0
Worst case: level02, pull (0, 8), max |ΔE/E₀|=0.015726% at t=28.267 s; collisions=19; peak speed=32.7488 (7200 steps)

**Limitations**
The model breaks down for incredibly high speeds (greater than 100/dt m/s) as the collision detection is not
continuous, ie, the ball can clip through the planets.
At low dt, bodies can overlap significantly before correction is applied, adding an undo amount of energy from
gravity.
Additionally, for extremely low speed collisions (vn<1e-6), the collision detection purposefully kills normal 
velocities in order to improve resting mechanics. This does have an effect on energy conservation, albeit not 
a significant one.