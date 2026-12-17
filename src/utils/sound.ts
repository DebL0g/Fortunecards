let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, delay = 0, volume = 0.06, type: OscillatorType = 'sine') {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export function playCardFlip(enabled: boolean) {
  if (!enabled) return;
  // Soft dreamy pentatonic water chime (C5 -> E5 -> G5 -> B5)
  playTone(523.25, 0.45, 0.0, 0.045, 'sine');
  playTone(659.25, 0.5, 0.08, 0.04, 'sine');
  playTone(783.99, 0.6, 0.16, 0.035, 'triangle');
  playTone(987.77, 0.75, 0.25, 0.028, 'sine');
}

export function playShuffleChime(enabled: boolean) {
  if (!enabled) return;
  const notes = [440, 493.88, 587.33, 659.25, 783.99];
  notes.forEach((n, idx) => {
    playTone(n, 0.28, idx * 0.065, 0.03, 'triangle');
  });
}

export function playSparkleSound(enabled: boolean) {
  if (!enabled) return;
  playTone(880, 0.35, 0, 0.035, 'sine');
  playTone(1174.66, 0.45, 0.09, 0.03, 'sine');
}

export function playSoftPop(enabled: boolean) {
  if (!enabled) return;
  playTone(587.33, 0.16, 0, 0.028, 'sine');
}

export function playTempleBell(enabled: boolean) {
  if (!enabled) return;
  // Warm Tibetan singing bowl / temple bell harmonic overtones
  playTone(220, 2.6, 0, 0.055, 'sine');
  playTone(440.8, 2.1, 0.01, 0.026, 'sine');
  playTone(659.25, 1.5, 0.02, 0.015, 'triangle');
  playTone(882, 1.1, 0.03, 0.01, 'sine');
}
