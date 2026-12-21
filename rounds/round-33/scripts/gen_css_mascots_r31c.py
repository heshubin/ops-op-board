# -*- coding: utf-8 -*-
"""Round 33：生成内联吉祥物资源（原图 + 眨眼层 + 8 帧跑步/跳跃转身/6 帧挥手/8 帧大米推车动画条）。"""
import base64
import io
import os
import numpy as np
from PIL import Image

OUT_CSS = r"d:\code\ops-op-board\src\css_mascots.html"
P = r"C:\Users\Willi\rounds\round-31"
PUPPETS = os.path.join(P, "puppets")


def trim_box(im, pad_ratio=0.03):
    a = np.array(im)[..., 3]
    ys, xs = np.where(a > 8)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    pad = int(max(x1 - x0, y1 - y0) * pad_ratio)
    return (max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad + 1), min(im.height, y1 + pad + 1))


def b64_webp(im, height, quality=82):
    w = max(1, round(im.width * height / im.height))
    im2 = im.resize((w, height), Image.LANCZOS)
    buf = io.BytesIO()
    im2.save(buf, "WEBP", quality=quality, method=6, alpha_quality=92)
    data = buf.getvalue()
    return base64.b64encode(data).decode("ascii"), len(data)


def main():
    entries = []
    pairs = [
        ("mascot-hero", "mascot-hero-blink", os.path.join(P, "xiaomi-wave.png"),
         os.path.join(PUPPETS, "hero_wave_blink.png"), 300, 82),
        ("mascot-dami", "mascot-dami-blink", os.path.join(P, "dami.png"),
         os.path.join(PUPPETS, "dami_blink.png"), 240, 82),
    ]
    for main_name, blink_name, main_src, blink_src, h, q in pairs:
        m_im = Image.open(main_src).convert("RGBA")
        box = trim_box(m_im)
        m_crop = m_im.crop(box)
        b_im = Image.open(blink_src).convert("RGBA").crop(box)
        b_b64, b_size = b64_webp(b_im, h, q)
        m_b64, m_size = b64_webp(m_crop, h, q)
        print(main_name, m_crop.size, "->", h, m_size // 1024, "KB |", blink_name, b_size // 1024, "KB")
        entries.append((main_name, m_b64))
        entries.append((blink_name, b_b64))
    for name, src, h, q in [
        ("mascot-fly", os.path.join(P, "xiaomi-fly.png"), 220, 82),
        ("mascot-flag", os.path.join(P, "xiaomi-flag.png"), 260, 82),
    ]:
        im = Image.open(src).convert("RGBA")
        im = im.crop(trim_box(im))
        b64, size = b64_webp(im, h, q)
        print(name, im.size, "->", h, size // 1024, "KB")
        entries.append((name, b64))
    for name, src, q in [
        ("mascot-wave", os.path.join(P, "wave-strip.png"), 70),
        ("mascot-run", os.path.join(P, "run8-strip.png"), 70),
        ("mascot-jump", os.path.join(P, "jump-strip.png"), 70),
        ("mascot-dami-run", os.path.join(P, "dami-strip.png"), 62),
    ]:
        im = Image.open(src).convert("RGBA")
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=q, method=6, alpha_quality=92)
        data = buf.getvalue()
        print(name, im.size, len(data) // 1024, "KB")
        entries.append((name, base64.b64encode(data).decode("ascii")))

    lines = [
        "<!--",
        "  吉祥物 3D 形象资源（Round 33）：官方 3D 软胶渲染形象 + 眨眼层 + 挥手(6帧)/快跑(8帧)/跳跃转身(8帧)/大米推车(8帧) 动画条。",
        "  由 rounds/round-33/scripts/gen_css_mascots_r33.py 生成；含中文注释、base64 为纯 ASCII。",
        "  @author William.He",
        "  @date 2026-12-21",
        "-->",
        "<style>",
        "  :root {",
    ]
    for name, b64 in entries:
        lines.append('    --%s: url("data:image/webp;base64,%s");' % (name, b64))
    lines += ["  }", "</style>", ""]
    with open(OUT_CSS, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))
    print("css size", len(open(OUT_CSS, encoding="utf-8").read()) // 1024, "KB")


if __name__ == "__main__":
    main()
