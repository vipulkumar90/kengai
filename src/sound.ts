let context: AudioContext | undefined;
let master: GainNode | undefined;
let volume = 0.8;
const levels: Record<string, number> = { rain: 0.35, night: 0.16 };

/** Browsers allow sound only after a tap, so this runs on the first one. */
export function startSound() {
  if (context) return void context.resume();
  if (!globalThis.AudioContext) return;
  context = new AudioContext();
  master = context.createGain();
  master.gain.value = volume;
  master.connect(context.destination);
  void loop('rain', '/audio/rain.m4a');
  // Streamed, because five minutes of decoded music would take about 60 MB.
  const music = new Audio('/audio/night.mp3');
  music.loop = true;
  const gain = new GainNode(context, { gain: levels.night });
  context.createMediaElementSource(music).connect(gain).connect(master);
  music.play().catch(() => {});
  document.addEventListener('visibilitychange', () =>
    document.hidden ? context?.suspend() : context?.resume(),
  );
}

async function loop(id: string, url: string) {
  try {
    const data = await (await fetch(url)).arrayBuffer();
    const buffer = await context!.decodeAudioData(data);
    const source = new AudioBufferSourceNode(context!, { buffer, loop: true });
    const gain = context!.createGain();
    gain.gain.setValueAtTime(0, context!.currentTime);
    gain.gain.linearRampToValueAtTime(levels[id], context!.currentTime + 3);
    source.connect(gain).connect(master!);
    source.start();
  } catch {
    // The game is fully playable without the background sound.
  }
}

export function setVolume(next: number) {
  volume = next;
  if (master) master.gain.value = next;
}

function note(frequency: number, at: number, length: number, type: OscillatorType, level: number) {
  if (!context || !master) return;
  const start = context.currentTime + at;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(level, start + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  const wave = new OscillatorNode(context, { type, frequency });
  wave.connect(gain).connect(master);
  wave.start(start);
  wave.stop(start + length);
}
const pitch = (n: number) => 440 * 2 ** (n / 12);

/** Original ringtones as [semitones from A4, beats]. */
export const melodies: Record<string, [number | null, number][]> = {
  basic: [[7, 1], [12, 1], [14, 1], [19, 2]],
  sento: [[3, 1], [7, 1], [10, 2], [12, 1], [10, 1], [7, 2], [5, 1], [7, 1], [3, 1], [0, 1], [3, 3], [null, 1], [10, 1], [12, 1], [15, 3]],
}; // prettier-ignore

export function ring(id: string) {
  let at = 0;
  for (const [n, beats] of melodies[id] ?? melodies.basic) {
    if (n !== null) {
      note(pitch(n), at, 0.16 * beats + 0.12, 'square', 0.05);
      note(pitch(n - 12), at, 0.16 * beats + 0.1, 'triangle', 0.08);
    }
    at += 0.13 * beats;
  }
}

export const sound = {
  key: () => note(1180, 0, 0.05, 'triangle', 0.09),
  send: () => [0, 5, 12].forEach((n, i) => note(pitch(n), i * 0.06, 0.12, 'triangle', 0.1)),
  wrong: () => [-9, -10].forEach((n, i) => note(pitch(n), i * 0.13, 0.2, 'triangle', 0.14)),
  item: () => [3, 7, 10, 15].forEach((n, i) => note(pitch(n), i * 0.09, 0.4, 'sine', 0.14)),
  snap: () => {
    note(170, 0, 0.05, 'square', 0.12);
    note(90, 0.02, 0.09, 'triangle', 0.3);
  },
  haunt: () =>
    [-31, -30, -19.6].forEach((n, i) => note(pitch(n), i * 0.25, 2.4, 'sawtooth', 0.045)),
};

globalThis.speechSynthesis?.getVoices();
/** Returns false when the browser has no Japanese voice. */
export function speak(text: string) {
  const synthesis = globalThis.speechSynthesis;
  const voice = synthesis?.getVoices().find((v) => /^ja(\b|_)/i.test(v.lang));
  if (!voice) return false;
  synthesis.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.voice = voice;
  line.lang = 'ja-JP';
  line.volume = volume;
  synthesis.speak(line);
  return true;
}
