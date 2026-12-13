// Procedural Web Audio SFX + Friendly Web Speech API voice cues (100% offline!)

class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.voiceEnabled = true;
    this.preferredVoice = null;
    this.initVoices();
  }

  initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      this.preferredVoice =
        voices.find((v) => /en[-_]US/i.test(v.lang) && /Samantha|Google US English|Alex|Karen/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        voices[0];
    };
    pick();
    window.speechSynthesis.onvoiceschanged = pick;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return this.muted;
  }

  speak(text) {
    if (this.muted || !this.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      if (this.preferredVoice) utter.voice = this.preferredVoice;
      utter.lang = 'en-US';
      utter.rate = 0.95; // Clear & gentle for 3-5 year olds
      utter.pitch = 1.18; // Warm, playful tone
      utter.volume = 0.95;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech errors on restricted devices
    }
  }

  tone(freq, duration = 0.14, type = 'sine', vol = 0.18, slideTo = null, delay = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this.tone(520, 0.07, 'sine', 0.12, 680);
  }

  playPlant() {
    this.tone(330, 0.1, 'triangle', 0.18, 440);
    this.tone(440, 0.12, 'sine', 0.16, 580, 0.07);
  }

  playWater() {
    this.tone(420, 0.09, 'sine', 0.14, 620, 0.0);
    this.tone(520, 0.09, 'sine', 0.14, 760, 0.07);
    this.tone(640, 0.12, 'sine', 0.14, 920, 0.14);
  }

  playPop() {
    this.tone(392, 0.09, 'sine', 0.18, 784);
    this.tone(587, 0.12, 'triangle', 0.14, 880, 0.06);
  }

  playSplash() {
    this.tone(240, 0.14, 'sine', 0.18, 120);
    this.tone(480, 0.12, 'triangle', 0.14, 280, 0.05);
    this.tone(660, 0.1, 'sine', 0.12, 880, 0.1);
  }

  playBite() {
    this.tone(660, 0.08, 'triangle', 0.2, 880, 0.0);
    this.tone(880, 0.12, 'triangle', 0.22, 1046, 0.09);
  }

  playBuildSnap() {
    this.tone(330, 0.08, 'triangle', 0.2, 495);
    this.tone(523, 0.14, 'sine', 0.18, 659, 0.06);
  }

  playGentleBoing() {
    this.tone(260, 0.14, 'sine', 0.14, 210);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.22, 'triangle', 0.18, null, idx * 0.1);
      this.tone(n * 0.5, 0.22, 'sine', 0.1, null, idx * 0.1);
    });
  }
}

export const sound = new SoundManager();
