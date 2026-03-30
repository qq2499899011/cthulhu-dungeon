export class CombatUI {
    constructor() {
        this.root = document.getElementById('combat-ui');
        this.enemyName = document.getElementById('enemy-name');
        this.enemyHpFill = document.querySelector('.enemy-hp-fill');
        this.enemyHpText = document.getElementById('enemy-hp-text');
        this.enemyDesc = document.getElementById('enemy-desc');
        this.combatLog = document.getElementById('combat-log');
        this.buttons = document.querySelectorAll('.combat-btn');

        this.onAction = null;
        this._enemy = null;
        this._enabled = true;

        this.buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                if (!this._enabled) return;
                const action = btn.dataset.action;
                if (this.onAction) this.onAction(action);
            });
        });
    }

    show(enemy) {
        this._enemy = enemy;
        this.enemyName.textContent = enemy.name;
        this.enemyDesc.textContent = enemy.description;
        this._updateEnemyHp(enemy.hp, enemy.hp);
        this.combatLog.innerHTML = '';
        this.root.classList.remove('hidden');
        this.setEnabled(true);
    }

    hide() {
        this.root.classList.add('hidden');
        this._enemy = null;
    }

    updateEnemy(currentHp, maxHp) {
        this._updateEnemyHp(currentHp, maxHp);
    }

    _updateEnemyHp(current, max) {
        const pct = Math.max(0, (current / max) * 100);
        this.enemyHpFill.style.width = pct + '%';
        this.enemyHpText.textContent = `HP: ${current}/${max}`;
    }

    addLog(text) {
        const line = document.createElement('div');
        line.textContent = text;
        this.combatLog.appendChild(line);
        this.combatLog.scrollTop = this.combatLog.scrollHeight;
    }

    setEnabled(on) {
        this._enabled = on;
        this.buttons.forEach(btn => { btn.disabled = !on; });
    }
}
