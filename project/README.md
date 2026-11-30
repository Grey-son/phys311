# Orbital Golf — the same classic game but in space

You golf in a multitude of unique courses consisting of static planets with Newtonion
Gravity. A live hud shows par, stroke, velocity, gravity heading, and distance from flag.
Escape from scene and orbit, as well as exceeding shot time, adds a stroke to the counter
and resets the ball to the previous starting position.

## Live Link

[link](https://grey-son.github.io/phys311/)

## What it does

Orbital golf is a game which leverages a relatively thin engine to simulate a ball under
the combined gravity of many bodies, with collisions and surface friction. 
It currently has 5 levels, the former of each must be beaten to unlock the next and each 
level has 3 collectable stars. 
Code is split into 4 subfolders with control, rendering, level, and engine relevant code
each occupying one.
The main.js script is dependent on these subfolders, and contains the main loop, some
rendering (which should be moved into the rendering subfolder), as well as some game
logic type code.
The index.html file uses the style.css and main.js files to create the page and is
hosted on github at the above address.

## Physics

**Newtonion Gravity**
Ball moves under the net force of each planet,
for the one planet case, this looks like:
Fg = n*(GMm)/d^2
where n is the normalized direction of the ball to the planet, d is their distance,
G is the gravitational constant, and M and m are the masses of the planet and ball
respectively.

**Collisions**
Ball collides with planets via collision with restitution:
v' = v - ((1 + e)/(1/m+1/M))/m * vn
where e is the coefficient of restitution

**Friction**
Ball in contact with surface undergoes sliding friction:
F_s = u_K*N * vT
where u_K is the coefficient of friction, N is the normal force, and vT is the
tangential velocity of the ball to the surface

## Validation

**Integrator Comparison**
Comparison of the performance of velocity verlet vs euler-cromer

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

## Limitations

Currently there is no resting check for shots, so the game is incredibly easy to
exploit. Additionally, levels are repetitive and few, lacking in unique content.

## Architecture

No dependencies outside of box standard JS. Project Architecture outlined in 
"What it does" section.

## How to run locally

Project is contained entirely within orbital-golf.zip.
Download, Unzip, and Run index.html Locally!

## Credits

The engine comes from a modified version of an earlier project.
Much of the code is adapted from ChatGPT and Gemini suggestions.
While not ideal, my coding abilities were not enough to complete
this project unassisted, given the time constraint.
