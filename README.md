# Motion Graphics Explainer untuk Muse

Skill pendamping `video_production` untuk tutorial aplikasi, demo produk dan penjelasan visual. Pilih Canvas, Remotion atau HyperFrames. Mode perbandingan membuat tiga versi dengan master audio yang sama.

## Sampel tutorial Audacity

| Canvas | Remotion | HyperFrames |
|---|---|---|
| [![Kaset](examples/sample-01-canvas/preview.jpg)](examples/sample-01-canvas/) | [![Mikrofon](examples/sample-02-remotion/preview.jpg)](examples/sample-02-remotion/) | [![Piringan hitam](examples/sample-03-hyperframes/preview.jpg)](examples/sample-03-hyperframes/) |

Klik gambar untuk membuka source. Ketiga sampel memakai timing 60 detik yang sama. Untuk render, siapkan master audio sendiri dan sesuaikan timing mengikuti petunjuk di [SKILL.md](SKILL.md).

## Template perencanaan

Salin [brief video](template/brief.md) dan [storyboard](template/storyboard.md) ke folder kerja pribadi sebelum mengisi data proyek.

## Instalasi

1. Siapkan environment produksi video Muse. Letakkan isi repo di `~/workspace/custom-skills/motion_graphics_explainer/`. Pastikan `skill.yaml` dan `SKILL.md` berada di root folder itu.
2. Verifikasi nama `motion_graphics_explainer` melalui `muse.skill_search`. Baca instruksi skill dan cek engine sebelum merender.
3. Contoh: “Buat tutorial 60 detik tentang cara memotong audio di Audacity. Pakai HyperFrames. Kirim naskah ElevenLabs dulu.” Setelah audio diterima, lanjutkan project yang sama.

## Tutorial vertikal

Contoh: “Buat tutorial Shorts empat langkah untuk merekam layar HP. Pakai mode vertical dan siapkan naskah ElevenLabs.”

Mode `vertical` memakai Remotion 1080×1920, 24 fps. Ubah `src/vertical/src/data.ts` dari root project. Siapkan `src/vertical/public/voice.mp3` dan buat `src/vertical/src/words.json` memakai `speech.py --vertical`. Setiap langkah, hasil dan ajakan penutup mengikuti kata jangkar dari rekaman. Font Poppins beserta OFL dan empat aset audio ada di `vertical/public/`. Video baru tetap membutuhkan narasi dan transkrip sendiri.

## Isi

- `examples/sample-01-canvas/`: ilustrasi kaset, waveform dan interaksi kursor.
- `examples/sample-02-remotion/`: mikrofon SVG, komponen React dan animasi spring.
- `examples/sample-03-hyperframes/`: piringan hitam, antarmuka HTML dan timeline GSAP.
- `project.sh`: salin source pilihan ke project baru dan hubungkan dependency lokal.
- `speech.py`: timestamp kata dari model lokal. `check.py`: periksa ekspor dengan FFmpeg dan FFprobe.

Ketiga contoh berisi storyboard khusus Audacity. Naskah, ilustrasi, durasi dan aksi perlu disesuaikan per brief. Repo tidak menyertakan suara pengguna, master audio, video final, model, browser atau dependency runtime. Gunakan aset sendiri.
