import * as THREE from 'three';
import { createBoatDock } from './AnimalFarmMap.js';

// ============================================================================
// Dinosaur-Era Prehistoric Vegetation: Araucaria Conifers, Cycads, Giant Ferns
// ============================================================================
function createAraucariaTree(x, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f4e37, flatShading: true });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x2b7a3d, flatShading: true });
  const leafMid = new THREE.MeshStandardMaterial({ color: 0x40916c, flatShading: true });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 4.4, 6), trunkMat);
  trunk.position.y = 2.2;
  trunk.castShadow = true;
  g.add(trunk);

  // Tiered prehistoric umbrella discs!
  [
    [2.6, 1.5, 0.45, leafDark],
    [3.6, 1.2, 0.42, leafMid],
    [4.5, 0.85, 0.45, leafDark],
  ].forEach(([y, r, h, m]) => {
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r, h, 7), m);
    tier.position.y = y;
    tier.castShadow = true;
    g.add(tier);
  });

  g.scale.setScalar(scale);
  return g;
}

function createCycadPlant(x, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, flatShading: true });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x52b788, flatShading: true });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 1.25, 7), trunkMat);
  base.position.y = 0.62;
  base.castShadow = true;
  g.add(base);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.55, 4), frondMat);
    leaf.scale.set(1.0, 1.0, 0.25);
    leaf.position.set(Math.cos(a) * 0.7, 1.45, Math.sin(a) * 0.7);
    leaf.rotation.y = -a;
    leaf.rotation.z = -1.05;
    leaf.castShadow = true;
    g.add(leaf);
  }

  g.scale.setScalar(scale);
  return g;
}

// ============================================================================
// 4 Friendly Low-Poly Dinosaurs:
//   0 = Brontosaurus (Teal Long-Neck)
//   1 = Triceratops (Coral-Orange with Frill & 3 Horns)
//   2 = Happy T-Rex (Bright Green with Big Smile & Tiny Arms)
//   3 = Stegosaurus (Purple with Yellow Back Plates)
// ============================================================================
function createFriendlyDinoMesh(idx) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const darkMat = new THREE.MeshBasicMaterial({ color: 0x212529 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true });
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff8fab });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 12),
    new THREE.MeshBasicMaterial({ color: 0x1b3a2f, transparent: true, opacity: 0.24, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.25, 1.55, 18),
    new THREE.MeshBasicMaterial({ color: 0xffef5c, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  root.add(ring);

  const addEyes = (parent, ex, ey, ez) => {
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), whiteMat);
    eL.position.set(-ex, ey, ez);
    const eR = eL.clone();
    eR.position.x = ex;
    const pL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), darkMat);
    pL.position.set(-ex, ey, ez + 0.08);
    const pR = pL.clone();
    pR.position.x = ex;
    const cL = new THREE.Mesh(new THREE.CircleGeometry(0.08, 7), cheekMat);
    cL.position.set(-ex - 0.08, ey - 0.12, ez + 0.06);
    const cR = cL.clone();
    cR.position.x = ex + 0.08;
    parent.add(eL, eR, pL, pR, cL, cR);
  };

  if (idx === 0) {
    // BRONTOSAURUS: tall friendly teal-blue long-neck!
    const mat = new THREE.MeshStandardMaterial({ color: 0x3bc9db, flatShading: true });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xc5f6fa, flatShading: true });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 1.9), mat);
    torso.position.y = 1.25;
    torso.castShadow = true;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.5, 7), mat);
    neck.position.set(0, 2.75, 0.95);
    neck.rotation.x = 0.25;
    neck.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.88), mat);
    head.position.set(0, 3.95, 1.38);
    head.castShadow = true;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.8, 5), mat);
    tail.rotation.x = -Math.PI * 0.58;
    tail.position.set(0, 1.05, -1.65);
    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 1.4), bellyMat);
    belly.position.set(0, 0.72, 0);
    body.add(torso, neck, head, tail, belly);
    addEyes(body, 0.26, 4.02, 1.78);

    [[-0.45, 0.65], [0.45, 0.65], [-0.45, -0.65], [0.45, -0.65]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.82, 0.34), mat);
      leg.position.set(lx, 0.41, lz);
      leg.castShadow = true;
      body.add(leg);
    });
  } else if (idx === 1) {
    // TRICERATOPS: warm coral-orange with big frill + 3 white horns!
    const mat = new THREE.MeshStandardMaterial({ color: 0xff7b42, flatShading: true });
    const frillMat = new THREE.MeshStandardMaterial({ color: 0xffa94d, flatShading: true });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.05, 1.75), mat);
    torso.position.y = 1.05;
    torso.castShadow = true;
    const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 0.22, 8), frillMat);
    frill.rotation.x = Math.PI * 0.42;
    frill.position.set(0, 1.55, 0.85);
    frill.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.7, 0.95), mat);
    head.position.set(0, 1.25, 1.25);
    head.castShadow = true;

    // 3 cute white horns!
    const hornGeo = new THREE.ConeGeometry(0.11, 0.48, 5);
    const hL = new THREE.Mesh(hornGeo, whiteMat);
    hL.rotation.x = Math.PI * 0.38;
    hL.position.set(-0.28, 1.62, 1.65);
    const hR = hL.clone();
    hR.position.x = 0.28;
    const hNose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 5), whiteMat);
    hNose.rotation.x = Math.PI * 0.28;
    hNose.position.set(0, 1.38, 1.78);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.3, 5), mat);
    tail.rotation.x = -Math.PI * 0.55;
    tail.position.set(0, 0.9, -1.4);
    body.add(torso, frill, head, hL, hR, hNose, tail);
    addEyes(body, 0.34, 1.38, 1.66);

    [[-0.48, 0.58], [0.48, 0.58], [-0.48, -0.58], [0.48, -0.58]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.65, 0.34), mat);
      leg.position.set(lx, 0.32, lz);
      body.add(leg);
    });
  } else if (idx === 2) {
    // HAPPY T-REX: bright emerald green, big joyful head, tiny arms!
    const mat = new THREE.MeshStandardMaterial({ color: 0x51cf66, flatShading: true });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd3f9d8, flatShading: true });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 1.25), mat);
    torso.position.set(0, 1.45, 0);
    torso.rotation.x = 0.16;
    torso.castShadow = true;
    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.22), bellyMat);
    belly.position.set(0, 1.38, 0.58);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 1.2), mat);
    head.position.set(0, 2.42, 0.52);
    head.castShadow = true;
    // Friendly white smile teeth!
    const smile = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.22), whiteMat);
    smile.position.set(0, 2.06, 1.04);
    // Tiny adorable T-Rex arms!
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.35, 0.36), mat);
    armL.position.set(-0.62, 1.58, 0.55);
    const armR = armL.clone();
    armR.position.x = 0.62;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.75, 5), mat);
    tail.rotation.x = -Math.PI * 0.58;
    tail.position.set(0, 1.15, -1.25);
    body.add(torso, belly, head, smile, armL, armR, tail);
    addEyes(body, 0.38, 2.58, 1.06);

    [-0.42, 0.42].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.85, 0.48), mat);
      leg.position.set(lx, 0.42, 0);
      leg.castShadow = true;
      body.add(leg);
    });
  } else {
    // STEGOSAURUS: friendly purple body + bright sunny-yellow diamond back plates!
    const mat = new THREE.MeshStandardMaterial({ color: 0x9775fa, flatShading: true });
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, flatShading: true });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.05, 1.85), mat);
    torso.position.y = 1.05;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.78), mat);
    head.position.set(0, 1.15, 1.25);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.45, 5), mat);
    tail.rotation.x = -Math.PI * 0.55;
    tail.position.set(0, 0.95, -1.45);
    body.add(torso, head, tail);
    addEyes(body, 0.26, 1.24, 1.6);

    // 5 iconic yellow diamond back plates!
    for (let p = 0; p < 5; p++) {
      const plate = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), plateMat);
      plate.scale.set(0.32, 1.15, 0.9);
      plate.position.set(0, 1.72, 0.75 - p * 0.45);
      plate.castShadow = true;
      body.add(plate);
    }

    [[-0.44, 0.58], [0.44, 0.58], [-0.44, -0.58], [0.44, -0.58]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 0.32), mat);
      leg.position.set(lx, 0.32, lz);
      body.add(leg);
    });
  }

  // Generous tap box
  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.45, 3.2, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 1.6;
  hit.userData.interactable = { type: 'dino_npc', npcId: 300 + idx };
  root.add(hit);

  return { root, body, ring, hit };
}

// ============================================================================
// Swimming Sea Dinosaur (Friendly Low-Poly Plesiosaur in the Ocean!)
// ============================================================================
function createSeaDinoMesh(colorHex) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, flatShading: true, roughness: 0.4 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x212529 });

  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), mat);
  body.scale.set(0.9, 0.65, 1.45);
  body.position.y = 0.08;
  g.add(body);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 2.2, 7), mat);
  neck.position.set(0, 1.15, 0.95);
  neck.rotation.x = 0.25;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.76), mat);
  head.position.set(0, 2.2, 1.32);
  g.add(head);

  const eL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), whiteMat);
  eL.position.set(-0.22, 2.28, 1.66);
  const eR = eL.clone();
  eR.position.x = 0.22;
  const pL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 5, 5), darkMat);
  pL.position.set(-0.22, 2.28, 1.73);
  const pR = pL.clone();
  pR.position.x = 0.22;
  g.add(eL, eR, pL, pR);

  // Flippers
  const flipGeo = new THREE.ConeGeometry(0.45, 1.25, 3);
  const fL = new THREE.Mesh(flipGeo, mat);
  fL.rotation.z = Math.PI / 2;
  fL.scale.set(0.2, 1.0, 0.7);
  fL.position.set(-1.15, 0.02, 0.2);
  const fR = fL.clone();
  fR.rotation.z = -Math.PI / 2;
  fR.position.x = 1.15;
  g.add(fL, fR);

  // Foam ripple ring around the swimming sea dino
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.55, 16),
    new THREE.MeshBasicMaterial({ color: 0xe3fafc, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = -0.3;
  g.add(ripple);

  return { group: g, fL, fR, ripple };
}

// ============================================================================
// Complete 3D Volcano & Prehistoric Dinosaur Island (Map 3)
// ============================================================================
export function createVolcanoMap(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const interactables = [];
  const groundMeshes = [];

  // Volcanic-Emerald Prehistoric Island Terrain
  const foam = new THREE.Mesh(
    new THREE.RingGeometry(29.8, 32.0, 34),
    new THREE.MeshBasicMaterial({ color: 0xdff7ff, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = -0.36;
  root.add(foam);

  const sand = new THREE.Mesh(
    new THREE.CylinderGeometry(29.6, 31.2, 0.75, 32),
    new THREE.MeshStandardMaterial({ color: 0xe6c79c, flatShading: true })
  );
  sand.position.y = -0.42;
  sand.receiveShadow = true;
  root.add(sand);
  groundMeshes.push(sand);

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(27.2, 28.4, 0.5, 32),
    new THREE.MeshStandardMaterial({ color: 0x5da34d, flatShading: true })
  );
  grass.position.y = -0.25;
  grass.receiveShadow = true;
  root.add(grass);
  groundMeshes.push(grass);

  // ============================================================================
  // Towering Low-Poly Volcano at (0, -16.5) + Cooling Station at (0, -4.5)
  // ============================================================================
  const volcGroup = new THREE.Group();
  volcGroup.position.set(0, 0, -16.5);
  root.add(volcGroup);

  const basaltMat = new THREE.MeshStandardMaterial({ color: 0x545b62, flatShading: true });
  const darkRockMat = new THREE.MeshStandardMaterial({ color: 0x3b4046, flatShading: true });

  const cone = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 9.4, 10.6, 9), basaltMat);
  cone.position.y = 5.2;
  cone.castShadow = true;
  cone.receiveShadow = true;
  cone.userData.interactable = { type: 'volcano_stage' };
  volcGroup.add(cone);
  interactables.push(cone);

  // Rocky side ridges
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ridge = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3, 0), darkRockMat);
    ridge.position.set(Math.cos(a) * 7.8, 1.5, Math.sin(a) * 7.8);
    ridge.scale.set(1.2, 0.9, 1.1);
    ridge.castShadow = true;
    volcGroup.add(ridge);
  }

  // Glowing Magma Crater (dynamically cools from glowing orange-red to calm icy blue!)
  const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff5924 });
  const craterLava = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.65, 0.3, 9), lavaMat);
  craterLava.position.y = 10.42;
  volcGroup.add(craterLava);

  // Lava streams down the front slope
  const lavaStreams = [];
  [-0.35, 0.1, 0.45].forEach((angOffset) => {
    const stream = new THREE.Mesh(new THREE.BoxGeometry(0.95, 7.2, 0.45), lavaMat);
    stream.position.set(Math.sin(angOffset) * 5.2, 6.2, Math.cos(angOffset) * 5.4);
    stream.rotation.x = -0.56;
    stream.rotation.y = angOffset;
    volcGroup.add(stream);
    lavaStreams.push(stream);
  });

  // Rising Volcano Smoke / Cool Steam Puffs
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xffb38a,
    flatShading: true,
    transparent: true,
    opacity: 0.78,
  });
  const smokePuffs = [];
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), smokeMat);
    sp.position.set((i - 2) * 0.4, 11.2 + i * 1.4, 0);
    volcGroup.add(sp);
    smokePuffs.push(sp);
  }

  // Volcano Cooling Station Pad right in front of the Volcano at (0, -4.5)
  const stagePad = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.4, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0xe9ecef, flatShading: true })
  );
  stagePad.position.set(0, 0.08, -4.5);
  stagePad.receiveShadow = true;
  stagePad.userData.interactable = { type: 'volcano_stage' };
  root.add(stagePad);
  interactables.push(stagePad);

  const stageRing = new THREE.Mesh(
    new THREE.RingGeometry(3.0, 3.38, 20),
    new THREE.MeshBasicMaterial({ color: 0x339af0, side: THREE.DoubleSide })
  );
  stageRing.rotation.x = -Math.PI / 2;
  stageRing.position.set(0, 0.18, -4.5);
  root.add(stageRing);

  // ============================================================================
  // Dense Dinosaur-Era Prehistoric Forest (Araucaria Conifers + Cycads + Ferns!)
  // ============================================================================
  const swayTrees = [];
  const forestLayout = [
    // Tall Prehistoric Araucaria Conifers
    [-21.5, -6.5, 1.2, true], [-18.5, -14.5, 1.15, true], [-12.5, -20.5, 1.25, true],
    [13.0, -19.5, 1.2, true], [19.5, -13.5, 1.25, true], [22.0, -5.0, 1.15, true],
    [-22.5, 5.5, 1.2, true], [-18.0, 15.5, 1.25, true], [-8.5, 22.0, 1.2, true],
    [2.5, 23.5, 1.15, true], [13.5, 20.5, 1.2, true], [20.0, 13.5, 1.15, true],
    [-14.0, 8.5, 1.0, true], [14.5, 6.5, 1.05, true],
    // Giant Prehistoric Cycads
    [-16.0, -2.5, 1.15, false], [-11.5, -11.0, 1.0, false], [11.5, -10.5, 1.1, false],
    [16.5, -2.0, 1.1, false], [-13.5, 14.5, 1.15, false], [-3.5, 16.5, 1.1, false],
    [9.5, 15.5, 1.05, false], [16.5, 11.5, 1.0, false], [-19.5, 1.0, 1.1, false],
  ];
  forestLayout.forEach(([tx, tz, sc, isConifer], idx) => {
    const t = isConifer ? createAraucariaTree(tx, tz, sc) : createCycadPlant(tx, tz, sc);
    root.add(t);
    swayTrees.push({ group: t, phase: idx * 0.8 });
  });

  // Colorful Prehistoric Giant Mushrooms & Glowing Amber Crystals!
  const capMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, flatShading: true });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, flatShading: true });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xffb703, flatShading: true, roughness: 0.2 });
  [[-6.5, 10.5], [12.5, 2.5], [-16.5, 10.0], [3.5, 17.5]].forEach(([mx, mz]) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.9, 6), stemMat);
    stem.position.set(mx, 0.45, mz);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 7), capMat);
    cap.position.set(mx, 1.05, mz);
    cap.castShadow = true;
    root.add(stem, cap);
  });
  [[-7.5, -8.5], [7.8, -8.0], [-4.5, 13.5]].forEach(([ax, az]) => {
    const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), amberMat);
    crys.scale.set(0.75, 1.5, 0.75);
    crys.position.set(ax, 0.55, az);
    crys.castShadow = true;
    root.add(crys);
  });

  // East Shore Wooden Sailboat Dock at (24.2, 2.0)
  const boatDock = createBoatDock(24.2, 2.0, 1, 0, interactables);
  root.add(boatDock.group);

  // 4 Wandering Friendly Dinosaurs
  const dinoVisuals = [0, 1, 2, 3].map((idx) => {
    const dv = createFriendlyDinoMesh(idx);
    root.add(dv.root);
    interactables.push(dv.hit);
    return dv;
  });

  // 3 Swimming Sea Dinosaurs (Plesiosaurs) in the blue ocean water around the island!
  const seaColors = [0x22b8cf, 0x38d9a9, 0x748ffc];
  const seaDinoVisuals = seaColors.map((hex) => {
    const sd = createSeaDinoMesh(hex);
    root.add(sd.group);
    return sd;
  });

  const lavaTargetColor = new THREE.Color();
  const smokeTargetColor = new THREE.Color();

  function update(snap, time, dt) {
    // Volcano visual cooling progression: 0=Hot Orange, 1=Warm Gold, 2=Cool Aqua, 3=Sparkling Calm Blue!
    const lavaPalette = [0xff4d1a, 0xff9f1c, 0x4dabf7, 0x38d9a9];
    const smokePalette = [0xffa97a, 0xffe066, 0xd0ebff, 0xe3fafc];
    const step = Math.min(3, snap.volcanoStep);
    lavaTargetColor.setHex(lavaPalette[step]);
    smokeTargetColor.setHex(smokePalette[step]);
    lavaMat.color.lerp(lavaTargetColor, 0.12);
    smokeMat.color.lerp(smokeTargetColor, 0.12);

    // Gentle volcano rumble pulse when hot, serene calm when saved!
    const rumble = step < 3 ? Math.sin(time * (10 - step * 2)) * (0.04 * (3 - step)) : 0;
    volcGroup.position.x = rumble;

    // Rising smoke / cool steam puffs
    smokePuffs.forEach((sp, i) => {
      const cyc = (time * 0.35 + i * 0.2) % 1.0;
      sp.position.y = 10.6 + cyc * 6.5;
      sp.position.x = Math.sin(time * 1.2 + i) * 1.1;
      sp.scale.setScalar(0.65 + cyc * 1.1);
      sp.material.opacity = (1.0 - cyc) * 0.72;
    });

    // Tree sway
    swayTrees.forEach((t) => {
      t.group.rotation.z = Math.sin(time * 1.2 + t.phase) * 0.02;
    });

    // Boat dock
    boatDock.boat.visible = snap.boatTimer <= 0;
    boatDock.boat.position.y = -0.05 + Math.sin(time * 2.2) * 0.08;
    boatDock.boat.rotation.z = Math.sin(time * 1.7) * 0.04;

    // Update 4 Wandering Friendly Dinosaurs
    dinoVisuals.forEach((d, idx) => {
      const st = snap.dinoNpcs[idx];
      if (!st) return;
      d.root.position.set(st.x, 0, st.z);
      d.root.rotation.y = st.angle;

      if (st.waveTimer > 0) {
        d.body.position.y = Math.abs(Math.sin(time * 10 + idx)) * 0.5;
        d.body.rotation.z = Math.sin(time * 12 + idx) * 0.08;
      } else if (st.speed > 0.15) {
        d.body.position.y = Math.abs(Math.sin(time * 7 + idx)) * 0.16;
        d.body.rotation.z = Math.sin(time * 7 + idx) * 0.04;
      } else {
        d.body.position.y = Math.sin(time * 2.2 + idx) * 0.04;
        d.body.rotation.z *= 0.85;
      }
      d.ring.material.opacity = snap.nearestDino === idx ? 0.55 + Math.sin(time * 5) * 0.25 : 0;
    });

    // Update 3 Swimming Sea Dinosaurs in the Ocean!
    seaDinoVisuals.forEach((sd, idx) => {
      const st = snap.seaDinos[idx];
      if (!st) return;
      sd.group.position.set(st.x, -0.1 + Math.sin(time * 2.6 + idx) * 0.12, st.z);
      sd.group.rotation.y = st.angle;
      const paddle = Math.sin(time * 5.0 + idx) * 0.35;
      sd.fL.rotation.y = paddle;
      sd.fR.rotation.y = -paddle;
      sd.ripple.scale.setScalar(1.0 + Math.sin(time * 3.0 + idx) * 0.12);
    });
  }

  return { root, interactables, groundMeshes, update };
}
