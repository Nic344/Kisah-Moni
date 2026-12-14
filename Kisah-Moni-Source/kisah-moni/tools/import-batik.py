#!/usr/bin/env python3
"""Impor latar batik awan (mega mendung) buatan tim, lalu warnanya diredam.

Pakai:
    python tools/import-batik.py <Batik_..._iPhone.png> <Batik_..._iPad.png> [kekuatan]

Hasil:
    assets/scenes/tall/batik-cloud.webp  (720x1560, untuk HP tegak)
    assets/scenes/wide/batik-cloud.webp  (1400x1050, untuk iPad dan HP lanskap)

Peredaman warna (supaya tidak terlalu kuning terang):
    1. saturasi dikurangi (SAT)
    2. dicampur dengan warna kertas aplikasi #F8EEDF (MIX)
    3. kontras motif sedikit dikecilkan (CONTRAST)
Angka ada di bawah; ubah lalu jalankan ulang.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SAT = 0.62        # 1 = asli, 0 = abu-abu
MIX = 0.32        # porsi warna kertas yang dicampurkan
CONTRAST = 0.85   # 1 = asli
PAPER = np.array([248, 238, 223], dtype=float)


def mute(img):
    a = np.asarray(img.convert('RGB')).astype(float)
    lum = (a * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    a = lum + (a - lum) * SAT                       # kurangi saturasi
    mean = a.reshape(-1, 3).mean(0)
    a = mean + (a - mean) * CONTRAST                # kurangi kontras
    a = a * (1 - MIX) + PAPER * MIX                 # campur dengan warna kertas
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGB')


def save(img, size, shape):
    out = ROOT / 'assets' / 'scenes' / shape / 'batik-cloud.webp'
    out.parent.mkdir(parents=True, exist_ok=True)
    mute(img).resize(size, Image.LANCZOS).save(out, 'WEBP', quality=78, method=6)
    print(f'  {out.relative_to(ROOT)}  {out.stat().st_size // 1024} KB')
    return f'{shape}/batik-cloud.webp'


def main():
    global MIX
    tall_src, wide_src = sys.argv[1], sys.argv[2]
    if len(sys.argv) > 3:
        MIX = float(sys.argv[3])
    names = [save(Image.open(tall_src), (720, 1560), 'tall'), save(Image.open(wide_src), (1400, 1050), 'wide')]
    files_json = ROOT / 'assets' / 'scenes' / 'files.json'
    files = json.loads(files_json.read_text())
    files_json.write_text(json.dumps(sorted(set(files) | set(names)), indent=2) + '\n')


if __name__ == '__main__':
    main()
