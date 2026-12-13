import * as THREE from 'three';
import { BLUEPRINTS, COLOR_HEX } from '../wasmBridge.js';

const PAD_X = 14.5;
const PAD_Z = -12.0;

// Creates a shape geometry by shapeId: 0=Cube(Square), 1=Cylinder(Circle), 2=Cone(Triangle)
function createShapeGeometry(shapeId, stepIdx) {
  if (shapeId === 0) {
    return new THREE.BoxGeometry(1.75, 1.15, 1.75);
  }
  if (shapeId === 1) {
    const r = stepIdx === 3 ? 0.55 : 0.82;
    return new THREE.CylinderGeometry(r, r * 1.05, 1.15, 12);
  }
  return new THREE.ConeGeometry(1.22, 1.35, 6);
}

// Vertical stacking positions for each of the 4 steps per blueprint
function getStepPosition(bpIdx, stepIdx) {
  if (bpIdx === 0) {
    // Cozy House: Base, Second Floor, Roof, Chimney/Side Tree
    if (stepIdx === 0) return [0, 0.72, 0];
    if (stepIdx === 1) return [0, 1.87, 0];
    if (stepIdx === 2) return [0, 3.12, 0];
    return [1.45, 0.72, 0.4];
  }
  if (bpIdx === 1) {
    // Sunny Lighthouse: Tall colorful tower!
    return [0, 0.72 + stepIdx * 1.12, 0];
  }
  // Toy Castle
  if (stepIdx === 0) return [0, 0.72, 0];
  if (stepIdx === 1) return [-0.7, 1.87, 0];
  if (stepIdx === 2) return [0.7, 1.87, 0];
  return [0, 3.12, 0];
}

export function createBuildZone(scene, interactables) {
  const group = new THREE.Group();
  group.position.set(PAD_X, 0, PAD_Z);
  scene.add(group);

  // Stone/wooden construction pad
  const padBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.55, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: 0xe9ecef, flatShading: true })
  );
  padBase.position.y = 0.12;
  padBase.receiveShadow = true;
  padBase.userData.interactable = { type: 'build', x: PAD_X - 3.0, z: PAD_Z + 2.2 };
  group.add(padBase);
  interactables.push(padBase);

  // Playful yellow safety border ring
  const borderRing = new THREE.Mesh(
    new THREE.RingGeometry(2.25, 2.52, 18),
    new THREE.MeshBasicMaterial({ color: 0xffd43b, side: THREE.DoubleSide })
  );
  borderRing.rotation.x = -Math.PI / 2;
  borderRing.position.y = 0.25;
  group.add(borderRing);

  // Dynamic container for current blueprint blocks + translucent next-step hologram
  const blocksContainer = new THREE.Group();
  group.add(blocksContainer);

  let currentBp = -1;
  let currentStep = -1;
  let blockMeshes = [];
  let ghostMesh = null;
  let popTimers = [0, 0, 0, 0];

  function rebuildVisuals(bpIdx, buildStep) {
    while (blocksContainer.children.length > 0) {
      const child = blocksContainer.children[0];
      blocksContainer.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    }
    blockMeshes = [];
    ghostMesh = null;

    const steps = BLUEPRINTS[bpIdx];
    for (let i = 0; i < steps.length; i++) {
      const { shape, color } = steps[i];
      const [x, y, z] = getStepPosition(bpIdx, i);
      const geo = createShapeGeometry(shape, i);

      if (i < buildStep) {
        // Placed solid colorful block!
        const mat = new THREE.MeshStandardMaterial({
          color: COLOR_HEX[color],
          flatShading: true,
          roughness: 0.45,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.interactable = { type: 'build', x: PAD_X - 3.0, z: PAD_Z + 2.2 };
        blocksContainer.add(mesh);
        blockMeshes.push({ mesh, baseY: y, step: i });
      } else if (i === buildStep) {
        // Friendly pulsing ghost hologram showing what shape+color goes next!
        const mat = new THREE.MeshStandardMaterial({
          color: COLOR_HEX[color],
          transparent: true,
          opacity: 0.42,
          roughness: 0.3,
          flatShading: true,
        });
        ghostMesh = new THREE.Mesh(geo, mat);
        ghostMesh.position.set(x, y, z);
        ghostMesh.userData.baseY = y;
        blocksContainer.add(ghostMesh);
      }
    }
  }

  function update(snap, time, dt) {
    if (snap.blueprintIdx !== currentBp || snap.buildStep !== currentStep) {
      if (snap.buildStep > currentStep && snap.blueprintIdx === currentBp) {
        popTimers[snap.buildStep - 1] = 0.45;
      }
      currentBp = snap.blueprintIdx;
      currentStep = snap.buildStep;
      rebuildVisuals(currentBp, currentStep);
    }

    // Bouncy snap-in animation for newly placed blocks
    blockMeshes.forEach(({ mesh, step }) => {
      if (popTimers[step] > 0) {
        popTimers[step] = Math.max(0, popTimers[step] - dt);
        const t = 1.0 - popTimers[step] / 0.45;
        const bounce = 1.0 + Math.sin(t * Math.PI) * 0.28;
        mesh.scale.set(bounce, 1.0 / Math.sqrt(bounce), bounce);
      } else {
        mesh.scale.set(1, 1, 1);
      }
    });

    // Gentle hover & pulse for the ghost target piece
    if (ghostMesh) {
      ghostMesh.position.y = ghostMesh.userData.baseY + Math.sin(time * 3.5) * 0.14;
      ghostMesh.rotation.y = Math.sin(time * 1.5) * 0.15;
      ghostMesh.material.opacity = 0.34 + Math.sin(time * 4.5) * 0.16;
    }

    // Celebrate completed building with gentle spin!
    if (snap.buildCompleteTimer > 0) {
      blocksContainer.rotation.y = Math.sin(time * 4.0) * 0.25;
      const pulse = 1.0 + Math.sin(time * 8.0) * 0.05;
      blocksContainer.scale.setScalar(pulse);
    } else {
      blocksContainer.rotation.y *= 0.9;
      blocksContainer.scale.setScalar(1.0);
    }
  }

  return { group, update };
}
