#!/usr/bin/env node
/* ============================================================
   Generate narasi MP3 untuk Kisah Moni (build step, bukan runtime).
   Semua teks diambil dari js/data/story.js — tidak ada data anak
   yang dikirim ke layanan mana pun.

   Pakai:
     1. Buat voice "anak laki-laki Indonesia 8–10 tahun" di
        ElevenLabs (Voice Design) memakai docs/voice-brief.md.
     2. Salin Voice ID.
     3. PowerShell:
          $env:ELEVENLABS_API_KEY="sk_..."
          $env:ELEVENLABS_VOICE_ID="xxxxxxxx"
          node tools/generate-narration.mjs
     4. Opsional: --force (timpa file lama), --only=p1,q1

   Hasil: assets/audio/p1.mp3 … p17.mp3, q1–q3, dll.
   Aplikasi otomatis memakai file ini, fallback ke TTS bila tidak ada.
   ============================================================ */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PAGES, CHOICES, CHECKIN, KATA_BARU, PANTUN, CULTURE_FACT,
} from '../js/data/story.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'assets', 'audio');

const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID;

const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const onlyArg = args.find((a) => a.startsWith('--only='));
const ONLY = onlyArg ? new Set(onlyArg.slice(7).split(',').map((s) => s.trim())) : null;

const clean = (t) => String(t).replace(/\*/g, '').replace(/\s+/g, ' ').trim();

const ITEMS = [];

PAGES.forEach((p) => {
  if (p.text) ITEMS.push({ key: `p${p.n}`, text: clean(p.text) });
});

CHECKIN.forEach((q, i) => ITEMS.push({ key: `q${i + 1}`, text: clean(q.q) }));

ITEMS.push(
  { key: 'feel', text: 'Sekarang, bagaimana perasaanmu setelah cerita ini?' },
  { key: 'trusted', text: 'Kalau kamu sedih atau takut, siapa yang bisa kamu ceritakan?' },
  { key: 'sticker', text: 'Kamu hebat! Kamu sudah menyelesaikan cerita Moni.' },
  { key: 'locked', text: 'Minta Bunda atau Ayah membuka cerita ini bersamamu ya!' },
  { key: 'kultur', text: clean(CULTURE_FACT.text) },
  { key: 'pantun', text: clean(PANTUN.join('. ')) },
);

Object.entries(KATA_BARU).forEach(([word, k]) => {
  ITEMS.push({ key: `kata-${word}`, text: `${k.word}. ${k.def}` });
});

Object.entries(CHOICES).forEach(([id, c]) => {
  ITEMS.push({ key: `choice-${id}`, text: clean(c.q) });
  ITEMS.push({ key: `tip-${id}`, text: clean(`${c.tip} ${c.realTip}`) });
});

const todo = ONLY ? ITEMS.filter((i) => ONLY.has(i.key)) : ITEMS;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function synth(item) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: item.text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.8,
        style: 0.35,
        use_speaker_boost: true,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  if (!API_KEY || !VOICE_ID) {
    console.error(`
Butuh environment variable:
  ELEVENLABS_API_KEY   (kunci API)
  ELEVENLABS_VOICE_ID  (voice anak laki-laki yang sudah dibuat)

Contoh PowerShell:
  $env:ELEVENLABS_API_KEY="sk_..."
  $env:ELEVENLABS_VOICE_ID="abc123"
  node tools/generate-narration.mjs
`);
    process.exit(1);
  }

  await fs.mkdir(OUT_DIR, { recursive: true });

  let made = 0;
  let skipped = 0;

  for (const [i, item] of todo.entries()) {
    const file = path.join(OUT_DIR, `${item.key}.mp3`);

    if (!FORCE) {
      try {
        await fs.access(file);
        skipped += 1;
        console.log(`[${i + 1}/${todo.length}] lewati ${item.key}.mp3 (sudah ada)`);
        continue;
      } catch { /* belum ada */ }
    }

    process.stdout.write(`[${i + 1}/${todo.length}] ${item.key}.mp3 … `);
    try {
      const buf = await synth(item);
      await fs.writeFile(file, buf);
      made += 1;
      console.log(`${(buf.length / 1024).toFixed(0)} KB`);
    } catch (e) {
      console.log('GAGAL');
      console.error(`   ${e.message}`);
    }
    await sleep(350);
  }

  console.log(`\nSelesai. ${made} dibuat, ${skipped} dilewati.`);
  console.log(`Lokasi: ${OUT_DIR}`);
}

main();
