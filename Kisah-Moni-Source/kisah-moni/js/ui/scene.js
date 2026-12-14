import { frame, imageLayer, charSrc } from './character-art.js';
/* ============================================================
   LATAR — v2. 5 background sesuai PRD + varian cahaya.
   Lapisan: langit, matahari/bulan, awan, bukit bersawah
   (terasering khas Jawa Barat), bambu, pohon, rumput, bunga.
   API tidak berubah: sceneBg(kind, variant) & choiceArt(kind).
   ============================================================ */

let uid = 0;

const PALETTES = {
  day: {
    sky: ['#BDE4F7', '#EAF7FA'],
    sun: '#FFE9A0',
    glow: 'rgba(255,224,130,0.55)',
    cloud: 'rgba(255,255,255,0.85)',
    hillFar: '#A9D6AE',
    hillMid: '#8CC47C',
    hillNear: '#6FA75C',
    ground: '#5C8F4C',
    grass: '#4A7A3E',
    canopy: '#4A8A46',
    canopy2: '#3F7A3E',
    canopy3: '#5E9B54',
    trunk: '#6B4A34',
    trunk2: '#543926',
    path: '#DCC9A6',
    extra: null,
  },
  morning: {
    sky: ['#FFE3B8', '#FFF7E7'],
    sun: '#FFE9A8',
    glow: 'rgba(255,220,150,0.6)',
    cloud: 'rgba(255,250,240,0.8)',
    hillFar: '#C2DFB4',
    hillMid: '#9CC684',
    hillNear: '#7FAE66',
    ground: '#689A52',
    grass: '#569045',
    canopy: '#4C8A46',
    canopy2: '#41803C',
    canopy3: '#5B9A53',
    trunk: '#6B4A34',
    trunk2: '#543926',
    path: '#E3D3B0',
    extra: 'haze',
  },
  sunset: {
    sky: ['#8F7AB8', '#FF9E6D', '#FFD9A0'],
    sun: '#FFC46B',
    glow: 'rgba(255,170,90,0.55)',
    cloud: 'rgba(255,224,190,0.55)',
    hillFar: '#8F82A8',
    hillMid: '#75689A',
    hillNear: '#5E5484',
    ground: '#4A4260',
    grass: '#3E3753',
    canopy: '#463F63',
    canopy2: '#3A3455',
    canopy3: '#564D78',
    trunk: '#3E3450',
    trunk2: '#332B44',
    path: '#8A7C9E',
    extra: 'glow',
  },
  night: {
    sky: ['#0C1730', '#1D2E4F'],
    sun: '#F4F1D6',
    glow: 'rgba(244,241,214,0.25)',
    cloud: 'rgba(200,215,240,0.18)',
    hillFar: '#1B2C46',
    hillMid: '#16243A',
    hillNear: '#132033',
    ground: '#101B2C',
    grass: '#0D1625',
    canopy: '#16283C',
    canopy2: '#122134',
    canopy3: '#1B3047',
    trunk: '#0E1826',
    trunk2: '#0A121D',
    path: '#22344E',
    extra: 'stars',
  },
  storm: {
    sky: ['#576772', '#8796A0'],
    sun: '#9DAAB2',
    glow: 'rgba(157,170,178,0.2)',
    cloud: 'rgba(255,255,255,0.5)',
    hillFar: '#5F7079',
    hillMid: '#4E5E68',
    hillNear: '#43525B',
    ground: '#3A474F',
    grass: '#313D44',
    canopy: '#33434A',
    canopy2: '#2A383F',
    canopy3: '#3C4E56',
    trunk: '#2C3A40',
    trunk2: '#232F34',
    path: '#5A6A72',
    extra: 'storm',
  },
  after: {
    sky: ['#A8D8D0', '#E9F7EF'],
    sun: '#FFF2C4',
    glow: 'rgba(255,240,180,0.55)',
    cloud: 'rgba(255,255,255,0.85)',
    hillFar: '#A9D6AE',
    hillMid: '#8CC47C',
    hillNear: '#7BB167',
    ground: '#69A055',
    grass: '#57904A',
    canopy: '#4A8A46',
    canopy2: '#41803C',
    canopy3: '#589B51',
    trunk: '#6B4A34',
    trunk2: '#543926',
    path: '#DCC9A6',
    extra: 'rainbow',
  },
};
/* 'sunny' dipakai halaman 9 — sama dengan day */
PALETTES.sunny = PALETTES.day;

function skyGradient(p, id) {
  const stops = p.sky.map((c, i) => `<stop offset="${(i / Math.max(1, p.sky.length - 1)) * 100}%" stop-color="${c}"/>`).join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient>`;
}

/* ------------------------- Elemen umum ------------------------- */
function clouds(p) {
  const c = p.cloud;
  return `
    <g class="km-cloud" style="transform-box: fill-box; transform-origin: center">
      <ellipse cx="66" cy="70" rx="46" ry="16" fill="${c}"/>
      <ellipse cx="90" cy="58" rx="28" ry="13" fill="${c}"/>
      <ellipse cx="44" cy="60" rx="20" ry="11" fill="${c}"/>
    </g>
    <g class="km-cloud km-cloud--2" style="transform-box: fill-box; transform-origin: center">
      <ellipse cx="308" cy="120" rx="38" ry="13" fill="${c}" opacity="0.8"/>
      <ellipse cx="330" cy="110" rx="22" ry="10" fill="${c}" opacity="0.8"/>
    </g>`;
}

function stars() {
  let out = '';
  for (let i = 0; i < 30; i++) {
    const x = (i * 53) % 380 + 6;
    const y = (i * 37) % 210 + 12;
    const r = i % 4 === 0 ? 2 : 1.2;
    out += `<circle class="km-star" style="animation-delay:${(i % 6) * 0.4}s" cx="${x}" cy="${y}" r="${r}" fill="#FDF7E0" opacity="${0.35 + (i % 5) * 0.1}"/>`;
  }
  return out;
}

function moon(p) {
  return `<circle cx="306" cy="86" r="30" fill="${p.sun}"/>
    <circle cx="318" cy="78" r="27" fill="#16294A"/>`;
}

function sun(p, variant) {
  if (variant === 'night') return moon(p);
  const cy = variant === 'sunset' ? 260 : 84;
  const cx = variant === 'sunset' ? 292 : 310;
  return `<circle cx="${cx}" cy="${cy}" r="52" fill="${p.glow}"/>
    <circle cx="${cx}" cy="${cy}" r="34" fill="${p.sun}"/>`;
}

function lightRays(variant) {
  if (!['day', 'morning', 'sunny', 'after'].includes(variant)) return '';
  return `<g style="mix-blend-mode:soft-light">
    <path d="M306 26 L112 500 L186 500 L334 26z" fill="#FFF8DC" opacity="0.22"/>
    <path d="M330 38 L226 500 L258 500 L350 38z" fill="#FFF8DC" opacity="0.16"/>
  </g>`;
}

function morningMist(variant) {
  if (variant !== 'morning') return '';
  return `<g opacity="0.5">
    <ellipse cx="96" cy="330" rx="120" ry="18" fill="#FFFDF2" opacity="0.38"/>
    <ellipse cx="286" cy="356" rx="110" ry="16" fill="#FFFDF2" opacity="0.3"/>
  </g>`;
}

function vignette(id) {
  return `<rect width="390" height="500" fill="url(#${id})"/>`;
}

function hills(p) {
  return `
    <path d="M0 322 q100 -66 200 -26 q110 40 190 -10 v120 H0z" fill="${p.hillFar}"/>
    <path d="M0 344 q96 -34 180 -8 q40 12 78 6 q50 -8 90 -20" fill="none" stroke="${p.hillMid}" stroke-width="7" opacity="0.5"/>
    <path d="M0 366 q130 -40 240 -8 q88 26 150 -4 v120 H0z" fill="${p.hillMid}"/>
    <path d="M0 384 q60 -16 110 -8 q70 10 120 0" fill="none" stroke="${p.hillNear}" stroke-width="7" opacity="0.45"/>
    <path d="M0 400 q140 -30 260 -2 q70 16 130 -4 v110 H0z" fill="${p.hillNear}"/>`;
}

function ground(p, variant) {
  const g = p.ground;
  let out = `<rect y="414" width="390" height="86" fill="${g}"/>
    <ellipse cx="195" cy="414" rx="220" ry="16" fill="${p.hillNear}" opacity="0.55"/>`;
  if (variant === 'after') {
    out += `<ellipse cx="90" cy="452" rx="34" ry="7" fill="#8FC6EA" opacity="0.6"/>
      <ellipse cx="300" cy="470" rx="26" ry="5" fill="#8FC6EA" opacity="0.5"/>`;
  }
  return out;
}

function grassTufts(p, seed = 0) {
  let out = '';
  for (let i = 0; i < 16; i++) {
    const x = 10 + ((i * 67 + seed * 29) % 372);
    const y = 428 + ((i * 41 + seed * 13) % 62);
    const h = 10 + ((i + seed) % 4) * 5;
    out += `<path d="M${x} ${y} q3 -${h} 7 -${h + 3}" stroke="${p.grass}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M${x + 7} ${y} q3 -${h - 2} 6 -${h + 1}" stroke="${p.grass}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  return out;
}

function flowers(p, seed = 0) {
  const cols = ['#FF8FA3', '#FFD166', '#B983FF', '#FFFFFF'];
  let out = '';
  for (let i = 0; i < 9; i++) {
    const x = 16 + ((i * 83 + seed * 31) % 360);
    const y = 434 + ((i * 47 + seed * 17) % 56);
    const col = cols[(i + seed) % cols.length];
    out += `<circle cx="${x}" cy="${y}" r="4.4" fill="${col}"/>
      <circle cx="${x}" cy="${y}" r="1.6" fill="#F6B84B"/>`;
  }
  return out;
}

function tree(x, y, scale, p, big = false) {
  const w = big ? 120 : 80;
  const h = big ? 190 : 130;
  return `
    <g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M0 0 q-14 -34 -22 -44" stroke="${p.trunk2}" stroke-width="20" fill="none" stroke-linecap="round"/>
      <path d="M0 0 q16 -30 26 -40" stroke="${p.trunk2}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M-8 8 q6 -46 2 -66" stroke="${p.trunk2}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-66" rx="${w / 2}" ry="${h / 3}" fill="${p.canopy}"/>
      <ellipse cx="-38" cy="-80" rx="${w * 0.42}" ry="${h * 0.26}" fill="${p.canopy2}"/>
      <ellipse cx="40" cy="-78" rx="${w * 0.4}" ry="${h * 0.25}" fill="${p.canopy2}"/>
      <ellipse cx="0" cy="-104" rx="${w * 0.36}" ry="${h * 0.24}" fill="${p.canopy3}"/>
      <ellipse cx="-8" cy="-102" rx="${w * 0.3}" ry="${h * 0.2}" fill="${p.canopy}"/>
      <circle cx="-46" cy="-86" r="7" fill="#F6B84B" opacity="0.85"/>
      <circle cx="34" cy="-96" r="5.6" fill="#FF8FA3" opacity="0.85"/>
      <circle cx="8" cy="-66" r="4.8" fill="#F6B84B" opacity="0.85"/>
      <path class="km-vine" d="M-30 -52 q10 24 -2 40" stroke="${p.canopy2}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path class="km-vine" d="M24 -56 q-8 22 2 36" stroke="${p.canopy2}" stroke-width="4" fill="none" stroke-linecap="round"/>
    </g>`;
}

function jatiTree(x, y, scale, p) {
  return `
    <g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M0 0 q-6 -58 -2 -118" stroke="${p.trunk}" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="M-2 -78 q-26 -16 -46 -20" stroke="${p.trunk}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M-2 -94 q24 -14 44 -18" stroke="${p.trunk}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <ellipse cx="-46" cy="-108" rx="34" ry="22" fill="${p.canopy2}"/>
      <ellipse cx="42" cy="-118" rx="36" ry="23" fill="${p.canopy3}"/>
      <ellipse cx="0" cy="-136" rx="42" ry="28" fill="${p.canopy}"/>
      <ellipse cx="-16" cy="-156" rx="26" ry="17" fill="${p.canopy3}"/>
      <ellipse cx="22" cy="-150" rx="22" ry="14" fill="${p.canopy2}"/>
      <path d="M-52 -122 q10 10 24 6" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.18"/>
      <path d="M18 -150 q12 8 24 2" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.16"/>
      <path d="M-38 -92 q-2 26 4 40" stroke="${p.canopy3}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/>
      <ellipse cx="-34" cy="-52" rx="6" ry="9" fill="#C9A05C" transform="rotate(-14 -34 -52)"/>
      <ellipse cx="-30" cy="-34" rx="5.4" ry="8" fill="#D8B26E" transform="rotate(-10 -30 -34)"/>
      <ellipse cx="46" cy="-90" rx="5" ry="8" fill="#C9A05C" transform="rotate(12 46 -90)"/>
    </g>`;
}

function bamboo(x, y, scale, p) {
  const stems = [0, 14, -12];
  let out = '';
  stems.forEach((dx, i) => {
    const s = 1 - i * 0.14;
    out += `
      <g transform="translate(${x + dx} ${y}) scale(${scale * s})">
        <path d="M0 0 q4 -60 2 -120" stroke="${p.grass}" stroke-width="11" fill="none" stroke-linecap="round"/>
        <path d="M0 -34 l-3 -34 M0 -34 l3 -34" stroke="#BBD39A" stroke-width="2.4" opacity="0.5"/>
        <path d="M0 -88 l-3 -30 M0 -88 l3 -30" stroke="#BBD39A" stroke-width="2.4" opacity="0.5"/>
        <ellipse cx="-14" cy="-118" rx="15" ry="6" fill="${p.canopy3}" transform="rotate(-24 -14 -118)"/>
        <ellipse cx="12" cy="-126" rx="14" ry="5.6" fill="${p.canopy3}" transform="rotate(18 12 -126)"/>
      </g>`;
  });
  return out;
}

function bush(x, y, p, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="0" cy="0" rx="26" ry="16" fill="${p.canopy}"/>
    <ellipse cx="-16" cy="-4" rx="18" ry="12" fill="${p.canopy3}"/>
    <ellipse cx="18" cy="-3" rx="16" ry="11" fill="${p.canopy2}"/>
    <circle cx="0" cy="-12" r="5" fill="#FF8FA3" opacity="0.9"/>
    <circle cx="14" cy="-6" r="4" fill="#F6B84B" opacity="0.9"/>
  </g>`;
}

function fireflies(p) {
  let out = '';
  [[40, 60], [62, 74], [76, 52], [88, 68], [30, 76], [70, 44]].forEach(([x, y], i) => {
    out += `<circle class="km-firefly" style="animation-delay:${i * 0.5}s" cx="${x * 3.9}" cy="${y * 4.2}" r="2.6" fill="#FFE58A" opacity="0.9"/>`;
  });
  return out;
}

/* --------------------------- Panggung --------------------------- */
export const SCENERY = {
  gathering: { day: 'gathering-tree-day', sunset: 'gathering-tree-sunset', after: 'forest-clearing-after-storm' },
  clearing: { sunny: 'forest-clearing-sunny', storm: 'forest-clearing-storm', after: 'forest-clearing-after-storm' },
  nest: { night: 'moni-nest-night' },
  path: { morning: 'forest-edge-path-morning' },
  kurahouse: { day: 'pak-kura-place-and-pool-day' },
  pond: { day: 'pak-kura-pool-closeup-day' },
  cave: { storm: 'cave-interior' },
};

/* Dua set latar dari Drive: 'tall' (HP potret, 1290x2796) dan
   'wide' (iPad lanskap, 2732x2048). Panggung memilih yang paling pas. */
export const SCENE_RATIO = { tall: 720 / 1560, wide: 1400 / 1050 };

export function sceneryUrl(name, shape = 'wide') {
  const path = 'assets/scenes/' + shape + '/' + name + '.webp';
  return globalThis.__KISAH_SCENES__?.[path] || path;
}

export function sceneName(kind, variant) {
  return SCENERY[kind]?.[variant] || SCENERY[kind]?.[Object.keys(SCENERY[kind] || {})[0]] || null;
}

export function sceneBg(kind, variant = 'day', shape = 'wide') {
  const name = sceneName(kind, variant);
  if (name) {
    const butterfly = ['day', 'morning', 'sunny'].includes(variant)
      ? '<span class="forest-butterfly" aria-hidden="true"></span>' : '';
    return `<img class="forest-landscape" src="${sceneryUrl(name, shape)}" alt="" draggable="false"/>${butterfly}`;
  }
  const p = PALETTES[variant] || PALETTES.day;
  const id = `sky${++uid}`;

  const vigId = `vig${++uid}`;
  const base = `
    <defs>
      ${skyGradient(p, id)}
      <radialGradient id="${vigId}" cx="50%" cy="42%" r="74%">
        <stop offset="52%" stop-color="#1B2B22" stop-opacity="0"/>
        <stop offset="100%" stop-color="#14231B" stop-opacity="0.16"/>
      </radialGradient>
    </defs>
    <rect width="390" height="500" fill="url(#${id})"/>
    ${variant === 'night' ? stars() : ''}
    ${sun(p, variant)}
    ${lightRays(variant)}
    ${clouds(p)}
    ${morningMist(variant)}
    ${hills(p)}
    ${ground(p, variant)}
    ${grassTufts(p)}
    ${flowers(p)}`;

  let art = '';

  if (kind === 'gathering') {
    art = `
      ${tree(86, 432, 1.42, p, true)}
      ${jatiTree(338, 434, 0.92, p)}
      ${bamboo(18, 446, 0.78, p)}
      ${bush(292, 466, p)}
      <ellipse cx="196" cy="432" rx="132" ry="23" fill="${p.ground}" opacity="0.45"/>
      <path d="M104 442 q92 -22 184 0" stroke="${p.grass}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.5"/>
      ${bush(146, 468, p, 0.75)}
      <g opacity="0.9">
        <ellipse cx="60" cy="450" rx="16" ry="6.4" fill="#E8D9C5"/>
        <ellipse cx="60" cy="446" rx="15" ry="5.4" fill="#F2E6D2"/>
        <circle cx="52" cy="444" r="3.6" fill="#D9B98C" opacity="0.9"/>
      </g>
      ${variant === 'night' ? fireflies(p) : `
        <g class="km-butterfly" style="animation-delay:-1.2s">
          <path d="M176 300 q-8 -10 -16 -2 q8 8 16 2z" fill="#FFD166"/>
          <path d="M176 300 q8 -10 16 -2 q-8 8 -16 2z" fill="#FFB3C7"/>
          <circle cx="176" cy="300" r="1.4" fill="#4A3322"/>
        </g>
        <g class="km-butterfly" style="animation-delay:-3.4s">
          <path d="M256 340 q-7 -9 -14 -2 q7 7 14 2z" fill="#FFB3C7"/>
          <path d="M256 340 q7 -9 14 -2 q-7 7 -14 2z" fill="#FFD166"/>
          <circle cx="256" cy="340" r="1.2" fill="#4A3322"/>
        </g>`}`;
  } else if (kind === 'nest') {
    art = `
      <path d="M0 52 q48 -26 96 -2 q-6 26 -34 30 q-38 4 -62 -10z" fill="${p.canopy2}" opacity="0.95"/>
      <path d="M390 74 q-46 -24 -90 -2 q8 24 34 28 q34 4 56 -12z" fill="${p.canopy3}" opacity="0.9"/>
      <path d="M52 236 q146 -66 292 -8" stroke="${p.trunk}" stroke-width="17" fill="none" stroke-linecap="round"/>
      <path d="M52 236 q146 -66 292 -8" stroke="${p.trunk2}" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.55"/>
      <path d="M64 240 q140 -54 278 -6" stroke="#FFFFFF" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.14"/>
      ${tree(64, 414, 1.34, p, true)}
      ${tree(340, 408, 0.86, p)}
      <ellipse cx="238" cy="224" rx="38" ry="15" fill="#8A6A46"/>
      <ellipse cx="238" cy="218" rx="38" ry="14" fill="#A5814F"/>
      <path d="M206 214 q32 -22 64 0" stroke="#8A6A46" stroke-width="5" fill="none"/>
      <path d="M212 216 q28 10 54 0" stroke="#C29A62" stroke-width="3" fill="none" opacity="0.85"/>
      <ellipse cx="228" cy="212" rx="8.4" ry="9" fill="#F6E7C8"/>
      <ellipse cx="248" cy="210" rx="7.6" ry="8" fill="#F2DFBC"/>
      <path d="M224 208 q4 -3 8 0" stroke="#D8C49C" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M244 206 q4 -3 8 0" stroke="#D8C49C" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M262 208 q26 -10 44 0" stroke="${p.trunk}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="304" cy="206" r="5" fill="#FF8FA3" opacity="0.9"/>
      <path d="M44 210 q-8 26 2 44" stroke="${p.canopy3}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0.7"/>
      <path d="M356 232 q6 24 -2 40" stroke="${p.canopy3}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/>
      <g class="km-nest-sway">
        <ellipse cx="298" cy="186" rx="18" ry="7.4" fill="#8A6A46"/>
        <ellipse cx="298" cy="182" rx="18" ry="6.8" fill="#A5814F"/>
        <circle cx="292" cy="180" r="3.6" fill="#F6E7C8"/>
        <circle cx="303" cy="179" r="3.2" fill="#F2DFBC"/>
      </g>
      ${variant === 'night' ? fireflies(p) : ''}
      ${bush(338, 454, p, 0.9)}
      <ellipse cx="166" cy="456" rx="24" ry="5" fill="#20301F" opacity="0.15"/>`;
  } else if (kind === 'path') {
    art = `
      <path d="M150 500 C176 466 200 440 200 408 C200 372 168 348 176 316 C184 282 220 262 216 232 C212 204 198 186 204 160 C208 144 216 136 220 128"
        stroke="#B9A176" stroke-width="84" fill="none" stroke-linecap="round" opacity="0.22"/>
      <path d="M150 500 C176 466 200 440 200 408 C200 372 168 348 176 316 C184 282 220 262 216 232 C212 204 198 186 204 160 C208 144 216 136 220 128"
        stroke="${p.path}" stroke-width="72" fill="none" stroke-linecap="round" opacity="0.82"/>
      <path d="M150 500 C176 466 200 440 200 408 C200 372 168 348 176 316 C184 282 220 262 216 232 C212 204 198 186 204 160 C208 144 216 136 220 128"
        stroke="#E9D9B8" stroke-width="50" fill="none" stroke-linecap="round" opacity="0.72"/>
      <path d="M150 500 C176 466 200 440 200 408 C200 372 168 348 176 316 C184 282 220 262 216 232 C212 204 198 186 204 160 C208 144 216 136 220 128"
        stroke="#F5E9CE" stroke-width="28" fill="none" stroke-linecap="round" opacity="0.5"/>
      <g stroke="${p.grass}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9">
        <path d="M114 484 q-2 -10 3 -15 M106 478 q1 -8 6 -11"/>
        <path d="M240 470 q4 -9 10 -12 M248 464 q1 -7 5 -9"/>
        <path d="M132 432 q-4 -10 0 -16 M124 426 q0 -8 4 -12"/>
        <path d="M226 414 q4 -9 10 -12 M232 408 q1 -7 5 -9"/>
        <path d="M144 372 q-3 -9 1 -15 M138 366 q0 -7 4 -10"/>
        <path d="M214 344 q4 -9 10 -11 M220 338 q1 -6 5 -8"/>
        <path d="M154 306 q-3 -8 1 -13"/>
        <path d="M238 290 q4 -8 9 -10"/>
      </g>
      <ellipse cx="182" cy="470" rx="8" ry="4.2" fill="#C9B18A" opacity="0.9"/>
      <ellipse cx="166" cy="438" rx="7" ry="3.8" fill="#C9B18A" opacity="0.85"/>
      <ellipse cx="198" cy="402" rx="6.4" ry="3.4" fill="#C9B18A" opacity="0.8"/>
      <ellipse cx="176" cy="364" rx="6" ry="3.2" fill="#C9B18A" opacity="0.8"/>
      <ellipse cx="210" cy="326" rx="5.4" ry="3" fill="#C9B18A" opacity="0.75"/>
      <ellipse cx="196" cy="292" rx="5" ry="2.8" fill="#C9B18A" opacity="0.7"/>
      <g fill="#8A6A46" opacity="0.35">
        <ellipse cx="188" cy="486" rx="4.4" ry="6" transform="rotate(8 188 486)"/>
        <ellipse cx="204" cy="456" rx="4.2" ry="5.6" transform="rotate(-6 204 456)"/>
        <ellipse cx="190" cy="424" rx="3.8" ry="5" transform="rotate(10 190 424)"/>
        <ellipse cx="198" cy="388" rx="3.4" ry="4.4" transform="rotate(-8 198 388)"/>
      </g>
      ${jatiTree(54, 428, 0.96, p)}
      ${tree(348, 408, 1.18, p)}
      ${bamboo(22, 448, 0.82, p)}
      ${bush(76, 466, p)}
      ${bush(330, 458, p, 0.85)}
      <path d="M286 468 q10 -10 20 -2" stroke="#8A6A46" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="306" cy="470" rx="7" ry="3.4" fill="#C08A5E"/>
      <ellipse cx="306" cy="466" rx="9" ry="4.4" fill="#F2E6D2"/>
      <ellipse cx="98" cy="470" rx="5" ry="7" fill="#E2604A" transform="rotate(18 98 470)"/>
      <ellipse cx="118" cy="458" rx="4" ry="5.4" fill="#F6B84B" transform="rotate(-14 118 458)"/>
      <ellipse cx="314" cy="300" rx="4.6" ry="6.4" fill="#C9A05C" transform="rotate(22 314 300)"/>
      <g class="km-butterfly" style="animation-delay:-2.1s">
        <path d="M238 330 q-7 -9 -14 -2 q7 7 14 2z" fill="#FFD166"/>
        <path d="M238 330 q7 -9 14 -2 q-7 7 -14 2z" fill="#FF9EB3"/>
      </g>`;
  } else if (kind === 'pond') {
    art = `
      ${bamboo(38, 438, 1.02, p)}
      ${bamboo(70, 448, 0.72, p)}
      <path d="M112 436 q-5 -26 2 -42 M124 438 q3 -24 12 -34" stroke="#6E9A52" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="114" cy="392" rx="3.4" ry="9" fill="#8A6A46"/>
      <ellipse cx="136" cy="402" rx="3" ry="8" fill="#A5814F"/>
      <path d="M104 434 q-10 -12 -20 -6 M132 440 q10 -10 18 -4" stroke="#7BA85F" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g transform="translate(68 444)">
        <ellipse cx="0" cy="6" rx="27" ry="13" fill="#9A9486"/>
        <ellipse cx="-3" cy="1" rx="21" ry="9" fill="#C6BEAE"/>
        <path d="M-16 -10 q16 -12 32 0 l-4 10 q-12 -7 -24 0z" fill="#F2A0A0"/>
        <path d="M-9 -5 q9 -5 18 0" stroke="#FFF4F0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M8 -8 q4 5 0 10" stroke="#E8837A" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>
      ${tree(332, 404, 1.05, p)}
      ${bamboo(362, 452, 0.78, p)}
      <ellipse cx="196" cy="456" rx="158" ry="50" fill="#6FB8CF"/>
      <ellipse cx="196" cy="450" rx="140" ry="40" fill="#8FD0E0"/>
      <ellipse cx="190" cy="444" rx="104" ry="26" fill="#B6E6F0" opacity="0.75"/>
      <ellipse cx="228" cy="430" rx="46" ry="10" fill="#DFF5FA" opacity="0.45"/>
      <path d="M88 440 q26 -9 52 0" stroke="#E7F7FB" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      <path d="M244 464 q26 -9 50 0" stroke="#E7F7FB" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      <path d="M140 470 q18 -6 36 0" stroke="#E7F7FB" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="0.8"/>
      <g transform="translate(152 458) rotate(-8)">
        <ellipse cx="0" cy="0" rx="14" ry="6" fill="#F08A3C"/>
        <path d="M12 0 q7 -6 12 0 q-5 6 -12 0z" fill="#F6B84B"/>
        <circle cx="-6" cy="-1" r="1.2" fill="#2A211B"/>
      </g>
      <g transform="translate(256 436) rotate(10)">
        <ellipse cx="0" cy="0" rx="11" ry="4.6" fill="#E2604A"/>
        <path d="M-9 0 q-6 -5 -10 0 q4 5 10 0z" fill="#F2A0A0"/>
        <circle cx="4" cy="-1" r="1" fill="#2A211B"/>
      </g>
      <ellipse cx="150" cy="456" rx="16" ry="6" fill="#5E9A52" transform="rotate(-14 150 456)"/>
      <ellipse cx="256" cy="438" rx="13" ry="5" fill="#4E8B4A" transform="rotate(10 256 438)"/>
      <circle cx="256" cy="436" r="5" fill="#FF8FA3"/>
      <circle cx="256" cy="436" r="2" fill="#FFD166"/>
      <path d="M322 400 q-4 -36 12 -46" stroke="#57904A" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M336 400 q2 -30 14 -38" stroke="#57904A" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="330" cy="354" rx="10" ry="17" fill="#7BA85F"/>
      <ellipse cx="344" cy="364" rx="7" ry="12" fill="#6E9A52"/>
      <path d="M120 402 q30 -10 60 0" stroke="#9BD8E6" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>
      <circle cx="104" cy="424" r="2" fill="#FFFFFF" opacity="0.8"/>
      <circle cx="282" cy="448" r="1.8" fill="#FFFFFF" opacity="0.8"/>
      ${bush(56, 466, p, 0.9)}`;
  } else if (kind === 'clearing') {
    const storm = variant === 'storm';
    art = `
      ${jatiTree(34, 416, 0.9, p)}
      ${tree(358, 402, 0.82, p)}
      <ellipse cx="196" cy="440" rx="142" ry="27" fill="${p.ground}" opacity="0.45"/>
      ${bush(88, 470, p)}
      ${bush(310, 466, p, 0.85)}
      <path d="M156 468 q40 -8 80 0" stroke="${p.grass}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.5"/>
      <path d="M212 476 q10 -10 20 -2" stroke="#8A6A46" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="232" cy="478" rx="7" ry="3.2" fill="#C08A5E"/>
      <ellipse cx="232" cy="474" rx="9" ry="4.2" fill="#F2E6D2"/>
      ${storm
        ? `<path d="M46 132 q92 -42 184 -8" stroke="#3A474F" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.85"/>
           <path d="M88 160 q86 -34 168 -8" stroke="#3A474F" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.7"/>
           <path d="M168 300 q40 -30 80 -6" stroke="#3A474F" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.6"/>
           <path d="M246 128 q62 -26 116 -8" stroke="${p.trunk}" stroke-width="12" fill="none" stroke-linecap="round"/>
           <g class="km-nest-sway">
             <ellipse cx="300" cy="148" rx="16" ry="6.6" fill="#8A6A46"/>
             <ellipse cx="300" cy="144" rx="16" ry="6" fill="#A5814F"/>
             <circle cx="294" cy="142" r="3.2" fill="#F6E7C8"/>
             <circle cx="305" cy="142" r="3" fill="#F2DFBC"/>
           </g>
           <g class="km-nest-sway" style="animation-delay:-0.9s">
             <ellipse cx="258" cy="176" rx="12" ry="5" fill="#8A6A46"/>
             <ellipse cx="258" cy="173" rx="12" ry="4.6" fill="#A5814F"/>
           </g>
           <g fill="${p.canopy3}" opacity="0.85">
             <ellipse cx="92" cy="356" rx="7" ry="3" transform="rotate(24 92 356)"/>
             <ellipse cx="284" cy="330" rx="6" ry="2.6" transform="rotate(-18 284 330)"/>
             <ellipse cx="208" cy="300" rx="5" ry="2.2" transform="rotate(34 208 300)"/>
           </g>`
        : `<g class="km-butterfly" style="animation-delay:-0.8s">
             <path d="M140 330 q-8 -10 -16 -2 q8 8 16 2z" fill="#FFD166"/>
             <path d="M140 330 q8 -10 16 -2 q-8 8 -16 2z" fill="#FFB3C7"/>
           </g>
           <g class="km-butterfly" style="animation-delay:-3s">
             <path d="M282 366 q-7 -9 -14 -2 q7 7 14 2z" fill="#FF9EB3"/>
             <path d="M282 366 q7 -9 14 -2 q-7 7 -14 2z" fill="#FFD166"/>
           </g>
           <ellipse cx="150" cy="452" rx="5" ry="7" fill="#FF8FA3" transform="rotate(16 150 452)"/>
           <ellipse cx="300" cy="448" rx="4.4" ry="6" fill="#FFD166" transform="rotate(-12 300 448)"/>`}`;
  } else if (kind === 'kurahouse') {
    art = `
      <g transform="translate(26 412)">
        <rect x="18" y="-58" width="9" height="66" rx="4" fill="#7A5234"/>
        <rect x="126" y="-58" width="9" height="66" rx="4" fill="#7A5234"/>
        <path d="M-6 -58 q78 -14 156 0 l-6 12 q-72 -12 -144 0z" fill="#B08A5A"/>
        <path d="M-10 -56 L72 -132 L154 -56 L146 -44 L72 -112 L-2 -44 Z" fill="#8E6C44"/>
        <path d="M-2 -56 L72 -124 L146 -56" stroke="#5E4630" stroke-width="4" fill="none" stroke-linejoin="round" opacity="0.75"/>
        <g stroke="#C9A05C" fill="none" stroke-linecap="round" opacity="0.6">
          <path d="M6 -54 L72 -116 L138 -54" stroke-width="3.4"/>
          <path d="M20 -54 L72 -106 L124 -54" stroke-width="2.8"/>
          <path d="M34 -54 L72 -96 L110 -54" stroke-width="2.4"/>
        </g>
        <g stroke="#6E5236" stroke-width="2.2" stroke-linecap="round" opacity="0.55">
          <path d="M-4 -58 l-2 9 M8 -58 l-2 9 M20 -58 l-2 9 M32 -58 l-2 9 M44 -58 l-2 9 M56 -58 l-2 9"/>
          <path d="M68 -58 l-2 9 M80 -58 l-2 9 M92 -58 l-2 9 M104 -58 l-2 9 M116 -58 l-2 9 M128 -58 l-2 9 M140 -58 l-2 9"/>
        </g>
        <path d="M64 -126 q8 -8 16 0 q-8 8 -16 0z" fill="#6E9A52"/>
        <rect x="98" y="-116" width="11" height="28" rx="3" fill="#7A5234"/>
        <rect x="95" y="-120" width="17" height="7" rx="3" fill="#5E4630"/>
        <g opacity="0.55" stroke="#F4EFE4" stroke-width="3" fill="none" stroke-linecap="round">
          <path d="M102 -124 q-7 -9 0 -17 q7 -7 0 -15"/>
          <path d="M112 -127 q5 -7 0 -14"/>
        </g>
        <rect x="20" y="-46" width="112" height="46" rx="8" fill="#D8B98C"/>
        <path d="M24 -40 h104 M24 -28 h104 M24 -16 h104" stroke="#C4A272" stroke-width="2" opacity="0.55"/>
        <g transform="translate(81 -43)">
          <path d="M-17 4 q17 -24 34 0 q-4 12 -17 14 q-13 -2 -17 -14z" fill="#6E8F5B" stroke="#4E6136" stroke-width="2.4"/>
          <path d="M-8 0 l7 -4 M8 0 l-7 -4 M0 -7 v9" stroke="#4E6136" stroke-width="2" fill="none" stroke-linecap="round"/>
        </g>
        <rect x="42" y="-34" width="26" height="34" rx="8" fill="#7A5234"/>
        <circle cx="62" cy="-17" r="2" fill="#FFD166"/>
        <rect x="92" y="-32" width="24" height="18" rx="6" fill="#8FCFE0" stroke="#6E4B2E" stroke-width="3"/>
        <path d="M104 -32 v18" stroke="#6E4B2E" stroke-width="2.4"/>
        <path d="M12 -58 l-8 60" stroke="#7A5234" stroke-width="5" stroke-linecap="round"/>
        <path d="M12 -58 l8 60" stroke="#7A5234" stroke-width="5" stroke-linecap="round"/>
        <path d="M4 -34 h16 M2 -20 h18 M0 -6 h20" stroke="#7A5234" stroke-width="4" stroke-linecap="round"/>
        <path d="M130 -44 q10 4 10 14" stroke="#6E9A52" stroke-width="3" fill="none" stroke-linecap="round"/>
        <ellipse cx="140" cy="-28" rx="5" ry="8" fill="#6E9A52"/>
        <ellipse cx="134" cy="-38" rx="4" ry="7" fill="#7BA85F"/>
      </g>
      <g transform="translate(214 452)">
        <ellipse cx="0" cy="6" rx="40" ry="10" fill="#20301F" opacity="0.14"/>
        <ellipse cx="0" cy="0" rx="34" ry="12" fill="#8E7A63"/>
        <ellipse cx="0" cy="-2" rx="26" ry="8" fill="#6B5A48"/>
        <path d="M-20 2 l10 -8 M-4 4 l6 -9 M14 2 l-4 -8" stroke="#4E4234" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="0" cy="2" rx="13" ry="4.4" fill="#FFCF8A" opacity="0.75"/>
        <circle cx="-30" cy="2" r="6" fill="#7A6A58"/>
        <circle cx="30" cy="2" r="6" fill="#7A6A58"/>
      </g>
      <g>
        <ellipse cx="326" cy="462" rx="84" ry="34" fill="#7CC3D8"/>
        <ellipse cx="326" cy="458" rx="70" ry="26" fill="#A5DDEA"/>
        <path d="M270 450 q22 -7 44 0" stroke="#E7F7FB" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <ellipse cx="352" cy="470" rx="14" ry="5" fill="#5E9A52" transform="rotate(-10 352 470)"/>
        <circle cx="352" cy="468" r="4" fill="#FF8FA3"/>
        <path d="M306 414 q-2 -26 10 -34" stroke="#57904A" stroke-width="4.4" fill="none" stroke-linecap="round"/>
        <path d="M318 414 q4 -22 14 -28" stroke="#57904A" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse cx="310" cy="378" rx="8" ry="13" fill="#7BA85F"/>
      </g>
      <g transform="translate(372 462)">
        <path d="M0 0 q-14 -22 -26 -28" stroke="#4E8B4A" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M0 0 q6 -28 2 -44" stroke="#4E8B4A" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M0 0 q18 -20 30 -22" stroke="#4E8B4A" stroke-width="5" fill="none" stroke-linecap="round"/>
        <ellipse cx="-24" cy="-26" rx="14" ry="6" fill="#6E9A52" transform="rotate(-26 -24 -26)"/>
        <ellipse cx="4" cy="-42" rx="13" ry="6" fill="#7BA85F" transform="rotate(-8 4 -42)"/>
        <ellipse cx="28" cy="-20" rx="14" ry="6" fill="#6E9A52" transform="rotate(20 28 -20)"/>
      </g>
      <path d="M136 452 q30 -10 60 0" stroke="#C9B18A" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.5"/>
      <ellipse cx="146" cy="470" rx="6" ry="4" fill="#C9B18A" opacity="0.8"/>
      <ellipse cx="252" cy="474" rx="5" ry="3.4" fill="#C9B18A" opacity="0.8"/>`;
  } else if (kind === 'cave') {
    const caveId = `cave${++uid}`;
    const mouthId = `mouth${++uid}`;
    art = `
      <defs>
        <linearGradient id="${caveId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2A3038"/>
          <stop offset="55%" stop-color="#3A424B"/>
          <stop offset="100%" stop-color="#4A4F55"/>
        </linearGradient>
        <linearGradient id="${mouthId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#8FA3AE"/>
          <stop offset="70%" stop-color="#7B8C95"/>
          <stop offset="100%" stop-color="#5E6D6A"/>
        </linearGradient>
        <clipPath id="${mouthId}-clip">
          <path d="M116 128 Q196 62 278 128 L292 420 Q196 452 102 420 Z"/>
        </clipPath>
      </defs>
      <path fill-rule="evenodd" fill="url(#${caveId})" d="M0 0 H390 V500 H0 Z
        M116 128 Q196 62 278 128 L292 420 Q196 452 102 420 Z"/>
      <g clip-path="url(#${mouthId}-clip)">
        <rect x="98" y="54" width="206" height="404" fill="url(#${mouthId})"/>
        <path d="M96 352 q52 -34 102 -8 q50 26 102 -4 v120 H96z" fill="#4E5F55" opacity="0.9"/>
        <path d="M112 374 q40 -18 80 0 q44 18 88 -2 v110 H112z" fill="#3F5048" opacity="0.9"/>
        <g fill="#33443C" opacity="0.85">
          <path d="M132 370 q-4 -38 8 -52 q10 18 4 52z"/>
          <path d="M246 366 q-3 -30 8 -42 q8 16 2 42z"/>
          <path d="M172 380 q-2 -22 6 -30 q6 12 0 30z"/>
        </g>
        <g stroke="#DDEBF2" stroke-width="2.6" stroke-linecap="round" opacity="0.6">
          <path d="M124 96 l-9 30"/><path d="M148 74 l-8 28"/><path d="M176 60 l-7 24"/>
          <path d="M206 58 l-7 26"/><path d="M236 70 l-8 30"/><path d="M262 96 l-9 30"/>
          <path d="M118 142 l-8 26"/><path d="M154 136 l-8 26"/><path d="M192 128 l-7 24"/>
          <path d="M230 136 l-8 28"/><path d="M266 148 l-8 26"/>
          <path d="M112 196 l-8 26"/><path d="M150 190 l-8 28"/><path d="M234 194 l-8 26"/>
          <path d="M274 200 l-8 26"/><path d="M130 246 l-8 24"/><path d="M252 250 l-8 24"/>
          <path d="M174 238 l-7 22"/><path d="M212 246 l-8 24"/>
        </g>
        <path d="M150 88 l-24 40 h30 l-18 36" stroke="#EAF4FA" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="0.45"/>
        <ellipse cx="198" cy="418" rx="98" ry="24" fill="#CCDDE2" opacity="0.18"/>
      </g>
      <path d="M116 128 Q196 62 278 128 L282 172 Q196 120 112 172 Z" fill="#22282F" opacity="0.62"/>
      <path d="M0 0 H390 V86 Q292 122 196 118 Q100 114 0 152 Z" fill="#333A42"/>
      <path d="M104 150 q-6 40 6 66 q8 -34 4 -66z" fill="#4A525B"/>
      <path d="M132 128 q-4 30 6 48 q6 -26 2 -48z" fill="#525A64"/>
      <path d="M258 130 q8 34 -2 58 q-8 -28 -4 -58z" fill="#4A525B"/>
      <path d="M282 160 q10 30 0 54 q-8 -26 -4 -54z" fill="#525A64"/>
      <path d="M0 132 q40 18 54 54 q-30 -10 -54 -14z" fill="#3A424B"/>
      <path d="M390 122 q-46 18 -60 58 q34 -12 60 -16z" fill="#3A424B"/>
      <path d="M104 420 q92 26 188 2 l-6 78 H100z" fill="#3B3F45"/>
      <ellipse cx="198" cy="454" rx="88" ry="30" fill="#4A4F55"/>
      <ellipse cx="198" cy="448" rx="66" ry="20" fill="#5A6068" opacity="0.8"/>
      <ellipse cx="198" cy="438" rx="54" ry="14" fill="#FFCF8A" opacity="0.2"/>
      <g fill="#2E3439">
        <ellipse cx="146" cy="462" rx="12" ry="6"/>
        <ellipse cx="238" cy="470" rx="14" ry="7"/>
        <ellipse cx="272" cy="452" rx="9" ry="5"/>
      </g>
      <g fill="#6E9A52" opacity="0.65">
        <ellipse cx="126" cy="430" rx="12" ry="4" transform="rotate(-18 126 430)"/>
        <ellipse cx="262" cy="436" rx="10" ry="3.4" transform="rotate(14 262 436)"/>
        <ellipse cx="110" cy="360" rx="9" ry="3" transform="rotate(-24 110 360)"/>
      </g>
      <g fill="#8B939C" opacity="0.55">
        <circle cx="156" cy="440" r="2"/><circle cx="226" cy="446" r="1.6"/>
        <circle cx="246" cy="430" r="1.4"/><circle cx="182" cy="470" r="1.6"/>
      </g>
      <path d="M96 500 q-4 -60 10 -86" stroke="#2E3439" stroke-width="18" fill="none" stroke-linecap="round" opacity="0.55"/>
      <path d="M300 500 q6 -54 -6 -80" stroke="#2E3439" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  }

  const extras = (() => {
    if (p.extra === 'rainbow') {
      return `<path d="M40 300 q155 -150 310 0" stroke="#FF9E9E" stroke-width="10" fill="none" opacity="0.55"/>
        <path d="M60 300 q135 -128 270 0" stroke="#FFD08A" stroke-width="10" fill="none" opacity="0.5"/>
        <path d="M80 300 q115 -106 230 0" stroke="#9ED7A6" stroke-width="10" fill="none" opacity="0.5"/>
        <path d="M100 300 q95 -84 190 0" stroke="#9BC8E8" stroke-width="10" fill="none" opacity="0.5"/>`;
    }
    if (p.extra === 'storm') {
      return `<g opacity="0.4"><path d="M58 118 l-20 44 h30 l-16 38" stroke="#EAF4FA" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g>`;
    }
    return '';
  })();

  return `<svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${base}${art}${extras}${vignette(vigId)}
  </svg>`;
}

/* ------------------- Gambar pilihan A/B (v4) -------------------
   Disusun dengan HTML: semua tokoh berdiri di garis dasar yang sama
   dan kelompoknya selalu di tengah, jadi dua kartu pilihan simetris. */
const FRUIT = '<svg class="opt-fruit" viewBox="0 0 60 44" aria-hidden="true"><g stroke="#974a32" stroke-width="1.2"><circle cx="14" cy="32" r="11" fill="#ec8254"/><circle cx="34" cy="33" r="11" fill="#e5aa49"/><circle cx="24" cy="16" r="11" fill="#de7250"/><circle cx="46" cy="30" r="10" fill="#f08a3c"/></g><path d="M24 5q2-6 9-4-3 6-9 4" fill="#628c50"/></svg>';
const ARROW = '<svg class="opt-arrow" viewBox="0 0 40 20" aria-hidden="true"><path d="M3 10h30m-8-7 8 7-8 7" fill="none" stroke="#925a43" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function choiceArt(kind, color) {
  const img = (name, cls = '') => `<img class="opt-img ${cls}" src="${charSrc(name, color)}" alt="" draggable="false"/>`;
  const groups = {
    nest: img('moni-carry-nest') + img('yellow-bird', 'opt-img--bird'),
    fruit: img('moni-hug') + FRUIT,
    hug: img('moni-hug', 'opt-img--moni') + img('kak-rara-hug', 'opt-img--pair'),
    away: img('moni-talk', 'opt-img--moni') + `<span class="opt-away">${ARROW}${img('kak-rara-sorry', 'opt-img--small')}</span>`,
  };
  return `<span class="opt-group opt-group--${kind}">${groups[kind] || ''}</span>`;
}

export function coverScene() {
  const p = PALETTES.day;
  const id = `cv${++uid}`;
  return `<svg viewBox="0 0 390 240" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${p.sky[0]}"/>
        <stop offset="100%" stop-color="${p.sky[1]}"/>
      </linearGradient>
    </defs>

    <rect width="390" height="240" fill="url(#${id})"/>

    <!-- matahari -->
    <circle cx="322" cy="46" r="44" fill="${p.glow}"/>
    <circle cx="322" cy="46" r="28" fill="${p.sun}"/>

    <!-- awan pelan -->
    <g class="km-cloud" opacity="0.9">
      <ellipse cx="92" cy="46" rx="34" ry="12" fill="#fff"/>
      <ellipse cx="116" cy="39" rx="21" ry="10" fill="#fff"/>
      <ellipse cx="70" cy="41" rx="16" ry="8" fill="#fff"/>
    </g>
    <g class="km-cloud km-cloud--2" opacity="0.7">
      <ellipse cx="252" cy="26" rx="24" ry="9" fill="#fff"/>
      <ellipse cx="272" cy="21" rx="15" ry="7" fill="#fff"/>
    </g>

    <!-- bukit -->
    <path d="M0 168 q92 -44 190 -14 q104 32 200 -8 v94 H0z" fill="${p.hillFar}"/>
    <path d="M0 190 q120 -30 236 -2 q80 18 154 -6 v58 H0z" fill="${p.hillMid}"/>

    <!-- tanah -->
    <rect y="200" width="390" height="40" fill="${p.hillNear}"/>
    <ellipse cx="195" cy="202" rx="210" ry="10" fill="${p.ground}" opacity="0.8"/>

    <!-- pohon kiri, dipotong bingkai -->
    <g transform="translate(30 212) scale(1.15)">
      <path d="M0 0 q-10 -26 -18 -36" stroke="${p.trunk2}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M0 0 q12 -24 20 -32" stroke="${p.trunk2}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-62" rx="46" ry="40" fill="${p.canopy2}"/>
      <ellipse cx="-30" cy="-78" rx="30" ry="26" fill="${p.canopy}"/>
      <ellipse cx="30" cy="-76" rx="28" ry="24" fill="${p.canopy3}"/>
      <ellipse cx="0" cy="-96" rx="26" ry="22" fill="${p.canopy}"/>
    </g>

    <!-- semak kanan -->
    <g transform="translate(354 208) scale(0.9)">
      <ellipse cx="0" cy="0" rx="34" ry="22" fill="${p.canopy2}"/>
      <ellipse cx="-20" cy="-6" rx="22" ry="16" fill="${p.canopy3}"/>
      <ellipse cx="20" cy="-4" rx="20" ry="14" fill="${p.canopy}"/>
      <circle cx="-6" cy="-16" r="5" fill="#FF8FA3"/>
      <circle cx="12" cy="-10" r="4" fill="#F6B84B"/>
    </g>

    <!-- rumput & bunga -->
    <path d="M60 236 q4 -14 10 -18 M88 238 q3 -11 8 -14 M300 236 q4 -13 9 -17 M328 238 q3 -10 8 -13" stroke="${p.grass}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="226" r="4" fill="#FFD166"/>
    <circle cx="274" cy="230" r="4" fill="#FF8FA3"/>
    <circle cx="150" cy="234" r="3" fill="#fff" opacity="0.8"/>

    <!-- daun jatuh -->
    <g class="km-leaf"><ellipse cx="66" cy="112" rx="5" ry="3" fill="${p.canopy3}" transform="rotate(18 66 112)"/></g>
    <g class="km-leaf km-leaf--2"><ellipse cx="318" cy="88" rx="4" ry="2.6" fill="${p.canopy}" transform="rotate(-14 318 88)"/></g>
    <g class="km-leaf km-leaf--3"><ellipse cx="118" cy="168" rx="4.4" ry="2.8" fill="${p.canopy3}" transform="rotate(28 118 168)"/></g>

    <!-- kilau -->
    <path class="km-spark" d="M96 118 l2.4 5.6 l5.6 2.4 l-5.6 2.4 l-2.4 5.6 l-2.4 -5.6 l-5.6 -2.4 l5.6 -2.4z" fill="#FFF6D6"/>
    <path class="km-spark km-spark--2" d="M300 132 l2 4.6 l4.6 2 l-4.6 2 l-2 4.6 l-2 -4.6 l-4.6 -2 l4.6 -2z" fill="#FFF6D6"/>
  </svg>`;
}
