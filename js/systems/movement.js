import { DIR_VECTORS } from '../entities/player.js';
import { CELL_SIZE } from '../core/game.js';

export class MovementSystem {
    constructor(player, dungeon) {
        this.player = player;
        this.dungeon = dungeon;

        this.isAnimating = false;
        this.animProgress = 0;
        this.animDuration = 0.22;

        const startWX = player.gridX * CELL_SIZE + CELL_SIZE / 2;
        const startWZ = player.gridZ * CELL_SIZE + CELL_SIZE / 2;

        this.worldX = startWX;
        this.worldZ = startWZ;
        this.startX = startWX;
        this.startZ = startWZ;
        this.endX = startWX;
        this.endZ = startWZ;

        this.currentAngle = this._dirToAngle(player.direction);
        this.startAngle = this.currentAngle;
        this.endAngle = this.currentAngle;

        this.headBob = 0;
        this.onComplete = null;
    }

    _dirToAngle(dir) {
        return -dir * (Math.PI / 2);
    }

    tryMove(type) {
        if (this.isAnimating) return false;

        let moveDir;
        switch (type) {
            case 'forward':     moveDir = this.player.direction; break;
            case 'backward':    moveDir = (this.player.direction + 2) % 4; break;
            case 'strafeLeft':  moveDir = (this.player.direction + 3) % 4; break;
            case 'strafeRight': moveDir = (this.player.direction + 1) % 4; break;
            default: return false;
        }

        const v = DIR_VECTORS[moveDir];
        const nx = this.player.gridX + v.x;
        const nz = this.player.gridZ + v.z;

        if (!this.dungeon.isWalkable(nx, nz)) return false;

        this.player.gridX = nx;
        this.player.gridZ = nz;

        this.startX = this.worldX;
        this.startZ = this.worldZ;
        this.endX = nx * CELL_SIZE + CELL_SIZE / 2;
        this.endZ = nz * CELL_SIZE + CELL_SIZE / 2;

        this.startAngle = this.currentAngle;
        this.endAngle = this.currentAngle;

        this._startAnim();
        return true;
    }

    tryTurn(direction) {
        if (this.isAnimating) return false;

        this.startAngle = this.currentAngle;

        if (direction === 'left') {
            this.player.direction = (this.player.direction + 3) % 4;
            this.endAngle = this.currentAngle + Math.PI / 2;
        } else {
            this.player.direction = (this.player.direction + 1) % 4;
            this.endAngle = this.currentAngle - Math.PI / 2;
        }

        this.startX = this.worldX;
        this.startZ = this.worldZ;
        this.endX = this.worldX;
        this.endZ = this.worldZ;

        this._startAnim();
        return true;
    }

    _startAnim() {
        this.isAnimating = true;
        this.animProgress = 0;
    }

    update(dt) {
        if (!this.isAnimating) {
            this.headBob = 0;
            return;
        }

        this.animProgress += dt / this.animDuration;

        if (this.animProgress >= 1) {
            this.animProgress = 1;
            this.isAnimating = false;
            this.worldX = this.endX;
            this.worldZ = this.endZ;
            this.currentAngle = this.endAngle;
            this.headBob = 0;

            if (this.onComplete) {
                const cb = this.onComplete;
                this.onComplete = null;
                cb();
            }
        } else {
            const t = this._smoothstep(this.animProgress);
            this.worldX = this.startX + (this.endX - this.startX) * t;
            this.worldZ = this.startZ + (this.endZ - this.startZ) * t;
            this.currentAngle = this.startAngle + (this.endAngle - this.startAngle) * t;

            const isMoving = (this.startX !== this.endX || this.startZ !== this.endZ);
            if (isMoving) {
                const bobPhase = this.animProgress * Math.PI;
                this.headBob = Math.sin(bobPhase) * 0.06;
            } else {
                this.headBob = 0;
            }
        }
    }

    _smoothstep(t) {
        return t * t * (3 - 2 * t);
    }
}
