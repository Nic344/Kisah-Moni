#!/usr/bin/env python3
"""Generate Indonesian narration files with Edge TTS.

Sumber teks: tools/narration-texts.json (dibuat oleh
tools/export-narration.mjs).

Output:
  assets/audio/boy/<key>.mp3    -> id-ID-ArdiNeural
  assets/audio/girl/<key>.mp3   -> id-ID-GadisNeural
  assets/audio/adult/<key>.mp3  -> id-ID-ArdiNeural (lebih lambat)

Catatan: ini aset suara sintetis untuk prototipe. Sebelum rilis
komersial, ganti dengan rekaman voice actor berlisensi.

Pakai:
  python tools/generate-narration.py
  python tools/generate-narration.py --force
  python tools/generate-narration.py --profile girl
"""

import argparse
import asyncio
import json
import os
import sys
import time
from pathlib import Path

try:
    import edge_tts
except ImportError:
    sys.exit("edge-tts belum terpasang. Jalankan: python -m pip install --user edge-tts")

ROOT = Path(__file__).resolve().parent.parent
TEXTS = ROOT / "tools" / "narration-texts.json"
AUDIO = ROOT / "assets" / "audio"

PROFILES = {
    "boy": {
        "voice": "id-ID-ArdiNeural",
        "rate": "-8%",
        "pitch": "+0Hz",
        "label": "Laki-laki ramah",
    },
    "girl": {
        "voice": "id-ID-GadisNeural",
        "rate": "-6%",
        "pitch": "+0Hz",
        "label": "Perempuan ramah",
    },
    "adult": {
        "voice": "id-ID-ArdiNeural",
        "rate": "-12%",
        "pitch": "+0Hz",
        "label": "Narator dewasa",
    },
}

sem = asyncio.Semaphore(3)
lock = asyncio.Lock()
done = 0
total = 0
failures = []


async def generate(profile: str, item: dict, force: bool) -> None:
    global done
    cfg = PROFILES[profile]
    key = item["key"]
    text = item["text"]
    folder = AUDIO / profile
    folder.mkdir(parents=True, exist_ok=True)
    out = folder / f"{key}.mp3"

    if out.exists() and out.stat().st_size > 1000 and not force:
        async with lock:
            done += 1
        return

    tmp = folder / f".{key}.tmp.mp3"
    async with sem:
        for attempt in range(1, 5):
            try:
                communicate = edge_tts.Communicate(
                    text,
                    cfg["voice"],
                    rate=cfg["rate"],
                    pitch=cfg["pitch"],
                )
                await communicate.save(str(tmp))
                if tmp.stat().st_size < 1000:
                    raise RuntimeError("file audio kosong/terlalu kecil")
                os.replace(tmp, out)
                async with lock:
                    done += 1
                    print(
                        f"[{done}/{total}] {profile}/{key}.mp3 "
                        f"({out.stat().st_size / 1024:.0f} KB)",
                        flush=True,
                    )
                return
            except Exception as exc:  # noqa: BLE001
                if attempt == 4:
                    failures.append((profile, key, str(exc)))
                    print(f"GAGAL {profile}/{key}: {exc}", file=sys.stderr, flush=True)
                else:
                    wait = attempt * 2
                    print(
                        f"Ulang {profile}/{key} dalam {wait}s ({exc})",
                        file=sys.stderr,
                        flush=True,
                    )
                    await asyncio.sleep(wait)
        try:
            tmp.unlink(missing_ok=True)
        except OSError:
            pass


async def main() -> None:
    global total
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="timpa file yang sudah ada")
    parser.add_argument("--profile", choices=list(PROFILES), help="hanya satu profil")
    args = parser.parse_args()

    items = json.loads(TEXTS.read_text(encoding="utf-8"))
    profiles = [args.profile] if args.profile else list(PROFILES)
    total = len(items) * len(profiles)

    started = time.time()
    tasks = [generate(profile, item, args.force) for profile in profiles for item in items]
    await asyncio.gather(*tasks)

    manifest = {
        "generator": "edge-tts",
        "note": "Suara sintetis untuk prototipe; ganti dengan rekaman berlisensi sebelum rilis.",
        "profiles": PROFILES,
        "files": {
            profile: {item["key"]: f"assets/audio/{profile}/{item['key']}.mp3" for item in items}
            for profile in profiles
        },
    }
    (AUDIO / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(f"\nSelesai dalam {time.time() - started:.1f}s. {done}/{total} file siap.")
    if failures:
        print(f"{len(failures)} gagal:", file=sys.stderr)
        for profile, key, exc in failures:
            print(f"  - {profile}/{key}: {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
