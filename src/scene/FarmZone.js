import * as THREE from 'three';
import { PLOT_STATE } from '../wasmBridge.js';

const PLOT_COORDS = [
  [-16.4, -12.2],
  [-12.6, -12.2],
  [-16.4, -8.8],
  [-12.6, -8.8],
];

function createCropMesh(cropType) {
  const g = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x52c41a, flatShading: true });

  if (cropType === 0) {
    // Carrot: bright orange cone peeking out + leafy green tuft
    const body = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.72, 6),
      new THREE.MeshStandardMaterial({ color: 0xff851b, flatShading: true })
    );
    body.rotation.x = Math.PI;
    body.position.y = 0.25;
    body.castShadow = true;
    g.add(body);

    for (let i = 0; i < 3; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 4), leafMat);
      leaf.position.set(Math.cos(i * 2.1) * 0.08, 0.72, Math.sin(i * 2.1) * 0.08);
      leaf.rotation.z = (i - 1) * 0.35;
      g.add(leaf);
    }
  } else if (cropType === 1) {
    // Strawberry bush: leafy base + juicy red berries
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), leafMat);
    bush.position.y = 0.38;
    bush.castShadow = true;
    g.add(bush);

    const berryMat = new THREE.MeshStandardMaterial({ color: 0xff4d6d, flatShading: true });
    const offsets = [
      [0.24, 0.52, 0.22],
      [-0.24, 0.48, 0.2],
      [0.0, 0.68, -0.18],
    ];
    offsets.forEach(([x, y, z]) => {
      const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), berryMat);
      b.position.set(x, y, z);
      g.add(b);
    });
  } else {
    // Corn stalk: tall golden cob + green husks
    const cob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 0.85, 6),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, flatShading: true })
    );
    cob.position.y = 0.52;
    cob.castShadow = true;
    g.add(cob);

    const huskL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65, 4), leafMat);
    huskL.position.set(-0.2, 0.36, 0);
    huskL.rotation.z = 0.35;
    const huskR = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65, 4), leafMat);
    huskR.position.set(0.2, 0.36, 0);
    huskR.rotation.z = -0.35;
    g.add(huskL, huskR);
  }
  return g;
}

export function createFarmZone(scene, interactables) {
  const group = new THREE.Group();
  scene.add(group);

  // Cozy wooden garden fence around the farm patch
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xc98a4b, flatShading: true });
  const postGeo = new THREE.BoxGeometry(0.22, 0.72, 0.22);
  const posts = [
    [-18.6, -14.4], [-14.5, -14.4], [-10.4, -14.4],
    [-18.6, -10.5], [-18.6, -6.6],
    [-10.4, -14.4], [-10.4, -10.5],
  ];
  posts.forEach(([x, z]) => {
    const post = new THREE.Mesh(postGeo, fenceMat);
    post.position.set(x, 0.36, z);
    post.castShadow = true;
    group.add(post);
  });

  // Back fence rail
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.14, 0.12), fenceMat);
  backRail.position.set(-14.5, 0.52, -14.4);
  group.add(backRail);

  // Left fence rail
  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 8.0), fenceMat);
  leftRail.position.set(-18.6, 0.52, -10.5);
  group.add(leftRail);

  // Cute Barn Signpost Icon
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.9, 6), fenceMat);
  signPost.position.set(-18.4, 0.95, -6.4);
  signPost.castShadow = true;
  group.add(signPost);

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.75, 0.15),
    new THREE.MeshStandardMaterial({ color: 0xffe066, flatShading: true })
  );
  signBoard.position.set(-18.4, 1.85, -6.4);
  signBoard.rotation.y = 0.45;
  signBoard.castShadow = true;
  group.add(signBoard);

  // 4 Interactive Raised Garden Plots
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb0723b, flatShading: true });
  const soilDryMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, flatShading: true });
  const soilWetMat = new THREE.MeshStandardMaterial({ color: 0x4b2e19, flatShading: true });
  const seedMat = new THREE.MeshStandardMaterial({ color: 0xf4d35e, flatShading: true });

  const plotVisuals = [];

  PLOT_COORDS.forEach(([x, z], idx) => {
    const plotGroup = new THREE.Group();
    plotGroup.position.set(x, 0, z);
    group.add(plotGroup);

    // Raised wooden border
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 2.2), woodMat);
    frame.position.y = 0.14;
    frame.receiveShadow = true;
    frame.castShadow = true;
    frame.userData.interactable = { type: 'plot', index: idx, x, z };
    plotGroup.add(frame);
    interactables.push(frame);

    // Soil bed
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.24, 1.88), soilDryMat.clone());
    soil.position.y = 0.2;
    soil.receiveShadow = true;
    soil.userData.interactable = { type: 'plot', index: idx, x, z };
    plotGroup.add(soil);
    interactables.push(soil);

    // Highlight ring (pulses when ready or nearest!)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.38, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffef5c,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    plotGroup.add(ring);

    // Seeds group (3 little golden seed mounds)
    const seedsGroup = new THREE.Group();
    [[-0.4, -0.3], [0.4, -0.2], [0.0, 0.4]].forEach(([sx, sz]) => {
      const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), seedMat);
      s.position.set(sx, 0.36, sz);
      seedsGroup.add(s);
    });
    seedsGroup.visible = false;
    plotGroup.add(seedsGroup);

    // Crop container (we pre-create 3 crop meshes so switching is instant!)
    const cropMeshes = [createCropMesh(0), createCropMesh(1), createCropMesh(2)];
    cropMeshes.forEach((m) => {
      m.position.y = 0.3;
      m.visible = false;
      plotGroup.add(m);
    });

    plotVisuals.push({
      plotGroup,
      soil,
      ring,
      seedsGroup,
      cropMeshes,
      soilDryColor: soilDryMat.color.clone(),
      soilWetColor: soilWetMat.color.clone(),
    });
  });

  function update(snap, time) {
    for (let i = 0; i < 4; i++) {
      const p = snap.plots[i];
      const v = plotVisuals[i];

      // Darken soil when watered/ready
      const isWet = p.state === PLOT_STATE.WATERED || p.state === PLOT_STATE.READY;
      v.soil.material.color.lerp(isWet ? v.soilWetColor : v.soilDryColor, 0.15);

      // Show seeds if seeded
      v.seedsGroup.visible = p.state === PLOT_STATE.SEEDED;

      // Show growing/ready crop
      v.cropMeshes.forEach((m, cIdx) => {
        const active =
          (p.state === PLOT_STATE.WATERED || p.state === PLOT_STATE.READY) &&
          p.cropType === cIdx;
        m.visible = active;
        if (active) {
          const baseScale = 0.25 + p.growth * 0.95;
          const readyBounce =
            p.state === PLOT_STATE.READY ? 1.0 + Math.sin(time * 6 + i) * 0.1 : 1.0;
          m.scale.setScalar(baseScale * readyBounce);
          m.rotation.y = p.state === PLOT_STATE.READY ? Math.sin(time * 3 + i) * 0.2 : 0;
        }
      });

      // Highlight ring when nearest or ready
      const isNearest = snap.nearestPlot === i;
      const isReady = p.state === PLOT_STATE.READY;
      if (isReady) {
        v.ring.material.color.setHex(0x69f0ae);
        v.ring.material.opacity = 0.55 + Math.sin(time * 6) * 0.3;
        v.ring.scale.setScalar(1.0 + Math.sin(time * 5) * 0.06);
      } else if (isNearest) {
        v.ring.material.color.setHex(0xffef5c);
        v.ring.material.opacity = 0.5 + Math.sin(time * 4) * 0.2;
        v.ring.scale.setScalar(1.0);
      } else {
        v.ring.material.opacity = 0.0;
      }
    }
  }

  return { group, update };
}
