export class SoundEffects {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freqStart, freqEnd, duration, type = 'square', gainPeak = 0.06, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump(isDoubleJump = false) {
    if (isDoubleJump) {
      this.playTone(360, 720, 0.13, 'triangle', 0.07);
    } else {
      this.playTone(240, 480, 0.11, 'square', 0.05);
    }
  }

  spring() {
    this.playTone(280, 920, 0.22, 'sine', 0.09);
    this.playTone(420, 1080, 0.18, 'triangle', 0.05, 0.04);
  }

  star() {
    this.playTone(660, 880, 0.09, 'sine', 0.07, 0);
    this.playTone(990, 1320, 0.13, 'sine', 0.07, 0.06);
  }

  checkpoint() {
    this.playTone(523.25, 523.25, 0.09, 'triangle', 0.07, 0);
    this.playTone(659.25, 659.25, 0.09, 'triangle', 0.07, 0.08);
    this.playTone(783.99, 1046.5, 0.18, 'triangle', 0.08, 0.16);
  }

  quizCorrect() {
    this.playTone(587.33, 587.33, 0.08, 'sine', 0.08, 0);
    this.playTone(880, 1174.66, 0.2, 'sine', 0.08, 0.08);
  }

  quizWrong() {
    this.playTone(260, 145, 0.22, 'sawtooth', 0.05, 0);
  }
}
