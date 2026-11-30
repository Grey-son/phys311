import level from "./week12/levels/level01.js";
import { Vec2 } from "./week12/engine/vec2.js";
import { Body } from "./week12/engine/body.js";
import { World } from "./week12/engine/world.js";
import { VelocityVerlet } from "./week12/engine/verlet.js";
import {
    NewtonianGravity,
    SlingshotForce
} from "./week12/engine/forces.js";

const STUDY_DTS = [
    1 / 60,
    1 / 120,
    1 / 240,
    1 / 480
];

const REFERENCE_DT = 1 / 1920;
const END_TIME = 0.25;

const SCRIPTED_PULL = new Vec2(-2.5, -2.5);

function buildScene() {
    const world = new World(VelocityVerlet);

    // Build the level's massive bodies.
    for (const data of level.bodies) {
        world.add(new Body({
            ...data,
            pos: new Vec2(...data.pos)
        }));
    }

    // Create projectile.
    const projectile = new Body({
        ...level.projectile,
        pos: new Vec2(...level.projectile.pos),
        vel: new Vec2(...level.projectile.vel)
    });

    world.add(projectile);

    // Gravity.
    world.addForce(new NewtonianGravity(
        level.physics.G,
        level.physics.softening
    ));

    // Apply the same scripted slingshot impulse
    // for every timestep.
    const sling = new SlingshotForce({
        ...level.slingshot
    });

    projectile.vel.addScaled(
        projectile.invMass,
        sling.impulseForPull(SCRIPTED_PULL)
    );

    world.primeAccelerations();

    return { world, projectile };
}

function run(dt) {
    const { world, projectile } = buildScene();

    const steps = Math.round(END_TIME / dt);

    if (Math.abs(steps * dt - END_TIME) > 1e-12) {
        throw new Error("Timestep does not divide end time.");
    }

    for (let i = 0; i < steps; i++) {
        world.step(dt);
    }

    return {
        dt,
        steps,
        time: world.time,
        x: projectile.pos.x,
        y: projectile.pos.y
    };
}

function main() {
    // Four requested study timesteps.
    const study = STUDY_DTS.map(run);

    // Finer independent reference solution.
    const reference = run(REFERENCE_DT);
    const referenceX = reference.x;

    const rows = study.map((result, index) => {
        const error = Math.abs(
            result.x - referenceX
        );

        const next = study[index + 1];

        const nextError = next
            ? Math.abs(next.x - referenceX)
            : null;

        return {
            DT: `1/${Math.round(1 / result.dt)}`,
            steps: result.steps,
            "x(0.25 s) [m]": result.x.toFixed(9),
            "error [m]": error.toExponential(6),
            "error ratio": nextError === null
                ? "—"
                : (error / nextError).toFixed(3)
        };
    });

    console.log("Headless convergence study");
    console.log("Integrator: VelocityVerlet");
    console.log("Observable: projectile x-position");
    console.log(`End time: ${END_TIME} s`);
    console.log(
        `Reference DT: 1/${Math.round(1 / REFERENCE_DT)}`
    );
    console.log(
        `Reference x: ${referenceX.toFixed(12)} m`
    );

    console.table(rows);

    const ratios = rows
        .slice(0, -1)
        .map(row => Number(row["error ratio"]));

    const orders = ratios.map(
        ratio => Math.log2(ratio)
    );

    const meanOrder = orders.reduce(
        (sum, value) => sum + value, 0
    ) / orders.length;

    console.log(
        "Implied orders:",
        orders.map(x => x.toFixed(3))
    );

    console.log(
        `Mean implied order: ${meanOrder.toFixed(3)}`
    );

    console.log(
        "Expected VelocityVerlet order: approximately 2."
    );
}

main();