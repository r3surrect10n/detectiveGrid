export type SoundName = 'mark_x' | 'place_token' | 'clear' | 'select' | 'verdict' | 'clue_ping';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private ambienceTimer: number | null = null;
  private ambienceStep = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(value: boolean): void {
    this.muted = value;
    if (value) this.stopAmbience();
  }

  public play(name: SoundName): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (name === 'mark_x') {
      // Muffled low woody/paper thump — approved
      this.filteredThump(ctx, 145, 78, 0.065, 0.22, 340, now);
      this.noiseBurst(ctx, 0.04, 480, 0.045, now + 0.015);
    } else if (name === 'place_token') {
      // Clean tactile wooden/brass placement tap (will polish further with curated audio in Phase 9)
      this.filteredThump(ctx, 210, 110, 0.08, 0.18, 720, now);
      this.filteredThump(ctx, 640, 480, 0.045, 0.06, 1200, now + 0.01);
    } else if (name === 'clear') {
      this.filteredThump(ctx, 180, 110, 0.05, 0.11, 380, now);
    } else if (name === 'select') {
      this.filteredThump(ctx, 250, 175, 0.038, 0.075, 620, now);
    } else if (name === 'clue_ping') {
      this.softPadTone(ctx, 329.63, 0.5, 0.045, now);
      this.softPadTone(ctx, 440.0, 0.65, 0.035, now + 0.08);
    } else if (name === 'verdict') {
      this.filteredThump(ctx, 118, 46, 0.24, 0.34, 250, now);
      this.softPadTone(ctx, 146.83, 1.4, 0.08, now + 0.05);
      this.softPadTone(ctx, 220.0, 1.4, 0.055, now + 0.09);
      this.softPadTone(ctx, 261.63, 1.5, 0.05, now + 0.14);
    }
  }

  public startAmbience(): void {
    if (this.muted || this.ambienceTimer !== null || typeof window === 'undefined') return;
    const chords = [
      [146.83, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 293.66],
      [116.54, 174.61, 220.0, 261.63],
      [110.0, 164.81, 207.65, 261.63],
    ];

    const playBar = () => {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const chord = chords[this.ambienceStep % chords.length];
      this.ambienceStep++;
      const now = ctx.currentTime + 0.04;
      chord.forEach((freq, idx) => {
        this.softPadTone(ctx, freq, 3.2, idx === 0 ? 0.028 : 0.015, now + idx * 0.09);
      });
    };

    playBar();
    this.ambienceTimer = window.setInterval(playBar, 3400);
  }

  public stopAmbience(): void {
    if (this.ambienceTimer !== null) {
      window.clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
  }

  private softPadTone(
    ctx: AudioContext,
    freq: number,
    dur: number,
    peak: number,
    start: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  private filteredThump(
    ctx: AudioContext,
    f0: number,
    f1: number,
    dur: number,
    peak: number,
    cutoff: number,
    start: number,
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, f1), start + dur);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  private noiseBurst(
    ctx: AudioContext,
    dur: number,
    cutoff: number,
    peak: number,
    start: number,
  ): void {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, start);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(start);
  }
}

export const soundEngine = new SoundEngine();

export function playSound(name: SoundName): void {
  soundEngine.play(name);
}
