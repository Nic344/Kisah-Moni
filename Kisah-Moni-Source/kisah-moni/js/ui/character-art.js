// Ilustrasi transparan dari folder karakter Kisah Moni.
const TONED = /^moni-/;

/* Alamat gambar tokoh. Moni punya tiga warna bulu (hitam, coklat, kelabu). */
export function charSrc(name, color) {
  const tone = TONED.test(name) && !name.startsWith('moni-face') && ['coklat', 'kelabu'].includes(color) ? '-' + color : '';
  const path = 'assets/characters/' + name + tone + '.webp';
  return globalThis.__KISAH_CHARACTERS__?.[path] || path;
}

export function imageLayer(name, x, y, width, height, color) {
  return `<image href="${charSrc(name, color)}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet"/>`;
}

export function frame(layers, box = '0 0 100 100') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" aria-hidden="true">${layers}</svg>`;
}

const moniPoses = {
  carry: 'carry-nest', happy: 'proud', talk: 'talk', wave: 'wave', cheer: 'cheer',
  hug: 'hug', think: 'think', sad: 'sad', clap: 'clap', wash: 'wash', proud: 'proud', sleep: 'sleep', stand: 'stand',
};

/* Nama berkas untuk tokoh + pose. Dipakai panggung cerita dan kartu. */
export function actorName(who, pose, opts = {}) {
  if (who === 'moni') return 'moni-' + (opts.sticky ? 'sticky' : (moniPoses[pose] || 'talk'));
  const names = {
    rara: 'kak-rara-' + ({ smile: 'proud', frown: 'frown', proud: 'proud', sneak: 'sneak', hide: 'hide', sorry: 'sorry', hug: 'hug' }[pose] || 'proud'),
    raja: 'raja-tua-' + (pose === 'point' || pose === 'talk' ? 'talk' : 'smile'),
    cici: 'cici-kancil-' + (pose === 'cry' || pose === 'sad' ? 'cry' : 'happy'),
    ciciMom: 'kancil',
    kura: 'pak-kura-' + (pose === 'stir' ? 'stirring' : 'smile'),
    babi: 'pak-babi-hutan-' + (pose === 'bow' ? 'bow' : 'grumble'),
    birdYellow: 'yellow-bird',
    birdGreen: 'green-bird',
    nest: 'bird-nest',
  };
  return names[who] || '';
}

export function monkey(pose = 'talk', color = 'hitam', opts = {}) {
  if (pose === 'sleep') return sleepingMoni(color);
  return frame(imageLayer(actorName('moni', pose, opts), 0, 0, 100, 100, color));
}

export function sleepingMoni(color) {
  return frame(imageLayer('moni-sleep', 2, 14, 96, 70, color) +
    '<path d="M70 6h8l-8 8h8m4-14h10l-10 10h10" fill="none" stroke="#536284" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>');
}

export function character(who, pose, opts = {}) {
  if (who === 'moni') return monkey(pose, opts.color, opts);
  if (who === 'birds') return frame(imageLayer('green-bird', 1, 8, 49, 56) + imageLayer('yellow-bird', 49, 0, 50, 58), '0 0 100 65');
  const name = actorName(who, pose, opts);
  return name ? frame(imageLayer(name, 0, 0, 100, 100)) : '';
}

/* Avatar profil anak: selalu Moni, dengan beberapa gaya. Nilai lama
   berupa emoji (versi sebelumnya) otomatis jadi Moni melambai. */
export const MONI_AVATARS = {
  stand: 'Moni berdiri',
  wave: 'Moni melambai',
  cheer: 'Moni bersorak',
  proud: 'Moni bangga',
  think: 'Moni berpikir',
  clap: 'Moni bertepuk',
};
export const avatarKey = (v) => (MONI_AVATARS[v] ? v : 'stand');

/* Gambar Moni utuh dari kepala sampai kaki, tanpa dipotong dan tanpa latar */
export function moniFull(pose, color, cls = '') {
  return `<img class="${`moni-full ${cls}`.trim()}" src="${charSrc(actorName('moni', pose), color)}" alt="" draggable="false"/>`;
}
export function moniAvatar(v, color) {
  return moniFull(avatarKey(v), color, 'moni-avatar');
}

/* Pilihan warna bulu: Moni berdiri diam */
export function moniSwatch(color) {
  return moniFull('stand', color, 'moni-swatch');
}
