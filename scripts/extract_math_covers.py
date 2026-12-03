# -*- coding: utf-8 -*-
"""
Extract front covers (page 0) of all 12 primary school math textbooks
from PDFs listed in D:\src\books\数学\OCR\catalogs\all_math_units.json
and save as WebP in pages/math/covers/<vol_dir>.webp
"""

import os
import json
import pymupdf
from PIL import Image

CATALOG_PATH = r"D:\src\books\数学\OCR\catalogs\all_math_units.json"
OUT_DIR = r"pages\math\covers"

os.makedirs(OUT_DIR, exist_ok=True)

with open(CATALOG_PATH, "r", encoding="utf-8") as f:
    catalog = json.load(f)

total_kb = 0
for vol_dir, info in sorted(catalog.items()):
    pdf_path = info.get("path", "")
    if not os.path.exists(pdf_path):
        print(f"MISSING: {vol_dir} -> {pdf_path}")
        continue
    doc = pymupdf.open(pdf_path)
    page = doc[0]
    # Render at ~1.5x zoom (~450-550px wide) for crisp card display
    mat = pymupdf.Matrix(1.5, 1.5)
    pix = page.get_pixmap(matrix=mat, alpha=False)
    img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
    # Resize max width to 480px preserving aspect ratio
    if img.width > 480:
        ratio = 480 / img.width
        img = img.resize((480, int(img.height * ratio)), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUT_DIR, f"{vol_dir}.webp")
    img.save(out_path, "WEBP", quality=86, method=4)
    kb = os.path.getsize(out_path) / 1024
    total_kb += kb
    print(f"OK {vol_dir}: {img.width}x{img.height}, {kb:.1f} KB")
    doc.close()

print(f"\nExtracted 12 covers! Total size: {total_kb:.1f} KB ({total_kb/1024:.2f} MB)")
