# Kisah Moni

Aplikasi dongeng interaktif untuk anak dengan ilustrasi bergerak, narasi, sorotan kata, kuis, dan dasbor orang tua. Prototipe menyimpan progres baca di perangkat. Login, OTP, dan pembayaran masih berupa simulasi.

## Jalankan di browser

Dari folder utama repositori, jalankan perintah berikut dengan Python 3.

```sh
python -m http.server 8188 --bind 127.0.0.1 --directory Kisah-Moni-Source/kisah-moni
```

Buka [Kisah Moni di browser](http://127.0.0.1:8188/).

## Jalankan di Android Studio

Siapkan Node.js 22 atau lebih baru, JDK 21, dan Android SDK 36. Dari folder utama repositori, pasang dependensi dan salin aset web ke proyek Android.

```sh
cd Kisah-Moni-Android
npm ci
npm run sync:android
```

Buka folder `Kisah-Moni-Android/android` di Android Studio, lalu pilih perangkat dan klik **Run**. Setelah mengubah kode atau aset di `Kisah-Moni-Source/kisah-moni`, jalankan kembali `npm run sync:android` dari folder `Kisah-Moni-Android` sebelum membangun APK.
