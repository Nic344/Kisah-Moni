import { cp, mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const project = path.dirname(fileURLToPath(import.meta.url));
const source = path.resolve(project, '../Kisah-Moni-Source/kisah-moni');
const destination = path.join(project, 'www');
const staging = await mkdtemp(path.join(project, '.www-'));
const files = [
  'index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js',
  'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png',
  'assets/characters', 'assets/scenes', 'assets/fonts',
  'assets/audio/manifest.json', 'assets/audio/boy', 'assets/audio/girl', 'assets/audio/adult',
];

try {
  for (const file of files) {
    const target = path.join(staging, file);
    await mkdir(path.dirname(target), { recursive: true });
    await cp(path.join(source, file), target, { recursive: true });
  }
  await rm(destination, { recursive: true, force: true });
  await rename(staging, destination);
} finally {
  await rm(staging, { recursive: true, force: true });
}
