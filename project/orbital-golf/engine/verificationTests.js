// B2 — Conservation verification suite
import { Vec2 } from "./vec2.js";
import { Body } from "./body.js";
import { World } from "./world.js";
import { VelocityVerlet } from "./verlet.js";
import { NewtonianGravity, SlingshotForce, SlidingFriction } from "./forces.js";
import { BodyCollisions } from "./collisions.js";

// Euler-Cromer integrator for comparison with Velocity Verlet.
class EulerCromer {
    static step(world, dt) {
        for (const b of world.bodies) {
            if (b.fixed) continue;
            b.vel.addScaled(dt, b.acc);
            b.pos.addScaled(dt, b.vel);
        }

        world.clearForces();
        world.applyForces();

        for (const b of world.bodies) {
            if (b.fixed) continue;
            b.acc.set(b.force.x * b.invMass,b.force.y * b.invMass);
        }
    }
}

// Angular momentum about the origin.
function angularMomentum(world) {
    return world.bodies.reduce(
        (sum, b) =>
            sum + b.mass * (b.pos.x * b.vel.y - b.pos.y * b.vel.x),
        0
    );
}

// Total linear momentum vector.
function momentumVector(world) {
    return world.bodies.reduce(
        (p, b) => p.addScaled(b.mass, b.vel),
        new Vec2()
    );
}

function relError(value, initial) {
    return Math.abs(value - initial) / Math.max(Math.abs(initial), 1e-30);
}

// Construct a level with conservative collision parameters.
function buildLevelWorld(level, Integrator = VelocityVerlet) {
    const world = new World(Integrator);

    for (const data of level.bodies) {
        world.add(new Body({
            ...data,
            pos: new Vec2(...data.pos),
            vel: new Vec2(...(data.vel ?? [0, 0])),
            uK: 0
        }));
    }

    const projectile = new Body({
        ...level.projectile,
        pos: new Vec2(...level.projectile.pos),
        vel: new Vec2(...level.projectile.vel),
        uK: 0
    });

    world.add(projectile);
    world.addForce(new NewtonianGravity(level.physics.G, level.physics.softening));
    world.addForce(new SlidingFriction());
    const collisions = new BodyCollisions(1, 0);
    world.addConstraint(collisions);

    world.primeAccelerations();

    return { world, projectile, collisions };
}

// Apply a scripted slingshot impulse.
function applyScriptedShot(
    level,
    projectile,
    pull = new Vec2(-2.5, -2.5)
) {
    const sling = new SlingshotForce({
        ...level.slingshot
    });

    projectile.vel.addScaled(
        projectile.invMass,
        sling.impulseForPull(pull)
    );
}

// Run a level for a fixed duration and measure energy drift.
function runEnergy(
    level,
    {
        dt = 1 / 240,
        duration = 30,
        pull = new Vec2(-2.5, -2.5)
    } = {}
) {
    const { world, projectile, collisions } =
        buildLevelWorld(level);

    applyScriptedShot(level, projectile, pull);

    const E0 = world.totalEnergy();

    let maxAbsRel = 0;
    let maxAt = 0;
    let collisionEvents = 0;
    let maxSpeed = projectile.vel.length();

    const steps = Math.round(duration / dt);

    for (let i = 0; i < steps; i++) {
        world.step(dt);

        collisionEvents += collisions.count;

        maxSpeed = Math.max(
            maxSpeed,
            projectile.vel.length()
        );

        const drift = relError(
            world.totalEnergy(),
            E0
        );

        if (drift > maxAbsRel) {
            maxAbsRel = drift;
            maxAt = world.time;
        }
    }

    const finalE = world.totalEnergy();

    return {
        level: level.id,
        integrator: "VelocityVerlet",
        dt,
        duration,
        steps,
        E0,
        finalE,
        finalRelPct: relError(finalE, E0) * 100,
        maxRelPct: maxAbsRel * 100,
        maxAt,
        collisionEvents,
        maxSpeed
    };
}

// Isolated two-body circular orbit with nonzero
// center-of-mass momentum.
function buildIsolatedOrbit(Integrator) {
    const G = 1;
    const m = 1;
    const radius = 1;

    const omega = Math.sqrt(2 * m * G / 8);
    const comV = new Vec2(0.3, -0.2);

    const world = new World(Integrator);

    world.add(new Body({
        mass: m,
        pos: new Vec2(-radius, 0),
        vel: comV.add(new Vec2(0, -omega)),
        radius: 0.01
    }));

    world.add(new Body({
        mass: m,
        pos: new Vec2(radius, 0),
        vel: comV.add(new Vec2(0, omega)),
        radius: 0.01
    }));

    world.addForce(new NewtonianGravity(G, 0));

    world.primeAccelerations();

    return world;
}

// Measure energy, linear momentum, and angular momentum.
function runIsolated(
    Integrator,
    name,
    dt = 1 / 240,
    duration = 60
) {
    const world = buildIsolatedOrbit(Integrator);

    const E0 = world.totalEnergy();
    const p0 = momentumVector(world);
    const p0mag = p0.length();
    const L0 = angularMomentum(world);

    let maxEnergy = 0;
    let maxAngular = 0;

    const steps = Math.round(duration / dt);

    for (let i = 0; i < steps; i++) {
        world.step(dt);

        maxEnergy = Math.max(
            maxEnergy,
            relError(world.totalEnergy(), E0)
        );

        maxAngular = Math.max(
            maxAngular,
            relError(angularMomentum(world), L0)
        );
    }

    const p1 = momentumVector(world);

    return {
        integrator: name,
        dt,
        duration,
        steps,

        energyDriftPct:
            relError(world.totalEnergy(), E0) * 100,

        maxEnergyDriftPct:
            maxEnergy * 100,

        momentumDriftPct:
            p1.sub(p0).length() / p0mag * 100,

        angularMomentumDriftPct:
            relError(angularMomentum(world), L0) * 100,

        E0,
        Efinal: world.totalEnergy(),
        p0: p0mag,
        pFinal: p1.length(),
        L0,
        Lfinal: angularMomentum(world)
    };
}

// Test multiple high-energy launch directions
// on all supplied levels.
function runStressSweep(levels) {
    const pulls = [
        new Vec2(-8, 0),
        new Vec2(8, 0),
        new Vec2(0, -8),
        new Vec2(0, 8),
        new Vec2(-8, -8),
        new Vec2(8, 8)
    ];

    const rows = [];

    for (const level of levels) {
        for (const pull of pulls) {
            const r = runEnergy(level, {
                dt: 1 / 240,
                duration: 30,
                pull
            });

            rows.push({
                ...r,
                launch: `(${pull.x}, ${pull.y})`
            });
        }
    }

    rows.sort(
        (a, b) => b.maxRelPct - a.maxRelPct
    );

    return rows;
}

// B2.1 — Long-run conservative energy test.
export function runTest1Conservative(
    level,
    dt = 1 / 240
) {
    const r = runEnergy(level, {
        dt,
        duration: 30
    });

    console.group("B2.1 — Conservative level energy");

    console.table([r]);

    console.log(
        `Maximum |ΔE/E₀| = ${r.maxRelPct.toFixed(6)}% ` +
        `at t=${r.maxAt.toFixed(3)} s; ` +
        `${r.steps} steps; Velocity Verlet; ` +
        `dt=1/${Math.round(1 / dt)} s`
    );

    console.groupEnd();

    return r;
}

// Existing key 2 test: timestep comparison.
export function runTest2Convergence(level) {
    const dts = [
        1 / 60,
        1 / 120,
        1 / 240,
        1 / 480
    ];

    const rows = dts.map(dt =>
        runEnergy(level, {
            dt,
            duration: 10
        })
    );

    console.group("Timestep comparison (energy drift)");
    console.table(rows);
    console.groupEnd();

    return rows;
}

// B2 — Full conservation suite.
export function runTest3Conservation(levels) {
    const duration = 60;
    const dt = 1 / 240;

    // Same initial conditions, timestep, and duration.
    const verlet = runIsolated(
        VelocityVerlet,
        "Velocity Verlet",
        dt,
        duration
    );

    const euler = runIsolated(
        EulerCromer,
        "Euler-Cromer",
        dt,
        duration
    );

    // Stress test all levels.
    const stresses = runStressSweep(levels);

    stresses.sort(
        (a, b) => b.maxRelPct - a.maxRelPct
    );

    const worst = stresses[0];

    console.group("=== B2 — Conservation results ===");

    console.log(
        "Isolated two-body orbit: 60 s, " +
        "dt=1/240 s, 14,400 steps"
    );

    console.table([verlet, euler]);

    console.log(
        `Momentum: |Δp|/|p₀| = ` +
        `${verlet.momentumDriftPct.toExponential(4)}% ` +
        "(Velocity Verlet)"
    );

    console.log(
        `Angular momentum: max |ΔL/L₀| = ` +
        `${verlet.angularMomentumDriftPct.toExponential(4)}% ` +
        "(Velocity Verlet)"
    );

    console.log(
        `Integrator energy-drift difference (max): ` +
        `${(
            euler.maxEnergyDriftPct -
            verlet.maxEnergyDriftPct
        ).toExponential(4)} percentage points`
    );

    console.log(
        "Stress sweep: 6 maximum-pull launch directions " +
        "per supplied level; 30 s each; dt=1/240 s; " +
        "e=1; friction=0"
    );

    console.table(stresses);

    console.log(
        `Worst case: ${worst.level}, pull ${worst.launch}, ` +
        `max |ΔE/E₀|=${worst.maxRelPct.toFixed(6)}% ` +
        `at t=${worst.maxAt.toFixed(3)} s; ` +
        `collisions=${worst.collisionEvents}; ` +
        `peak speed=${worst.maxSpeed.toFixed(4)} ` +
        `(${worst.steps} steps)`
    );

    console.groupEnd();

    return {
        verlet,
        euler,
        stress: stresses,
        worst
    };
}

// Keyboard bindings:
// 1 = conservative energy test
// 2 = timestep comparison
// 3 or T = full B2 suite
export function attachVerificationTests(
    getCurrentLevel,
    getLevels = () => [getCurrentLevel()]
) {
    function onKeyDown(event) {
        const level = getCurrentLevel();

        if (!level || event.repeat) return;

        if (event.key === "1") {
            runTest1Conservative(level);
        } else if (event.key === "2") {
            runTest2Convergence(level);
        } else if (
            event.key === "3" ||
            event.key.toLowerCase() === "t"
        ) {
            runTest3Conservation(
                getLevels().filter(Boolean)
            );
        }
    }

    window.addEventListener("keydown", onKeyDown);

    console.info(
        "[Verification Tests Ready] Press 1 (level energy), " +
        "2 (timestep comparison), or 3/T (full B2 suite)."
    );

    return () =>
        window.removeEventListener("keydown", onKeyDown);
}