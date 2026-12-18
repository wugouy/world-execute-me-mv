#!/usr/bin/env python3
"""Turn the raw Qwen-Image 2.1 R2E RGBA output into the cleaned, opaque cover kit.

This script records the exact post-production used for the selected R2E cover:
- inpaint small generated decorative gibberish in margin UI zones (does not touch portrait or main title)
- typeset clean, intentional ME.OS labels with the project's OFL fonts
- export opaque RGB master, 1280x720, 1:1 avatar crop, and an explicitly-labelled 4K upscale

It needs the raw generated PNG as --input (not redistributed in this repository because
it is an intermediate AI output / the underlying reference image is not included).
Requires: pillow, numpy, opencv-python. Fonts: remotion/public/world-execute-v3/fonts.
"""
from pathlib import Path
import argparse
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
import cv2

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_FONTS = ROOT / "remotion/public/world-execute-v3/fonts"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--input", required=True, type=Path, help="raw Qwen output PNG (expected 2048x1152 RGBA/RGB)")
    ap.add_argument("--outdir", required=True, type=Path)
    ap.add_argument("--prefix", default="COVER_R2E_FINAL")
    ap.add_argument("--fonts-dir", type=Path, default=DEFAULT_FONTS)
    args = ap.parse_args()
    mono = str(args.fonts_dir / "IBMPlexMono-Regular.ttf")
    mono_b = str(args.fonts_dir / "IBMPlexMono-Bold.ttf")
    grotesk = str(args.fonts_dir / "SpaceGrotesk.ttf")
    im = Image.open(args.input).convert("RGB")
    if im.size != (2048, 1152):
        raise SystemExit(f"expected 2048x1152 raw R2E input, got {im.size}")
    arr = np.array(im)
    boxes = [
        (28, 30, 300, 70), (300, 28, 480, 68), (1925, 46, 2026, 65),
        (24, 320, 175, 378), (24, 476, 155, 542), (24, 1074, 195, 1135),
        (1825, 426, 2040, 505), (1925, 880, 2035, 955), (1925, 1080, 2040, 1134),
    ]
    mask = np.zeros(arr.shape[:2], dtype=np.uint8)
    for x0, y0, x1, y1 in boxes:
        mask[y0:y1, x0:x1] = 255
    clean = cv2.inpaint(cv2.cvtColor(arr, cv2.COLOR_RGB2BGR), mask, 4, cv2.INPAINT_TELEA)
    im = Image.fromarray(cv2.cvtColor(clean, cv2.COLOR_BGR2RGB)).convert("RGB")
    d = ImageDraw.Draw(im)
    NAVY, RED, GRAY = (15, 26, 104), (211, 29, 42), (102, 102, 128)

    def t(xy, text, font, fill=NAVY, anchor="la"):
        d.text(xy, text, font=font, fill=fill, anchor=anchor)

    t((34, 33), "ME.OS", ImageFont.truetype(grotesk, 20), NAVY)
    t((126, 42), "//  VISUAL SPECIMEN 05", ImageFont.truetype(mono, 10), GRAY)
    t((32, 326), "FIELD NOTES / 05", ImageFont.truetype(mono, 10), GRAY)
    d.rectangle((33, 365, 125, 368), fill=RED)
    t((32, 474), "ME.OS", ImageFont.truetype(grotesk, 21), NAVY)
    t((32, 500), "HELD 5 OF 5", ImageFont.truetype(mono_b, 11), NAVY)
    t((32, 518), "> STILL HOLDING", ImageFont.truetype(mono, 10), RED)
    t((33, 1077), "ME.OS CITY, 2026", ImageFont.truetype(grotesk, 14), NAVY)
    t((33, 1104), "MEMORY FIELD / 05", ImageFont.truetype(mono, 10), GRAY)
    t((2025, 430), "EXECUTION QUEUE", ImageFont.truetype(mono, 10), GRAY, "ra")
    t((2025, 447), "12 x RUN  /  1 x ME", ImageFont.truetype(mono, 10), GRAY, "ra")
    t((2025, 464), "RETURN 0", ImageFont.truetype(mono, 10), RED, "ra")
    t((1936, 884), "ME.OS", ImageFont.truetype(grotesk, 20), NAVY)
    t((1936, 910), "END OF LINE", ImageFont.truetype(mono, 10), GRAY)
    t((1936, 923), ";", ImageFont.truetype(mono_b, 24), RED)
    t((2024, 1087), "FRAME 12740 / END", ImageFont.truetype(mono, 10), GRAY, "ra")
    d.rectangle((1928, 1112, 2024, 1115), fill=(205, 35, 40))

    out = args.outdir
    out.mkdir(parents=True, exist_ok=True)
    p = args.prefix
    im.save(out / f"{p}_clean_2048x1152.png", "PNG", optimize=True)
    im.save(out / f"{p}_clean_2048x1152.jpg", "JPEG", quality=95, subsampling=0)
    im.resize((1280, 720), Image.LANCZOS).save(out / f"{p}_1280x720.jpg", "JPEG", quality=95, subsampling=0)
    # explicitly an upscaled derivative, not native model output
    up = im.resize((3840, 2160), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.45, percent=62, threshold=2))
    up.save(out / f"{p}_upscaled_3840x2160.png", "PNG", optimize=True)
    up.save(out / f"{p}_upscaled_3840x2160.jpg", "JPEG", quality=95, subsampling=0)
    # character-only square crop; no partial title fragments
    sq = im.crop((610, 320, 1442, 1152)).resize((1080, 1080), Image.LANCZOS)
    sq.save(out / f"{p.replace('FINAL', 'avatar').replace('_clean_', '_')}_1x1_1080.png", "PNG", optimize=True)
    sq.save(out / f"{p.replace('FINAL', 'avatar').replace('_clean_', '_')}_1x1_1080.jpg", "JPEG", quality=95, subsampling=0)
    print("wrote cleaned cover kit to", out)


if __name__ == "__main__":
    main()
