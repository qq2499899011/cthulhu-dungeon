export const TILE = {
    WALL: 0,
    FLOOR: 1,
    DOOR: 2,
    STAIRS: 3,
    EVENT: 4,
};

export class Dungeon {
    constructor() {
        this.width = 20;
        this.height = 20;
        this.playerStart = { x: 1, z: 1 };
        this.map = this._createMap();
        this.visitedEvents = new Set();
    }

    _createMap() {
        const W = 0, F = 1, D = 2, S = 3, E = 4;
        return [
            [W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W],
            [W,F,F,F,F,W,F,F,F,F,F,F,W,F,F,F,F,F,F,W],
            [W,F,F,F,F,W,F,F,F,F,F,F,W,F,F,F,F,F,F,W],
            [W,F,F,F,F,W,F,F,W,W,F,F,W,F,F,W,W,F,F,W],
            [W,F,F,F,F,D,F,F,W,E,F,F,D,F,F,W,F,F,F,W],
            [W,W,W,D,W,W,W,W,W,W,F,F,W,W,W,W,F,F,F,W],
            [W,F,F,F,F,F,F,F,F,F,F,F,F,F,F,W,F,F,F,W],
            [W,F,E,F,F,F,F,F,F,F,F,F,F,F,F,W,W,D,W,W],
            [W,F,F,F,F,W,W,W,W,D,W,W,W,F,F,F,F,F,F,W],
            [W,F,F,F,F,W,F,F,F,F,F,F,W,F,F,F,F,F,F,W],
            [W,W,W,W,F,W,F,F,F,F,F,F,W,F,F,W,W,W,W,W],
            [W,F,F,F,F,W,F,F,W,F,F,F,W,W,D,W,F,F,F,W],
            [W,F,F,F,F,W,F,F,W,F,E,F,F,F,F,F,F,F,F,W],
            [W,F,F,W,W,W,F,F,W,F,F,F,F,F,F,F,F,F,F,W],
            [W,F,F,F,F,F,F,F,W,W,W,W,W,F,F,W,W,F,F,W],
            [W,F,F,F,F,F,F,F,F,F,F,F,F,F,F,W,F,F,F,W],
            [W,W,W,W,W,W,F,F,F,F,F,F,F,F,F,D,F,S,F,W],
            [W,F,F,F,F,F,F,F,W,F,F,W,W,W,W,W,F,F,F,W],
            [W,F,F,F,F,F,F,F,W,F,F,F,F,F,F,F,F,F,F,W],
            [W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W],
        ];
    }

    getTile(x, z) {
        if (x < 0 || x >= this.width || z < 0 || z >= this.height) return TILE.WALL;
        return this.map[z][x];
    }

    isWalkable(x, z) {
        return this.getTile(x, z) !== TILE.WALL;
    }

    isEventVisited(x, z) {
        return this.visitedEvents.has(`${x},${z}`);
    }

    markEventVisited(x, z) {
        this.visitedEvents.add(`${x},${z}`);
    }
}
