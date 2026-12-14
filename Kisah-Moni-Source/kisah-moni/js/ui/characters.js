import { frame, imageLayer, charSrc } from './character-art.js';
export { character, monkey, moniSwatch, actorName, charSrc, moniAvatar, moniFull, avatarKey, MONI_AVATARS } from './character-art.js';

const OUT = '#2A211B';
export function prop(kind, opts = {}) {
  if (kind === 'sap') {
    return `<svg viewBox="0 0 72 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="36" cy="56" rx="21" ry="5" fill="#20301F" opacity="0.14"/>
      <path d="M13 35 q23 -9 46 0 l-5 15 q-18 7 -36 0z" fill="#A9744C"/>
      <path d="M17 37 q19 -6 38 0 l-3 10 q-16 5 -32 0z" fill="#8E5E3A" opacity="0.6"/>
      <ellipse cx="36" cy="35" rx="23" ry="7" fill="#C08A5E"/>
      <ellipse cx="36" cy="34" rx="17" ry="5" fill="#2E2117"/>
      <path d="M29 33 q6 -5 12 0 q2 7 -4 9 q-9 1 -8 -9z" fill="#3A2A1B"/>
      <path d="M44 38 q5 8 1 13 q-4 -5 -1 -13z" fill="#3A2A1B"/>
      <ellipse cx="31" cy="31" rx="3.6" ry="1.5" fill="#FFFFFF" opacity="0.28"/>
      <path d="M17 33 q5 -6 10 -4" stroke="#FFFFFF" stroke-width="2" opacity="0.28" fill="none" stroke-linecap="round"/>
      <path d="M58 20 l2.4 5.4 l5.4 2.4 l-5.4 2.4 l-2.4 5.4 l-2.4 -5.4 l-5.4 -2.4 l5.4 -2.4z" fill="#FFE08A" opacity="0.9"/>
    </svg>`;
  }

  if (kind === 'soup') {
    return `<svg viewBox="0 0 140 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="70" cy="94" rx="42" ry="7" fill="#20301F" opacity="0.14"/>
      <g opacity="0.45" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round">
        <path d="M52 26 q-6 -8 0 -15"/>
        <path d="M70 22 q-6 -8 0 -15"/>
        <path d="M88 26 q-6 -8 0 -15"/>
      </g>
      <path d="M30 48 q-10 2 -12 9 q-2 7 4 11" stroke="#7A5234" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M110 48 q10 2 12 9 q2 7 -4 11" stroke="#7A5234" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M24 44 q46 -12 92 0 q-4 42 -46 46 q-42 -4 -46 -46z" fill="#B07A4A"/>
      <path d="M30 50 q40 -9 80 0 q-4 30 -40 34 q-36 -4 -40 -34z" fill="#8E5E3A"/>
      <ellipse cx="70" cy="46" rx="43" ry="11" fill="#C08A5E"/>
      <ellipse cx="70" cy="45" rx="36" ry="8" fill="#6E9A52"/>
      <ellipse cx="58" cy="44" rx="9" ry="3" fill="#8FBE6A"/>
      <ellipse cx="84" cy="46" rx="8" ry="2.6" fill="#5C8A46"/>
      <path d="M54 43 q7 -5 14 -1" stroke="#EAF3D8" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.85"/>
      <path d="M94 32 l-12 20" stroke="#9A7B4F" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="94" cy="30" rx="6" ry="4" fill="#C08A5E" transform="rotate(-22 94 30)"/>
      <path d="M34 62 q12 5 24 5" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.18"/>
    </svg>`;
  }

  if (kind === 'bed') {
    return `<svg viewBox="0 0 180 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="86" rx="62" ry="8" fill="#20301F" opacity="0.16"/>
      <ellipse cx="90" cy="46" rx="76" ry="24" fill="#8A6A46"/>
      <ellipse cx="90" cy="42" rx="70" ry="19" fill="#A5814F"/>
      <ellipse cx="90" cy="42" rx="54" ry="12" fill="#6B4A34" opacity="0.5"/>
      <path d="M16 46 q74 -18 148 0 q-8 40 -74 44 q-66 -4 -74 -44z" fill="#A5814F"/>
      <path d="M22 46 q68 -14 136 0" stroke="#C29A62" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M30 62 q60 14 120 0" stroke="#8A6A46" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M38 74 q52 10 104 0" stroke="#C29A62" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M46 54 q-14 -4 -18 -14 q14 -4 22 6 q-2 -14 8 -20 q8 10 2 22z" fill="#5E9A52"/>
      <path d="M126 58 q12 -10 24 -4 q-8 12 -24 8z" fill="#4E8B4A"/>
      <circle cx="128" cy="50" r="7" fill="#8FBE6A" opacity="0.8"/>
      <path d="M58 42 q10 -5 20 0" stroke="#D8C49C" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M102 44 q10 -5 20 0" stroke="#D8C49C" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/>
    </svg>`;
  }

  if (kind === 'nest') return frame(imageLayer('bird-nest', 0, 0, 100, 84), '0 0 100 84');

  /* shine */
  return `<svg viewBox="0 0 70 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="34" cy="36" r="18" fill="#FFF3B0" opacity="0.35"/>
    <path d="M34 10 l3.4 9.6 l10 3.4 l-10 3.4 l-3.4 10 l-3.4 -10 l-10 -3.4 l10 -3.4z" fill="#FFE08A"/>
    <path d="M55 30 l2.2 6 l6 2.2 l-6 2.2 l-2.2 6 l-2.2 -6 l-6 -2.2 l6 -2.2z" fill="#FFFFFF"/>
    <path d="M18 48 l1.8 5 l5 1.8 l-5 1.8 l-1.8 5 l-1.8 -5 l-5 -1.8 l5 -1.8z" fill="#FFD166"/>
    <circle cx="48" cy="16" r="2.6" fill="#FFFFFF" opacity="0.9"/>
    <circle cx="14" cy="30" r="2" fill="#FFFFFF" opacity="0.8"/>
  </svg>`;
}

const FEEL_STYLE = {
  'Senang': { bg: '#FFF3C4', eyes: 'happy', mouth: 'open' },
  'Tenang': { bg: '#DDF0DC', eyes: 'sleep', mouth: 'smile' },
  'Sedih': { bg: '#DCEBFA', eyes: 'sad', mouth: 'sad', tear: true },
  'Takut': { bg: '#E9E2F7', eyes: 'wide', mouth: 'o' },
  'Marah': { bg: '#FFDFD3', eyes: 'frown', mouth: 'flat', brows: true },
};

export function feelFace(label, size = 96) {
  const st = FEEL_STYLE[label] || FEEL_STYLE['Senang'];
  const cx = 48, cy = 50;
  let eyePart = '';
  if (st.eyes === 'happy') {
    eyePart = `<path d="M34 48 q6 -8 12 0" stroke="${OUT}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M50 48 q6 -8 12 0" stroke="${OUT}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  } else if (st.eyes === 'sleep') {
    eyePart = `<path d="M34 50 q6 6 12 0" stroke="${OUT}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M50 50 q6 6 12 0" stroke="${OUT}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  } else if (st.eyes === 'sad') {
    eyePart = `<path d="M32 49 l11 -5" stroke="${OUT}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M64 49 l-11 -5" stroke="${OUT}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="40" cy="54" r="4" fill="${OUT}"/>
      <circle cx="56" cy="54" r="4" fill="${OUT}"/>`;
  } else if (st.eyes === 'wide') {
    eyePart = `<circle cx="40" cy="50" r="6.5" fill="#fff" stroke="${OUT}" stroke-width="2.2"/>
      <circle cx="56" cy="50" r="6.5" fill="#fff" stroke="${OUT}" stroke-width="2.2"/>
      <circle cx="40" cy="50" r="2.8" fill="${OUT}"/>
      <circle cx="56" cy="50" r="2.8" fill="${OUT}"/>`;
  } else {
    eyePart = `<path d="M32 44 l11 4" stroke="${OUT}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M64 44 l-11 4" stroke="${OUT}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="40" cy="54" r="3.8" fill="${OUT}"/>
      <circle cx="56" cy="54" r="3.8" fill="${OUT}"/>`;
  }
  let mouthPart = '';
  if (st.mouth === 'open') mouthPart = `<path d="M40 60 q8 10 16 0 q-8 6 -16 0z" fill="#8D4A3A"/>`;
  else if (st.mouth === 'o') mouthPart = `<ellipse cx="${cx}" cy="61" rx="4.5" ry="6" fill="#8D4A3A"/>`;
  else if (st.mouth === 'sad') mouthPart = `<path d="M40 66 q8 -6 16 0" stroke="${OUT}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  else if (st.mouth === 'flat') mouthPart = `<path d="M39 63 l18 0" stroke="${OUT}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  else mouthPart = `<path d="M39 60 q9 8 18 0" stroke="${OUT}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;

  return `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="48" cy="48" r="45" fill="${st.bg}"/>
    <circle cx="48" cy="48" r="45" fill="none" stroke="#fff" stroke-width="3"/>
    ${eyePart}
    ${mouthPart}
    <ellipse cx="29" cy="62" rx="6" ry="4" fill="#F2A0A0" opacity="0.6"/>
    <ellipse cx="67" cy="62" rx="6" ry="4" fill="#F2A0A0" opacity="0.6"/>
    ${st.tear ? `<path d="M66 55 q5 9 0 13 q-5 -4 0 -13z" fill="#69B4DB"/><circle cx="65.4" cy="58.5" r="1.1" fill="#fff" opacity="0.75"/>` : ''}
    ${st.brows ? `<path d="M31 40 l10 5" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/><path d="M65 40 l-10 5" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>` : ''}
  </svg>`;
}

/* -------------------- Ilustrasi Kata Baru -------------------- */
export function kataArt(word, color) {
  if (word === 'lutung') return frame(imageLayer('moni-wave', 0, 0, 100, 100, color));
  if (word === 'berani') return frame(imageLayer('moni-carry-nest', 0, 0, 100, 100, color));
  if (word === 'adil') {
    return `<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="200" height="150" rx="28" fill="#EAF2FA"/>
      <path d="M46 108 q12 -14 26 -2" stroke="#5E9A52" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M128 108 q12 -14 26 -2" stroke="#5E9A52" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="56" cy="100" r="15" fill="#E2604A"/>
      <circle cx="70" cy="104" r="12" fill="#F08A3C"/>
      <circle cx="58" cy="88" r="10" fill="#F6B84B"/>
      <circle cx="138" cy="100" r="15" fill="#E2604A"/>
      <circle cx="152" cy="104" r="12" fill="#F08A3C"/>
      <circle cx="140" cy="88" r="10" fill="#F6B84B"/>
      <path d="M100 30 v70" stroke="#8A6A46" stroke-width="7" stroke-linecap="round"/>
      <path d="M100 30 l-26 16 M100 30 l26 16" stroke="#8A6A46" stroke-width="6" stroke-linecap="round"/>
      <circle cx="100" cy="24" r="9" fill="#FFC24B"/>
      <path d="M60 120 q40 14 80 0" stroke="#8A6A46" stroke-width="5" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  // Moni dan Kak Rara berpelukan (Moni_Hug.png + Kak_Rara_Hug.png dari Drive,
  // jarak sama seperti halaman 16). Kak Rara sedikit lebih besar dari Moni.
  return frame(imageLayer('moni-hug', 6.7, 10, 60, 60, color) + imageLayer('kak-rara-hug', 42.1, 6.5, 53.6, 63.5), '0 0 105 75');
}

/* ------------------ Orang dewasa terpercaya ------------------
   Semua tokoh hewan: keluarga monyet dari folder Elements di Drive. */
const TRUSTED_ART = {
  'Bunda / Ayah': ['monkey-mother', 'monkey-father'],
  'Guru': ['monkey-teacher'],
  'Nenek / Kakek': ['monkey-grandmother', 'monkey-grandfather'],
};
export function trustedArt(label) {
  const names = TRUSTED_ART[label] || ['monkey-mother'];
  // Ibu dan nenek sedikit lebih kecil dari ayah dan kakek
  const small = (n) => n === 'monkey-mother' || n === 'monkey-grandmother';
  return `<span class="trusted-art">${names.map((n) => `<img class="${small(n) ? 'is-small' : ''}" src="${charSrc(n)}" alt="" draggable="false"/>`).join('')}</span>`;
}

/* Wajah Moni untuk perasaan dan kuis */
const FACE_FILE = { Senang: 'moni-face-happy', Sedih: 'moni-face-sad', Takut: 'moni-face-scared', Marah: 'moni-face-mad', Tenang: 'moni-face-happy' };
export function moniFace(label) {
  return `<img class="face__img" src="${charSrc(FACE_FILE[label] || 'moni-face-happy')}" alt="" draggable="false"/>`;
}

/* ------------------------- Stiker cerita ------------------------- */
/* Stiker: Moni bersorak tepat di tengah lingkaran (titik tengah badan
   Moni di PNG ada di 51,5% lebar dan 49,5% tinggi gambar), dengan
   jarak yang sama ke tepi lingkaran. */
export function stickerArt(color) {
  return frame('<circle cx="50" cy="50" r="47" fill="#fff2be" stroke="#ffc24b" stroke-width="3"/>' +
    imageLayer('moni-cheer', 16.4, 18.4, 65.3, 64.7, color));
}
