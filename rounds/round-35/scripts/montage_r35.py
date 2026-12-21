# -*- coding: utf-8 -*-
"""build contact sheet for Round 35 click action groups (4 groups x 5 frames)."""
import os
from PIL import Image, ImageDraw

S = r"C:\Users\Willi\rounds\round-35\shots"
O = r"C:\Users\Willi\rounds\round-35\sheets"
os.makedirs(O, exist_ok=True)
NAMES = ["A spin", "B double-bounce", "C backflip", "D peekaboo"]
TIMES = [
    [130, 310, 600, 1050, 1160],
    [160, 380, 500, 850, 1100],
    [180, 410, 650, 1000, 1200],
    [160, 300, 520, 1180, 1500],
]
tiles = []
for i in range(4):
    row = []
    for j in range(5):
        p = os.path.join(S, "g%d-%d.png" % (i, j))
        raw = Image.open(p).convert("RGB")
        k = raw.width // 230
        im = raw.crop((60 * k, 0, 180 * k, 60 * k))
        if k == 1:
            im = im.resize((im.width * 4, im.height * 4), Image.LANCZOS)
        else:
            im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 110, 16], fill=(20, 20, 20))
        d.text((4, 2), "%s %dms" % (NAMES[i], TIMES[i][j]), fill=(255, 255, 255))
        row.append(im)
    tiles.append(row)
tw, th = tiles[0][0].size
canvas = Image.new("RGB", (tw * 5 + 6 * 4, th * 4 + 5 * 4), (208, 216, 228))
for r in range(4):
    for c in range(5):
        canvas.paste(tiles[r][c], (4 + c * (tw + 4), 4 + r * (th + 4)))
out = os.path.join(O, "acts4x5.png")
canvas.save(out)
print("wrote", out, canvas.size)
