#!/usr/bin/env node
/* ============================================================
   Ekspor semua teks narasi ke tools/narration-texts.json.
   Sumber kebenaran tetap js/data/story.js.

   Pakai: node tools/export-narration.mjs
   ============================================================ */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PAGES,
  PANTUN,
  CHOICES,
  KATA_BARU,
  CULTURE_FACT,
  CHECKIN,
} from '../js/data/story.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tools', 'narration-texts.json');

const clean = (text) => String(text)
  .replace(/\*/g, '')
  .replace(/[“”]/g, '"')
  .replace(/\s+/g, ' ')
  .trim();

const items = [];
const seen = new Set();
const add = (key, text) => {
  const value = clean(text);
  /* Halaman pilihan tidak punya teks narasi halaman; suaranya
     memakai choice-c1 / choice-c2. */
  if (!value) return;
  if (seen.has(key)) throw new Error(`Kunci narasi ganda: ${key}`);
  seen.add(key);
  items.push({ key, text: value });
};

PAGES.forEach((p) => add(`p${p.n}`, p.text));
add('pantun', PANTUN.join('. '));

Object.entries(CHOICES).forEach(([id, c]) => {
  add(`choice-${id}`, c.q);
  add(`tip-${id}`, c.realTip ? `${c.tip} ${c.realTip}` : c.tip);
});

Object.entries(KATA_BARU).forEach(([id, k]) => {
  add(`kata-${id}`, `${k.word}. ${k.def}`);
});

CHECKIN.forEach((q, i) => {
  add(`q${i + 1}`, q.q);
  add(`q${i + 1}-right`, q.onRight);
});
add('quiz-retry', CHECKIN[0].onWrong);

add('kultur', CULTURE_FACT.text);
add('feel', 'Bagaimana perasaanmu sekarang?');
add('feel-thanks', 'Terima kasih sudah cerita, ya!');
add('trusted', 'Kalau kamu sedih atau takut, siapa yang bisa kamu ceritakan?');
add('sticker', 'Kamu hebat! Kamu sudah menyelesaikan cerita Moni.');
add('locked', 'Minta Bunda atau Ayah membuka cerita ini bersamamu ya!');
add('home', 'Sampurasun! Mau mendengarkan cerita Moni?');
add('who', 'Siapa yang memakai HP ini? Pilih orang tua atau anak.');
add('sample', 'Halo! Namaku Moni. Ayo dengarkan ceritaku!');
add('plus-active', 'Moni Plus sudah aktif. Terima kasih!');
add('report', 'Laporan bulanan siap diunduh.');

await fs.writeFile(OUT, `${JSON.stringify(items, null, 2)}\n`, 'utf8');
console.log(`${items.length} teks narasi → ${path.relative(ROOT, OUT)}`);
