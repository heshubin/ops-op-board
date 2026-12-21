# -*- coding: utf-8 -*-
"""把 Gemini 生成的纯绿背景 3D 吉祥物图抠成透明 PNG（色度键 + 边缘去绿溢色 + 裁边）。"""
import sys
import numpy as np
from PIL import Image

KEY = np.array([2.0, 252.0, 100.0])  # 背景亮绿实测值
T0, T1 = 42.0, 150.0                  # 距离阈值：<T0 全透明，>T1 全不透明


def cutout(src, dst, pad_ratio=0.04):
    im = np.array(Image.open(src).convert("RGB")).astype(np.float32)
    d = np.sqrt(((im - KEY) ** 2).sum(axis=2))
    a = np.clip((d - T0) / (T1 - T0), 0.0, 1.0)
    a = a * a * (3 - 2 * a)  # 平滑过渡
    aa = np.clip(a, 1e-3, 1.0)[..., None]
    fg = (im - (1.0 - aa) * KEY) / aa
    fg = np.clip(fg, 0.0, 255.0)
    # 边缘去绿溢色：偏绿像素把 G 压到 R/B 附近
    g_excess = fg[..., 1] - np.maximum(fg[..., 0], fg[..., 2])
    spill = np.clip(g_excess / 60.0, 0.0, 1.0) * (a < 0.98)
    fg[..., 1] -= spill * g_excess
    out = np.dstack([fg, a * 255.0]).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")
    arr = np.array(img)
    ys, xs = np.where(arr[..., 3] > 8)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    w, h = x1 - x0 + 1, y1 - y0 + 1
    pad = int(max(w, h) * pad_ratio)
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(img.width - 1, x1 + pad), min(img.height - 1, y1 + pad)
    img = img.crop((x0, y0, x1 + 1, y1 + 1))
    img.save(dst)
    print("saved", dst, img.size)


if __name__ == "__main__":
    cutout(sys.argv[1], sys.argv[2])
