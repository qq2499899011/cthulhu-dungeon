import * as THREE from 'three';
import { WALL_HEIGHT, CAMERA_HEIGHT } from '../core/game.js';

export class Renderer {
    constructor(canvas) {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a10);
        this.scene.fog = new THREE.FogExp2(0x0a0a10, 0.06);

        this.camera = new THREE.PerspectiveCamera(
            72,
            window.innerWidth / window.innerHeight,
            0.1,
            60
        );
        this.camera.position.set(0, CAMERA_HEIGHT, 0);

        this.webgl = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.webgl.setSize(window.innerWidth, window.innerHeight);
        this.webgl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.webgl.shadowMap.enabled = true;
        this.webgl.shadowMap.type = THREE.PCFSoftShadowMap;
        this.webgl.toneMapping = THREE.ACESFilmicToneMapping;
        this.webgl.toneMappingExposure = 1.2;

        this.ambientLight = new THREE.AmbientLight(0x303045, 0.6);
        this.scene.add(this.ambientLight);

        this.playerLight = new THREE.PointLight(0xffaa55, 2.5, 18, 1.5);
        this.playerLight.position.copy(this.camera.position);
        this.playerLight.castShadow = true;
        this.playerLight.shadow.mapSize.set(512, 512);
        this.scene.add(this.playerLight);

        this.playerLightSecondary = new THREE.PointLight(0x8888cc, 0.6, 14, 1.5);
        this.playerLightSecondary.position.copy(this.camera.position);
        this.scene.add(this.playerLightSecondary);

        this._combatEnemy = null;
        this._combatLight = null;
        this._combatTime = 0;

        window.addEventListener('resize', () => this._onResize());
    }

    _onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.webgl.setSize(window.innerWidth, window.innerHeight);
    }

    updateCamera(worldX, worldZ, angle) {
        this.camera.position.set(worldX, CAMERA_HEIGHT, worldZ);
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = angle;
        this.camera.rotation.x = 0;
        this.camera.rotation.z = 0;

        this.playerLight.position.set(worldX, CAMERA_HEIGHT + 0.3, worldZ);
        this.playerLightSecondary.position.set(worldX, CAMERA_HEIGHT, worldZ);
    }

    addHeadBob(amount) {
        this.camera.position.y = CAMERA_HEIGHT + amount;
    }

    showCombatEnemy(mesh, worldX, worldZ) {
        this._combatEnemy = mesh;
        mesh.position.set(worldX, 0, worldZ);
        mesh.lookAt(this.camera.position.x, 0, this.camera.position.z);
        this.scene.add(mesh);

        this._combatLight = new THREE.SpotLight(0xffffff, 3, 8, Math.PI / 5, 0.3);
        this._combatLight.position.set(worldX, WALL_HEIGHT - 0.3, worldZ);
        this._combatLight.target = mesh;
        this.scene.add(this._combatLight);

        this._combatTime = 0;
    }

    hideCombatEnemy() {
        if (this._combatEnemy) {
            this.scene.remove(this._combatEnemy);
            this._combatEnemy = null;
        }
        if (this._combatLight) {
            this.scene.remove(this._combatLight);
            this._combatLight = null;
        }
    }

    updateCombatEnemy(dt) {
        if (!this._combatEnemy) return;
        this._combatTime += dt;
        this._combatEnemy.position.y = Math.sin(this._combatTime * 1.5) * 0.08;
        this._combatEnemy.rotation.y += dt * 0.3;
    }

    render() {
        this.webgl.render(this.scene, this.camera);
    }
}
