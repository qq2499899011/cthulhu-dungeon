export const DIR_VECTORS = [
    { x: 0, z: -1 },   // 0 North
    { x: 1, z: 0 },    // 1 East
    { x: 0, z: 1 },    // 2 South
    { x: -1, z: 0 },   // 3 West
];

export const DIR_NAMES = ['北', '东', '南', '西'];

export class Player {
    constructor(gridX, gridZ, direction = 2) {
        this.gridX = gridX;
        this.gridZ = gridZ;
        this.direction = direction;

        this.hp = 20;
        this.maxHp = 20;
        this.san = 100;
        this.maxSan = 100;
        this.str = 10;
        this.dex = 10;
        this.int = 10;
        this.luk = 10;
        this.level = 1;
        this.exp = 0;
        this.expToNext = 100;
        this.defense = 2;
        this.baseDamage = 5;
    }

    get forward() {
        return DIR_VECTORS[this.direction];
    }

    get dirName() {
        return DIR_NAMES[this.direction];
    }
}
