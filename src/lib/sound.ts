let audioCtx: AudioContext | null = null;

export function playDeskBellChime(): void {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => undefined);
    }
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const oscOver = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, now); // C6 hotel bell tone
    oscOver.type = 'sine';
    oscOver.frequency.setValueAtTime(2093, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.9);

    osc.connect(gain);
    oscOver.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    oscOver.start(now);
    osc.stop(now + 0.95);
    oscOver.stop(now + 0.95);
  } catch {
    // Audio playback may be blocked until user interaction
  }
}
