/* ============================================================
   KARAOKE — kata yang sedang dibacakan disorot kuning.
   - Teks dipecah per kata (sama dengan tools/make-timings.mjs)
   - Rekaman MP3: waktu tiap kata dari js/data/timings.js
   - Suara perangkat (cadangan): posisi huruf dari onboundary
   ============================================================ */

import { h } from './kit.js';
import { TIMINGS } from '../data/timings.js';

export const wordsOf = (text) => String(text).replace(/\*/g, '').trim().split(/\s+/);

/* Teks dengan kata Kata Baru yang bisa diketuk: "si *lutung* kecil" */
export function karaokeText(text, { onKata, cls = '' } = {}) {
  const el = h('p', { class: `kar ${cls}`.trim() });
  const words = [];
  const starts = []; // posisi huruf awal tiap kata di teks bersih (untuk onboundary)
  let offset = 0;
  const raw = String(text).trim().split(/\s+/);
  raw.forEach((token, i) => {
    const clean = token.replace(/\*/g, '');
    starts.push(offset);
    offset += clean.length + 1;
    const m = /^([^*]*)\*([^*]+)\*([^*]*)$/.exec(token);
    let node;
    if (m) {
      const word = m[2];
      node = h('span', { class: 'kar__w' },
        m[1] || null,
        h('button', { class: 'kw', type: 'button', 'aria-label': `Kata baru: ${word}`, onClick: (e) => { e.stopPropagation(); onKata?.(word); } }, word),
        m[3] || null);
    } else {
      node = h('span', { class: 'kar__w' }, clean);
    }
    words.push(node);
    el.appendChild(node);
    if (i < raw.length - 1) el.appendChild(document.createTextNode(' '));
  });

  let current = -1;
  const set = (i) => {
    if (i === current) return;
    if (current >= 0 && words[current]) {
      words[current].classList.remove('is-on');
      words[current].classList.add('is-done');
    }
    current = i;
    if (i >= 0 && words[i]) {
      for (let k = 0; k < i; k++) words[k].classList.add('is-done');
      words[i].classList.remove('is-done');
      words[i].classList.add('is-on');
      keepVisible(words[i]);
    }
  };
  const clear = () => {
    words.forEach((w) => w.classList.remove('is-on', 'is-done'));
    current = -1;
  };

  function keepVisible(w) {
    const box = el.closest('.rd__textbox');
    if (!box || box.scrollHeight <= box.clientHeight + 2) return;
    const top = w.offsetTop - box.offsetTop;
    if (top < box.scrollTop + 8 || top > box.scrollTop + box.clientHeight - w.offsetHeight - 8) {
      box.scrollTo({ top: Math.max(0, top - box.clientHeight / 3), behavior: 'smooth' });
    }
  }

  /* Pengikut untuk tts.speak({ track }) */
  function tracker(profile, key) {
    const times = TIMINGS[profile]?.[key];
    let lastT = 0;
    return (info) => {
      if (info.end) { clear(); return; }
      if (info.time != null) {
        lastT = info.time;
        if (times && times.length === words.length) {
          let i = -1;
          for (let k = 0; k < times.length; k++) { if (times[k] <= lastT + 0.05) i = k; else break; }
          set(i);
        } else if (info.duration) {
          set(Math.min(words.length - 1, Math.floor((lastT / info.duration) * words.length)));
        }
        return;
      }
      if (info.char != null) {
        let i = 0;
        for (let k = 0; k < starts.length; k++) { if (starts[k] <= info.char) i = k; else break; }
        set(i);
      }
    };
  }

  return { el, words, set, clear, tracker };
}
