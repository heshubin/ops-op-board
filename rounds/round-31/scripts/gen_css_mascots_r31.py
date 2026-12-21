# -*- coding: utf-8 -*-
"""Round 31：把 4 张 3D 吉祥物透明 PNG 压成内联 WebP，生成 src/css_mascots.html（纯 ASCII）。"""
import base64
import io
import os
import numpy as np
from PIL import Image

OUT_CSS = r"d:\code\ops-op-board\src\css_mascots.html"

SRC = [
    ("mascot-hero", r"C:\Users\Willi\rounds\round-31\xiaomi-wave.png", 300),
    ("mascot-fly", r"C:\Users\Willi\rounds\round-31\xiaomi-fly.png", 220),
    ("mascot-flag", r"C:\Users\Willi\rounds\round-31\xiaomi-flag.png", 260),
    ("mascot-dami", r"C:\Users\Willi\.trae-cn\attachments\08b010d2-b4a4-4f2a-8bae-43d4e09c9b03_c19bf594-3393-4277-ac2a-5618e4f151ab_大米.png", 240),
]


def trim(im, pad_ratio=0.03):
    a = np.array(im)[..., 3]
    ys, xs = np.where(a > 8)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    pad = int(max(x1 - x0, y1 - y0) * pad_ratio)
    box = (max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad + 1), min(im.height, y1 + pad + 1))
    return im.crop(box)


def to_webp_b64(im, height, quality=82):
    w = round(im.width * height / im.height)
    im2 = im.resize((w, height), Image.LANCZOS)
    buf = io.BytesIO()
    im2.save(buf, "WEBP", quality=quality, method=6, alpha_quality=92)
    data = buf.getvalue()
    return base64.b64encode(data).decode("ascii"), len(data)


def main():
    lines = [
        "<!--",
        "  吉祥物 3D 形象资源（Round 31）：由官方形象生成的 3D 软胶渲染透明图，压缩为 WebP 内联；",
        "  由 C:\\Users\\Willi\\rounds\\round-31\\gen_css_mascots_r31.py 生成，纯 ASCII。",
        "  @author William.He",
        "  @date 2026-12-21",
        "-->",
        "<style>",
        "  :root {",
    ]
    total = 0
    for name, src, h in SRC:
        im = Image.open(src).convert("RGBA")
        im = trim(im)
        b64, size = to_webp_b64(im, h)
        total += size
        print(name, im.size, "webp", size // 1024, "KB", "b64", len(b64) // 1024, "KB")
        lines.append("    --%s: url(\"data:image/webp;base64,%s\");" % (name, b64))
    lines += ["  }", "</style>", ""]
    with open(OUT_CSS, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))
    print("total webp bytes", total, "->", len(open(OUT_CSS, encoding="utf-8").read()) // 1024, "KB css")


if __name__ == "__main__":
    main()
