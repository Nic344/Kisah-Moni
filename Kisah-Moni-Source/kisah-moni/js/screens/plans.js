/* ============================================================
   LAYAR LANGGANAN (PRD 22-28)
   Pembayaran disimulasikan. Di build asli: Google Play Billing 8+
   + verifikasi token di server.
   ============================================================ */

import { h, screen, appbar, icon, iconBtn, sheet, toast, confettiHtml } from '../ui/kit.js';
import { parentTabs, parentScreen } from '../ui/parent-tabs.js';
import { character, charSrc } from '../ui/characters.js';
import { NEXT_BOOKS } from '../data/books.js';
import { reset, go, back } from '../core/router.js';
import { store } from '../core/store.js';
import { sfx, tts } from '../core/audio.js';
import { CHECKIN, CHOICES, KATA_BARU } from '../data/story.js';

const PRICE = {
  monthly: { label: 'Bulanan', price: 'Rp29.000', per: '/bulan', note: 'Perpanjang otomatis tiap bulan' },
  yearly: { label: 'Tahunan', price: 'Rp289.000', per: '/tahun', note: 'Hemat 2 bulan (Rp24.083/bulan)' },
};

function shell({ title, body, foot = null, onBack, active = 'plans' }) {
  return screen({
    cls: 'screen--parent',
    bar: appbar({ title, onBack: onBack || (() => reset('dashboard')), right: [iconBtn('close', () => reset('home'), 'Keluar')] }),
    body,
    foot: foot ? h('div', null, foot, parentTabs(active, true)) : parentTabs(active, true),
  });
}

const plus = () => store.state.entitlement !== 'free';

/* --------------------------- 23. LANGGANAN -------------------------- */
export function plans() {
  let cycle = store.state.plan || 'monthly';

  const priceBox = h('div', { class: 'family-price', 'aria-live': 'polite' });
  const cta = h('button', { class: 'btn btn--primary btn--block btn--big', type: 'button' });

  const paintPrice = () => {
    const p = PRICE[cycle];
    priceBox.innerHTML = '';
    priceBox.append(
      h('div', { style: { display: 'flex', alignItems: 'baseline', gap: '8px' } },
        h('span', { class: 'plan__price' }, p.price),
        h('span', { style: { fontSize: 'var(--fs-sm)', fontWeight: '700', color: 'var(--p-muted)' } }, p.per),
      ),
      h('p', { class: 'muted' }, p.note),
    );
    cta.textContent = plus() ? 'Kelola langganan' : 'Coba Plus gratis 7 hari';
    cta.onclick = () => {
      sfx.tap();
      if (plus()) go('manage');
      else go('checkout', { cycle });
    };
  };

  const toggle = h('div', { class: 'plans__toggle' },
    ...['monthly', 'yearly'].map((id) => h('button', {
      type: 'button',
      'aria-pressed': String(cycle === id),
      onClick: (e) => {
        cycle = id;
        [...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        paintPrice();
        sfx.tap();
      },
    }, id === 'monthly' ? 'Bulanan' : 'Tahunan')),
  );

  const row = (f, free, paid) => h('tr', null,
    h('td', null, f),
    h('td', { class: free === '—' ? 'no' : '' }, free),
    h('td', { class: 'yes' }, paid),
  );

  const body = h('div', { class: 'screen__body' },
    h('section', { class: 'family-offer' },
      h('div', { class: 'offer-head' },
        h('div', null, h('span', { class: 'family-kicker' }, 'Paket keluarga'), h('h2', null, 'Moni Plus')),
        h('i', { html: icon('star', 27) })),
      toggle, priceBox,
      h('div', { class: 'mt-4' }, cta),
      h('p', { class: 'offer-footnote' }, plus() ? 'Paketmu aktif di akun keluarga ini.' : 'Harga contoh. Pembayaran dalam prototipe ini disimulasikan.'),
    ),

    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Kenapa Kisah Moni?'),
      h('p', { class: 'sub' }, 'Belajar nilai lewat cerita, bukan ceramah. Anak memilih, melihat akibatnya dengan lembut, lalu orang tua dapat bahan obrolan. Tanpa iklan, tanpa penilaian.'),
    ),

    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Apa yang didapat'),
      h('table', { class: 'compare' },
        h('thead', null, h('tr', null, h('th', null, 'Fitur'), h('th', null, 'Gratis'), h('th', null, 'Plus'))),
        h('tbody', null,
          row('Cerita Moni Pemimpin Hutan', 'Selamanya', 'Selamanya'),
          row('Kata Baru, stiker, check-in', 'Ya', 'Ya'),
          row('Dasbor orang tua', 'Dasar', 'Lengkap'),
          row('Laporan Perkembangan', 'Contoh', 'Ya'),
          row('Cerita Nusantara baru', '—', 'Tiap bulan'),
          row('Profil anak', '1', '4'),
          row('Unduh offline', '—', 'Ya'),
          row('Mode sebelum tidur', '—', 'Ya'),
          row('Lembar aktivitas cetak', '—', 'Ya'),
          row('Suara Ayah/Bunda', '—', 'Ya'),
          row('Gate & kontrol privasi', 'Ya', 'Ya'),
        ),
      ),
      h('p', { class: 'muted', style: { marginTop: '10px' } }, 'Keamanan dan privasi tidak pernah dikunci di balik pembayaran.'),
    ),

    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Catatan prototipe'),
      h('p', { class: 'sub' }, 'Harga masih contoh. PRD menetapkan harga setelah estimasi biaya Cloud. Pembayaran di aplikasi ini disimulasikan (tanpa pembelian App Store atau Google Play sungguhan).'),
      h('p', { class: 'muted mt-4' }, 'Masa coba 7 hari. Pengingat direncanakan 3 hari sebelum perpanjangan. Pembatalan tersedia melalui Kelola langganan.'),
    ),

    h('p', { class: 'muted center mt-4' }, 'Anak tidak pernah melihat harga atau tombol beli.'),
  );

  paintPrice();
  return parentScreen({ title: 'Langganan', active: 'plans', body });
}

/* ---------------------- 24. KONFIRMASI & BAYAR ---------------------- */
export function checkout(params = {}) {
  const cycle = params.cycle || 'monthly';
  const p = PRICE[cycle];
  let isParent = false;

  const agree = h('input', { type: 'checkbox' });
  const payBtn = h('button', { class: 'btn btn--primary btn--block btn--big', type: 'button', disabled: true }, `Bayar ${p.price}`);

  agree.addEventListener('change', () => { payBtn.disabled = !agree.checked; });

  const renewal = (() => {
    const d = new Date();
    if (cycle === 'monthly') d.setMonth(d.getMonth() + 1);
    else d.setFullYear(d.getFullYear() + 1);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  })();

  const openStoreSheet = () => {
    sheet({
      title: 'App Store / Google Play · Simulasi',
      text: 'Di build asli, lembar pembelian resmi App Store (iPhone) atau Google Play (Android) terbuka di sini. Aplikasi tidak pernah melihat data kartu.',
      body: h('div', { class: 'card card--flat' },
        h('p', { style: { fontWeight: '800' } }, `Moni Plus — ${p.label}`),
        h('p', { class: 'sub' }, `${p.price} ${p.per} · perpanjang otomatis`),
        h('p', { class: 'muted' }, 'Akun: bunda@contoh.com'),
      ),
      actions: [
        {
          label: 'Berlangganan (simulasi berhasil)',
          primary: true,
          onClick: () => {
            store.update({ entitlement: 'trial', plan: cycle });
            sfx.chime();
            go('paysuccess', { cycle });
          },
        },
        { label: 'Batal' },
      ],
    });
  };

  payBtn.addEventListener('click', openStoreSheet);

  const body = h('div', { class: 'screen__body' },
    h('div', { class: 'card' },
      h('p', { class: 'eyebrow' }, 'Ringkasan'),
      h('p', { style: { fontWeight: '800', fontSize: 'var(--fs-lg)' } }, `Moni Plus — ${p.label}`),
      h('p', { class: 'sub' }, `${p.price} ${p.per}`),
      h('p', { class: 'muted', style: { marginTop: '4px' } }, 'Uji coba gratis 7 hari, lalu perpanjang otomatis.'),
    ),
    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Mulai ditagih'),
      h('p', { class: 'sub' }, 'Setelah uji coba: ' + renewal),
      h('p', { class: 'muted', style: { marginTop: '4px' } }, 'Pengingat dikirim 3 hari sebelum penagihan.'),
    ),
    h('label', { class: 'check mt-4', style: { background: '#EAF2EC' } },
      agree,
      h('span', null, h('b', null, 'Saya orang tua atau wali.'), ' Saya memahami ini langganan yang diperpanjang otomatis dan bisa dibatalkan kapan saja.'),
    ),
    h('div', { class: 'mt-4' }, payBtn),
    h('button', {
      class: 'btn btn--ghost btn--block mt-4',
      type: 'button',
      onClick: () => go('payfailed', { cycle }),
    }, 'Lihat tampilan pembayaran gagal'),
    h('p', { class: 'muted center mt-4' }, 'Pembayaran diproses App Store atau Google Play. Aplikasi tidak menyimpan data kartu.'),
  );

  return shell({ title: 'Konfirmasi & bayar', body, onBack: () => back() });
}

/* -------------------------- 25. BERHASIL --------------------------- */
export function paysuccess() {
  const unlocked = [...NEXT_BOOKS.map((b) => b.title), 'Laporan Perkembangan'];

  const body = h('div', { class: 'screen__body', style: { display: 'grid', placeItems: 'center', textAlign: 'center', position: 'relative', overflow: 'hidden' } },
    h('div', { class: 'confetti', html: confettiHtml(24) }),
    h('div', { style: { width: '100%' } },
      h('div', { class: 'celebrate', style: { width: '150px', margin: '0 auto 16px', animation: 'pop 0.5s cubic-bezier(0.2, 1.3, 0.4, 1) both' }, html: character('moni', 'cheer') }),
      h('h1', { class: 'title-xl' }, 'Moni Plus sudah aktif!'),
      h('p', { class: 'sub mt-4' }, 'Uji coba gratis 7 hari. Bisa dibatalkan kapan saja dalam 2 ketukan.'),
      h('div', { class: 'card mt-6', style: { textAlign: 'left' } },
        h('p', { class: 'eyebrow' }, 'Yang terbuka sekarang'),
        ...unlocked.map((u) => h('div', { class: 'list__item' },
          h('span', { class: 'ico' }, '✓'),
          h('div', null, h('div', { class: 'list__t' }, u)),
        )),
      ),
      h('button', { class: 'btn btn--primary btn--block btn--big mt-6', type: 'button', onClick: () => reset('dashboard') }, 'Kembali ke dasbor'),
      h('button', { class: 'btn btn--ghost btn--block mt-4', type: 'button', onClick: () => reset('home') }, 'Lihat dari sisi anak'),
    ),
  );

  setTimeout(() => tts.speak('Moni Plus sudah aktif. Terima kasih!', { key: 'plus-active' }), 400);
  return screen({ cls: 'screen--parent', bar: appbar({ title: '', onBack: () => reset('dashboard') }), body });
}

/* --------------------------- 26. GAGAL ---------------------------- */
export function payfailed(params = {}) {
  const cycle = params.cycle || 'monthly';
  const body = h('div', { class: 'screen__body', style: { display: 'grid', placeItems: 'center', textAlign: 'center' } },
    h('div', { style: { width: '100%' } },
      // Wajah sedih Moni dari Drive (Elements/Moni_Face_Sad.png), tanpa latar
      h('img', { class: 'payfail-moni', src: charSrc('moni-face-sad'), alt: 'Moni sedih', draggable: 'false' }),
      h('h1', { class: 'title-lg' }, 'Pembayaran belum berhasil'),
      h('p', { class: 'sub mt-4' }, 'Kartu atau metode pembayaran ditolak. Tidak ada dana yang terpotong.'),
      h('button', { class: 'btn btn--primary btn--block mt-6', type: 'button', onClick: () => go('checkout', { cycle }) }, 'Coba lagi'),
      h('button', { class: 'btn btn--ghost btn--block mt-4', type: 'button', onClick: () => reset('plans') }, 'Pilih metode lain'),
    ),
  );
  return screen({ cls: 'screen--parent', bar: appbar({ title: '', onBack: () => reset('plans') }), body });
}

/* ------------------- 27. KELOLA LANGGANAN -------------------------- */
export function manage() {
  const cycle = store.state.plan || 'monthly';
  const p = PRICE[cycle];
  const renewal = (() => {
    const d = new Date();
    if (cycle === 'monthly') d.setMonth(d.getMonth() + 1);
    else d.setFullYear(d.getFullYear() + 1);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  })();

  const label = h('span', { style: { fontWeight: '700', fontSize: 'var(--fs-sm)' } }, 'Pengingat 3 hari sebelum penagihan');
  const toggle = h('button', {
    class: 'chip',
    type: 'button',
    'aria-pressed': 'true',
    onClick: (e) => {
      const on = e.currentTarget.getAttribute('aria-pressed') === 'true';
      e.currentTarget.setAttribute('aria-pressed', String(!on));
      e.currentTarget.textContent = !on ? 'Aktif' : 'Mati';
      sfx.tap();
    },
  }, 'Aktif');

  const cancel = () => {
    sheet({
      title: 'Batalkan langganan?',
      text: 'Kamu tetap bisa memakai Plus sampai akhir periode. Cerita gratis, stiker, dan dasbor dasar tetap ada.',
      actions: [
        {
          label: 'Ya, batalkan',
          danger: true,
          onClick: () => {
            store.update({ entitlement: 'free', plan: null });
            toast('Langganan dibatalkan. Plus aktif sampai akhir periode.');
            reset('dashboard');
          },
        },
        { label: 'Tetap berlangganan', primary: true },
      ],
    });
  };

  const body = h('div', { class: 'screen__body' },
    h('div', { class: 'card' },
      h('span', { class: 'chip', style: { borderColor: 'var(--forest-600)', background: '#EAF2EC', color: '#17432C' } }, '● Aktif — uji coba'),
      h('p', { style: { fontWeight: '800', fontSize: 'var(--fs-lg)', marginTop: '10px' } }, `Moni Plus ${p.label}`),
      h('p', { class: 'sub' }, `${p.price} ${p.per}`),
      h('p', { class: 'muted', style: { marginTop: '4px' } }, `Tagihan berikutnya: ${renewal}`),
    ),
    h('div', { class: 'card mt-4' },
      h('div', { class: 'row row--between' }, label, toggle),
    ),
    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Riwayat pembelian'),
      h('div', { class: 'list__item' },
        h('span', { class: 'ico' }, '🧾'),
        h('div', null,
          h('div', { class: 'list__t' }, 'Uji coba 7 hari'),
          h('div', { class: 'list__d' }, `${new Date().toLocaleDateString('id-ID')} · Gratis`),
        ),
      ),
    ),
    h('button', { class: 'btn btn--ghost btn--block mt-4', type: 'button', onClick: () => toast('Membuka pengaturan langganan di App Store atau Google Play…') }, 'Kelola di toko aplikasi'),
    h('button', { class: 'btn btn--danger btn--block mt-4', type: 'button', onClick: cancel }, 'Batalkan langganan'),
    h('p', { class: 'muted center mt-4' }, 'Batal dalam 2 ketukan. Tidak ada jebakan.'),
  );

  return shell({ title: 'Kelola langganan', body, onBack: () => reset('plans') });
}

/* ------------------- 28. LAPORAN PERKEMBANGAN ---------------------- */
export function report() {
  const s = store.state;
  const p = s.progress;
  const isPlus = plus();

  const values = [
    { label: 'Menolong teman', n: p.choices.c1 === 'a' ? 1 : 0, of: 1 },
    { label: 'Memaafkan', n: p.choices.c2 === 'a' ? 1 : 0, of: 1 },
    { label: 'Mengenali perasaan', n: p.feelings.length ? 1 : 0, of: 1 },
    { label: 'Kata baru dibuka', n: p.kata.length, of: 4 },
  ];

  const bar = (v) => h('div', { class: 'rbar' },
    h('div', { class: 'rbar__top' }, h('span', null, v.label), h('span', null, `${v.n} dari ${v.of}`)),
    h('div', { class: 'rbar__track' }, h('i', { class: 'rbar__fill', style: { width: `${(v.n / v.of) * 100}%` } })),
  );

  const body = h('div', { class: 'screen__body' },
    h('div', { class: 'card' },
      h('p', { class: 'eyebrow' }, 'Laporan Perkembangan'),
      h('p', { style: { fontWeight: '800', fontSize: 'var(--fs-lg)' } }, s.child.nickname),
      h('p', { class: 'sub' }, 'Ringkasan untuk dibicarakan, bukan penilaian.'),
    ),

    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Nilai sepanjang waktu'),
      h('div', { class: 'report-bars' }, ...values.map(bar)),
    ),

    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Kata baru'),
      h('div', { class: 'chiprow' },
        ...Object.values(KATA_BARU).map((k) => h('span', {
          class: 'chip',
          style: { opacity: p.kata.includes(k.word) ? '1' : '0.45' },
        }, `${k.emoji} ${k.word}`)),
      ),
      h('p', { class: 'muted', style: { marginTop: '8px' } }, 'Kata dibuka saat anak mengetuk kata bercahaya di cerita.'),
    ),

    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Catatan perasaan'),
      p.feelings.length
        ? h('p', { class: 'sub' }, `Anak memilih: ${p.feelings.join(', ')}.`)
        : h('p', { class: 'sub' }, 'Belum ada catatan perasaan.'),
      h('p', { class: 'muted', style: { marginTop: '6px' } }, 'Kalau “sedih” atau “takut” sering muncul, ajak bicara dengan tenang.'),
    ),

    h('div', { class: 'card mt-4' },
      h('p', { class: 'eyebrow' }, 'Tips obrolan minggu ini'),
      h('div', { class: 'tipcard', style: { marginBottom: '8px' } }, h('p', null, '“Bagian mana dari cerita yang paling kamu suka?”')),
      h('div', { class: 'tipcard', style: { marginBottom: '8px' } }, h('p', null, '“Kalau kamu jadi Moni, apa yang kamu lakukan saat badai?”')),
      h('div', { class: 'tipcard' }, h('p', null, '“Siapa yang bisa kamu ajak bicara kalau kamu sedih?”')),
    ),

    isPlus
      ? h('button', {
        class: 'btn btn--primary btn--block mt-4',
        type: 'button',
        onClick: () => {
          tts.speak('Laporan bulanan siap diunduh.', { key: 'report' });
          toast('Di build asli: PDF bulanan dibuat di server.');
        },
      }, '⤓ Unduh PDF bulanan')
      : h('div', { class: 'card mt-4', style: { background: '#FFF9E8', borderColor: '#F0D9A0' } },
        h('p', { class: 'eyebrow' }, 'Pratinjau Moni Gratis'),
        h('p', { class: 'sub' }, 'Laporan lengkap, PDF bulanan, dan riwayat 6 bulan tersedia di Moni Plus.'),
        h('button', { class: 'btn btn--primary btn--block mt-4', type: 'button', onClick: () => reset('plans') }, 'Lihat Moni Plus'),
      ),

    h('p', { class: 'muted center mt-6' }, 'Tanpa skor, tanpa persentase tentang anak, tanpa perbandingan.'),
  );

  return shell({ title: 'Laporan Perkembangan', body, active: 'dashboard', onBack: () => reset('dashboard') });
}
