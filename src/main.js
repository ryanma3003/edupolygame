import './styles.css';
import {
  WasmEngine,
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
} from './wasmBridge.js';
import { WorldScene } from './scene/WorldScene.js';
import { GameUI } from './ui.js';
import { sound } from './audio.js';

const STORAGE_KEY = 'sunny_isle_stars_v1';
const COUNT_WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR'];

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
    onToggleMute() {
      return sound.toggleMute();
    },
    onJoystick(x, z) {
      pendingPlotInteract = -1;
      pendingNpcInteract = -1;
      engine.setJoystick(x, z);
    },
    onFarmAction(plotIdx) {
      engine.farmInteract(plotIdx);
    },
    onFishAction() {
      engine.fishInteract();
    },
    onBuildPlace(shapeId, colorId) {
      engine.buildPlace(shapeId, colorId);
    },
    onPaintAdd(primaryId) {
      engine.paintAdd(primaryId);
    },
    onNpcTalk(npcId) {
      engine.npcInteract(npcId);
    },
  });

  // Tap-to-move & Tap-to-interact directly on the 3D world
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
      } else if (d.type === 'pier') {
        pendingPlotInteract = -1;
        pendingNpcInteract = -1;
        if (snap.activeZone === ZONE.FISH) {
          engine.fishInteract();
        } else {
          sound.playTap();
          engine.walkToZone(ZONE.FISH);
        }
      } else if (d.type === 'build') {
        sound.playTap();
        pendingPlotInteract = -1;
        pendingNpcInteract = -1;
        engine.walkToZone(ZONE.BUILD);
      } else if (d.type === 'paint') {
        sound.playTap();
        pendingPlotInteract = -1;
        pendingNpcInteract = -1;
        engine.walkToZone(ZONE.PAINT);
      } else if (d.type === 'paint_pot') {
        pendingPlotInteract = -1;
        pendingNpcInteract = -1;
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
          }
          break;
        }
        case EVT.NPC_HELLO: {
          const npc = NPCS[ev.arg1] || NPCS[0];
          const liveNpc = snap.npcs[npc.id];
          const text = npc.phrases[ev.arg2 % npc.phrases.length];
          sound.playPop();
          if (liveNpc) {
            world.spawnBurst(liveNpc.x, 2.0, liveNpc.z, 0xff85a1, 14);
          }
          ui.showDialogue(npc, text, 4000);
          sound.speak(text);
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
        case EVT.QUEST_DONE: {
          const totalStars = ev.arg2;
          localStorage.setItem(STORAGE_KEY, String(totalStars));
          sound.playFanfare();
          world.spawnBurst(snap.px, 2.2, snap.pz, 'confetti', 36);
          ui.showToast(`⭐ YAY! STAR! ⭐`, 2200);
          setTimeout(() => sound.speak('Yay! You earned a shiny star!'), 400);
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

    if (pendingPlotInteract >= 0) {
      const [tx, tz] = PLOT_COORDS[pendingPlotInteract];
      if (Math.hypot(snap.px - tx, snap.pz - tz) < 2.5) {
        const idx = pendingPlotInteract;
        pendingPlotInteract = -1;
        engine.farmInteract(idx);
      }
    }

    if (pendingNpcInteract >= 0) {
      const liveNpc = snap.npcs[pendingNpcInteract];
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
