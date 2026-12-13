import * as THREE from 'three';
import { ZONE, FISH_STATE } from '../wasmBridge.js';

// Cute Low-Poly Fox Explorer with bouncy walk, ear wiggle, tail wag, celebration jump,
// AND a low-poly Fishing Rod with full wind-up + cast swing + bite tug + reel-in motion!
export function createPlayerMesh() {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xff8c42,
    flatShading: true,
    roughness: 0.72,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xfff3df,
    flatShading: true,
    roughness: 0.75,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x2b2d42,
    flatShading: true,
    roughness: 0.5,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: 0x3ec1d3,
    flatShading: true,
    roughness: 0.65,
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: 0xff5964,
    flatShading: true,
    roughness: 0.7,
  });

  // Soft ground shadow disc
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 12),
    new THREE.MeshBasicMaterial({
      color: 0x1b3a2f,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.66), orangeMat);
  torso.position.y = 0.68;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Cream belly patch
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.52, 0.1), creamMat);
  belly.position.set(0, 0.64, 0.31);
  bodyGroup.add(belly);

  // Cozy scarf
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.72), scarfMat);
  scarf.position.y = 1.05;
  scarf.castShadow = true;
  bodyGroup.add(scarf);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0.04);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), orangeMat);
  head.scale.set(1.12, 0.96, 1.04);
  head.castShadow = true;
  headGroup.add(head);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 5), creamMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.06, 0.45);
  headGroup.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), darkMat);
  nose.position.set(0, -0.04, 0.62);
  headGroup.add(nose);

  const eyeGeo = new THREE.SphereGeometry(0.085, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, darkMat);
  eyeL.position.set(-0.2, 0.08, 0.38);
  const eyeR = new THREE.Mesh(eyeGeo, darkMat);
  eyeR.position.set(0.2, 0.08, 0.38);
  headGroup.add(eyeL, eyeR);

  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const glintGeo = new THREE.SphereGeometry(0.03, 6, 6);
  const glintL = new THREE.Mesh(glintGeo, glintMat);
  glintL.position.set(-0.18, 0.11, 0.45);
  const glintR = new THREE.Mesh(glintGeo, glintMat);
  glintR.position.set(0.22, 0.11, 0.45);
  headGroup.add(glintL, glintR);

  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff8fab });
  const cheekGeo = new THREE.CircleGeometry(0.075, 8);
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.3, -0.05, 0.39);
  cheekL.rotation.y = -0.3;
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.3, -0.05, 0.39);
  cheekR.rotation.y = 0.3;
  headGroup.add(cheekL, cheekR);

  const earGeo = new THREE.ConeGeometry(0.18, 0.42, 4);
  const earL = new THREE.Mesh(earGeo, orangeMat);
  earL.position.set(-0.28, 0.46, 0);
  earL.rotation.z = 0.25;
  earL.castShadow = true;

  const earR = new THREE.Mesh(earGeo, orangeMat);
  earR.position.set(0.28, 0.46, 0);
  earR.rotation.z = -0.25;
  earR.castShadow = true;
  headGroup.add(earL, earR);

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 8), hatMat);
  hatBrim.position.set(0, 0.38, -0.04);
  hatBrim.rotation.x = -0.15;
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.22, 8), hatMat);
  hatTop.position.set(0, 0.5, -0.06);
  hatTop.rotation.x = -0.15;
  headGroup.add(hatBrim, hatTop);

  // Arms (pivoted at shoulder for natural cast swing!)
  const armGeo = new THREE.BoxGeometry(0.2, 0.44, 0.2);
  const armLGroup = new THREE.Group();
  armLGroup.position.set(-0.48, 0.92, 0);
  const armL = new THREE.Mesh(armGeo, orangeMat);
  armL.position.y = -0.18;
  armL.castShadow = true;
  armLGroup.add(armL);
  bodyGroup.add(armLGroup);

  const armRGroup = new THREE.Group();
  armRGroup.position.set(0.48, 0.92, 0);
  const armR = new THREE.Mesh(armGeo, orangeMat);
  armR.position.y = -0.18;
  armR.castShadow = true;
  armRGroup.add(armR);
  bodyGroup.add(armRGroup);

  // Low-Poly Fishing Rod attached to right hand!
  const rodGroup = new THREE.Group();
  rodGroup.position.set(0, -0.34, 0.1);
  rodGroup.visible = false;
  armRGroup.add(rodGroup);

  const rodWoodMat = new THREE.MeshStandardMaterial({ color: 0xb0723b, flatShading: true });
  const rodTipMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, flatShading: true });
  const rodPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, 1.95, 6), rodWoodMat);
  rodPole.rotation.x = Math.PI * 0.36;
  rodPole.position.set(0, 0.35, 0.85);
  rodPole.castShadow = true;
  rodGroup.add(rodPole);

  const rodReel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 8), hatMat);
  rodReel.rotation.z = Math.PI / 2;
  rodReel.position.set(0.08, 0.02, 0.26);
  rodGroup.add(rodReel);

  // Invisible anchor at the exact tip of the fishing rod for the fishing line!
  const rodTipAnchor = new THREE.Object3D();
  rodTipAnchor.position.set(0, 0.78, 1.72);
  const rodTipKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), rodTipMat);
  rodTipAnchor.add(rodTipKnob);
  rodGroup.add(rodTipAnchor);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.24, 0.38, 0.26);
  const legL = new THREE.Mesh(legGeo, darkMat);
  legL.position.set(-0.2, 0.2, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, darkMat);
  legR.position.set(0.2, 0.2, 0);
  legR.castShadow = true;
  bodyGroup.add(legL, legR);

  // Fluffy Tail
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.52, -0.34);
  bodyGroup.add(tailGroup);

  const tailBase = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 6), orangeMat);
  tailBase.rotation.x = -Math.PI * 0.62;
  tailBase.position.set(0, 0.08, -0.25);
  tailBase.castShadow = true;
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 6), creamMat);
  tailTip.rotation.x = -Math.PI * 0.62;
  tailTip.position.set(0, 0.22, -0.52);
  tailGroup.add(tailBase, tailTip);

  function update(snap, time) {
    root.position.set(snap.px, 0, snap.pz);
    root.rotation.y = snap.pAngle;

    const moving = snap.pSpeed > 0.2;
    const phase = snap.walkPhase;
    const isSailing = snap.boatTimer > 0;
    const showRod = !isSailing && (snap.activeZone === ZONE.FISH || snap.fishState !== FISH_STATE.IDLE);
    rodGroup.visible = showRod;
    shadow.visible = !isSailing;

    // Reset body lean smoothly
    let targetBodyPitch = 0;

    if (isSailing) {
      // Standing aboard the moving sailboat — bobbing with waves & waving happily!
      const waveBob = Math.sin(time * 5.2) * 0.1;
      bodyGroup.position.y = 0.52 + waveBob;
      bodyGroup.rotation.z = Math.sin(time * 3.8) * 0.09;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      armLGroup.rotation.x = -0.25;
      armLGroup.rotation.z = 0.35;
      armRGroup.rotation.x = -0.2;
      armRGroup.rotation.z = -2.15 + Math.sin(time * 11.0) * 0.35; // Excited waving!
      headGroup.rotation.z = Math.sin(time * 4.5) * 0.1;
      tailGroup.rotation.y = Math.sin(time * 9.0) * 0.4;
    } else if (snap.fishCastTimer > 0) {
      // Expressive 2-stage casting motion: wind back (0..0.38) -> whip forward (0.38..1.0)!
      const p = 1.0 - snap.fishCastTimer / 0.65;
      if (p < 0.38) {
        const w = p / 0.38;
        armRGroup.rotation.x = -w * 2.15; // Pull rod high behind shoulder
        targetBodyPitch = -w * 0.24;
      } else {
        const f = (p - 0.38) / 0.62;
        const ease = 1.0 - Math.pow(1.0 - f, 3);
        armRGroup.rotation.x = -2.15 + ease * 2.55; // Whip rod forward!
        targetBodyPitch = -0.24 + ease * 0.44;
      }
      armRGroup.rotation.z = -0.1;
      armLGroup.rotation.x = -0.35;
      armLGroup.rotation.z = 0.45;
      bodyGroup.position.y = Math.sin(p * Math.PI) * 0.12;
      tailGroup.rotation.y = Math.sin(time * 12) * 0.4;
    } else if (snap.fishReelTimer > 0) {
      // Energetic reel-in pull back!
      const p = 1.0 - snap.fishReelTimer / 0.65;
      const pull = Math.sin(p * Math.PI);
      armRGroup.rotation.x = -1.45 * pull - 0.3;
      armRGroup.rotation.z = -0.15;
      armLGroup.rotation.x = -0.8 * pull;
      armLGroup.rotation.z = 0.5;
      targetBodyPitch = -0.22 * pull;
      bodyGroup.position.y = pull * 0.24;
      tailGroup.rotation.y = Math.sin(time * 16) * 0.5;
    } else if (snap.celebrateTimer > 0) {
      const hop = Math.abs(Math.sin(time * 10)) * 0.55;
      bodyGroup.position.y = hop;
      armLGroup.rotation.z = 2.1;
      armRGroup.rotation.z = -2.1;
      armLGroup.rotation.x = 0;
      armRGroup.rotation.x = 0;
      legL.rotation.x = 0.2;
      legR.rotation.x = -0.2;
      tailGroup.rotation.y = Math.sin(time * 18) * 0.55;
      headGroup.rotation.z = Math.sin(time * 12) * 0.12;
    } else if (moving) {
      bodyGroup.position.y = Math.abs(Math.sin(phase)) * 0.16;
      bodyGroup.rotation.z = Math.sin(phase) * 0.06;
      legL.rotation.x = Math.sin(phase) * 0.65;
      legR.rotation.x = -Math.sin(phase) * 0.65;
      armLGroup.rotation.x = -Math.sin(phase) * 0.55;
      armRGroup.rotation.x = showRod ? -0.25 : Math.sin(phase) * 0.55;
      armLGroup.rotation.z = 0.15;
      armRGroup.rotation.z = -0.15;
      tailGroup.rotation.y = Math.sin(phase * 1.2) * 0.35;
      headGroup.rotation.z = Math.sin(phase) * 0.04;
    } else if (snap.fishState === FISH_STATE.BITE) {
      // Excited tugging motion while fish is biting!
      bodyGroup.position.y = Math.abs(Math.sin(time * 12)) * 0.08;
      armRGroup.rotation.x = -0.35 + Math.sin(time * 24) * 0.28;
      armRGroup.rotation.z = -0.1;
      armLGroup.rotation.x = -0.3;
      armLGroup.rotation.z = 0.35;
      targetBodyPitch = -0.1 + Math.sin(time * 16) * 0.08;
      tailGroup.rotation.y = Math.sin(time * 16) * 0.45;
    } else if (snap.fishState === FISH_STATE.WAITING) {
      // Gentle fishing stance holding the rod steady
      bodyGroup.position.y = Math.sin(time * 2.4) * 0.03;
      armRGroup.rotation.x = -0.18 + Math.sin(time * 2.4) * 0.05;
      armRGroup.rotation.z = -0.12;
      armLGroup.rotation.x = -0.1;
      armLGroup.rotation.z = 0.2;
      legL.rotation.x *= 0.8;
      legR.rotation.x *= 0.8;
      tailGroup.rotation.y = Math.sin(time * 4.0) * 0.22;
    } else {
      bodyGroup.position.y = Math.sin(time * 2.5) * 0.03;
      bodyGroup.rotation.z *= 0.85;
      legL.rotation.x *= 0.8;
      legR.rotation.x *= 0.8;
      armLGroup.rotation.x *= 0.8;
      armRGroup.rotation.x = showRod ? -0.2 : armRGroup.rotation.x * 0.8;
      armLGroup.rotation.z = 0.18 + Math.sin(time * 2.5) * 0.04;
      armRGroup.rotation.z = -0.18 - Math.sin(time * 2.5) * 0.04;
      tailGroup.rotation.y = Math.sin(time * 4.5) * 0.25;
      headGroup.rotation.z = Math.sin(time * 1.8) * 0.04;
    }

    bodyGroup.rotation.x += (targetBodyPitch - bodyGroup.rotation.x) * 0.25;
    earL.rotation.z = 0.25 + Math.sin(time * 3.2) * 0.05;
    earR.rotation.z = -0.25 - Math.sin(time * 3.2) * 0.05;
  }

  function getRodTipWorldPos(outVec) {
    root.updateMatrixWorld(true);
    return rodTipAnchor.getWorldPosition(outVec);
  }

  return { root, update, getRodTipWorldPos };
}
