#!/usr/bin/env node
/* ============================================================
   Build satu file HTML mandiri (bisa dibuka lewat file://).
   - Membundel semua ES Module jadi satu <script> klasik
   - Menyalin CSS ke dalam <style>
   - Menyisipkan audio Bahasa Indonesia sebagai data URI
   - Hasil: ../Kisah-Moni.html

   Pakai: node tools/build-standalone.mjs
   ============================================================ */

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = path.join(ROOT, '.build');
const OUT = path.resolve(ROOT, '..', 'Kisah-Moni.html');

async function main() {
  await fs.mkdir(TMP, { recursive: true });

  const bundlePath = path.join(TMP, 'app.bundle.js');

  console.log('1/5 Bundling JS…');
  if (process.env.ESBUILD_BINARY_PATH) {
    execFileSync(process.env.ESBUILD_BINARY_PATH, [
      path.join(ROOT, 'js', 'app.js'), '--bundle', '--minify', '--format=iife',
      '--target=es2019', `--outfile=${bundlePath}`,
    ], { stdio: 'inherit' });
  } else {
    execSync(
    `npx --yes esbuild@0.24.0 "${path.join(ROOT, 'js', 'app.js')}" --bundle --minify --format=iife --target=es2019 --outfile="${bundlePath}"`,
    { stdio: 'inherit', shell: true },
    );
  }

  console.log('2/5 Membaca aset…');
  const [html, tokens, appCss, forestCss, parentCss, storyCss, layoutCss, js] = await Promise.all([
    fs.readFile(path.join(ROOT, 'index.html'), 'utf8'),
    fs.readFile(path.join(ROOT, 'css', 'tokens.css'), 'utf8'),
    fs.readFile(path.join(ROOT, 'css', 'app.css'), 'utf8'),
    fs.readFile(path.join(ROOT, 'css', 'forest.css'), 'utf8'),
    fs.readFile(path.join(ROOT, 'css', 'parents.css'), 'utf8'),
    fs.readFile(path.join(ROOT, 'css', 'story.css'), 'utf8'),
    fs.readFile(path.join(ROOT, 'css', 'layout.css'), 'utf8'),
    fs.readFile(bundlePath, 'utf8'),
  ]);

  /* Font lokal sebagai data URI, jadi tampilan sama walau tanpa internet */
  let fontsCss = await fs.readFile(path.join(ROOT, 'css', 'fonts.css'), 'utf8');
  for (const m of [...fontsCss.matchAll(/url\('\.\.\/(assets\/fonts\/[^']+\.woff2)'\)/g)]) {
    const data = await fs.readFile(path.join(ROOT, m[1]));
    fontsCss = fontsCss.replace(m[0], `url(data:font/woff2;base64,${data.toString('base64')})`);
  }

  console.log('3/5 Menyisipkan audio…');
  const audioMap = {};
  let audioBytes = 0;
  for (const profile of ['boy', 'girl', 'adult']) {
    const dir = path.join(ROOT, 'assets', 'audio', profile);
    let names = [];
    try {
      names = (await fs.readdir(dir)).filter((name) => name.endsWith('.mp3')).sort();
    } catch {
      continue;
    }
    for (const name of names) {
      const filePath = path.join(dir, name);
      const data = await fs.readFile(filePath);
      audioBytes += data.length;
      audioMap[`assets/audio/${profile}/${name}`] = `data:audio/mpeg;base64,${data.toString('base64')}`;
    }
  }
  if (!Object.keys(audioMap).length) {
    console.warn('    (tidak ada file audio; standalone akan memakai TTS perangkat)');
  }

  console.log('4/5 Menyusun HTML…');

  async function imageMap(group) {
    const dir = 'assets/' + group + '/';
    const names = JSON.parse(await fs.readFile(path.join(ROOT, dir, 'files.json'), 'utf8'));
    const entries = await Promise.all(names.map(async (name) => {
      const data = await fs.readFile(path.join(ROOT, dir, name));
      return [dir + name, 'data:image/webp;base64,' + data.toString('base64')];
    }));
    return Object.fromEntries(entries);
  }
  const [characterMap, sceneMap] = await Promise.all([imageMap('characters'), imageMap('scenes')]);

  let out = html
    // buang link eksternal yang tidak perlu saat file://
    .replace(/<link rel="manifest"[^>]*>\s*/i, '')
    .replace(/<link rel="icon"[^>]*>\s*/i, '')
    .replace(/<link rel="apple-touch-icon"[^>]*>\s*/i, '')
    // ganti dua stylesheet dengan satu <style>
    .replace(/<link rel="stylesheet" href="css\/fonts.css"\s*\/?>\s*/i, '')
    .replace(/<link rel="stylesheet" href="css\/tokens.css"\s*\/?>\s*/i, '')
    .replace(/<link rel="stylesheet" href="css\/app.css"\s*\/?>\s*/i, '')
    .replace(/<link rel="stylesheet" href="css\/forest.css"\s*\/?>\s*/i, '')
    .replace(/<link rel="stylesheet" href="css\/parents.css"\s*\/?>\s*/i, '')
    .replace(/<link rel="stylesheet" href="css\/story.css"\s*\/?>\s*/i, '')
    .replace(/<link rel="stylesheet" href="css\/layout.css"\s*\/?>\s*/i, () => `<style>\n${fontsCss}\n${tokens}\n${appCss}\n${forestCss}\n${parentCss}\n${storyCss}\n${layoutCss}\n</style>`)
    // ganti module script dengan peta audio + bundle klasik
    .replace(/<script type="module" src="js\/app.js"><\/script>/i, () => `<script>window.__KISAH_AUDIO__=${JSON.stringify(audioMap)};window.__KISAH_CHARACTERS__=${JSON.stringify(characterMap)};window.__KISAH_SCENES__=${JSON.stringify(sceneMap)};</script>\n<script>\n${js.replace(/<\/script>/gi, '<\\/script>')}\n</script>`);

  // tanda versi di <title>
  out = out.replace('<title>', '<!-- standalone build -->\n  <title>');

  await fs.writeFile(OUT, out, 'utf8');

  const stat = await fs.stat(OUT);
  const audioMb = audioBytes / 1024 / 1024;
  const totalMb = stat.size / 1024 / 1024;
  console.log(`5/5 Selesai: ${OUT}`);
  console.log(`    ${totalMb.toFixed(1)} MB total (${audioMb.toFixed(1)} MB audio), satu file, tanpa server.`);

  await fs.rm(TMP, { recursive: true, force: true });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
