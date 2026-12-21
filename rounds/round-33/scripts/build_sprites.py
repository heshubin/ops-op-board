# -*- coding: utf-8 -*-
"""把 Gemini 生成的 6 帧绿幕雪碧图切成等格动画条：色度键抠图 + 去绿溢色 + 统一缩放/对齐 + 横向拼接。"""
import sys
import numpy as np
import cv2
from PIL import Image

KEY = np.array([2.0, 252.0, 100.0])
T0, T1 = 42.0, 150.0


def key_frame(rgb):
    im = rgb.astype(np.float32)
    d = np.sqrt(((im - KEY) ** 2).sum(axis=2))
    a = np.clip((d - T0) / (T1 - T0), 0.0, 1.0)
    a = a * a * (3 - 2 * a)
    aa = np.clip(a, 1e-3, 1.0)[..., None]
    fg = np.clip((im - (1.0 - aa) * KEY) / aa, 0.0, 255.0)
    g_excess = fg[..., 1] - np.maximum(fg[..., 0], fg[..., 2])
    spill = np.clip(g_excess / 60.0, 0.0, 1.0) * (a < 0.98)
    fg[..., 1] -= spill * g_excess
    return np.dstack([fg, a * 255.0]).astype(np.uint8)


def build_strip(src_png, out_png, target_h, bg=(232, 238, 246), preview=None):
    rgb = np.array(Image.open(src_png).convert("RGB"))
    arr = key_frame(rgb)
    mask = (arr[..., 3] > 40).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, labels, stats, cents = cv2.connectedComponentsWithStats(mask, 8)
    comps = []
    for i in range(1, n):
        x, y, w, h, area = stats[i]
        if area > 0.004 * mask.size:
            comps.append((x, y, w, h, i))
    comps.sort(key=lambda c: c[0])
    print("components:", len(comps), [(c[0], c[1], c[2], c[3]) for c in comps])
    if not comps:
        return
    # 统一缩放：以最高的帧为基准，让所有帧同比例
    max_h = max(c[3] for c in comps)
    scale = target_h / float(max_h)
    frames = []
    for (x, y, w, h, idx) in comps:
        sub = arr.copy()
        sub[labels != idx, 3] = 0
        crop = sub[y:y + h, x:x + w]
        nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
        crop_im = Image.fromarray(crop, "RGBA").resize((nw, nh), Image.LANCZOS)
        frames.append(crop_im)
    pad = max(4, int(target_h * 0.04))
    cell_w = max(f.width for f in frames) + pad * 2
    cell_h = max(f.height for f in frames) + pad * 2
    strip = Image.new("RGBA", (cell_w * len(frames), cell_h), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        ox = i * cell_w + (cell_w - f.width) // 2
        oy = cell_h - pad - f.height
        strip.alpha_composite(f, (ox, oy))
    strip.save(out_png)
    print("strip", strip.size, "cells", len(frames), "cell", (cell_w, cell_h))
    if preview:
        bgim = Image.new("RGBA", strip.size, bg + (255,))
        bgim.alpha_composite(strip)
        bgim.convert("RGB").save(preview)


if __name__ == "__main__":
    build_strip(sys.argv[1], sys.argv[2], int(sys.argv[3]), preview=sys.argv[4] if len(sys.argv) > 4 else None)
