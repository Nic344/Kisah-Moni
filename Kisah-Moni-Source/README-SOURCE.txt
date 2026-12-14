KISAH MONI — SOURCE CODE
========================

Paket ini berisi source code prototipe. Untuk sekadar mencoba aplikasi,
gunakan "Kisah-Moni-Siap-Kirim.zip" dan buka Kisah-Moni.html.

CARA MENJALANKAN SOURCE
-----------------------
1. Buka folder "kisah-moni" di terminal/PowerShell.
2. Jalankan:
   python -m http.server 8080 --bind 0.0.0.0
3. Buka browser:
   http://localhost:8080/kisah-moni/
4. Tekan Ctrl+Shift+R dua kali bila cache lama masih muncul.

STRUKTUR PENTING
----------------
- js/data/story.js       -> naskah 17 halaman, pilihan, check-in
- js/screens/            -> layar onboarding, anak, orang tua, langganan
- js/core/audio.js       -> pemutaran narasi + fallback TTS
- css/                   -> token warna dan layout
- assets/audio/          -> audio narasi 3 profil (boy/girl/adult)
- js/data/staging.js     -> posisi tokoh di tiap halaman (HP dan iPad)
- js/data/timings.js     -> waktu tiap kata untuk sorotan kuning
- tools/                 -> impor gambar Drive, waktu kata, audio, build standalone
- docs/                  -> brief suara, sumber naskah, screenshot

GANTI GAMBAR DARI DRIVE
-----------------------
   python -m pip install --user pillow numpy
   python tools/import-drive-art.py <folder-drive>
(isi folder: iPhone/, iPad/, Elements/, Moni/)

AUDIO DIGANTI? HITUNG ULANG SOROTAN KATA
----------------------------------------
   node tools/make-timings.mjs      (butuh ffmpeg)

BUILD ULANG FILE MANDIRI
------------------------
Dari folder "kisah-moni":
   node tools/build-standalone.mjs
Hasilnya: ../Kisah-Moni.html

Prototipe dengan peta layar (panel kiri, bingkai HP dan iPad):
   node tools/build-prototype.mjs
Hasilnya: ../Kisah-Moni-Prototype.html

MEMBUAT ULANG AUDIO PEREMPUAN (opsional)
----------------------------------------
   python -m pip install --user gTTS imageio-ffmpeg
   python tools/generate-girl-gtts.py --force

PENTING: profil laki-laki (boy) dan narator dewasa (adult) memakai Edge TTS
Ardi dan sudah dikunci. Jangan membuat ulang atau mengubah file/rate/pitch
keduanya tanpa persetujuan.

CATATAN
-------
- Aplikasi wajib akun. Route guard ada di js/core/router.js + js/app.js;
  tidak ada mode tamu atau opsi "tanpa akun".
- Prototipe memakai localStorage; belum ada backend.
- Pembayaran dan harga masih simulasi.
- Audio masih sintetis; ganti dengan rekaman berlisensi sebelum rilis.
- Brief suara: docs/voice-brief.md
- Perbandingan suara perempuan: docs/voice-audition.html
