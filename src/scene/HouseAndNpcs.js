import * as THREE from 'three';
import { NPCS } from '../wasmBridge.js';

function createAnimalNpc(npcId) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, flatShading: true });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true });
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff8fab });

  // 0=Bunny, 1=Duck, 2=Penguin, 3=Bear, 4=Cat(Artist), 5=Puppy, 6=Sheep, 7=Frog
  let bodyColor = 0xfff3e6;
  let accentColor = 0xff85a1;
  let hatColor = 0xffd43b;

  if (npcId === 0) {
    bodyColor = 0xfff5eb; accentColor = 0xff7aa2;
  } else if (npcId === 1) {
    bodyColor = 0xffd43b; accentColor = 0xff851b; hatColor = 0xf4c44e;
  } else if (npcId === 2) {
    bodyColor = 0x364fc7; accentColor = 0xff922b; hatColor = 0xffffff;
  } else if (npcId === 3) {
    bodyColor = 0xa66a3c; accentColor = 0xf2c99b; hatColor = 0xffd43b;
  } else if (npcId === 4) {
    // Artist Cat: lavender/cream with colorful beret!
    bodyColor = 0xffe8cc; accentColor = 0xff922b; hatColor = 0x9775fa;
  } else if (npcId === 5) {
    // Wandering Puppy: golden tan + red collar
    bodyColor = 0xe6a15c; accentColor = 0xff5964;
  } else if (npcId === 6) {
    // Wandering Sheep: fluffy cloud white + soft charcoal face
    bodyColor = 0xffffff; accentColor = 0x495057;
  } else {
    // Wandering Frog: bright leaf green + sunny yellow belly
    bodyColor = 0x51cf66; accentColor = 0xffe066;
  }

  const mainMat = new THREE.MeshStandardMaterial({ color: bodyColor, flatShading: true, roughness: 0.75 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, flatShading: true, roughness: 0.7 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, flatShading: true, roughness: 0.65 });

  // Soft ground shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.65, 12),
    new THREE.MeshBasicMaterial({ color: 0x1b3a2f, transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  // Interactive glow ring when player is near
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.96, 16),
    new THREE.MeshBasicMaterial({ color: 0xffef5c, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  root.add(ring);

  // Torso (fluffy sphere for Sheep, boxy cute body for others)
  const torso = new THREE.Mesh(
    npcId === 6 ? new THREE.DodecahedronGeometry(0.62, 0) : new THREE.BoxGeometry(0.82, 0.78, 0.7),
    mainMat
  );
  torso.position.y = 0.68;
  torso.castShadow = true;
  bodyGroup.add(torso);

  if (npcId === 2 || npcId === 3 || npcId === 7) {
    const belly = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.56, 0.12),
      npcId === 2 ? whiteMat : accentMat
    );
    belly.position.set(0, 0.66, 0.34);
    bodyGroup.add(belly);
  }

  if (npcId === 0 || npcId === 5) {
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 0.76), accentMat);
    scarf.position.y = 1.06;
    bodyGroup.add(scarf);
  }

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.5, 0.02);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.48, 0),
    npcId === 6 ? accentMat : mainMat
  );
  head.castShadow = true;
  headGroup.add(head);

  // Eyes (Frog has big cute top eyes!)
  const eyeGeo = new THREE.SphereGeometry(npcId === 7 ? 0.11 : 0.08, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, darkMat);
  const eyeR = new THREE.Mesh(eyeGeo, darkMat);
  if (npcId === 7) {
    const eyeWhiteL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), whiteMat);
    eyeWhiteL.position.set(-0.24, 0.34, 0.25);
    const eyeWhiteR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), whiteMat);
    eyeWhiteR.position.set(0.24, 0.34, 0.25);
    headGroup.add(eyeWhiteL, eyeWhiteR);
    eyeL.position.set(-0.24, 0.36, 0.38);
    eyeR.position.set(0.24, 0.36, 0.38);
  } else {
    eyeL.position.set(-0.19, 0.08, 0.4);
    eyeR.position.set(0.19, 0.08, 0.4);
  }
  headGroup.add(eyeL, eyeR);

  // Cheeks
  const cheekGeo = new THREE.CircleGeometry(0.07, 8);
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.29, -0.05, 0.41);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.29, -0.05, 0.41);
  headGroup.add(cheekL, cheekR);

  // Species-specific features
  if (npcId === 0) {
    // Bunny ears
    const earGeo = new THREE.BoxGeometry(0.18, 0.62, 0.14);
    const earL = new THREE.Mesh(earGeo, mainMat);
    earL.position.set(-0.22, 0.62, 0);
    earL.rotation.z = 0.12;
    const earR = new THREE.Mesh(earGeo, mainMat);
    earR.position.set(0.22, 0.62, 0);
    earR.rotation.z = -0.12;
    headGroup.add(earL, earR);
  } else if (npcId === 1) {
    // Duck bill + straw hat
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.28), accentMat);
    bill.position.set(0, -0.05, 0.48);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.08, 10), hatMat);
    brim.position.y = 0.42;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.28, 8), hatMat);
    crown.position.y = 0.58;
    headGroup.add(bill, brim, crown);
  } else if (npcId === 2) {
    // Penguin beak + sailor cap
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 4), accentMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.04, 0.52);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.22, 10), hatMat);
    cap.position.y = 0.48;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.41, 0.08, 10),
      new THREE.MeshStandardMaterial({ color: 0x3898ff, flatShading: true })
    );
    band.position.y = 0.41;
    headGroup.add(beak, cap, band);
  } else if (npcId === 3) {
    // Bear ears + hard hat
    const earGeo = new THREE.SphereGeometry(0.16, 6, 6);
    const earL = new THREE.Mesh(earGeo, mainMat);
    earL.position.set(-0.34, 0.34, 0);
    const earR = new THREE.Mesh(earGeo, mainMat);
    earR.position.set(0.34, 0.34, 0);
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hatMat
    );
    helmet.position.y = 0.16;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.3), hatMat);
    visor.position.set(0, 0.2, 0.38);
    headGroup.add(earL, earR, helmet, visor);
  } else if (npcId === 4) {
    // Artist Cat ears + purple artist beret!
    const earGeo = new THREE.ConeGeometry(0.16, 0.34, 4);
    const earL = new THREE.Mesh(earGeo, accentMat);
    earL.position.set(-0.26, 0.42, 0);
    const earR = new THREE.Mesh(earGeo, accentMat);
    earR.position.set(0.26, 0.42, 0);
    const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.32, 0.16, 10), hatMat);
    beret.position.set(0.08, 0.46, -0.02);
    beret.rotation.z = -0.22;
    headGroup.add(earL, earR, beret);
  } else if (npcId === 5) {
    // Puppy floppy ears + snout
    const earGeo = new THREE.BoxGeometry(0.16, 0.42, 0.22);
    const earL = new THREE.Mesh(earGeo, new THREE.MeshStandardMaterial({ color: 0x9c5a2b, flatShading: true }));
    earL.position.set(-0.46, 0.06, 0);
    earL.rotation.z = 0.2;
    const earR = new THREE.Mesh(earGeo, new THREE.MeshStandardMaterial({ color: 0x9c5a2b, flatShading: true }));
    earR.position.set(0.46, 0.06, 0);
    earR.rotation.z = -0.2;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), darkMat);
    nose.position.set(0, -0.04, 0.48);
    headGroup.add(earL, earR, nose);
  } else if (npcId === 6) {
    // Sheep fluffy wool crown
    const wool = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), whiteMat);
    wool.position.set(0, 0.38, -0.04);
    headGroup.add(wool);
  }

  // Arms
  const armGeo = new THREE.BoxGeometry(0.2, 0.46, 0.2);
  const armL = new THREE.Group();
  armL.position.set(-0.52, 0.92, 0);
  const armLMesh = new THREE.Mesh(armGeo, mainMat);
  armLMesh.position.y = -0.18;
  armL.add(armLMesh);

  const armR = new THREE.Group();
  armR.position.set(0.52, 0.92, 0);
  const armRMesh = new THREE.Mesh(armGeo, mainMat);
  armRMesh.position.y = -0.18;
  armR.add(armRMesh);
  bodyGroup.add(armL, armR);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.24, 0.34, 0.26);
  const legMat = npcId === 1 || npcId === 2 || npcId === 6 ? accentMat : mainMat;
  const legL = new THREE.Mesh(legGeo, legMat);
  legL.position.set(-0.22, 0.18, 0);
  const legR = new THREE.Mesh(legGeo, legMat);
  legR.position.set(0.22, 0.18, 0);
  bodyGroup.add(legL, legR);

  // Generous tap collider so toddlers can tap any NPC easily (even wandering ones!)
  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 2.6, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.y = 1.3;
  root.add(hitBox);

  return { root, bodyGroup, headGroup, armL, armR, legL, legR, ring, hitBox };
}

export function createHouseAndNpcs(scene, interactables) {
  const group = new THREE.Group();
  scene.add(group);

  // ============================================================================
  // Permanent Cozy Village House at (-16.5, 15.0)
  // ============================================================================
  const houseGroup = new THREE.Group();
  houseGroup.position.set(-16.5, 0, 15.0);
  houseGroup.rotation.y = Math.PI * 0.26;
  group.add(houseGroup);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, flatShading: true });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, flatShading: true });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, flatShading: true });
  const windowMat = new THREE.MeshStandardMaterial({ color: 0x74c0fc, flatShading: true, roughness: 0.3 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xadb5bd, flatShading: true });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.36, 4.0), stoneMat);
  base.position.y = 0.18;
  base.receiveShadow = true;
  base.castShadow = true;
  houseGroup.add(base);

  const walls = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.7, 3.6), wallMat);
  walls.position.y = 1.7;
  walls.castShadow = true;
  walls.receiveShadow = true;
  walls.userData.interactable = { type: 'npc', npcId: 0 };
  houseGroup.add(walls);
  interactables.push(walls);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.35, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.2;
  roof.castShadow = true;
  houseGroup.add(roof);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.5, 0.68), stoneMat);
  chimney.position.set(1.15, 4.2, -0.5);
  chimney.castShadow = true;
  houseGroup.add(chimney);

  const smokePuffs = [];
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    flatShading: true,
    transparent: true,
    opacity: 0.78,
  });
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), smokeMat);
    puff.position.set(1.15, 5.1 + i * 0.65, -0.5);
    houseGroup.add(puff);
    smokePuffs.push(puff);
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.8, 0.18), woodMat);
  door.position.set(0, 1.26, 1.81);
  houseGroup.add(door);

  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0xffd43b, flatShading: true })
  );
  knob.position.set(0.34, 1.22, 1.93);
  houseGroup.add(knob);

  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.06, 0.78),
    new THREE.MeshStandardMaterial({ color: 0xff922b, flatShading: true })
  );
  matMesh.position.set(0, 0.04, 2.4);
  houseGroup.add(matMesh);

  [-1.3, 1.3].forEach((wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.88, 0.16), woodMat);
    frame.position.set(wx, 1.8, 1.79);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.19), windowMat);
    glass.position.set(wx, 1.8, 1.8);
    houseGroup.add(frame, glass);
  });

  const mbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 6), woodMat);
  mbPost.position.set(2.7, 0.55, 1.75);
  const mbBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.34, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xff5964, flatShading: true })
  );
  mbBox.position.set(2.7, 1.18, 1.75);
  mbBox.castShadow = true;
  houseGroup.add(mbPost, mbBox);

  // ============================================================================
  // All 8 Interactive Animal NPCs (5 Keepers/Home + 3 Wandering Friends)
  // ============================================================================
  const npcVisuals = NPCS.map((cfg) => {
    const npc = createAnimalNpc(cfg.id);
    npc.hitBox.userData.interactable = { type: 'npc', npcId: cfg.id };
    group.add(npc.root);
    interactables.push(npc.hitBox);
    return { cfg, ...npc };
  });

  function update(snap, time) {
    // Animate chimney smoke
    smokePuffs.forEach((puff, i) => {
      const cycle = (time * 0.45 + i * 0.33) % 1.0;
      puff.position.y = 5.1 + cycle * 2.1;
      puff.position.x = 1.15 + Math.sin(time * 1.5 + i) * 0.25;
      puff.scale.setScalar(0.6 + cycle * 0.9);
      puff.material.opacity = (1.0 - cycle) * 0.72;
    });

    // Update all 8 NPCs directly from Rust WASM live positions & states
    npcVisuals.forEach((n, idx) => {
      const state = snap.npcs[idx];
      if (!state) return;

      n.root.position.set(state.x, 0, state.z);
      n.root.rotation.y = state.angle;

      const isNearest = snap.nearestNpc === idx;
      const isWalking = state.speed > 0.15;

      if (state.waveTimer > 0) {
        n.bodyGroup.position.y = Math.abs(Math.sin(time * 11)) * 0.42;
        n.armL.rotation.z = 2.1 + Math.sin(time * 18) * 0.35;
        n.armR.rotation.z = -2.1 - Math.sin(time * 18) * 0.35;
        n.legL.rotation.x = 0;
        n.legR.rotation.x = 0;
        n.headGroup.rotation.z = Math.sin(time * 10) * 0.14;
      } else if (isWalking) {
        // Cute bouncy wandering walk (Frog hops a bit higher!)
        const phase = time * 8.5 + idx * 1.3;
        const hopAmp = idx === 7 ? 0.34 : 0.14;
        n.bodyGroup.position.y = Math.abs(Math.sin(phase)) * hopAmp;
        n.legL.rotation.x = Math.sin(phase) * 0.6;
        n.legR.rotation.x = -Math.sin(phase) * 0.6;
        n.armL.rotation.x = -Math.sin(phase) * 0.45;
        n.armR.rotation.x = Math.sin(phase) * 0.45;
        n.armL.rotation.z = 0.18;
        n.armR.rotation.z = -0.18;
        n.headGroup.rotation.z = Math.sin(phase) * 0.05;
      } else {
        n.bodyGroup.position.y = Math.sin(time * 2.6 + idx) * 0.04;
        n.legL.rotation.x *= 0.8;
        n.legR.rotation.x *= 0.8;
        n.armL.rotation.x *= 0.8;
        n.armR.rotation.x *= 0.8;
        n.armL.rotation.z = 0.2 + Math.sin(time * 2.6 + idx) * 0.06;
        n.armR.rotation.z = isNearest
          ? -1.8 + Math.sin(time * 8.0) * 0.35
          : -0.2 - Math.sin(time * 2.6 + idx) * 0.06;
        n.headGroup.rotation.z = Math.sin(time * 1.8 + idx) * 0.05;
      }

      if (isNearest) {
        n.ring.material.opacity = 0.45 + Math.sin(time * 5.0) * 0.25;
        n.ring.scale.setScalar(1.0 + Math.sin(time * 4.0) * 0.06);
      } else {
        n.ring.material.opacity = 0;
      }
    });
  }

  return { group, update };
}
