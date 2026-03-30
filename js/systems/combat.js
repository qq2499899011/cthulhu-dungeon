export class CombatSystem {
    constructor(player) {
        this.player = player;
        this.enemy = null;
        this.isActive = false;
        this.isDefending = false;
        this.isPlayerTurn = true;
    }

    start(enemyData) {
        this.enemy = { ...enemyData, currentHp: enemyData.hp };
        this.isActive = true;
        this.isDefending = false;
        this.isPlayerTurn = true;
    }

    playerAction(action) {
        if (!this.isActive || !this.isPlayerTurn) return null;

        let result;
        switch (action) {
            case 'attack': result = this._doAttack(); break;
            case 'defend': result = this._doDefend(); break;
            case 'flee':   result = this._doFlee(); break;
            default: return null;
        }

        this.isPlayerTurn = false;
        return result;
    }

    enemyAction() {
        if (!this.isActive) return null;

        const enemy = this.enemy;
        let dmg = Math.max(0,
            enemy.attack - this.player.defense
            + Math.floor(Math.random() * 4) - 1
        );

        if (this.isDefending) {
            dmg = Math.max(0, Math.floor(dmg * 0.4));
            this.isDefending = false;
        }

        this.player.hp = Math.max(0, this.player.hp - dmg);
        this.isPlayerTurn = true;

        if (this.player.hp <= 0) {
            this.isActive = false;
            return {
                message: `${enemy.name}向你发起猛攻，造成了 ${dmg} 点伤害！你倒在了黑暗中...`,
                playerDead: true,
                damage: dmg,
            };
        }

        return {
            message: `${enemy.name}攻击了你，造成 ${dmg} 点伤害。 (HP: ${this.player.hp}/${this.player.maxHp})`,
            playerDead: false,
            damage: dmg,
        };
    }

    _doAttack() {
        const p = this.player;
        const e = this.enemy;
        const dmg = Math.max(1,
            p.baseDamage + Math.floor(p.str / 3)
            - e.defense
            + Math.floor(Math.random() * 5) - 2
        );

        e.currentHp = Math.max(0, e.currentHp - dmg);

        if (e.currentHp <= 0) {
            const expGained = e.exp;
            p.exp += expGained;
            const levelUp = this._checkLevelUp();
            this.isActive = false;
            return {
                message: `你对${e.name}造成了 ${dmg} 点伤害！它倒下了！`,
                enemyDefeated: true,
                expGained,
                levelUp,
            };
        }

        return {
            message: `你对${e.name}造成了 ${dmg} 点伤害。 (${e.currentHp}/${e.hp})`,
            enemyDefeated: false,
        };
    }

    _doDefend() {
        this.isDefending = true;
        return {
            message: '你摆出防御姿态，准备抵挡下一次攻击。',
            enemyDefeated: false,
        };
    }

    _doFlee() {
        const p = this.player;
        const chance = 0.35 + p.dex * 0.02 + p.luk * 0.01;
        if (Math.random() < chance) {
            this.isActive = false;
            return { message: '你成功逃离了战斗！', fled: true };
        }
        return { message: '你试图逃跑，但被挡住了去路！', fled: false };
    }

    _checkLevelUp() {
        const p = this.player;
        if (p.exp < p.expToNext) return false;

        p.level++;
        p.exp -= p.expToNext;
        p.expToNext = Math.floor(p.expToNext * 1.5);
        p.maxHp += 5;
        p.hp = p.maxHp;
        p.maxSan += 5;
        p.san = Math.min(p.san + 10, p.maxSan);
        p.str += 1;
        p.dex += 1;
        p.baseDamage += 1;
        p.defense += 1;
        return true;
    }
}
