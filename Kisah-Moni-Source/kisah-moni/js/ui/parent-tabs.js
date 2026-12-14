/* ============================================================
   Bilah tab mode orang tua — dipakai di semua layar parent.
   ============================================================ */

import { h, icon, screen } from './kit.js';
import { reset } from '../core/router.js';
import { sfx, tts } from '../core/audio.js';

export const PARENT_TABS = [
  { id: 'dashboard', label: 'Dasbor', icon: 'grid' },
  { id: 'storypreview', label: 'Cerita', icon: 'book' },
  { id: 'guide', label: 'Panduan', icon: 'heart' },
  { id: 'privacy', label: 'Privasi', icon: 'shield' },
  { id: 'plans', label: 'Langganan', icon: 'star' },
  { id: 'account', label: 'Akun', icon: 'users' },
];

export function parentTabs(active, detail = false) {
  return h('nav', { class: 'tabbar family-tabs', 'aria-label': 'Menu orang tua' },
    ...PARENT_TABS.map((t) => h('button', {
      type: 'button',
      'aria-current': t.id === active ? 'page' : null,
      html: `<span class="family-tab-icon">${icon(t.icon, 20)}</span><span>${t.label}</span>`,
      onClick: () => { if (t.id !== active || detail) { tts.stop(); sfx.tap(); reset(t.id); } },
    })),
  );
}

export function parentScreen({ title, active, body }) {
  body.prepend(h('h1', { class: 'family-title' }, title));
  return screen({
    cls: 'screen--parent parent-space parent-' + active,
    bar: h('header', { class: 'family-header' },
      h('span', { class: 'family-brand' },
        h('i', { 'aria-hidden': 'true', html: icon('book', 20) }), 'Ruang orang tua'),
      h('button', { type: 'button', class: 'family-exit', onClick: () => { tts.stop(); reset('home'); } },
        h('span', { html: icon('back', 16) }), 'Beranda anak')),
    body,
    foot: parentTabs(active),
  });
}
