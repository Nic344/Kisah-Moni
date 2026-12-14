/* ============================================================
   Gambar sampul buku "Cerita berikutnya".
   Gaya sama dengan tokoh: bentuk datar, warna lembut, garis cokelat tua.
   viewBox 120 x 100, digambar di atas warna sampul.
   ============================================================ */

const LINE = '#4A3220';
const sparkle = (x, y, s = 1, fill = '#FFF3B0') =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 L1.6 -1.6 6 0 1.6 1.6 0 6 -1.6 1.6 -6 0 -1.6 -1.6Z" fill="${fill}"/>`;

/* Timun Mas — timun emas di kebun */
const timunMas = `
  <circle cx="94" cy="20" r="15" fill="#FFE08A" opacity=".45"/>
  <circle cx="94" cy="20" r="9" fill="#FFE9A8" opacity=".7"/>
  <path d="M0 76 Q28 62 58 72 T120 68 V100 H0Z" fill="#5E9E57"/>
  <path d="M0 86 Q34 76 70 84 T120 82 V100 H0Z" fill="#4C8A48"/>
  <path d="M16 40 C22 22 40 18 46 30" fill="none" stroke="#2E5B35" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M46 30 c5 2 4 9 -1 8 c-3 -1 -2 -5 1 -4" fill="none" stroke="#2E5B35" stroke-width="2" stroke-linecap="round"/>
  <path d="M15 42 C5 36 7 22 20 22 C25 31 22 40 15 42Z" fill="#8CC46E" stroke="#2E5B35" stroke-width="2" stroke-linejoin="round"/>
  <path d="M16 40 L17 28" stroke="#2E5B35" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M28 24 C27 14 37 8 44 13 C43 21 36 26 28 24Z" fill="#A6D383" stroke="#2E5B35" stroke-width="2" stroke-linejoin="round"/>
  <g transform="rotate(-16 64 60)">
    <path d="M24 58 q-4 -4 -2 -10" fill="none" stroke="#2E5B35" stroke-width="3" stroke-linecap="round"/>
    <rect x="26" y="46" width="72" height="28" rx="14" fill="#F4C543" stroke="${LINE}" stroke-width="2.4"/>
    <path d="M38 53 H86" stroke="#FFE7A0" stroke-width="4.5" stroke-linecap="round"/>
    <g fill="#CF951F">
      <circle cx="44" cy="64" r="1.7"/><circle cx="55" cy="67" r="1.7"/><circle cx="66" cy="63" r="1.7"/>
      <circle cx="77" cy="67" r="1.7"/><circle cx="87" cy="62" r="1.7"/>
    </g>
  </g>
  ${sparkle(104, 48, 1.1)}${sparkle(20, 62, .8)}${sparkle(76, 24, .7)}`;

/* Keong Mas — keong emas di atas daun teratai */
const keongMas = `
  <g fill="none" stroke="#A9E0E6" stroke-width="1.6" stroke-linecap="round" opacity=".7">
    <path d="M8 30 q8 -4 16 0"/><path d="M90 22 q9 -4 18 0"/><path d="M6 88 q10 -5 20 0"/><path d="M92 90 q9 -4 18 0"/>
  </g>
  <path d="M14 76 C14 64 38 58 62 58 C88 58 108 64 108 76 C108 88 86 94 62 94 C40 94 14 88 14 76Z" fill="#6DB36A" stroke="#22553A" stroke-width="2.2"/>
  <path d="M62 76 L48 94 L66 94Z" fill="#2C7584"/>
  <path d="M62 76 L30 70 M62 76 L86 66 M62 76 L96 82" stroke="#4E9450" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M30 74 C30 66 46 63 66 64 L86 66 C93 66 95 72 89 74 L36 77 C32 77 30 76 30 74Z" fill="#F7DFA0" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M85 66 L90 52 M80 66 L82 53" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>
  <circle cx="90" cy="51" r="2.6" fill="${LINE}"/><circle cx="82" cy="52" r="2.6" fill="${LINE}"/>
  <circle cx="54" cy="50" r="20" fill="#F2B935" stroke="${LINE}" stroke-width="2.4"/>
  <path d="M55 51 a3 3 0 1 1 -3 -3 a7 7 0 0 1 7 7 a11 11 0 0 1 -11 11 a15 15 0 0 1 -15 -15" fill="none" stroke="#B67A12" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M44 38 q6 -5 14 -4" stroke="#FFE7A0" stroke-width="3" stroke-linecap="round" fill="none"/>
  <g transform="translate(102 46)">
    <path d="M0 0 C-6 -4 -6 -12 0 -16 C6 -12 6 -4 0 0Z" fill="#F7B3C4" stroke="#9C4D63" stroke-width="1.4"/>
    <path d="M0 0 C-10 -2 -13 -9 -10 -13 C-4 -11 -1 -6 0 0Z" fill="#F9C9D5" stroke="#9C4D63" stroke-width="1.4"/>
    <path d="M0 0 C10 -2 13 -9 10 -13 C4 -11 1 -6 0 0Z" fill="#F9C9D5" stroke="#9C4D63" stroke-width="1.4"/>
  </g>
  ${sparkle(26, 46, 1)}${sparkle(80, 30, .8)}`;

/* Danau Toba — ikan emas melompat dari danau di antara gunung */
const danauToba = `
  <circle cx="24" cy="20" r="10" fill="#FFE9A8" opacity=".6"/>
  <path d="M0 60 L22 34 L38 50 L60 24 L82 48 L98 36 L120 54 V66 H0Z" fill="#8FAEDB"/>
  <path d="M60 24 L52 33 L58 31 L62 35 L66 30Z" fill="#FFFFFF" opacity=".85"/>
  <path d="M0 66 L18 50 L34 62 L52 46 L74 62 L96 50 L120 62 V70 H0Z" fill="#6C8EC2"/>
  <rect x="0" y="66" width="120" height="34" fill="#5FA9CC"/>
  <path d="M28 74 Q44 62 62 74Z" fill="#6DB36A" stroke="#22553A" stroke-width="2"/>
  <g fill="none" stroke="#BFE7F5" stroke-width="1.6" stroke-linecap="round" opacity=".85">
    <path d="M8 84 q6 -3 12 0"/><path d="M40 90 q7 -3 14 0"/><path d="M96 88 q7 -3 14 0"/>
  </g>
  <g transform="rotate(-28 86 58)">
    <path d="M70 58 C74 48 92 46 100 56 C92 66 76 66 70 58Z" fill="#F2B935" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M70 58 L60 50 L62 58 L60 66Z" fill="#F6C94E" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M84 50 L88 44 L92 51" fill="#F6C94E" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="93" cy="56" r="1.9" fill="${LINE}"/>
    <path d="M78 56 q4 4 0 7 M84 55 q4 4 0 7" stroke="#C98A16" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  </g>
  <g fill="#E3F6FF" stroke="#BFE7F5" stroke-width="1">
    <path d="M70 76 q-4 -8 -1 -12 q2 6 1 12Z"/><path d="M80 77 q2 -9 7 -11 q-2 7 -7 11Z"/>
    <circle cx="64" cy="66" r="1.8"/><circle cx="92" cy="68" r="1.6"/>
  </g>
  ${sparkle(104, 24, 1)}${sparkle(46, 18, .7)}`;

const ART = { 'timun-mas': timunMas, 'keong-mas': keongMas, 'danau-toba': danauToba };

export function bookCoverArt(id) {
  return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${ART[id] || ''}</svg>`;
}

/* ------------------------------------------------------------
   Badan buku 3D (di belakang sampul depan).
   Sampul depan = 100 x 133,3 satuan. Buku dilihat agak dari kanan
   bawah: tepi halaman tampak di kanan dan bawah, sampul belakang
   mengintip sedikit di luarnya.
   ------------------------------------------------------------ */
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k));
  return `rgb(${c.join(' ')})`;
}
const r1 = (v) => Math.round(v * 10) / 10;

export function bookDepth(color) {
  const H = 133.3, dx = 11, dy = 6.5;          // tebal halaman (miring ke kanan bawah)
  const top = 2.5, bot = H - 2, right = 98.5, left = 4;
  const back = shade(color, 0.62);
  const lines = [];
  for (let t = 0.18; t < 0.95; t += 0.16) {
    const ox = r1(dx * t), oy = r1(dy * t);
    lines.push(`M${r1(right + ox)} ${r1(top + oy)}V${r1(bot + oy)}`);            // tepi kanan
    lines.push(`M${r1(left + ox)} ${r1(bot + oy)}H${r1(right + ox)}`);          // tepi bawah
  }
  return `<svg class="book__depth" viewBox="0 0 114 143" aria-hidden="true">
    <rect x="13.5" y="9" width="99.5" height="${H}" rx="5" fill="${back}"/>
    <rect x="13.5" y="9" width="99.5" height="${H}" rx="5" fill="none" stroke="rgb(0 0 0 / .18)" stroke-width=".8"/>
    <path d="M${right} ${top}L${right + dx} ${top + dy}V${bot + dy}L${right} ${bot}Z" fill="#F3E7CF"/>
    <path d="M${left} ${bot}H${right}L${right + dx} ${bot + dy}H${left + dx}Z" fill="#FBF3E2"/>
    <path d="${lines.join('')}" stroke="#D8C6A4" stroke-width=".7" fill="none"/>
    <path d="M${right} ${top}L${right + dx} ${top + dy}V${bot + dy}H${left + dx}L${left} ${bot}" fill="none" stroke="#B9A27C" stroke-width=".8" stroke-linejoin="round"/>
  </svg>`;
}
