/* ============================================================
   LAYAR ONBOARDING (PRD 1-5)
   ============================================================ */

import { h, screen, appbar, icon, iconBtn, toast } from '../ui/kit.js';
import { monkey, moniSwatch, charSrc, moniAvatar, moniFull, avatarKey, MONI_AVATARS } from '../ui/characters.js';
import { go, back, replace, reset } from '../core/router.js';
import { store, contactKey } from '../core/store.js';
import { sfx, tts } from '../core/audio.js';

/* Isi layar onboarding: judul (kepala) dan isi utama.
   HP tegak: bertumpuk seperti biasa. HP lanskap: kepala di kiri, isi di kanan. */
function obBody(head, main) {
  return h('div', { class: 'screen__body ob' },
    h('header', { class: 'ob__head' }, ...head),
    h('div', { class: 'ob__main' }, ...main),
  );
}

/* 1. Splash */
export function splash() {
  const node = screen({
    cls: '',
    body: h('div', { class: 'splash' },
      h('div', { class: 'splash__glow', 'aria-hidden': 'true' }),
      h('div', { class: 'splash__art', html: monkey('cheer', store.state.child.moniColor || 'hitam') }),
      h('h1', { class: 'splash__logo' }, 'Kisah Moni'),
      h('p', { class: 'splash__tag' }, 'Cerita anak Nusantara'),
      h('div', { class: 'splash__dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
      h('p', { class: 'splash__hint' }, 'Ketuk untuk mulai'),
    ),
  });

  let done = false;
  const next = () => {
    if (done || !node.isConnected || node.inert) return;
    done = true;
    if (store.isSignedIn()) reset('home');
    else reset('welcome');
  };

  node.addEventListener('click', next);
  setTimeout(next, 2200);
  return node;
}

/* 1b. Layar pertama (welcome): satu bingkai seperti splash.
   Moni berdiri sendiri (bukan latar), judul, lalu tombol masuk. */
export function welcome() {
  const color = store.state.child.moniColor || 'hitam';
  const body = h('div', { class: 'screen__body screen__body--flush wel' },
    h('div', { class: 'wel__in' },
      h('div', { class: 'wel__art' }, h('span', { class: 'wel__moniwrap', html: moniFull('wave', color, 'wel__moni') })),
      h('h1', { class: 'wel__title' }, 'Cerita yang menemani tumbuh'),
      h('div', { class: 'wel__actions' },
        h('button', {
          class: 'btn btn--primary btn--block btn--big',
          type: 'button',
          onClick: () => { sfx.tap(); go('login'); },
        }, 'Masuk'),
        h('button', {
          class: 'btn btn--ghost btn--block',
          type: 'button',
          onClick: () => { sfx.tap(); go('who'); },
        }, 'Buat akun'),
        h('p', { class: 'wel__note' }, 'Wajib masuk dengan akun orang tua. Tidak ada mode tamu.'),
      ),
    ),
  );
  return screen({ body });
}

/* 1c. Login orang tua */
function contactField(id) {
  return h('input', {
    id, class: 'input', type: 'text', autocapitalize: 'none', spellcheck: 'false',
    placeholder: 'email@contoh.com atau 08xx', autocomplete: 'username',
  });
}

function showContactError(result, fallback) {
  sfx.soft();
  toast(result.ambiguous ? 'Gunakan nomor persis seperti saat akun didaftarkan.' : fallback);
}

export function login(params = {}) {
  const contact = contactField('login-contact');
  const pass = h('input', {
    id: 'login-password', class: 'input', type: 'password', placeholder: 'Kata sandi', autocomplete: 'current-password',
  });
  const submit = h('button', { class: 'btn btn--primary btn--block btn--big', type: 'submit', disabled: true }, 'Masuk');

  const eye = h('button', {
    class: 'iconbtn', type: 'button', 'aria-label': 'Tampilkan kata sandi',
    html: icon('eye'),
    onClick: (e) => {
      const show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      e.currentTarget.innerHTML = icon(show ? 'eyeOff' : 'eye');
      e.currentTarget.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    },
  });

  const sync = () => { submit.disabled = !(contact.value.trim().length > 3 && pass.value.length >= 6); };
  contact.addEventListener('input', sync);
  pass.addEventListener('input', sync);

  const form = h('form', {
    onSubmit: (e) => {
      e.preventDefault();
      if (submit.disabled) return;
      const res = store.addAccount(contact.value, { create: Boolean(params.add) });
      if (!res.account) {
        showContactError(res, params.add ? 'Masukkan email atau nomor HP yang valid.' : 'Akun belum terdaftar. Buat akun dulu ya.');
        return;
      }

      store.update({ onboarded: true });
      sfx.chime();

      if (params.add) {
        if (res.created) {
          toast('Akun ditambahkan. Atur profil anak.');
          setTimeout(() => go('childprofile', { from: 'account' }), 600);
        } else {
          toast('Akun ditemukan. Beralih…');
          setTimeout(() => reset('account'), 600);
        }
        return;
      }

      toast('Selamat datang kembali 👋');
      setTimeout(() => reset('home'), 600);
    },
  },
    h('div', { class: 'field' },
      h('label', { class: 'field__label', for: 'login-contact' }, 'Email atau nomor HP'),
      contact,
    ),
    h('div', { class: 'field' },
      h('label', { class: 'field__label', for: 'login-password' }, 'Kata sandi'),
      h('div', { class: 'input-row' }, pass, eye),
    ),
    h('div', { class: 'row row--between' },
      h('label', { class: 'row', style: { gap: '8px', fontSize: 'var(--fs-sm)', color: 'var(--ink-soft)' } },
        h('input', { type: 'checkbox', checked: true, style: { width: '20px', height: '20px', accentColor: 'var(--forest-600)' } }),
        'Ingat saya',
      ),
      h('button', {
        type: 'button', class: 'btn btn--sm', style: { background: 'transparent', color: 'var(--forest-700)', padding: '0 8px' },
        onClick: () => toast('Tautan reset dikirim (simulasi).'),
      }, 'Lupa kata sandi?'),
    ),
    submit,
  );

  const bar = h('header', { class: 'appbar' },
    iconBtn('back', () => back(), 'Kembali'),
    h('div', null,
      h('p', { class: 'eyebrow' }, 'Khusus orang tua'),
      h('h1', { class: 'title-xl' }, params.add ? 'Tambah akun' : 'Masuk'),
    ),
  );
  const body = obBody([
    h('p', { class: 'sub' }, params.add
      ? 'Gunakan akun orang tua lain untuk membuka profil anaknya.'
      : 'Masuk untuk menyimpan progres cerita dan mengelola langganan.'),
  ], [
    form,
    h('div', { class: 'divider' }, h('span', null, 'atau')),
    h('button', {
      class: 'btn btn--ghost btn--block',
      type: 'button',
      onClick: () => go('otp'),
    }, 'Masuk dengan kode sekali pakai'),
    h('div', { class: 'login-signup' },
      h('span', { class: 'muted' }, 'Belum punya akun?'),
      h('button', { type: 'button', onClick: () => go('who') }, 'Buat akun baru'),
    ),
  ]);

  return screen({ cls: 'screen--login', bar, body });
}

/* 1d. Verifikasi kode (OTP) */
export function otp() {
  const contact = contactField('otp-contact');
  const code = h('input', {
    class: 'input otp-input', type: 'text', inputmode: 'numeric',
    maxlength: '6', placeholder: '••••••', autocomplete: 'one-time-code',
  });
  const submit = h('button', { class: 'btn btn--primary btn--block btn--big', type: 'button', disabled: true }, 'Verifikasi');

  const sync = () => {
    submit.disabled = !(contact.value.trim().length > 3 && code.value.length === 6);
  };
  contact.addEventListener('input', sync);
  code.addEventListener('input', () => {
    code.value = code.value.replace(/\D/g, '').slice(0, 6);
    sync();
  });

  submit.addEventListener('click', () => {
    if (submit.disabled) return;
    const result = store.addAccount(contact.value, { create: false });
    if (!result.account) {
      showContactError(result, 'Akun belum terdaftar. Buat akun dulu ya.');
      return;
    }

    store.update({ onboarded: true });
    sfx.chime();
    toast('Kode benar. Selamat datang!');
    setTimeout(() => reset('home'), 600);
  });

  const body = obBody([
    h('p', { class: 'eyebrow' }, 'Khusus orang tua'),
    h('h1', { class: 'title-xl' }, 'Masukkan kode'),
    h('p', { class: 'sub mt-4' }, 'Masukkan akun yang sudah terdaftar, lalu 6 angka yang kami kirim.'),
  ], [
    h('div', { class: 'card card--flat mt-6' },
      h('div', { class: 'field' },
        h('label', { class: 'field__label', for: 'otp-contact' }, 'Email atau nomor HP'),
        contact,
      ),
      h('div', { class: 'field', style: { marginBottom: '0' } },
        h('label', { class: 'field__label' }, 'Kode 6 angka'),
        code,
      ),
    ),
    h('div', { class: 'mt-4' }, submit),
    h('p', { class: 'muted center mt-4' }, 'Prototipe: kode apa pun 6 angka diterima untuk akun yang terdaftar.'),
    h('button', {
      class: 'btn btn--block',
      type: 'button',
      style: { background: 'transparent', color: 'var(--forest-700)', fontWeight: '800' },
      onClick: () => toast('Kode baru dikirim (simulasi).'),
    }, 'Kirim ulang kode'),
    h('p', { class: 'muted center mt-6' }, 'Belum punya akun?'),
    h('button', {
      class: 'btn btn--block',
      type: 'button',
      style: { background: 'transparent', color: 'var(--forest-700)', fontWeight: '800' },
      onClick: () => go('who'),
    }, 'Buat akun baru'),
  ]);

  return screen({ bar: appbar({ title: '', onBack: () => back() }), body });
}

/* 2. Siapa yang memakai? */
export function who() {
  const pick = (mode) => () => {
    sfx.tap();
    if (mode === 'parent') go('parentsignup');
    else toast('Minta Bunda atau Ayah membuat profil dulu ya 🙂');
  };

  const card = (mode, art, title, desc) => h('button', {
    class: `who__card who__card--${mode}`,
    type: 'button',
    onClick: pick(mode),
  },
    h('span', { class: 'who__icon', 'aria-hidden': 'true', html: `<img src="${art}" alt="" draggable="false"/>` }),
    h('span', null,
      h('div', { class: 'who__t' }, title),
      h('div', { class: 'who__d' }, desc),
    ),
    h('span', { class: 'iconbtn', html: icon('chevron'), 'aria-hidden': 'true' }),
  );

  const body = obBody([
    h('p', { class: 'eyebrow' }, 'Langkah 1 dari 4'),
    h('h1', { class: 'title-xl' }, 'Siapa yang memakai HP ini?'),
    h('p', { class: 'sub mt-4' }, 'Moni akan bertanya dengan suara. Pilih salah satu.'),
  ], [
    h('div', { class: 'who mt-6' },
      card('parent', charSrc('monkey-mother'), 'Orang tua', 'Membuat profil anak dan mengatur aplikasi'),
      card('child', charSrc('moni-stand', store.state.child.moniColor), 'Anak', 'Langsung mendengarkan cerita'),
    ),
    h('p', { class: 'muted mt-6' }, 'Semua pembelian dan pengaturan hanya bisa dibuka oleh orang tua.'),
  ]);

  // Narasi pertanyaan pembuka (sekali)
  setTimeout(() => tts.speak('Siapa yang memakai HP ini? Pilih orang tua atau anak.', { key: 'who' }), 250);

  return screen({ bar: appbar({ title: '', onBack: () => back() }), body });
}

/* 3. Daftar orang tua */
export function parentsignup() {
  const input = contactField('signup-contact');
  const consent = h('input', { type: 'checkbox' });

  const submitBtn = h('button', { class: 'btn btn--primary btn--block mt-6', type: 'submit', disabled: true }, 'Buat profil anak');
  const sync = () => {
    submitBtn.disabled = !(consent.checked && contactKey(input.value));
  };
  input.addEventListener('input', sync);
  consent.addEventListener('change', sync);

  const form = h('form', {
    onSubmit: (e) => {
      e.preventDefault();
      if (submitBtn.disabled) return;
      const res = store.addAccount(input.value.trim());
      if (!res.account) {
        showContactError(res, 'Periksa email atau nomor HP, lalu coba lagi.');
        return;
      }
      sfx.pop();
      if (!res.created) {
        toast('Akun sudah terdaftar. Kamu masuk ke akun itu.');
        reset('home');
        return;
      }
      go('childprofile', { from: 'signup' });
    },
  },
    h('div', { class: 'field' },
      h('label', { class: 'field__label', for: 'signup-contact' }, 'Email atau nomor HP orang tua'),
      input,
      h('p', { class: 'muted' }, 'Wajib diisi. Dipakai untuk masuk kembali dan mengirim ringkasan mingguan.'),
    ),
    h('label', { class: 'check' },
      consent,
      h('span', null,
        'Saya orang tua atau wali. Saya setuju data anak disimpan seminimal mungkin: nama panggilan, rentang usia, dan progres cerita. ',
        h('b', null, 'Tidak ada iklan dan tidak ada pelacakan.'),
      ),
    ),
    submitBtn,
  );
  const body = obBody([
    h('p', { class: 'eyebrow' }, 'Langkah 2 dari 4'),
    h('h1', { class: 'title-xl' }, 'Profil orang tua'),
    h('p', { class: 'sub mt-4' }, 'Kami hanya meminta data yang benar-benar perlu.'),
  ], [
    h('div', { class: 'mt-6' }, form),
    h('p', { class: 'muted center mt-6' }, 'Sudah punya akun?'),
    h('button', {
      class: 'btn btn--block',
      type: 'button',
      style: { background: 'transparent', color: 'var(--forest-700)', fontWeight: '800' },
      onClick: () => go('login'),
    }, 'Masuk di sini'),
  ]);

  return screen({ bar: appbar({ title: '', onBack: () => go('who') }), body });
}

/* 4. Profil anak */
export function childprofile(params = {}) {
  const nick = h('input', {
    class: 'input',
    type: 'text',
    value: store.state.child.nickname || '',
    maxlength: '14',
    placeholder: 'Nama panggilan',
    autocomplete: 'off',
  });

  let age = store.state.child.ageBand || '5-6';
  let avatar = avatarKey(store.state.child.avatar);

  const ageRow = h('div', { class: 'chiprow' });
  ['5-6', '7-8'].forEach((band) => {
    const b = h('button', {
      class: 'chip',
      type: 'button',
      'aria-pressed': String(band === age),
      onClick: () => {
        age = band;
        [...ageRow.children].forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
        sfx.tap();
      },
    }, `${band} tahun`);
    ageRow.appendChild(b);
  });

  const avRow = h('div', { class: 'avatars' });
  Object.keys(MONI_AVATARS).forEach((a) => {
    const b = h('button', {
      class: 'avatar-opt avatar-opt--moni',
      title: MONI_AVATARS[a],
      type: 'button',
      'aria-pressed': String(a === avatar),
      'aria-label': MONI_AVATARS[a],
      html: moniAvatar(a, store.state.child.moniColor),
      onClick: () => {
        avatar = a;
        [...avRow.children].forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
        sfx.tap();
      },
    });
    avRow.appendChild(b);
  });

  const next = () => {
    const name = nick.value.trim() || 'Mia';
    store.update({ child: { ...store.state.child, nickname: name, ageBand: age, avatar } });
    go('pickmoni', { from: params.from });
  };

  const body = obBody([
    h('p', { class: 'eyebrow' }, 'Langkah 3 dari 4'),
    h('h1', { class: 'title-xl' }, 'Kenalan dulu, yuk'),
    h('p', { class: 'sub mt-4' }, 'Kami tidak meminta nama lengkap atau foto.'),
  ], [
    h('div', { class: 'field mt-6' },
      h('label', { class: 'field__label', for: 'nick' }, 'Nama panggilan'),
      nick,
    ),
    h('div', { class: 'field' },
      h('span', { class: 'field__label' }, 'Usia'),
      ageRow,
    ),
    h('div', { class: 'field' },
      h('span', { class: 'field__label' }, 'Pilih gaya Moni'),
      avRow,
    ),
  ]);

  const foot = h('div', { class: 'screen__foot' },
    h('button', { class: 'btn btn--primary btn--block btn--big', type: 'button', onClick: next }, 'Lanjut'),
  );

  return screen({
    bar: appbar({
      onBack: () => (
        params.from === 'welcome' ? reset('welcome')
          : params.from === 'account' ? reset('account')
            : go('parentsignup')
      ),
    }),
    body,
    foot,
  });
}

/* 5. Pilih warna Moni */
export function pickmoni(params = {}) {
  let color = store.state.child.moniColor || 'hitam';
  const row = h('div', { class: 'moni-picker' });
  const colors = [
    { id: 'hitam', label: 'Hitam' },
    { id: 'coklat', label: 'Coklat' },
    { id: 'kelabu', label: 'Kelabu' },
  ];

  colors.forEach((c) => {
    const b = h('button', {
      class: 'fur-opt',
      type: 'button',
      'aria-pressed': String(c.id === color),
      'aria-label': `Warna bulu ${c.label}`,
      onClick: () => {
        color = c.id;
        [...row.children].forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        sfx.pop();
      },
    },
      h('div', { html: moniSwatch(c.id) }),
      h('span', null, c.label),
    );
    row.appendChild(b);
  });

  const start = () => {
    store.update({
      child: { ...store.state.child, moniColor: color },
      onboarded: true,
      createdAt: store.state.createdAt || Date.now(),
    });
    store.syncAccount();
    sfx.chime();
    reset('home');
  };

  const body = obBody([
    h('p', { class: 'eyebrow' }, 'Langkah 4 dari 4'),
    h('h1', { class: 'title-xl' }, 'Pilih Moni kesukaanmu'),
    h('p', { class: 'sub mt-4' }, 'Serahkan HP ke anak setelah warna dipilih.'),
  ], [
    row,
    h('div', { class: 'card card--flat' },
      h('p', { class: 'sub' }, 'Moni hitam adalah lutung asli Jawa. Warna lain hanya untuk kesenangan.'),
    ),
  ]);

  const foot = h('div', { class: 'screen__foot' },
    h('button', { class: 'btn btn--primary btn--block btn--big', type: 'button', onClick: start }, 'Mulai cerita'),
  );

  return screen({ bar: appbar({ onBack: () => go('childprofile', { from: params.from }) }), body, foot });
}
