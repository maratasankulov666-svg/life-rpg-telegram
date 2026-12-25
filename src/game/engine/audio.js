// Весь звук синтезируется: ни одного файла, ни одной лицензии.
let ctx = null, out = null, noiseBuf = null, crackle = null;
export const audio = {
  muted: false,
  unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC(); out = ctx.createGain(); out.gain.value = this.muted ? 0 : 0.55;
      const comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  },
  setMuted(m) { this.muted = m; if (out) out.gain.value = m ? 0 : 0.55; },
  noise(dur, vol, type, f0, f1, delay = 0, q = 1) {
    if (!ctx) return;
    const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  tone(f0, f1, dur, vol, type = 'sine', delay = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  },
  swing() { this.noise(0.2, 0.5, 'bandpass', 700, 3200, 0, 1.4); },
  hit() { this.tone(160, 42, 0.26, 0.9); this.noise(0.16, 0.7, 'lowpass', 3400, 300); this.noise(0.4, 0.14, 'highpass', 2500, 5200, 0.02); },
  heavy() { this.tone(120, 28, 0.7, 1); this.noise(0.5, 0.8, 'lowpass', 2600, 120); this.tone(330, 80, 0.4, 0.25, 'sawtooth'); },
  parry() { for (const f of [1870, 2790, 4210, 5630]) this.tone(f, f * 0.985, 0.7, 0.13); this.noise(0.08, 0.6, 'highpass', 5000, 3000); this.tone(220, 90, 0.18, 0.5); },
  block() { this.tone(240, 90, 0.2, 0.6, 'triangle'); this.noise(0.12, 0.4, 'bandpass', 1500, 600); },
  hurt() { this.tone(200, 60, 0.3, 0.7, 'sawtooth'); this.noise(0.2, 0.5, 'lowpass', 1200, 200); },
  windup() { this.tone(70, 190, 0.7, 0.28, 'sawtooth'); this.noise(0.7, 0.18, 'bandpass', 200, 1400, 0, 3); },
  charge() { this.tone(110, 660, 0.75, 0.22, 'sawtooth'); this.noise(0.8, 0.35, 'bandpass', 300, 4500, 0, 2); },
  death() { this.noise(1.3, 0.4, 'bandpass', 2600, 220, 0, 1.2); this.tone(300, 40, 1.1, 0.35, 'triangle'); },
  fire(on) {
    clearInterval(crackle);
    if (on) crackle = setInterval(() => { if (document.hidden) return; if (Math.random() < 0.55) this.noise(0.03 + Math.random() * 0.04, 0.05 + Math.random() * 0.12, 'bandpass', 1200 + Math.random() * 2500, 900, 0, 3); if (Math.random() < 0.12) this.noise(1.2, 0.05, 'lowpass', 500, 250); }, 110);
  },
};
