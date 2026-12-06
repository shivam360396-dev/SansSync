// Synthesized Web Audio API feedback — zero external audio file dependencies

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastFootstepTime = 0;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playFootstep(isRunning: boolean): void {
    const now = performance.now();
    const interval = isRunning ? 260 : 380;
    if (now - this.lastFootstepTime < interval) return;
    this.lastFootstepTime = now;
    this.playTone(isRunning ? 130 : 105, 65, 0.06, 'triangle', isRunning ? 0.06 : 0.04);
  }

  public playUiClick(): void {
    this.playTone(520, 680, 0.07, 'sine', 0.06);
  }

  public playRecordStart(): void {
    this.playTone(330, 660, 0.18, 'sine', 0.1);
    this.playTone(495, 880, 0.18, 'triangle', 0.06, 0.07);
  }

  public playRecordStop(): void {
    this.playTone(660, 440, 0.16, 'sine', 0.1);
    this.playTone(880, 550, 0.22, 'triangle', 0.08, 0.06);
  }

  public playEchoSpawn(): void {
    this.playTone(220, 520, 0.3, 'sine', 0.09);
    this.playTone(440, 740, 0.35, 'triangle', 0.05, 0.08);
  }

  public playPlateActivate(): void {
    this.playTone(440, 880, 0.16, 'sine', 0.11);
  }

  public playPlateDeactivate(): void {
    this.playTone(440, 260, 0.14, 'sine', 0.07);
  }

  public playGateOpen(): void {
    this.playTone(180, 420, 0.35, 'sawtooth', 0.06);
    this.playTone(360, 720, 0.3, 'sine', 0.08, 0.08);
  }

  public playBridgeActivate(): void {
    this.playTone(280, 620, 0.28, 'triangle', 0.09);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.35, 'sine', 0.1, idx * 0.1);
    });
  }
}

export const soundManager = new SoundManager();
