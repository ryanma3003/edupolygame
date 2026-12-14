import * as THREE from 'three';
import { createPlayerMesh } from './PlayerMesh.js';
import { createFarmZone } from './FarmZone.js';
import { createFishZone } from './FishZone.js';
import { createBuildZone } from './BuildZone.js';
import { createHouseAndNpcs } from './HouseAndNpcs.js';
import { createPaintZone } from './PaintZone.js';
import { createAnimalFarmMap, createBoatDock, createSailboatMesh } from './AnimalFarmMap.js';
import { createJungleMap } from './JungleMap.js';
import { createVolcanoMap } from './VolcanoMap.js';
import { COLOR_HEX, ZONE, MAP, FARM_SPECIES } from '../wasmBridge.js';

export class WorldScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8be0ff);
    this.scene.fog = new THREE.Fog(0x8be0ff, 54, 135);

    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.5,
      180
    );
    this.camera.position.set(0, 14, 18);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.currentMap = MAP.SUNNY;
    this.sunnyRoot = new THREE.Group();
    this.scene.add(this.sunnyRoot);

    this.sunnyInteractables = [];
    this.sunnyGroundMeshes = [];
    this.swayTrees = [];
    this.clouds = [];
    this.butterflies = [];
    this.particles = [];

    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
    this.rodTipVec = new THREE.Vector3();

    this.setupLights();
    this.buildSharedOceanAndSky();
    this.buildSunnyIsland();
    this.buildSunnyDecorations();
    this.buildTargetMarker();

    this.player = createPlayerMesh();
    this.scene.add(this.player.root);

    // Sunny Isle zones mounted inside sunnyRoot
    this.farmZone = createFarmZone(this.sunnyRoot, this.sunnyInteractables);
    this.fishZone = createFishZone(this.sunnyRoot, this.sunnyInteractables);
    this.buildZone = createBuildZone(this.sunnyRoot, this.sunnyInteractables);
    this.paintZone = createPaintZone(this.sunnyRoot, this.sunnyInteractables);
    this.houseAndNpcs = createHouseAndNpcs(this.sunnyRoot, this.sunnyInteractables);

    // Sailboat Dock on Sunny Isle West Shore (sails to Map 1: Animal Farm Island!)
    this.sunnyBoatDock = createBoatDock(-25.0, -1.0, -1, MAP.FARM_ISLE, this.sunnyInteractables);
    this.sunnyRoot.add(this.sunnyBoatDock.group);

    // Live 3D Sailing Boat that glides across the ocean with the Fox aboard!
    this.sailingBoatObj = createSailboatMesh(1);
    this.sailingBoatObj.boat.visible = false;
    this.scene.add(this.sailingBoatObj.boat);
    this.wakeTimer = 0;

    // Map 1: Happy Animal Farm Island
    this.farmMap = createAnimalFarmMap(this.scene);

    // Map 2: Lush Jungle Island
    this.jungleMap = createJungleMap(this.scene);

    // Map 3: Prehistoric Dino Volcano Island
    this.volcanoMap = createVolcanoMap(this.scene);

    this.camLookTarget = new THREE.Vector3(0, 0.8, 2);

    window.addEventListener('resize', () => this.onResize());
  }

  setupLights() {
    const hemi = new THREE.HemisphereLight(0xdff6ff, 0x6ec95b, 0.95);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff5d6, 1.35);
    sun.position.set(28, 42, 24);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 115;
    const d = 38;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);
  }

  buildSharedOceanAndSky() {
    const oceanGeo = new THREE.PlaneGeometry(340, 340, 24, 24);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x35b8ff,
      flatShading: true,
      roughness: 0.25,
      metalness: 0.05,
    });
    this.ocean = new THREE.Mesh(oceanGeo, oceanMat);
    this.ocean.position.y = -0.45;
    this.ocean.receiveShadow = true;
    this.scene.add(this.ocean);

    // High-altitude fluffy low-poly clouds shared by both islands
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      flatShading: true,
      roughness: 1.0,
    });
    for (let i = 0; i < 8; i++) {
      const cg = new THREE.Group();
      const puffs = [
        [0, 0, 0, 2.0],
        [-1.6, -0.2, 0.2, 1.45],
        [1.6, -0.15, -0.1, 1.5],
      ];
      puffs.forEach(([px, py, pz, r]) => {
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), cloudMat);
        m.position.set(px, py, pz);
        cg.add(m);
      });
      const angle = (i / 8) * Math.PI * 2;
      cg.position.set(Math.cos(angle) * 44, 27 + (i % 3) * 2.5, Math.sin(angle) * 44);
      this.scene.add(cg);
      this.clouds.push({ group: cg, angle, radius: 42 + (i % 3) * 6, speed: 0.022 + (i % 2) * 0.012 });
    }
  }

  buildSunnyIsland() {
    const foam = new THREE.Mesh(
      new THREE.RingGeometry(31.2, 33.4, 36),
      new THREE.MeshBasicMaterial({
        color: 0xdff7ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      })
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.y = -0.36;
    this.foam = foam;
    this.sunnyRoot.add(foam);

    const sand = new THREE.Mesh(
      new THREE.CylinderGeometry(31.0, 32.6, 0.75, 34),
      new THREE.MeshStandardMaterial({ color: 0xffe09e, flatShading: true, roughness: 0.9 })
    );
    sand.position.y = -0.42;
    sand.receiveShadow = true;
    this.sunnyRoot.add(sand);
    this.sunnyGroundMeshes.push(sand);

    const grass = new THREE.Mesh(
      new THREE.CylinderGeometry(28.4, 29.6, 0.5, 34),
      new THREE.MeshStandardMaterial({ color: 0x77d968, flatShading: true, roughness: 0.85 })
    );
    grass.position.y = -0.25;
    grass.receiveShadow = true;
    this.sunnyRoot.add(grass);
    this.sunnyGroundMeshes.push(grass);

    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(3.0, 3.2, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0xf7e3af, flatShading: true })
    );
    plaza.position.set(0, 0.01, 0.5);
    plaza.receiveShadow = true;
    this.sunnyRoot.add(plaza);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf2dfbb, flatShading: true });
    const addPath = (x1, z1, x2, z2, count) => {
      for (let i = 1; i <= count; i++) {
        const t = i / (count + 1);
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.07, 7), stoneMat);
        s.position.set(
          x1 + (x2 - x1) * t + Math.sin(i * 1.9) * 0.4,
          0.02,
          z1 + (z2 - z1) * t + Math.cos(i * 1.5) * 0.35
        );
        s.receiveShadow = true;
        this.sunnyRoot.add(s);
      }
    };
    addPath(0, 0.5, -12.0, -8.5, 8);
    addPath(0, 0.5, 19.5, 10.6, 10);
    addPath(0, 0.5, 11.2, -9.8, 8);
    addPath(0, 0.5, -11.5, 11.5, 8);
    addPath(0, 0.5, 1.5, 16.5, 8);
    addPath(0, 0.5, -22.5, -1.0, 10); // Path to the Sailboat Dock!
  }

  buildSunnyDecorations() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, flatShading: true });
    const greenA = new THREE.MeshStandardMaterial({ color: 0x43b549, flatShading: true });
    const greenB = new THREE.MeshStandardMaterial({ color: 0x5bd15a, flatShading: true });
    const greenC = new THREE.MeshStandardMaterial({ color: 0x2f9e44, flatShading: true });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xadb5bd, flatShading: true });
    const benchMat = new THREE.MeshStandardMaterial({ color: 0xc98a4b, flatShading: true });

    const createTree = (x, z, scale = 1.0, pine = false) => {
      const t = new THREE.Group();
      t.position.set(x, 0, z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.4, 6), trunkMat);
      trunk.position.y = 0.7;
      trunk.castShadow = true;
      t.add(trunk);

      if (pine) {
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.75, 6), greenC);
        c1.position.y = 1.75;
        c1.castShadow = true;
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.45, 6), greenA);
        c2.position.y = 2.6;
        c2.castShadow = true;
        t.add(c1, c2);
      } else {
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), greenB);
        crown.position.y = 2.0;
        crown.castShadow = true;
        t.add(crown);
      }
      t.scale.setScalar(scale);
      this.sunnyRoot.add(t);
      this.swayTrees.push({ group: t, phase: x * 0.7 + z * 0.5 });
    };

    const treeSpots = [
      [-23.5, 9.5, 1.15, true],
      [-21.0, 17.5, 1.25, false],
      [-11.0, 23.8, 1.2, true],
      [-4.5, 25.5, 1.15, false],
      [9.5, 24.0, 1.25, true],
      [16.2, 20.5, 1.15, false],
      [-24.0, -7.0, 1.2, true],
      [-22.5, -14.5, 1.25, false],
      [-13.5, -22.5, 1.2, true],
      [-5.0, -25.2, 1.3, false],
      [3.5, -25.5, 1.15, true],
      [11.0, -23.0, 1.2, false],
      [22.0, -15.0, 1.25, false],
      [25.0, -7.0, 1.15, true],
      [25.5, 2.0, 1.2, false],
      [-7.5, -18.0, 1.05, false],
      [5.5, -17.5, 1.0, true],
      [12.0, 14.5, 1.05, false],
    ];
    treeSpots.forEach(([x, z, s, p]) => createTree(x, z, s, p));

    const addBench = (x, z, rotY) => {
      const bg = new THREE.Group();
      bg.position.set(x, 0, z);
      bg.rotation.y = rotY;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.65), benchMat);
      seat.position.y = 0.45;
      seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.5, 0.12), benchMat);
      back.position.set(0, 0.78, -0.26);
      back.castShadow = true;
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.45, 0.55), trunkMat);
      leg1.position.set(-0.65, 0.22, 0);
      const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.45, 0.55), trunkMat);
      leg2.position.set(0.65, 0.22, 0);
      bg.add(seat, back, leg1, leg2);
      this.sunnyRoot.add(bg);
    };
    addBench(-4.2, 1.8, 0.8);
    addBench(4.5, -0.5, -1.2);

    [[-4.5, -21.5, 1.1], [21.5, -3.5, 0.95], [11.5, 19.2, 1.1], [-7.8, 21.0, 0.9], [1.2, -22.0, 1.2]].forEach(
      ([x, z, s]) => {
        const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75 * s, 0), rockMat);
        r.scale.set(1.25, 0.72, 1.0);
        r.position.set(x, 0.28 * s, z);
        r.castShadow = true;
        r.receiveShadow = true;
        this.sunnyRoot.add(r);
      }
    );

    const flowerColors = [0xff5964, 0xffd43b, 0xff85c0, 0x74c0fc, 0xffffff, 0xb197fc];
    [
      [-3.5, 6.5], [-6.2, 9.2], [4.4, 8.5], [7.5, 3.5], [-5.2, -13.5],
      [3.8, -14.2], [18.4, -4.0], [-15.8, 6.8], [2.8, 12.8], [-3.5, -7.2],
      [11.5, 11.5], [6.2, -4.5], [-8.8, 16.5], [-2.5, 14.2],
    ].forEach(([x, z], idx) => {
      const f = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({ color: flowerColors[idx % flowerColors.length], flatShading: true })
      );
      f.position.set(x, 0.14, z);
      this.sunnyRoot.add(f);
    });

    const bfColors = [0xffd43b, 0xff85c0, 0x66d9e8, 0xb197fc, 0xff922b];
    for (let i = 0; i < 5; i++) {
      const bg = new THREE.Group();
      const wingMat = new THREE.MeshBasicMaterial({ color: bfColors[i], side: THREE.DoubleSide });
      const wL = new THREE.Mesh(new THREE.CircleGeometry(0.19, 4), wingMat);
      wL.position.x = -0.13;
      const wR = new THREE.Mesh(new THREE.CircleGeometry(0.19, 4), wingMat);
      wR.position.x = 0.13;
      bg.add(wL, wR);
      this.scene.add(bg);
      this.butterflies.push({
        group: bg,
        wL,
        wR,
        phase: i * 1.4,
        cx: Math.cos(i * 1.3) * 10,
        cz: Math.sin(i * 1.3) * 10,
      });
    }
  }

  buildTargetMarker() {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.36, 0.58, 16),
      new THREE.MeshBasicMaterial({
        color: 0xfff36b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    ring.visible = false;
    this.targetMarker = ring;
    this.scene.add(ring);
  }

  spawnBurst(x, y, z, colorHex = 0xffd43b, count = 14) {
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex === 'confetti' ? COLOR_HEX[i % COLOR_HEX.length] : colorHex,
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.8 + Math.random() * 3.2;
      const vy = 3.2 + Math.random() * 3.5;
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: Math.cos(a) * spd,
        vy,
        vz: Math.sin(a) * spd,
        life: 0.75 + Math.random() * 0.4,
      });
    }
  }

  pickTap(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const activeInteractables =
      this.currentMap === MAP.SUNNY
        ? this.sunnyInteractables
        : this.currentMap === MAP.FARM_ISLE
        ? this.farmMap.interactables
        : this.currentMap === MAP.JUNGLE
        ? this.jungleMap.interactables
        : this.volcanoMap.interactables;
    const activeGround =
      this.currentMap === MAP.SUNNY
        ? this.sunnyGroundMeshes
        : this.currentMap === MAP.FARM_ISLE
        ? this.farmMap.groundMeshes
        : this.currentMap === MAP.JUNGLE
        ? this.jungleMap.groundMeshes
        : this.volcanoMap.groundMeshes;

    const objHits = this.raycaster.intersectObjects(activeInteractables, false);
    if (objHits.length > 0 && objHits[0].object.userData.interactable) {
      return {
        kind: 'interactable',
        data: objHits[0].object.userData.interactable,
        point: objHits[0].point,
      };
    }

    const groundHits = this.raycaster.intersectObjects(activeGround, false);
    if (groundHits.length > 0) {
      return {
        kind: 'ground',
        point: groundHits[0].point,
      };
    }
    return null;
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  render(snap, dt) {
    const time = snap.time;

    // Toggle visible map cleanly when boat finishes crossing
    if (snap.currentMap !== this.currentMap) {
      this.currentMap = snap.currentMap;
      this.sunnyRoot.visible = this.currentMap === MAP.SUNNY;
      this.farmMap.root.visible = this.currentMap === MAP.FARM_ISLE;
      this.jungleMap.root.visible = this.currentMap === MAP.JUNGLE;
      this.volcanoMap.root.visible = this.currentMap === MAP.VOLCANO;
      // Snap camera smoothly to new island arrival point
      this.camLookTarget.set(snap.px, 0.75, snap.pz);
      this.camera.position.set(snap.px, 13.5, snap.pz + 15.0);
    }

    this.player.update(snap, time);
    this.player.getRodTipWorldPos(this.rodTipVec);

    if (this.currentMap === MAP.SUNNY) {
      this.farmZone.update(snap, time);
      this.fishZone.update(snap, time, this.rodTipVec);
      this.buildZone.update(snap, time, dt);
      this.paintZone.update(snap, time);
      this.houseAndNpcs.update(snap, time);
      this.sunnyBoatDock.boat.visible = snap.boatTimer <= 0;
      this.sunnyBoatDock.boat.position.y = -0.05 + Math.sin(time * 2.2) * 0.08;
      this.sunnyBoatDock.boat.rotation.z = Math.sin(time * 1.7) * 0.04;
      this.foam.scale.setScalar(1.0 + Math.sin(time * 1.8) * 0.01);
      for (let i = 0; i < this.swayTrees.length; i++) {
        const t = this.swayTrees[i];
        t.group.rotation.z = Math.sin(time * 1.4 + t.phase) * 0.025;
      }
    } else if (this.currentMap === MAP.FARM_ISLE) {
      this.farmMap.update(snap, time);
    } else if (this.currentMap === MAP.JUNGLE) {
      this.jungleMap.update(snap, time, dt);
    } else {
      this.volcanoMap.update(snap, time, dt);
    }

    // Live 3D Sailing Boat animation + bubbly white ocean wake!
    const isSailing = snap.boatTimer > 0;
    this.sailingBoatObj.boat.visible = isSailing;
    if (isSailing) {
      const sb = this.sailingBoatObj.boat;
      const facingWest = snap.pAngle < 0;
      sb.position.set(snap.px, -0.05 + Math.sin(time * 5.2) * 0.1, snap.pz);
      sb.rotation.y = facingWest ? Math.PI : 0;
      sb.rotation.z = Math.sin(time * 3.8) * 0.08;
      sb.rotation.x = Math.cos(time * 4.4) * 0.06;
      // Billow the white sail & flutter the yellow flag in the sea breeze!
      this.sailingBoatObj.sail.scale.x = 0.42 + Math.sin(time * 9.0) * 0.06;
      this.sailingBoatObj.flag.rotation.y = Math.sin(time * 14.0) * 0.35;

      // Spawn bubbly white ocean wake behind the stern
      this.wakeTimer -= dt;
      if (this.wakeTimer <= 0) {
        this.wakeTimer = 0.07;
        const sternOffset = facingWest ? 2.1 : -2.1;
        this.spawnBurst(snap.px + sternOffset, -0.05, snap.pz, 0xe7f5ff, 3);
      }
    }

    this.targetMarker.visible = snap.hasTarget;
    if (snap.hasTarget) {
      this.targetMarker.position.set(snap.targetX, 0.06, snap.targetZ);
      this.targetMarker.scale.setScalar(0.85 + Math.sin(time * 8.0) * 0.2);
    }

    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.angle += c.speed * dt;
      c.group.position.x = Math.cos(c.angle) * c.radius;
      c.group.position.z = Math.sin(c.angle) * c.radius;
    }

    for (let i = 0; i < this.butterflies.length; i++) {
      const b = this.butterflies[i];
      const a = time * 0.9 + b.phase;
      b.group.position.set(
        b.cx + Math.cos(a) * 3.8,
        1.65 + Math.sin(time * 2.8 + b.phase) * 0.45,
        b.cz + Math.sin(a * 1.3) * 3.2
      );
      b.group.rotation.y = -a;
      const flap = Math.sin(time * 18 + b.phase) * 0.7;
      b.wL.rotation.y = flap;
      b.wR.rotation.y = -flap;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
      } else {
        p.vy -= 9.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += 5 * dt;
        p.mesh.rotation.y += 4 * dt;
        p.mesh.scale.setScalar(Math.min(1, p.life * 2));
      }
    }

    // Smooth cozy auto-following camera (frames target animal pasture during Counting!)
    const isPortrait = window.innerHeight > window.innerWidth;
    const distScale = isPortrait ? 1.25 : 1.0;
    let focusX = snap.px;
    let focusZ = snap.pz;
    let extraHeight = 0;

    if (this.currentMap === MAP.SUNNY) {
      if (snap.activeZone === ZONE.FISH) {
        focusX = snap.px + 2.5;
        focusZ = snap.pz + 1.5;
      } else if (snap.activeZone === ZONE.PAINT) {
        focusZ = snap.pz + 1.6;
      }
    } else if (this.currentMap === MAP.FARM_ISLE && snap.activeZone === ZONE.COUNTING) {
      // Frame the target species' pasture so toddler can visually count the animals!
      const sp = FARM_SPECIES[snap.countSpecies] || FARM_SPECIES[0];
      focusX = sp.x;
      focusZ = sp.z;
      extraHeight = 2.0;
    } else if (this.currentMap === MAP.JUNGLE && snap.activeZone === ZONE.BIRDS) {
      focusX = 13.5;
      focusZ = -7.5;
    } else if (this.currentMap === MAP.JUNGLE && snap.activeZone === ZONE.TENT) {
      focusX = -12.0;
      focusZ = 13.0;
    } else if (this.currentMap === MAP.VOLCANO && snap.activeZone === ZONE.VOLCANO) {
      // Frame the towering Volcano and Cooling Station dramatically!
      focusX = 0.0;
      focusZ = -10.5;
      extraHeight = 4.5;
    }

    const desiredCamX = focusX * 0.94;
    const desiredCamY = (12.8 + extraHeight) * distScale;
    const desiredCamZ = focusZ + (14.4 + extraHeight) * distScale;

    this.camera.position.x += (desiredCamX - this.camera.position.x) * Math.min(1, dt * 3.8);
    this.camera.position.y += (desiredCamY - this.camera.position.y) * Math.min(1, dt * 3.8);
    this.camera.position.z += (desiredCamZ - this.camera.position.z) * Math.min(1, dt * 3.8);

    this.camLookTarget.x += (focusX - this.camLookTarget.x) * Math.min(1, dt * 5.0);
    this.camLookTarget.z += (focusZ - this.camLookTarget.z) * Math.min(1, dt * 5.0);
    this.camera.lookAt(this.camLookTarget.x, 0.75, this.camLookTarget.z);

    this.renderer.render(this.scene, this.camera);
  }
}
