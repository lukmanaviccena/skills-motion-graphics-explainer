// SATU-SATUNYA file yang diedit per video (selain public/voice.mp3 dan src/words.json).
// Contoh terisi persis video "Bikin Video Animasi Pakai Remotion + Whisper".
//
// anchor = kata yang diucapkan narator saat adegan itu mulai. Dicari berurutan
// di words.json (lihat timing.ts); kalau tidak ketemu, render berhenti dan
// error-nya menyebut kata mana. Jadi naskah narasi WAJIB memuat kata jangkar
// ini, urut: langkah 1..N, lalu result.anchor, lalu cta.anchor.
//
// phone.kind memilih isi mockup HP untuk langkah itu:
//   'type'   teks diketik satu-satu (phone.text)
//   'mic'    ikon mic berdenyut + waveform (phone.label)
//   'chips'  chip kata menyala satu-satu (phone.chips)
//   'render' track timeline + progress render (phone.tracks)
//   'icon'   ikon besar + label (phone.label)
// icon langkah: 'pencil' | 'mic' | 'caption' | 'film' | 'check' | 'bookmark' | 'play' | 'spark'

export type PhoneKind = 'type' | 'mic' | 'chips' | 'render' | 'icon';

export type Step = {
  icon: string;
  title: string; // judul besar di atas HP, mis. 'TULIS NASKAH'
  sub: string; // subjudul kecil di bawah judul
  card: string; // label pendek di kartu langkah bawah, mis. 'TULIS'
  color: string; // warna aksen langkah
  anchor: string; // kata jangkar di narasi, mis. 'Pertama'
  phone: {kind: PhoneKind; text?: string; label?: string; chips?: string[]; tracks?: string[]};
};

export const VIDEO = {
  topLabel: 'TUTORIAL ANIMASI', // label kecil kiri atas
  hookLines: ['BIKIN VIDEO', 'ANIMASI'], // baris ke-2 berwarna kuning
  hookSub: 'tanpa ribet, pakai Remotion + Whisper',
  phoneTitle: ['VIDEO', 'ANIMASI'], // teks di dalam HP saat hook
  badge: '4 LANGKAH AJA', // pil kuning di dalam HP saat hook
  steps: [
    {
      icon: 'pencil', title: 'TULIS NASKAH', sub: 'Satu ide, satu adegan', card: 'TULIS',
      color: '#38bdf8', anchor: 'Pertama',
      phone: {kind: 'type', text: 'Halo! Hari ini kita bikin video animasi tutorial...', label: '1 ide = 1 adegan'},
    },
    {
      icon: 'mic', title: 'BUAT NARASI', sub: 'Teks jadi suara jelas', card: 'NARASI',
      color: '#a78bfa', anchor: 'Kedua',
      phone: {kind: 'mic', label: 'Teks → suara'},
    },
    {
      icon: 'caption', title: 'WHISPER CAPTION', sub: 'Otomatis, timing per kata', card: 'WHISPER',
      color: '#fbbf24', anchor: 'Ketiga',
      phone: {kind: 'chips', chips: ['caption', 'otomatis', 'timing', 'per', 'kata'], label: 'Whisper mendengarkan…'},
    },
    {
      icon: 'film', title: 'REMOTION RENDER', sub: 'Animasi jadi video', card: 'RENDER',
      color: '#34d399', anchor: 'Keempat',
      phone: {kind: 'render', tracks: ['TEKS', 'IKON', 'AUDIO', 'CAPTION']},
    },
  ] as Step[],
  result: {
    anchor: 'Hasilnya',
    headerLines: ['HASILNYA', 'RAPI BANGET'], // baris ke-2 hijau
    phoneTitle: 'JADI!',
    phoneSub: ['Caption karaoke', 'jalan sendiri'],
  },
  cta: {
    anchor: 'Simpan',
    headerLines: ['GILIRANMU', 'SEKARANG!'], // baris ke-2 kuning
    phoneLines: ['SIMPAN &', 'COBA SENDIRI'],
  },
  tailSeconds: 1.18, // ekor setelah kata terakhir (confetti/CTA sempat bernapas)
};
