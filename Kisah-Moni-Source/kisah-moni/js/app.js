/* ============================================================
   KISAH MONI — titik masuk aplikasi
   ============================================================ */

import { current, init, register, reset, setGuard } from './core/router.js';
import { store } from './core/store.js';
import { sceneryUrl } from './ui/scene.js';

const backdrop = new URL(sceneryUrl('gathering-tree-day'), document.baseURI);
document.documentElement.style.setProperty('--forest-backdrop', `url("${backdrop.href}")`);
/* Latar batik awan untuk Sampul cerita, Siapa bisa kuceritakan, Stiker, Cerita terkunci */
for (const shape of ['tall', 'wide']) {
  const u = new URL(sceneryUrl('batik-cloud', shape), document.baseURI);
  document.documentElement.style.setProperty(`--batik-${shape}`, `url("${u.href}")`);
}


/* iPad / tablet: aplikasi memenuhi layar, tanpa bingkai HP.
   HP dimiringkan (lanskap): tata letak lanskap, juga layar penuh.
   Bisa dipaksa untuk uji coba: ?device=tablet, ?device=phone-land, ?device=phone */
(() => {
  const forced = new URLSearchParams(window.location.search).get('device');
  const touch = () => window.matchMedia('(pointer: coarse)').matches;
  const touchTablet = () => touch() && Math.min(window.innerWidth, window.innerHeight) >= 600;
  const phoneLand = () => touch() && Math.min(window.innerWidth, window.innerHeight) < 600 && window.innerWidth > window.innerHeight;
  const apply = () => {
    // Peta prototipe (build artifact) mengatur sendiri bentuk perangkat
    if (document.body.dataset.proto) return;
    document.body.classList.toggle('is-tablet', forced ? forced === 'tablet' : touchTablet());
    document.body.classList.toggle('is-phone-land', forced ? forced === 'phone-land' : phoneLand());
  };
  apply();
  window.addEventListener('resize', apply);
})();

/* Onboarding & akun */
import {
  splash, welcome, login, otp, who, parentsignup, childprofile, pickmoni,
} from './screens/onboarding.js';

/* Anak */
import {
  home, storycover, reader, checkin, trusted, sticker, lockedstory,
} from './screens/child.js';

/* Orang tua */
import { gate, dashboard, storypreview, guide, privacy, account } from './screens/parent.js';

/* Langganan */
import {
  plans, checkout, paysuccess, payfailed, manage, report,
} from './screens/plans.js';

const ROUTES = {
  splash, welcome, login, otp, who, parentsignup, childprofile, pickmoni,
  home, storycover, reader, checkin, trusted, sticker, lockedstory,
  gate: renderGate, dashboard, storypreview, guide, privacy, account,
  plans, checkout, paysuccess, payfailed, manage, report,
};

const app = document.getElementById('app');
init(app);
Object.entries(ROUTES).forEach(([name, fn]) => register(name, fn));

/* Akun wajib. Hanya layar pembuka, masuk, dan pendaftaran yang boleh
   dibuka tanpa sesi aktif; semua layar anak/orang tua butuh akun. */
const PUBLIC_ROUTES = new Set([
  'splash', 'welcome', 'login', 'otp', 'who', 'parentsignup',
]);

const PARENT_ROUTES = new Set([
  'dashboard', 'storypreview', 'guide', 'privacy', 'account',
  'plans', 'checkout', 'paysuccess', 'payfailed', 'manage', 'report',
]);
// Izin hanya berlaku selama keluarga yang sama berada di mode orang tua pada tab ini.
let parentAccount = null;

function renderGate({ destination } = {}) {
  const entry = current();
  const family = store.state.activeAccount;
  return gate(() => {
    if (current() !== entry || !store.isSignedIn() || store.state.activeAccount !== family) return;
    parentAccount = family;
    reset(destination?.name || 'dashboard', destination?.params);
  });
}

setGuard((entry) => {
  const { name, params } = entry;
  const profileEdit = (name === 'childprofile' || name === 'pickmoni') && params?.from !== 'signup';
  const requiresParent = PARENT_ROUTES.has(name) || profileEdit || (name === 'login' && params?.add);
  if (requiresParent && store.isSignedIn()) {
    if (parentAccount !== store.state.activeAccount) {
      parentAccount = null;
      return { name: 'gate', params: { destination: entry } };
    }
    if (name === 'paysuccess' && store.state.entitlement === 'free') return { name: 'plans' };
    return null;
  }
  parentAccount = null;
  if (requiresParent || (!PUBLIC_ROUTES.has(name) && !store.isSignedIn())) return { name: 'login' };
  return null;
});

window.addEventListener('pageshow', (event) => {
  if (!event.persisted || parentAccount === null) return;
  parentAccount = null;
  const route = current();
  if (route) reset(route.name, route.params);
});

window.addEventListener('moni:account-changed', () => {
  parentAccount = null;
  reset(store.isSignedIn() ? 'home' : 'welcome');
});

/* Mulai — dukung deep link untuk menguji layar tertentu:
   index.html?s=reader&page=11  |  index.html?s=plans */
const query = new URLSearchParams(window.location.search);
const startAt = query.get('s');
if (startAt && ROUTES[startAt]) {
  reset(startAt, {
    page: Number(query.get('page')) || undefined,
    cycle: query.get('cycle') === 'yearly' ? 'yearly' : 'monthly',
  });
} else {
  reset('splash');
}

/* Service worker: bikin bisa dipasang & jalan offline.
   Dilewati saat file dibuka langsung (file://) karena tidak didukung. */
if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* di file:// service worker memang tidak jalan */
    });
  });
}

/* Cegah zoom ganda saat anak mengetuk cepat */
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

/* Tombol Escape = kembali, berguna saat menguji di desktop */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const btn = document.querySelector('.screen:not([inert]) .appbar .iconbtn');
    if (btn) btn.click();
  }
});

/* Ekspos untuk debugging di konsol */
window.__moni = {
  store,
  reset,
  /* Hanya untuk peta prototipe: buka layar orang tua tanpa gerbang */
  openAsParent(name, params) {
    if (!store.isSignedIn()) return;
    parentAccount = store.state.activeAccount;
    reset(name, params);
  },
};
