import { TILE } from '../world/dungeon.js';
import { DIR_VECTORS } from '../entities/player.js';

export class HUD {
    constructor(player, dungeon) {
        this.player = player;
        this.dungeon = dungeon;

        this.hpFill = document.querySelector('.hp-fill');
        this.hpText = document.querySelector('#hp-bar .bar-text');
        this.sanFill = document.querySelector('.san-fill');
        this.sanText = document.querySelector('#san-bar .bar-text');
        this.levelDisplay = document.getElementById('level-display');
        this.sanOverlay = document.getElementById('san-overlay');
        this.damageOverlay = document.getElementById('damage-overlay');

        this.minimapCanvas = document.getElementById('minimap-canvas');
        this.mctx = this.minimapCanvas.getContext('2d');

        this.explored = new Set();
    }

    update() {
        const p = this.player;

        const hpPct = (p.hp / p.maxHp) * 100;
        this.hpFill.style.width = hpPct + '%';
        this.hpText.textContent = `HP: ${p.hp}/${p.maxHp}`;

        const sanPct = (p.san / p.maxSan) * 100;
        this.sanFill.style.width = sanPct + '%';
        this.sanText.textContent = `SAN: ${p.san}/${p.maxSan}`;

        this.levelDisplay.textContent = `Lv.${p.level}  调查员  EXP: ${p.exp}/${p.expToNext}`;

        this._markExplored(p.gridX, p.gridZ);
        this._drawMinimap();
        this._updateSanEffect();
    }

    flashDamage() {
        this.damageOverlay.style.opacity = '1';
        setTimeout(() => { this.damageOverlay.style.opacity = '0'; }, 180);
    }

    _markExplored(cx, cz) {
        for (let dz = -3; dz <= 3; dz++) {
            for (let dx = -3; dx <= 3; dx++) {
                this.explored.add(`${cx + dx},${cz + dz}`);
            }
        }
    }

    _drawMinimap() {
        const ctx = this.mctx;
        const w = this.minimapCanvas.width;
        const h = this.minimapCanvas.height;
        const cs = Math.min(w, h) / this.dungeon.width;

        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, w, h);

        const tileColors = {
            [TILE.WALL]:  '#2a2a2a',
            [TILE.FLOOR]: '#555',
            [TILE.DOOR]:  '#7a5a30',
            [TILE.STAIRS]:'#00dd77',
            [TILE.EVENT]: '#7b2fbe',
        };

        for (let z = 0; z < this.dungeon.height; z++) {
            for (let x = 0; x < this.dungeon.width; x++) {
                if (!this.explored.has(`${x},${z}`)) continue;
                const tile = this.dungeon.getTile(x, z);
                ctx.fillStyle = tileColors[tile] || '#333';
                ctx.fillRect(x * cs, z * cs, cs - 0.4, cs - 0.4);
            }
        }

        const px = this.player.gridX * cs + cs / 2;
        const py = this.player.gridZ * cs + cs / 2;

        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.arc(px, py, cs * 0.45, 0, Math.PI * 2);
        ctx.fill();

        const fwd = DIR_VECTORS[this.player.direction];
        ctx.strokeStyle = '#ff0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + fwd.x * cs * 1.1, py + fwd.z * cs * 1.1);
        ctx.stroke();
    }

    _updateSanEffect() {
        const ratio = this.player.san / this.player.maxSan;
        const ov = this.sanOverlay;

        if (ratio > 0.8) {
            ov.style.boxShadow = 'none';
            ov.style.animation = 'none';
        } else if (ratio > 0.5) {
            ov.style.boxShadow = 'inset 0 0 120px rgba(80, 0, 130, 0.2)';
            ov.style.animation = 'none';
        } else if (ratio > 0.3) {
            ov.style.boxShadow = 'inset 0 0 180px rgba(80, 0, 130, 0.4)';
            ov.style.animation = 'sanPulse 3s ease-in-out infinite';
        } else {
            ov.style.boxShadow = 'inset 0 0 220px rgba(80, 0, 130, 0.6)';
            ov.style.animation = 'sanPulse 1.2s ease-in-out infinite';
        }
    }
}
