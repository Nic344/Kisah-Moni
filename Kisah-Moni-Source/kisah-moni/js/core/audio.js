/* ============================================================
   AUDIO
   - Narasi: file rekaman Bahasa Indonesia di assets/audio/<profil>/
     (diutamakan), lalu Web Speech API sebagai cadangan.
   - SFX: osilator kecil, tanpa file aset.
   ============================================================ */

import { store } from './store.js';

const AUDIO_BASE = './assets/audio';

/* Build mandiri menyisipkan peta file audio sebagai data URI. */
function resolveAudioSrc(src) {
  const map = typeof window !== 'undefined' ? window.__KISAH_AUDIO__ : null;
  if (!map) return src;
  return map[src.replace(/^\.\//, '')] || src;
}

/* ----------------------------- TTS ----------------------------- */
let voicesReady = [];
let currentAudio = null;

function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  const list = window.speechSynthesis.getVoices();
  if (list.length) voicesReady = list;
}

if ('speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function allVoices() {
  if (!('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length) voicesReady = list;
  return voicesReady;
}

function isIndonesian(v) {
  return /^id([-_]ID)?$/i.test(v.lang) || /indonesia/i.test(v.name);
}

/* Profil suara. File rekaman adalah suara utama; pitch/rate di bawah
   hanya dipakai kalau file audio tidak tersedia dan Web Speech API
   menjadi cadangan. Nada tidak dinaikkan ekstrem supaya tidak sengau. */
export const VOICE_PROFILES = {
  boy: { label: 'Laki-laki ramah', pitch: 1.04, rate: 0.97, hint: 'Ceria' },
  girl: { label: 'Perempuan ramah', pitch: 1.12, rate: 0.99, hint: 'Hangat' },
  adult: { label: 'Narator dewasa', pitch: 1.0, rate: 0.94, hint: 'Tenang' },
};

function pickVoice(profile = 'boy') {
  const list = allVoices();
  const indo = list.filter(isIndonesian);
  const pool = indo.length ? indo : list;
  if (!pool.length) return null;

  const byName = (...patterns) => {
    for (const re of patterns) {
      const found = pool.find((v) => re.test(v.name));
      if (found) return found;
    }
    return null;
  };
  // Utamakan suara Indonesia yang memang bernama tokoh, lalu suara
  // pria/wanita yang paling natural sebagai cadangan.
  const male = byName(/andika|ardi/i, /\bmark\b/i, /\bmale\b|pria|laki/i, /\bdavid\b/i);
  const female = byName(/gadis|siti|damayanti/i, /google.*(indonesia|bahasa)/i, /\bfemale\b|wanita|perempuan|\bzira\b/i);

  if (profile === 'girl') return female || male || pool[0];
  if (profile === 'adult') return male || female || pool[0];
  return male || female || pool[0]; // boy: dasar pria lalu dinaikkan pitch-nya
}

export function cleanText(text) {
  return String(text)
    .replace(/\*/g, '')
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/* Suasana narasi → sedikit perubahan nada & tempo */
const MOODS = {
  happy: { pitch: 0.02, rate: 0.02 },
  calm: { pitch: -0.02, rate: -0.03 },
  tense: { pitch: 0.03, rate: 0.03 },
  sad: { pitch: -0.04, rate: -0.05 },
};

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const jitter = () => (Math.random() - 0.5) * 0.03;

/* Pecah jadi kalimat supaya ada jeda natural dan intonasi per kalimat */
function splitSentences(text) {
  const clean = cleanText(text);
  const raw = clean.match(/[^.!?…]+[.!?…]*/g) || [clean];
  return raw.map((s) => ({ text: s.trim() })).filter((s) => s.text.length > 0);
}

export const tts = {
  supported: 'speechSynthesis' in window,
  speaking: false,
  _token: 0,
  PROFILES: VOICE_PROFILES,

  profile() {
    return store.state.settings.voiceProfile || 'boy';
  },

  setProfile(id) {
    store.state.settings.voiceProfile = id;
    store.save();
  },

  hasIndonesian() {
    return allVoices().some(isIndonesian);
  },

  voiceName(profile = this.profile()) {
    const v = pickVoice(profile);
    return v ? `${v.name} (${v.lang})` : 'belum tersedia';
  },

  test(profile = this.profile()) {
    this.speak('Halo! Namaku Moni. Ayo dengarkan ceritaku!', { profile, key: 'sample', mood: 'happy' });
  },

  speak(text, { onEnd, rate, profile, key, mood, recordingOnly = false, track } = {}) {
    if (store.state.settings.muted) {
      track?.({ end: true });
      onEnd?.();
      return;
    }

    /* 1. Coba file narasi terekam: assets/audio/<profil>/<key>.mp3.
       Kalau tidak ada, baru Web Speech API. */
    if (key) {
      this.stop();
      const token = ++this._token;
      const id = profile || this.profile();
      const sources = [`${AUDIO_BASE}/${id}/${key}.mp3`].map(resolveAudioSrc);

      let sourceIndex = 0;
      let done = false;

      const finish = () => {
        if (done || this._token !== token) return;
        done = true;
        this.speaking = false;
        currentAudio = null;
        track?.({ end: true });
        onEnd?.();
      };

      /* Sorotan kata: kirim posisi waktu rekaman setiap frame */
      const follow = (a) => {
        if (!track) return;
        const tick = () => {
          if (done) return;
          if (this._token !== token) { track({ end: true }); return; }
          if (!a.paused) track({ time: a.currentTime, duration: a.duration || 0 });
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      };

      const fallback = () => {
        if (done || this._token !== token) return;
        if (recordingOnly) { finish(); return; }
        done = true;
        currentAudio = null;
        this._speakTTS(text, { onEnd, rate, profile, mood, track });
      };

      const tryNext = () => {
        if (done || this._token !== token) return;
        if (sourceIndex >= sources.length) { fallback(); return; }

        const src = sources[sourceIndex];
        sourceIndex += 1;
        let sourceFailed = false;

        const failed = () => {
          if (sourceFailed || done || this._token !== token) return;
          sourceFailed = true;
          if (currentAudio) {
            try { currentAudio.pause(); } catch { /* noop */ }
            currentAudio = null;
          }
          tryNext();
        };

        try {
          const a = new Audio(src);
          a.preload = 'auto';
          currentAudio = a;
          this.speaking = true;
          a.onended = finish;
          a.onerror = failed;
          follow(a);
          const p = a.play();
          if (p && typeof p.catch === 'function') {
            p.catch((err) => {
              /* Autoplay diblokir atau audio dihentikan: jangan anggap
                 file hilang, dan jangan memicu TTS/permintaan cadangan. */
              if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
                if (done || this._token !== token) return;
                done = true;
                this.speaking = false;
                currentAudio = null;
                try { a.pause(); } catch { /* noop */ }
                track?.({ end: true });
                onEnd?.({ blocked: true });
                return;
              }
              failed();
            });
          }
        } catch {
          failed();
        }
      };

      tryNext();
      return;
    }

    /* 2. Fallback: suara perangkat. */
    if (recordingOnly) onEnd?.();
    else this._speakTTS(text, { onEnd, rate, profile, mood, track });
  },

  _speakTTS(text, { onEnd, rate, profile, mood, track } = {}) {
    if (!this.supported || store.state.settings.muted || typeof SpeechSynthesisUtterance === 'undefined') {
      track?.({ end: true });
      onEnd?.();
      return;
    }
    const id = profile || this.profile();
    const P = VOICE_PROFILES[id] || VOICE_PROFILES.boy;
    const M = MOODS[mood] || MOODS.happy;
    const voice = pickVoice(id);

    this.stop();
    const token = ++this._token;

    const parts = splitSentences(String(text));
    /* posisi awal tiap kalimat di teks bersih, untuk sorotan kata */
    const full = cleanText(text);
    let from = 0;
    parts.forEach((p) => { const at = full.indexOf(p.text, from); p.at = at < 0 ? from : at; from = p.at + p.text.length; });
    let i = 0;

    const finish = () => {
      if (this._token !== token) return;
      this.speaking = false;
      track?.({ end: true });
      onEnd?.();
    };

    const next = () => {
      if (this._token !== token) return;
      if (i >= parts.length) { finish(); return; }

      const part = parts[i];
      i += 1;

      const u = new SpeechSynthesisUtterance(part.text);
      u.lang = 'id-ID';

      const q = part.text.trim().endsWith('?');
      const ex = part.text.trim().endsWith('!');

      u.rate = clamp((rate ?? P.rate) + M.rate + (ex ? 0.03 : 0) + (q ? -0.02 : 0), 0.6, 1.35);
      u.pitch = clamp(P.pitch + M.pitch + (q ? 0.03 : 0) + (ex ? 0.02 : 0) + jitter(), 0.8, 1.4);

      if (voice) u.voice = voice;
      if (track) {
        track({ char: part.at });
        u.onboundary = (e) => { if (this._token === token && e.name !== 'sentence') track({ char: part.at + (e.charIndex || 0) }); };
      }

      u.onend = () => {
        if (this._token !== token) return;
        setTimeout(next, q || ex ? 320 : 230);
      };
      u.onerror = () => {
        if (this._token !== token) return;
        setTimeout(next, 120);
      };

      this.speaking = true;
      window.speechSynthesis.speak(u);
    };

    next();
  },

  stop() {
    if (currentAudio) {
      try { currentAudio.pause(); } catch { /* noop */ }
      currentAudio = null;
    }
    this._token += 1;
    if (!this.supported) return;
    window.speechSynthesis.cancel();
    this.speaking = false;
  },
};

/* ----------------------------- SFX ----------------------------- */
let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, when = 0) {
  if (store.state.settings.muted) return;
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  o.connect(g);
  g.connect(c.destination);
  const t = c.currentTime + when;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  tap() { tone(520, 0.08, 'triangle', 0.05); },
  pop() { tone(660, 0.1, 'sine', 0.05); },
  page() { tone(420, 0.09, 'sine', 0.04); tone(560, 0.09, 'sine', 0.035, 0.06); },
  chime() {
    tone(660, 0.16, 'sine', 0.05);
    tone(880, 0.2, 'sine', 0.045, 0.1);
    tone(1100, 0.24, 'sine', 0.04, 0.2);
  },
  soft() { tone(330, 0.18, 'sine', 0.04); },
};
