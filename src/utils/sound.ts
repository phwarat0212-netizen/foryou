class MusicBoxAudio {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public setEnabled(on: boolean): void {
    this.enabled = on;
    if (on) {
      this.ensureContext();
      this.playTone(587.33, 0.12, 0.08, 'sine');
      window.setTimeout(() => this.playTone(880, 0.18, 0.07, 'sine'), 80);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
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

  private playTone(
    freq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    delaySec = 0
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playHeartPop(): void {
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const base = notes[Math.floor(Math.random() * notes.length)];
    this.playTone(base, 0.25, 0.06, 'sine');
    this.playTone(base * 1.5, 0.2, 0.025, 'triangle', 0.04);
  }

  public playCountdownTick(secondsLeft: number): void {
    // Soft bell tick that rises gently as midnight approaches
    const pitch = secondsLeft <= 3 ? 880 : secondsLeft <= 6 ? 739.99 : 659.25;
    this.playTone(pitch, 0.22, 0.065, 'sine');
  }

  public playCelebrationChime(): void {
    // Warm music-box arpeggio
    const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    melody.forEach((freq, idx) => {
      this.playTone(freq, 0.9, 0.07, 'sine', idx * 0.13);
      this.playTone(freq * 2, 0.55, 0.022, 'triangle', idx * 0.13 + 0.02);
    });
  }

  public playFireworkSoftPop(): void {
    const notes = [783.99, 987.77, 1174.66, 1318.5];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    this.playTone(freq, 0.45, 0.028, 'sine');
  }
}

export const musicBox = new MusicBoxAudio();
