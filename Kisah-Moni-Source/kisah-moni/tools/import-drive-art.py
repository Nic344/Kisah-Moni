#!/usr/bin/env python3
"""Impor gambar dari Google Drive "Kisah Moni" ke assets/ sebagai WebP.

Pakai:
    python tools/import-drive-art.py <folder-drive>

<folder-drive> berisi subfolder:
    iPhone/   latar potret 1290x2796   -> assets/scenes/tall/<nama>.webp
    iPad/     latar lanskap 2732x2048  -> assets/scenes/wide/<nama>.webp
    Elements/ keluarga monyet + wajah Moni -> assets/characters/
    Moni/     Moni_Sleeping_Alone.png  -> assets/characters/moni-sleep*.webp
              Moni.png (Prototype Characters, berdiri diam) -> moni-stand*.webp

Butuh: pip install pillow numpy
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1] if len(sys.argv) > 1 else 'drive')

SCENES = {
    'Gathering_Tree_Day': 'gathering-tree-day',
    'Gathering_Tree_Sunset': 'gathering-tree-sunset',
    'Moni_Nest_Night': 'moni-nest-night',
    'Forest_Edge_Path_Morning': 'forest-edge-path-morning',
    'Pak_Kura_Place_and_Pool_Day': 'pak-kura-place-and-pool-day',
    'Pak_Kura_Pool_Closeup_Day': 'pak-kura-pool-closeup-day',
    'Forest_Clearing_Sunny': 'forest-clearing-sunny',
    'Forest_Clearing_Storm': 'forest-clearing-storm',
    'Forest_Clearing_After_Storm': 'forest-clearing-after-storm',
    'Cave_Interior_iPhone': 'cave-interior',
    'Cave_Interior_iPad': 'cave-interior',
}

ELEMENTS = {
    'Monkey_Mother': 'monkey-mother',
    'Monkey_Father': 'monkey-father',
    'Monkey_Teacher': 'monkey-teacher',
    'Monkey_Grandmother': 'monkey-grandmother',
    'Monkey_Grandfather': 'monkey-grandfather',
    'Moni_Face_Happy': 'moni-face-happy',
    'Moni_Face_Sad': 'moni-face-sad',
    'Moni_Face_Scared': 'moni-face-scared',
    'Moni_Face_Mad': 'moni-face-mad',
}

# Warna bulu Moni: rata-rata bulu gelap di gambar asli lalu target tiap pilihan.
# Angka ini diukur dari varian -coklat dan -kelabu yang sudah ada di assets.
FUR_BASE = np.array([71, 57, 47], dtype=float)
FUR_TONES = {'coklat': np.array([123, 81, 55], dtype=float), 'kelabu': np.array([93, 102, 108], dtype=float)}


def crop_alpha(img, pad=8):
    a = np.array(img.getchannel('A'))
    ys, xs = np.where(a > 8)
    if not len(xs):
        return img
    box = (max(0, xs.min() - pad), max(0, ys.min() - pad), min(img.width, xs.max() + pad + 1), min(img.height, ys.max() + pad + 1))
    return img.crop(box)


def fit(img, longest):
    scale = longest / max(img.size)
    if scale >= 1:
        return img
    return img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)


def recolor(img, tone):
    arr = np.array(img).astype(float)
    rgb = arr[..., :3]
    lum = rgb.mean(-1, keepdims=True)
    w = np.clip((150 - lum) / 60, 0, 1)  # hanya bulu gelap, wajah krem tidak berubah
    tinted = np.clip(rgb * (FUR_TONES[tone] / FUR_BASE), 0, 255)
    arr[..., :3] = rgb * (1 - w) + tinted * w
    return Image.fromarray(arr.astype(np.uint8), 'RGBA')


def save(img, path, quality=82):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, 'WEBP', quality=quality, method=6)
    print(f'  {path.relative_to(ROOT)}  {img.width}x{img.height}  {path.stat().st_size // 1024} KB')


def scenes(folder, out_dir, size):
    names = []
    for f in sorted((SRC / folder).glob('*.png')):
        name = SCENES.get(f.stem)
        if not name:
            print('  (lewati)', f.name)
            continue
        img = Image.open(f).convert('RGB').resize(size, Image.LANCZOS)
        save(img, ROOT / 'assets' / 'scenes' / out_dir / f'{name}.webp', 80)
        names.append(f'{out_dir}/{name}.webp')
    return names


def main():
    print('Latar potret (HP):')
    scene_files = scenes('iPhone', 'tall', (720, 1560))
    print('Latar lanskap (iPad):')
    scene_files += scenes('iPad', 'wide', (1400, 1050))
    # Latar batik (tools/import-batik.py) tetap disimpan
    old = json.loads((ROOT / 'assets' / 'scenes' / 'files.json').read_text())
    scene_files += [f for f in old if 'batik' in f]
    (ROOT / 'assets' / 'scenes' / 'files.json').write_text(json.dumps(sorted(set(scene_files)), indent=2) + '\n')

    char_dir = ROOT / 'assets' / 'characters'
    added = []
    print('Elemen:')
    for f in sorted((SRC / 'Elements').glob('*.png')):
        name = ELEMENTS.get(f.stem)
        if not name:
            continue
        img = fit(crop_alpha(Image.open(f).convert('RGBA')), 420)
        save(img, char_dir / f'{name}.webp')
        added.append(f'{name}.webp')

    print('Moni berdiri diam (pilihan warna, avatar):')
    stand_src = SRC / 'Moni' / 'Moni.png'
    if not stand_src.exists():
        stand_src = SRC / 'Prototype Characters' / 'Moni.png'
    stand = fit(crop_alpha(Image.open(stand_src).convert('RGBA')), 512)
    save(stand, char_dir / 'moni-stand.webp')
    added.append('moni-stand.webp')
    for tone in FUR_TONES:
        save(recolor(stand, tone), char_dir / f'moni-stand-{tone}.webp')
        added.append(f'moni-stand-{tone}.webp')

    print('Moni tidur:')
    sleep = fit(crop_alpha(Image.open(SRC / 'Moni' / 'Moni_Sleeping_Alone.png').convert('RGBA')), 640)
    save(sleep, char_dir / 'moni-sleep.webp')
    added.append('moni-sleep.webp')
    for tone in FUR_TONES:
        save(recolor(sleep, tone), char_dir / f'moni-sleep-{tone}.webp')
        added.append(f'moni-sleep-{tone}.webp')

    files = json.loads((char_dir / 'files.json').read_text())
    files = sorted(set(files) | set(added))
    (char_dir / 'files.json').write_text(json.dumps(files, indent=2) + '\n')


if __name__ == '__main__':
    main()
