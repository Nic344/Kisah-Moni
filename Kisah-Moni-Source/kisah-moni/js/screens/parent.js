/* ============================================================
   LAYAR ORANG TUA (PRD 17-21)
   ============================================================ */

import { h, screen, appbar, icon, iconBtn, sheet, toast, $ } from '../ui/kit.js';
import { parentScreen } from '../ui/parent-tabs.js';
import { character, moniAvatar, avatarKey, MONI_AVATARS } from '../ui/characters.js';
import { sceneryUrl } from '../ui/scene.js';
import { reset, go } from '../core/router.js';
import { store } from '../core/store.js';
import { sfx, tts } from '../core/audio.js';
import {
  CHECKIN, CHOICES, KATA_BARU, PAGES, STORY,
  CONVERSATION_STARTERS, CONVERSATION_STARTER_IF_B,
} from '../data/story.js';

/* --------------------------- 17. GATE ------------------------------ */
export function gate(onPassed) {
  /* Perkalian dua angka, ditulis dengan kata: mudah untuk orang dewasa,
     sulit untuk anak 5 sampai 8 tahun yang belum belajar perkalian. */
  const a = 12 + Math.floor(Math.random() * 8); // 12..19
  const b = 3 + Math.floor(Math.random() * 6); // 3..8
  const answer = String(a * b);
  const words = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas'];

  let entry = '';
  const dots = h('div', { class: 'gate__dots' });
  const err = h('p', { class: 'gate__err' });

  const paintDots = () => {
    dots.innerHTML = '';
    for (let i = 0; i < answer.length; i++) {
      dots.appendChild(h('i', { class: i < entry.length ? 'on' : '' }));
    }
  };

  const submit = () => {
    if (entry === answer) {
      sfx.chime();
      toast('Selamat datang, Bunda/Ayah 👋');
      onPassed();
    } else {
      sfx.soft();
      err.textContent = 'Belum tepat. Coba hitung sekali lagi.';
      entry = '';
      paintDots();
    }
  };

  const key = (label, onClick) => h('button', { class: 'gate__key', type: 'button', onClick }, label);

  const pad = h('div', { class: 'gate__pad' },
    ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => key(n, () => {
      if (entry.length < answer.length) { entry += n; paintDots(); sfx.tap(); if (entry.length === answer.length) submit(); }
    })),
    key('⌫', () => { entry = entry.slice(0, -1); paintDots(); sfx.tap(); }),
    key('0', () => {
      if (entry.length < answer.length) { entry += '0'; paintDots(); sfx.tap(); if (entry.length === answer.length) submit(); }
    }),
    key('✓', submit),
  );

  paintDots();

  const body = h('div', { class: 'gate' },
    h('div', { class: 'gate__lock' }, '🔒'),
    h('h1', { class: 'title-lg', style: { textAlign: 'center' } }, 'Khusus orang dewasa'),
    h('p', { class: 'sub', style: { textAlign: 'center' } }, 'Bagian ini untuk Bunda dan Ayah.'),
    h('p', { class: 'gate__q' }, `${words[a]} × ${words[b]} = ?`),
    dots,
    pad,
    err,
    h('p', { class: 'muted center', style: { maxWidth: '290px' } },
      'Jawab perkaliannya dengan angka. Soal berganti setiap kali dibuka.'),
  );

  return screen({
    cls: 'screen--parent',
    bar: appbar({ title: '', onBack: () => reset('home') }),
    body,
  });
}

/* ------------------------- 18. DASHBOARD --------------------------- */
export function dashboard() {
  const s = store.state;
  const p = s.progress;

  const correct = p.checkin.filter((idx, i) => idx === CHECKIN[i]?.correct).length;
  const choicesMade = Object.keys(p.choices).length;

  /* Empat bahan obrolan persis dokumen. Nomor 4 hanya muncul
     kalau anak sempat memilih B di Pilihan 2. */
  const starters = [...CONVERSATION_STARTERS];
  if (p.firstChoices?.c2 === 'b') starters.push(CONVERSATION_STARTER_IF_B);
  const c1FirstB = p.firstChoices?.c1 === 'b';
  const c2FirstB = p.firstChoices?.c2 === 'b';

  const metric = (value, label, symbol) => h('div', { class: 'family-metric' },
    h('i', { html: icon(symbol, 17) }), h('strong', null, value), h('span', null, label));
  const page = Math.min(PAGES.length, Math.max(1, Number(p.page) || 1));
  const body = h('div', { class: 'screen__body' },
    h('section', { class: 'reading-summary' },
      h('button', { type: 'button', class: 'summary-profile', 'aria-label': 'Akun dan ganti akun', onClick: () => go('account') },
        h('span', { class: 'profile-dot', 'aria-hidden': 'true', html: moniAvatar(s.child.avatar, s.child.moniColor) }),
        h('span', null, h('strong', null, s.child.nickname),
          h('small', null, 'Usia ' + s.child.ageBand + ' · ' + (s.entitlement === 'free' ? 'Moni Gratis' : 'Moni Plus'))),
        h('i', { html: icon('chevron', 15) })),
      h('div', { class: 'summary-main' },
        h('div', null,
          h('span', { class: 'family-kicker' }, p.replaying ? 'Membaca ulang' : p.completed ? 'Cerita selesai' : 'Progres membaca'),
          h('h2', null, STORY.title)),
        h('div', { class: 'summary-moni', 'aria-hidden': 'true', html: character('moni', 'wave', { color: s.child.moniColor }) })),
      h('div', { class: 'summary-page' }, h('span', null, 'Halaman terakhir'), h('strong', null, page + ' / ' + PAGES.length)),
      h('progress', { max: PAGES.length, value: page, 'aria-label': 'Halaman terakhir dibuka' }),
      h('p', { class: 'summary-note' }, p.completed
        ? correct + ' dari ' + CHECKIN.length + ' jawaban benar · ' + choicesMade + ' dari 2 pilihan'
        : 'Ajak mendengarkan bersama saat ada waktu.')),
    h('div', { class: 'family-metrics' },
      metric(p.kata.length + '/' + Object.keys(KATA_BARU).length, 'Kata baru dibuka', 'book'),
      metric(p.feelings[p.feelings.length - 1] || '—', 'Perasaan terakhir', 'heart'),
      metric(p.sticker ? '1' : '0', 'Stiker cerita', 'star')),
    h('div', { class: 'family-prompt' },
      h('div', { class: 'family-kicker' }, h('span', { html: icon('heart', 16) }), 'Bahan obrolan'),
      h('blockquote', null, starters[0]),
      h('p', null, 'Tidak perlu dinilai. Cukup dengarkan jawabannya.')),
    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Pilihan anak'),
      h('div', { class: 'list__item' },
        h('span', { class: 'ico' }, '🌧️'),
        h('div', null,
          h('div', { class: 'list__t' }, 'Saat badai'),
          h('div', { class: 'list__d' },
            p.choices.c1 === 'a'
              ? (c1FirstB ? 'Sempat melindungi buah, lalu memilih menolong burung.' : 'Membawa sarang burung ke gua batu.')
              : p.choices.c1 === 'b'
                ? 'Melindungi buah, lalu mencoba lagi.'
                : 'Belum sampai bagian ini.'),
        ),
      ),
      h('div', { class: 'list__item' },
        h('span', { class: 'ico' }, '🤝'),
        h('div', null,
          h('div', { class: 'list__t' }, 'Saat Kak Rara minta maaf'),
          h('div', { class: 'list__d' },
            p.choices.c2 === 'a'
              ? (c2FirstB ? 'Sempat ingin menyuruh pergi, lalu memilih memaafkan.' : 'Memaafkan Kak Rara dan mengajaknya membantu.')
              : p.choices.c2 === 'b'
                ? 'Menyuruhnya pergi, lalu mencoba lagi.'
                : 'Belum sampai bagian ini.'),
        ),
      ),
    ),

    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Bahan obrolan lain'),
      ...starters.slice(1).map((t) => h('div', { class: 'tipcard', style: { marginBottom: '8px' } }, h('p', null, t))),
      h('p', { class: 'muted', style: { marginTop: '8px' } }, 'Tanpa nilai, tanpa peringkat, tanpa perbandingan dengan anak lain.'),
    ),

    h('button', {
      class: 'btn btn--ghost btn--block mt-4',
      type: 'button',
      onClick: () => go('report'),
    }, s.entitlement === 'free' ? 'Lihat contoh Laporan Perkembangan' : 'Buka Laporan Perkembangan'),
  );

  return parentScreen({ title: 'Dasbor', active: 'dashboard', body });
}

/* ------------------------ 19. STORY PREVIEW ------------------------ */
export function storypreview() {
  let currentPage = -1;
  let continuous = false;
  const speakAll = h('button', { type: 'button', class: 'preview-listen' });
  const pages = PAGES.map((p, i) => h('article', { class: 'script-page', tabindex: '-1' },
    h('div', { class: 'script-page-head' },
      h('h3', null, 'Halaman ' + p.n),
      p.choice ? h('span', { class: 'choice-label' }, 'Pilihan anak') : null,
      h('button', { class: 'script-play', type: 'button', onClick: () => {
        if (currentPage === i) stop(); else play(i, false);
      } })),
    h('p', null, p.choice ? CHOICES[p.choice].q : p.text.replace(/\*/g, ''))));

  function controls() {
    speakAll.innerHTML = icon(continuous ? 'pause' : 'volume', 19);
    speakAll.append(continuous ? 'Hentikan narasi' : 'Bacakan semua');
    pages.forEach((el, i) => {
      const playing = currentPage === i;
      el.classList.toggle('is-playing', playing);
      const button = el.querySelector('button');
      button.innerHTML = icon(playing ? 'pause' : 'play', 16);
      button.setAttribute('aria-label', (playing ? 'Hentikan halaman ' : 'Putar halaman ') + PAGES[i].n);
    });
  }

  function stop() {
    tts.stop();
    currentPage = -1;
    continuous = false;
    controls();
  }

  function play(i, all) {
    if (store.state.settings.muted) { toast('Suara sedang dimatikan.'); return; }
    const p = PAGES[i];
    currentPage = i;
    continuous = all;
    controls();
    tts.speak(p.choice ? CHOICES[p.choice].q : p.text, {
      key: p.choice ? 'choice-' + p.choice : 'p' + p.n,
      onEnd: (event) => {
        if (!speakAll.isConnected || speakAll.closest('[inert]') || currentPage !== i) return;
        if (!event?.blocked && continuous && i + 1 < PAGES.length) play(i + 1, true);
        else stop();
      },
    });
  }
  speakAll.onclick = () => continuous ? stop() : play(0, true);
  controls();

  const jump = h('select', { 'aria-label': 'Lompat ke halaman', onChange: (event) => {
    const page = pages[Number(event.target.value)];
    page.focus({ preventScroll: true });
    page.scrollIntoView({ block: 'start' });
    event.target.value = '';
  } }, h('option', { value: '', disabled: true, selected: true }, 'Pilih halaman'),
    PAGES.map((p, i) => h('option', { value: i }, 'Halaman ' + p.n)));

  const body = h('div', { class: 'screen__body' },
    h('section', { class: 'parent-book-cover' },
      h('img', { class: 'parent-cover-bg', src: sceneryUrl('gathering-tree-sunset'), alt: '' }),
      h('div', { class: 'parent-cover-moni', 'aria-hidden': 'true', html: character('moni', 'talk', { color: store.state.child.moniColor }) }),
      h('div', { class: 'parent-book-copy' }, h('span', { class: 'family-kicker' }, 'Cerita rakyat Sunda'),
        h('h2', null, STORY.title), h('p', null, PAGES.length + ' halaman · ' + STORY.duration), speakAll)),
    h('div', { class: 'script-index' }, h('h2', null, 'Naskah cerita'), jump),
    h('div', { class: 'script-list' }, pages));
  return parentScreen({ title: 'Cerita', active: 'storypreview', body });
}

/* --------------------------- 20. GUIDE ----------------------------- */
export function guide() {
  const items = [
    { ico: '💚', t: 'Kebaikan', d: 'Moni dipilih karena peduli, bukan karena kuat. Tanyakan: “Apa yang kamu lakukan kalau temanmu kesusahan?”' },
    { ico: '⚖️', t: 'Keadilan', d: 'Moni memberi selamat saat kalah. Tanyakan: “Bagaimana rasanya kalah, dan apa yang bisa kita lakukan?”' },
    { ico: '😢', t: 'Perasaan', d: 'Cici menangis dan itu wajar. Hindari “jangan cengeng”. Ganti dengan: “Boleh cerita apa yang membuatmu sedih?”' },
    { ico: '🤝', t: 'Maaf dan memaafkan', d: 'Rara minta maaf, Moni memaafkan. Tanyakan: “Apa yang membuat permintaan maaf terasa tulus?”' },
    { ico: '🌏', t: 'Budaya', d: 'Cerita ini dari Lutung Kasarung, Jawa Barat. Tanyakan: “Pernah dengar cerita rakyat lain?”' },
    { ico: '🛡️', t: 'Keamanan', d: 'Aplikasi tidak menerima laporan. Jika anak bercerita hal serius, hubungi tenaga profesional.' },
  ];

  const body = h('div', { class: 'screen__body' },
    h('div', { class: 'guide-intro' },
      h('div', null, h('h2', null, 'Temani anak bercerita'),
        h('p', null, 'Buka satu topik untuk menemukan bahan obrolan setelah membaca.')),
      h('div', { class: 'guide-moni', 'aria-hidden': 'true', html: character('moni', 'hug', { color: store.state.child.moniColor }) })),
    h('div', { class: 'guide-topics' },
      ...items.map((i, index) => h('details', { class: 'guide-topic', open: index === 0 },
        h('summary', null, h('span', { class: 'topic-symbol', 'aria-hidden': 'true' }, i.ico),
          h('strong', null, i.t), h('span', { class: 'topic-arrow', html: icon('chevron', 17) })),
        h('p', null, i.d))),
    ),
    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Kontak perlindungan anak'),
      h('p', { class: 'sub' }, 'Informasi kontak resmi belum tersedia di prototipe ini.'),
    ),
  );
  return parentScreen({ title: 'Panduan', active: 'guide', body });
}

/* ------------------------- 21. PRIVACY ---------------------------- */
export function privacy() {
  const familyId = store.state.activeAccount;
  const data = [
    { t: 'Nama panggilan', d: store.state.child.nickname },
    { t: 'Rentang usia', d: store.state.child.ageBand },
    { t: 'Avatar', d: MONI_AVATARS[avatarKey(store.state.child.avatar)] },
    { t: 'Progres cerita', d: `Halaman ${store.state.progress.page} dari 17` },
    { t: 'Jawaban check-in', d: `${store.state.progress.checkin.length} jawaban` },
    { t: 'Perasaan yang dipilih', d: store.state.progress.feelings.join(', ') || '—' },
  ];

  const exportData = () => {
    const account = store.currentAccount();
    if (!account || !store.isSignedIn() || account.id !== familyId) {
      toast('Buka kembali halaman Privasi dari akun keluarga yang aktif.');
      return;
    }
    try {
      const { child, progress, entitlement, plan } = store.state;
      const family = {
        parent: { contact: account.contact, createdAt: account.createdAt },
        child, progress, entitlement, plan,
      };
      const blob = new Blob([JSON.stringify(family, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = h('a', { href: url, download: 'kisah-moni-data.json' });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('Data keluarga ini berhasil diekspor (JSON).');
    } catch {
      toast('Ekspor tidak didukung di browser ini.');
    }
  };

  const deleteAll = () => {
    sheet({
      title: 'Hapus semua data?',
      text: 'Semua profil, progres, dan stiker akan dihapus dari perangkat ini. Tindakan ini tidak bisa dibatalkan.',
      actions: [
        {
          label: 'Ya, hapus semuanya',
          danger: true,
          onClick: () => {
            store.reset();
            reset('splash');
          },
        },
        { label: 'Batal', primary: true },
      ],
    });
  };

  const body = h('div', { class: 'screen__body' },
    h('div', { class: 'privacy-intro' },
      h('i', { html: icon('shield', 29) }), h('div', null,
        h('h2', null, 'Data keluarga ini'), h('p', null, 'Profil dan progres tersimpan di perangkat ini.'))),
    h('div', { class: 'card privacy-records' },
      h('h2', null, 'Data yang disimpan'),
      h('dl', null, data.map((d) => h('div', null, h('dt', null, d.t), h('dd', null, String(d.d))))),
      h('button', { class: 'btn btn--ghost btn--block', type: 'button', onClick: exportData },
        h('span', { html: icon('download', 17) }), 'Ekspor data keluarga ini'),
    ),
    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Yang tidak kami ambil'),
      h('p', { class: 'sub' }, 'Nama lengkap, foto, lokasi, kontak, iklan, dan pelacakan. Tidak ada SDK iklan atau analitik pihak ketiga.'),
    ),
    h('div', { class: 'device-removal' },
      h('h2', null, 'Data seluruh perangkat'),
      h('p', null, 'Menghapus semua profil keluarga, progres, dan stiker di perangkat ini.'),
      h('button', { class: 'btn btn--danger btn--block', type: 'button', onClick: deleteAll }, 'Hapus semua data')),
  );

  return parentScreen({ title: 'Privasi', active: 'privacy', body });
}

/* --------------------------- 22. AKUN ------------------------------ */
export function account() {
  const s = store.state;
  const acc = store.currentAccount();
  const initial = acc ? acc.contact.trim().charAt(0).toUpperCase() : '?';
  const since = acc?.createdAt
    ? new Date(acc.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    : '—';

  const rows = s.accounts.map((a) => {
    const active = a.id === s.activeAccount;
    const child = active ? s.child : a.child;
    const ent = active ? s.entitlement : a.entitlement;

    return h('div', { class: 'list__item family-account-row' },
      h('span', { class: 'account-small-avatar', 'aria-hidden': 'true' }, a.contact.trim().charAt(0).toUpperCase()),
      h('div', { style: { flex: '1', minWidth: '0' } },
        h('div', { class: 'list__t' }, a.contact),
        h('div', { class: 'list__d' },
          `${child?.nickname || 'Mia'} · ${ent === 'free' ? 'Gratis' : 'Plus'}${active ? ' · sedang dipakai' : ''}`),
      ),
      active
        ? h('span', {
            class: 'chip',
            style: { minHeight: '36px', padding: '0 12px', background: '#EAF2EC', borderColor: '#B7D9C2', color: '#17432C' },
          }, 'Aktif')
        : h('button', {
            class: 'btn btn--sm btn--ghost',
            type: 'button',
            onClick: () => {
              store.switchAccount(a.id);
              sfx.chime();
              toast(`Beralih ke ${a.contact}`);
              reset('account');
            },
          }, 'Ganti'),
    );
  });

  const body = h('div', { class: 'screen__body' },
    acc
      ? h('div', { class: 'account-identity' },
        h('div', { class: 'row', style: { gap: '14px' } },
          h('span', { class: 'account-avatar' }, initial),
          h('div', { style: { flex: '1', minWidth: '0' } },
            h('p', { class: 'eyebrow', style: { marginBottom: '2px' } }, 'Akun aktif'),
            h('h2', null, acc.contact),
            h('p', { class: 'muted' }, `${s.child.nickname} · ${s.entitlement === 'free' ? 'Moni Gratis' : 'Moni Plus'}`),
          ),
        ),
        h('p', { class: 'muted', style: { marginTop: '10px' } }, `Dipakai sejak ${since}`),
      )
      : h('div', { class: 'card' },
        h('p', { class: 'eyebrow' }, 'Sesi tidak ditemukan'),
        h('p', { class: 'sub' }, 'Masuk dengan akun orang tua untuk melanjutkan.'),
        h('button', {
          class: 'btn btn--primary btn--block',
          type: 'button',
          style: { marginTop: '12px' },
          onClick: () => reset('login'),
        }, 'Masuk'),
      ),

    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Akun di perangkat ini'),
      rows.length
        ? rows
        : h('p', { class: 'muted' }, 'Belum ada akun tersimpan.'),
      h('button', {
        class: 'btn btn--ghost btn--block mt-4',
        type: 'button',
        onClick: () => go('login', { add: true }),
      }, '+ Tambah akun lain'),
      h('p', { class: 'muted', style: { marginTop: '8px' } },
        'Tiap akun punya profil anak, progres cerita, dan status langganan sendiri.'),
    ),

    acc
      ? h('button', {
          class: 'btn btn--danger btn--block mt-4',
          type: 'button',
          onClick: () => {
            sheet({
              title: 'Keluar dari akun ini?',
              text: 'Progres tetap tersimpan di perangkat. Kamu bisa masuk lagi kapan saja.',
              actions: [
                {
                  label: 'Ya, keluar',
                  danger: true,
                  onClick: () => { store.signOut(); reset('welcome'); },
                },
                { label: 'Batal', primary: true },
              ],
            });
          },
        }, 'Keluar dari akun ini')
      : null,

    s.accounts.length
      ? h('button', {
          class: 'btn btn--block mt-4',
          type: 'button',
          style: { background: 'transparent', color: 'var(--danger)', fontWeight: '700' },
          onClick: () => {
            const target = acc || s.accounts[0];
            sheet({
              title: 'Hapus akun dari perangkat?',
              text: `${target.contact} beserta profil anak dan progresnya akan dihapus dari perangkat ini.`,
              actions: [
                {
                  label: 'Hapus akun',
                  danger: true,
                  onClick: () => {
                    store.removeAccount(target.id);
                    toast('Akun dihapus dari perangkat');
                    reset('account');
                  },
                },
                { label: 'Batal', primary: true },
              ],
            });
          },
        }, 'Hapus akun dari perangkat')
      : null,

    h('p', { class: 'muted center mt-6' },
      'Prototipe: akun disimpan di perangkat ini (localStorage), bukan di server.'),
  );

  return parentScreen({ title: 'Akun', active: 'account', body });
}
