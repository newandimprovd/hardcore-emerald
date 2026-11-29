class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'square', gainVal = 0.06, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  blip() {
    this.tone(680, 0.055, 'square', 0.04);
  }

  step() {
    this.tone(180, 0.03, 'triangle', 0.025);
  }

  confirm() {
    this.tone(523.25, 0.06, 'square', 0.05, 0);
    this.tone(783.99, 0.09, 'square', 0.05, 0.05);
  }

  encounter() {
    const notes = [330, 440, 370, 494, 415, 554, 659];
    notes.forEach((n, idx) => this.tone(n, 0.065, 'square', 0.055, idx * 0.055));
  }

  hit(effectiveness = 1) {
    if (effectiveness > 1) {
      this.tone(520, 0.07, 'sawtooth', 0.07, 0);
      this.tone(780, 0.12, 'square', 0.07, 0.06);
    } else if (effectiveness < 1) {
      this.tone(220, 0.09, 'triangle', 0.05, 0);
    } else {
      this.tone(360, 0.08, 'sawtooth', 0.06, 0);
      this.tone(240, 0.08, 'square', 0.05, 0.04);
    }
  }

  heal() {
    this.tone(523.25, 0.1, 'triangle', 0.06, 0);
    this.tone(659.25, 0.1, 'triangle', 0.06, 0.1);
    this.tone(783.99, 0.1, 'triangle', 0.06, 0.2);
    this.tone(1046.5, 0.22, 'triangle', 0.07, 0.3);
  }

  catchSuccess() {
    this.tone(523.25, 0.09, 'square', 0.06, 0);
    this.tone(659.25, 0.09, 'square', 0.06, 0.1);
    this.tone(783.99, 0.12, 'square', 0.06, 0.2);
    this.tone(1046.5, 0.28, 'square', 0.07, 0.32);
  }

  faint() {
    this.tone(440, 0.12, 'sawtooth', 0.06, 0);
    this.tone(330, 0.14, 'sawtooth', 0.06, 0.11);
    this.tone(220, 0.24, 'sawtooth', 0.06, 0.23);
  }

  badge() {
    const seq = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    seq.forEach((f, i) => this.tone(f, i === seq.length - 1 ? 0.35 : 0.1, 'square', 0.06, i * 0.1));
  }
}

export const sound = new SoundEngine();
