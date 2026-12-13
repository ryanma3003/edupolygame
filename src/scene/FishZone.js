import * as THREE from 'three';
import { COLOR_HEX, FISH_STATE } from '../wasmBridge.js';

const BOBBER_X = 29.0;
const BOBBER_Z = 16.0;
const POND_X = 30.0;
const POND_Z = 16.5;

function createFishMesh(colorHex) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    flatShading: true,
    roughness: 0.4,
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    flatShading: true,
    roughness: 0.5,
  });

  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), bodyMat);
  body.scale.set(0.65, 0.85, 1.45);
  body.castShadow = true;
  g.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.38, 4), bodyMat);
  tail.rotation.x = Math.PI / 2;
  tail.position.z = -0.54;
  g.add(tail);

  const topFin = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.25, 3), finMat);
  topFin.position.set(0, 0.28, 0.02);
  topFin.rotation.x = -0.35;
  g.add(topFin);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1d1d1d });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), eyeMat);
  eyeL.position.set(-0.15, 0.08, 0.26);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), eyeMat);
  eyeR.position.set(0.15, 0.08, 0.26);
  g.add(eyeL, eyeR);

  return { group: g, tail };
}

export function createFishZone(scene, interactables) {
  const group = new THREE.Group();
  scene.add(group);

  // Extended Wooden Pier jutting out over the sandy beach into the sparkling SE bay!
  const pierGroup = new THREE.Group();
  pierGroup.position.set(23.6, 0, 13.1);
  pierGroup.rotation.y = Math.atan2(BOBBER_X - 23.6, BOBBER_Z - 13.1);
  group.add(pierGroup);

  const plankMat = new THREE.MeshStandardMaterial({ color: 0xc7894c, flatShading: true });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x8c592b, flatShading: true });

  // 8 sturdy wooden pier planks extending right over the water
  for (let i = 0; i < 8; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 0.56), plankMat);
    plank.position.set(0, 0.22, -2.0 + i * 0.65);
    plank.receiveShadow = true;
    plank.castShadow = true;
    plank.userData.interactable = { type: 'pier', x: 24.4, z: 13.6 };
    pierGroup.add(plank);
    interactables.push(plank);
  }

  // Pier support pilings reaching down into the water
  [[-1.05, -1.7], [1.05, -1.7], [-1.05, 0.3], [1.05, 0.3], [-1.05, 2.3], [1.05, 2.3]].forEach(([x, z]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.5, 6), postMat);
    post.position.set(x, 0.02, z);
    post.castShadow = true;
    pierGroup.add(post);
  });

  // Cute fish bucket on the pier
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.22, 0.44, 8),
    new THREE.MeshStandardMaterial({ color: 0x4cc9f0, flatShading: true })
  );
  bucket.position.set(-0.82, 0.52, 1.9);
  bucket.castShadow = true;
  pierGroup.add(bucket);

  // Bobber + Cast/Bite Splash Ring
  const bobberGroup = new THREE.Group();
  bobberGroup.position.set(BOBBER_X, -0.05, BOBBER_Z);
  bobberGroup.visible = false;
  group.add(bobberGroup);

  const bobberTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xff4d6d, flatShading: true })
  );
  const bobberBottom = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true })
  );
  bobberGroup.add(bobberTop, bobberBottom);

  const splashRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.8, 18),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
  );
  splashRing.rotation.x = -Math.PI / 2;
  splashRing.position.set(BOBBER_X, -0.08, BOBBER_Z);
  splashRing.visible = false;
  group.add(splashRing);

  // Smooth curved fishing line (5 segments so it bows naturally when casting!)
  const linePts = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ];
  const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
  const fishingLine = new THREE.Line(
    lineGeo,
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
  );
  fishingLine.visible = false;
  group.add(fishingLine);

  // 5 Colorful Low-Poly Fish driven by Rust WASM
  const fishVisuals = [];
  for (let i = 0; i < 5; i++) {
    const fish = createFishMesh(COLOR_HEX[i % COLOR_HEX.length]);
    fish.group.position.set(POND_X, -0.2, POND_Z);
    fish.group.userData.interactable = { type: 'pier', x: 24.4, z: 13.6 };
    group.add(fish.group);
    fishVisuals.push(fish);
  }

  // Caught fish celebration mesh
  const caughtFishMeshes = COLOR_HEX.map((hex) => {
    const fm = createFishMesh(hex);
    fm.group.scale.setScalar(1.5);
    fm.group.visible = false;
    group.add(fm.group);
    return fm.group;
  });

  function update(snap, time, rodTipPos) {
    // Update all 5 swimming fish
    for (let i = 0; i < 5; i++) {
      const f = snap.fishes[i];
      const v = fishVisuals[i];
      if (f.state === 3) {
        v.group.visible = false;
      } else {
        v.group.visible = true;
        const bobY =
          f.state === 2
            ? -0.02 + Math.sin(time * 18) * 0.14
            : -0.18 + Math.sin(time * 3 + i) * 0.05;
        v.group.position.set(f.x, bobY, f.z);
        v.group.rotation.y = f.angle;
        v.tail.rotation.y = Math.sin(time * (f.state === 2 ? 22 : 9) + i) * 0.45;
      }
    }

    const lineActive = snap.fishState === FISH_STATE.WAITING || snap.fishState === FISH_STATE.BITE;
    bobberGroup.visible = lineActive;
    fishingLine.visible = lineActive;

    if (lineActive && rodTipPos) {
      let bx = BOBBER_X;
      let by = -0.04 + Math.sin(time * 3.5) * 0.05;
      let bz = BOBBER_Z;

      if (snap.fishCastTimer > 0) {
        // Bobber arcs gracefully from the rod tip into the water during the cast motion!
        const p = 1.0 - snap.fishCastTimer / 0.65;
        if (p < 0.35) {
          // Held at the rod tip during wind-up!
          bx = rodTipPos.x;
          by = rodTipPos.y - 0.15;
          bz = rodTipPos.z;
        } else {
          // Parabolic flight through the air!
          const flight = (p - 0.35) / 0.65;
          const ease = 1.0 - Math.pow(1.0 - flight, 2);
          bx = rodTipPos.x + (BOBBER_X - rodTipPos.x) * ease;
          bz = rodTipPos.z + (BOBBER_Z - rodTipPos.z) * ease;
          const baseH = rodTipPos.y * (1.0 - ease) + -0.04 * ease;
          by = baseH + Math.sin(flight * Math.PI) * 2.6;
        }
      } else if (snap.fishState === FISH_STATE.BITE) {
        by = -0.14 + Math.sin(time * 20) * 0.2;
      }

      bobberGroup.position.set(bx, by, bz);

      // Update curved 5-point fishing line from rod tip to bobber
      const posAttr = fishingLine.geometry.attributes.position;
      const sag = snap.fishCastTimer > 0 ? 0.55 : snap.fishState === FISH_STATE.BITE ? 0.05 : 0.35;
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        const lx = rodTipPos.x + (bx - rodTipPos.x) * t;
        const lz = rodTipPos.z + (bz - rodTipPos.z) * t;
        const ly = rodTipPos.y + (by + 0.1 - rodTipPos.y) * t - Math.sin(t * Math.PI) * sag;
        posAttr.setXYZ(i, lx, ly, lz);
      }
      posAttr.needsUpdate = true;
    }

    // Splash ring pulses on BITE or right as the cast lands!
    const castLanding = snap.fishCastTimer > 0 && snap.fishCastTimer < 0.15;
    splashRing.visible = snap.fishState === FISH_STATE.BITE || castLanding;
    if (splashRing.visible) {
      const p = (time * 2.4) % 1.0;
      splashRing.scale.setScalar(0.8 + p * 2.0);
      splashRing.material.opacity = (1.0 - p) * 0.9;
    }

    // Caught fish celebration leap!
    caughtFishMeshes.forEach((m, idx) => {
      const show = snap.fishState === FISH_STATE.CAUGHT && snap.lastCaughtColor === idx;
      m.visible = show;
      if (show) {
        const progress = Math.max(0, Math.min(1, 1.0 - snap.fishTimer / 1.6));
        const arcY = 0.6 + Math.sin(progress * Math.PI) * 2.6;
        m.position.set(
          BOBBER_X + (snap.px - BOBBER_X) * progress * 0.65,
          arcY,
          BOBBER_Z + (snap.pz - BOBBER_Z) * progress * 0.65
        );
        m.rotation.y = time * 5.0;
        m.rotation.z = Math.sin(time * 10.0) * 0.3;
      }
    });
  }

  return { group, update };
}
