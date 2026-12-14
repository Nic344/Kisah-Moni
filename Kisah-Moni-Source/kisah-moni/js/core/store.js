/* ============================================================
   STORE — status aplikasi (prototype)
   Catatan: PRD bilang prototype tidak menyimpan data. Untuk
   keperluan demo, kita simpan di localStorage supaya progres
   tidak hilang saat refresh. Di build asli ini diganti backend.
   ============================================================ */

const KEY = 'kisahmoni.demo.v1';

// Satu identitas untuk nomor HP lokal (08...), kode negara 62, dan +62.
export function contactKey(contact) {
  const value = String(contact || '').trim().toLowerCase();
  if (/^[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*$/.test(value)) return value;
  const digits = value.replace(/[\s()-]/g, '');
  const mobile = /^(?:0|\+?62)(8\d{8,11})$/.exec(digits);
  if (mobile) return `+62${mobile[1]}`;
  if (!digits.startsWith('+62') && /^\+[1-9]\d{7,14}$/.test(digits)) return digits;
  return '';
}

const initialState = () => ({
  onboarded: false,
  parent: { signedIn: false, contact: '' },
  accounts: [], // [{ id, contact, createdAt, child, progress, entitlement, plan }]
  activeAccount: null,
  sessionVersion: 0,
  child: { nickname: 'Mia', ageBand: '5-6', avatar: 'stand', moniColor: 'hitam' },
  entitlement: 'free', // free | trial | plus
  plan: null, // monthly | yearly
  progress: {
    page: 1,
    completed: false,
    replaying: false,
    choices: {}, // c1: 'a' | 'b' — pilihan terakhir
    firstChoices: {}, // percobaan pertama, dipakai untuk pertanyaan orang tua
    kata: [], // kata yang pernah dibuka
    checkin: [], // index jawaban
    feelings: [],
    sticker: false,
  },
  settings: { muted: false, narration: true, voiceProfile: 'boy' },
  createdAt: null,
});

const clone = (v) => JSON.parse(JSON.stringify(v));

const freshChild = () => ({ nickname: 'Mia', ageBand: '5-6', avatar: 'stand', moniColor: 'hitam' });

function readStorage() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return undefined;
  }
}

function activeFamily(state) {
  return state.accounts.find((account) => account.id === state.activeAccount) || null;
}

function snapshotFamily(state) {
  const family = activeFamily(state);
  if (family) {
    family.child = clone(state.child);
    family.progress = clone(state.progress);
    family.entitlement = state.entitlement;
    family.plan = state.plan;
  }
}

function load(raw) {
  try {
    if (!raw) return initialState();
    const parsed = JSON.parse(raw);
    const base = initialState();
    const state = {
      ...base,
      ...parsed,
      progress: { ...base.progress, ...(parsed.progress || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
    };

    /* migrasi: akun lama (sebelum ada fitur multi-akun) */
    if (!state.accounts.length && parsed.parent?.signedIn && parsed.parent?.contact) {
      const id = 'acc_legacy';
      state.accounts = [{
        id,
        contact: parsed.parent.contact,
        createdAt: parsed.createdAt || Date.now(),
        child: clone(state.child),
        progress: clone(state.progress),
        entitlement: state.entitlement,
        plan: state.plan,
      }];
      state.activeAccount = id;
    }

    // Versi lama menyimpan progres terbaru di tingkat atas sampai akun diganti.
    snapshotFamily(state);
    return state;
  } catch {
    return initialState();
  }
}

let lastRead = readStorage();
const loaded = load(lastRead);
let savedSettings = { ...loaded.settings };

export const store = {
  state: loaded,

  refresh() {
    const raw = readStorage();
    if (raw === undefined || raw === lastRead) return true;
    const latest = load(raw);
    const sameSession = latest.activeAccount === this.state.activeAccount &&
      latest.sessionVersion === this.state.sessionVersion;
    lastRead = raw;
    this.state = latest;
    savedSettings = { ...latest.settings };
    if (!sameSession && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('moni:account-changed'));
    }
    return sameSession;
  },

  save() {
    // Audio dan pembaca mengubah preferensi sebelum memanggil save().
    const changed = Object.entries(this.state.settings).filter(([k, v]) => savedSettings[k] !== v);
    if (!this.refresh()) return;
    Object.assign(this.state.settings, Object.fromEntries(changed));
    this.persist();
  },

  persist() {
    snapshotFamily(this.state);
    savedSettings = { ...this.state.settings };
    try {
      const raw = JSON.stringify(this.state);
      localStorage.setItem(KEY, raw);
      lastRead = raw;
    } catch {
      /* mode privat: abaikan */
    }
  },

  reset() {
    if (!this.refresh()) return;
    this.state = initialState();
    savedSettings = { ...this.state.settings };
    try {
      localStorage.removeItem(KEY);
      lastRead = null;
    } catch { /* noop */ }
  },

  update(patch) {
    if (!this.refresh()) return;
    this.state = { ...this.state, ...patch };
    this.persist();
  },

  /* ---------------------------- AKUN ---------------------------- */
  currentAccount() {
    if (!this.refresh()) return null;
    return activeFamily(this.state);
  },

  isSignedIn() {
    return Boolean(this.currentAccount() && this.state.parent.signedIn);
  },

  syncAccount() {
    if (this.refresh()) this.persist();
  },

  addAccount(contact, { create = true } = {}) {
    const clean = String(contact || '').trim();
    if (!clean || !this.refresh()) return { account: null, created: false };

    const key = contactKey(clean);
    // Prioritaskan ejaan yang tersimpan jika dua akun lama memakai format nomor berbeda.
    const exact = this.state.accounts.find(
      (a) => a.contact.toLowerCase() === clean.toLowerCase(),
    );
    const matches = key && !exact ? this.state.accounts.filter((a) => contactKey(a.contact) === key) : [];
    if (matches.length > 1) return { account: null, created: false, ambiguous: true };
    const existing = exact || matches[0];
    if (existing) {
      this.switchAccount(existing.id);
      return { account: existing, created: false };
    }
    if (!create || !key) return { account: null, created: false };

    const isFirst = this.state.accounts.length === 0;

    const id = `acc_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const account = {
      id,
      contact: clean,
      createdAt: Date.now(),
      child: isFirst ? clone(this.state.child) : freshChild(),
      progress: isFirst ? clone(this.state.progress) : clone(initialState().progress),
      entitlement: isFirst ? this.state.entitlement : 'free',
      plan: isFirst ? this.state.plan : null,
    };

    this.state.accounts.push(account);
    this.state.activeAccount = id;
    this.state.sessionVersion += 1;
    this.state.parent = { signedIn: true, contact: clean };

    if (!isFirst) {
      this.state.child = clone(account.child);
      this.state.progress = clone(account.progress);
      this.state.entitlement = account.entitlement;
      this.state.plan = account.plan;
    }

    this.persist();
    return { account, created: true };
  },

  switchAccount(id) {
    if (!this.refresh() || !id || id === this.state.activeAccount) return false;
    const next = this.state.accounts.find((a) => a.id === id);
    if (!next) return false;

    this.state.activeAccount = id;
    this.state.sessionVersion += 1;
    this.state.parent = { signedIn: true, contact: next.contact };
    this.state.child = next.child ? clone(next.child) : freshChild();
    this.state.progress = { ...initialState().progress, ...clone(next.progress || {}) };
    this.state.entitlement = next.entitlement || 'free';
    this.state.plan = next.plan || null;

    this.persist();
    return true;
  },

  signOut() {
    if (!this.refresh()) return;
    this.state.sessionVersion += 1;
    this.state.parent = { signedIn: false, contact: '' };
    this.state.activeAccount = null;
    this.state.onboarded = false;
    this.state.child = freshChild();
    this.state.progress = clone(initialState().progress);
    this.state.entitlement = 'free';
    this.state.plan = null;
    this.state.createdAt = null;
    this.persist();
  },

  removeAccount(id) {
    if (!this.refresh()) return;
    const acc = this.state.accounts.find((a) => a.id === id);
    if (!acc) return;

    const isActive = this.state.activeAccount === id;

    this.state.accounts = this.state.accounts.filter((a) => a.id !== id);

    if (isActive) {
      const next = this.state.accounts[0];
      if (next) {
        this.state.activeAccount = null;
        this.switchAccount(next.id);
      } else {
        this.state.sessionVersion += 1;
        this.state.activeAccount = null;
        this.state.parent = { signedIn: false, contact: '' };
        this.state.onboarded = false;
        this.state.child = freshChild();
        this.state.progress = clone(initialState().progress);
        this.state.entitlement = 'free';
        this.state.plan = null;
        this.state.createdAt = null;
        this.persist();
      }
    } else {
      this.persist();
    }
  },

  /* --- progres cerita --- */
  changeProgress(change) {
    if (!this.refresh() || !activeFamily(this.state)) return;
    change(this.state.progress);
    this.persist();
  },

  setPage(n) {
    this.changeProgress((progress) => { progress.page = n; });
  },

  startReplay() {
    this.changeProgress((progress) => {
      progress.page = 1;
      progress.replaying = true;
    });
  },

  choose(key, value) {
    this.changeProgress((progress) => {
      if (!progress.firstChoices[key]) progress.firstChoices[key] = value;
      progress.choices[key] = value;
    });
  },

  openKata(word) {
    this.changeProgress(({ kata }) => {
      if (!kata.includes(word)) kata.push(word);
    });
  },

  addCheckin(index) {
    this.changeProgress(({ checkin }) => checkin.push(index));
  },

  addFeeling(label) {
    this.changeProgress(({ feelings }) => feelings.push(label));
  },

  finishStory() {
    this.changeProgress((progress) => {
      progress.completed = true;
      progress.replaying = false;
      progress.sticker = true;
    });
  },

  resetProgress() {
    this.update({ progress: initialState().progress });
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) store.refresh();
  });
}
