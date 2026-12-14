# Voice Brief — Narasi Kisah Moni

## Aset prototipe saat ini

Prototipe memakai tiga set rekaman sintetis dalam Bahasa Indonesia:

| Profil | Suara | Rate |
|---|---|---|
| Laki-laki ramah | Edge TTS `id-ID-ArdiNeural` | -8% |
| Perempuan ramah | Google Translate TTS `id-ID` | normal |
| Narator dewasa | Edge TTS `id-ID-ArdiNeural` | -12% |

File ada di `assets/audio/boy/`, `girl/`, dan `adult/`. Profil laki-laki dan
narator dewasa **dikunci**; jangan membuat ulang tanpa persetujuan. Profil
perempuan sengaja memakai mesin lain (Google Translate TTS) agar tidak lagi
memakai Gadis/Edge TTS. Suara ini sudah fasih Bahasa Indonesia, tetapi **belum**
pengganti final. Brief di bawah tetap menjadi acuan untuk rekaman voice actor
berlisensi.

## Arah suara perempuan

- Perempuan Indonesia dewasa muda (sekitar 25–35 tahun), hangat dan ramah.
- Bukan suara anak, bukan robot, bukan pembaca berita yang kaku.
- Artikulasi jelas, tempo sedang, intonasi bercerita — bukan seperti pengumuman.
- Lembut saat bagian sedih, sedikit lebih hidup saat bagian seru.
- Untuk prototipe saat ini: Google Translate TTS; untuk rilis: voice actor
  perempuan berlisensi dengan arahan di atas.

## Karakter suara laki-laki (acuan naskah)

- **Anak laki-laki Indonesia, usia 8–10 tahun.**
- Natural, polos, ceria, hangat, ekspresif.
- Nada anak-anak yang lembut dan sedikit tinggi.
- **Bukan** orang dewasa yang menirukan anak, **bukan** robot, **bukan** kartun berlebihan.

## Bahasa & artikulasi

- Bahasa Indonesia asli, pengucapan akurat.
- Artikulasi jelas, intonasi natural.
- Setiap kata terdengar jelas untuk anak 5–8 tahun.
- Kecepatan sedang (sekitar 130–150 kata/menit), mudah diikuti.
- Jeda alami; tinggi rendah mengikuti isi kalimat.

## Gaya penyampaian

| Situasi | Sikap |
|---|---|
| Sapaan & pembuka | Ramah, main-main, penuh rasa ingin tahu |
| Bagian seru (badai, lomba ekor) | Bersemangat, tempo sedikit lebih cepat |
| Bagian sedih (Moni diusir, Cici menangis) | Pelan, lembut, menenangkan |
| Pilihan & pertanyaan | Menggoda dengan hangat, seperti mengajak |
| Penutup / sebelum tidur | Tenang, hangat, tempo melambat |

Tujuan: anak merasa **diajak oleh teman sebaya**, bukan dinarasikan orang dewasa.

## Arahan teknis

- Mic condenser, ruangan tanpa gema, jarak ±15 cm.
- Rekam per kalimat/halaman, ambil 2–3 take, pilih yang paling natural.
- Hindari suara sengau, teriak, atau efek robot/auto-tune.
- Format akhir: MP3 mono 44.1 kHz 128 kbps, ±-16 LUFS, jeda akhir 300 ms.

## Referensi gaya

- Seperti anak membaca buku cerita untuk adiknya di kasur.
- Energi ceria tapi tidak hiperaktif.
- Sensitif pada tanda baca: koma = jeda pendek, titik = jeda lebih panjang.
- Kalimat tanya benar-benar terdengar bertanya.

## Daftar rekaman

Lihat `assets/audio/README.md` untuk nama file (`p1.mp3` … `p17.mp3`, `q1.mp3` …).
Teks lengkap tiap halaman ada di `js/data/story.js` (`PAGES`).

## Alternatif AI (prompt perempuan)

Jika nanti memakai ElevenLabs Voice Design untuk profil perempuan, pakai
deskripsi ini:

> A warm Indonesian woman's voice, around 25–35 years old, telling a story to
> children aged 5–8. Friendly, gentle and expressive, with authentic Bahasa
> Indonesia pronunciation and clear articulation. Natural storytelling intonation:
> playful and curious in the opening, lively during the storm, soft and calming in
> sad moments, inviting during questions, and warm at the ending. Moderate pace,
> around 130–150 words per minute. Not a child voice, not a newsreader, not robotic,
> no exaggerated cartoon effect.

Prompt anak laki-laki lama (jika kelak profil laki-laki direkam ulang dengan
persetujuan) tetap tersedia di riwayat brief ini; jangan mengubah profil
laki-laki yang sekarang tanpa izin.

Untuk prototipe, profil perempuan dibuat dengan:

```powershell
node tools/export-narration.mjs
python tools/generate-girl-gtts.py --force
```

Untuk rekaman final, ikuti arah suara di atas dan ganti file di `assets/audio/girl/`.
