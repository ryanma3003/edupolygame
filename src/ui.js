import {
  ZONE,
  PLOT_STATE,
  FISH_STATE,
  COLOR_CSS,
  SHAPE_NAMES,
  COLOR_NAMES,
  PAINT_NAMES,
  PAINT_CSS,
  NPCS,
} from './wasmBridge.js';

function shapeSvg(shapeId, colorCss) {
  if (shapeId === 0) {
    // Square
    return `<svg viewBox="0 0 64 64"><rect x="10" y="10" width="44" height="44" rx="8" fill="${colorCss}" stroke="#ffffff" stroke-width="4"/></svg>`;
  }
  if (shapeId === 1) {
    // Circle
    return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="${colorCss}" stroke="#ffffff" stroke-width="4"/></svg>`;
  }
  // Triangle
  return `<svg viewBox="0 0 64 64"><polygon points="32,8 56,54 8,54" stroke-linejoin="round" fill="${colorCss}" stroke="#ffffff" stroke-width="4"/></svg>`;
}

export class GameUI {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.startOverlay = document.getElementById('start-overlay');
    this.playBtn = document.getElementById('play-btn');
    this.hudTop = document.getElementById('hud-top');
    this.starCount = document.getElementById('star-count');
    this.toastBanner = document.getElementById('toast-banner');
    this.npcDialogue = document.getElementById('npc-dialogue');
    this.npcDialogueAvatar = document.getElementById('npc-dialogue-avatar');
    this.npcDialogueName = document.getElementById('npc-dialogue-name');
    this.npcDialogueText = document.getElementById('npc-dialogue-text');
    this.actionDock = document.getElementById('action-dock');
    this.zoneBtns = Array.from(document.querySelectorAll('.zone-btn'));
    this.joyToggle = document.getElementById('joy-toggle');
    this.muteBtn = document.getElementById('mute-btn');
    this.joystickZone = document.getElementById('joystick-zone');
    this.joystickBase = document.getElementById('joystick-base');
    this.joystickKnob = document.getElementById('joystick-knob');

    this.toastTimer = null;
    this.dialogueTimer = null;
    this.lastDockKey = '';
    this.hintWrongShape = false;
    this.joystickEnabled = false;
    this.joyPointerId = null;

    this.bindEvents();
  }

  bindEvents() {
    this.playBtn.addEventListener('click', () => {
      this.startOverlay.classList.add('hidden');
      this.hudTop.classList.remove('hidden');
      this.callbacks.onStart();
    });

    this.zoneBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const zone = Number(btn.dataset.zone);
        this.callbacks.onWalkToZone(zone);
      });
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

    // Touch / Pointer Virtual Joystick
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
    this.npcDialogueAvatar.textContent = npc.emoji;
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

  triggerBuildHint() {
    this.hintWrongShape = true;
    this.lastDockKey = ''; // Force dock refresh to highlight the matching shape
  }

  update(snap) {
    this.starCount.textContent = String(snap.stars);

    this.zoneBtns.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.zone) === snap.activeZone);
    });

    if (snap.activeZone === ZONE.NONE && snap.nearestNpc < 0) {
      if (this.lastDockKey !== 'none') {
        this.lastDockKey = 'none';
        this.actionDock.classList.add('hidden');
        this.actionDock.innerHTML = '';
      }
      return;
    }

    this.actionDock.classList.remove('hidden');

    const npc = snap.nearestNpc >= 0 ? NPCS[snap.nearestNpc] : null;
    const npcPillHtml = npc
      ? `<button class="npc-hi-btn" id="npc-hi-btn">👋 HI ${npc.emoji}</button>`
      : '';
    const bindNpcBtn = () => {
      const nb = document.getElementById('npc-hi-btn');
      if (nb && npc) {
        nb.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onNpcTalk(npc.id);
        });
      }
    };

    if (snap.activeZone === ZONE.HOME || (snap.activeZone === ZONE.NONE && npc)) {
      const key = `home:${snap.nearestNpc}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      const who = npc || NPCS[0];
      this.actionDock.innerHTML = `
        <button class="big-action-btn pink pulse" id="npc-hi-btn">👋 HI ${who.emoji} ${who.name}!</button>
      `;
      const nb = document.getElementById('npc-hi-btn');
      if (nb) {
        nb.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onNpcTalk(who.id);
        });
      }
    } else if (snap.activeZone === ZONE.FARM) {
      const plotIdx = snap.nearestPlot >= 0 ? snap.nearestPlot : 0;
      const plot = snap.plots[plotIdx];
      const key = `farm:${plotIdx}:${plot.state}:${snap.farmRoundCount}:${snap.nearestNpc}`;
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
      const key = `fish:${snap.fishState}:${snap.fishRoundCount}:${snap.nearestNpc}`;
      if (key === this.lastDockKey) return;
      this.lastDockKey = key;

      let label = '🎣 CAST';
      let colorClass = 'blue';
      let pulse = '';
      if (snap.fishState === FISH_STATE.WAITING) {
        label = '🌊 WAIT...';
        colorClass = 'blue';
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
      const btn = document.getElementById('fish-btn');
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.callbacks.onFishAction();
        });
      }
      bindNpcBtn();
    } else if (snap.activeZone === ZONE.BUILD) {
      const key = `build:${snap.blueprintIdx}:${snap.buildStep}:${snap.buildCompleteTimer > 0 ? 1 : 0}:${this.hintWrongShape ? 1 : 0}:${snap.nearestNpc}`;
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
      const ordered = [
        options[shift],
        options[(shift + 1) % 3],
        options[(shift + 2) % 3],
      ];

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
              </button>
            `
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
          if (opt.isMatch) {
            this.hintWrongShape = false;
          }
          this.callbacks.onBuildPlace(opt.shape, opt.color);
        });
      });
      bindNpcBtn();
    } else if (snap.activeZone === ZONE.PAINT) {
      const targetColorIdx = snap.paintTarget + 3; // 3=Orange, 4=Green, 5=Purple
      const key = `paint:${snap.paintTarget}:${snap.paintSlot1}:${snap.paintSlot2}:${snap.paintResult}:${snap.paintRoundCount}:${snap.nearestNpc}`;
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
