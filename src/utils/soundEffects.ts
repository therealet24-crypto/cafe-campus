class SoundEffects {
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

  playClick(freq = 520, duration = 0.05) {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playStampSlam() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(170, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.24, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  }

  playMapHop() {
    const ctx = this.getContext();
    if (!ctx) return;
    [390, 540].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, start + 0.06);
      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.07);
    });
  }

  playStickerPaste() {
    const ctx = this.getContext();
    if (!ctx) return;
    // Quick papery peel slide + warm vinyl slap + sparkle chime
    const peel = ctx.createOscillator();
    const peelGain = ctx.createGain();
    peel.type = 'triangle';
    peel.frequency.setValueAtTime(280, ctx.currentTime);
    peel.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 0.08);
    peelGain.gain.setValueAtTime(0.08, ctx.currentTime);
    peelGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    peel.connect(peelGain);
    peelGain.connect(ctx.destination);
    peel.start();
    peel.stop(ctx.currentTime + 0.09);

    const slap = ctx.createOscillator();
    const slapGain = ctx.createGain();
    const slapStart = ctx.currentTime + 0.085;
    slap.type = 'sine';
    slap.frequency.setValueAtTime(195, slapStart);
    slap.frequency.exponentialRampToValueAtTime(52, slapStart + 0.13);
    slapGain.gain.setValueAtTime(0.24, slapStart);
    slapGain.gain.exponentialRampToValueAtTime(0.001, slapStart + 0.15);
    slap.connect(slapGain);
    slapGain.connect(ctx.destination);
    slap.start(slapStart);
    slap.stop(slapStart + 0.15);

    [587.33, 783.99, 1046.5].forEach((note, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + 0.14 + i * 0.055;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, start);
      gain.gain.setValueAtTime(0.075, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  }

  playSuccessChime(isMasterpiece = false) {
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = isMasterpiece ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((note, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = ctx.currentTime + i * 0.075;
      osc.frequency.setValueAtTime(note, start);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }
}

export const sfx = new SoundEffects();
