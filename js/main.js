import { GameState, CELL_SIZE } from './core/game.js';
import { InputManager } from './core/input.js';
import { Dungeon, TILE } from './world/dungeon.js';
import { Renderer } from './world/renderer.js';
import { DungeonBuilder } from './world/dungeonBuilder.js';
import { Player, DIR_VECTORS } from './entities/player.js';
import { createEnemyMesh } from './entities/enemy.js';
import { MovementSystem } from './systems/movement.js';
import { EncounterSystem } from './systems/encounter.js';
import { CombatSystem } from './systems/combat.js';
import { HUD } from './ui/hud.js';
import { CombatUI } from './ui/combatUI.js';
import { MessageLog } from './ui/messageLog.js';

const EVENT_TEXTS = [
    '你发现了一面刻满奇异符文的墙壁。注视这些符文时，它们似乎在蠕动...',
    '一本破烂的日记本躺在地上。你翻开几页，里面记载着令人毛骨悚然的仪式...',
    '角落里有一个奇怪的石像，它的眼睛似乎在跟随你的移动...',
    '空气中突然弥漫着一股腐臭的海水味，低沉的呢喃声从四面八方传来...',
    '你踩到了一块松动的地砖，下面露出一个刻满星形图案的密室入口...',
];

class Game {
    constructor() {
        this.state = GameState.TITLE;

        this.dungeon = new Dungeon();
        this.player = new Player(this.dungeon.playerStart.x, this.dungeon.playerStart.z, 2);

        const canvas = document.getElementById('game-canvas');
        this.renderer = new Renderer(canvas);

        this.builder = new DungeonBuilder(this.renderer.scene, this.dungeon);
        this.builder.build();

        this.input = new InputManager();
        this.movement = new MovementSystem(this.player, this.dungeon);
        this.encounter = new EncounterSystem();
        this.combat = new CombatSystem(this.player);

        this.hud = new HUD(this.player, this.dungeon);
        this.combatUI = new CombatUI();
        this.messageLog = new MessageLog();

        this.renderer.updateCamera(
            this.movement.worldX,
            this.movement.worldZ,
            this.movement.currentAngle
        );

        this._setupUI();
        this.lastTime = performance.now();
        this._raf = this._loop.bind(this);
        requestAnimationFrame(this._raf);
    }

    _setupUI() {
        document.getElementById('start-btn').addEventListener('click', () => {
            this.state = GameState.EXPLORE;
            document.getElementById('title-screen').classList.add('hidden');
            document.getElementById('hud').classList.remove('hidden');
            document.getElementById('message-log').classList.remove('hidden');

            this.messageLog.add('你踏入了这座被遗忘的地下城。空气潮湿而冰冷...');
            this.messageLog.add('四周的石壁上隐约可见古老的符文。');
            this.messageLog.add('[WASD/方向键] 移动  [Q/E] 平移  寻找通往深处的阶梯。');
            this.hud.update();
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            location.reload();
        });

        this.combatUI.onAction = (action) => this._onCombatAction(action);
    }

    _loop(time) {
        requestAnimationFrame(this._raf);
        const dt = Math.min((time - this.lastTime) / 1000, 0.1);
        this.lastTime = time;

        this._update(dt);

        this.renderer.updateCamera(
            this.movement.worldX,
            this.movement.worldZ,
            this.movement.currentAngle
        );
        this.renderer.addHeadBob(this.movement.headBob);
        this.renderer.updateCombatEnemy(dt);
        this.renderer.render();

        this.input.endFrame();
    }

    _update(dt) {
        if (this.state === GameState.EXPLORE) {
            this._updateExplore(dt);
        }
    }

    _updateExplore(dt) {
        this.movement.update(dt);
        if (this.movement.isAnimating) return;

        const inp = this.input;
        if (inp.isJustPressed('KeyW') || inp.isJustPressed('ArrowUp')) {
            this._tryMove('forward');
        } else if (inp.isJustPressed('KeyS') || inp.isJustPressed('ArrowDown')) {
            this._tryMove('backward');
        } else if (inp.isJustPressed('KeyA') || inp.isJustPressed('ArrowLeft')) {
            this._tryTurn('left');
        } else if (inp.isJustPressed('KeyD') || inp.isJustPressed('ArrowRight')) {
            this._tryTurn('right');
        } else if (inp.isJustPressed('KeyQ')) {
            this._tryMove('strafeLeft');
        } else if (inp.isJustPressed('KeyE')) {
            this._tryMove('strafeRight');
        }
    }

    _tryMove(dir) {
        const moved = this.movement.tryMove(dir);
        if (moved) {
            this.movement.onComplete = () => this._onStepComplete();
        }
    }

    _tryTurn(dir) {
        this.movement.tryTurn(dir);
    }

    _onStepComplete() {
        this.hud.update();
        const tile = this.dungeon.getTile(this.player.gridX, this.player.gridZ);

        if (tile === TILE.STAIRS) {
            this._victory();
            return;
        }

        if (tile === TILE.EVENT && !this.dungeon.isEventVisited(this.player.gridX, this.player.gridZ)) {
            this.dungeon.markEventVisited(this.player.gridX, this.player.gridZ);
            this._triggerEvent();
            if (this.state !== GameState.EXPLORE) return;
        }

        const enemy = this.encounter.check();
        if (enemy) {
            this._startCombat(enemy);
        }
    }

    _triggerEvent() {
        const text = EVENT_TEXTS[Math.floor(Math.random() * EVENT_TEXTS.length)];
        const sanLoss = 5 + Math.floor(Math.random() * 10);
        this.player.san = Math.max(0, this.player.san - sanLoss);
        this.messageLog.add(text + ` (SAN -${sanLoss})`);
        this.hud.update();

        if (this.player.san <= 0) {
            this._insanity();
        }
    }

    _startCombat(enemy) {
        this.state = GameState.COMBAT;
        this.combat.start(enemy);
        this.combatUI.show(enemy);
        this.messageLog.add(`一只 ${enemy.name} 从黑暗中显现!`);

        if (enemy.sanLoss > 0) {
            this.player.san = Math.max(0, this.player.san - enemy.sanLoss);
            this.messageLog.add(`它扭曲的形态侵蚀着你的理智... (SAN -${enemy.sanLoss})`);
            this.hud.update();
        }

        const fwd = DIR_VECTORS[this.player.direction];
        const enemyWX = this.movement.worldX + fwd.x * CELL_SIZE * 0.75;
        const enemyWZ = this.movement.worldZ + fwd.z * CELL_SIZE * 0.75;
        const mesh = createEnemyMesh(enemy.id);
        this.renderer.showCombatEnemy(mesh, enemyWX, enemyWZ);

        if (this.player.san <= 0) {
            this._insanity();
        }
    }

    _onCombatAction(action) {
        if (this.state !== GameState.COMBAT) return;

        this.combatUI.setEnabled(false);

        const result = this.combat.playerAction(action);
        if (!result) return;

        this.combatUI.addLog(result.message);
        if (this.combat.enemy) {
            this.combatUI.updateEnemy(this.combat.enemy.currentHp, this.combat.enemy.hp);
        }
        this.hud.update();

        if (result.enemyDefeated) {
            this._endCombat(true, result);
            return;
        }

        if (result.fled) {
            this._endCombat(false, result);
            return;
        }

        setTimeout(() => {
            const er = this.combat.enemyAction();
            if (!er) return;

            this.combatUI.addLog(er.message);
            this.hud.update();

            if (er.damage > 0) {
                this.hud.flashDamage();
            }

            if (er.playerDead) {
                setTimeout(() => this._death('你在战斗中倒下了...'), 800);
            } else {
                this.combatUI.setEnabled(true);
            }
        }, 600);
    }

    _endCombat(victory, result) {
        this.renderer.hideCombatEnemy();

        setTimeout(() => {
            this.combatUI.hide();
            this.state = GameState.EXPLORE;

            if (victory) {
                this.messageLog.add(`你击败了敌人! 获得 ${result.expGained} 经验值。`);
                if (result.levelUp) {
                    this.messageLog.add(`等级提升! 你现在是 Lv.${this.player.level}。`);
                }
            } else {
                this.messageLog.add('你成功逃离了战斗。');
            }
            this.hud.update();
        }, 500);
    }

    _victory() {
        this.state = GameState.VICTORY;
        const screen = document.getElementById('gameover-screen');
        screen.classList.remove('hidden');
        const title = document.getElementById('gameover-title');
        title.textContent = '探索完成';
        title.style.color = '#00dd77';
        title.style.textShadow = '0 0 20px rgba(0,220,120,0.6)';
        document.getElementById('gameover-text').textContent =
            '你找到了通往更深处的阶梯。这一层的恐怖暂时结束了...\n但更深的深渊正在等待着你。';
    }

    _death(text) {
        this.state = GameState.GAMEOVER;
        this.renderer.hideCombatEnemy();
        this.combatUI.hide();
        const screen = document.getElementById('gameover-screen');
        screen.classList.remove('hidden');
        document.getElementById('gameover-title').textContent = '你已死亡';
        document.getElementById('gameover-text').textContent = text;
    }

    _insanity() {
        this.state = GameState.GAMEOVER;
        this.renderer.hideCombatEnemy();
        this.combatUI.hide();
        const screen = document.getElementById('gameover-screen');
        screen.classList.remove('hidden');
        const title = document.getElementById('gameover-title');
        title.textContent = '你疯了';
        title.style.color = '#7b2fbe';
        title.style.textShadow = '0 0 20px rgba(123,47,190,0.7)';
        document.getElementById('gameover-text').textContent =
            '你的理智已经完全崩溃。低沉的呢喃声变成了尖叫，\n你再也分不清现实和幻觉...';
    }
}

try {
    new Game();
} catch (e) {
    console.error('Game init failed:', e);
    const el = document.getElementById('title-content');
    if (el) el.innerHTML += `<p style="color:#f44;font-size:13px;margin-top:20px">Init Error: ${e.message}</p>`;
}
