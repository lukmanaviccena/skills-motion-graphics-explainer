# Motion Graphics Explainer

Buat tutorial aplikasi, demo UI, screencast beranotasi atau penjelasan visual. Baca `video_production` dan adapter engine yang relevan lewat `muse.skill_search`. Gunakan setup persisten yang sudah lulus uji. Jangan instal ulang tool, mengganti browser internal, mengunggah data, memakai layanan berbayar atau memublikasikan tanpa persetujuan.

## Tentukan hasil

- Ikuti brief, bahasa dan aset pengguna. Default video baru: landscape 1920×1080, 30 fps, sekitar 60 detik. Untuk vertikal, susun ulang UI, teks dan area aman di 1080×1920, jangan meregangkan layout.
- Bila hanya meminta naskah, storyboard atau evaluasi, kirim itu saja. Bila konteksnya revisi, buka `project.json` yang sesuai. Jangan mengulang pertanyaan yang sudah terjawab.
- Bila suara belum dipilih dan belum ada rekaman, tanya sekali: “Pakai suara lokal atau mau naskah untuk ElevenLabs?” Utamakan audio yang sudah dikirim. Tanpa narasi, lewati transkripsi. Gunakan timing manual dan hilangkan komponen suara narator. Untuk vertikal, buat daftar kata beserta waktu manual di `src/words.json` agar jangkar tetap berfungsi.
- ElevenLabs manual: kirim satu blok teks siap salin tanpa judul, nomor adegan, tag, instruksi efek atau timestamp. Untuk satu menit coba 115–130 kata, sisakan waktu demonstrasi dan jeda. Ini estimasi, bukan jaminan durasi. Simpan brief dan naskah, tunggu audio. Jangan meminta API key. Setelah audio diterima lanjutkan topik yang sama.
- Lokal: rekaman pengguna atau TTS offline yang sudah teruji dan hak pakainya sesuai. Jangan pakai suara, karakter atau identitas project sebelumnya tanpa izin.

## Pilih satu engine

| Pilihan | Cocok untuk | Contoh di repo |
|---|---|---|
| `canvas` | Default bila tersedia. Grafik prosedural, waveform, ilustrasi bergerak, kontrol per frame | `sample-01-canvas`: kaset, hijau gelap, lime dan oranye |
| `remotion` | UI modular, SVG, data dinamis, komponen React dan spring | `sample-02-remotion`: editorial krem, mikrofon, biru dan oranye |
| `hyperframes` | Layout HTML/CSS, demonstrasi antarmuka, tipografi dan timeline GSAP | `sample-03-hyperframes`: vinyl, navy, mint dan coral |
| `vertical` | Tutorial HP, Shorts/Reels 3–5 langkah. Default untuk tutorial langkah singkat 9:16 | Remotion 1080×1920, 24 fps, Poppins, mockup HP, kartu progres, hasil dan CTA |
| `compare` | Hanya jika diminta membandingkan ketiganya | Tiga source independen, satu master audio, durasi, adegan dan FPS sama |

Pilih berdasarkan brief dan runtime tersedia. Jika engine yang diminta gagal, laporkan sebab dan tawarkan alternatif. Jangan menyebut satu render yang disalin sebagai hasil beberapa engine. Untuk perbandingan performa gunakan desain dan beban setara. Jika gaya berbeda, sebutkan bahwa hasil bukan benchmark terkontrol.

## Project dan checkpoint

Periksa `state/manifest.json`, versi, hash browser, kapasitas disk, RAM dan model yang diperlukan sesuai `video_production`. Gunakan `bin/run` atau muat environment di setiap shell. Satu video satu folder. Tiga versi perbandingan adalah varian dari brief yang sama. Ganti slug dan engine sebelum menjalankan blok. Hanya untuk project baru:

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
K="$HOME/workspace/custom-skills/motion_graphics_explainer"
slug=demo-audio
engine=canvas
bash "$K/project.sh" "$slug" "$engine"
Q="$P/projects/$slug"
cd "$Q"
```

Script menolak slug tidak valid dan folder yang sudah ada. Jika gagal setelah membuat folder, periksa isi dan lanjutkan tahap yang belum selesai. Jangan menghapus project. Untuk revisi, muat ulang `production.env`, tetapkan `K`, `Q` dan `engine` dari project lalu `cd "$Q"`. Buat direktori `work`, `previews` dan `exports` per revisi. Simpan versi source sebelum mengedit dan jangan menimpa ekspor lama.

Isi `project.json` dengan brief, pilihan engine, format, suara, aset, persetujuan, versi dependency, path relatif dan tahap terakhir yang lolos: brief, naskah, audio, timing, storyboard, preview, render, QA. Simpan manifest, konfigurasi dan lockfile relevan di `config/` tanpa rahasia. Dependency bersama hanya dibaca. Jangan jalankan npm install melalui symlink. Gunakan versi aktif dari setup, sesuaikan `package.json` salinan bila berbeda.

## Tutorial HP vertikal

Untuk mode `vertical` gunakan bagian ini menggantikan pipeline landscape sampai pemeriksaan akhir. Pilih mode ini untuk tutorial singkat bertahap, bukan semua brief 9:16. Mode `compare` tetap membandingkan hanya tiga engine landscape. Jangan aktifkan dua skill tutorial untuk satu project.

1. Sebutkan manfaat atau hasil konkret di hook. Susun 3–5 langkah yang masing-masing mengubah keadaan layar. Target 30–45 detik, panjang final mengikuti rekaman. Tutup dengan bukti hasil dan satu ajakan relevan. Tentukan jangkar unik, satu kata per adegan, misalnya Pertama, Kedua, Ketiga, Hasilnya, Simpan. Hindari menyebut jangkar lebih awal. Jika audio sudah ada, pilih kata yang benar-benar terucap. Jangan mengubah ucapan agar cocok dengan contoh.
2. Di `src/vertical/src/data.ts` ubah seluruh isi VIDEO termasuk judul, badge sesuai jumlah langkah, kartu pendek, warna, ikon, jangkar, hasil dan CTA. Pilih jenis layar: `type` untuk teks yang diketik, `mic` untuk gelombang suara, `chips` untuk potongan kata, `render` untuk progres dengan tracks, `icon` untuk ikon dan label. Jika butuh interaksi lain, buat adegan sesuai brief. Jangan menyajikan mockup sebagai rekaman aplikasi nyata.
3. Jika ada narasi, simpan naskah dan rekaman asli di assets. Untuk durasi singkat sesuaikan panjang naskah dengan jumlah langkah, bukan patokan satu menit. Buat salinan suara tanpa musik. Tanpa narasi, lewati perintah salin MP3 dan speech.py serta hapus elemen Audio voice.mp3 dari salinan Explainer.tsx. Gunakan folder revisi baru. Perintah berikut untuk r01, sumber contoh bernama voice.mp3:

```bash
V="$Q/src/vertical"
R="$V/node_modules/.bin/remotion"
mkdir -p "$Q/work/r01" "$Q/previews/r01" "$Q/exports/r01"
export TMPDIR="$Q/work/r01"
cd "$V"
if [[ -f "$Q/assets/voice.mp3" ]]; then
  test ! -e public/voice.mp3 && test ! -e src/words.json || exit 1
  cp "$Q/assets/voice.mp3" public/voice.mp3
  "$P/python-venv/bin/python" "$K/speech.py" public/voice.mp3 "$P/models/faster-whisper-tiny" src/words.json --vertical
fi
test -s src/words.json
```

4. Cek timestamp {w,s,e} dan tanda baca. Perbaiki salah dengar berdasarkan rekaman. Jangkar harus ditemukan berurutan dengan jarak minimal 0,5 detik. Bila ada audio setelah kata terakhir, perpanjang tailSeconds agar tidak terpotong. Untuk revisi suara, arsipkan voice.mp3 dan words.json lama terlebih dahulu. Jangan gunakan words.json milik format landscape. Musik dan SFX sudah ada di komposisi, jangan campur master kedua.
5. Setelah `src/words.json` ada, jalankan `npm run typecheck` dari `src/vertical`. Lalu jalankan perintah still untuk hook, tiap langkah, hasil dan CTA. Sesuaikan frame dengan detik jangkar dikali 24, periksa kartu, label panjang, centang dan subtitle di area aman. Setelah preview lolos, render ke work. Normalisasi bila perlu dan validasi sesuai FPS dan durasi vertikal.

```bash
"$R" still src/index.ts TutorialExplainer "$Q/previews/r01/step.png" --frame=72 --browser-executable="$REMOTION_BROWSER_PATH" --gl=swangle
"$R" render src/index.ts TutorialExplainer "$Q/work/r01/raw.mp4" --concurrency=1 --codec=h264 --gl=swangle --browser-executable="$REMOTION_BROWSER_PATH"
ffmpeg -n -v error -i "$Q/work/r01/raw.mp4" -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 160k -movflags +faststart "$Q/exports/r01/vertical.mp4"
```

Gunakan `check.py --size 1080x1920 --fps 24 --seconds 900/24` dengan path MP4. Ganti 900 dengan jumlah frame target: bulatkan (akhir kata terakhir + tailSeconds) × 24. Lanjutkan ke pemeriksaan dan pengiriman.

## Naskah, suara dan sinkronisasi

1. Simpan naskah di `assets/narasi.txt`, audio asli dan bahan pengguna di `assets/`. Periksa format, durasi, kanal dan level dengan FFprobe/FFmpeg. Jangan mengubah file asli. Untuk tutorial nyata, cek versi aplikasi, label menu dan hasil tiap langkah. Minta screenshot jika detail penting tidak dapat diverifikasi. Tandai UI rekonstruksi dan hasil sintetis sebagai simulasi. Samarkan data pribadi.
2. Buat `assets/voice-final.wav` dari salinan narasi. Jika durasi fleksibel ikuti ucapan. Jika durasi tetap, rapikan jeda tanpa memotong fonem. Gunakan `atempo` seperlunya tanpa mengubah pitch. Jika perlu dipercepat lebih dari 12% atau isi harus dipangkas, minta persetujuan atau tawarkan naskah revisi. Sisipkan ruang demonstrasi sebelum transkripsi. Contoh perbandingan: gunakan sumber sama, ubah hanya variabel yang ditunjukkan.
3. Transkripsikan **narasi final tanpa musik**. Jangan jalankan Whisper bersamaan dengan render berat. Contoh untuk revisi pertama:

```bash
mkdir -p "$Q/work/r01" "$Q/previews/r01" "$Q/exports/r01"
export TMPDIR="$Q/work/r01"
"$P/python-venv/bin/python" "$K/speech.py" "$Q/assets/voice-final.wav" \
  "$P/models/faster-whisper-tiny" "$Q/work/r01/words.json" --lang id
```

4. Cocokkan `lines` dengan audio dan naskah. Koreksi kata asing, singkatan, angka dan timestamp. Baris berisi pasangan `[detik, kata]` sejak awal video. Di mode compare, gunakan satu sumber timing terkoreksi untuk ketiga engine. Pastikan awal kata sesudah cuplikan tidak jatuh sebelum akhir cuplikan. Tampilkan 2–5 kata per grup, sorot kata aktif. Untuk jeda panjang, gunakan waktu akhir `words[].e` dari `speech.py` untuk menyembunyikan grup sebelum grup berikutnya. Gunakan waktu kata terakhir `voiceEnd` untuk menentukan akhir. Buat ulang jika audio berubah. Tanpa narasi, buat teks langkah manual dan hilangkan subtitle yang tidak dipakai.
5. Siapkan `assets/master.wav` 48 kHz sepanjang video, berisi narasi, musik yang disetujui dan efek lokal. Turunkan musik di bawah suara, hentikan saat tes dengar. Tempatkan klik tepat saat aksi. Target −14 LUFS, true peak maksimal −1 dBTP; `check.py` mencetak keduanya. Salin master ke `src/canvas/master.wav`, `src/remotion/public/master.wav` atau `src/hyperframes/master.wav` sesuai engine. Jangan gunakan audio atau transkrip contoh lama untuk brief baru.

## Storyboard dan implementasi

Tulis `storyboard.md` dengan waktu mulai/akhir, kutipan jangkar, visual, aksi kursor, transisi dan suara tiap adegan. Untuk tutorial satu menit gunakan masalah nyata, tunjukkan hasil yang dituju, peragakan langkah, buktikan perbedaan lalu beri batasan praktis. Untuk topik non-UI ganti kursor dan menu dengan diagram atau objek yang menjelaskan proses. Jangan memaksa aplikasi, kaset atau mikrofon ke topik lain.

**Ketiga contoh adalah source editable, bukan generator otomatis.** Ganti isi, branding contoh, ilustrasi, judul, ukuran, aksi dan seluruh waktu adegan. Mengganti audio atau `lines` saja tidak cukup. Jangan sisakan teks, demo, klik atau jangkar Audacity jika topik berubah.

- `timing.json` untuk Remotion. `timing.js` untuk Canvas dan HyperFrames berbentuk `const data = {...};`. Ambil `lines` dari hasil koreksi, tulis dengan serializer JSON. Sesuaikan `demo` (awal cuplikan), `peaks` (182 amplitudo jika ada waveform) dan `cues`. Bila demo dihapus, hapus juga cabang tes dengar di source. Jangan mengeksekusi teks pengguna sebagai kode atau memasukkannya mentah ke HTML.
- Canvas: `primitives.js` untuk gaya dan objek, `scenes.js` untuk `starts`, `draw(t)`, subtitle, kursor dan perpindahan. Sesuaikan `index.html`, `render.mjs` dan penghitung progres bersama. Hindari sumber acak tanpa seed. Gunakan `puppeteer-core` lokal dan `REMOTION_BROWSER_PATH` terverifikasi, jangan browser internal.
- Remotion: edit `index.jsx`, `Composition`, `Panel`, adegan dan caption. Hitung waktu dari `useCurrentFrame()` dan fps komposisi. Durasi frame = pembulatan durasi × fps. Gunakan `staticFile` untuk media lokal.
- HyperFrames: edit `index.html`, `film.js`, `T`, `titles`, timeline dan durasi semua clip termasuk audio. Daftarkan satu timeline GSAP paused sebagai `window.__timelines.studio`. Elemen baru harus benar ketika timeline dilompat maju atau mundur. Gunakan `gsap.min.js` lokal. Cek `HYPERFRAMES_BROWSER_PATH` dan `PRODUCER_HEADLESS_SHELL_PATH` menunjuk shell resmi yang sama.
- Pakai Poppins lokal (`vertical/public/fonts`, OFL; `project.sh` menyalinnya ke folder engine), kontras tinggi dan area aman minimal 5%. Pisahkan area judul, demonstrasi dan subtitle. Jaga urutan kursor bergerak, klik, respons UI. Jangan menutup kontrol dengan subtitle atau memotong teks. Setiap perubahan visual harus membantu menjelaskan narasi.

## Preview dan render

Jalankan hanya blok engine terpilih setelah adaptasi source. Contoh di bawah memakai `r01`, 30 fps, 60 detik. Sesuaikan dengan brief. Jalankan perbandingan berurutan. Jangan menurunkan kualitas tanpa izin. Tetapkan direktori tujuan sebelum blok landscape. Saat melanjutkan di shell baru, muat ulang environment, Q, K dan variabel blok engine. Gunakan revisi baru bila output sudah ada.

```bash
OUT="$Q/exports/r01"
if [[ $engine == compare ]]; then OUT="$Q/work/r01"; fi
```

```bash
cd "$Q/src/canvas"
node render.mjs --preview --out="$Q/previews/r01/canvas.mp4"
```

Preview Canvas menulis JPG. Untuk frame tambahan panggil `draw(detik)` di halaman lokal melalui Puppeteer. Setelah cek visual:

```bash
node render.mjs --out="$OUT/canvas.mp4"
mv -n "$OUT/canvas.jpg" "$Q/previews/r01/canvas-final.jpg"
```

```bash
cd "$Q/src/remotion"
R=node_modules/.bin/remotion
"$R" still index.jsx Studio "$Q/previews/r01/remotion.png" --frame=75 --browser-executable="$REMOTION_BROWSER_PATH" --gl=swangle
```

```bash
"$R" render index.jsx Studio "$OUT/remotion.mp4" --concurrency=1 --codec=h264 --gl=swangle --browser-executable="$REMOTION_BROWSER_PATH"
```

```bash
cd "$Q/src/hyperframes"
HF="$P/tools/hf/node_modules/.bin/hyperframes"
"$HF" lint
"$HF" snapshot --at 2.5,15,30,45,58 --no-end --out "$Q/previews/r01/hyperframes"
```

```bash
"$HF" render --workers 1 --fps 30 --low-memory-mode --no-browser-gpu --output "$OUT/hyperframes.mp4"
```

## Pemeriksaan dan pengiriman

- Periksa still pada setiap adegan, titik klik, transisi dan frame akhir. Cek gerakan, ejaan, ketepatan caption, keterbacaan serta sinkronisasi narasi dan SFX. Cek durasi, audio aktif, loudness, true peak dan decode. Jangan menyatakan sudah menonton atau mendengar bila hanya memeriksa metadata.
- Hanya untuk perbandingan: enkode satu master AAC, lalu gabungkan dengan masing-masing video mentah tanpa mengubah frame. Jangan memotong video dengan -shortest untuk menutup bug durasi.

```bash
if [[ $engine == compare ]]; then
  ffmpeg -n -v error -i "$Q/assets/master.wav" -c:a aac -ar 48000 -b:a 160k "$OUT/master.m4a"
  for name in canvas remotion hyperframes; do
    ffmpeg -n -v error -i "$OUT/$name.mp4" -i "$OUT/master.m4a" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart "$Q/exports/r01/$name.mp4"
  done
fi
```

Cek ekspor landscape dengan parameter brief. Gunakan `--seconds` dalam detik desimal atau pecahan, bukan format menit:detik. Untuk vertikal gunakan parameter di bagian tutorial HP, bukan nilai landscape berikut.

```bash
"$P/python-venv/bin/python" "$K/check.py" --seconds 60 --fps 30 --size 1920x1080 "$Q/exports/r01/"*.mp4
```

Script memeriksa codec, resolusi, fps, durasi, jumlah frame, decode dan kesamaan audio antarversi. Jika gagal, perbaiki sumber masalah lalu uji ulang. Laporkan file, engine, ukuran, waktu render aktual dan bagian yang belum terverifikasi. Salin hanya hasil yang diminta ke `~/workspace/your_files/<slug>/`. Simpan source, master, revisi dan preview di project. Jangan sertakan credential, dependency atau input pribadi dalam ZIP tanpa persetujuan.

## Available connectors

Tidak ada connector wajib. Gunakan `spoken_audio` hanya dengan izin pengguna. ElevenLabs berjalan manual melalui audio yang dikirim pengguna.

## Alternatives for better results

Jika Tiny salah mengenali istilah teknis, koreksi berdasarkan rekaman atau gunakan model lokal teruji saat RAM cukup. Bila ingin UI sesuai aplikasi asli, gunakan rekaman layar yang diizinkan. Jika runtime tidak tersedia, berikan naskah atau storyboard dan laporkan prasyarat yang belum terpenuhi.
