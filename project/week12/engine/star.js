import { Vec2 } from "./vec2.js";

export class Star {
    constructor({ pos = new Vec2(), radius = 0.55 } = {}) {
        this.pos = pos.clone();
        this.radius = radius;
        this.collected = false;
    }

    isTouchedBy(body) {
        return body.pos.sub(this.pos).length()
            <= body.radius + this.radius;
    }

    collectIfTouched(body) {
        if (this.collected || !this.isTouchedBy(body)) {
            return false;
        }

        this.collected = true;
        return true;
    }
}