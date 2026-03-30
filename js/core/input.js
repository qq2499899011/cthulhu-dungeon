export class InputManager {
    constructor() {
        this.keysDown = new Set();
        this.keysJustPressed = new Set();

        this._onKeyDown = (e) => {
            const dominated = [
                'KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE',
                'ArrowUp','ArrowDown','ArrowLeft','ArrowRight',
                'Space','Tab',
            ];
            if (dominated.includes(e.code)) e.preventDefault();
            if (!this.keysDown.has(e.code)) {
                this.keysJustPressed.add(e.code);
            }
            this.keysDown.add(e.code);
        };

        this._onKeyUp = (e) => {
            this.keysDown.delete(e.code);
        };

        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);
    }

    isJustPressed(code) {
        return this.keysJustPressed.has(code);
    }

    isHeld(code) {
        return this.keysDown.has(code);
    }

    endFrame() {
        this.keysJustPressed.clear();
    }
}
