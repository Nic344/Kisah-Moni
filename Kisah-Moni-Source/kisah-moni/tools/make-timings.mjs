#!/usr/bin/env node
/* ============================================================
   Membuat waktu mulai tiap kata untuk sorotan teks (karaoke).
   - Membaca naskah dari js/data/story.js
   - Mencari jeda di tiap MP3 (ffmpeg silencedetect)
   - Mencocokkan jeda dengan tanda baca (, . ! ? ;)
   - Membagi waktu di dalam frasa menurut panjang kata
   Hasil: js/data/timings.js

   Pakai: node tools/make-timings.mjs
   Butuh ffmpeg di PATH. Jalankan ulang setiap kali audio diganti.
   ============================================================ */

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { PAGES, CHOICES } = await import(pathToFileURL(path.join(ROOT, 'js', 'data', 'story.js')).href);

/* Sama persis dengan pemotong kata di layar baca (js/ui/karaoke.js) */
export const wordsOf = (text) => String(text).replace(/\*/g, '').trim().split(/\s+/);

function duration(file) {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim());
}

async function silences(file) {
  /* ffmpeg menulis log ke stderr; jalankan lewat shell agar stderr bisa dibaca */
  const out = execFileSync('sh', ['-c', `ffmpeg -hide_banner -nostats -i "${file}" -af silencedetect=noise=-35dB:d=0.12 -f null - 2>&1`], { encoding: 'utf8', maxBuffer: 8 << 20 });
  const list = [];
  let start = null;
  for (const line of out.split('\n')) {
    const s = /silence_start: ([\d.]+)/.exec(line);
    const e = /silence_end: ([\d.]+)/.exec(line);
    if (s) start = Number(s[1]);
    if (e && start != null) { list.push([start, Number(e[1])]); start = null; }
  }
  const dur = duration(file);
  if (start != null) list.push([start, dur]);
  return { list, dur };
}

function speechFrom({ list, dur }) {
  const segs = [];
  let t = 0;
  for (const [a, b] of list) {
    if (a > t + 0.02) segs.push([t, a]);
    t = Math.max(t, b);
  }
  if (dur > t + 0.02) segs.push([t, dur]);
  return segs.length ? segs : [[0, dur]];
}

/* Frasa = rangkaian kata sampai tanda baca jeda */
function phrases(words) {
  const out = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(i);
    if (/[,.!?;:]["”’)]*$/.test(w)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
}

const weight = (w) => w.replace(/[^\p{L}\p{N}]/gu, '').length + 1.2;

function timeline(words, segs) {
  const voiced = segs.reduce((s, [a, b]) => s + (b - a), 0);
  /* voiced -> waktu nyata (melompati jeda) */
  const real = (v) => {
    let acc = 0;
    for (const [a, b] of segs) {
      const len = b - a;
      if (v <= acc + len) return a + (v - acc);
      acc += len;
    }
    return segs[segs.length - 1][1];
  };
  const gaps = [];
  let acc = 0;
  segs.forEach(([a, b], i) => { acc += b - a; if (i < segs.length - 1) gaps.push({ v: acc, end: segs[i + 1][0] }); });

  const W = words.map(weight);
  const total = W.reduce((s, x) => s + x, 0);
  const ph = phrases(words);

  /* posisi suara yang diharapkan untuk tiap batas frasa */
  const bounds = [];
  let c = 0;
  ph.forEach((p, k) => {
    p.forEach((i) => { c += W[i]; });
    if (k < ph.length - 1) bounds.push({ word: p[p.length - 1] + 1, v: (c / total) * voiced });
  });

  /* cocokkan batas dengan jeda terdekat (berurutan, tidak dipakai dua kali) */
  const anchors = [{ word: 0, v: 0 }];
  let gi = 0;
  for (const b of bounds) {
    let best = -1;
    let bestD = Infinity;
    for (let j = gi; j < gaps.length; j++) {
      const d = Math.abs(gaps[j].v - b.v);
      if (d < bestD) { bestD = d; best = j; }
    }
    const prev = anchors[anchors.length - 1].v;
    const tol = Math.max(0.35, 0.45 * (b.v - prev));
    if (best >= 0 && bestD <= tol) {
      anchors.push({ word: b.word, v: gaps[best].v, snap: gaps[best].end });
      gi = best + 1;
    }
  }
  anchors.push({ word: words.length, v: voiced });

  const starts = new Array(words.length).fill(0);
  for (let k = 0; k < anchors.length - 1; k++) {
    const A = anchors[k];
    const B = anchors[k + 1];
    const span = B.v - A.v;
    let wsum = 0;
    for (let i = A.word; i < B.word; i++) wsum += W[i];
    let run = 0;
    for (let i = A.word; i < B.word; i++) {
      const v = A.v + (wsum ? (run / wsum) * span : 0);
      starts[i] = i === A.word && A.snap != null ? A.snap : real(v);
      run += W[i];
    }
  }
  return starts.map((t) => Math.round(t * 100) / 100);
}

async function main() {
  const items = [
    ...PAGES.filter((p) => !p.choice).map((p) => ({ key: `p${p.n}`, text: p.text })),
    ...Object.entries(CHOICES).map(([k, c]) => ({ key: `choice-${k}`, text: c.q })),
  ];
  const result = {};
  for (const profile of ['boy', 'girl', 'adult']) {
    result[profile] = {};
    for (const { key, text } of items) {
      const file = path.join(ROOT, 'assets', 'audio', profile, `${key}.mp3`);
      try { await fs.access(file); } catch { continue; }
      const segs = speechFrom(await silences(file));
      result[profile][key] = timeline(wordsOf(text), segs);
    }
    console.log(profile, Object.keys(result[profile]).length, 'file');
  }
  const body = `/* Dibuat otomatis oleh tools/make-timings.mjs — jangan diedit manual.
   Waktu mulai (detik) tiap kata, urut sama dengan teks halaman. */
export const TIMINGS = ${JSON.stringify(result)};
`;
  await fs.writeFile(path.join(ROOT, 'js', 'data', 'timings.js'), body);
  console.log('Selesai: js/data/timings.js');
}

main().catch((e) => { console.error(e); process.exit(1); });
