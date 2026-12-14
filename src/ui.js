import {
  MAP,
  ZONE,
  PLOT_STATE,
  FISH_STATE,
  COLOR_CSS,
  SHAPE_NAMES,
  COLOR_NAMES,
  PAINT_NAMES,
  PAINT_CSS,
  NPCS,
  FARM_NPCS,
  FARM_SPECIES,
  JUNGLE_NPCS,
  JUNGLE_BIRDS,
  TENT_PARTS,
  DINO_NPCS,
  VOLCANO_HELPERS,
} from './wasmBridge.js';

function shapeSvg(shapeId, colorCss) {
  if (shapeId === 0) {
    return `<svg viewBox="0 0 64 64"><rect x="10" y="10" width="44" height="44" rx="8" fill="${colorCss}" stroke="#ffffff" stroke-width="4"/></svg>`;
  }
  if (shapeId === 1) {
    return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="${colorCss}" stroke="#ffffff" stroke-width="4"/></svg>`;
  }
  return `<svg viewBox="0 0 64 64"><polygon points="32,8 56,54 8,54" stroke-linejoin="round" fill="${colorCss}" stroke="#ffffff" stroke-width="4"/></svg>`;
}

const SUNNY_BAR = [
  { emoji: '🏡', word: 'HOME', zone: ZONE.HOME },
  { emoji: '🥕', word: 'FARM', zone: ZONE.FARM },
  { emoji: '🐟', word: 'FISH', zone: ZONE.FISH },
  { emoji: '🧱', word: 'BUILD', zone: ZONE.BUILD },
  { emoji: '🎨', word: 'MIX', zone: ZONE.PAINT },
  { emoji: '⛵', word: 'BOAT', openBoatPicker: true },
];

const FARM_BAR = [
  { emoji: '🐄', word: 'COW', zone: ZONE.PASTURE_COW },
  { emoji: '🐑', word: 'SHEEP', zone: ZONE.PASTURE_SHEEP },
  { emoji: '🐔', word: 'CHICK', zone: ZONE.PASTURE_CHICKEN },
  { emoji: '🐴', word: 'HORSE', zone: ZONE.PASTURE_HORSE },
  { emoji: '🔢', word: 'COUNT', zone: ZONE.COUNTING },
  { emoji: '⛵', word: 'BOAT', openBoatPicker: true },
];

const JUNGLE_BAR = [
  { emoji: '🪵', word: 'WOOD', zone: ZONE.WOOD },
  { emoji: '🦜', word: 'BIRDS', zone: ZONE.BIRDS },
  { emoji: '⛺', word: 'TENT', zone: ZONE.TENT },
  { emoji: '⛵', word: 'BOAT', openBoatPicker: true },
];

const VOLCANO_BAR = [
  { emoji: '🌋', word: 'VOLCANO', zone: ZONE.VOLCANO },
  { emoji: '⛵', word: 'BOAT', openBoatPicker: true },
];

export class GameUI {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.startOverlay = document.getElementById('start-overlay');
    this.playBtn = document.getElementById('play-btn');
    this.hudTop = document.getElementById('hud-top');
    this.starCount = document.getElementById('star-count');
    this.zoneBar = document.getElementById('zone-bar');
    this.toastBanner = document.getElementById('toast-banner');
    this.npcDialogue = document.getElementById('npc-dialogue');
    this.npcDialogueAvatar = document.getElementById('npc-dialogue-avatar');
    this.npcDialogueName = document.getElementById('npc-dialogue-name');
    this.npcDialogueText = document.getElementById('npc-dialogue-text');
    this.boatOverlay = document.getElementById('boat-overlay');
    this.boatLabel = document.getElementById('boat-label');
    this.actionDock = document.getElementById('action-dock');
    this.joyToggle = document.getElementById('joy-toggle');
    this.muteBtn = document.getElementById('mute-btn');
    this.joystickZone = document.getElementById('joystick-zone');
    this.joystickBase = document.getElementById('joystick-base');
    this.joystickKnob = document.getElementById('joystick-knob');

    this.toastTimer = null;
    this.dialogueTimer = null;
    this.lastDockKey = '';
    this.renderedBarMap = -1;
    this.hintWrongShape = false;
    this.hintWrongTent = false;
    this.hintWrongVolcano = false;
    this.boatPickerOpen = false;
    this.joystickEnabled = false;
    this.joyPointerId = null;

    this.bindEvents();
    this.renderZoneBar(MAP.SUNNY);
  }

  renderZoneBar(mapId) {
    if (this.renderedBarMap === mapId) return;
    this.renderedBarMap = mapId;
    const items =
      mapId === MAP.SUNNY
        ? SUNNY_BAR
        : mapId === MAP.FARM_ISLE
        ? FARM_BAR
        : mapId === MAP.JUNGLE
        ? JUNGLE_BAR
        : VOLCANO_BAR;
    this.zoneBar.innerHTML = items
      .map(
        (it, idx) => `
      <button class="zone-btn" data-idx="${idx}" data-zone="${it.zone || 0}" aria-label="${it.word}">
        <span class="zone-emoji">${it.emoji}</span>
        <span class="zone-word">${it.word}</span>
      </button>`
      )
      .join('');

    this.zoneBar.querySelectorAll('.zone-btn').forEach((btn, idx) => {
      const it = items[idx];
      btn.addEventListener('click', () => {
        if (it.openBoatPicker) {
          this.boatPickerOpen = !this.boatPickerOpen;
          this.lastDockKey = '';
        } else {
          this.boatPickerOpen = false;
          this.callbacks.onWalkToZone(it.zone);
        }
      });
    });
  }

  bindEvents() {
    this.playBtn.addEventListener('click', () => {
      this.startOverlay.classList.add('hidden');
      this.hudTop.classList.remove('hidden');
      this.callbacks.onStart();
    });

    this.npcDialogue.addEventListener('click', (e) => {
      e.stopPropagation();
      this.npcDialogue.classList.add('hidden');
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.muteBtn.textContent = muted ? '🔇' : '🔊';
    });

    this.joyToggle.addEventListener('click', () => {
      this.joystickEnabled = !this.joystickEnabled;
      this.joystickZone.classList.toggle('hidden', !this.joystickEnabled);
      this.joyToggle.classList.toggle('on', this.joystickEnabled);
      if (!this.joystickEnabled) {
        this.callbacks.onJoystick(0, 0);
      }
    });

    const maxR = 42;
    const updateJoy = (clientX, clientY) => {
      const rect = this.joystickBase.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      this.joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.callbacks.onJoystick(dx / maxR, dy / maxR);
    };

    const resetJoy = () => {
      this.joyPointerId = null;
      this.joystickKnob.style.transform = 'translate(0px, 0px)';
      this.callbacks.onJoystick(0, 0);
    };

    this.joystickBase.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.joyPointerId = e.pointerId;
      this.joystickBase.setPointerCapture(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    this.joystickBase.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.stopPropagation();
      updateJoy(e.clientX, e.clientY);
    });
    this.joystickBase.addEventListener('pointerup', (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.stopPropagation();
      resetJoy();
    });
    this.joystickBase.addEventListener('pointercancel', resetJoy);
  }

  showToast(text, durationMs = 1700) {
    this.npcDialogue.classList.add('hidden');
    this.toastBanner.textContent = text;
    this.toastBanner.classList.remove('hidden');
    this.toastBanner.style.animation = 'none';
    void this.toastBanner.offsetWidth;
    this.toastBanner.style.animation = '';

    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastBanner.classList.add('hidden');
    }, durationMs);
  }

  showDialogue(npc, text, durationMs = 3800) {
    this.toastBanner.classList.add('hidden');
    if (npc.iconHtml) {
      this.npcDialogueAvatar.innerHTML = npc.iconHtml;
    } else {
      this.npcDialogueAvatar.textContent = npc.emoji;
    }
    this.npcDialogueName.textContent = npc.name;
    this.npcDialogueText.textContent = text;
    this.npcDialogue.classList.remove('hidden');
    this.npcDialogue.style.animation = 'none';
    void this.npcDialogue.offsetWidth;
    this.npcDialogue.style.animation = '';

    clearTimeout(this.dialogueTimer);
    this.dialogueTimer = setTimeout(() => {
      this.npcDialogue.classList.add('hidden');
    }, durationMs);
  }

  showBoatTransition(targetMap) {
    this.boatPickerOpen = false;
    this.toastBanner.classList.add('hidden');
    this.npcDialogue.classList.add('hidden');
    const names = ['SUNNY ISLE', 'ANIMAL FARM', 'JUNGLE ISLAND', 'DINO VOLCANO'];
    this.boatLabel.textContent = `SAILING TO ${names[targetMap] || 'SUNNY ISLE'}!`;
    this.boatOverlay.classList.remove('hidden');
  }

  openBoatPicker() {
    this.boatPickerOpen = true;
    this.lastDockKey = '';
  }

  triggerBuildHint() {
    this.hintWrongShape = true;
    this.lastDockKey = '';
  }

  triggerTentHint() {
    this.hintWrongTent = true;
    this.lastDockKey = '';
  }

  triggerVolcanoHint() {
    this.hintWrongVolcano = true;
    this.lastDockKey = '';
  }

  update(snap) {
    this.starCount.textContent = String(snap.stars);
    this.renderZoneBar(snap.currentMap);

    // Show non-blocking floating sailing pill + brief midpoint mist fade right at island swap (1.2s)
    const isSailing = snap.boatTimer > 0;
    this.boatOverlay.classList.toggle('hidden', !isSailing);
    this.boatOverlay.classList.toggle('midpoint-fade', snap.boatTimer > 1.05 && snap.boatTimer < 1.35);

    this.zoneBar.querySelectorAll('.zone-btn').forEach((btn) => {
      const z = Number(btn.dataset.zone);
      btn.classList.toggle('active', z > 0 && z === snap.activeZone);
    });

    // Resolve nearest NPC for whichever of the 4 maps is active
    const npc =
      snap.currentMap === MAP.SUNNY
        ? snap.nearestNpc >= 0
          ? NPCS[snap.nearestNpc]
          : null
        : snap.currentMap === MAP.FARM_ISLE
        ? snap.nearestFarmNpc >= 0
          ? FARM_NPCS[snap.nearestFarmNpc]
          : null
        : snap.currentMap === MAP.JUNGLE
        ? snap.nearestJungleNpc >= 0
          ? JUNGLE_NPCS[snap.nearestJungleNpc]
          : null
        : snap.nearestDino >= 0
        ? DINO_NPCS[snap.nearestDino]
        : null;

    // 4-Island Boat Destination Picker
    if ((this.boatPickerOpen || snap.activeZone === ZONE.BOAT) && snap.boatTimer <= 0) {
      const key = `boatpicker:${snap.currentMap}:${this.boatPickerOpen ? 1 : 0}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;
      this.actionDock.classList.remove('hidden');

      const dests = [
        { map: MAP.SUNNY, emoji: '🏝️', word: 'SUNNY', cls: 'blue' },
        { map: MAP.FARM_ISLE, emoji: '🐄', word: 'FARM', cls: 'orange' },
        { map: MAP.JUNGLE, emoji: '🌴', word: 'JUNGLE', cls: '' },
        { map: MAP.VOLCANO, emoji: '🌋', word: 'DINO', cls: 'orange' },
      ].filter((d) => d.map !== snap.currentMap);

      this.actionDock.innerHTML = `
        <div class="count-prompt">⛵ Where should we sail?</div>
        <div class="dock-row">
          ${dests
            .map(
              (d) => `
            <button class="choice-card-btn ${d.cls}" data-sail="${d.map}">
              <span class="choice-card-emoji">${d.emoji}</span>
              <span>${d.word}</span>
            </button>`
            )
            .join('')}
        </div>
      `;
      this.actionDock.querySelectorAll('[data-sail]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.boatPickerOpen = false;
          this.callbacks.onBoatTravel(Number(btn.dataset.sail));
        });
      });
      return;
    }

    if (snap.activeZone === ZONE.NONE && !npc) {
      if (this.lastDockKey !== 'none') {
        this.lastDockKey = 'none';
        this.actionDock.classList.add('hidden');
        this.actionDock.innerHTML = '';
      }
      return;
    }

    this.actionDock.classList.remove('hidden');

    const npcTalkId = npc ? (npc.eventId !== undefined ? npc.eventId : npc.id) : -1;
    const npcBadge = npc ? npc.iconHtml || npc.emoji : '';
    const npcPillHtml = npc
      ? `<button class="npc-hi-btn" id="npc-hi-btn">👋 HI ${npcBadge}</button>`
      : '';
    const bindNpcBtn = () => {
      const nb = document.getElementById('npc-hi-btn');
      if (nb && npc) {
        nb.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onNpcTalk(npcTalkId);
        });
      }
    };

    // Dino Volcano Island Mini-Game: Help Dinosaurs Prevent the Eruption!
    if (snap.currentMap === MAP.VOLCANO && snap.activeZone === ZONE.VOLCANO) {
      const step = snap.volcanoStep;
      const key = `volc:${step}:${snap.volcanoCalmTimer > 0 ? 1 : 0}:${this.hintWrongVolcano ? 1 : 0}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      if (snap.volcanoCalmTimer > 0 || step >= 3) {
        this.actionDock.innerHTML = `
          ${this.renderDots(3, 3)}
          <div class="big-action-btn green">🦕 VOLCANO CALM!</div>
        `;
        return;
      }

      const nextHelper = VOLCANO_HELPERS[step];
      this.actionDock.innerHTML = `
        ${this.renderDots(step, 3)}
        <div class="count-prompt">🌋 Cool Volcano! Use ${nextHelper.emoji} ${nextHelper.name}!</div>
        <div class="dock-row">
          ${VOLCANO_HELPERS.map(
            (h) => `
            <button class="choice-card-btn blue ${this.hintWrongVolcano && h.id === step ? 'hint-glow' : ''}" data-cool="${h.id}">
              <span class="choice-card-emoji">${h.emoji}</span>
              <span>${h.name}</span>
            </button>`
          ).join('')}
          ${npcPillHtml}
        </div>
      `;
      this.actionDock.querySelectorAll('[data-cool]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const hid = Number(btn.dataset.cool);
          if (hid === step) this.hintWrongVolcano = false;
          this.callbacks.onVolcanoCool(hid);
        });
      });
      bindNpcBtn();
      return;
    }

    // Jungle Island Mini-Games!
    if (snap.currentMap === MAP.JUNGLE && snap.activeZone === ZONE.WOOD) {
      const key = `jwood:${snap.woodRoundCount}:${snap.nearestLog}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      this.actionDock.innerHTML = `
        ${this.renderDots(snap.woodRoundCount, 3)}
        <div class="dock-row">
          <button class="big-action-btn orange pulse" id="wood-btn">🪵 PICK WOOD!</button>
          ${npcPillHtml}
        </div>
      `;
      document.getElementById('wood-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onJungleWood(snap.nearestLog);
      });
      bindNpcBtn();
      return;
    }

    if (snap.currentMap === MAP.JUNGLE && snap.activeZone === ZONE.BIRDS) {
      const target = snap.birdTarget;
      const key = `jbirds:${target}:${snap.birdRoundCount}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      // 3 distinct bird choices (always includes exact target!)
      const opts = [
        JUNGLE_BIRDS[target],
        JUNGLE_BIRDS[(target + 1) % 4],
        JUNGLE_BIRDS[(target + 2) % 4],
      ];
      const shift = (target + snap.birdRoundCount) % 3;
      const ordered = [opts[shift], opts[(shift + 1) % 3], opts[(shift + 2) % 3]];

      this.actionDock.innerHTML = `
        ${this.renderDots(snap.birdRoundCount, 3)}
        <div class="count-prompt">🦜 Which jungle bird is this?</div>
        <div class="dock-row">
          ${ordered
            .map(
              (b) => `
            <button class="choice-card-btn blue" data-bird="${b.id}">
              <span class="choice-card-emoji">${b.emoji}</span>
              <span>${b.name}</span>
            </button>`
            )
            .join('')}
          ${npcPillHtml}
        </div>
      `;
      this.actionDock.querySelectorAll('[data-bird]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onJungleBird(Number(btn.dataset.bird));
        });
      });
      bindNpcBtn();
      return;
    }

    if (snap.currentMap === MAP.JUNGLE && snap.activeZone === ZONE.TENT) {
      const step = snap.tentStep;
      const key = `jtent:${step}:${snap.tentCompleteTimer > 0 ? 1 : 0}:${this.hintWrongTent ? 1 : 0}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      if (snap.tentCompleteTimer > 0 || step >= 4) {
        this.actionDock.innerHTML = `
          ${this.renderDots(4, 4)}
          <div class="big-action-btn green">⛺ COZY TENT!</div>
        `;
        return;
      }

      const nextPart = TENT_PARTS[step];
      const opts = [
        TENT_PARTS[step],
        TENT_PARTS[(step + 1) % 4],
        TENT_PARTS[(step + 2) % 4],
      ];
      const shift = step % 3;
      const ordered = [opts[shift], opts[(shift + 1) % 3], opts[(shift + 2) % 3]];

      this.actionDock.innerHTML = `
        ${this.renderDots(step, 4)}
        <div class="count-prompt">⛺ Add ${nextPart.emoji} ${nextPart.name}!</div>
        <div class="dock-row">
          ${ordered
            .map(
              (p) => `
            <button class="choice-card-btn ${this.hintWrongTent && p.id === step ? 'hint-glow' : ''}" data-part="${p.id}">
              <span class="choice-card-emoji">${p.emoji}</span>
              <span>${p.name}</span>
            </button>`
            )
            .join('')}
          ${npcPillHtml}
        </div>
      `;
      this.actionDock.querySelectorAll('[data-part]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const pid = Number(btn.dataset.part);
          if (pid === step) this.hintWrongTent = false;
          this.callbacks.onJungleTent(pid);
        });
      });
      bindNpcBtn();
      return;
    }

    // Animal Farm Island: Pastures (Cow, Sheep, Chicken, Horse)
    if (snap.currentMap === MAP.FARM_ISLE && snap.activePasture >= 0) {
      const s = snap.activePasture;
      const sp = FARM_SPECIES[s];
      const count = snap.speciesCounts[s];
      const fed = snap.speciesFed[s];
      const canBreed = fed >= 2 && count < 5;
      const key = `pasture:${s}:${count}:${fed}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      this.actionDock.innerHTML = `
        <div class="pasture-badge">
          <span>${sp.emoji} ${sp.plural}: ${count}</span>
          <span>${'❤️'.repeat(fed)}${'🤍'.repeat(Math.max(0, 2 - fed))}</span>
        </div>
        <div class="dock-row">
          <button class="big-action-btn pink" id="pet-btn">❤️ PET</button>
          <button class="big-action-btn green" id="feed-btn">${sp.foodEmoji} FEED</button>
          ${
            canBreed
              ? `<button class="big-action-btn orange pulse" id="breed-btn">💕 BABY ${sp.baby}!</button>`
              : ''
          }
          ${npcPillHtml}
        </div>
      `;
      document.getElementById('pet-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onAnimalPet(s);
      });
      document.getElementById('feed-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onAnimalFeed(s);
      });
      document.getElementById('breed-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onAnimalBreed(s);
      });
      bindNpcBtn();
      return;
    }

    // Animal Farm Island: Counting Mini-Game!
    if (snap.currentMap === MAP.FARM_ISLE && snap.activeZone === ZONE.COUNTING) {
      const sp = FARM_SPECIES[snap.countSpecies] || FARM_SPECIES[0];
      const target = snap.countTargetNum;
      const key = `count:${snap.countSpecies}:${target}:${snap.countRound}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      // Build 3 clean number choices around the live count (always includes exact target!)
      let choices = [target - 1, target, target + 1];
      if (target <= 1) choices = [1, 2, 3];
      else if (target >= 5) choices = [3, 4, 5];

      this.actionDock.innerHTML = `
        ${this.renderDots(snap.countRound, 3)}
        <div class="count-prompt">🔢 How many ${sp.emoji} ${sp.plural}?</div>
        <div class="dock-row">
          <div class="num-row">
            ${choices
              .map(
                (n) =>
                  `<button class="num-btn" data-num="${n}" aria-label="${n}">${n}</button>`
              )
              .join('')}
          </div>
          ${npcPillHtml}
        </div>
      `;
      this.actionDock.querySelectorAll('.num-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onCountAnswer(Number(btn.dataset.num));
        });
      });
      bindNpcBtn();
      return;
    }

    // Home or Wandering NPC Greeting on either island
    if (snap.activeZone === ZONE.HOME || (snap.activeZone === ZONE.NONE && npc)) {
      const key = `npc:${snap.currentMap}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      const who = npc || NPCS[0];
      const tid = who.eventId !== undefined ? who.eventId : who.id;
      const badge = who.iconHtml || who.emoji;
      this.actionDock.innerHTML = `
        <button class="big-action-btn pink pulse" id="npc-hi-btn">👋 HI ${badge} ${who.name}!</button>
      `;
      document.getElementById('npc-hi-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onNpcTalk(tid);
      });
      return;
    }

    // Sunny Isle: Crop Farm
    if (snap.activeZone === ZONE.FARM) {
      const plotIdx = snap.nearestPlot >= 0 ? snap.nearestPlot : 0;
      const plot = snap.plots[plotIdx];
      const key = `farm:${plotIdx}:${plot.state}:${snap.farmRoundCount}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      let label = '🌱 PLANT';
      let colorClass = 'green';
      let pulse = '';
      if (plot.state === PLOT_STATE.SEEDED) {
        label = '💧 WATER';
        colorClass = 'blue';
      } else if (plot.state === PLOT_STATE.WATERED) {
        label = '☀️ GROWING...';
        colorClass = 'orange';
      } else if (plot.state === PLOT_STATE.READY) {
        label = '🧺 PICK!';
        colorClass = 'orange';
        pulse = 'pulse';
      }

      this.actionDock.innerHTML = `
        ${this.renderDots(snap.farmRoundCount, 3)}
        <div class="dock-row">
          <button class="big-action-btn ${colorClass} ${pulse}" id="farm-btn">${label}</button>
          ${npcPillHtml}
        </div>
      `;
      const btn = document.getElementById('farm-btn');
      if (btn && plot.state !== PLOT_STATE.WATERED) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onFarmAction(snap.nearestPlot);
        });
      }
      bindNpcBtn();
    } else if (snap.activeZone === ZONE.FISH) {
      const key = `fish:${snap.fishState}:${snap.fishRoundCount}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      let label = '🎣 CAST';
      let colorClass = 'blue';
      let pulse = '';
      if (snap.fishState === FISH_STATE.WAITING) {
        label = '🌊 WAIT...';
      } else if (snap.fishState === FISH_STATE.BITE) {
        label = '🐟 CATCH!';
        colorClass = 'orange';
        pulse = 'pulse';
      } else if (snap.fishState === FISH_STATE.CAUGHT) {
        label = '🎉 YAY!';
        colorClass = 'green';
      }

      this.actionDock.innerHTML = `
        ${this.renderDots(snap.fishRoundCount, 3)}
        <div class="dock-row">
          <button class="big-action-btn ${colorClass} ${pulse}" id="fish-btn">${label}</button>
          ${npcPillHtml}
        </div>
      `;
      document.getElementById('fish-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onFishAction();
      });
      bindNpcBtn();
    } else if (snap.activeZone === ZONE.BUILD) {
      const key = `build:${snap.blueprintIdx}:${snap.buildStep}:${snap.buildCompleteTimer > 0 ? 1 : 0}:${this.hintWrongShape ? 1 : 0}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      if (snap.buildCompleteTimer > 0) {
        this.actionDock.innerHTML = `
          ${this.renderDots(4, 4)}
          <div class="big-action-btn green">🎉 GREAT!</div>
        `;
        return;
      }

      const targetShape = snap.nextBuildShape;
      const targetColor = snap.nextBuildColor;
      const options = [
        { shape: targetShape, color: targetColor, isMatch: true },
        { shape: (targetShape + 1) % 3, color: (targetColor + 1) % 4, isMatch: false },
        { shape: (targetShape + 2) % 3, color: (targetColor + 2) % 4, isMatch: false },
      ];
      const shift = (snap.blueprintIdx * 2 + snap.buildStep) % 3;
      const ordered = [options[shift], options[(shift + 1) % 3], options[(shift + 2) % 3]];

      this.actionDock.innerHTML = `
        ${this.renderDots(snap.buildStep, 4)}
        <div class="dock-row">
          <div class="shape-row">
            ${ordered
              .map(
                (o, i) => `
              <button
                class="shape-btn ${this.hintWrongShape && o.isMatch ? 'hint-glow' : ''}"
                data-idx="${i}"
                aria-label="${COLOR_NAMES[o.color]} ${SHAPE_NAMES[o.shape]}"
              >
                ${shapeSvg(o.shape, COLOR_CSS[o.color])}
              </button>`
              )
              .join('')}
          </div>
          ${npcPillHtml}
        </div>
      `;
      this.actionDock.querySelectorAll('.shape-btn').forEach((btn, i) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const opt = ordered[i];
          if (opt.isMatch) this.hintWrongShape = false;
          this.callbacks.onBuildPlace(opt.shape, opt.color);
        });
      });
      bindNpcBtn();
    } else if (snap.activeZone === ZONE.PAINT) {
      const targetColorIdx = snap.paintTarget + 3;
      const key = `paint:${snap.paintTarget}:${snap.paintSlot1}:${snap.paintSlot2}:${snap.paintResult}:${snap.paintRoundCount}:${npcTalkId}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      const s1Style =
        snap.paintSlot1 >= 0 ? `style="background:${PAINT_CSS[snap.paintSlot1]};color:#fff"` : '';
      const s2Style =
        snap.paintSlot2 >= 0 ? `style="background:${PAINT_CSS[snap.paintSlot2]};color:#fff"` : '';

      this.actionDock.innerHTML = `
        ${this.renderDots(snap.paintRoundCount, 3)}
        <div class="mix-formula">
          <span class="mix-swatch" ${s1Style}>${snap.paintSlot1 >= 0 ? '' : '?'}</span>
          <span>+</span>
          <span class="mix-swatch" ${s2Style}>${snap.paintSlot2 >= 0 ? '' : '?'}</span>
          <span>=</span>
          <span class="mix-target-pill" style="background:${PAINT_CSS[targetColorIdx]}">
            🎨 ${PAINT_NAMES[targetColorIdx]}
          </span>
        </div>
        <div class="dock-row">
          <div class="paint-row">
            <button class="paint-btn" data-color="0" style="background:${PAINT_CSS[0]}" aria-label="Red Paint">
              <span class="paint-drop">🔴</span>
              <span>RED</span>
            </button>
            <button class="paint-btn" data-color="1" style="background:${PAINT_CSS[1]};color:#5c4400;text-shadow:none" aria-label="Yellow Paint">
              <span class="paint-drop">🟡</span>
              <span>YELLOW</span>
            </button>
            <button class="paint-btn" data-color="2" style="background:${PAINT_CSS[2]}" aria-label="Blue Paint">
              <span class="paint-drop">🔵</span>
              <span>BLUE</span>
            </button>
          </div>
          ${npcPillHtml}
        </div>
      `;
      this.actionDock.querySelectorAll('.paint-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onPaintAdd(Number(btn.dataset.color));
        });
      });
      bindNpcBtn();
    }
  }

  renderDots(filled, total) {
    let html = '<div class="progress-dots">';
    for (let i = 0; i < total; i++) {
      html += `<span class="p-dot ${i < filled ? 'filled' : ''}"></span>`;
    }
    html += '</div>';
    return html;
  }
}
