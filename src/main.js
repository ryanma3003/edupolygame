import './styles.css';
import {
  WasmEngine,
  MAP,
  EVT,
  ZONE,
  CROP_NAMES,
  COLOR_NAMES,
  SHAPE_NAMES,
  BLUEPRINT_NAMES,
  COLOR_HEX,
  PAINT_NAMES,
  PAINT_HEX,
  NPCS,
  FARM_NPCS,
  FARM_SPECIES,
  JUNGLE_NPCS,
  JUNGLE_BIRDS,
  TENT_PARTS,
  DINO_NPCS,
  VOLCANO_HELPERS,
} from './wasmBridge.js';
import { WorldScene } from './scene/WorldScene.js';
import { GameUI } from './ui.js';
import { sound } from './audio.js';

const STORAGE_KEY = 'sunny_isle_stars_v1';
const COUNT_WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];

const PLOT_COORDS = [
  [-16.4, -12.2],
  [-12.6, -12.2],
  [-16.4, -8.8],
  [-12.6, -8.8],
];

async function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  const savedStars = Number(localStorage.getItem(STORAGE_KEY) || '0') || 0;

  const engine = new WasmEngine();
  await engine.init(savedStars);

  const world = new WorldScene(canvas);
  let started = false;
  let pendingPlotInteract = -1;
  let pendingNpcInteract = -1;

  const keys = { up: false, down: false, left: false, right: false };

  const ui = new GameUI({
    onStart() {
      started = true;
      sound.unlock();
      sound.playFanfare();
      sound.speak('Welcome to Sunny Isle! Let us explore and play!');
      ui.showToast('🏝️ SUNNY ISLE!', 1800);
    },
    onWalkToZone(zoneId) {
      sound.playTap();
      pendingPlotInteract = -1;
      pendingNpcInteract = -1;
      engine.walkToZone(zoneId);
    },
    onBoatTravel(targetMap) {
      sound.playSplash();
      pendingPlotInteract = -1;
      pendingNpcInteract = -1;
      engine.travelByBoat(targetMap);
    },
    onToggleMute() {
      return sound.toggleMute();
    },
    onJoystick(x, z) {
      pendingPlotInteract = -1;
      pendingNpcInteract = -1;
      engine.setJoystick(x, z);
    },
    onFarmAction(plotIdx) { engine.farmInteract(plotIdx); },
    onFishAction() { engine.fishInteract(); },
    onBuildPlace(shapeId, colorId) { engine.buildPlace(shapeId, colorId); },
    onPaintAdd(primaryId) { engine.paintAdd(primaryId); },
    onAnimalPet(speciesId) { engine.animalPet(speciesId); },
    onAnimalFeed(speciesId) { engine.animalFeed(speciesId); },
    onAnimalBreed(speciesId) { engine.animalBreed(speciesId); },
    onCountAnswer(num) { engine.countAnswer(num); },
    onJungleWood(logIdx) { engine.junglePickWood(logIdx); },
    onJungleBird(birdId) { engine.jungleGuessBird(birdId); },
    onJungleTent(partId) { engine.jungleBuildTent(partId); },
    onVolcanoCool(helperId) { engine.volcanoCool(helperId); },
    onNpcTalk(npcId) { engine.npcInteract(npcId); },
  });

  // Tap-to-move & Tap-to-interact directly on the 3D world (both islands!)
  let pointerDownPos = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (!started) return;
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!started || !pointerDownPos) return;
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    pointerDownPos = null;
    if (moved > 28) return;

    sound.unlock();
    const hit = world.pickTap(e.clientX, e.clientY);
    if (!hit) return;

    const snap = engine.getSnapshot();
    if (snap.boatTimer > 0) return;

    if (hit.kind === 'interactable') {
      const d = hit.data;
      if (d.type === 'plot') {
        pendingNpcInteract = -1;
        const dist = Math.hypot(snap.px - d.x, snap.pz - d.z);
        if (dist < 3.8) {
          engine.farmInteract(d.index);
        } else {
          sound.playTap();
          pendingPlotInteract = d.index;
          engine.setMoveTarget(d.x, d.z + 1.4);
        }
      } else if (d.type === 'npc') {
        pendingPlotInteract = -1;
        const liveNpc = snap.npcs[d.npcId];
        if (liveNpc) {
          const dist = Math.hypot(snap.px - liveNpc.x, snap.pz - liveNpc.z);
          if (dist < 4.5) {
            engine.npcInteract(d.npcId);
          } else {
            sound.playTap();
            pendingNpcInteract = d.npcId;
            engine.setMoveTarget(liveNpc.x + 1.4, liveNpc.z - 1.2);
          }
        }
      } else if (d.type === 'farm_npc') {
        pendingPlotInteract = -1;
        const idx = d.npcId - 100;
        const liveNpc = snap.farmNpcs[idx];
        if (liveNpc) {
          const dist = Math.hypot(snap.px - liveNpc.x, snap.pz - liveNpc.z);
          if (dist < 4.5) {
            engine.npcInteract(d.npcId);
          } else {
            sound.playTap();
            pendingNpcInteract = d.npcId;
            engine.setMoveTarget(liveNpc.x + 1.4, liveNpc.z - 1.2);
          }
        }
      } else if (d.type === 'boat') {
        sound.playTap();
        ui.openBoatPicker();
      } else if (d.type === 'jungle_npc') {
        pendingPlotInteract = -1;
        const idx = d.npcId - 200;
        const liveNpc = snap.jungleNpcs[idx];
        if (liveNpc) {
          const dist = Math.hypot(snap.px - liveNpc.x, snap.pz - liveNpc.z);
          if (dist < 4.5) {
            engine.npcInteract(d.npcId);
          } else {
            sound.playTap();
            pendingNpcInteract = d.npcId;
            engine.setMoveTarget(liveNpc.x + 1.4, liveNpc.z - 1.2);
          }
        }
      } else if (d.type === 'jungle_log') {
        if (snap.activeZone === ZONE.WOOD) {
          engine.junglePickWood(d.logIdx);
        } else {
          sound.playTap();
          engine.walkToZone(ZONE.WOOD);
        }
      } else if (d.type === 'jungle_birds') {
        sound.playTap();
        engine.walkToZone(ZONE.BIRDS);
      } else if (d.type === 'jungle_tent') {
        sound.playTap();
        engine.walkToZone(ZONE.TENT);
      } else if (d.type === 'volcano_stage') {
        sound.playTap();
        engine.walkToZone(ZONE.VOLCANO);
      } else if (d.type === 'dino_npc') {
        pendingPlotInteract = -1;
        const idx = d.npcId - 300;
        const liveDino = snap.dinoNpcs[idx];
        if (liveDino) {
          const dist = Math.hypot(snap.px - liveDino.x, snap.pz - liveDino.z);
          if (dist < 5.4) {
            engine.npcInteract(d.npcId);
          } else {
            sound.playTap();
            pendingNpcInteract = d.npcId;
            engine.setMoveTarget(liveDino.x + 1.8, liveDino.z - 1.5);
          }
        }
      } else if (d.type === 'farm_animal') {
        // Direct tap on any Cow, Sheep, Chicken, or Horse!
        if (snap.activePasture === d.speciesId) {
          engine.animalPet(d.speciesId);
        } else {
          sound.playTap();
          engine.walkToZone(ZONE.PASTURE_COW + d.speciesId);
        }
      } else if (d.type === 'pasture') {
        sound.playTap();
        engine.walkToZone(ZONE.PASTURE_COW + d.speciesId);
      } else if (d.type === 'counting_stage') {
        sound.playTap();
        engine.walkToZone(ZONE.COUNTING);
      } else if (d.type === 'pier') {
        if (snap.activeZone === ZONE.FISH) {
          engine.fishInteract();
        } else {
          sound.playTap();
          engine.walkToZone(ZONE.FISH);
        }
      } else if (d.type === 'build') {
        sound.playTap();
        engine.walkToZone(ZONE.BUILD);
      } else if (d.type === 'paint') {
        sound.playTap();
        engine.walkToZone(ZONE.PAINT);
      } else if (d.type === 'paint_pot') {
        if (snap.activeZone === ZONE.PAINT) {
          engine.paintAdd(d.primaryId);
        } else {
          sound.playTap();
          engine.walkToZone(ZONE.PAINT);
        }
      }
    } else if (hit.kind === 'ground') {
      sound.playTap();
      pendingPlotInteract = -1;
      pendingNpcInteract = -1;
      engine.setMoveTarget(hit.point.x, hit.point.z);
    }
  });

  const updateKeyJoy = () => {
    const x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const z = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    engine.setJoystick(x, z);
  };

  window.addEventListener('keydown', (e) => {
    if (!started) return;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') { keys.up = true; updateKeyJoy(); }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') { keys.down = true; updateKeyJoy(); }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keys.left = true; updateKeyJoy(); }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') { keys.right = true; updateKeyJoy(); }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') { keys.up = false; updateKeyJoy(); }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') { keys.down = false; updateKeyJoy(); }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keys.left = false; updateKeyJoy(); }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') { keys.right = false; updateKeyJoy(); }
  });

  function handleEvents(events, snap) {
    for (const ev of events) {
      switch (ev.kind) {
        case EVT.BOAT_SAIL: {
          ui.showBoatTransition(ev.arg1);
          sound.playSplash();
          const destNames = ['Sunny Isle', 'Happy Animal Farm', 'Jungle Island', 'Dino Volcano Island'];
          sound.speak(`All aboard! Sailing to ${destNames[ev.arg1] || 'Sunny Isle'}!`);
          break;
        }
        case EVT.ZONE_ENTER: {
          if (ev.arg1 === ZONE.FARM) {
            ui.showToast('🥕 FARM!', 1200);
            sound.speak('Farm');
          } else if (ev.arg1 === ZONE.FISH) {
            ui.showToast('🐟 FISH!', 1200);
            sound.speak('Fish');
          } else if (ev.arg1 === ZONE.BUILD) {
            const bpName = BLUEPRINT_NAMES[snap.blueprintIdx] || 'HOUSE';
            ui.showToast(`🧱 ${bpName}!`, 1300);
            sound.speak(`Build a ${bpName.toLowerCase()}`);
          } else if (ev.arg1 === ZONE.HOME) {
            ui.showToast('🏡 HOME!', 1300);
            sound.speak('Home!');
          } else if (ev.arg1 === ZONE.PAINT) {
            const targetName = PAINT_NAMES[snap.paintTarget + 3] || 'ORANGE';
            ui.showToast(`🎨 MIX ${targetName}!`, 1500);
            sound.speak(`Let us mix ${targetName.toLowerCase()}!`);
          } else if (ev.arg1 === ZONE.COUNTING) {
            const sp = FARM_SPECIES[snap.countSpecies] || FARM_SPECIES[0];
            ui.showToast(`🔢 COUNT ${sp.plural}!`, 1600);
            sound.speak(`Let us count the ${sp.plural.toLowerCase()}!`);
          } else if (ev.arg1 >= ZONE.PASTURE_COW && ev.arg1 <= ZONE.PASTURE_HORSE) {
            const sp = FARM_SPECIES[ev.arg1 - ZONE.PASTURE_COW];
            ui.showToast(`${sp.emoji} ${sp.plural}!`, 1300);
            sound.speak(`${sp.plural.toLowerCase()}!`);
          } else if (ev.arg1 === ZONE.WOOD) {
            ui.showToast('🪵 COLLECT WOOD!', 1400);
            sound.speak('Let us collect firewood for the campfire!');
          } else if (ev.arg1 === ZONE.BIRDS) {
            ui.showToast('🦜 JUNGLE BIRDS!', 1400);
            sound.speak('Look at the colorful jungle bird! Which bird is it?');
          } else if (ev.arg1 === ZONE.TENT) {
            ui.showToast('⛺ BUILD A TENT!', 1400);
            sound.speak('Let us help build a cozy jungle tent!');
          } else if (ev.arg1 === ZONE.VOLCANO) {
            ui.showToast('🌋 COOL THE VOLCANO!', 1500);
            sound.speak('Let us help the dinosaurs cool the volcano!');
          }
          break;
        }
        case EVT.NPC_HELLO: {
          if (ev.arg1 >= 300) {
            const dIdx = ev.arg1 - 300;
            const dino = DINO_NPCS[dIdx] || DINO_NPCS[0];
            const live = snap.dinoNpcs[dIdx];
            const text = dino.phrases[ev.arg2 % dino.phrases.length];
            sound.playPop();
            if (live) world.spawnBurst(live.x, 2.5, live.z, 0x38d9a9, 16);
            ui.showDialogue(dino, text, 4200);
            sound.speak(text);
          } else if (ev.arg1 >= 200) {
            const jIdx = ev.arg1 - 200;
            const npc = JUNGLE_NPCS[jIdx] || JUNGLE_NPCS[0];
            const live = snap.jungleNpcs[jIdx];
            const text = npc.phrases[ev.arg2 % npc.phrases.length];
            sound.playPop();
            if (live) world.spawnBurst(live.x, 2.0, live.z, 0x51cf66, 14);
            ui.showDialogue(npc, text, 4000);
            sound.speak(text);
          } else if (ev.arg1 >= 100) {
            const fIdx = ev.arg1 - 100;
            const npc = FARM_NPCS[fIdx] || FARM_NPCS[0];
            const live = snap.farmNpcs[fIdx];
            const text = npc.phrases[ev.arg2 % npc.phrases.length];
            sound.playPop();
            if (live) world.spawnBurst(live.x, 2.0, live.z, 0xff85a1, 14);
            ui.showDialogue(npc, text, 4000);
            sound.speak(text);
          } else {
            const npc = NPCS[ev.arg1] || NPCS[0];
            const live = snap.npcs[npc.id];
            const text = npc.phrases[ev.arg2 % npc.phrases.length];
            sound.playPop();
            if (live) world.spawnBurst(live.x, 2.0, live.z, 0xff85a1, 14);
            ui.showDialogue(npc, text, 4000);
            sound.speak(text);
          }
          break;
        }
        case EVT.ANIMAL_PET: {
          const sp = FARM_SPECIES[ev.arg1] || FARM_SPECIES[0];
          sound.playPop();
          world.spawnBurst(sp.x, 1.8, sp.z, 0xff85a1, 16);
          ui.showDialogue({ emoji: sp.emoji, name: sp.name }, sp.sound, 2600);
          sound.speak(sp.sound);
          break;
        }
        case EVT.ANIMAL_FEED: {
          const sp = FARM_SPECIES[ev.arg1] || FARM_SPECIES[0];
          const fedCount = ev.arg2;
          sound.playPlant();
          world.spawnBurst(sp.x, 1.8, sp.z, 0x51cf66, 18);
          const msg =
            fedCount >= 2
              ? `${sp.feedText} Now tap Baby ${sp.baby}!`
              : `${sp.feedText} Feed one more!`;
          ui.showDialogue({ emoji: sp.emoji, name: sp.name }, msg, 3000);
          sound.speak(msg);
          break;
        }
        case EVT.ANIMAL_BREED: {
          const sp = FARM_SPECIES[ev.arg1] || FARM_SPECIES[0];
          const total = ev.arg2;
          sound.playFanfare();
          world.spawnBurst(sp.x, 2.2, sp.z, 'confetti', 32);
          const msg = `Yay! A cute baby ${sp.baby.toLowerCase()} is born! Now we have ${total} ${sp.plural.toLowerCase()}!`;
          ui.showDialogue({ emoji: sp.emoji, name: `BABY ${sp.baby}!` }, msg, 3800);
          sound.speak(msg);
          break;
        }
        case EVT.COUNT_OK: {
          const sp = FARM_SPECIES[ev.arg1] || FARM_SPECIES[0];
          const num = ev.arg2;
          sound.playPop();
          world.spawnBurst(sp.x, 2.0, sp.z, 0xffd43b, 22);
          const msg = `Yes! ${COUNT_WORDS[num] || num} ${sp.plural.toLowerCase()}! Great counting!`;
          ui.showToast(`🎉 ${num} ${sp.emoji} ${sp.plural}!`, 1900);
          sound.speak(msg);
          break;
        }
        case EVT.COUNT_TRY: {
          const sp = FARM_SPECIES[ev.arg1] || FARM_SPECIES[0];
          sound.playGentleBoing();
          const msg = `Almost! Look at the golden rings and count the ${sp.plural.toLowerCase()} again!`;
          ui.showDialogue(FARM_NPCS[0], msg, 2800);
          sound.speak(msg);
          break;
        }
        case EVT.PLANT: {
          const [px, pz] = PLOT_COORDS[ev.arg1] || [snap.px, snap.pz];
          sound.playPlant();
          world.spawnBurst(px, 0.6, pz, 0xf4d35e, 10);
          ui.showToast('🌱 PLANT!', 1100);
          sound.speak('Plant');
          break;
        }
        case EVT.WATER: {
          const [px, pz] = PLOT_COORDS[ev.arg1] || [snap.px, snap.pz];
          sound.playWater();
          world.spawnBurst(px, 0.9, pz, 0x4dabf7, 14);
          ui.showToast('💧 WATER!', 1100);
          sound.speak('Water');
          break;
        }
        case EVT.CROP_READY: {
          const [px, pz] = PLOT_COORDS[ev.arg1] || [snap.px, snap.pz];
          sound.playPop();
          world.spawnBurst(px, 0.8, pz, 0x69f0ae, 12);
          break;
        }
        case EVT.HARVEST: {
          const cropName = CROP_NAMES[ev.arg1] || 'CROP';
          const count = ev.arg2;
          sound.playPop();
          world.spawnBurst(snap.px, 1.4, snap.pz, 0xffd43b, 16);
          ui.showToast(`✨ ${count}! ${cropName}!`, 1600);
          sound.speak(`${COUNT_WORDS[count] || count}! ${cropName.toLowerCase()}!`);
          break;
        }
        case EVT.FISH_CAST: {
          sound.playTap();
          setTimeout(() => {
            sound.playSplash();
            world.spawnBurst(29.0, 0.1, 16.0, 0xffffff, 14);
          }, 420);
          ui.showToast('🎣 CAST!', 1100);
          sound.speak('Cast!');
          break;
        }
        case EVT.FISH_BITE: {
          sound.playBite();
          world.spawnBurst(29.0, 0.2, 16.0, COLOR_HEX[ev.arg1] || 0xffffff, 12);
          ui.showToast('🐟 CATCH!', 1400);
          sound.speak('Catch!');
          break;
        }
        case EVT.FISH_CATCH: {
          const colorName = COLOR_NAMES[ev.arg1] || 'FISH';
          const count = ev.arg2;
          sound.playPop();
          world.spawnBurst(29.0, 1.0, 16.0, COLOR_HEX[ev.arg1] || 0xffd43b, 18);
          ui.showToast(`🐟 ${count}! ${colorName} FISH!`, 1700);
          sound.speak(`${COUNT_WORDS[count] || count}! ${colorName.toLowerCase()} fish!`);
          break;
        }
        case EVT.BUILD_PLACE: {
          const shapeName = SHAPE_NAMES[ev.arg1] || 'BLOCK';
          const colorName = COLOR_NAMES[ev.arg2] || '';
          sound.playBuildSnap();
          world.spawnBurst(14.5, 1.8, -12.0, COLOR_HEX[ev.arg2] || 0xffd43b, 16);
          ui.showToast(`✨ ${colorName} ${shapeName}!`, 1500);
          sound.speak(`${colorName.toLowerCase()} ${shapeName.toLowerCase()}!`);
          break;
        }
        case EVT.BUILD_WRONG: {
          const shapeName = SHAPE_NAMES[ev.arg1] || 'BLOCK';
          const colorName = COLOR_NAMES[ev.arg2] || '';
          sound.playGentleBoing();
          ui.triggerBuildHint();
          ui.showToast(`👀 ${colorName} ${shapeName}?`, 1400);
          sound.speak(`Find ${colorName.toLowerCase()} ${shapeName.toLowerCase()}`);
          break;
        }
        case EVT.PAINT_POUR: {
          const cName = PAINT_NAMES[ev.arg1] || 'COLOR';
          sound.playWater();
          world.spawnBurst(1.5, 1.4, 20.8, PAINT_HEX[ev.arg1] || 0xffffff, 14);
          ui.showToast(`🎨 ${cName}! + 1 MORE!`, 1500);
          sound.speak(`${cName.toLowerCase()}! Now pick one more color!`);
          break;
        }
        case EVT.PAINT_MIX_OK: {
          const mixedName = PAINT_NAMES[ev.arg1] || 'COLOR';
          const count = ev.arg2;
          sound.playPop();
          world.spawnBurst(1.5, 1.7, 20.8, PAINT_HEX[ev.arg1] || 0xffd43b, 24);
          ui.showToast(`🌈 ${count}! YOU MADE ${mixedName}!`, 2100);
          sound.speak(`Yay! You made ${mixedName.toLowerCase()}!`);
          break;
        }
        case EVT.PAINT_MIX_TRY: {
          const mixedName = PAINT_NAMES[ev.arg1] || 'COLOR';
          const targetName = PAINT_NAMES[ev.arg2 + 3] || 'ORANGE';
          sound.playGentleBoing();
          world.spawnBurst(1.5, 1.5, 20.8, PAINT_HEX[ev.arg1] || 0xffffff, 12);
          ui.showDialogue(
            NPCS[4],
            `Ooh, that made ${mixedName.toLowerCase()}! Let us try to make ${targetName.toLowerCase()}!`,
            3000
          );
          sound.speak(`Ooh, that made ${mixedName.toLowerCase()}! Let us try to make ${targetName.toLowerCase()}!`);
          break;
        }
        case EVT.WOOD_PICK: {
          const count = ev.arg2;
          sound.playPop();
          world.spawnBurst(-12.5, 1.3, -7.5, 0xff922b, 18);
          ui.showToast(`🪵 ${count}! FIREWOOD!`, 1600);
          sound.speak(`${COUNT_WORDS[count] || count}! Great firewood for the campfire!`);
          break;
        }
        case EVT.BIRD_OK: {
          const bird = JUNGLE_BIRDS[ev.arg1] || JUNGLE_BIRDS[0];
          sound.playPop();
          world.spawnBurst(13.5, 2.2, -7.5, 'confetti', 22);
          ui.showDialogue({ emoji: bird.emoji, name: bird.name }, bird.fun, 2800);
          sound.speak(bird.fun);
          break;
        }
        case EVT.BIRD_TRY: {
          const bird = JUNGLE_BIRDS[ev.arg1] || JUNGLE_BIRDS[0];
          sound.playGentleBoing();
          const msg = `Good try! Look closely at the bird on the perch!`;
          ui.showDialogue(JUNGLE_NPCS[2], msg, 2500);
          sound.speak(msg);
          break;
        }
        case EVT.TENT_STEP: {
          const part = TENT_PARTS[ev.arg1] || TENT_PARTS[0];
          sound.playBuildSnap();
          world.spawnBurst(-12.5, 2.0, 13.5, 0x51cf66, 20);
          ui.showDialogue({ emoji: part.emoji, name: part.name }, part.msg, 2800);
          sound.speak(part.msg);
          break;
        }
        case EVT.TENT_TRY: {
          const part = TENT_PARTS[ev.arg1] || TENT_PARTS[0];
          sound.playGentleBoing();
          ui.triggerTentHint();
          const msg = `Let us add the ${part.name.toLowerCase()} next!`;
          ui.showDialogue(JUNGLE_NPCS[0], msg, 2500);
          sound.speak(msg);
          break;
        }
        case EVT.VOLCANO_COOL: {
          const helper = VOLCANO_HELPERS[ev.arg1] || VOLCANO_HELPERS[0];
          const burstColors = [0x339af0, 0xa5f3fc, 0xe3fafc];
          sound.playWater();
          world.spawnBurst(0, 11.2, -16.5, burstColors[ev.arg1] || 0x4dabf7, 30);
          ui.showDialogue({ emoji: helper.emoji, name: helper.name }, helper.msg, 3000);
          sound.speak(helper.msg);
          break;
        }
        case EVT.VOLCANO_TRY: {
          const helper = VOLCANO_HELPERS[ev.arg1] || VOLCANO_HELPERS[0];
          sound.playGentleBoing();
          ui.triggerVolcanoHint();
          const msg = `Let us try ${helper.name.toLowerCase()} next to cool the volcano!`;
          ui.showDialogue(DINO_NPCS[0], msg, 2600);
          sound.speak(msg);
          break;
        }
        case EVT.QUEST_DONE: {
          const totalStars = ev.arg2;
          localStorage.setItem(STORAGE_KEY, String(totalStars));
          sound.playFanfare();
          world.spawnBurst(snap.px, 2.2, snap.pz, 'confetti', 36);
          if (ev.arg1 < ZONE.PASTURE_COW || ev.arg1 > ZONE.PASTURE_HORSE) {
            ui.showToast(`⭐ YAY! STAR! ⭐`, 2200);
            setTimeout(() => sound.speak('Yay! You earned a shiny star!'), 400);
          }
          break;
        }
      }
    }
  }

  let lastTime = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const events = engine.tick(dt);
    const snap = engine.getSnapshot();

    if (pendingPlotInteract >= 0 && snap.currentMap === MAP.SUNNY) {
      const [tx, tz] = PLOT_COORDS[pendingPlotInteract];
      if (Math.hypot(snap.px - tx, snap.pz - tz) < 2.5) {
        const idx = pendingPlotInteract;
        pendingPlotInteract = -1;
        engine.farmInteract(idx);
      }
    }

    if (pendingNpcInteract >= 0) {
      const liveNpc =
        pendingNpcInteract >= 300
          ? snap.dinoNpcs[pendingNpcInteract - 300]
          : pendingNpcInteract >= 200
          ? snap.jungleNpcs[pendingNpcInteract - 200]
          : pendingNpcInteract >= 100
          ? snap.farmNpcs[pendingNpcInteract - 100]
          : snap.npcs[pendingNpcInteract];
      if (liveNpc && Math.hypot(snap.px - liveNpc.x, snap.pz - liveNpc.z) < 3.8) {
        const id = pendingNpcInteract;
        pendingNpcInteract = -1;
        engine.npcInteract(id);
      }
    }

    if (events.length > 0 && started) {
      handleEvents(events, snap);
    }

    world.render(snap, dt);
    if (started) {
      ui.update(snap);
    }
  }

  requestAnimationFrame(frame);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

bootstrap().catch((err) => {
  console.error(err);
  const el = document.getElementById('start-overlay');
  if (el) {
    el.innerHTML = `<div class="start-card"><div class="start-logo">🦊</div><h1 class="start-title">SUNNY ISLE</h1><p>Please reload to play!</p></div>`;
  }
});
