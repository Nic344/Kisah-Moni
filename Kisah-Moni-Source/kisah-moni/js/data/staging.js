/* ============================================================
   PANGGUNG CERITA — posisi tokoh di atas latar dari Drive.
   Semua angka dalam persen GAMBAR LATAR (bukan layar), jadi
   posisi tetap pas di HP kecil, HP besar, dan iPad.
     x  = titik tengah tokoh (0 kiri .. 100 kanan)
     y  = garis kaki tokoh   (0 atas .. 100 bawah)
     h  = tinggi tokoh       (% tinggi gambar latar)
   Ada dua susunan per halaman:
     tall = latar potret HP (1290x2796)
     wide = latar lanskap iPad (2732x2048)
   fy = bagian latar yang terlihat (0 = atas, 1 = bawah).
   anim = gerak diam tokoh (lihat css/story.css, .anim-*)
   Ukuran tokoh (tinggi badan yang terlihat, Moni = 1):
     Kak Rara sekitar 1,08 (sedikit lebih besar dari Moni)
     Raja Tua sekitar 1,18 (paling besar di antara ketiganya)
   Angka h sudah memperhitungkan ruang kosong di tiap PNG.
   ============================================================ */

/* Garis tanah tiap latar, dipakai untuk menurunkan posisi wide
   dari posisi tall bila tidak ditulis sendiri. */
const GROUND = {
  tall: { gathering: 0.58, path: 0.55, kurahouse: 0.56, pond: 0.5, clearing: 0.6, cave: 0.62, nest: 0.1 },
  wide: { gathering: 0.78, path: 0.72, kurahouse: 0.74, pond: 0.72, clearing: 0.78, cave: 0.82, nest: 0.2 },
};

export function focusY(scene, shape) {
  return GROUND[shape][scene] ?? 0.6;
}

/* Turunkan posisi lanskap dari posisi potret (tokoh di tanah). */
export function toWide(a) {
  if (a.wide) return { ...a, ...a.wide };
  return { ...a, x: 50 + (a.x - 50) * 0.92, y: Math.min(96, 72 + (a.y - 58) * 1.3), h: a.h * 1.62 };
}

const birds = (x, y, h = 5, wide) => [
  { who: 'birdGreen', x: x - h * 0.55, y: y + h * 0.1, h: h * 1.05, anim: 'flutter', wide: wide && { x: wide.x - wide.h * 0.42, y: wide.y + wide.h * 0.1, h: wide.h * 1.05 } },
  { who: 'birdYellow', x: x + h * 0.55, y, h, anim: 'flutter', delay: 0.5, wide: wide && { x: wide.x + wide.h * 0.42, y: wide.y, h: wide.h } },
];

/* Sarang burung halaman 10 dan 11: lebih besar, di percabangan batang pohon */
const NEST = { who: 'nest', x: 28.5, y: 35, h: 10, anim: 'shake', wide: { x: 27, y: 43, h: 15 } };

export const STAGING = {
  1: {
    actors: [
      // Burung di kanan, dekat awan (permintaan revisi)
      ...birds(83, 37.5, 4.6, { x: 85, y: 33, h: 7.5 }),
      { who: 'moni', pose: 'wave', x: 52, y: 67, h: 21, anim: 'wave', wide: { x: 52, y: 90, h: 36 } },
    ],
  },
  2: {
    actors: [
      ...birds(56, 33, 3.6, { x: 60, y: 30, h: 6 }),
      { who: 'babi', pose: 'grumble', x: 18, y: 62, h: 13, anim: 'huff' },
      { who: 'rara', pose: 'frown', x: 84, y: 68, h: 14.3, anim: 'huff', delay: 0.7 },
      { who: 'raja', pose: 'point', x: 39, y: 67, h: 17, anim: 'talk' },
      { who: 'moni', pose: 'talk', x: 62, y: 68, h: 14, anim: 'proud', delay: 0.4 },
    ],
  },
  3: {
    // Moni tidur di sarang kasur dalam latar; bibir sarang digambar ulang
    // di depan Moni (bgclip) supaya Moni terlihat berbaring di dalamnya.
    fy: { tall: 0.12, wide: 0.22 },
    actors: [
      { who: 'moni', pose: 'sleep', x: 61, y: 35.6, h: 12.6, anim: 'sleep', wide: { x: 63.5, y: 39.8, h: 23 } },
      { who: 'rara', pose: 'sneak', x: 24, y: 34.4, h: 14.5, flip: true, anim: 'sneak', wide: { x: 41, y: 40.2, h: 24 } },
    ],
    front: [
      {
        kind: 'bgclip',
        tall: 'polygon(32% 30.6%, 38% 32.2%, 46% 33.4%, 55% 33.9%, 63% 33.5%, 71% 33%, 78% 32.3%, 81% 31%, 82% 34.5%, 74% 36.4%, 62% 37.6%, 48% 37.4%, 38% 35.8%, 31% 33.4%)',
        wide: 'polygon(46.5% 34.4%, 52% 36.6%, 58% 37.8%, 64% 38.2%, 70% 37.6%, 75% 36%, 78.5% 34%, 79.5% 37.5%, 75% 40.6%, 66% 42.2%, 57% 41.8%, 50% 40%, 46% 37.5%)',
      },
      { kind: 'zzz', x: 74, y: 25, wide: { x: 76, y: 24 } },
    ],
    extra: 'fireflies',
  },
  4: {
    actors: [
      // Tanpa burung di halaman ini (permintaan revisi)
      { who: 'moni', pose: 'sad', sticky: true, x: 50, y: 66, h: 20, anim: 'sad', wide: { x: 50, y: 90, h: 34 } },
    ],
    extra: 'fallingLeaves',
  },
  5: {
    actors: [
      { who: 'cici', pose: 'cry', x: 30, y: 64, h: 13, anim: 'cry' },
      { who: 'moni', pose: 'talk', x: 66, y: 66, h: 17, anim: 'talk', delay: 0.3 },
    ],
  },
  6: {
    actors: [
      { who: 'ciciMom', pose: 'smile', x: 81, y: 63, h: 16, anim: 'breathe', delay: 0.6 },
      { who: 'moni', pose: 'hug', x: 35, y: 66, h: 17, anim: 'hug' },
      { who: 'cici', pose: 'happy', x: 55, y: 67, h: 12, anim: 'hop', delay: 0.3 },
    ],
  },
  7: {
    actors: [
      { who: 'kura', pose: 'stir', x: 27, y: 63, h: 14.5, anim: 'stir' },
      { who: 'moni', pose: 'talk', x: 60, y: 66, h: 15.5, anim: 'talk', delay: 0.4 },
      { who: 'cici', pose: 'happy', x: 83, y: 67, h: 12, anim: 'hop', delay: 0.8 },
    ],
  },
  8: {
    actors: [
      { who: 'moni', pose: 'wash', x: 50, y: 52, h: 16, anim: 'wash', wide: { x: 50, y: 66, h: 30 } },
      { who: 'kura', pose: 'smile', x: 16, y: 73, h: 12, anim: 'breathe', wide: { x: 13, y: 94, h: 26 } },
      { who: 'cici', pose: 'happy', x: 85, y: 73, h: 10.5, anim: 'hop', delay: 0.5, wide: { x: 70, y: 94, h: 21 } },
    ],
    front: [{ kind: 'water', x: 50, y: 52, w: 64, h: 6.5, wide: { x: 50, y: 66, w: 38, h: 9 } }],
    extra: 'sparkle',
  },
  9: {
    actors: [
      { who: 'raja', pose: 'smile', x: 18, y: 67, h: 19, anim: 'breathe' },
      { who: 'rara', pose: 'proud', x: 47, y: 68, h: 15.8, anim: 'proud', delay: 0.4 },
      { who: 'moni', pose: 'clap', x: 77, y: 67, h: 15, anim: 'clap', delay: 0.2 },
    ],
    front: [{ kind: 'shine', x: 58, y: 61, h: 4, wide: { x: 57, y: 81, h: 7 } }],
  },
  10: {
    // Sarang besar di cabang pohon, tepat di tempat batang mulai bercabang.
    // Burung terbang cemas di dekatnya.
    fy: { tall: 0.42, wide: 0.62 },
    actors: [
      NEST,
      ...birds(44, 31, 3.8, { x: 39, y: 37, h: 6.5 }),
      { who: 'moni', pose: 'think', x: 40, y: 67, h: 17, anim: 'worry', wide: { x: 44, y: 85, h: 32 } },
    ],
    extra: 'rain',
  },
  11: {
    // Halaman pilihan: kartu pilihan menutupi bagian bawah gambar,
    // jadi Moni dan burung diletakkan lebih tinggi.
    fy: { tall: 0.42, wide: 0.65 },
    actors: [
      NEST,
      ...birds(44, 31, 3.8, { x: 39, y: 37, h: 6.5 }),
      { who: 'moni', pose: 'think', x: 38, y: 56, h: 13, anim: 'worry', wide: { x: 25, y: 84, h: 34 } },
    ],
    extra: 'rain',
  },
  12: {
    actors: [
      { who: 'kura', pose: 'smile', x: 14, y: 69, h: 12, anim: 'breathe' },
      { who: 'rara', pose: 'hide', x: 85, y: 73, h: 17.8, anim: 'shiver', delay: 0.4 },
      { who: 'moni', pose: 'carry', x: 41, y: 73, h: 15.5, anim: 'carry' },
      { who: 'cici', pose: 'happy', x: 64, y: 72, h: 11.5, anim: 'hop', delay: 0.6 },
    ],
  },
  13: {
    actors: [
      // Pak Babi Hutan menghadap dan menunduk ke arah Moni (dibalik ke kanan),
      // Cici agak di belakang supaya tidak terlihat seperti yang disalami.
      { who: 'cici', pose: 'happy', x: 10, y: 65.5, h: 10.5, anim: 'hop' },
      { who: 'babi', pose: 'bow', x: 36, y: 68, h: 15, flip: true, anim: 'bow', delay: 0.2 },
      { who: 'moni', pose: 'talk', x: 62, y: 68, h: 14.5, anim: 'talk', delay: 0.5 },
      { who: 'rara', pose: 'sorry', x: 86, y: 68, h: 15.5, anim: 'sad', delay: 0.8 },
    ],
  },
  14: {
    actors: [
      { who: 'cici', pose: 'sad', x: 88, y: 62, h: 10, anim: 'cry', delay: 0.8 },
      { who: 'rara', pose: 'sorry', x: 36, y: 67, h: 16.6, anim: 'sad' },
      { who: 'moni', pose: 'talk', x: 67, y: 67, h: 15.5, anim: 'talk', delay: 0.4 },
    ],
  },
  15: {
    fy: { tall: 0.42, wide: 0.8 },
    actors: [
      { who: 'rara', pose: 'sorry', x: 33, y: 58, h: 14, anim: 'sad', wide: { x: 17, y: 84, h: 32.4 } },
      { who: 'moni', pose: 'think', x: 67, y: 58, h: 12.5, anim: 'worry', delay: 0.4, wide: { x: 37, y: 84, h: 29 } },
    ],
  },
  16: {
    actors: [
      { who: 'raja', pose: 'smile', x: 15.5, y: 64, h: 18.5, anim: 'breathe' },
      { who: 'nest', x: 84, y: 61, h: 3.2, anim: 'breathe', wide: { x: 86, y: 80, h: 6 } },
      { who: 'moni', pose: 'hug', x: 41, y: 67, h: 15.5, anim: 'hug' },
      { who: 'rara', pose: 'hug', x: 59, y: 67, h: 16.4, anim: 'hug', delay: 0.15 },
      { who: 'cici', pose: 'happy', x: 84, y: 68, h: 11, anim: 'hop', delay: 0.6 },
      { who: 'kura', pose: 'smile', x: 16, y: 71, h: 10, anim: 'breathe', delay: 0.9 },
    ],
    extra: 'hearts',
  },
  17: {
    actors: [
      ...birds(80, 32, 3.6, { x: 82, y: 30, h: 6 }),
      { who: 'raja', pose: 'smile', x: 15.5, y: 64, h: 20, anim: 'breathe' },
      { who: 'babi', pose: 'bow', x: 86, y: 61, h: 12.5, anim: 'breathe', delay: 0.6 },
      { who: 'rara', pose: 'proud', x: 65, y: 68, h: 17.2, anim: 'proud', delay: 0.3 },
      { who: 'moni', pose: 'cheer', x: 43, y: 68, h: 16.5, anim: 'cheer' },
      { who: 'kura', pose: 'smile', x: 22, y: 72, h: 10, anim: 'breathe', delay: 0.9 },
      { who: 'cici', pose: 'happy', x: 85, y: 72, h: 10.5, anim: 'hop', delay: 0.4 },
    ],
  },
};
