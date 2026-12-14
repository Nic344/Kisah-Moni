#!/usr/bin/env python3
"""Generate the "Perempuan ramah" narration with Google Translate TTS.

Female voice only. The male profiles are intentionally locked:
  assets/audio/boy/    -> Edge TTS id-ID-ArdiNeural (do not touch)
  assets/audio/adult/  -> Edge TTS id-ID-ArdiNeural (do not touch)

Output:
  assets/audio/girl/<key>.mp3 -> Google Translate TTS, Bahasa Indonesia (female)

The voice is a prototype asset. It is not an official Google TTS license and
must be replaced with a licensed voice actor recording before commercial
release. See assets/audio/README.md and docs/voice-brief.md.

Usage:
  python tools/generate-girl-gtts.py
  python tools/generate-girl-gtts.py --force
  python tools/generate-girl-gtts.py --only p1 --only sample
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

try:
    from gtts import gTTS
except ImportError:
    sys.exit("gTTS belum terpasang. Jalankan: python -m pip install --user gTTS")

ROOT = Path(__file__).resolve().parent.parent
TEXTS = ROOT / "tools" / "narration-texts.json"
AUDIO = ROOT / "assets" / "audio"
DEFAULT_OUT = AUDIO / "girl"

# Keep this in sync with the app. The male profiles are deliberately absent.
GIRL_PROFILE = {
    "engine": "gtts",
    "voice": "Google Translate TTS id-ID (female)",
    "rate": "normal",
    "pitch": "+0Hz",
    "label": "Perempuan ramah",
    "source": "https://translate.google.com/translate_tts?tl=id",
    "note": "Suara sintetis prototipe; bukan lisensi komersial.",
}


def clean_text(text: str) -> str:
    """Tidy punctuation that sounds wrong when read aloud."""
    text = str(text)
    text = text.replace("*", "")
    text = text.replace("\u2018", "'").replace("\u2019", "'")
    text = text.replace("\u201c", '"').replace("\u201d", '"')
    text = text.replace(", .", ",").replace(",.", ",")
    text = text.replace("..", ".")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def find_ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        sys.exit(
            "ffmpeg tidak ditemukan. Pasang ffmpeg di PATH atau jalankan: "
            "python -m pip install --user imageio-ffmpeg"
        )


def make_mp3(ffmpeg: str, source: Path, target: Path) -> None:
    """Re-encode to a consistent mono MP3.

    Level is left close to the source (about -20 LUFS) so switching between
    the male and female profiles does not jump in volume.
    """
    tmp = target.with_suffix(".tmp.mp3")
    cmd = [
        ffmpeg,
        "-y",
        "-v",
        "error",
        "-i",
        str(source),
        "-ac",
        "1",
        "-ar",
        "24000",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "64k",
        "-metadata",
        "artist=Kisah Moni",
        "-metadata",
        "album=Kisah Moni - narasi prototipe",
        "-metadata",
        "comment=Google Translate TTS id-ID; ganti sebelum rilis komersial",
        str(tmp),
    ]
    subprocess.run(cmd, check=True)
    if not tmp.exists() or tmp.stat().st_size < 1000:
        raise RuntimeError("file MP3 kosong/terlalu kecil")
    os.replace(tmp, target)
    try:
        source.unlink()
    except OSError:
        pass


def generate_one(ffmpeg: str, item: dict, out_dir: Path, force: bool) -> bool:
    key = item["key"]
    text = clean_text(item["text"])
    target = out_dir / f"{key}.mp3"

    if target.exists() and target.stat().st_size > 1000 and not force:
        print(f"lewati {key} (sudah ada)")
        return False

    if not text:
        raise ValueError(f"{key}: teks kosong")

    out_dir.mkdir(parents=True, exist_ok=True)
    last_error = None

    for attempt in range(1, 6):
        tmp_mp3 = out_dir / f".{key}.gtts.tmp.mp3"
        try:
            gTTS(text=text, lang="id", slow=False).save(str(tmp_mp3))
            make_mp3(ffmpeg, tmp_mp3, target)
            print(f"ok {key} ({target.stat().st_size / 1024:.0f} KB)")
            return True
        except Exception as exc:  # noqa: BLE001 - network/TTS errors vary
            last_error = exc
            try:
                tmp_mp3.unlink(missing_ok=True)
            except OSError:
                pass
            if attempt < 5:
                wait = attempt * 2
                print(f"ulang {key} dalam {wait}s ({exc})", file=sys.stderr)
                time.sleep(wait)

    raise RuntimeError(f"{key}: gagal setelah 5 percobaan: {last_error}")


def update_manifest(items: list[dict]) -> None:
    manifest_path = AUDIO / "manifest.json"
    manifest = {}
    if manifest_path.exists():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    manifest["generator"] = "campuran: Edge TTS (boy/adult) + Google Translate TTS (girl)"
    manifest["note"] = (
        "Suara sintetis untuk prototipe. Profil perempuan memakai Google Translate TTS; "
        "profil laki-laki tetap Edge TTS dan tidak diubah. Ganti semua dengan rekaman "
        "berlisensi sebelum rilis komersial."
    )
    manifest.setdefault("profiles", {})["girl"] = GIRL_PROFILE
    manifest.setdefault("files", {})["girl"] = {
        item["key"]: f"assets/audio/girl/{item['key']}.mp3" for item in items
    }
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Buat narasi perempuan dengan Google Translate TTS.")
    parser.add_argument("--force", action="store_true", help="timpa file girl yang sudah ada")
    parser.add_argument(
        "--only",
        action="append",
        default=[],
        metavar="KEY",
        help="hanya buat key tertentu (boleh diulang)",
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=DEFAULT_OUT,
        help="folder keluaran (default: assets/audio/girl)",
    )
    args = parser.parse_args()

    ffmpeg = find_ffmpeg()
    items = json.loads(TEXTS.read_text(encoding="utf-8"))
    if args.only:
        wanted = set(args.only)
        items = [item for item in items if item["key"] in wanted]
        missing = wanted - {item["key"] for item in items}
        if missing:
            sys.exit(f"key tidak ditemukan: {', '.join(sorted(missing))}")

    out_dir = args.out_dir.resolve()
    print(f"Sumber teks : {TEXTS}")
    print(f"Keluaran    : {out_dir}")
    print(f"Jumlah      : {len(items)} file")
    print("Profil      : girl -> Google Translate TTS (female)")
    print("Catatan     : boy/ dan adult/ TIDAK disentuh.\n")

    started = time.time()
    made = 0
    for index, item in enumerate(items, 1):
        print(f"[{index}/{len(items)}] {item['key']}", flush=True)
        if generate_one(ffmpeg, item, out_dir, args.force):
            made += 1
        # Small pause between requests; Google Translate TTS rate-limits bursts.
        if index < len(items):
            time.sleep(0.6)

    if out_dir == DEFAULT_OUT.resolve():
        update_manifest(json.loads(TEXTS.read_text(encoding="utf-8")))
        print("manifest.json diperbarui (hanya entri girl).")

    print(f"\nSelesai dalam {time.time() - started:.1f}s. {made} file dibuat/ditimpa.")


if __name__ == "__main__":
    main()
