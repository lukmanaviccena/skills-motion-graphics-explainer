import {VIDEO} from './data';
import wordsJson from './words.json';

export type Word = {w: string; s: number; e: number};
export const WORDS = wordsJson as Word[];

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// Cari kata jangkar berurutan; adegan mulai tepat saat kata itu diucapkan.
function findAnchors(anchors: string[]): number[] {
  const times: number[] = [];
  let from = 0;
  const keys = anchors.map(norm);
  if (new Set(keys).size !== keys.length || anchors.some(a => !norm(a) || /\s/.test(a.trim()))) {
    throw new Error('Gunakan satu kata jangkar unik per langkah, hasil dan CTA');
  }
  for (const a of anchors) {
    const i = WORDS.findIndex((w, j) => j >= from && norm(w.w) === norm(a));
    if (i < 0) {
      throw new Error(
        `Kata jangkar "${a}" tidak ketemu di src/words.json setelah kata ke-${from}. ` +
          'Naskah narasi harus memuat kata jangkar di data.ts secara berurutan, ' +
          'atau Whisper salah dengar — perbaiki ejaannya di words.json.',
      );
    }
    times.push(WORDS[i].s);
    from = i + 1;
  }
  return times;
}

if (!Array.isArray(WORDS) || !WORDS.length || WORDS.some((w,i) =>
  !w || typeof w.w !== 'string' || !w.w.trim() || !Number.isFinite(w.s) || !Number.isFinite(w.e) ||
  w.s < 0 || w.e < w.s || (i > 0 && (w.s < WORDS[i-1].e)))) {
  throw new Error('Periksa isi dan urutan timestamp src/words.json');
}
if (VIDEO.steps.length < 3 || VIDEO.steps.length > 5 || !Number.isFinite(VIDEO.tailSeconds) || VIDEO.tailSeconds < 0) {
  throw new Error('Gunakan 3–5 langkah dan tailSeconds nonnegatif');
}
for (const {anchor,phone} of VIDEO.steps) {
  if (!norm(anchor) || (phone.kind === 'type' && !phone.text?.trim()) ||
      (phone.kind === 'chips' && !phone.chips?.length) || (phone.kind === 'render' && !phone.tracks?.length)) {
    throw new Error('Lengkapi anchor dan isi phone untuk langkah ' + anchor);
  }
}
const stepStarts = findAnchors([
  ...VIDEO.steps.map((s) => s.anchor),
  VIDEO.result.anchor,
  VIDEO.cta.anchor,
]);

if (stepStarts.some((s,i) => s - (stepStarts[i-1] ?? 0) < 0.5)) {
  throw new Error('Jarak jangkar kurang dari 0,5 detik. Periksa transkrip dan urutan adegan.');
}
export const T = {
  hook: 0,
  steps: stepStarts.slice(0, VIDEO.steps.length),
  result: stepStarts[VIDEO.steps.length],
  cta: stepStarts[VIDEO.steps.length + 1],
};

export const STEP_SPANS = VIDEO.steps.map((s, i) => ({
  ...s,
  n: i + 1,
  start: T.steps[i],
  end: i + 1 < VIDEO.steps.length ? T.steps[i + 1] : T.result,
}));

export const DURATION_SECONDS = WORDS[WORDS.length - 1].e + VIDEO.tailSeconds;

// Caption karaoke: frasa maks. 4 kata, putus juga setelah tanda baca akhir kalimat.
export const PHRASES: Word[][] = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of WORDS) {
    if (cur.length && w.s - cur[cur.length - 1].e > 0.45) { out.push(cur); cur = []; }
    cur.push(w);
    if (cur.length >= 4 || /[.!?]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
})();
