import * as THREE from 'three';
import { PAINT_HEX } from '../wasmBridge.js';

const BOWL_X = 1.5;
const BOWL_Z = 20.8;

// Cozy 3D Color Mixing Paint Studio:
// Giant low-poly mixing bowl + 3 primary paint pots (Red, Yellow, Blue) + glowing floating Target Color orb!
export function createPaintZone(scene, interactables) {
  const group = new THREE.Group();
  group.position.set(BOWL_X, 0, BOWL_Z);
  scene.add(group);

  // Round artist wooden deck
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.6, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: 0xf5e6cc, flatShading: true })
  );
  deck.position.y = 0.09;
  deck.receiveShadow = true;
  deck.userData.interactable = { type: 'paint', x: BOWL_X, z: BOWL_Z - 2.6 };
  group.add(deck);
  interactables.push(deck);

  // Giant Ceramic Mixing Bowl in the center
  const bowlOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.05, 0.95, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.4 })
  );
  bowlOuter.position.y = 0.62;
  bowlOuter.castShadow = true;
  bowlOuter.receiveShadow = true;
  bowlOuter.userData.interactable = { type: 'paint', x: BOWL_X, z: BOWL_Z - 2.6 };
  group.add(bowlOuter);
  interactables.push(bowlOuter);

  // Dynamic liquid surface inside the bowl (changes color smoothly as child mixes!)
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0xe9ecef,
    flatShading: true,
    roughness: 0.25,
  });
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 0.18, 12), liquidMat);
  liquid.position.y = 1.04;
  group.add(liquid);

  // Floating Target Color Crystal/Orb above an artist easel behind the bowl
  const easelMat = new THREE.MeshStandardMaterial({ color: 0xb0723b, flatShading: true });
  const easelStand = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 2.3, 6), easelMat);
  easelStand.position.set(0, 1.15, 2.1);
  easelStand.castShadow = true;
  group.add(easelStand);

  const easelFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.35, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true })
  );
  easelFrame.position.set(0, 2.35, 2.05);
  easelFrame.castShadow = true;
  group.add(easelFrame);

  const targetSwatchMat = new THREE.MeshStandardMaterial({
    color: PAINT_HEX[3],
    flatShading: true,
    roughness: 0.35,
  });
  const targetSwatch = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.0, 0.2), targetSwatchMat);
  targetSwatch.position.set(0, 2.35, 2.02);
  group.add(targetSwatch);

  // Floating bouncy target orb right above the bowl!
  const targetOrbMat = new THREE.MeshStandardMaterial({
    color: PAINT_HEX[3],
    flatShading: true,
    roughness: 0.25,
  });
  const targetOrb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), targetOrbMat);
  targetOrb.position.set(0, 2.55, 0);
  targetOrb.castShadow = true;
  group.add(targetOrb);

  // 3 Primary Paint Pots around the deck (Red=0, Yellow=1, Blue=2) — tappable in 3D too!
  const potPositions = [
    [-2.25, 0.7],  // Red
    [0.0, -2.25],  // Yellow (wait: keep front clear for player, put at sides/back!)
    [2.25, 0.7],   // Blue
  ];
  // Better arc layout around sides/back of bowl so player has clear front space
  const arcPots = [
    { id: 0, x: -2.3, z: 0.2 },
    { id: 1, x: -1.7, z: 1.75 },
    { id: 2, x: 2.3, z: 0.2 },
  ];
  const potMeshes = [];
  arcPots.forEach(({ id, x, z }) => {
    const pg = new THREE.Group();
    pg.position.set(x, 0.18, z);

    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.42, 0.72, 10),
      new THREE.MeshStandardMaterial({ color: 0xf1f3f5, flatShading: true })
    );
    can.position.y = 0.36;
    can.castShadow = true;
    can.userData.interactable = { type: 'paint_pot', primaryId: id, x: BOWL_X, z: BOWL_Z - 2.6 };
    pg.add(can);
    interactables.push(can);

    const paintTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: PAINT_HEX[id], flatShading: true })
    );
    paintTop.position.y = 0.72;
    paintTop.userData.interactable = { type: 'paint_pot', primaryId: id, x: BOWL_X, z: BOWL_Z - 2.6 };
    pg.add(paintTop);
    interactables.push(paintTop);

    group.add(pg);
    potMeshes.push(pg);
  });

  const targetColorObj = new THREE.Color();
  const liquidColorObj = new THREE.Color();

  function update(snap, time) {
    // Update target color swatch & floating orb (paintTarget 0=Orange(3), 1=Green(4), 2=Purple(5))
    const desiredIdx = snap.paintTarget + 3;
    targetColorObj.setHex(PAINT_HEX[desiredIdx] || PAINT_HEX[3]);
    targetSwatchMat.color.lerp(targetColorObj, 0.18);
    targetOrbMat.color.lerp(targetColorObj, 0.18);

    targetOrb.position.y = 2.55 + Math.sin(time * 3.2) * 0.2;
    targetOrb.rotation.y = time * 1.4;
    targetOrb.rotation.x = Math.sin(time * 1.8) * 0.25;

    // Update bowl liquid color
    if (snap.paintResult >= 0 && snap.paintResult < PAINT_HEX.length) {
      liquidColorObj.setHex(PAINT_HEX[snap.paintResult]);
    } else {
      liquidColorObj.setHex(0xe9ecef);
    }
    liquidMat.color.lerp(liquidColorObj, 0.2);

    // Joyful swirl/pulse when mixing!
    if (snap.paintResultTimer > 0) {
      const pulse = 1.0 + Math.sin(time * 14.0) * 0.08;
      liquid.scale.set(pulse, 1, pulse);
      liquid.rotation.y = time * 6.0;
    } else {
      liquid.scale.set(1, 1, 1);
    }
  }

  return { group, update };
}
