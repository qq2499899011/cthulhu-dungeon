import { ENEMIES } from '../entities/enemy.js';

export class EncounterSystem {
    constructor() {
        this.baseRate = 0.12;
        this.stepsSinceLastEncounter = 0;
    }

    check() {
        this.stepsSinceLastEncounter++;
        const chance = this.baseRate + this.stepsSinceLastEncounter * 0.025;
        if (Math.random() < chance) {
            this.stepsSinceLastEncounter = 0;
            return this._rollEnemy();
        }
        return null;
    }

    _rollEnemy() {
        const totalWeight = ENEMIES.reduce((s, e) => s + e.weight, 0);
        let roll = Math.random() * totalWeight;
        for (const enemy of ENEMIES) {
            roll -= enemy.weight;
            if (roll <= 0) return { ...enemy };
        }
        return { ...ENEMIES[0] };
    }
}
