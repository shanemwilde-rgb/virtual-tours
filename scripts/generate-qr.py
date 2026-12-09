#!/usr/bin/env python3
"""Write print-ready QR codes for every branded tour page.

Each code points at https://shanemwilde-rgb.github.io/virtual-tours/<slug>/
and is saved as qr/<slug>.png and qr/<slug>.svg.

The PNG is at least 1,200 pixels square, error correction H, black on white,
with a four-module quiet zone. Requires segno:

    python3 -m pip install segno
    python3 scripts/generate-qr.py
"""

import math
import sys
from pathlib import Path

try:
    import segno
except ImportError:
    sys.exit("segno is required. Install it with: python3 -m pip install segno")

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "qr"
BASE = "https://shanemwilde-rgb.github.io/virtual-tours"
MIN_PX = 1200
BORDER = 4


def branded_slugs():
    slugs = []
    for folder in sorted(ROOT.iterdir()):
        if not folder.is_dir():
            continue
        if (folder / "config.js").is_file() and (folder / "index.html").is_file():
            slugs.append(folder.name)
    return slugs


def write_code(slug):
    url = f"{BASE}/{slug}/"
    code = segno.make(url, error="h", micro=False)
    modules = code.symbol_size(scale=1, border=BORDER)[0]
    scale = max(1, math.ceil(MIN_PX / modules))
    png_path = OUT / f"{slug}.png"
    svg_path = OUT / f"{slug}.svg"
    code.save(
        png_path,
        scale=scale,
        border=BORDER,
        dark="#000000",
        light="#ffffff",
    )
    code.save(
        svg_path,
        scale=scale,
        border=BORDER,
        dark="#000000",
        light="#ffffff",
        xmldecl=True,
        svgns=True,
    )
    return url, png_path, scale, modules * scale


def main():
    slugs = branded_slugs()
    if not slugs:
        sys.exit("No branded listings found.")
    OUT.mkdir(exist_ok=True)
    for slug in slugs:
        url, png_path, scale, pixels = write_code(slug)
        print(f"{slug}\t{pixels}px\tscale {scale}\t{url}")


if __name__ == "__main__":
    main()
