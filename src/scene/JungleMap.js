import * as THREE from 'three';
import { createBoatDock } from './AnimalFarmMap.js';

// ============================================================================
// Lush Low-Poly Palm Tree & Rainforest Canopy Tree
// ============================================================================
function createPalmTree(x, z, scale = 1.0, tilt = 0.14) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, flatShading: true });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x37b24d, flatShading: true });
  const cocoMat = new THREE.MeshStandardMaterial({ color: 0x5c3317, flatShading: true });

  // Segmented slightly curved palm trunk
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 - i * 0.02, 0.22 - i * 0.02, 0.9, 6),
      trunkMat
    );
    seg.position.set(i * tilt * 0.4, 0.45 + i * 0.85, 0);
    seg.rotation.z = -tilt * (0.4 + i * 0.2);
    seg.castShadow = true;
    g.add(seg);
  }

  const topX = 3 * tilt * 0.4 + 0.1;
  const topY = 3.55;

  // Starburst tropical palm fronds
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.95, 4), frondMat);
    frond.scale.set(1.0, 1.0, 0.25);
    frond.position.set(topX + Math.cos(ang) * 0.85, topY + 0.1, Math.sin(ang) * 0.85);
    frond.rotation.y = -ang;
    frond.rotation.z = -1.15;
    frond.castShadow = true;
    g.add(frond);
  }

  // Little coconuts under the crown
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1;
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.14, 5, 5), cocoMat);
    c.position.set(topX + Math.cos(a) * 0.25, topY - 0.18, Math.sin(a) * 0.25);
    g.add(c);
  }

  g.scale.setScalar(scale);
  return g;
}

function createJungleCanopyTree(x, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7f4f24, flatShading: true });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x2b8a3e, flatShading: true });
  const leafBright = new THREE.MeshStandardMaterial({ color: 0x51cf66, flatShading: true });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 2.2, 6), trunkMat);
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  g.add(trunk);

  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 0), leafDark);
  c1.position.set(0, 2.55, 0);
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 0), leafBright);
  c2.position.set(0.55, 3.25, 0.3);
  c2.castShadow = true;
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 0), leafBright);
  c3.position.set(-0.55, 3.0, -0.35);
  c3.castShadow = true;
  g.add(c1, c2, c3);

  g.scale.setScalar(scale);
  return g;
}

// ============================================================================
// 4 Distinct Tropical Birds: 0=Parrot, 1=Toucan, 2=Owl, 3=Flamingo
// ============================================================================
function createBirdMesh(birdId) {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x212529, flatShading: true });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, flatShading: true });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xff922b, flatShading: true });

  const wingL = new THREE.Group();
  const wingR = new THREE.Group();

  if (birdId === 0) {
    // PARROT: bright scarlet red body, blue wings, yellow beak!
    const redMat = new THREE.MeshStandardMaterial({ color: 0xff4d5a, flatShading: true });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x339af0, flatShading: true });
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), redMat);
    body.scale.set(0.85, 1.15, 0.9);
    body.position.y = 0.65;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), redMat);
    head.position.set(0, 1.18, 0.12);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 4), yellowMat);
    beak.rotation.x = Math.PI * 0.62;
    beak.position.set(0, 1.12, 0.48);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 4), blueMat);
    tail.rotation.x = -Math.PI * 0.78;
    tail.position.set(0, 0.32, -0.45);
    g.add(body, head, beak, tail);

    const wGeo = new THREE.BoxGeometry(0.14, 0.55, 0.38);
    wingL.position.set(-0.38, 0.85, 0);
    wingL.add(new THREE.Mesh(wGeo, blueMat));
    wingR.position.set(0.38, 0.85, 0);
    wingR.add(new THREE.Mesh(wGeo, blueMat));
    g.add(wingL, wingR);
  } else if (birdId === 1) {
    // TOUCAN: sleek black body, sunny yellow chest, giant orange-yellow beak!
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), darkMat);
    body.scale.set(0.88, 1.1, 0.95);
    body.position.y = 0.65;
    body.castShadow = true;
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.16), yellowMat);
    chest.position.set(0, 0.78, 0.36);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), darkMat);
    head.position.set(0, 1.15, 0.1);
    const bigBeak = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.78), orangeMat);
    bigBeak.position.set(0, 1.14, 0.62);
    const beakTip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.18), yellowMat);
    beakTip.position.set(0, 1.14, 1.04);
    g.add(body, chest, head, bigBeak, beakTip);

    const wGeo = new THREE.BoxGeometry(0.14, 0.52, 0.38);
    wingL.position.set(-0.4, 0.82, 0);
    wingL.add(new THREE.Mesh(wGeo, darkMat));
    wingR.position.set(0.4, 0.82, 0);
    wingR.add(new THREE.Mesh(wGeo, darkMat));
    g.add(wingL, wingR);
  } else if (birdId === 2) {
    // OWL: plump brown body + giant round golden eyes + cute ear tufts!
    const brownMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, flatShading: true });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xffe8cc, flatShading: true });
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), brownMat);
    body.scale.set(1.0, 1.15, 0.92);
    body.position.y = 0.72;
    body.castShadow = true;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.36, 7, 7), creamMat);
    belly.position.set(0, 0.64, 0.26);
    const eyeRingL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 10), yellowMat);
    eyeRingL.rotation.x = Math.PI / 2;
    eyeRingL.position.set(-0.2, 1.05, 0.4);
    const eyeRingR = eyeRingL.clone();
    eyeRingR.position.x = 0.2;
    const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), darkMat);
    pupilL.position.set(-0.2, 1.05, 0.48);
    const pupilR = pupilL.clone();
    pupilR.position.x = 0.2;
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 4), orangeMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.9, 0.52);
    const tuftL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), brownMat);
    tuftL.position.set(-0.28, 1.38, 0.1);
    tuftL.rotation.z = 0.35;
    const tuftR = tuftL.clone();
    tuftR.position.x = 0.28;
    tuftR.rotation.z = -0.35;
    g.add(body, belly, eyeRingL, eyeRingR, pupilL, pupilR, beak, tuftL, tuftR);

    const wGeo = new THREE.BoxGeometry(0.16, 0.56, 0.38);
    wingL.position.set(-0.48, 0.82, 0);
    wingL.add(new THREE.Mesh(wGeo, brownMat));
    wingR.position.set(0.48, 0.82, 0);
    wingR.add(new THREE.Mesh(wGeo, brownMat));
    g.add(wingL, wingR);
  } else {
    // FLAMINGO: bright pink body + tall slender legs + curved neck!
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff6b9d, flatShading: true });
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 5), pinkMat);
    legL.position.set(-0.12, 0.42, 0);
    const legR = legL.clone();
    legR.position.x = 0.12;
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), pinkMat);
    body.scale.set(0.85, 0.85, 1.25);
    body.position.y = 1.0;
    body.castShadow = true;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.8, 6), pinkMat);
    neck.position.set(0, 1.48, 0.32);
    neck.rotation.x = 0.2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), pinkMat);
    head.position.set(0, 1.88, 0.42);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 4), darkMat);
    beak.rotation.x = Math.PI * 0.72;
    beak.position.set(0, 1.8, 0.68);
    g.add(legL, legR, body, neck, head, beak);

    const wGeo = new THREE.BoxGeometry(0.12, 0.44, 0.48);
    wingL.position.set(-0.38, 1.05, 0);
    wingL.add(new THREE.Mesh(wGeo, pinkMat));
    wingR.position.set(0.38, 1.05, 0);
    wingR.add(new THREE.Mesh(wGeo, pinkMat));
    g.add(wingL, wingR);
  }

  // Cute shiny eyes for Parrot, Toucan, Flamingo
  if (birdId !== 2) {
    const ey = birdId === 3 ? 1.92 : 1.2;
    const ez = birdId === 3 ? 0.56 : 0.34;
    const ex = birdId === 3 ? 0.14 : 0.2;
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), whiteMat);
    eL.position.set(-ex, ey, ez);
    const eR = eL.clone();
    eR.position.x = ex;
    const pL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), darkMat);
    pL.position.set(-ex, ey, ez + 0.04);
    const pR = pL.clone();
    pR.position.x = ex;
    g.add(eL, eR, pL, pR);
  }

  return { group: g, wingL, wingR };
}

// ============================================================================
// 4 Wandering Primordial Jungle Villagers Wearing Colorful Jungle Masks!
// ============================================================================
function createMaskedJungleNpc(idx) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const palettes = [
    { mask: 0xe85d04, stripe: 0xffd43b, feather: 0xff4d5a, tunic: 0x52b788 }, // 0: Chief Tiki (red/gold mask)
    { mask: 0x15aabf, stripe: 0xffe066, feather: 0x40c057, tunic: 0xc98a4b }, // 1: Koko (teal/yellow mask)
    { mask: 0x845ef7, stripe: 0xff922b, feather: 0xff85c0, tunic: 0x74c69d }, // 2: Maya (purple/orange mask)
    { mask: 0x40c057, stripe: 0xffd43b, feather: 0x339af0, tunic: 0xb0723b }, // 3: Bongo (green/gold mask)
  ][idx];

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb87a4b, flatShading: true });
  const tunicMat = new THREE.MeshStandardMaterial({ color: palettes.tunic, flatShading: true });
  const maskMat = new THREE.MeshStandardMaterial({ color: palettes.mask, flatShading: true });
  const stripeMat = new THREE.MeshStandardMaterial({ color: palettes.stripe, flatShading: true });
  const featherMat = new THREE.MeshStandardMaterial({ color: palettes.feather, flatShading: true });
  const eyeGlow = new THREE.MeshBasicMaterial({ color: 0xfff3bf });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x212529 });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 10),
    new THREE.MeshBasicMaterial({ color: 0x133824, transparent: true, opacity: 0.25, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.96, 16),
    new THREE.MeshBasicMaterial({ color: 0xffef5c, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  root.add(ring);

  // Leafy primordial tunic torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 0.82, 7), tunicMat);
  torso.position.y = 0.68;
  torso.castShadow = true;
  body.add(torso);

  // Head + Big Expressive Carved Jungle Mask!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.52, 0);
  body.add(headGroup);

  const headBack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), skinMat);
  headBack.castShadow = true;
  headGroup.add(headBack);

  // Carved Tribal Jungle Mask Plate
  const maskPlate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.98, 0.22), maskMat);
  maskPlate.position.set(0, 0.06, 0.36);
  maskPlate.castShadow = true;
  headGroup.add(maskPlate);

  // Painted tribal stripes on the mask
  const topStripe = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 0.25), stripeMat);
  topStripe.position.set(0, 0.36, 0.37);
  const mouthSmile = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.25), stripeMat);
  mouthSmile.position.set(0, -0.22, 0.37);
  headGroup.add(topStripe, mouthSmile);

  // Friendly glowing mask eyes
  const eyeL = new THREE.Mesh(new THREE.CircleGeometry(0.12, 8), eyeGlow);
  eyeL.position.set(-0.22, 0.08, 0.49);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.22;
  const pupL = new THREE.Mesh(new THREE.CircleGeometry(0.055, 6), darkMat);
  pupL.position.set(-0.22, 0.08, 0.5);
  const pupR = pupL.clone();
  pupR.position.x = 0.22;
  headGroup.add(eyeL, eyeR, pupL, pupR);

  // Colorful Jungle Feather Crown on top of the mask!
  [-0.28, 0, 0.28].forEach((fx, fi) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 4), fi === 1 ? stripeMat : featherMat);
    f.position.set(fx, 0.72, 0.34);
    f.rotation.z = -fx * 0.9;
    f.castShadow = true;
    headGroup.add(f);
  });

  // Arms & legs
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.18), skinMat);
  armL.position.set(-0.5, 0.76, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.18), skinMat);
  armR.position.set(0.5, 0.76, 0);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.22), skinMat);
  legL.position.set(-0.2, 0.17, 0);
  const legR = legL.clone();
  legR.position.x = 0.2;
  body.add(armL, armR, legL, legR);

  // Generous tap box
  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 2.6, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 1.3;
  hit.userData.interactable = { type: 'jungle_npc', npcId: 200 + idx };
  root.add(hit);

  return { root, body, armL, armR, legL, legR, ring, hit };
}

// ============================================================================
// Complete 3D Jungle Island Map (Map 2)
// ============================================================================
export function createJungleMap(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const interactables = [];
  const groundMeshes = [];

  // Lush Tropical Jungle Island Terrain
  const foam = new THREE.Mesh(
    new THREE.RingGeometry(30.0, 32.2, 34),
    new THREE.MeshBasicMaterial({ color: 0xdff7ff, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = -0.36;
  root.add(foam);

  const sand = new THREE.Mesh(
    new THREE.CylinderGeometry(29.8, 31.4, 0.75, 32),
    new THREE.MeshStandardMaterial({ color: 0xf9d89c, flatShading: true })
  );
  sand.position.y = -0.42;
  sand.receiveShadow = true;
  root.add(sand);
  groundMeshes.push(sand);

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(27.5, 28.6, 0.5, 32),
    new THREE.MeshStandardMaterial({ color: 0x4cb944, flatShading: true })
  );
  grass.position.y = -0.25;
  grass.receiveShadow = true;
  root.add(grass);
  groundMeshes.push(grass);

  // ============================================================================
  // Waterfall Cliff (North) + Winding Flowing Jungle River + Wooden Bridge!
  // ============================================================================
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x6c757d, flatShading: true });
  const mossRockMat = new THREE.MeshStandardMaterial({ color: 0x40916c, flatShading: true });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x22b8cf,
    flatShading: true,
    roughness: 0.2,
    transparent: true,
    opacity: 0.92,
  });
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xe3fafc, transparent: true, opacity: 0.85 });

  // Waterfall Rocky Cliff at (0, -20.5)
  const cliffGroup = new THREE.Group();
  cliffGroup.position.set(0, 0, -20.5);
  root.add(cliffGroup);

  const cliffBlocks = [
    [-3.6, 2.8, 0, 4.0, 5.6, 4.2, rockMat],
    [3.6, 2.6, 0.2, 4.0, 5.2, 4.2, rockMat],
    [0, 3.6, -1.6, 5.4, 7.2, 3.4, rockMat],
    [-2.4, 5.6, -1.0, 3.2, 1.4, 3.2, mossRockMat],
    [2.6, 5.3, -0.8, 3.2, 1.2, 3.2, mossRockMat],
    [0, 7.2, -1.8, 4.2, 1.1, 3.0, mossRockMat],
  ];
  cliffBlocks.forEach(([cx, cy, cz, w, h, d, m]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(cx, cy, cz);
    b.castShadow = true;
    b.receiveShadow = true;
    cliffGroup.add(b);
  });

  // Main Waterfall Curtain
  const wfCurtain = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.0, 0.6), waterMat);
  wfCurtain.position.set(0, 3.5, 0.35);
  cliffGroup.add(wfCurtain);

  // Animated falling white water ribbons!
  const fallStreaks = [];
  for (let i = 0; i < 6; i++) {
    const streak = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.5, 0.72), foamMat);
    streak.position.set(-1.1 + (i % 3) * 1.1, 1.0 + i * 1.1, 0.42);
    cliffGroup.add(streak);
    fallStreaks.push(streak);
  }

  // Bubbling Plunge Pool + Mist Puffs
  const plungePool = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.14, 14), waterMat);
  plungePool.position.set(0, 0.06, 2.6);
  cliffGroup.add(plungePool);

  const mistPuffs = [];
  for (let i = 0; i < 5; i++) {
    const mp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), foamMat);
    mp.position.set(-1.2 + i * 0.6, 0.4, 1.1);
    cliffGroup.add(mp);
    mistPuffs.push(mp);
  }

  // Winding Flowing River from Plunge Pool (0, -17) all the way to the SE ocean (8, 28)!
  const riverWaypoints = [
    [0.0, -16.5],
    [0.8, -11.0],
    [1.8, -5.0],
    [1.4, 1.5],
    [2.4, 8.0],
    [4.6, 14.5],
    [6.6, 21.0],
    [8.2, 27.5],
  ];
  const riverSegments = [];
  for (let i = 0; i < riverWaypoints.length - 1; i++) {
    const [x1, z1] = riverWaypoints[i];
    const [x2, z2] = riverWaypoints[i + 1];
    const len = Math.hypot(x2 - x1, z2 - z1) + 0.8;
    const ang = Math.atan2(x2 - x1, z2 - z1);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, len), waterMat);
    seg.position.set((x1 + x2) / 2, 0.04, (z1 + z2) / 2);
    seg.rotation.y = ang;
    seg.receiveShadow = true;
    root.add(seg);
    riverSegments.push({ x1, z1, x2, z2, ang });
  }

  // Animated white flowing river ripples drifting downstream!
  const riverRipples = [];
  for (let i = 0; i < 12; i++) {
    const rip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.45), foamMat);
    root.add(rip);
    riverRipples.push({ mesh: rip, progress: i / 12 });
  }

  // Cozy Wooden Footbridge crossing the river at (1.5, 1.8)
  const bridgeWood = new THREE.MeshStandardMaterial({ color: 0xb0723b, flatShading: true });
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(1.5, 0.16, 1.8);
  root.add(bridgeGroup);
  for (let i = 0; i < 7; i++) {
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 2.8), bridgeWood);
    pl.position.set(-2.1 + i * 0.7, Math.sin((i / 6) * Math.PI) * 0.25, 0);
    pl.castShadow = true;
    pl.receiveShadow = true;
    bridgeGroup.add(pl);
  }

  // ============================================================================
  // Dense Tropical Jungle Forest (26+ Palm & Rainforest Canopy Trees + Ferns!)
  // ============================================================================
  const treeList = [
    // Palms
    [-22.5, -10.5, 1.15, true], [-20.5, -17.5, 1.25, true], [-11.5, -22.5, 1.1, true],
    [11.0, -22.0, 1.2, true], [20.5, -15.5, 1.25, true], [23.8, -5.5, 1.15, true],
    [24.0, 4.5, 1.2, true], [21.0, 14.5, 1.15, true], [14.5, 21.5, 1.2, true],
    [-4.5, 24.5, 1.2, true], [-16.5, 21.5, 1.15, true], [-22.5, 12.5, 1.2, true],
    [8.2, 4.5, 1.0, true], [-5.2, 2.5, 0.95, true],
    // Dense Rainforest Canopy Trees
    [-19.5, -3.5, 1.25, false], [-17.5, -15.5, 1.2, false], [-7.5, -19.5, 1.15, false],
    [7.5, -18.5, 1.2, false], [18.5, -11.5, 1.15, false], [22.0, -0.5, 1.2, false],
    [18.5, 10.5, 1.2, false], [12.5, 16.5, 1.1, false], [-2.5, 19.5, 1.15, false],
    [-19.5, 16.5, 1.2, false], [-21.5, 8.0, 1.1, false], [6.5, -12.5, 1.0, false],
  ];
  const swayTrees = [];
  treeList.forEach(([tx, tz, sc, isPalm], idx) => {
    const tree = isPalm
      ? createPalmTree(tx, tz, sc, idx % 2 === 0 ? 0.14 : -0.14)
      : createJungleCanopyTree(tx, tz, sc);
    root.add(tree);
    swayTrees.push({ group: tree, phase: idx * 0.9 });
  });

  // Giant Tropical Ferns & Hibiscus Flowers
  const fernMat = new THREE.MeshStandardMaterial({ color: 0x2f9e44, flatShading: true });
  [[-6.5, -12.5], [7.5, -2.5], [-4.5, 12.5], [10.5, 9.5], [-18.5, 5.5], [16.5, -1.5]].forEach(([fx, fz]) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.7, 6), fernMat);
    f.position.set(fx, 0.35, fz);
    root.add(f);
  });

  // ============================================================================
  // Mini-Game 1: Collect Firewood Clearing & Campfire at (-12.5, -7.5)
  // ============================================================================
  const campGroup = new THREE.Group();
  campGroup.position.set(-12.5, 0, -7.5);
  root.add(campGroup);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x868e96, flatShading: true });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneMat);
    st.position.set(Math.cos(a) * 1.05, 0.18, Math.sin(a) * 1.05);
    campGroup.add(st);
  }
  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.25, 6),
    new THREE.MeshBasicMaterial({ color: 0xff6b2b })
  );
  flameOuter.position.y = 0.65;
  const flameInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.85, 5),
    new THREE.MeshBasicMaterial({ color: 0xffd43b })
  );
  flameInner.position.y = 0.55;
  campGroup.add(flameOuter, flameInner);

  // 5 Collectible Tappable Firewood Logs
  const logMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, flatShading: true });
  const logVisuals = [];
  for (let i = 0; i < 5; i++) {
    const lg = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.15, 7), logMat);
    cyl.rotation.z = Math.PI / 2;
    cyl.rotation.y = i * 0.7;
    cyl.position.y = 0.24;
    cyl.castShadow = true;
    cyl.userData.interactable = { type: 'jungle_log', logIdx: i };
    lg.add(cyl);
    interactables.push(cyl);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.85, 14),
      new THREE.MeshBasicMaterial({ color: 0xffe066, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    lg.add(ring);

    root.add(lg);
    logVisuals.push({ group: lg, ring });
  }

  // ============================================================================
  // Mini-Game 2: Tropical Birdwatching Perch at (13.5, -7.5)
  // ============================================================================
  const birdZoneGroup = new THREE.Group();
  birdZoneGroup.position.set(13.5, 0, -7.5);
  root.add(birdZoneGroup);

  const perchBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.6, 0.16, 14),
    new THREE.MeshStandardMaterial({ color: 0xe9d8a6, flatShading: true })
  );
  perchBase.position.y = 0.08;
  perchBase.receiveShadow = true;
  perchBase.userData.interactable = { type: 'jungle_birds' };
  birdZoneGroup.add(perchBase);
  interactables.push(perchBase);

  const perchPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.35, 6), bridgeWood);
  perchPost.position.y = 0.75;
  perchPost.castShadow = true;
  const perchBar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6), bridgeWood);
  perchBar.rotation.z = Math.PI / 2;
  perchBar.position.y = 1.4;
  perchBar.castShadow = true;
  birdZoneGroup.add(perchPost, perchBar);

  // 4 Distinct Tropical Bird Meshes (Parrot, Toucan, Owl, Flamingo)
  const birdMeshes = [0, 1, 2, 3].map((id) => {
    const bm = createBirdMesh(id);
    bm.group.position.set(0, 1.42, 0);
    bm.group.scale.setScalar(1.35);
    bm.group.visible = id === 0;
    birdZoneGroup.add(bm.group);
    return bm;
  });

  // ============================================================================
  // Mini-Game 3: Primordial Jungle Tent Construction Pad at (-12.5, 13.5)
  // ============================================================================
  const tentGroup = new THREE.Group();
  tentGroup.position.set(-12.5, 0, 13.5);
  root.add(tentGroup);

  const tentPad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.8, 0.18, 14),
    new THREE.MeshStandardMaterial({ color: 0xe9d8a6, flatShading: true })
  );
  tentPad.position.y = 0.09;
  tentPad.receiveShadow = true;
  tentPad.userData.interactable = { type: 'jungle_tent' };
  tentGroup.add(tentPad);
  interactables.push(tentPad);

  // Step 0: Wooden Tent Poles
  const tentPoles = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 3.6, 6), bridgeWood);
    pole.position.set(Math.cos(a) * 0.9, 1.7, Math.sin(a) * 0.9);
    pole.rotation.z = Math.cos(a) * 0.45;
    pole.rotation.x = -Math.sin(a) * 0.45;
    pole.castShadow = true;
    tentPoles.add(pole);
  }
  tentGroup.add(tentPoles);

  // Step 1: Lush Tropical Leaf Canopy Roof
  const tentLeaves = new THREE.Mesh(
    new THREE.ConeGeometry(2.25, 3.1, 6),
    new THREE.MeshStandardMaterial({ color: 0x40c057, flatShading: true })
  );
  tentLeaves.position.y = 1.75;
  tentLeaves.castShadow = true;
  tentGroup.add(tentLeaves);

  // Step 2: Golden Rope Bindings + Cozy Doorway
  const tentRopes = new THREE.Group();
  const ropeRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.1, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0xffd43b, flatShading: true })
  );
  ropeRing.rotation.x = Math.PI / 2;
  ropeRing.position.y = 2.65;
  const tentDoor = new THREE.Mesh(
    new THREE.ConeGeometry(0.72, 1.5, 3),
    new THREE.MeshStandardMaterial({ color: 0x3b2818, flatShading: true })
  );
  tentDoor.position.set(0, 0.85, 1.55);
  tentRopes.add(ropeRing, tentDoor);
  tentGroup.add(tentRopes);

  // Step 3: Warm Glowing Camp Lantern Hanging in Front!
  const tentLantern = new THREE.Group();
  const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.1, 6), bridgeWood);
  lPost.position.set(1.65, 1.05, 1.45);
  const lBulb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshBasicMaterial({ color: 0xffe066 })
  );
  lBulb.position.set(1.65, 2.05, 1.45);
  tentLantern.add(lPost, lBulb);
  tentGroup.add(tentLantern);

  // Translucent ghost preview for next tent step
  const tentGhost = new THREE.Mesh(
    new THREE.ConeGeometry(2.2, 3.0, 6),
    new THREE.MeshStandardMaterial({ color: 0xffe066, transparent: true, opacity: 0.25, flatShading: true })
  );
  tentGhost.position.y = 1.75;
  tentGroup.add(tentGhost);

  // ============================================================================
  // West Shore Wooden Sailboat Dock at (-24.5, 2.0)
  // ============================================================================
  const boatDock = createBoatDock(-24.5, 2.0, -1, 0, interactables);
  root.add(boatDock.group);

  // ============================================================================
  // 4 Wandering Masked Primordial Villagers
  // ============================================================================
  const jungleNpcVisuals = [0, 1, 2, 3].map((idx) => {
    const nv = createMaskedJungleNpc(idx);
    root.add(nv.root);
    interactables.push(nv.hit);
    return nv;
  });

  function update(snap, time, dt) {
    // Animate cascading waterfall streaks & bouncing mist!
    fallStreaks.forEach((st, i) => {
      st.position.y -= dt * 6.5;
      if (st.position.y < 0.4) st.position.y = 6.6 + (i % 2) * 0.4;
    });
    mistPuffs.forEach((mp, i) => {
      const cyc = (time * 1.8 + i * 0.2) % 1.0;
      mp.position.y = 0.25 + cyc * 1.1;
      mp.scale.setScalar(0.7 + Math.sin(cyc * Math.PI) * 0.7);
    });

    // Animate flowing river ripples downstream!
    const segCount = riverSegments.length;
    riverRipples.forEach((r) => {
      r.progress = (r.progress + dt * 0.18) % 1.0;
      const scaled = r.progress * segCount;
      const sIdx = Math.min(segCount - 1, scaled | 0);
      const localT = scaled - sIdx;
      const seg = riverSegments[sIdx];
      r.mesh.position.set(
        seg.x1 + (seg.x2 - seg.x1) * localT,
        0.13,
        seg.z1 + (seg.z2 - seg.z1) * localT
      );
      r.mesh.rotation.y = seg.ang;
    });

    // Gentle jungle tree sway
    swayTrees.forEach((t) => {
      t.group.rotation.z = Math.sin(time * 1.3 + t.phase) * 0.025;
    });

    // Boat bobbing (hidden when actively sailing)
    boatDock.boat.visible = snap.boatTimer <= 0;
    boatDock.boat.position.y = -0.05 + Math.sin(time * 2.2) * 0.08;
    boatDock.boat.rotation.z = Math.sin(time * 1.7) * 0.04;

    // Campfire flame dances bigger as firewood is collected!
    const fireScale = 0.65 + snap.woodRoundCount * 0.35 + Math.sin(time * 14) * 0.08;
    flameOuter.scale.set(fireScale, fireScale * 1.15, fireScale);
    flameInner.scale.setScalar(fireScale * 0.9);

    // Update 5 firewood logs
    for (let i = 0; i < 5; i++) {
      const l = snap.logs[i];
      const v = logVisuals[i];
      if (!l) continue;
      v.group.visible = !l.collected;
      if (!l.collected) {
        v.group.position.set(l.x, 0, l.z);
        v.ring.scale.setScalar(1.0 + Math.sin(time * 5 + i) * 0.1);
      }
    }

    // Update active tropical bird on the perch!
    birdMeshes.forEach((bm, idx) => {
      const active = idx === snap.birdTarget;
      bm.group.visible = active;
      if (active) {
        bm.group.position.y = 1.42 + Math.abs(Math.sin(time * 4.5)) * 0.16;
        bm.group.rotation.y = Math.sin(time * 1.6) * 0.45;
        const flap = Math.sin(time * 10.0) * 0.55;
        bm.wingL.rotation.z = 0.3 + flap;
        bm.wingR.rotation.z = -0.3 - flap;
      }
    });

    // Update 4-step Primordial Tent construction!
    tentPoles.visible = snap.tentStep >= 1;
    tentLeaves.visible = snap.tentStep >= 2;
    tentRopes.visible = snap.tentStep >= 3;
    tentLantern.visible = snap.tentStep >= 4;
    tentGhost.visible = snap.tentStep < 4;
    if (tentGhost.visible) {
      tentGhost.material.opacity = 0.18 + Math.sin(time * 4.0) * 0.1;
    }
    if (snap.tentCompleteTimer > 0) {
      tentGroup.scale.setScalar(1.0 + Math.sin(time * 8.0) * 0.04);
    } else {
      tentGroup.scale.setScalar(1.0);
    }

    // Update 4 Wandering Masked Jungle NPCs
    jungleNpcVisuals.forEach((n, idx) => {
      const st = snap.jungleNpcs[idx];
      if (!st) return;
      n.root.position.set(st.x, 0, st.z);
      n.root.rotation.y = st.angle;

      if (st.waveTimer > 0) {
        n.body.position.y = Math.abs(Math.sin(time * 11)) * 0.42;
        n.armL.rotation.z = 1.85;
        n.armR.rotation.z = -1.85;
      } else if (st.speed > 0.15) {
        const ph = time * 8.5 + idx;
        n.body.position.y = Math.abs(Math.sin(ph)) * 0.16;
        n.legL.rotation.x = Math.sin(ph) * 0.55;
        n.legR.rotation.x = -Math.sin(ph) * 0.55;
        n.armL.rotation.z = 0.2;
        n.armR.rotation.z = -0.2;
      } else {
        n.body.position.y = Math.sin(time * 2.5 + idx) * 0.03;
        n.legL.rotation.x *= 0.8;
        n.legR.rotation.x *= 0.8;
        n.armL.rotation.z = 0.18;
        n.armR.rotation.z = snap.nearestJungleNpc === idx ? -1.6 + Math.sin(time * 8) * 0.3 : -0.18;
      }
      n.ring.material.opacity = snap.nearestJungleNpc === idx ? 0.5 + Math.sin(time * 5) * 0.25 : 0;
    });
  }

  return { root, interactables, groundMeshes, update };
}
