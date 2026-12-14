/* ============================================================
   LAYAR ANAK (PRD 6-16)
   ============================================================ */

import { h, screen, appbar, icon, iconBtn, toast, popup, confettiHtml } from '../ui/kit.js';
import { buildStage } from '../ui/stage.js';
import { karaokeText } from '../ui/karaoke.js';
import { character, kataArt, moniFace, trustedArt, stickerArt, moniAvatar } from '../ui/characters.js';
import { optionArt } from '../ui/option-art.js';
import { bookCoverArt, bookDepth } from '../ui/book-covers.js';
import { NEXT_BOOKS } from '../data/books.js';
import { sceneBg, choiceArt } from '../ui/scene.js';
import { go, back, replace, reset } from '../core/router.js';
import { store } from '../core/store.js';
import { sfx, tts } from '../core/audio.js';
import {
  PAGES, CHOICES, KATA_BARU, PANTUN, CHECKIN, FEELINGS, TRUSTED,
  CULTURE_FACT, STORY,
} from '../data/story.js';

/* Suasana tiap halaman disimpan di data: page.mood */

/* ------------------------------ 6. HOME ------------------------------ */
export function home() {
  const s = store.state;
  const done = s.progress.completed;
  const resume = (!done || s.progress.replaying) && s.progress.page > 1;

  const art = h('div', { class: 'storycard__art' },
    h('div', { class: 'scene', style: { height: '100%' },
      html: sceneBg('gathering', 'day') }),
    h('div', { class: 'actor actor--fit anim-hop', style: { '--x': '26%', '--y': '94%', '--h': '40%', '--d': '-0.4s' }, html: character('cici', 'happy') }),
    h('div', { class: 'actor actor--fit anim-wave', style: { '--x': '53%', '--y': '95%', '--h': '70%' }, html: character('moni', 'wave', { color: s.child.moniColor }) }),
    h('span', { class: 'storycard__play', 'aria-hidden': 'true', html: icon('play', 22) }),
  );

  const storyCard = h('button', {
    class: 'storycard',
    type: 'button',
    onClick: () => { sfx.tap(); go('storycover'); },
  },
    art,
    h('div', { class: 'storycard__body' },
      h('div', { class: 'storycard__kicker' }, s.progress.replaying ? 'Membaca ulang' : done ? 'Selesai — bisa diulang' : 'Cerita pertama'),
      h('div', { class: 'storycard__title' }, STORY.title),
      h('div', { class: 'storycard__meta' },
        h('span', null, `🕐 ${STORY.duration}`),
        h('span', null, '🎧 Ada suara'),
        h('span', null, done ? '⭐ Stiker didapat' : '🦋 Hadiah stiker'),
      ),
      resume ? h('div', { class: 'storycard__bar', 'aria-hidden': 'true' },
        h('i', { style: { width: `${Math.round(((s.progress.page - 1) / (PAGES.length - 1)) * 100)}%` } }),
      ) : null,
      resume ? h('div', { class: 'storycard__meta', style: { marginTop: '6px' } },
        `Lanjut dari halaman ${s.progress.page}`,
      ) : null,
    ),
  );

  const emptySticker = (symbol) => h('div', { class: 'sticker sticker--empty', 'aria-hidden': 'true', html: icon(symbol, 22) });
  const stickers = h('div', { class: 'shelf__row shelf__row--stickers' },
    done
      ? h('div', { class: 'sticker sticker--earned', html: stickerArt(store.state.child.moniColor) })
      : emptySticker('star'),
    emptySticker('sparkle'), emptySticker('book'), emptySticker('star'),
  );

  /* Cerita berikutnya: sampul buku cerita rakyat lain. Saat diketuk,
     kilau menyapu dari kiri ke kanan (sama seperti kartu cerita besar),
     lalu terbuka layar "cerita terkunci". */
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const book = (b) => h('button', {
    class: 'book',
    type: 'button',
    style: { '--bk': b.color },
    'aria-label': `${b.title}, cerita rakyat ${b.region}. Terkunci, minta bantuan orang tua.`,
    onClick: (e) => {
      const el = e.currentTarget;
      if (el.classList.contains('is-shining')) return;
      sfx.tap();
      el.classList.add('is-shining');
      setTimeout(() => { if (el.isConnected) go('lockedstory', { title: b.title }); }, reduced ? 0 : 680);
    },
  },
    h('span', { style: { display: 'contents' }, html: bookDepth(b.color) }),
    h('span', { class: 'book__cover' },
      h('span', { class: 'book__art', 'aria-hidden': 'true', html: bookCoverArt(b.id) }),
      h('span', { class: 'book__title' }, b.title),
      h('span', { class: 'book__region' }, b.region),
      h('span', { class: 'book__lock', 'aria-hidden': 'true', html: icon('lock', 14) }),
      h('span', { class: 'book__shine', 'aria-hidden': 'true' }),
    ),
  );

  const lockBtn = h('button', {
    class: 'iconbtn',
    type: 'button',
    'aria-label': 'Untuk orang tua',
    html: icon('lock'),
    style: { background: '#fff', border: '2px solid var(--line)' },
    onClick: () => go('gate'),
  });

  const body = h('div', { class: 'screen__body' },
    h('div', { class: 'home' },
      h('div', { class: 'row row--between' },
        h('div', { class: 'home__greet' },
          h('span', { class: 'who__icon home__avatar', style: { width: '52px', height: '52px', minWidth: '52px' }, 'aria-hidden': 'true', html: moniAvatar(s.child.avatar, s.child.moniColor) }),
          h('div', null,
            h('div', { class: 'home__hello' }, 'Sampurasun,'),
            h('div', { class: 'home__name' }, s.child.nickname),
          ),
        ),
        lockBtn,
      ),
      storyCard,
      h('div', { class: 'panel shelf shelf--leaf' },
        h('div', { class: 'panel__head' },
          h('h2', { class: 'panel__title' }, 'Stiker Moni'),
          h('span', { class: 'muted' }, done ? '1 dari 4' : '0 dari 4'),
        ),
        stickers,
      ),
      h('div', { class: 'panel shelf shelf--sky' },
        h('div', { class: 'panel__head' },
          h('h2', { class: 'panel__title' }, 'Cerita berikutnya'),
          h('span', { class: 'muted' }, 'Moni Plus'),
        ),
        h('div', { class: 'shelf__row shelf__row--books' }, ...NEXT_BOOKS.map(book)),
      ),
      h('p', { class: 'home__hint' }, 'Ketuk cerita untuk mulai. Tidak ada iklan di Kisah Moni.'),
    ),
  );

  setTimeout(() => tts.speak('Sampurasun! Mau mendengarkan cerita Moni?', { key: 'home' }), 300);

  const node = screen({ cls: 'forest-home', body });
  node.prepend(h('div', { class: 'home-scenery', 'aria-hidden': 'true' },
    h('span', { class: 'home-rainbow' }),
    h('span', { class: 'home-cloud home-cloud--near' }),
    h('span', { class: 'home-cloud home-cloud--far' }),
    h('span', { class: 'home-flower home-flower--left' }),
    h('span', { class: 'home-flower home-flower--right' }),
  ));
  return node;
}

/* --------------------------- 7. STORY COVER ------------------------- */
export function storycover() {
  const s = store.state;
  const replay = s.progress.completed && !s.progress.replaying;
  const startPage = replay ? 1 : s.progress.page || 1;

  const art = h('div', { class: 'scene', style: { height: '100%' },
    html: sceneBg('gathering', 'day') });

  const hero = h('div', {
    class: 'story-hero',
    style: {
      position: 'relative', borderRadius: '32px',
      overflow: 'hidden', border: '1px solid rgb(255 255 255 / 0.9)',
      boxShadow: '0 26px 50px -36px rgb(35 60 40 / 0.55)',
    },
  },
    art,
    h('div', { class: 'actor actor--fit actor--char anim-proud', style: { '--x': '24%', '--y': '98%', '--h': '59%', '--d': '-0.8s' }, html: character('rara', 'smile') }),
    h('div', { class: 'actor actor--fit actor--char actor--back anim-hop', style: { '--x': '82%', '--y': '98%', '--h': '34%', '--d': '-0.3s' }, html: character('cici', 'happy') }),
    h('div', { class: 'actor actor--fit actor--char anim-cheer', style: { '--x': '62%', '--y': '98%', '--h': '56%' }, html: character('moni', 'cheer', { color: s.child.moniColor }) }),
  );

  const meta = h('div', { class: 'chiprow' },
    h('span', { class: 'chip' }, `🕐 ${STORY.duration}`),
    h('span', { class: 'chip' }, '🎧 Dibacakan'),
    h('span', { class: 'chip' }, '💬 Bahasa Indonesia'),
  );

  const body = h('div', { class: 'screen__body story-cover' },
    hero,
    h('p', { class: 'eyebrow' }, 'Cerita rakyat Sunda'),
    h('h1', { class: 'title-xl' }, STORY.title),
    h('p', { class: 'sub mt-4' }, 'Moni ingin jadi pemimpin hutan. Ternyata pemimpin bukan yang paling besar, tapi yang paling peduli.'),
    h('p', { class: 'meta-short' }, `🕐 ${STORY.duration} · 🎧 Dibacakan · 💬 Bahasa Indonesia`),
    h('div', { class: 'mt-4 chiprow-wrap' }, meta),
    h('div', { class: 'card card--flat mt-6 storycover-note' },
      h('p', { class: 'sub' }, 'Cerita ini dituturkan ulang dari Lutung Kasarung. Semua tokohnya hewan.'),
    ),
  );

  const start = () => {
    if (!store.refresh()) return;
    sfx.pop();
    if (store.state.progress.completed && !store.state.progress.replaying) store.startReplay();
    reset('reader');
  };

  const foot = h('div', { class: 'screen__foot' },
    h('button', { class: 'btn btn--primary btn--block btn--big', type: 'button', onClick: start },
      h('span', { html: icon('play', 20) }), replay ? 'Dengarkan lagi' : startPage > 1 ? `Lanjut dari halaman ${startPage}` : 'Dengarkan'),
    h('p', { class: 'muted center' }, 'Bisa dijeda kapan saja.'),
  );

  return screen({ cls: 'bgx bgx--cover', bar: appbar({ onBack: () => reset('home') }), body, foot });
}

/* ----------------------------- 8. READER ---------------------------- */
/* Tata letak: gambar 2/3 di atas, garis batik, teks 1/3 di bawah.
   Kata yang sedang dibacakan disorot kuning mengikuti narasi. */
export function reader(params = {}) {
  let index = Math.min(Math.max(Math.trunc(params.page || store.state.progress.page) || 1, 1), PAGES.length);
  const s = store.state;
  let stage = null;
  let kar = null;
  let playing = false;

  const art = h('div', { class: 'rd__art' });
  const fx = h('div', { class: 'rd__fx', 'aria-hidden': 'true' });
  const chips = h('div', { class: 'rd__chips' });
  const choices = h('div', { class: 'rd__choices' });
  const textbox = h('div', { class: 'rd__textbox' });
  const controls = h('div', { class: 'rd__controls' });
  const barFill = h('i', { style: { width: '0%' } });

  const top = h('div', { class: 'rd__top' },
    iconBtn('home', () => { tts.stop(); reset('home'); }, 'Ke beranda'),
    h('div', { class: 'rd__progress', role: 'progressbar', 'aria-valuemin': '1', 'aria-valuemax': String(PAGES.length) }, barFill),
    iconBtn('pause', openPause, 'Jeda'),
  );
  art.append(fx, top, chips, choices);

  const node = h('section', { class: 'screen reader rd' },
    art,
    h('div', { class: 'rd__divider', 'aria-hidden': 'true' }),
    h('div', { class: 'rd__text' }, textbox, controls),
  );

  /* ---- Navigasi ---- */
  function next() {
    if (index >= PAGES.length) return finish();
    goto(index + 1);
  }
  function prev() {
    if (index <= 1) return;
    goto(index - 1);
  }
  function goto(n) {
    tts.stop();
    index = n;
    store.setPage(index);
    paint('page');
    sfx.page();
  }
  function finish() {
    tts.stop();
    store.finishStory();
    reset('checkin');
  }

  /* ---- Narasi + sorotan kata ---- */
  const playBtn = h('button', { class: 'rd__play', type: 'button', 'aria-label': 'Putar suara Moni', html: icon('play', 28) });
  playBtn.addEventListener('click', () => (playing ? stopReading() : read()));

  function setPlaying(on) {
    playing = on;
    playBtn.innerHTML = icon(on ? 'pause' : 'play', on ? 26 : 28);
    playBtn.setAttribute('aria-label', on ? 'Jeda suara' : 'Putar suara Moni');
  }
  function stopReading() {
    tts.stop();
    setPlaying(false);
    kar?.clear();
  }
  function read() {
    const page = PAGES[index - 1];
    if (store.state.settings.muted) return;
    const key = page.choice ? `choice-${page.choice}` : `p${page.n}`;
    const text = page.choice ? CHOICES[page.choice].q : page.text;
    setPlaying(true);
    const myIndex = index;
    tts.speak(text, {
      key,
      mood: page.mood || 'happy',
      track: kar?.tracker(tts.profile(), key),
      onEnd: () => {
        if (!node.isConnected || index !== myIndex) return;
        setPlaying(false);
        node.querySelector('.rd__next')?.classList.add('is-ready');
      },
    });
  }

  /* ---- Jeda ---- */
  function openPause() {
    stopReading();
    popup({
      art: character('moni', 'think', { color: s.child.moniColor }),
      artCls: 'pop__art--moni',
      title: 'Jeda sebentar',
      text: 'Moni menunggu di sini.',
      actions: [
        { label: 'Lanjut membaca', primary: true, icon: 'play', onClick: () => read() },
        { label: `Suara: ${tts.PROFILES[tts.profile()].label}`, onClick: () => setTimeout(openVoice, 180) },
        {
          label: store.state.settings.muted ? 'Nyalakan suara' : 'Matikan suara',
          onClick: () => { store.state.settings.muted = !store.state.settings.muted; store.save(); },
        },
        { label: 'Ke beranda', onClick: () => reset('home') },
      ],
    });
  }

  function openVoice() {
    const list = h('div', { class: 'pop__list' });
    const paintList = () => {
      list.replaceChildren(...Object.entries(tts.PROFILES).map(([id, p]) => h('button', {
        class: `btn btn--ghost btn--block${tts.profile() === id ? ' is-picked' : ''}`,
        type: 'button',
        onClick: () => { tts.setProfile(id); tts.test(id); paintList(); },
      }, `${tts.profile() === id ? '✓ ' : ''}${p.label} · ${p.hint}`)));
    };
    paintList();
    popup({ title: 'Suara narasi', body: list, actions: [{ label: 'Selesai', primary: true }] });
  }

  /* ---- Kartu kecil ---- */
  function openKata(word) {
    const k = KATA_BARU[word.toLowerCase()];
    if (!k) return;
    stopReading();
    store.openKata(k.word);
    sfx.pop();
    tts.speak(`${k.word}. ${k.def}`, { key: `kata-${k.word}` });
    popup({
      art: kataArt(k.word, store.state.child.moniColor),
      title: k.word,
      text: k.def,
      cls: 'pop--kata',
      actions: [{ label: 'Aku mengerti', primary: true }],
      onClose: () => tts.stop(),
    });
  }

  function chipBtn(label, onClick) {
    return h('button', { class: 'rd__chip', type: 'button', onClick: (e) => { e.stopPropagation(); onClick(); } }, label);
  }

  function paintChips(page) {
    chips.replaceChildren();
    if (page.extra === 'pantun') {
      chips.appendChild(chipBtn('🎵 Pantun', () => {
        stopReading();
        tts.speak(PANTUN.join('. '), { key: 'pantun' });
        popup({
          art: character('moni', 'wave', { color: s.child.moniColor }),
          artCls: 'pop__art--moni',
          title: 'Pantun pembuka',
          body: h('div', { class: 'pop__pantun' }, ...PANTUN.map((line) => h('p', null, line))),
          actions: [{ label: 'Tutup', primary: true }],
          onClose: () => tts.stop(),
        });
      }));
    }
    if (page.kata) chips.appendChild(chipBtn(`✨ ${page.kata}`, () => openKata(page.kata)));
    if (page.tip) {
      chips.appendChild(chipBtn('💡 Pesan Moni', () => {
        stopReading();
        popup({
          art: character('moni', 'talk', { color: s.child.moniColor }),
          artCls: 'pop__art--moni',
          title: 'Pesan Moni',
          text: page.tip,
          actions: [{ label: 'Tutup', primary: true }],
        });
      }));
    }
    if (page.extra === 'culture') {
      chips.appendChild(chipBtn('🐒 Tahukah kamu?', () => {
        stopReading();
        tts.speak(CULTURE_FACT.text, { key: 'kultur', mood: 'calm' });
        popup({
          art: kataArt('lutung', s.child.moniColor),
          title: CULTURE_FACT.title,
          text: CULTURE_FACT.text.replace(/^Tahukah kamu\?\s*/, ''),
          cls: 'pop--long',
          actions: [{ label: 'Tutup', primary: true }],
          onClose: () => tts.stop(),
        });
      }));
    }
  }

  /* ---- Gambar panggung ---- */
  function paintStage(page) {
    stage?.destroy();
    art.querySelector('.world-host')?.remove();
    stage = buildStage(page, {
      color: s.child.moniColor,
      onActor: (a, el) => {
        el.classList.remove('is-poked');
        void el.offsetWidth;
        el.classList.add('is-poked');
        sfx.tap();
      },
    });
    art.prepend(stage.el);
    fx.replaceChildren();
    if (page.extra === 'rain') fx.appendChild(rainLayer());
    if (page.extra === 'fireflies') fx.appendChild(fireflies());
    if (page.extra === 'sparkle') fx.appendChild(sparkles());
    if (page.extra === 'hearts') fx.appendChild(hearts());
    if (page.extra === 'fallingLeaves') fx.appendChild(fallingLeaves());
    art.dataset.mood = page.mood || '';
  }

  /* ---- Teks: kecilkan huruf sedikit demi sedikit sampai muat ---- */
  function fitText() {
    const el = textbox.querySelector('.kar');
    if (!el) return;
    let size = parseFloat(getComputedStyle(node).getPropertyValue('--rd-max')) || 22;
    const min = parseFloat(getComputedStyle(node).getPropertyValue('--rd-min')) || 15;
    el.style.fontSize = size + 'px';
    let guard = 0;
    while (textbox.scrollHeight > textbox.clientHeight + 1 && size > min && guard++ < 20) {
      size -= 1;
      el.style.fontSize = size + 'px';
    }
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => fitText()) : null;
  ro?.observe(textbox);
  /* Gambar melebar (iPad): kartu pilihan pindah ke kanan, tokoh di kiri */
  const layoutArt = () => { art.dataset.layout = art.clientWidth / Math.max(1, art.clientHeight) > 1.05 ? 'side' : 'stack'; };
  const roArt = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(layoutArt) : null;
  roArt?.observe(art);

  function navButtons({ showNext = true } = {}) {
    const back = h('button', {
      class: 'rd__nav rd__back', type: 'button', 'aria-label': 'Halaman sebelumnya', disabled: index <= 1,
      onClick: prev,
    }, h('span', { html: icon('chevronLeft', 22) }), h('span', { class: 'rd__navt' }, 'Kembali'));
    const count = h('span', { class: 'rd__count', 'aria-live': 'polite' }, `${index}/${PAGES.length}`);
    const nextBtn = showNext
      ? h('button', { class: 'rd__nav rd__next', type: 'button', 'aria-label': index === PAGES.length ? 'Selesai' : 'Halaman berikutnya', onClick: next },
        h('span', { class: 'rd__navt' }, index === PAGES.length ? 'Selesai' : 'Lanjut'), h('span', { html: icon('chevron', 22) }))
      : h('span', { class: 'rd__pick' }, 'Pilih satu gambar');
    controls.replaceChildren(back, playBtn, count, nextBtn);
  }

  /* ---- Halaman ---- */
  function paint() {
    const page = PAGES[index - 1];
    tts.stop();
    setPlaying(false);
    paintStage(page);
    paintChips(page);
    barFill.style.width = `${(index / PAGES.length) * 100}%`;
    top.querySelector('.rd__progress').setAttribute('aria-valuenow', String(index));
    choices.replaceChildren();
    node.classList.toggle('rd--choice', !!page.choice);

    const text = page.choice ? CHOICES[page.choice].q : page.text;
    kar = karaokeText(text, { onKata: openKata, cls: page.choice ? 'kar--ask' : '' });
    textbox.replaceChildren(kar.el);
    textbox.scrollTop = 0;
    requestAnimationFrame(fitText);

    if (page.choice) paintChoice(page);
    navButtons({ showNext: !page.choice });

    if (store.state.settings.narration && !store.state.settings.muted) {
      const myIndex = index;
      // Di halaman pilihan, suara mulai setelah kedua kartu selesai muncul,
      // supaya kartu kiri tidak berkedip saat audio mulai dimuat.
      setTimeout(() => {
        if (!node.isConnected || index !== myIndex || document.querySelector('.pop-backdrop')) return;
        read();
      }, page.choice ? 750 : 450);
    }
  }

  /* ---- Halaman pilihan: dua kartu gambar yang sama besar ---- */
  function paintChoice(page) {
    const c = CHOICES[page.choice];
    const card = (opt, onPick) => h('button', {
      class: 'rd__opt', type: 'button', 'aria-label': opt.label, onClick: (e) => onPick(e.currentTarget),
    },
      h('span', { class: 'rd__optart', html: choiceArt(opt.art, s.child.moniColor) }),
      h('span', { class: 'rd__optlbl' }, opt.label),
    );
    choices.append(
      card(c.a, (btn) => {
        sfx.chime();
        stopReading();
        store.choose(page.choice, 'a');
        btn.classList.add('is-picked');
        const nx = page.n;
        setTimeout(() => { if (node.isConnected && index === nx) goto(nx + 1); }, 900);
      }),
      card(c.b, () => {
        sfx.soft();
        stopReading();
        store.choose(page.choice, 'b');
        tts.speak(c.realTip ? `${c.tip} ${c.realTip}` : c.tip, { key: `tip-${page.choice}` });
        popup({
          art: character('moni', 'think', { color: s.child.moniColor }),
          artCls: 'pop__art--moni',
          title: 'Hmm, coba lagi, yuk',
          text: c.tip,
          body: c.realTip ? h('p', { class: 'pop__tip' }, `💡 ${c.realTip}`) : null,
          actions: [{ label: 'Pilih lagi', primary: true }],
          onClose: () => tts.stop(),
        });
      }),
    );
  }

  /* ---- Sapuan jari di gambar ---- */
  let sx = null;
  art.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  art.addEventListener('pointerup', (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) < 60 || PAGES[index - 1].choice) return;
    if (dx < 0) next(); else prev();
  });
  /* Panah kiri/kanan di keyboard */
  const onKey = (e) => {
    if (!node.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (document.querySelector('.pop-backdrop') || node.inert) return;
    if (e.key === 'ArrowRight' && !PAGES[index - 1].choice) next();
    if (e.key === 'ArrowLeft') prev();
  };
  document.addEventListener('keydown', onKey);

  paint();
  return node;
}

/* ---------------------- Lapisan efek panggung ---------------------- */
function rainLayer() {
  let lines = '';
  for (let i = 0; i < 26; i++) {
    const x = (i * 31) % 400;
    const y = (i * 47) % 300;
    lines += `<line x1="${x}" y1="${y}" x2="${x - 6}" y2="${y + 22}" style="animation-delay:${(i % 7) * 0.12}s"/>`;
  }
  return h('div', { class: 'scene__rain', html: `<svg viewBox="0 0 400 400" preserveAspectRatio="none">${lines}</svg>` });
}

function fireflies() {
  const wrap = h('div', { style: { position: 'absolute', inset: '0' } });
  const spots = [[18, 55], [32, 70], [68, 48], [80, 66], [52, 40], [88, 38]];
  spots.forEach(([x, y], i) => {
    wrap.appendChild(h('i', {
      class: 'firefly',
      style: { left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.5}s` },
    }));
  });
  return wrap;
}

function sparkles() {
  const wrap = h('div', { style: { position: 'absolute', inset: '0' } });
  const spots = [[40, 55], [56, 48], [64, 62], [48, 70], [70, 52]];
  spots.forEach(([x, y], i) => {
    wrap.appendChild(h('i', {
      class: 'sparkle',
      style: { left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.3}s` },
    }));
  });
  return wrap;
}

function hearts() {
  const wrap = h('div', { style: { position: 'absolute', inset: '0', pointerEvents: 'none' } });
  ['💛', '💚', '💛'].forEach((e, i) => {
    wrap.appendChild(h('span', {
      style: {
        position: 'absolute', left: `${38 + i * 12}%`, top: `${30 + i * 8}%`,
        fontSize: '22px', animation: `float ${3 + i}s ease-in-out infinite`,
      },
    }, e));
  });
  return wrap;
}

function fallingLeaves() {
  const wrap = h('div', { class: 'leaf-layer', 'aria-hidden': 'true' });
  const spots = [[10, 0, 9], [24, 2.4, 11], [41, 1.2, 10], [58, 3.8, 12], [74, 0.6, 9.5], [88, 2.8, 11]];
  spots.forEach(([x, delay, dur]) => {
    wrap.appendChild(h('i', {
      class: 'leaf-float',
      style: {
        left: `${x}%`,
        animationDelay: `-${delay}s`,
        animationDuration: `${dur}s`,
        '--rot': `${-20 + x}deg`,
      },
    }));
  });
  return wrap;
}

/* --------------------------- 14. CHECK-IN --------------------------- */
export function checkin(params = {}) {
  let step = Math.min(3, Math.max(0, Number(params.step) || 0)); // 0..2 pertanyaan, 3 = perasaan
  let promptTimer;

  const body = h('div', { class: 'screen__body checkin' });
  const stars = h('span', { class: 'quiz-stars', role: 'img' },
    CHECKIN.map(() => h('i', { html: icon('star', 18) })));
  function showStars(count) {
    stars.setAttribute('aria-label', count + ' dari ' + CHECKIN.length + ' bintang');
    [...stars.children].forEach((star, i) => star.classList.toggle('earned', i < count));
  }
  const node = screen({ cls: 'screen--question forest-quiz', bar: appbar({ title: 'Kuis Moni', right: stars, onBack: () => {
    clearTimeout(promptTimer);
    tts.stop();
    reset('home');
  } }), body });
  const active = () => node.isConnected && !node.inert;

  function prompt(text, key) {
    clearTimeout(promptTimer);
    promptTimer = setTimeout(() => {
      if (active() && store.state.settings.narration) tts.speak(text, { key, recordingOnly: true });
    }, 300);
  }

  // Tampilkan balasan sampai narasi dan animasi pendeknya selesai.
  function feedback(text, key, minMs, done) {
    clearTimeout(promptTimer);
    const started = performance.now();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(watchdog);
      setTimeout(() => {
        if (active()) done();
      }, Math.max(0, minMs - (performance.now() - started)));
    };
    // Beberapa pemutar perangkat tidak mengirim peristiwa selesai saat audio macet.
    const watchdog = setTimeout(finish, 15000);
    if (store.state.settings.narration) tts.speak(text, { key, recordingOnly: true, onEnd: finish });
    else finish();
  }

  function celebrate() {
    const stage = body.querySelector('.quiz-stage');
    const layer = h('span', { class: 'forest-confetti', 'aria-hidden': 'true' });
    for (let i = 0; i < 14; i++) {
      layer.appendChild(h('i', { style: { '--i': String(i), '--drift': (i % 2 ? 22 : -22) + 'px' } }));
    }
    stage.appendChild(layer);
    setTimeout(() => layer.remove(), 1900);
  }

  function quizStage(actor, speech, label, scene, variant) {
    return h('div', { class: 'quiz-stage' },
      h('div', { class: 'quiz-stage__picture', 'aria-hidden': 'true', html: sceneBg(scene, variant) }),
      h('div', { class: 'quiz-dialogue' }, actor,
        h('div', { class: 'quiz-speech' }, h('span', { class: 'quiz-speech__label' }, label), speech)),
    );
  }
  /* Splash saat pindah pertanyaan */
  function questionSplash(nextStep) {
    const label = nextStep < CHECKIN.length ? `Pertanyaan ${nextStep + 1}` : 'Siap!';
    const ov = h('div', { class: 'q-splash' },
      h('div', { class: 'q-splash__badge', html: character('moni', 'cheer', { color: store.state.child.moniColor }) }),
      h('p', { class: 'q-splash__t' }, label),
    );
    node.appendChild(ov);
    setTimeout(() => {
      if (!active()) return;
      step = nextStep;
      paint();
    }, 430);
    setTimeout(() => ov.remove(), 1000);
  }

  function paint() {
    body.innerHTML = '';
    showStars(step);

    if (step < CHECKIN.length) {
      const q = CHECKIN[step];
      const moniArt = h('button', { class: 'moni-react', type: 'button', disabled: store.state.settings.muted, 'aria-label': 'Dengarkan lagi pertanyaan Moni',
        onClick: () => {
          clearTimeout(promptTimer);
          if (active() && !locked) tts.speak(q.q, { key: `q${step + 1}`, recordingOnly: true });
        } },
        h('span', { class: 'react-ring', 'aria-hidden': 'true' }),
        h('span', { class: 'react-burst', 'aria-hidden': 'true' }),
        h('span', { class: 'quiz-replay', 'aria-hidden': 'true', html: icon('volume', 18) }),
      );
      moniArt.insertAdjacentHTML('afterbegin', character('moni', 'talk', { color: store.state.child.moniColor }));
      const moniText = h('p', { class: 'moni-bubble__t', 'aria-live': 'polite' }, q.q);

      const setFace = (pose) => {
        const svg = moniArt.querySelector('svg');
        const holder = document.createElement('div');
        holder.innerHTML = character('moni', pose, { color: store.state.child.moniColor });
        if (svg) svg.replaceWith(holder.firstElementChild);
      };

      const react = (kind) => {
        moniArt.classList.remove('react--happy', 'react--sad');
        moniArt.classList.add(kind === 'happy' ? 'react--happy' : 'react--sad');
        setFace(kind === 'happy' ? 'cheer' : 'sad');
        moniText.textContent = kind === 'happy' ? q.onRight : q.onWrong;

        const burst = moniArt.querySelector('.react-burst');
        burst.innerHTML = '';
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI * 2 * i) / 6;
          const dot = document.createElement('i');
          dot.style.setProperty('--bx', `${Math.cos(ang) * 40}px`);
          dot.style.setProperty('--by', `${Math.sin(ang) * 40}px`);
          dot.style.animationDelay = `${i * 0.02}s`;
          burst.appendChild(dot);
        }
      };

      const settle = () => {
        moniArt.classList.remove('react--happy', 'react--sad');
        setFace('talk');
        moniText.textContent = q.q;
      };

      const wrap = h('div', { class: 'qwrap' },
        quizStage(moniArt, moniText, `Pertanyaan ${step + 1} dari ${CHECKIN.length}`,
          ['gathering', 'path', 'clearing'][step], ['day', 'morning', 'sunny'][step]),
      );

      const list = h('div', { class: 'answers' });
      const order = q.order || q.options.map((_, i) => i);
      const buttons = new Map();
      let locked = false;

      order.forEach((idx) => {
        const opt = q.options[idx];
        const btn = h('button', {
          class: 'answer',
          type: 'button',
          'data-art': opt.art || null,
        },
          h('span', { class: 'answer__art' },
            opt.art
              ? h('span', { style: { display: 'contents' }, html: optionArt(opt.art, store.state.child.moniColor) })
              : q.face
                ? h('span', { style: { display: 'contents' }, html: moniFace(opt.label) })
                : opt.emoji,
          ),
          h('span', { class: 'answer__t' }, opt.label),
        );
        btn.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          moniArt.disabled = true;
          if (idx === q.correct) {
            btn.classList.add('correct');
            react('happy');
            showStars(step + 1);
            celebrate();
            store.addCheckin(idx);
            feedback(q.onRight, `q${step + 1}-right`, 1900, () => questionSplash(step + 1));
          } else {
            // lembut: bukan "salah". Moni sedih, lalu gambar yang tepat
            // berkilau pelan supaya anak bisa mencoba lagi.
            btn.classList.add('hint');
            react('sad');
            const right = buttons.get(q.correct);
            if (right) right.classList.add('reveal');
            feedback(q.onWrong, 'quiz-retry', 2400, () => {
              btn.classList.remove('hint');
              if (right) right.classList.remove('reveal');
              settle();
              locked = false;
              moniArt.disabled = store.state.settings.muted;
            });
          }
        });
        buttons.set(idx, btn);
        list.appendChild(btn);
      });

      wrap.appendChild(list);
      body.appendChild(wrap);
      prompt(q.q, `q${step + 1}`);
      return;
    }

    /* pertanyaan perasaan */
    const feelMoni = h('div', { class: 'moni-react' },
      h('span', { class: 'react-ring', 'aria-hidden': 'true' }),
    );
    feelMoni.insertAdjacentHTML('afterbegin', character('moni', 'happy', { color: store.state.child.moniColor }));
    const feelText = h('p', { class: 'moni-bubble__t' }, 'Bagaimana perasaanmu sekarang?');
    const wrap = h('div', { class: 'qwrap qwrap--feel' },
      quizStage(feelMoni, feelText, 'Perasaanmu', 'gathering', 'sunset'),
    );
    const row = h('div', { class: 'faces' });
    let feelingChosen = false;
    FEELINGS.forEach((f) => {
      row.appendChild(h('button', {
        class: 'face',
        type: 'button',
        'aria-label': f.label,
        onClick: (e) => {
          if (feelingChosen) return;
          feelingChosen = true;
          [...row.children].forEach((c) => c.setAttribute('aria-pressed', 'false'));
          e.currentTarget.setAttribute('aria-pressed', 'true');
          store.addFeeling(f.label);
          sfx.chime();
          feelMoni.classList.add('react--happy');
          const svg = feelMoni.querySelector('svg');
          const holder = document.createElement('div');
          holder.innerHTML = character('moni', 'cheer', { color: store.state.child.moniColor });
          if (svg) svg.replaceWith(holder.firstElementChild);
          feelText.textContent = 'Terima kasih sudah cerita, ya!';
          feedback(feelText.textContent, 'feel-thanks', 1500, () => go('trusted'));
        },
      },
        h('span', { style: { display: 'contents' }, html: moniFace(f.label) }),
        h('span', { class: 'face__label' }, f.label),
      ));
    });
    wrap.appendChild(row);
    body.appendChild(wrap);
    prompt(feelText.textContent, 'feel');
  }

  paint();
  return node;
}

/* ------------------------- 15. WHO CAN I TELL ----------------------- */
export function trusted() {
  const moniArt = h('div', { class: 'moni-react' }, h('span', { class: 'react-ring', 'aria-hidden': 'true' }));
  moniArt.insertAdjacentHTML('afterbegin', character('moni', 'talk', { color: store.state.child.moniColor }));
  const moniText = h('p', { class: 'moni-bubble__t' }, 'Kalau kamu sedih atau takut, siapa yang bisa kamu ceritakan?');

  const body = h('div', { class: 'screen__body trusted-body' },
    h('div', { class: 'qwrap' },
      h('div', { class: 'moni-bubble' }, moniArt, moniText),
    ),
    h('div', { class: 'trusted mt-6' },
      ...TRUSTED.map((t) => h('button', {
        type: 'button',
        onClick: (e) => {
          e.currentTarget.setAttribute('aria-pressed', 'true');
          sfx.chime();
          moniArt.classList.add('react--happy');
          const svg = moniArt.querySelector('svg');
          const holder = document.createElement('div');
          holder.innerHTML = character('moni', 'cheer', { color: store.state.child.moniColor });
          if (svg) svg.replaceWith(holder.firstElementChild);
          moniText.textContent = `Bagus! ${t.label} bisa membantu.`;
        },
      },
        h('span', { style: { display: 'contents' }, html: trustedArt(t.label) }),
        h('span', null, t.label),
      )),
    ),
    h('p', { class: 'muted center mt-6' }, 'Kamu boleh memilih lebih dari satu. Tidak ada jawaban yang salah.'),
  );

  const foot = h('div', { class: 'screen__foot' },
    h('button', { class: 'btn btn--primary btn--block btn--big', type: 'button', onClick: () => { store.finishStory(); reset('sticker'); } }, 'Selesai'),
  );

  setTimeout(() => tts.speak('Kalau kamu sedih atau takut, siapa yang bisa kamu ceritakan?', { key: 'trusted', mood: 'calm' }), 300);
  return screen({ cls: 'bgx bgx--trusted', bar: appbar({ onBack: () => go('checkin') }), body, foot });
}

/* ----------------------------- 16. STICKER -------------------------- */
export function sticker() {
  const body = h('div', { class: 'sticker-screen' },
    h('div', { class: 'sticker-in' },
      h('div', { class: 'sticker-moni', html: character('moni', 'cheer', { color: store.state.child.moniColor }) }),
      h('div', { class: 'sticker-big', html: stickerArt(store.state.child.moniColor) }),
      h('h1', { class: 'sticker-h' }, 'Kamu hebat!'),
      h('p', { class: 'sticker-p' }, `Kamu mendapat stiker ${STORY.sticker.name}.`),
      h('button', {
        class: 'btn btn--primary btn--big',
        type: 'button',
        onClick: () => reset('home'),
      }, h('span', { html: icon('home', 20) }), 'Kembali ke beranda'),
    ),
    h('div', { class: 'confetti', html: confettiHtml() }),
    h('div', { class: 'sticker-spark', 'aria-hidden': 'true' },
      ...Array.from({ length: 8 }, (_, i) => h('i', {
        style: {
          left: `${12 + ((i * 37) % 76)}%`,
          top: `${18 + ((i * 53) % 60)}%`,
          animationDelay: `${i * 0.25}s`,
        },
      })),
    ),
  );

  sfx.chime();
  setTimeout(() => tts.speak('Kamu hebat! Kamu sudah menyelesaikan cerita Moni.', { key: 'sticker', mood: 'happy' }), 500);
  return screen({ cls: 'bgx bgx--sticker', body });
}

/* ------------------- 22. LOCKED STORY (anak) ------------------------ */
export function lockedstory(params = {}) {
  const body = h('div', { class: 'sticker-screen sticker-screen--locked' },
    h('div', { class: 'sticker-in sticker-in--locked' },
      h('div', { class: 'sticker-big', style: { fontSize: '76px' } }, '🔒'),
      h('h1', { class: 'sticker-h', style: { fontSize: 'var(--fs-xl)' } }, params.title ? `${params.title} masih terkunci` : 'Cerita ini masih terkunci'),
      h('p', { class: 'sticker-p' }, '“Minta Bunda atau Ayah membuka cerita ini bersamamu ya!” — Moni'),
      h('div', { class: 'locked-moni', style: { width: '120px', margin: '0 auto 24px' }, html: character('moni', 'talk') }),
      h('button', { class: 'btn btn--primary btn--big', type: 'button', onClick: () => back() }, 'Oke, Moni'),
    ),
  );
  setTimeout(() => tts.speak('Minta Bunda atau Ayah membuka cerita ini bersamamu ya!', { key: 'locked' }), 400);
  return screen({ cls: 'bgx bgx--locked', body });
}
