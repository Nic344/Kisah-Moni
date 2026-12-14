# Narasi Bahasa Indonesia

Aplikasi memakai file di folder profil ini sebelum jatuh ke TTS perangkat.

## Profil suara

| Folder | Suara | Karakter |
|---|---|---|
| `boy/` | Edge TTS `id-ID-ArdiNeural` | Laki-laki ramah (prototipe, **dikunci**) |
| `girl/` | Google Translate TTS `id-ID` | Perempuan ramah (prototipe) |
| `adult/` | Edge TTS `id-ID-ArdiNeural`, lebih lambat | Narator dewasa (prototipe, **dikunci**) |

Profil `boy/` dan `adult/` tidak boleh dibuat ulang tanpa persetujuan. Profil
`girl/` memakai Google Translate TTS (perempuan Indonesia) agar berbeda dari
Gadis/Edge TTS; semua file sudah dibekukan sebagai MP3, jadi aplikasi tidak
memanggil layanan TTS saat berjalan.

Semua file adalah **suara sintetis** untuk prototipe. Sebelum rilis komersial,
ganti dengan rekaman voice actor berlisensi. Brief lengkap ada di
`docs/voice-brief.md`. Contoh perbandingan ada di `docs/voice-audition.html`.

## Nama file

Satu set file ada di tiap folder profil:

| File | Isi |
|---|---|
| `p1.mp3` … `p17.mp3` | Narasi tiap halaman cerita (`p11`/`p15` tidak ada karena halaman pilihan memakai `choice-c1`/`choice-c2`) |
| `q1.mp3`, `q2.mp3`, `q3.mp3` | Pertanyaan check-in |
| `q1-right.mp3`, `q2-right.mp3`, `q3-right.mp3`, `quiz-retry.mp3` | Balasan benar dan salah. Tiap kalimat dibacakan utuh dengan contoh suara dari profil yang sama memakai OmniVoice lokal. |
| `feel.mp3` | "Bagaimana perasaanmu sekarang?" |
| `feel-thanks.mp3` | "Terima kasih sudah cerita, ya!" |
| `trusted.mp3` | "Kalau kamu sedih atau takut…" |
| `sticker.mp3` | "Kamu hebat! …" |
| `locked.mp3` | "Minta Bunda atau Ayah…" |
| `home.mp3` | Sapaan beranda |
| `who.mp3` | "Siapa yang memakai HP ini?…" |
| `kultur.mp3` | Fakta budaya (Tahukah kamu) |
| `pantun.mp3` | Pantun pembuka |
| `kata-lutung.mp3`, `kata-berani.mp3`, `kata-adil.mp3`, `kata-maaf.mp3` | Kartu Kata Baru |
| `choice-c1.mp3`, `choice-c2.mp3` | Pertanyaan pilihan |
| `tip-c1.mp3`, `tip-c2.mp3` | Tips Moni saat memilih B |
| `sample.mp3` | Contoh suara di layar tes suara |
| `plus-active.mp3` | Konfirmasi Moni Plus aktif |
| `report.mp3` | "Laporan bulanan siap diunduh." |

Nama file harus **huruf kecil** dan sama persis.

## Membuat ulang aset

```powershell
# 1. Ekspor teks dari js/data/story.js
node tools/export-narration.mjs

# 2. Buat ulang HANYA profil perempuan (Google Translate TTS)
python tools/generate-girl-gtts.py --force

# 3. Build ulang HTML mandiri (audio ikut disisipkan)
node tools/build-standalone.mjs
```

Butuh `gTTS` dan `imageio-ffmpeg`:

```powershell
python -m pip install --user gTTS imageio-ffmpeg
```

Opsi berguna:

```powershell
python tools/generate-girl-gtts.py --only p1 --only sample
python tools/generate-girl-gtts.py --force
```

`--force` menimpa file `girl/` lama. Tanpa `--force`, file yang sudah ada
dilewati. Script ini **tidak pernah** menulis ke `boy/` atau `adult/`.

Untuk membuat ulang profil laki-laki/narator, gunakan
`python tools/generate-narration.py --profile boy` atau `--profile adult`
**hanya setelah ada persetujuan eksplisit**. Jangan memakai `--force` tanpa
persetujuan karena itu menimpa suara laki-laki yang dikunci.

## Spesifikasi audio final

- Format: MP3, mono, 44.1 kHz, 128 kbps
- Loudness: sekitar -16 LUFS
- Jeda akhir: ±300 ms
- Tanpa musik latar — musik/ambience ditambahkan terpisah oleh aplikasi

Aset prototipe memakai 24 kHz mono: Edge TTS 48 kbps untuk `boy/` dan
`adult/`, serta Google Translate TTS 64 kbps untuk `girl/`. Semua cukup untuk
prototipe, tetapi belum memenuhi spesifikasi final di atas.
