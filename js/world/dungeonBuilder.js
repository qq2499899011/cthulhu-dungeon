import * as THREE from 'three';
import { TILE } from './dungeon.js';
import { CELL_SIZE, WALL_HEIGHT } from '../core/game.js';

export class DungeonBuilder {
    constructor(scene, dungeon) {
        this.scene = scene;
        this.dungeon = dungeon;
        this.meshes = [];
    }

    build() {
        const wallTex = this._generateTexture(64, [0x44, 0x42, 0x48], 18);
        const floorTex = this._generateTexture(64, [0x2a, 0x28, 0x30], 10);
        const ceilTex = this._generateTexture(64, [0x22, 0x20, 0x28], 8);

        const wallMat = new THREE.MeshStandardMaterial({
            map: wallTex, roughness: 0.92, metalness: 0.05,
        });
        const floorMat = new THREE.MeshStandardMaterial({
            map: floorTex, roughness: 0.95, metalness: 0.0,
        });
        const ceilMat = new THREE.MeshStandardMaterial({
            map: ceilTex, roughness: 1.0, metalness: 0.0,
        });
        const doorMat = new THREE.MeshStandardMaterial({
            color: 0x3a2515, roughness: 0.75, metalness: 0.1,
        });
        const stairMat = new THREE.MeshStandardMaterial({
            color: 0x00cc66, emissive: 0x00cc66, emissiveIntensity: 0.4,
        });
        const eventMat = new THREE.MeshStandardMaterial({
            color: 0x6a0dad, emissive: 0x6a0dad, emissiveIntensity: 0.25,
        });

        const wallGeo = new THREE.BoxGeometry(CELL_SIZE, WALL_HEIGHT, CELL_SIZE);
        const floorGeo = new THREE.PlaneGeometry(CELL_SIZE, CELL_SIZE);

        for (let z = 0; z < this.dungeon.height; z++) {
            for (let x = 0; x < this.dungeon.width; x++) {
                const tile = this.dungeon.getTile(x, z);
                const wx = x * CELL_SIZE + CELL_SIZE / 2;
                const wz = z * CELL_SIZE + CELL_SIZE / 2;

                if (tile === TILE.WALL) {
                    const mesh = new THREE.Mesh(wallGeo, wallMat);
                    mesh.position.set(wx, WALL_HEIGHT / 2, wz);
                    mesh.castShadow = true;
                    mesh.receiveShadow = true;
                    this.scene.add(mesh);
                    this.meshes.push(mesh);
                } else {
                    const floor = new THREE.Mesh(floorGeo, floorMat);
                    floor.rotation.x = -Math.PI / 2;
                    floor.position.set(wx, 0, wz);
                    floor.receiveShadow = true;
                    this.scene.add(floor);
                    this.meshes.push(floor);

                    const ceil = new THREE.Mesh(floorGeo, ceilMat);
                    ceil.rotation.x = Math.PI / 2;
                    ceil.position.set(wx, WALL_HEIGHT, wz);
                    this.scene.add(ceil);
                    this.meshes.push(ceil);

                    if (tile === TILE.DOOR) {
                        this._buildDoorFrame(wx, wz, x, z, doorMat);
                    }

                    if (tile === TILE.STAIRS) {
                        const marker = new THREE.Mesh(
                            new THREE.TorusGeometry(0.5, 0.08, 8, 16), stairMat
                        );
                        marker.rotation.x = -Math.PI / 2;
                        marker.position.set(wx, 0.05, wz);
                        this.scene.add(marker);
                        this.meshes.push(marker);

                        const stairLight = new THREE.PointLight(0x00ff88, 1.0, 6, 2);
                        stairLight.position.set(wx, 1.0, wz);
                        this.scene.add(stairLight);
                    }

                    if (tile === TILE.EVENT) {
                        const rune = new THREE.Mesh(
                            new THREE.RingGeometry(0.25, 0.4, 6), eventMat
                        );
                        rune.rotation.x = -Math.PI / 2;
                        rune.position.set(wx, 0.02, wz);
                        this.scene.add(rune);
                        this.meshes.push(rune);
                    }
                }
            }
        }
    }

    _buildDoorFrame(wx, wz, gx, gz, mat) {
        const hasWallN = this.dungeon.getTile(gx, gz - 1) === TILE.WALL;
        const hasWallS = this.dungeon.getTile(gx, gz + 1) === TILE.WALL;
        const horizontal = hasWallN || hasWallS;

        const postGeo = new THREE.BoxGeometry(0.15, WALL_HEIGHT, 0.15);
        const lintelGeo = horizontal
            ? new THREE.BoxGeometry(CELL_SIZE, 0.3, 0.15)
            : new THREE.BoxGeometry(0.15, 0.3, CELL_SIZE);

        const offset = CELL_SIZE / 2 - 0.08;

        if (horizontal) {
            const p1 = new THREE.Mesh(postGeo, mat);
            p1.position.set(wx, WALL_HEIGHT / 2, wz - offset);
            this.scene.add(p1);
            const p2 = new THREE.Mesh(postGeo, mat);
            p2.position.set(wx, WALL_HEIGHT / 2, wz + offset);
            this.scene.add(p2);
        } else {
            const p1 = new THREE.Mesh(postGeo, mat);
            p1.position.set(wx - offset, WALL_HEIGHT / 2, wz);
            this.scene.add(p1);
            const p2 = new THREE.Mesh(postGeo, mat);
            p2.position.set(wx + offset, WALL_HEIGHT / 2, wz);
            this.scene.add(p2);
        }

        const lintel = new THREE.Mesh(lintelGeo, mat);
        lintel.position.set(wx, WALL_HEIGHT - 0.15, wz);
        this.scene.add(lintel);
    }

    _generateTexture(size, baseRGB, noise) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const n = (Math.random() - 0.5) * noise;
                const r = Math.max(0, Math.min(255, baseRGB[0] + n));
                const g = Math.max(0, Math.min(255, baseRGB[1] + n));
                const b = Math.max(0, Math.min(255, baseRGB[2] + n));
                ctx.fillStyle = `rgb(${r|0},${g|0},${b|0})`;
                ctx.fillRect(x, y, 1, 1);
            }
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.magFilter = THREE.NearestFilter;
        return tex;
    }
}
