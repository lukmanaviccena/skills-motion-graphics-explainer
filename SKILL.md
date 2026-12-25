# Motion Graphics Explainer

Buat tutorial aplikasi, demo UI, screencast beranotasi atau penjelasan visual. Baca `video_production` dan adapter engine yang relevan lewat `muse.skill_search`. Gunakan setup persisten yang sudah lulus uji. Jangan instal ulang tool, mengganti browser internal, mengunggah data, memakai layanan berbayar atau memublikasikan tanpa persetujuan.

## Tentukan hasil

- Ikuti brief, bahasa dan aset pengguna. Default video baru: landscape 1280×720, 24 fps, durasi mengikuti brief dan master. Untuk vertikal, susun ulang UI, teks dan area aman di 720×1280, jangan meregangkan layout.
- Bila hanya meminta naskah, storyboard atau evaluasi, kirim itu saja. Bila konteksnya revisi, buka `project.json` yang sesuai. Jangan mengulang pertanyaan yang sudah terjawab.
- Bila suara belum dipilih dan belum ada rekaman, tanya sekali: “Pakai suara lokal atau mau naskah untuk ElevenLabs?” Utamakan audio yang sudah dikirim. Tanpa narasi, lewati transkripsi. Gunakan timing manual. Jika pengguna meminta visual tanpa suara, atur "audio": "none" di project.json. Jangan menambahkan track hening. Untuk produksi dengan suara gunakan "audio": "master". Untuk vertikal, buat daftar kata beserta waktu manual di `src/words.json` agar jangkar tetap berfungsi.
- ElevenLabs manual: kirim satu blok teks siap salin tanpa judul, nomor adegan, tag, instruksi efek atau timestamp. Untuk satu menit coba 115–130 kata, sisakan waktu demonstrasi dan jeda. Ini estimasi, bukan jaminan durasi. Simpan brief dan naskah, tunggu audio. Jangan meminta API key. Setelah audio diterima lanjutkan topik yang sama.
- Lokal: rekaman pengguna atau TTS offline yang sudah teruji dan hak pakainya sesuai. Jangan pakai suara, karakter atau identitas project sebelumnya tanpa izin.

## Pilih satu engine

| Pilihan | Cocok untuk | Contoh di repo |
|---|---|---|
| `canvas` | Default bila tersedia. Grafik prosedural, waveform, ilustrasi bergerak, kontrol per frame | `template/canvas`: kaset, hijau gelap, lime dan oranye |
| `remotion` | UI modular, SVG, data dinamis, komponen React dan spring | `template/remotion`: editorial krem, mikrofon, biru dan oranye |
| `hyperframes` | Layout HTML/CSS, demonstrasi antarmuka, tipografi dan timeline GSAP | `template/hyperframes`: vinyl, navy, mint dan coral |
| `vertical` | Tutorial HP, Shorts/Reels 3–5 langkah. Default untuk tutorial langkah singkat 9:16 | Remotion 720×1280, 24 fps, Poppins, mockup HP, kartu progres, hasil dan CTA |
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

## Konfigurasi dan durasi

Edit project.json di folder project. Jangan mengubah engine setelah membuat project. Gunakan slug yang sama dengan nama folder, language sesuai bahasa narasi, workers 1, revision r01, r02, dan seterusnya. Simpan versi runtime di runtimeVersion bila dependency berubah tanpa lockfile.

- Landscape: format landscape, width 1280, height 720. Vertical: format vertical, width 720, height 1280. Full HD 1920×1080 atau 1080×1920 hanya bila diminta dan kapasitas memadai. Ruang desain internal tetap Full HD.
- fps 24, maksimal 30. HyperFrames dan compare: gunakan 24, 25 atau 30. duration dalam detik, frame dibulatkan sekali. Sesuaikan akhir narasi, jeda dan master hingga selisih maksimal satu frame. Jangan meregangkan caption untuk mengejar target.
- 15–60 detik: satu tujuan, bukti hasil, satu penutup. 1–3 menit: pecah menjadi pertanyaan dan demonstrasi. 3–10 menit atau lebih: bagi per bab, tentukan bukti visual per ide, kembalikan konteks setelah perpindahan bab. segmentSeconds 30 untuk cache, bukan panjang adegan. Batas segmen tidak boleh memicu transisi.
- normalize true untuk campuran baru. false hanya untuk master yang levelnya harus dipertahankan. Untuk contoh Audacity asli gunakan 1920×1080, 30 fps, 60 detik, normalize false.

## Tutorial HP vertikal

Untuk mode `vertical` gunakan bagian ini untuk menyiapkan adegan sebelum pipeline bersama. Pilih mode ini untuk tutorial singkat bertahap, bukan semua brief 9:16. Mode `compare` tetap membandingkan hanya tiga engine landscape. Jangan aktifkan dua skill tutorial untuk satu project.

1. Sebutkan manfaat atau hasil konkret di hook. Susun 3–5 langkah yang masing-masing mengubah keadaan layar. Target 30–45 detik, panjang final mengikuti rekaman. Tutup dengan bukti hasil dan satu ajakan relevan. Tentukan jangkar unik, satu kata per adegan, misalnya Pertama, Kedua, Ketiga, Hasilnya, Simpan. Hindari menyebut jangkar lebih awal. Jika audio sudah ada, pilih kata yang benar-benar terucap. Jangan mengubah ucapan agar cocok dengan contoh.
2. Di `src/vertical/src/data.ts` ubah seluruh isi VIDEO termasuk judul, badge sesuai jumlah langkah, kartu pendek, warna, ikon, jangkar, hasil dan CTA. Pilih jenis layar: `type` untuk teks yang diketik, `mic` untuk gelombang suara, `chips` untuk potongan kata, `render` untuk progres dengan tracks, `icon` untuk ikon dan label. Jika butuh interaksi lain, buat adegan sesuai brief. Jangan menyajikan mockup sebagai rekaman aplikasi nyata.
3. Siapkan src/vertical/src/words.json berbentuk array {w,s,e} berurutan. Jaga jarak jangkar minimal 0,5 detik. Atur duration sampai akhir master, setidaknya waktu akhir kata terakhir ditambah VIDEO.tailSeconds. Sinkronkan efek berizin dengan jangkar di master, bukan di setiap segmen. Aset di public/sfx tidak dimainkan otomatis. Verifikasi izin lewat daftar ASET.md di folder skill sebelum pemakaian atau distribusi.

## Naskah, suara dan sinkronisasi

1. Simpan naskah di `assets/narasi.txt`, audio asli dan bahan pengguna di `assets/`. Periksa format, durasi, kanal dan level dengan FFprobe/FFmpeg. Jangan mengubah file asli. Untuk tutorial nyata, cek versi aplikasi, label menu dan hasil tiap langkah. Minta screenshot jika detail penting tidak dapat diverifikasi. Tandai UI rekonstruksi dan hasil sintetis sebagai simulasi. Samarkan data pribadi.
2. Buat `assets/voice-final.wav` dari salinan narasi. Jika durasi fleksibel ikuti ucapan. Jika durasi tetap, rapikan jeda tanpa memotong fonem. Gunakan `atempo` seperlunya tanpa mengubah pitch. Jika perlu dipercepat lebih dari 12% atau isi harus dipangkas, minta persetujuan atau tawarkan naskah revisi. Sisipkan ruang demonstrasi sebelum transkripsi. Contoh perbandingan: gunakan sumber sama, ubah hanya variabel yang ditunjukkan.
3. Transkripsikan **narasi final tanpa musik**. `speech.py` memakai FFmpeg untuk membaca stream audio pertama menjadi array float32 mono 16 kHz. Jalur ini tidak membuka file lewat PyAV. Jangan jalankan Whisper bersamaan dengan render berat. Contoh untuk revisi pertama:

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
K="$HOME/workspace/custom-skills/motion_graphics_explainer"
cd "$P/projects/demo-audio"
py="$P/python-venv/bin/python"
lang=$("$py" -c 'import json; print(json.load(open("project.json"))["language"])')
mode=$("$py" -c 'import json; print(json.load(open("project.json"))["engine"])')
args=(); dest=work/words-r01.json
if [[ $mode == vertical ]]; then args+=(--vertical); dest=src/vertical/src/words.json; fi
"$py" "$K/speech.py" assets/voice-final.wav "$P/models/faster-whisper-tiny" "$dest" --lang "$lang" "${args[@]}"
```

4. Cocokkan `lines` dengan audio dan naskah. Koreksi kata asing, singkatan, angka dan timestamp. Baris berisi pasangan `[detik, kata]` sejak awal video. Di mode compare, gunakan satu sumber timing terkoreksi untuk ketiga engine. Pastikan awal kata sesudah cuplikan tidak jatuh sebelum akhir cuplikan. Tampilkan 2–5 kata per grup, sorot kata aktif. Untuk jeda panjang, gunakan waktu akhir `words[].e` dari `speech.py` untuk menyembunyikan grup sebelum grup berikutnya. Gunakan waktu kata terakhir `voiceEnd` untuk menentukan akhir. Buat ulang jika audio berubah. Tanpa narasi, buat teks langkah manual dan hilangkan subtitle yang tidak dipakai.
5. Simpan assets/master.wav 48 kHz sepanjang video. Gabungkan hanya bahan yang diizinkan. Utamakan kejelasan ucapan, hentikan musik saat tes dengar. Jangan memotong rekaman, menimpa master atau menyamakan jeda yang disengaja dengan kerusakan. Target campuran baru −14 ±1 LUFS, true peak ≤−1,5 dBTP.

## Storyboard dan implementasi

Tulis `storyboard.md` dengan waktu mulai/akhir, kutipan jangkar, visual, aksi kursor, transisi dan suara tiap adegan. Untuk tutorial satu menit gunakan masalah nyata, tunjukkan hasil yang dituju, peragakan langkah, buktikan perbedaan lalu beri batasan praktis. Untuk topik non-UI ganti kursor dan menu dengan diagram atau objek yang menjelaskan proses. Jangan memaksa aplikasi, kaset atau mikrofon ke topik lain.

**Ketiga contoh adalah source editable, bukan generator otomatis.** Ganti isi, branding contoh, ilustrasi, judul, ukuran, aksi dan seluruh waktu adegan. Mengganti audio atau `lines` saja tidak cukup. Jangan sisakan teks, demo, klik atau jangkar Audacity jika topik berubah.

- Satu sumber landscape: assets/timing.json. Pindahkan lines terkoreksi ke sana. Ganti demo, cues dan peaks sesuai bahan. Hapus cabang tes dengar dari semua adegan bila tidak relevan. timing.js, timing.json di src dan settings.json adalah hasil turunan, jangan edit. Jangan menyisipkan masukan pengguna sebagai kode atau HTML mentah.
- Canvas di Linux: utamakan akun non-root dengan sandbox. Hanya jika VM mewajibkan root, container terisolasi dan semua kode serta aset lokal sudah diperiksa, jalankan perintah dengan awalan `MUSE_CANVAS_TRUSTED_ROOT=1`. Chrome akan berjalan tanpa sandbox. Jangan gunakan untuk konten asing atau mengaktifkannya di CORE.
- Untuk contoh Audacity Canvas, isi `demo` dengan dua waktu mulai, `demoDur` dengan panjang masing-masing cuplikan yang sama dalam detik (default 1,22), `cues["56"]` saat label berganti dan `cues["59.84"]` saat penutup mulai. Ukur dari master. Jangan salin waktu sampel ke rekaman lain. Jaga kedua cuplikan pada skala visual sama. Periksa label simulasi dan transisi dengan preview.
- Canvas: ubah primitives.js, scenes.js, starts, draw(t) dan index.html. Pakai waktu absolut, seed tetap dan font lokal. Jangan ubah renderer untuk mengganti konten.
- Remotion: edit Film, Panel, start, SVG dan caption di index.jsx. Contoh Audacity membaca demo dan demoDur seperti Canvas. Isi cues dengan waktu aktual: "39.74" untuk Ctrl+A, "45.96" saat 12 dB tercapai, "47.06" untuk Preview dan "50.98" untuk OK. Kunci ini ID storyboard contoh, bukan waktu rekaman baru. Gunakan frame/fps dan durasi komposisi dari settings.json. Pertahankan skala desain.
- HyperFrames: edit index.html dan film.js. Pertahankan token %%WIDTH%%, %%HEIGHT%%, %%SCALE%%, %%SECONDS%% dan %%CLIP%%. Ubah T, titles, scene dan gerak GSAP. Gunakan satu timeline paused bernama tl yang bisa dilompat ke waktu absolut tanpa bergantung pada playback. HyperFrames 0.10.58 memakai --start dan --end dengan akhir eksklusif. %%CLIP%% dan %%SECONDS%% sama-sama durasi penuh. Jangan menambahkan offset seek kedua. Tampilkan adegan pertama lewat CSS sejak frame 0 dan sembunyikan adegan lain sampai gilirannya. Untuk Audacity gunakan demoDur dan cues seperti pada Remotion. Periksa pembuka pada frame 0 dan detik 2,5, serta dua sisi setiap sambungan. Lint seluruh komposisi, jangan abaikan warning. Jangan memuat media dari internet.
- Pakai Poppins lokal (`vertical/public/fonts`, OFL; `project.sh` menyalinnya ke folder engine), kontras tinggi dan area aman minimal 5%. Pisahkan area judul, demonstrasi dan subtitle. Jaga urutan kursor bergerak, klik, respons UI. Jangan menutup kontrol dengan subtitle atau memotong teks. Setiap perubahan visual harus membantu menjelaskan narasi.

## Gerak yang menjelaskan

Pilih satu bahasa visual sesuai materi. Untuk tutorial UI perlihatkan posisi awal, input dan hasil. Untuk ilustrasi flat vector atau isometrik, gerakkan bagian yang sedang dibahas. Pada diagram ilmiah, blueprint atau whiteboard, bangun jalur dan label seiring penjelasan. Untuk data, pertahankan sumbu, satuan, sumber dan skala. Untuk editorial dan tipografi kinetik, tekankan istilah kunci saja. Untuk produk, tunjukkan penggunaan dan perubahan yang dapat dibuktikan.

Contoh internet: ikuti permintaan dari HP menuju router, DNS dan server. Perbesar alamat yang dicari, bedakan jalur balasan, susun paket menjadi halaman di HP. Jangan mengganti judul di atas diagram diam selama satu paragraf. Setiap perubahan ide perlu bukti visual. Gunakan gerakan kecil untuk menunjukkan status, bukan sekadar menghindari deteksi freeze. Sisakan jeda baca yang disengaja dan catat timecode di storyboard.

## Eksekusi dan QA

Ganti demo-audio dengan slug aktual pada setiap blok. Cek disk, RAM, cgroup dan swap sesuai video_production. Sisakan 5 GiB setelah estimasi source, cache, salinan sementara dan hasil. Di bawah 1 GiB cek ulang tiga kali per 30 detik, lakukan satu still dulu. Hanya uji kecil satu engine ≤10 detik jika aman dan minimal 512 MiB. Tunda produksi bila RAM tidak pulih. Hindari Whisper, browser lain dan encode berat bersamaan.

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
bash "$P/projects/demo-audio/render.sh" preview
```

Preview seluruh timeline pada 640×360 atau 360×640. Tinjau awal, tengah, akhir, batas segmen, caption dan posisi klik. Untuk video panjang, mulai dengan `bash render.sh still 2.5` lalu `bash render.sh preview 0 10` dari folder project. Waktu dalam detik, akhir eksklusif, potongan minimal 1 detik. Still tidak membutuhkan rekaman. Potongan memakai audio master tanpa normalisasi ulang dan boleh berisi jeda. Frame tetap mengikuti waktu absolut. Simpan hasil di previews/<revision>/<mode>-<awalFrame>-<akhirFrame>/. HyperFrames bisa memperingatkan gsap_tween_exceeds_duration untuk aksi di luar segmen: periksa terhadap timeline penuh sebelum mengubah gerakan. Jangan mengubah master asli. Setelah persetujuan:

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
bash "$P/projects/demo-audio/render.sh" render
```

Untuk Remotion landscape, bundle yang sama dipakai lintas segmen, preview dan ekspor bila input visual cocok. Catat bundleSeconds (pembuatan atau verifikasi), bundleReused (null bila semua segmen tersedia), visualEncodeSeconds (render dan encode bersama). Jangan menambahkan angka ini lagi ke seconds. Jika cache bundle rusak, arsipkan folder work/bundle-<hash> dan file .sha256 pasangannya sebelum mencoba lagi. Jangan membagikan cache.

Jika terputus, ulangi perintah. Segmen di work diperiksa dengan SHA-256. Source, config visual, browser atau lockfile berubah: buat cache baru. Perubahan audio saja tidak menggugurkan visual. Pipeline merender tanpa audio, menggabungkan video tanpa encoding ulang, lalu memasang AAC 192 kbps yang sama. Revisi ekspor yang sudah ada memerlukan revision baru. Jangan menghapus cache atau backup tanpa izin.

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
bash "$P/projects/demo-audio/render.sh" check
```

Catat hash master dari benchmark.json untuk perbandingan lintas engine. Pisahkan waitSeconds dari waktu proses. qaSeconds mencatat QA otomatis setelah muxing, bukan waktu menonton. visualEncodeSeconds mencakup seluruh proses CLI visual termasuk startup dan encoding, bukan pengukuran encoder terpisah. Di Linux maxChildRssMiB adalah RSS maksimum satu proses anak, bukan total RAM seluruh job. Bedakan render ulang setelah penundaan RAM dari resume segmen (reused > 0). Periksa exports/<revision>/qa-*/qa.json, qa.md, contact sheet JPG dan benchmark.json saat render. QA memeriksa decode, frame, sinkronisasi, FastStart, H.264 yuv420p BT.709, AAC stereo 48 kHz, level dan hash audio. Periksa manual setiap freeze ≥3 detik dan hitam ≥0,25 detik di review. Koreksi jika tidak disengaja. Gerakan progress bisa menyamarkan adegan statis. Contact sheet bukan pengganti review seluruh adegan. Laporkan waktu render aktual, frame yang dipakai ulang, RAM dan keterbatasan pengukuran. Jangan menganggap uji singkat sebagai bukti performa durasi panjang.

Script memeriksa codec, resolusi, fps, durasi, jumlah frame, decode dan kesamaan audio antarversi. Jika gagal, perbaiki sumber masalah lalu uji ulang. Laporkan file, engine, ukuran, waktu render aktual dan bagian yang belum terverifikasi. Salin hanya hasil yang diminta ke `~/workspace/your_files/<slug>/`. Simpan source, master, revisi dan preview di project. Jangan sertakan credential, dependency atau input pribadi dalam ZIP tanpa persetujuan.

## Available connectors

Tidak ada connector wajib. Gunakan `spoken_audio` hanya dengan izin pengguna. ElevenLabs berjalan manual melalui audio yang dikirim pengguna.

## Alternatives for better results

Jika Tiny salah mengenali istilah teknis, koreksi berdasarkan rekaman atau gunakan model lokal teruji saat RAM cukup. Bila ingin UI sesuai aplikasi asli, gunakan rekaman layar yang diizinkan. Jika runtime tidak tersedia, berikan naskah atau storyboard dan laporkan prasyarat yang belum terpenuhi.