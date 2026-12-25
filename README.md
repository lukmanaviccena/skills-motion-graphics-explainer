# Motion Graphics Explainer untuk Muse

Skill pendamping `video_production` untuk tutorial aplikasi, demo produk dan penjelasan visual. Pilih Canvas, Remotion atau HyperFrames. Mode perbandingan membuat tiga versi dengan master audio yang sama.

## Sampel tutorial Audacity

[Naskah dan prompt di muse-love](https://github.com/lukmanaviccena/muse-love/tree/main/examples/motion-graphics-explainer). Ketiga versi berdurasi 60 detik. Master, video dan gambar pratinjau tidak disertakan di GitHub. Source produksi tetap tersedia di `template/` agar `project.sh` bisa berjalan tanpa mengunduh sampel. Untuk topik baru ikuti [SKILL.md](SKILL.md).

## Template perencanaan

Salin [brief video](template/brief.md) dan [storyboard](template/storyboard.md) ke folder kerja pribadi sebelum mengisi data proyek.

## Instalasi

1. Siapkan environment produksi video Muse. Letakkan isi repo di `~/workspace/custom-skills/motion_graphics_explainer/`. Pastikan `skill.yaml` dan `SKILL.md` berada di root folder itu.
2. Verifikasi nama `motion_graphics_explainer` melalui `muse.skill_search`. Baca instruksi skill dan cek engine sebelum merender.
3. Contoh: “Buat tutorial 60 detik tentang cara memotong audio di Audacity. Pakai HyperFrames. Kirim naskah ElevenLabs dulu.” Setelah audio diterima, lanjutkan project yang sama.

## Tutorial vertikal

Contoh: “Buat tutorial Shorts empat langkah untuk merekam layar HP. Pakai mode vertical dan siapkan naskah ElevenLabs.”

Mode `vertical` memakai Remotion 720×1280, 24 fps. Edit `src/vertical/src/data.ts`, siapkan `assets/master.wav` dan buat `src/vertical/src/words.json` dengan `speech.py --vertical`. Letakkan efek yang diizinkan di master, bukan di segmen. Periksa lisensi aset sebelum distribusi.

## Render di Muse

Dari folder skill jalankan `bash project.sh demo canvas`. Pilihan lain: `remotion`, `hyperframes`, `compare` atau `vertical`. Dari folder project:

1. Sesuaikan storyboard, master, timing dan `project.json`. Default landscape 1280×720, 24 fps, 1 worker. Full HD opsional, maksimum 30 fps.
2. Gunakan `bash render.sh still 2.5` untuk PNG, `bash render.sh preview 0 10` untuk sepuluh detik pertama, atau `bash render.sh preview` untuk seluruh durasi. Pilih `"audio": "none"` bila diminta visual tanpa suara. Periksa contact sheet, subtitle dan gerak.
3. Jalankan `bash render.sh render`. Jika terputus, ulangi perintah. Segmen valid dipakai lagi. Hasil berada di `exports/r01/` bersama laporan.
4. Gunakan `bash render.sh check` untuk QA ulang. Naikkan `revision` sebelum membuat ekspor pengganti.

Uji tanpa browser dari folder skill: `python test.py`. Detail di [SKILL.md](SKILL.md).

## Isi

- `template/canvas/`: ilustrasi kaset, waveform dan interaksi kursor.
- `template/remotion/`: mikrofon SVG, komponen React dan animasi spring.
- `template/hyperframes/`: piringan hitam, antarmuka HTML dan timeline GSAP.
- `project.sh`: salin source pilihan ke project baru dan hubungkan dependency lokal.
- `speech.py`: timestamp kata dari model lokal. `check.py`: periksa ekspor dengan FFmpeg dan FFprobe.

Ketiga contoh berisi storyboard khusus Audacity. Naskah, ilustrasi, durasi dan aksi perlu disesuaikan per brief. Repo tidak menyertakan suara pengguna, master audio, video final, model, browser atau dependency runtime. Gunakan aset sendiri.
