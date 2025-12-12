class AudioService {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    // Attempt to resume if suspended (browser autoplay policy)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(e => console.error("Audio resume failed", e));
    }
    return this.ctx;
  }

  private playTone(freq: number, type: OscillatorType, duration: number, startTime: number = 0, volume: number = 0.1) {
    if (this.isMuted) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
      
      gain.gain.setValueAtTime(volume, ctx.currentTime + startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(ctx.currentTime + startTime);
      osc.stop(ctx.currentTime + startTime + duration);
    } catch (e) {
      console.error("Audio play failed", e);
    }
  }

  playJoin() {
    // Cheerful "Ding-Dong"
    this.playTone(600, 'sine', 0.1, 0, 0.1);
    this.playTone(800, 'sine', 0.4, 0.1, 0.1);
  }

  playSubmit() {
    // Mechanical click/pop
    this.playTone(400, 'triangle', 0.05, 0, 0.05);
  }

  playCorrect() {
    // Upward Major Triad (C-E-G)
    const now = 0;
    this.playTone(523.25, 'sine', 0.2, now, 0.1);       // C5
    this.playTone(659.25, 'sine', 0.2, now + 0.1, 0.1); // E5
    this.playTone(783.99, 'sine', 0.4, now + 0.2, 0.1); // G5
  }

  playIncorrect() {
    // Downward Buzz
    this.playTone(200, 'sawtooth', 0.3, 0, 0.08);
    this.playTone(150, 'sawtooth', 0.4, 0.15, 0.08);
  }

  playGameStart() {
    // Fanfare
    const now = 0;
    this.playTone(440, 'triangle', 0.15, now, 0.1);
    this.playTone(440, 'triangle', 0.15, now + 0.15, 0.1);
    this.playTone(440, 'triangle', 0.15, now + 0.30, 0.1);
    this.playTone(587.33, 'triangle', 0.6, now + 0.45, 0.1); // D5
  }

  playGameEnd() {
    // Victory chord
    const now = 0;
    this.playTone(523.25, 'sine', 1.5, now, 0.05);
    this.playTone(659.25, 'sine', 1.5, now, 0.05);
    this.playTone(783.99, 'sine', 1.5, now, 0.05);
    this.playTone(1046.50, 'sine', 1.5, now + 0.1, 0.05);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
  }
}

export const audioService = new AudioService();