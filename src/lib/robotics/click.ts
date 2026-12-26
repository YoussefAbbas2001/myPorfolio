/** A short, soft click, for figures that let the reader hear a pulse. The browser only allows it after a touch or a key. */
let audio: AudioContext | undefined;
let last = 0;
export function click(pitch = 1): void {
  audio ??= new AudioContext();
  const now = audio.currentTime;
  // A fast wheel turns into a purr instead of a wall of noise.
  if (now - last < 0.012) return;
  last = now;
  const [tone, volume] = [audio.createOscillator(), audio.createGain()];
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(1500 * pitch, now);
  tone.frequency.exponentialRampToValueAtTime(420 * pitch, now + 0.02);
  volume.gain.setValueAtTime(0.16, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.04);
}
