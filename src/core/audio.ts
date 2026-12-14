export type SoundName = 'mark_x' | 'place_token' | 'clear' | 'select' | 'verdict' | 'clue_ping';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicVolume = 0.55;
  private sfxVolume = 0.85;
  private ambienceTimer: number | null = null;
  private ambienceRequested = false;
  private ambienceStep = 0;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.pauseAmbienceOnly();
        } else if (this.ambienceRequested && !this.muted && this.musicVolume > 0.01) {
          this.startAmbience();
        }
      });
    }
  }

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
    if (value) {
      this.pauseAmbienceOnly();
    } else if (this.ambienceRequested && this.musicVolume > 0.01) {
      this.startAmbience();
    }
  }

  public setVolumes(musicVol: number, sfxVol: number): void {
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    if (this.musicVolume <= 0.01) {
      this.pauseAmbienceOnly();
    } else if (this.ambienceRequested && !this.muted) {
      this.startAmbience();
    }
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public play(name: SoundName): void {
    if (this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const v = this.sfxVolume;

    if (name === 'mark_x') {
      this.filteredThump(ctx, 145, 78, 0.065, 0.22 * v, 340, now);
      this.noiseBurst(ctx, 0.04, 480, 0.045 * v, now + 0.015);
    } else if (name === 'place_token') {
      this.filteredThump(ctx, 210, 110, 0.08, 0.18 * v, 720, now);
      this.filteredThump(ctx, 640, 480, 0.045, 0.06 * v, 1200, now + 0.01);
    } else if (name === 'clear') {
      this.filteredThump(ctx, 180, 110, 0.05, 0.11 * v, 380, now);
    } else if (name === 'select') {
      this.filteredThump(ctx, 250, 175, 0.038, 0.075 * v, 620, now);
    } else if (name === 'clue_ping') {
      this.softPadTone(ctx, 329.63, 0.5, 0.045 * v, now);
      this.softPadTone(ctx, 440.0, 0.65, 0.035 * v, now + 0.08);
    } else if (name === 'verdict') {
      this.filteredThump(ctx, 118, 46, 0.24, 0.34 * v, 250, now);
      this.softPadTone(ctx, 146.83, 1.4, 0.08 * v, now + 0.05);
      this.softPadTone(ctx, 220.0, 1.4, 0.055 * v, now + 0.09);
      this.softPadTone(ctx, 261.63, 1.5, 0.05 * v, now + 0.14);
    }
  }

  public startAmbience(): void {
    this.ambienceRequested = true;
    if (
      this.muted ||
      this.musicVolume <= 0.01 ||
      this.ambienceTimer !== null ||
      typeof window === 'undefined'
    ) {
      return;
    }
    const chords = [
      [146.83, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 293.66],
      [116.54, 174.61, 220.0, 261.63],
      [110.0, 164.81, 207.65, 261.63],
    ];

    const playBar = () => {
      if (this.musicVolume <= 0.01 || this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const chord = chords[this.ambienceStep % chords.length];
      this.ambienceStep++;
      const now = ctx.currentTime + 0.04;
      const m = this.musicVolume;
      chord.forEach((freq, idx) => {
        this.softPadTone(ctx, freq, 3.2, (idx === 0 ? 0.036 : 0.02) * m, now + idx * 0.09);
      });
    };

    playBar();
    this.ambienceTimer = window.setInterval(playBar, 3400);
  }

  private pauseAmbienceOnly(): void {
    if (this.ambienceTimer !== null) {
      window.clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
  }

  public stopAmbience(): void {
    this.ambienceRequested = false;
    this.pauseAmbienceOnly();
  }

  private softPadTone(
    ctx: AudioContext,
    freq: number,
    dur: number,
    peak: number,
    start: number,
  ): void {
    const safePeak = Math.max(0.0002, peak);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(safePeak, start + 0.4);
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
    const safePeak = Math.max(0.0002, peak);
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, f1), start + dur);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(safePeak, start + 0.006);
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
    const safePeak = Math.max(0.0002, peak);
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
    gain.gain.setValueAtTime(safePeak, start);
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
