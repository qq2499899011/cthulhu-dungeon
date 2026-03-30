import * as THREE from 'three';

export const ENEMIES = [
    {
        id: 'deep_one',
        name: '深潜者',
        hp: 15,
        attack: 6,
        defense: 2,
        exp: 25,
        sanLoss: 3,
        description: '半鱼半人的扭曲生物，散发着海水的腥臭。',
        weight: 40,
    },
    {
        id: 'nightgaunt',
        name: '夜魇',
        hp: 12,
        attack: 8,
        defense: 1,
        exp: 30,
        sanLoss: 5,
        description: '漆黑的无面飞行生物，无声地从天花板上降落。',
        weight: 30,
    },
    {
        id: 'star_spawn',
        name: '星之眷族',
        hp: 25,
        attack: 10,
        defense: 4,
        exp: 60,
        sanLoss: 15,
        description: '来自遥远星辰的不可名状之物，光是看着它就让你的理智崩溃。',
        weight: 15,
    },
    {
        id: 'shoggoth',
        name: '修格斯',
        hp: 40,
        attack: 12,
        defense: 5,
        exp: 100,
        sanLoss: 20,
        description: '一团不断变形的原生质，无数的眼睛在其中时隐时现。',
        weight: 5,
    },
];

const GLOW = (color, intensity = 0.8) =>
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity });

export function createEnemyMesh(enemyId) {
    const g = new THREE.Group();

    switch (enemyId) {
        case 'deep_one': {
            const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1a4a30, roughness: 0.7 });
            const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.3, 8), bodyMat);
            body.position.y = 0.65;
            g.add(body);

            const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), bodyMat);
            head.scale.set(1, 0.75, 1.15);
            head.position.y = 1.45;
            g.add(head);

            const eyeMat = GLOW(0xccff00);
            [-0.1, 0.1].forEach(dx => {
                const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), eyeMat);
                eye.position.set(dx, 1.5, 0.22);
                g.add(eye);
            });

            const finMat = new THREE.MeshStandardMaterial({ color: 0x0e3a20 });
            const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.4, 0.3), finMat);
            fin.position.set(0, 1.5, -0.15);
            g.add(fin);
            break;
        }

        case 'nightgaunt': {
            const mat = new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.3, metalness: 0.4 });
            const body = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.6, 6), mat);
            body.position.y = 0.9;
            g.add(body);

            const wingGeo = new THREE.BufferGeometry();
            const verts = new Float32Array([0,0,0, -0.9,0.6,0.2, -0.4,1.2,0.1]);
            wingGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
            wingGeo.computeVertexNormals();
            [-1, 1].forEach(side => {
                const wing = new THREE.Mesh(wingGeo, mat);
                wing.scale.x = side;
                wing.position.set(side * 0.2, 0.4, 0);
                g.add(wing);
            });
            break;
        }

        case 'star_spawn': {
            const mat = new THREE.MeshStandardMaterial({ color: 0x2a0845, roughness: 0.5 });
            const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), mat);
            core.position.y = 1.0;
            g.add(core);

            const tentMat = new THREE.MeshStandardMaterial({ color: 0x3a1060 });
            for (let i = 0; i < 6; i++) {
                const angle = (i / 6) * Math.PI * 2;
                const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.8, 5), tentMat);
                tent.position.set(Math.cos(angle) * 0.35, 0.4, Math.sin(angle) * 0.35);
                tent.rotation.x = Math.cos(angle) * 0.5;
                tent.rotation.z = Math.sin(angle) * 0.5;
                g.add(tent);
            }

            const eyeMat = GLOW(0xff00ff, 1.0);
            for (let i = 0; i < 4; i++) {
                const a = (i / 4) * Math.PI * 2 + 0.3;
                const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeMat);
                eye.position.set(Math.cos(a) * 0.4, 1.0 + Math.sin(a * 2) * 0.2, Math.sin(a) * 0.4);
                g.add(eye);
            }
            break;
        }

        case 'shoggoth': {
            const mat = new THREE.MeshStandardMaterial({ color: 0x0a1a0a, roughness: 0.8 });
            const main = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), mat);
            main.scale.set(1, 0.7, 1);
            main.position.y = 0.55;
            g.add(main);

            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2;
                const r = 0.3 + Math.random() * 0.3;
                const blob = new THREE.Mesh(
                    new THREE.SphereGeometry(0.15 + Math.random() * 0.15, 7, 6), mat
                );
                blob.position.set(Math.cos(a) * r, 0.3 + Math.random() * 0.5, Math.sin(a) * r);
                g.add(blob);
            }

            const eyeMat = GLOW(0x88ff88, 1.2);
            for (let i = 0; i < 10; i++) {
                const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 5, 5), eyeMat);
                const a = Math.random() * Math.PI * 2;
                const h = 0.2 + Math.random() * 0.7;
                eye.position.set(Math.cos(a) * (0.3 + Math.random() * 0.35), h, Math.sin(a) * (0.3 + Math.random() * 0.35));
                g.add(eye);
            }
            break;
        }
    }

    return g;
}
