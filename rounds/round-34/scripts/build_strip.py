# -*- coding: utf-8 -*-
"""Round 34: split a Gemini green-screen sprite sheet into a horizontal strip.

Usage: build_strip.py <sheet> <out-strip> <frames> <target_h> <preview>
- chroma key on the measured green-screen color, de-spill, soft alpha
- connected components locate each frame (robust when frames nearly touch)
- every frame keeps a shared vertical band (jump height is preserved) and is centered horizontally
"""
import sys
import numpy as np
import cv2
from PIL import Image


def measure_key(rgb):
    """Estimate green-screen color from the four corners."""
    pts = np.concatenate([rgb[:16, :16].reshape(-1, 3), rgb[:16, -16:].reshape(-1, 3),
                          rgb[-16:, :16].reshape(-1, 3), rgb[-16:, -16:].reshape(-1, 3)])
    return np.median(pts, axis=0).astype(np.float32)


def key_frame(rgb, key):
    """Chroma key: return float RGB + alpha in [0,1]."""
    im = rgb.astype(np.float32)
    d = np.sqrt(((im - key) ** 2).sum(axis=2))
    a = np.clip((d - 42.0) / (150.0 - 42.0), 0.0, 1.0)
    a = a * a * (3 - 2 * a)
    aa = np.clip(a, 1e-3, 1.0)[..., None]
    fg = np.clip((im - (1.0 - aa) * key) / aa, 0.0, 255.0)
    g_excess = fg[..., 1] - np.maximum(fg[..., 0], fg[..., 2])
    spill = np.clip(g_excess / 60.0, 0.0, 1.0) * (a < 0.98)
    fg[..., 1] -= spill * g_excess
    return fg, a


def main():
    src, out, frames, target_h, preview = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    rgb = np.array(Image.open(src).convert("RGB"))
    key = measure_key(rgb)
    fg, a = key_frame(rgb, key)
    mask = (a > 0.16).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, labels, stats, cents = cv2.connectedComponentsWithStats(mask, 8)
    comps = [i for i in range(1, n) if stats[i][4] > 0.002 * mask.size]
    comps.sort(key=lambda i: stats[i][0])
    print("sheet", rgb.shape, "key", key.round(1), "components", len(comps), "expected", frames)
    if len(comps) != frames:
        raise SystemExit("component count mismatch")
    xs = [int(stats[i][0]) for i in comps]
    ys = [int(stats[i][1]) for i in comps]
    ws = [int(stats[i][2]) for i in comps]
    hs = [int(stats[i][3]) for i in comps]
    pad = 4
    y0 = max(0, min(ys) - pad)
    y1 = min(rgb.shape[0], max(y + h for y, h in zip(ys, hs)) + pad)
    cw = max(w for w in ws) + pad * 2
    band_h = y1 - y0
    scale = target_h / float(band_h)
    nw = max(1, int(round(cw * scale)))
    strip = Image.new("RGBA", (nw * frames, target_h), (0, 0, 0, 0))
    for k, ci in enumerate(comps):
        # keep only pixels belonging to this component (dilated slightly for soft edges)
        own = (labels == ci).astype(np.uint8)
        own = cv2.dilate(own, np.ones((5, 5), np.uint8))
        alpha = a * own
        x_l = max(0, xs[k] - pad)
        x_r = min(rgb.shape[1], xs[k] + ws[k] + pad)
        sub_rgb = fg[y0:y1, x_l:x_r]
        sub_a = alpha[y0:y1, x_l:x_r]
        rgba = np.dstack([np.clip(sub_rgb, 0, 255), np.clip(sub_a * 255.0, 0, 255)]).astype(np.uint8)
        canvas = np.zeros((band_h, cw, 4), np.uint8)
        ox = (cw - (x_r - x_l)) // 2
        canvas[:, ox:ox + (x_r - x_l)] = rgba
        im = Image.fromarray(canvas, "RGBA").resize((nw, target_h), Image.LANCZOS)
        strip.alpha_composite(im, (k * nw, 0))
    strip.save(out)
    print("strip", strip.size, "cells", frames, "cell", (nw, target_h), "band", (cw, band_h))
    if preview:
        bgim = Image.new("RGBA", strip.size, (232, 238, 246, 255))
        bgim.alpha_composite(strip)
        bgim.convert("RGB").save(preview)


if __name__ == "__main__":
    main()
