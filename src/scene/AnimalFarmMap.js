import * as THREE from 'three';
import { FARM_SPECIES, ZONE } from '../wasmBridge.js';

// Reusable Cute Low-Poly Sailboat Mesh (used both at docks and for live 3D sailing!)
export function createSailboatMesh(facingSign = 1, interactMeta = null, interactables = null) {
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xe85d04, flatShading: true });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfffdf5, flatShading: true, side: THREE.DoubleSide });
  const flagMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, flatShading: true });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x8c592b, flatShading: true });

  const boat = new THREE.Group();

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 1.45), hullMat);
  hull.position.y = 0.25;
  hull.castShadow = true;
  if (interactMeta && interactables) {
    hull.userData.interactable = interactMeta;
    interactables.push(hull);
  }
  boat.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.2, 4), hullMat);
  bow.rotation.z = -facingSign * (Math.PI / 2);
  bow.rotation.x = Math.PI / 4;
  bow.position.set(facingSign * 1.8, 0.28, 0);
  boat.add(bow);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.0, 6), postMat);
  mast.position.y = 1.85;
  mast.castShadow = true;
  boat.add(mast);

  const sail = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.2, 3), sailMat);
  sail.position.set(facingSign * 0.3, 2.1, 0);
  sail.rotation.y = facingSign > 0 ? 0 : Math.PI;
  sail.scale.set(0.35, 1.0, 1.0);
  sail.castShadow = true;
  if (interactMeta && interactables) {
    sail.userData.interactable = interactMeta;
    interactables.push(sail);
  }
  boat.add(sail);

  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.28, 0.06), flagMat);
  flag.position.set(facingSign * 0.3, 3.25, 0);
  boat.add(flag);

  return { boat, sail, flag };
}

// Reusable Wooden Dock + Docked Sailboat!
export function createBoatDock(x, z, facingSign, targetMap, interactables) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const plankMat = new THREE.MeshStandardMaterial({ color: 0xc7894c, flatShading: true });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x8c592b, flatShading: true });
  const interactMeta = { type: 'boat', targetMap, x, z };

  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 2.4), plankMat);
    p.position.set(facingSign * (i * 0.72 - 1.5), 0.2, 0);
    p.castShadow = true;
    p.receiveShadow = true;
    p.userData.interactable = interactMeta;
    group.add(p);
    interactables.push(p);
  }
  [[-1.2, -1.0], [-1.2, 1.0], [1.8, -1.0], [1.8, 1.0]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.4, 6), postMat);
    post.position.set(facingSign * px, 0.05, pz);
    post.castShadow = true;
    group.add(post);
  });

  const { boat } = createSailboatMesh(facingSign, interactMeta, interactables);
  boat.position.set(facingSign * 3.9, -0.05, 0);
  group.add(boat);

  return { group, boat };
}

// ============================================================================
// Cute Low-Poly Farm Animals: 0=Cow, 1=Sheep, 2=Chicken, 3=Horse
// ============================================================================
function createFarmAnimalMesh(speciesId) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, flatShading: true });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xffa8c5, flatShading: true });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xff4d5a, flatShading: true });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xff922b, flatShading: true });
  const brownMat = new THREE.MeshStandardMaterial({ color: 0xa66332, flatShading: true });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x5c3317, flatShading: true });

  // Soft shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(speciesId === 2 ? 0.36 : 0.72, 10),
    new THREE.MeshBasicMaterial({ color: 0x1b3a2f, transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  // Golden counting spotlight ring (shown during Counting mini-game!)
  const countRing = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.08, 16),
    new THREE.MeshBasicMaterial({ color: 0xffef5c, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  countRing.rotation.x = -Math.PI / 2;
  countRing.position.y = 0.12;
  root.add(countRing);

  // Floating Pink Heart (shown when animal is Fed & Happy!)
  const heart = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: 0xff5c8a })
  );
  heart.position.y = speciesId === 2 ? 1.35 : 2.15;
  heart.visible = false;
  root.add(heart);

  if (speciesId === 0) {
    // COW: white body + black patches + pink snout + horns!
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 1.35), whiteMat);
    torso.position.y = 0.85;
    torso.castShadow = true;
    body.add(torso);

    const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.36, 0.45), darkMat);
    spot1.position.set(0, 0.92, -0.15);
    const spot2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.38), darkMat);
    spot2.position.set(0.24, 0.72, 0.35);
    body.add(spot1, spot2);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.62), whiteMat);
    head.position.set(0, 1.15, 0.82);
    head.castShadow = true;
    body.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.3, 0.25), pinkMat);
    snout.position.set(0, 1.02, 1.16);
    body.add(snout);

    const hornGeo = new THREE.ConeGeometry(0.08, 0.24, 4);
    const hL = new THREE.Mesh(hornGeo, orangeMat);
    hL.position.set(-0.24, 1.5, 0.76);
    hL.rotation.z = 0.35;
    const hR = new THREE.Mesh(hornGeo, orangeMat);
    hR.position.set(0.24, 1.5, 0.76);
    hR.rotation.z = -0.35;
    body.add(hL, hR);

    [[-0.32, 0.48], [0.32, 0.48], [-0.32, -0.48], [0.32, -0.48]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.52, 0.2), darkMat);
      leg.position.set(lx, 0.26, lz);
      body.add(leg);
    });
  } else if (speciesId === 1) {
    // SHEEP: fluffy cloud-white wool + charcoal head + cute ears!
    const wool = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), whiteMat);
    wool.scale.set(1.0, 0.92, 1.18);
    wool.position.y = 0.82;
    wool.castShadow = true;
    body.add(wool);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.52), darkMat);
    head.position.set(0, 1.0, 0.75);
    head.castShadow = true;
    body.add(head);

    const topWool = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), whiteMat);
    topWool.position.set(0, 1.28, 0.7);
    body.add(topWool);

    [[-0.26, 0.35], [0.26, 0.35], [-0.26, -0.35], [0.26, -0.35]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.16), darkMat);
      leg.position.set(lx, 0.23, lz);
      body.add(leg);
    });
  } else if (speciesId === 2) {
    // CHICKEN: plump white/cream body + red comb + orange beak!
    const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), whiteMat);
    torso.scale.set(0.95, 0.9, 1.2);
    torso.position.y = 0.52;
    torso.castShadow = true;
    body.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 7), whiteMat);
    head.position.set(0, 0.86, 0.34);
    body.add(head);

    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.22), redMat);
    comb.position.set(0, 1.08, 0.34);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), orangeMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.84, 0.6);
    body.add(comb, beak);

    [-0.12, 0.12].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 5), orangeMat);
      leg.position.set(lx, 0.14, 0);
      body.add(leg);
    });
  } else {
    // HORSE: warm chestnut brown body + tall neck + dark flowing mane & tail!
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 1.48), brownMat);
    torso.position.y = 1.0;
    torso.castShadow = true;
    body.add(torso);

    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.78, 0.46), brownMat);
    neck.position.set(0, 1.48, 0.62);
    neck.rotation.x = 0.28;
    neck.castShadow = true;
    body.add(neck);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.72), brownMat);
    head.position.set(0, 1.78, 0.92);
    head.rotation.x = 0.18;
    head.castShadow = true;
    body.add(head);

    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.75, 0.24), maneMat);
    mane.position.set(0, 1.56, 0.42);
    mane.rotation.x = 0.28;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), maneMat);
    tail.position.set(0, 0.85, -0.82);
    tail.rotation.x = -0.3;
    body.add(mane, tail);

    [[-0.28, 0.54], [0.28, 0.54], [-0.28, -0.54], [0.28, -0.54]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), maneMat);
      leg.position.set(lx, 0.35, lz);
      body.add(leg);
    });
  }

  // Generous invisible tap box so kids can pet/interact with any animal!
  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 1.8, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 0.9;
  hit.userData.interactable = { type: 'farm_animal', speciesId };
  root.add(hit);

  return { root, body, heart, countRing, hit };
}

// ============================================================================
// 3 Wandering Farm NPCs: 0=Farmer Goat, 1=Farm Piggy, 2=Farm Rooster
// ============================================================================
function createFarmNpcMesh(idx) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, flatShading: true });
  const colors = [
    { main: 0xedf2f4, accent: 0x4dabf7, hat: 0xf4c44e }, // 0: Farmer Goat (overalls + straw hat)
    { main: 0xffb3c6, accent: 0xff758f, hat: 0x51cf66 }, // 1: Farm Piggy (pink + green cap)
    { main: 0xff922b, accent: 0xff4d5a, hat: 0xffd43b }, // 2: Farm Rooster (orange + red comb)
  ][idx];

  const mainMat = new THREE.MeshStandardMaterial({ color: colors.main, flatShading: true });
  const accentMat = new THREE.MeshStandardMaterial({ color: colors.accent, flatShading: true });
  const hatMat = new THREE.MeshStandardMaterial({ color: colors.hat, flatShading: true });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 10),
    new THREE.MeshBasicMaterial({ color: 0x1b3a2f, transparent: true, opacity: 0.22, depthWrite: false })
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

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.78, 0.68), idx === 0 ? accentMat : mainMat);
  torso.position.y = 0.68;
  torso.castShadow = true;
  body.add(torso);

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), mainMat);
  head.position.set(0, 1.48, 0.02);
  head.castShadow = true;
  body.add(head);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), darkMat);
  eyeL.position.set(-0.18, 1.56, 0.42);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), darkMat);
  eyeR.position.set(0.18, 1.56, 0.42);
  body.add(eyeL, eyeR);

  if (idx === 0) {
    // Straw farmer hat + goatee
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.68, 0.08, 10), hatMat);
    brim.position.y = 1.9;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.28, 8), hatMat);
    crown.position.y = 2.06;
    body.add(brim, crown);
  } else if (idx === 1) {
    // Piggy snout + ears
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 8), accentMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 1.42, 0.46);
    body.add(snout);
  } else {
    // Rooster comb + yellow beak
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.32), accentMat);
    comb.position.set(0, 1.98, 0.02);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 4), hatMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 1.44, 0.52);
    body.add(comb, beak);
  }

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.44, 0.2), mainMat);
  armL.position.set(-0.52, 0.74, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.44, 0.2), mainMat);
  armR.position.set(0.52, 0.74, 0);
  body.add(armL, armR);

  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.1, 2.5, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 1.25;
  hit.userData.interactable = { type: 'farm_npc', npcId: 100 + idx };
  root.add(hit);

  return { root, body, armL, armR, ring, hit };
}

// ============================================================================
// Complete 3D Animal Farm Island Scene Group (Map 1)
// ============================================================================
export function createAnimalFarmMap(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const interactables = [];
  const groundMeshes = [];

  // Warm golden-green farm meadow island
  const foam = new THREE.Mesh(
    new THREE.RingGeometry(29.8, 32.0, 34),
    new THREE.MeshBasicMaterial({ color: 0xdff7ff, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = -0.36;
  root.add(foam);

  const sand = new THREE.Mesh(
    new THREE.CylinderGeometry(29.6, 31.2, 0.75, 32),
    new THREE.MeshStandardMaterial({ color: 0xffe09e, flatShading: true })
  );
  sand.position.y = -0.42;
  sand.receiveShadow = true;
  root.add(sand);
  groundMeshes.push(sand);

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(27.2, 28.4, 0.5, 32),
    new THREE.MeshStandardMaterial({ color: 0x8ce063, flatShading: true })
  );
  grass.position.y = -0.25;
  grass.receiveShadow = true;
  root.add(grass);
  groundMeshes.push(grass);

  // Sunny dirt cross-paths connecting the Barn, 4 Pastures, and Boat Dock
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xe6cca0, flatShading: true });
  const pH = new THREE.Mesh(new THREE.BoxGeometry(42, 0.06, 3.4), pathMat);
  pH.position.set(2, 0.02, 0.5);
  pH.receiveShadow = true;
  const pV = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 28), pathMat);
  pV.position.set(0, 0.02, -2.0);
  pV.receiveShadow = true;
  root.add(pH, pV);

  // Classic Big Red Barn at (0, -18.5)
  const barnGroup = new THREE.Group();
  barnGroup.position.set(0, 0, -18.5);
  root.add(barnGroup);

  const barnRed = new THREE.MeshStandardMaterial({ color: 0xe03131, flatShading: true });
  const trimWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true });
  const roofDark = new THREE.MeshStandardMaterial({ color: 0x5c3317, flatShading: true });
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xf4c44e, flatShading: true });

  const barnWalls = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.0, 5.2), barnRed);
  barnWalls.position.y = 2.0;
  barnWalls.castShadow = true;
  barnWalls.receiveShadow = true;
  barnWalls.userData.interactable = { type: 'counting_stage' };
  barnGroup.add(barnWalls);
  interactables.push(barnWalls);

  const barnRoof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.0, 4), roofDark);
  barnRoof.rotation.y = Math.PI / 4;
  barnRoof.position.y = 5.5;
  barnRoof.castShadow = true;
  barnGroup.add(barnRoof);

  const barnDoor = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 0.2), trimWhite);
  barnDoor.position.set(0, 1.3, 2.62);
  const doorInner = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.3, 0.24), barnRed);
  doorInner.position.set(0, 1.25, 2.62);
  barnGroup.add(barnDoor, doorInner);

  // Cute hay bales next to the barn
  [[-4.8, 1.2], [-4.2, 2.3], [4.6, 1.5]].forEach(([hx, hz]) => {
    const hay = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.1, 8), hayMat);
    hay.rotation.z = Math.PI / 2;
    hay.position.set(hx, 0.62, hz);
    hay.castShadow = true;
    barnGroup.add(hay);
  });

  // Counting Stage Rug in front of the Red Barn at (0, -8.5)
  const countRug = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.0, 0.1, 16),
    new THREE.MeshStandardMaterial({ color: 0xffd43b, flatShading: true })
  );
  countRug.position.set(0, 0.05, -8.5);
  countRug.receiveShadow = true;
  countRug.userData.interactable = { type: 'counting_stage' };
  root.add(countRug);
  interactables.push(countRug);

  // Spinning Wooden Windmill behind the barn at (8.5, -18.5)
  const windmill = new THREE.Group();
  windmill.position.set(8.8, 0, -18.5);
  root.add(windmill);
  const wmTower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.65, 6.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xfff3d6, flatShading: true })
  );
  wmTower.position.y = 3.1;
  wmTower.castShadow = true;
  const wmCap = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.2, 8), barnRed);
  wmCap.position.y = 6.7;
  windmill.add(wmTower, wmCap);

  const bladesGroup = new THREE.Group();
  bladesGroup.position.set(0, 5.4, 1.15);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 2.8, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xc98a4b, flatShading: true })
    );
    blade.rotation.z = (i * Math.PI) / 2;
    blade.position.set(Math.sin((i * Math.PI) / 2) * 1.4, Math.cos((i * Math.PI) / 2) * 1.4, 0);
    bladesGroup.add(blade);
  }
  windmill.add(bladesGroup);

  // 4 Fenced Animal Pastures (Cow, Sheep, Chicken, Horse)
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xb0723b, flatShading: true });
  const pastureGroundColors = [0x9be564, 0xa9e34b, 0xf2dfbb, 0x94d82d];

  FARM_SPECIES.forEach((sp, sIdx) => {
    const pg = new THREE.Group();
    pg.position.set(sp.x, 0, sp.z);
    root.add(pg);

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.08, 7.6),
      new THREE.MeshStandardMaterial({ color: pastureGroundColors[sIdx], flatShading: true })
    );
    pad.position.y = 0.04;
    pad.receiveShadow = true;
    pad.userData.interactable = { type: 'pasture', speciesId: sp.id };
    pg.add(pad);
    interactables.push(pad);

    // Cozy wooden fence posts & rails around 3 sides (leaving inner gate open!)
    const rails = [
      [0, -3.8, 8.6, 0.12],
      [0, 3.8, 8.6, 0.12],
      [-4.3, 0, 0.12, 7.6],
      [4.3, 0, 0.12, 7.6],
    ];
    rails.forEach(([rx, rz, rw, rd], rIdx) => {
      // Leave an inviting gap on the side facing center plaza
      const skipSide = (sp.x < 0 && rIdx === 3) || (sp.x > 0 && rIdx === 2);
      if (skipSide) return;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.16, rd), fenceMat);
      rail.position.set(rx, 0.62, rz);
      rail.castShadow = true;
      pg.add(rail);
    });
    // Corner fence posts
    [[-4.3, -3.8], [4.3, -3.8], [-4.3, 3.8], [4.3, 3.8]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.92, 0.26), fenceMat);
      post.position.set(px, 0.46, pz);
      post.castShadow = true;
      pg.add(post);
    });
  });

  // Return Boat Dock on the East Shore (sails back to Sunny Isle Map 0!)
  const boatDock = createBoatDock(24.2, 1.0, 1, 0, interactables);
  root.add(boatDock.group);

  // Cute apple trees around the Farm Island perimeter
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, flatShading: true });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x40c057, flatShading: true });
  const appleMat = new THREE.MeshStandardMaterial({ color: 0xff4d5a, flatShading: true });
  [
    [-22.5, -2.0], [-21.0, -15.5], [-19.5, 16.5], [-6.5, 22.5],
    [4.5, 23.0], [19.5, 17.5], [20.5, -14.5], [-10.0, -22.0],
  ].forEach(([tx, tz]) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 6), trunkMat);
    trunk.position.y = 0.7;
    trunk.castShadow = true;
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), leafMat);
    crown.position.y = 2.1;
    crown.castShadow = true;
    tg.add(trunk, crown);
    for (let a = 0; a < 3; a++) {
      const ap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 5, 5), appleMat);
      ap.position.set(Math.cos(a * 2.1) * 0.9, 1.9 + (a % 2) * 0.3, Math.sin(a * 2.1) * 0.9);
      tg.add(ap);
    }
    root.add(tg);
  });

  // 20 Live Farm Animal Meshes (5 slots * 4 species)
  const animalVisuals = [];
  for (let i = 0; i < 20; i++) {
    const speciesId = (i / 5) | 0;
    const av = createFarmAnimalMesh(speciesId);
    av.root.visible = false;
    root.add(av.root);
    interactables.push(av.hit);
    animalVisuals.push(av);
  }

  // 3 Wandering Farm NPC Meshes (Farmer Goat, Piggy, Rooster)
  const farmNpcVisuals = [0, 1, 2].map((idx) => {
    const nv = createFarmNpcMesh(idx);
    root.add(nv.root);
    interactables.push(nv.hit);
    return nv;
  });

  function update(snap, time) {
    // Spin the windmill blades gently!
    bladesGroup.rotation.z = -time * 0.75;

    // Hide docked boat while player is actively sailing across the ocean
    boatDock.boat.visible = snap.boatTimer <= 0;
    boatDock.boat.position.y = -0.05 + Math.sin(time * 2.2) * 0.08;
    boatDock.boat.rotation.z = Math.sin(time * 1.7) * 0.04;

    const inCounting = snap.activeZone === ZONE.COUNTING;

    // Update all 20 farm animals
    for (let i = 0; i < 20; i++) {
      const a = snap.animals[i];
      const v = animalVisuals[i];
      if (!a || !a.active) {
        v.root.visible = false;
        continue;
      }
      v.root.visible = true;
      v.root.position.set(a.x, 0, a.z);
      v.root.rotation.y = a.angle;

      // Adorable baby scale vs adult scale!
      const s = a.isBaby ? 0.62 : 1.0;
      v.body.scale.setScalar(s);

      if (a.hopTimer > 0) {
        v.body.position.y = Math.abs(Math.sin(time * 11 + i)) * 0.48;
      } else {
        v.body.position.y = Math.abs(Math.sin(time * 3.5 + i)) * 0.05;
      }

      // Floating pink heart when fed!
      v.heart.visible = a.fed;
      if (a.fed) {
        v.heart.position.y = (a.species === 2 ? 1.35 : 2.15) * s + Math.sin(time * 5 + i) * 0.14;
        v.heart.rotation.y = time * 3.0;
      }

      // Golden spotlight ring during Counting mini-game!
      const isCountTarget = inCounting && a.species === snap.countSpecies;
      v.countRing.material.opacity = isCountTarget ? 0.6 + Math.sin(time * 6 + i) * 0.3 : 0;
      if (isCountTarget) {
        v.countRing.scale.setScalar(1.0 + Math.sin(time * 5 + i) * 0.12);
      }
    }

    // Update 3 wandering farm NPCs
    farmNpcVisuals.forEach((n, idx) => {
      const st = snap.farmNpcs[idx];
      if (!st) return;
      n.root.position.set(st.x, 0, st.z);
      n.root.rotation.y = st.angle;

      if (st.waveTimer > 0) {
        n.body.position.y = Math.abs(Math.sin(time * 11)) * 0.4;
        n.armL.rotation.z = 1.8;
        n.armR.rotation.z = -1.8;
      } else if (st.speed > 0.15) {
        n.body.position.y = Math.abs(Math.sin(time * 8 + idx)) * 0.14;
        n.armL.rotation.z = 0.2;
        n.armR.rotation.z = -0.2;
      } else {
        n.body.position.y = Math.sin(time * 2.5 + idx) * 0.03;
        n.armL.rotation.z = 0.18;
        n.armR.rotation.z = snap.nearestFarmNpc === idx ? -1.6 + Math.sin(time * 8) * 0.3 : -0.18;
      }

      n.ring.material.opacity = snap.nearestFarmNpc === idx ? 0.5 + Math.sin(time * 5) * 0.25 : 0;
    });
  }

  return { root, interactables, groundMeshes, update };
}
