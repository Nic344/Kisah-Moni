/* ============================================================
   UI KIT — pembuat elemen & komponen bersama
   ============================================================ */

export function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) {
        if (sk.startsWith('--')) node.style.setProperty(sk, sv);
        else node.style[sk] = sv;
      }
    }
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else node.setAttribute(k, v);
  }
  for (const kid of kids.flat(3)) {
    if (kid == null || kid === false) continue;
    node.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
  }
  return node;
}

export const $ = (sel, root = document) => root.querySelector(sel);

/* ----------------------------- Ikon ----------------------------- */
const PATHS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>',
  speaker: '<path d="M4 10v4h3l4 4V6L7 10z"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6a8 8 0 0 1 0 12"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8 10V8a4 4 0 0 1 8 0v2"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  chevronLeft: '<path d="M15 6l-6 6 6 6"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
  check: '<path d="M5 13l4 4 10-11"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h4v18H6a2 2 0 0 1-2-2z"/><path d="M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4z"/>',
  heart: '<path d="M12 20s-7-4.6-7-9.4A3.9 3.9 0 0 1 12 7a3.9 3.9 0 0 1 7 3.6C19 15.4 12 20 12 20z"/>',
  shield: '<path d="M12 3l7 3v6c0 4.4-3 7.4-7 9-4-1.6-7-4.6-7-9V6z"/>',
  star: '<path d="M12 4l2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8z"/>',
  download: '<path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M4 18h16"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  volume: '<path d="M4 10v4h3l4 4V6L7 10z"/><path d="M15 9a4 4 0 0 1 0 6"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15 20a5 5 0 0 1 6-4"/>',
  eye: '<path d="M2 12s3.6-6.2 10-6.2S22 12 22 12s-3.6 6.2-10 6.2S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 6.2A11 11 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.3 3.7"/><path d="M6.3 7.5A17 17 0 0 0 2 12s3.6 6 10 6a11 11 0 0 0 4.1-.8"/>',
};

export function icon(name, size = 22) {
  const p = PATHS[name] || '';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}

/* -------------------------- Komponen -------------------------- */
export function iconBtn(name, onClick, label, extraClass = '') {
  return h('button', {
    class: `iconbtn ${extraClass}`.trim(),
    type: 'button',
    'aria-label': label,
    html: icon(name),
    onClick,
  });
}

export function appbar({ title = '', onBack, right = null, cls = '' }) {
  return h('header', { class: `appbar ${cls}`.trim() },
    onBack ? iconBtn('back', onBack, 'Kembali') : null,
    title ? h('h1', { class: 'appbar__title' }, title) : null,
    h('span', { class: 'appbar__spacer' }),
    ...(Array.isArray(right) ? right : right ? [right] : []),
  );
}

export function screen({ bar = null, body = null, foot = null, cls = '', bodyCls = '' }) {
  return h('section', { class: `screen ${cls}`.trim() },
    bar,
    body,
    foot,
  );
}

/* Teks dengan kata bercahaya: "Aku seekor *lutung*." */
export function richText(text, onWord) {
  const frag = document.createDocumentFragment();
  const parts = String(text).split(/(\*[^*]+\*)/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('*') && part.endsWith('*')) {
      const word = part.slice(1, -1);
      frag.appendChild(h('button', {
        class: 'kw',
        type: 'button',
        'aria-label': `Kata baru: ${word}`,
        onClick: () => onWord?.(word),
      }, word));
    } else {
      frag.appendChild(document.createTextNode(part));
    }
  }
  return frag;
}

/* --------------------------- Toast ---------------------------- */
let toastTimer = null;
export function toast(message, ms = 2200) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/* ---------------------------- Pop-up --------------------------- */
/* Kartu kecil di tengah layar (gaya kartu Kata Baru):
   gambar di atas, judul, teks, lalu tombol. */
export function popup({ art = null, artCls = '', title, text, body = null, actions = [], onClose, cls = '', closable = true } = {}) {
  const host = document.querySelector('.screen:not([inert])') || document.getElementById('app');
  const backdrop = h('div', { class: 'pop-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || 'Pesan' });
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    backdrop.classList.add('is-leaving');
    setTimeout(() => backdrop.remove(), 160);
    onClose?.();
  };
  const onKey = (e) => { if (e.key === 'Escape' && closable) { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey);
  if (closable) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

  const artEl = art == null ? null
    : h('div', { class: `pop__art ${artCls}`.trim() }, typeof art === 'string' ? h('span', { class: 'pop__artin', html: art }) : art);

  const card = h('div', { class: `pop ${cls}`.trim() },
    closable ? h('button', { class: 'pop__x', type: 'button', 'aria-label': 'Tutup', html: icon('close'), onClick: close }) : null,
    artEl,
    title ? h('h2', { class: 'pop__title' }, title) : null,
    text ? h('p', { class: 'pop__text' }, text) : null,
    body,
    actions.length ? h('div', { class: 'pop__actions' },
      ...actions.map((a) => h('button', {
        class: `btn ${a.primary ? 'btn--primary' : a.danger ? 'btn--danger' : 'btn--ghost'} btn--block`,
        type: 'button',
        onClick: () => { a.onClick?.(); if (a.keepOpen !== true) close(); },
      }, a.icon ? h('span', { html: icon(a.icon, 20) }) : null, a.label))) : null,
  );
  backdrop.appendChild(card);
  host.appendChild(backdrop);
  setTimeout(() => card.querySelector('.btn--primary, .btn')?.focus({ preventScroll: true }), 30);
  return { close, el: backdrop };
}

/* ---------------------------- Sheet --------------------------- */
/* Di mode anak semua sheet tampil sebagai pop-up kecil di tengah.
   Mode orang tua tetap memakai sheet dari bawah. */
export function sheet({ title, text, body = null, actions = [], art = null }) {
  const host = document.querySelector('.screen:not([inert])') || document.getElementById('app');
  if (!host.classList?.contains('screen--parent') && !host.closest?.('.parent-space')) {
    return popup({ title, text, body, actions, art });
  }
  const backdrop = h('div', { class: 'sheet-backdrop', role: 'dialog', 'aria-modal': 'true' });

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

  backdrop.appendChild(h('div', { class: 'sheet' },
    h('div', { class: 'sheet__grip' }),
    title ? h('h2', { class: 'sheet__title' }, title) : null,
    text ? h('p', { class: 'sub' }, text) : null,
    body,
    ...actions.map((a) => h('button', {
      class: `btn ${a.primary ? 'btn--primary' : a.danger ? 'btn--danger' : 'btn--ghost'} btn--block`,
      type: 'button',
      onClick: () => { a.onClick?.(); if (a.keepOpen !== true) close(); },
    }, a.label)),
  ));
  host.appendChild(backdrop);
  return { close };
}

/* --------------------------- Lain-lain ------------------------ */
/* HTML confetti (dipakai layar stiker & sukses pembayaran) */
export function confettiHtml(count = 28, colors = ['#FFC24B', '#4E9E6A', '#FF7A59', '#7FC8E0', '#9CCFAE']) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = (i * 37) % 100;
    const delay = (i % 9) * 0.12;
    const color = colors[i % colors.length];
    out += `<i style="left:${x}%;top:-20px;background:${color};animation-delay:${delay}s"></i>`;
  }
  return out;
}

export function pageDots(total, active) {
  return h('div', { class: 'qcounter', 'aria-hidden': 'true' },
    ...Array.from({ length: total }, (_, i) => h('i', { class: i === active ? 'on' : '' })));
}
