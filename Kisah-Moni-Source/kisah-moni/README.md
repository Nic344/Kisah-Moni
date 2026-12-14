# Kisah Moni — Prototype Android (PWA)

Prototype interaktif **28 layar** sesuai *Kisah Moni PRD v2*, dibungkus sebagai PWA
sehingga bisa dibuka di HP dan dipasang ke home screen.

> Status: **draft prototype v4** — naskah 17 halaman, pilihan, check-in, dan konten
> orang tua sudah disamakan dengan `docs/story-script-source.md`; visual & interaksi
> di-upgrade ke arah "kompetitor-grade" (lihat §10 & §14). Masih mengikuti Stage A di
> plan Android/iOS (validasi alur, data contoh, pembayaran disimulasikan, tanpa AI live).

---

## 1. Cara menjalankan

Aplikasi memakai ES Module, jadi **tidak bisa dibuka lewat `file://`** (klik dua kali).
Perlu server statis kecil.

```powershell
# dari folder project
python -m http.server 8080 --bind 0.0.0.0
```

Lalu buka:

| Perangkat | Alamat |
|---|---|
| Laptop ini | http://localhost:8080/kisah-moni/ |
| HP di Wi-Fi yang sama | http://IP-LAPTOP:8080/kisah-moni/ |

Cek IP laptop: `ipconfig` → lihat *IPv4 Address* pada adapter Wi-Fi.

### Memasang di HP Android
Service worker (mode offline + tombol Install) hanya aktif di **HTTPS** atau `localhost`.
Untuk memasang sebagai aplikasi:

1. Unggah folder `kisah-moni/` ke hosting statis gratis (Netlify Drop, Vercel, GitHub Pages, Cloudflare Pages).
2. Buka URL HTTPS-nya di Chrome Android → menu ⋮ → **Tambahkan ke layar utama**.

Di jaringan lokal (http) aplikasi tetap jalan, hanya tanpa cache offline.

---

## 2. Peta layar vs PRD

| # | Layar PRD | File | Status |
|---|---|---|---|
| 1 | Splash | `screens/onboarding.js` | ✅ |
| + | Welcome / layar pertama | `screens/onboarding.js` | ✅ tambahan |
| + | Login orang tua | `screens/onboarding.js` | ✅ tambahan |
| + | Verifikasi kode (OTP) | `screens/onboarding.js` | ✅ tambahan |
| 2 | Who is using? | `screens/onboarding.js` | ✅ |
| 3 | Parent sign-up | `screens/onboarding.js` | ✅ (wajib akun, tanpa mode tamu) |
| 4 | Child profile | `screens/onboarding.js` | ✅ |
| 5 | Pick Moni (3 warna) | `screens/onboarding.js` | ✅ |
| 6 | Home | `screens/child.js` | ✅ |
| 7 | Story cover | `screens/child.js` | ✅ |
| 8 | Reader (17 halaman) | `screens/child.js` | ✅ |
| 9 | Kata Baru (overlay) | `screens/child.js` | ✅ 4 kata |
| 10 | Choice moment | `screens/child.js` | ✅ 2 momen |
| 11 | Moni pause + Try again | `screens/child.js` | ✅ |
| 12 | Pause menu | `screens/child.js` | ✅ (sheet) |
| 13 | Culture corner | `screens/child.js` | ✅ (sheet) |
| 14 | Check-in 3 pertanyaan | `screens/child.js` | ✅ + pertanyaan perasaan |
| 15 | Who can I tell? | `screens/child.js` | ✅ |
| 16 | Sticker | `screens/child.js` | ✅ |
| 17 | Parent gate | `screens/parent.js` | ✅ (perkalian ditulis dengan kata) |
| 18 | Dashboard | `screens/parent.js` | ✅ |
| 19 | Story preview | `screens/parent.js` | ✅ |
| 20 | Parent guide | `screens/parent.js` | ✅ |
| 21 | Privacy & data | `screens/parent.js` | ✅ ekspor + hapus |
| + | **Akun & ganti akun** | `screens/parent.js` | ✅ tambahan |
| 22 | Locked story (anak) | `screens/child.js` | ✅ tanpa harga |
| 23 | Langganan | `screens/plans.js` | ✅ |
| 24 | Confirm & checkout | `screens/plans.js` | ✅ disimulasikan |
| 25 | Payment success | `screens/plans.js` | ✅ |
| 26 | Payment failed | `screens/plans.js` | ✅ |
| 27 | Manage subscription | `screens/plans.js` | ✅ batal 2 ketukan |
| 28 | Laporan Perkembangan | `screens/plans.js` | ✅ tanpa skor |

---

## 3. Struktur file

```
kisah-moni/
├─ index.html
├─ manifest.webmanifest
├─ sw.js
├─ css/
│  ├─ tokens.css        # warna, radius, ukuran tap 56px
│  └─ app.css
├─ js/
│  ├─ app.js            # daftar rute + start
│  ├─ core/
│  │  ├─ router.js      # tumpukan layar (padanan go_router)
│  │  ├─ store.js       # state (padanan Riverpod)
│  │  └─ audio.js       # File narasi + TTS cadangan + SFX
│  ├─ data/story.js     # 17 halaman, 2 pilihan, check-in, fakta budaya
│  ├─ ui/
│  │  ├─ kit.js         # komponen (tombol, appbar, sheet, toast)
│  │  ├─ characters.js  # vektor tokoh (placeholder art)
│  │  └─ scene.js       # 5 background + varian cuaca
│  └─ screens/
│     ├─ onboarding.js  # PRD 1-5
│     ├─ child.js       # PRD 6-16, 22
│     ├─ parent.js      # PRD 17-21
│     └─ plans.js       # PRD 23-28
├─ tools/                # export teks, generator audio, build standalone
└─ assets/
   ├─ audio/             # boy/ girl/ adult/ (MP3 Bahasa Indonesia)
   └─ icon.svg, icon-192.png, icon-512.png
```

Nama folder mengikuti `lib/features/...` di plan Android supaya mudah dipindah ke Flutter.

---

## 4. Alat bantu pengujian

Buka layar tertentu langsung lewat query string:

```
index.html?s=home
index.html?s=reader&page=11
index.html?s=plans
index.html?s=checkout&cycle=yearly
index.html?s=manage
```

Daftar rute: `splash, welcome, login, otp, who, parentsignup, childprofile, pickmoni, home, storycover,
reader, checkin, trusted, sticker, lockedstory, gate, dashboard, storypreview,
guide, privacy, plans, checkout, paysuccess, payfailed, manage, report, account`.

**Akun wajib:** rute anak dan orang tua hanya bisa dibuka setelah login. Deep
link seperti `?s=home` atau `?s=reader` akan diarahkan ke `login` jika belum ada
sesi aktif. Tidak ada tombol “tanpa akun” atau mode tamu.

Di desktop: `Esc` = tombol kembali.

---

## 5. Alur layar vs flowchart FigJam

| Node di flowchart | Layar di app |
|---|---|
| Splash → First time? | `splash` (otomatis; user lama langsung ke Home) |
| Onboarding | `welcome` → `login` / `who` → `parentsignup` → `childprofile` (wajib akun) |
| Check profile | `childprofile` |
| Pick Moni color | `pickmoni` |
| Home | `home` |
| Home → story card | `storycover` |
| Story detail → Listen | `reader` (halaman 1–17) |
| Reader → Kata Baru card | overlay `newcard` |
| Reader → Choice page | `reader` halaman 11 & 15 + `pausedlg` |
| Reader → Culture corner | tombol "Tahukah kamu?" → sheet |
| Setelah halaman 17 | `checkin` → `trusted` → `sticker` |
| Home → lock icon | `gate` |
| Parent mode → Dashboard | `dashboard` |
| Dashboard → Story preview | `storypreview` |
| Dashboard → Privacy and data | `privacy` |
| Dashboard → Langganan | `plans` |
| Dashboard → Parent guide | `guide` |
| Dashboard → Growth report Plus | `report` |
| Langganan → Checkout | `checkout` |
| Paid? → No | `payfailed` |
| Paid? → Yes | `paysuccess` |
| Home → locked card | `lockedstory` |

Catatan: flowchart menggambar `Reader → Who can I tell? → Sticker` tanpa check-in.
PRD layar 14 menempatkan **check-in 3 pertanyaan** sebelum "Who can I tell?", jadi
urutan di app mengikuti PRD: `reader 17 → checkin → trusted → sticker`.

## 6. State interaktif

Semua elemen yang bisa ditekan punya tiga state:

| State | Perilaku |
|---|---|
| **Hover** (desktop, `@media (hover: hover)`) | naik 2–3px, border jadi hijau, bayangan muncul |
| **Pressed** (`:active`, Android) | mengecil 0.92–0.97, umpan balik langsung |
| **Focus** (`:focus-visible`) | cincin hijau 3px untuk keyboard/TalkBack |

Berlaku untuk: tombol, ikon, chip, kartu cerita, kartu terkunci, pilihan A/B,
jawaban check-in, wajah perasaan, tab bar, keypad gate, avatar, warna Moni,
tombol play, kata bercahaya, dan kartu "siapa yang memakai".

Target sentuh anak minimal **56px** (chip, tombol, kartu pilihan); mode orang tua
memakai 44px agar lebih ringkas.

### Animasi

Karena penggunanya anak 5–8 tahun, hampir semua layar punya gerak:

| Tempat | Animasi |
|---|---|
| Splash | Moni mengambang, glow berdenyut, titik memuat |
| Kartu beranda | awan bergerak, daun jatuh, kilau, Moni idle + melambai |
| Layar cerita | awan, bintang berkelip, kunang-kunang, sulur melambai |
| Ganti halaman | teks masuk memudar + naik |
| Check-in benar | Moni melompat, cincin emas, **24 monyet** masuk dari kiri/kanan/atas/bawah, beberapa **bergelantungan terbalik**, 5 pisang terbang, konfeti, jawaban diberi centang |
| Check-in salah | Moni menunduk + tetesan air mata, lalu kembali memberi petunjuk |
| Pindah pertanyaan | **splash radial** penuh layar + Moni melompat + label "Pertanyaan 2" |
| Opsi jawaban | ilustrasi khusus (dumbbell, bunga, hati, tangan minta tolong, monyet mengintip, monyet tidur) |
| Pilihan A/B | kartu muncul bergantian |
| Stiker | Moni melompat, stiker berdenyut, konfeti, 8 kilau |
| Plus aktif | konfeti + Moni melompat terus |
| Semua tombol | hover naik, pressed mengecil |

Semua animasi otomatis berhenti bila perangkat mengaktifkan *Reduce Motion*.

## 7. Yang disimulasikan (jangan dianggap final)

| Bagian | Di prototype | Di build asli |
|---|---|---|
| Narasi | Web Speech API (`id-ID`) | Audio prarilisan di CDN, tidak ada AI live |
| Gambar | Vektor v2 orisinal (bukan placeholder polos) | Ilustrasi final + Rive/Lottie |
| Pembayaran | Tombol "Bayar" palsu, selalu berhasil + 1 frame gagal | Google Play Billing 8+, verifikasi token di server |
| Harga | Rp29.000/bulan, Rp289.000/tahun (**contoh**) | Ditetapkan setelah estimasi Cloud |
| Data | `localStorage` di perangkat | PostgreSQL + Cloud Run (Jakarta) |
| Akun | Email/HP tanpa verifikasi | OTP + sesi pendek |
| Laporan | Dihitung di klien | Aturan deterministik di server |
| Gate | Perkalian, misal "empat belas × tujuh" | Tetap diuji ke orang tua sebelum rilis |

### Catatan penting dari plan iOS
PRD memakai **penjumlahan 2 digit** sebagai parent gate. Plan iOS §16.2 menyatakan gate
itu belum tentu cukup (anak 5–8 bisa menjawab). Sejak revisi Desember 2026 gate memakai
**perkalian angka belasan dengan angka 3 sampai 8, ditulis dengan kata** (contoh: "empat
belas × tujuh = ?"). Anak 5–8 tahun belum belajar perkalian. Tetap uji ke orang tua sebelum rilis.

---

## 8. Penyimpangan sadar dari PRD

1. **Data disimpan** di `localStorage` (PRD: prototype tidak menyimpan apa pun).
   Tujuannya agar progres tidak hilang saat halaman di-refresh ketika demo.
   Hapus lewat *Privasi & data → Hapus semua data*.
2. **Plus tetap ditampilkan** (sesuai PRD 22–28), padahal plan iOS menyarankan
   Plus disembunyikan di v1.0 sampai ada konten berbayar lengkap.
3. **Audio prototipe memakai suara sintetis**: tiga set suara Bahasa Indonesia
   (Ardi untuk laki-laki/narator, Google Translate TTS untuk perempuan) sudah
   disertakan, tetapi belum rekaman voice actor final.
4. **Naskah cerita mengikuti sumber** (`docs/story-script-source.md`) dan sudah
   disamakan dengan `js/data/story.js`, tetapi belum direview penjaga cerita anak
   atau ahli budaya Sunda, sesuai syarat di PRD §12.
5. **Fakta budaya** (lutung Jawa) perlu diverifikasi ke sumber lokal.
6. **Kontak perlindungan anak** di layar Panduan masih placeholder.
7. **Harga langganan** Rp29.000/bulan dan Rp289.000/tahun masih contoh; belum
   ditetapkan setelah estimasi biaya Cloud.

---

## 9. Kalau layar kosong (troubleshooting)

Gejala: bingkai HP muncul, isinya krem kosong, jam di status bar tetap `09:41`.

Penyebab: **file HTML-nya terbuka, tapi server mati / dibuka lewat `file://`**, jadi
JavaScript tidak pernah dijalankan. ES Module tidak boleh dibuka langsung dari file.

Perbaikan:

1. Jalankan `start-kisah-moni.bat` (double-click) di folder project, atau:
   `python -m http.server 8080 --bind 0.0.0.0`
2. Buka **http://localhost:8080/kisah-moni/** (bukan preview file, bukan `file://`).
3. `Ctrl+Shift+R` dua kali untuk membuang cache service worker lama.

Kalau jam di status bar berubah mengikuti waktu sekarang, berarti app sudah jalan.

## 10. Suara narasi

Narasi sekarang memakai **file MP3 Bahasa Indonesia**, bukan suara perangkat.
Tiga profil tersedia:

| Profil | Suara | Rate | Karakter |
|---|---|---|---|
| Laki-laki ramah (default) | Edge TTS `id-ID-ArdiNeural` | -8% | Ceria, hangat |
| Perempuan ramah | Google Translate TTS `id-ID` | normal | Jelas, hangat |
| Narator dewasa | Edge TTS `id-ID-ArdiNeural` | -12% | Tenang |

Profil laki-laki dan narator dewasa **dikunci**: jangan membuat ulang atau
mengubah file/rate/pitch-nya tanpa persetujuan. Profil perempuan memakai mesin
berbeda (Google Translate TTS) agar tidak lagi memakai Gadis/Edge TTS.

File ada di `assets/audio/boy/`, `girl/`, dan `adult/`. Aplikasi memutar file
sesuai profil; kalau tidak ada, baru TTS perangkat sebagai jaring pengaman.
Karena itu aksen Inggris tidak lagi muncul selama file audio tersedia.

Ganti suara: saat membaca cerita → tombol **Jeda (II)** → **🎙️ Suara** →
*Laki-laki ramah / Perempuan ramah / Narator dewasa*. Pilihan langsung dicoba
dan disimpan. (Layar tes suara terpisah sudah dihapus.)

Narasi tetap dipecah per kalimat hanya saat jatuh ke TTS. Perubahan mood,
jeda, dan intonasi sudah terekam di MP3, jadi hasilnya konsisten.

### Membuat / mengganti aset

```powershell
node tools/export-narration.mjs          # teks dari js/data/story.js
python tools/generate-girl-gtts.py --force # HANYA profil perempuan
node tools/build-standalone.mjs          # build ulang HTML mandiri
```

Butuh `gTTS` dan `imageio-ffmpeg`:
`python -m pip install --user gTTS imageio-ffmpeg`.

Untuk rekaman final, ganti file di folder profil dengan rekaman voice actor
berlisensi; nama file tetap sama. Brief ada di `docs/voice-brief.md`, daftar
file di `assets/audio/README.md`, dan contoh perbandingan suara perempuan di
`docs/voice-audition.html`.

**Catatan rilis:** suara sintetis ini aset prototipe. Sebelum rilis komersial,
ganti dengan rekaman berlisensi dan penuhi spesifikasi audio final (44.1 kHz,
128 kbps, sekitar -16 LUFS).

## 11. Akun & ganti akun

Aplikasi **wajib memakai akun orang tua**. Tidak ada mode tamu, tombol
“tanpa akun”, atau deep link yang bisa melewati login. Semua layar anak dan
orang tua dijaga oleh route guard di `js/core/router.js`.

Tab **Akun** (ikon dua orang) di mode orang tua:

- Menampilkan akun aktif + sejak kapan
- Daftar akun di perangkat dengan tombol **Ganti**
- **+ Tambah akun lain** → login dengan email/HP lain
- **Keluar dari akun ini**
- **Hapus akun dari perangkat**

Tiap akun menyimpan snapshot sendiri: **profil anak, progres cerita, dan status
langganan**. Saat berganti akun, data akun lama disimpan dulu, lalu akun tujuan dimuat.

Batasan prototipe:

- Akun disimpan di `localStorage` perangkat, belum tersinkron ke server.
- Login belum memakai kata sandi/OTP sungguhan; OTP prototipe hanya menerima
  akun yang sudah terdaftar dan kode 6 angka apa pun.

## 12. Versi satu file (tanpa server)
Untuk dibuka di mana saja (double-click, flashdisk, HP), build satu file HTML:

```powershell
cd kisah-moni
node tools/build-standalone.mjs
```

Hasilnya: `Kisah-Moni.html` di folder project. CSS, JS, **dan ketiga set audio
Bahasa Indonesia** disisipkan sebagai data URI, jadi bisa dibuka lewat `file://`
tanpa server dan tanpa folder aset terpisah (~13,5 MB). Font Baloo 2 dan Nunito juga
ikut disisipkan, jadi tampilan tetap sama walau tanpa internet.

### Paket siap kirim

Untuk dosen/teman yang hanya perlu membuka aplikasi, gunakan paket di
`dist/Kisah-Moni-Siap-Kirim.zip`. Isinya `Kisah-Moni.html` + instruksi singkat,
tanpa perlu install apa pun. Source code tersedia terpisah di
`dist/Kisah-Moni-Source.zip`.

Catatan:

- Ukuran file naik karena audio ikut di dalamnya. Untuk versi web, pakai folder
  `kisah-moni/` biasa agar audio di-cache service worker.
- Service worker/PWA tidak aktif pada `file://`; untuk install ke home screen
  tetap perlu hosting HTTPS.

## 13. Langkah berikutnya
1. Ganti `js/ui/characters.js` + `js/ui/scene.js` dengan ilustrasi final (atau sprite sheet).
2. Review naskah + pantun oleh guru/psikolog anak, lalu kunci teksnya.
3. Ganti audio sintetis (Ardi/Google Translate TTS) dengan rekaman voice actor berlisensi.
4. Ganti gate dengan interaksi acak khusus dewasa, uji ke 5–8 orang tua.
5. Uji usability sesuai target PRD (80% orang tua bisa mulai tanpa bantuan, dst).
6. Setelah alur disetujui → port ke Flutter (Stage B) memakai struktur folder yang sama.

---

## 14. Tema anak v3 — lebih berwarna & lebih besar

Revisi ini menjawab dua catatan: tampilan masih terasa seperti website, dan area
soal/opsi terlalu kecil untuk anak 5–8 tahun di HP.

**Skala teks (hanya layar anak)**
- `--fs-sm 15 · md 17 · lg 21 · xl 27 · 2xl 34 · 3xl 44`.
- Mode orang tua tetap memakai skala rapat (12/14/16/19/24/30) agar dasbor dan
  halaman langganan tidak terasa kebesaran.

**Yang berubah**
- Latar layar anak: gradasi krem + cahaya matahari/daun/langit + pola titik lembut.
- Palet "permen" baru (`--candy-*`), tombol 3D (bayangan padat), appbar bulat putih.
- **Check-in**: kartu pertanyaan lebih besar (Moni 92px, teks 19–23px); opsi jadi
  kartu setinggi 96–150px dengan bingkai warna berbeda (koral, kuning, biru, ungu),
  ikon 76–96px, teks 19–23px. Tetap muat di HP 360×640 tanpa terpotong.
- **Perasaan**: grid 2×2 kartu besar berwarna sesuai emosi.
- **Dipercaya**: 3 kartu warna dengan ilustrasi 88px.
- **Reader**: teks cerita 21–26px, panel lebih tinggi, tombol putar 68px.
- **Pilihan cerita**: kartu lebih besar; panel bisa 64% tinggi layar.
- Home, sampul cerita, pick Moni, chip, dan panel stiker ikut diperbesar.
- Bilah status menyatu dengan layar (krem untuk layar anak, gelap untuk reader,
  abu-hijau untuk mode orang tua).

**Berkas yang disentuh**: `css/tokens.css` (palet + skala), `css/app.css`
(bagian paling bawah: blok `V3 — TEMA ANAK`), `js/screens/child.js`
(kelas `checkin`, `qwrap--feel`, `trusted-body`, tint panel Home, batas tinggi
panel pilihan).

---

## 10. Desain v2 — arah visual & riset kompetitor

Permintaan: riset apa yang sedang viral di aplikasi anak sejenis, lalu tiru polanya
(tanpa menyalin aset — sesuai larangan di plan Android/iOS §1.1). Catatan: pencarian
web tidak tersedia saat riset ini ditulis, jadi polanya disusun dari pengetahuan
tentang aplikasi anak terkemuka. Silakan diverifikasi ulang sebelum dipakai untuk
pitch/art direction final.

### Pola yang viral di aplikasi cerita/belajar anak (dirujuk, bukan disalin)

| Pola | Contoh rujukan | Yang kita terapkan di v2 |
|---|---|---|
| **Mascot-first**: karakter hadir & bereaksi di tiap layar | Lingokids (Babybot), Duolingo ABC, Khan Academy Kids (Kodi) | Moni muncul di splash, home, reader, check-in, jeda, stiker; tiap tokoh punya pose & ekspresi khas |
| **Bentuk bulat & lembut** (squircle, tanpa sudut tajam) | Sago Mini, Pok Pok | Radius besar, kartu/panel melengkung, tombol pill, outline hangat di semua SVG |
| **Target besar + voice-led, tanpa baca** | Khan Academy Kids | Target ≥56px, semua pertanyaan dinarasikan, jawaban bergambar |
| **Reward stiker & perayaan lembut** (confetti, sparkle) | Lingokids, Duolingo ABC | Layar stiker animasi, confetti (juga di pembayaran sukses), kilau di kartu cerita |
| **Micro-interaction di tiap tombol** (squish, naik saat hover) | Duolingo ABC | Pressed scale, hover lift, bayangan "permen", shine sweep |
| **Idle animation halus** (bernapas, daun, awan, kunang-kunang) | Fiete, Sago Mini | Tokoh bernapas pelan, awan bergeser, bintang berkelip, sulur melambai — semua mati saat `prefers-reduced-motion` |
| **Palet hangat & kontras tinggi, tapi tidak mencolok** | Khan Academy Kids | Kertas krem + hijau hutan + kuning madu; kontras cukup untuk aksesibilitas |
| **Mode orang tua tenang & cepat (≤5 menit)** | Vooks, Khan Academy Kids | Mode orang tua: font body (Nunito), permukaan putih, info terpenting paling atas |
| **Anti dark-pattern** sebagai nilai jual ke orang tua | Pok Pok, Khan Academy Kids | Tanpa skor/peringkat, batal 2 ketukan, pengingat tagihan, tanpa iklan |
| **Identitas budaya lokal** (khas, bukan generik) | Cerita rakyat lokal di berbagai app | Aksesori Sunda: bunga melati, mahkota daun, motif kawung di tempurung Pak Kura, bambu & sawah terasering di latar |

### Yang sengaja TIDAK ditiru

- Karakter, layout, ilustrasi, ikon, dan aset brand kompetitor — semua art v2 adalah
  vektor orisinal (draf, siap diganti ilustrator).
- Streak/hari beruntun yang memicu kecanduan — diganti progres "halaman terakhir".
- Autoplay tak berujung / konten mengalir terus — cerita selalu kembali ke Home.
- Tombol beli/promosi di area anak — semua commerce tetap di balik parent gate.

### Yang berubah di v2 (ringkasan teknis)

- `js/ui/characters.js` — 7 tokoh digambar ulang (mata besar, blush, outline hangat,
  aksesori khas); wajah perasaan, ilustrasi Kata Baru, ikon orang dewasa terpercaya,
  dan stiker cerita kini SVG custom (tidak lagi emoji, biar konsisten antar perangkat).
- `js/ui/scene.js` — 5 latar diperkaya: langit berlapis, bukit bersawah, bambu, sulur,
  kunang-kunang, pelangi, kilat lembut; gambar pilihan A/B digambar ulang.
- `css/tokens.css` — palet hangat, font rounded (Baloo 2 + Nunito, fallback aman),
  token durasi & bayangan "permen".
- `css/app.css` — animasi idle, shine sweep, kata bercahaya jadi pill, kartu cerita
  berbilah progres "Lanjut dari halaman X", sheet lebih lega.
- Layar yang disentuh: Home, Story cover, Reader, Kata Baru, Pilihan, Jeda, Check-in,
  Who can I tell, Stiker, Langganan, Pembayaran sukses.
- `docs/screens/*.png` sudah diperbarui ke build v4 (13 layar utama, 390×844).

### Catatan keamanan desain (tetap berlaku)

- Kontras & target sentuh tetap memenuhi PRD §6/plan §6 (56dp, TalkBack, font scaling).
- Semua animasi mematuhi `prefers-reduced-motion` dan tidak ada efek kilat.
- Tidak ada aset yang disalin dari kompetitor; sebelum rilis, motif Sunda (kawung,
  terasering, pantun) tetap wajib direview ahli budaya lokal sesuai PRD §7.

---

## 15. Polish v4 — naskah & art check

- Teks 17 halaman, pantun, dua momen pilihan, Kata Baru, check-in, perasaan, tips,
  fakta budaya, dan pertanyaan pembuka orang tua mengikuti
  `docs/story-script-source.md`.
- Durasi cerita ditampilkan **4 menit**; sampul memakai chip durasi, audio, dan bahasa
  di 390×844, serta satu baris meta ringkas di 360×640.
- Art: semua tokoh utama terlihat penuh di adegan pembuka; wajah **Sedih** sekarang
  benar-benar sedih (bukan marah), dan dialog pilihan B bisa dicoba lagi tanpa
  terpotong di layar pendek.
- Uji akhir: `node --check` pada JS yang diubah, screenshot 17 halaman di 390×844 dan
  360×640 tanpa overflow, serta smoke test `Kisah-Moni.html` lewat `file://`.
- Polish v5: hover stiker tetap naik & miring, tetapi rak diberi ruang ekstra
  supaya garis bingkai tidak terpotong; empat slot stiker kini selalu muat satu
  baris. Kartu check-in naik tipis dengan bingkai tetap utuh. Kolom kata sandi
  kini selebar kolom email dengan ikon mata 44px di dalam kolom. Narasi memakai
  tiga set MP3 Bahasa Indonesia (Ardi/Google Translate TTS), bukan lagi TTS perangkat.
- Audio Bahasa Indonesia sudah terpasang untuk tiga profil; profil perempuan
  memakai Google Translate TTS, sedangkan profil laki-laki/narator tetap Ardi.
  Semua masih sintetis dan perlu diganti rekaman berlisensi sebelum rilis.
- Masih tertunda: rekaman voice actor final, gate aritmetika, review
  guru/psikolog anak, dan verifikasi budaya lokal.


---

## Revisi Desember 2026

Perubahan setelah review tim dan aset baru dari Google Drive "Kisah Moni".

| Bagian | Perubahan | File |
|---|---|---|
| Latar | 10 latar dari Drive dalam dua set: potret HP (`assets/scenes/tall/`) dan lanskap iPad (`assets/scenes/wide/`), termasuk gua (halaman 12) yang sebelumnya belum ada | `tools/import-drive-art.py` |
| Panggung | Tokoh diletakkan dalam koordinat gambar latar, bukan layar, jadi posisi sama di semua ukuran layar. Latar dipilih otomatis menurut bentuk area gambar | `js/ui/stage.js`, `js/data/staging.js` |
| Layar baca | Gambar 2/3, garis batik kawung, teks 1/3. Tombol **Kembali** dan **Lanjut** di bawah, tombol beranda di atas | `js/screens/child.js` (reader), `css/story.css` |
| Sorotan kata | Kata yang sedang dibacakan disorot kuning. Waktu tiap kata dihitung dari MP3 (jeda di tanda baca) untuk ketiga suara. Suara perangkat memakai `onboundary` | `tools/make-timings.mjs`, `js/data/timings.js`, `js/ui/karaoke.js`, `js/core/audio.js` |
| Animasi | Semua tokoh di semua halaman bergerak (napas, melambai, melompat, menangis, tidur, dll.), plus Moni dan kawan di beranda dan sampul | `css/story.css` (`.anim-*`) |
| Halaman 1 | Burung pindah ke kanan dekat awan | `js/data/staging.js` |
| Halaman 3 | Moni tidur di sarang kasur pada latar. Bibir sarang digambar ulang di depan Moni | `js/data/staging.js` (`bgclip`) |
| Pilihan A/B | Dua kartu sama besar, gambar di garis dasar yang sama dan selalu di tengah. Di iPad kartu pindah ke kanan agar tokoh terlihat | `js/ui/scene.js` (`choiceArt`) |
| Pop-up | Semua pop-up anak berbentuk kartu kecil di tengah layar seperti kartu Kata Baru | `js/ui/kit.js` (`popup`) |
| Tanpa manusia | "Siapa yang bisa kamu ceritakan" dan "Siapa yang memakai HP ini" memakai keluarga monyet dari folder Elements | `js/ui/characters.js` |
| Kuis | Jawaban bergambar besar, teks kecil di bawahnya. Pertanyaan perasaan memakai wajah Moni | `js/screens/child.js`, `css/story.css` |
| iPad | Di perangkat sentuh dengan layar ≥ 600 px aplikasi memenuhi layar tanpa bingkai HP. Uji di laptop: `index.html?device=tablet` | `js/app.js` |
| Font | Baloo 2 dan Nunito disimpan lokal (lisensi OFL) | `css/fonts.css`, `assets/fonts/` |

### Mengganti gambar atau audio

1. Gambar baru dari Drive: `python tools/import-drive-art.py <folder-drive>`
   (subfolder `iPhone/`, `iPad/`, `Elements/`, `Moni/`).
2. Audio narasi diganti: `node tools/make-timings.mjs` (butuh ffmpeg) supaya sorotan kata ikut pas.
3. Posisi tokoh diatur di `js/data/staging.js` (persen gambar latar).
4. Build ulang: `node tools/build-standalone.mjs`.
5. Prototipe dengan peta layar (panel kiri, bingkai HP dan iPad):
   `node tools/build-prototype.mjs` → `Kisah-Moni-Prototype.html`.

### Revisi kedua

| Bagian | Perubahan |
|---|---|
| Perasaan | Empat wajah tersusun 2 di atas, 2 di bawah |
| Orang dewasa terpercaya | Ibu dan nenek sedikit lebih kecil dari ayah dan kakek |
| Avatar anak | Bukan emoji lagi. Anak memilih gaya Moni (berdiri, melambai, bersorak, bangga, berpikir, bertepuk), mengikuti warna bulu yang dipilih |
| Peta prototipe | Daftar layar memuat Welcome, Masuk (login), dan kode OTP |

### Revisi ketiga

| Bagian | Perubahan |
|---|---|
| Gambar PNG | Tidak ada lagi kotak, lingkaran, atau bentuk warna di belakang gambar tokoh (layar Siapa yang memakai HP ini, beranda, dasbor, panduan) |
| Siapa yang memakai HP ini | Ikon anak memakai Moni utuh dari kepala sampai kaki, sejajar dengan ikon orang tua |
| Pilih gaya Moni | Tiap pilihan menampilkan Moni utuh di kotak bergaris, tidak terpotong lingkaran, di HP dan iPad |
| Pilih warna Moni | Memakai Moni berdiri diam (Moni.png dari Drive) dalam tiga warna bulu, tangan tidak terpotong |
| Ukuran tokoh | Urutan tinggi badan: Moni, lalu Kak Rara sedikit lebih besar (sekitar 8%), lalu Raja Tua paling besar. Berlaku di semua halaman cerita, sampul, kartu pilihan, dan kartu kata "maaf". Angka ada di js/data/staging.js |

### Revisi keempat

| Bagian | Perubahan |
|---|---|
| Layar sambutan | Satu bingkai tanpa gulir, seperti splash: Moni utuh berdiri sendiri (bukan latar dengan teks di atasnya), judul "Cerita yang menemani tumbuh", tombol Masuk dan Buat akun. Label "Selamat datang", paragraf penjelasan, dan tiga ikon fitur dihapus |
| Tes suara | Layar tes suara dihapus dari alur dan peta. Pilihan suara tetap ada di menu Jeda saat membaca |
| Halaman 4 | Burung dihapus |
| Halaman 10 dan 11 | Sarang burung dua kali lebih besar, turun ke tempat batang pohon mulai bercabang; burung terbang di dekatnya |
| Halaman 13 | Pak Babi Hutan menghadap dan menunduk ke arah Moni (gambar dibalik, condong ke kanan), Cici agak di belakang |
| Kartu kata "maaf" | Moni dan Kak Rara berpelukan (Moni_Hug.png + Kak_Rara_Hug.png, jarak sama seperti halaman 16) |
| Kuis | Pilihan jawaban dan pilihan perasaan turun ke tengah ruang kosong di bawah panggung Moni |
| iPad | Semua layar memakai lebar penuh (jarak tepi 24 sampai 56 px), tidak lagi dibatasi kolom 760 px di tengah |
| HP lanskap | Tata letak baru untuk HP yang dimiringkan: layar baca gambar 2/3 di kiri, garis batik tegak, teks 1/3 di kanan; onboarding judul di kiri dan isian di kanan; kuis panggung di kiri dan jawaban di kanan; pop-up gambar di kiri; mode orang tua memakai rel menu di kiri. Uji di browser: `?device=phone-land`. Aturan ada di css/layout.css |

### Revisi kelima

| Bagian | Perubahan |
|---|---|
| Halaman pilihan (11 dan 15) | Kartu kiri tidak lagi berkedip. Penyebabnya: animasi muncul kartu kiri selesai tepat saat narasi mulai dimuat (450 ms), sehingga browser sempat tidak menggambar kartu itu. Kartu sekarang tetap di lapisannya sendiri (will-change) dan narasi di halaman pilihan mulai setelah kedua kartu selesai muncul (750 ms) |
| Kuis dan perasaan | Blok putih berisi pilihan turun ke bawah layar; gambar hutan memanjang sampai tepat di atas pilihan, Moni dan gelembung pertanyaan ikut turun |
| Akun aktif | Foto profil (huruf awal) jadi persegi 56 x 56, tidak gepeng |
| Pembayaran gagal | Emoji diganti wajah sedih Moni (Moni_Face_Sad.png dari Drive), bagian "Mungkin karena" dihapus |

### Revisi keenam

| Bagian | Perubahan |
|---|---|
| Layar sambutan | Badan Moni tepat di tengah (PNG melambai digeser 4% ke kiri karena tangan dan ekor ada di kanan). Gerak diamnya lebih tenang: naik-turun 3 px tanpa bergoyang |
| Kuis dan perasaan | Blok putih berisi pilihan setinggi kira-kira 44% layar kuis (garis merah revisi), pilihan di tengah blok |

### Revisi ketujuh

| Bagian | Perubahan |
|---|---|
| Siapa yang memakai HP ini | Tombol panah di kedua kartu rata kanan |
| Stiker Moni | Moni bersorak tepat di tengah lingkaran stiker (beranda dan layar stiker) |
| Cerita berikutnya | Kartu diganti sampul buku: Timun Mas (Jawa Tengah), Keong Mas (Jawa Timur), Danau Toba (Sumatera Utara). Saat diketuk, kilau menyapu dari kiri ke kanan seperti kartu cerita besar, lalu terbuka layar "... masih terkunci". Data di js/data/books.js, gambar sampul di js/ui/book-covers.js. Layar Langganan berhasil ikut memakai judul baru |
| Latar 4 layar | (Diganti di revisi kedelapan) |

Rencana berikutnya: splash dengan animasi (belum dikerjakan). Layar splash sekarang (js/screens/onboarding.js, fungsi splash) sengaja sederhana supaya mudah diganti.

### Revisi kedelapan

| Bagian | Perubahan |
|---|---|
| Latar 4 layar | (Diganti di revisi kesembilan) |
| Buku Cerita berikutnya | Tampak 3D: tumpukan tepi halaman di kanan dan bawah, sampul belakang yang lebih gelap mengintip di luarnya, punggung buku di kiri sampul depan, dan bayangan. Fungsi bookDepth di js/ui/book-covers.js |

### Revisi kesembilan

| Bagian | Perubahan |
|---|---|
| Latar 4 layar | Sampul cerita, Siapa bisa kuceritakan, Stiker, dan Cerita terkunci memakai latar batik awan buatan tim (Batik_Cloud_Butter_iPhone dan _iPad, file asli di assets/source). Warnanya diredam supaya tidak terlalu kuning terang: saturasi 62%, kontras 85%, dicampur 32% warna kertas #F8EEDF. HP tegak memakai versi tinggi, iPad dan HP lanskap memakai versi lebar. Ubah angka di tools/import-batik.py lalu jalankan: python3 tools/import-batik.py assets/source/Batik_Cloud_Butter_iPhone_1290x2796.png assets/source/Batik_Cloud_Butter_iPad_2732x2048.png |

