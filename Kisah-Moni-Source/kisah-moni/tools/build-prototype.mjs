#!/usr/bin/env node
/* ============================================================
   Build prototipe dengan peta layar (panel kiri + bingkai HP/iPad).
   Jalankan setelah build-standalone:
     node tools/build-standalone.mjs
     node tools/build-prototype.mjs
   Hasil:
     ../Kisah-Moni-Prototype.html          dibuka langsung di browser
     ../Kisah-Moni-Prototype.fragment.html isi halaman tanpa <html>/<head>
                                           (untuk dipublikasikan sebagai artifact)
   ============================================================ */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.resolve(ROOT, '..', 'Kisah-Moni.html');
const OUT = path.resolve(ROOT, '..', 'Kisah-Moni-Prototype.html');
const FRAG = path.resolve(ROOT, '..', 'Kisah-Moni-Prototype.fragment.html');
const TITLE = 'Kisah Moni App Prototype';

const html = await fs.readFile(SRC, 'utf8');
const shell = await fs.readFile(path.join(ROOT, 'tools', 'prototype-shell.html'), 'utf8');

const marker = '<script>window.__KISAH_AUDIO__=';
if (!html.includes(marker)) throw new Error('Build standalone tidak dikenali. Jalankan build-standalone dulu.');
const full = html
  .replace(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`)
  .replace(marker, `${shell}\n${marker}`);
await fs.writeFile(OUT, full, 'utf8');

/* Versi tanpa kerangka dokumen: <title> paling atas, lalu <style>, isi body, dan script */
const head = /<head>([\s\S]*?)<\/head>/i.exec(full)[1];
const bodyInner = /<body>([\s\S]*)<\/body>/i.exec(full)[1];
const styles = [...head.matchAll(/<style>[\s\S]*?<\/style>/gi)].map((m) => m[0]).join('\n');
const fragment = `<title>${TITLE}</title>\n${styles}\n${bodyInner}`;
await fs.writeFile(FRAG, fragment, 'utf8');

const mb = (s) => (Buffer.byteLength(s) / 1024 / 1024).toFixed(1);
console.log(`Selesai:\n  ${OUT} (${mb(full)} MB)\n  ${FRAG} (${mb(fragment)} MB)`);
