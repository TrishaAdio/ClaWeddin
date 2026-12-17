/**
 * Placeholder background music: a synthesised tanpura drone with a slow, reed-like
 * (shehnai-style) alaap in Raag Yaman. ~32 s mono MP3, loops quietly.
 * Replace public/media/shehnai-instrumental.mp3 with a real recording (same name).
 *   npm run music
 */
import { Mp3Encoder } from '@breezystack/lamejs';
import { writeFile } from 'node:fs/promises';

const SR = 22050;
const DUR = 32;
const N = SR * DUR;
const out = new Float32Array(N);
const SA = 261.63; // C4
const ratio = { S: 1, r: 16 / 15, R: 9 / 8, G: 5 / 4, M: 4 / 3, m: 45 / 32, P: 3 / 2, D: 5 / 3, N: 15 / 8 };
const TAU = Math.PI * 2;

// ── Tanpura: Pa – Sa' – Sa' – Sa, plucked every 1.6 s, slow decay with jawari buzz ──
const strings = [SA * 0.75, SA, SA, SA * 0.5];
for (let t0 = 0, k = 0; t0 < DUR; t0 += 0.4, k++) {
  const f = strings[k % 4];
  const start = Math.floor(t0 * SR);
  const len = Math.min(N - start, Math.floor(3.2 * SR));
  for (let h = 1; h <= 10; h++) {
    const amp = (0.05 / h) * (h % 2 ? 1 : 0.7);
    const decay = 0.9 + h * 0.35;
    const w = TAU * f * h * (1 + 0.0004 * h) / SR;
    for (let i = 0; i < len; i++) {
      const env = Math.exp((-decay * i) / SR) * Math.min(1, i / 60);
      out[start + i] += amp * env * Math.sin(w * i + h);
    }
  }
}

// ── Shehnai-like line: odd-heavy harmonics, vibrato, meend (glides) between notes ──
// [note, octave shift, beats]; 1 beat = 0.5 s
const phrase = [
  ['-', 0, 4], ['N', -1, 2], ['R', 0, 2], ['G', 0, 4], ['R', 0, 2], ['S', 0, 3], ['-', 0, 2],
  ['N', -1, 2], ['D', -1, 2], ['N', -1, 2], ['R', 0, 2], ['G', 0, 2], ['m', 0, 3], ['P', 0, 5], ['-', 0, 2],
  ['m', 0, 2], ['G', 0, 2], ['R', 0, 2], ['G', 0, 2], ['R', 0, 2], ['S', 0, 6], ['-', 0, 3],
];
const HARM = [1, 0.55, 0.75, 0.3, 0.42, 0.18, 0.22, 0.08];
let t = 0;
let prevF = 0;
let phase = 0;
for (const [note, oct, beats] of phrase) {
  const dur = beats * 0.5;
  const start = Math.floor(t * SR);
  const len = Math.floor(dur * SR);
  t += dur;
  if (note === '-') { prevF = 0; continue; }
  const f = SA * ratio[note] * 2 ** oct;
  const glide = prevF ? 0.18 * SR : 0;
  for (let i = 0; i < len && start + i < N; i++) {
    const g = glide && i < glide ? prevF + (f - prevF) * (0.5 - 0.5 * Math.cos((Math.PI * i) / glide)) : f;
    const vib = 1 + 0.006 * Math.sin((TAU * 5.4 * i) / SR) * Math.min(1, i / (0.4 * SR));
    phase += (TAU * g * vib) / SR;
    const att = Math.min(1, i / (0.09 * SR));
    const rel = Math.min(1, (len - i) / (0.22 * SR));
    let s = 0;
    for (let h = 0; h < HARM.length; h++) s += HARM[h] * Math.sin(phase * (h + 1));
    out[start + i] += 0.09 * att * rel * s;
  }
  prevF = f;
}

// gentle fade at the ends so the loop seam is soft, then normalise
for (let i = 0; i < N; i++) {
  const e = Math.min(1, i / (1.5 * SR), (N - i) / (1.5 * SR));
  out[i] *= e;
}
let peak = 0;
for (const v of out) peak = Math.max(peak, Math.abs(v));
const pcm = new Int16Array(N);
for (let i = 0; i < N; i++) pcm[i] = Math.round((out[i] / peak) * 0.8 * 32767);

const enc = new Mp3Encoder(1, SR, 56);
const chunks = [];
for (let i = 0; i < N; i += 1152) {
  const buf = enc.encodeBuffer(pcm.subarray(i, i + 1152));
  if (buf.length) chunks.push(Buffer.from(buf));
}
chunks.push(Buffer.from(enc.flush()));
const file = new URL('../public/media/shehnai-instrumental.mp3', import.meta.url);
await writeFile(file, Buffer.concat(chunks));
console.log('✓ public/media/shehnai-instrumental.mp3', `${(Buffer.concat(chunks).length / 1024).toFixed(0)} KB`);
