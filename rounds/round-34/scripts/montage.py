# -*- coding: utf-8 -*-
"""build contact sheets for round-34 walkthrough shots."""
import os
from PIL import Image, ImageDraw

S = r"C:\Users\Willi\rounds\round-34\shots"
O = r"C:\Users\Willi\rounds\round-34\sheets"
os.makedirs(O, exist_ok=True)


def sheet(prefix, times, crop, scale, cols, out, label_suffix=""):
    tiles = []
    for T in times:
        p = os.path.join(S, "%s-%s.png" % (prefix, T))
        if not os.path.exists(p):
            print("missing", p)
            continue
        im = Image.open(p).convert("RGB").crop(crop)
        if scale != 1:
            im = im.resize((im.width * scale, im.height * scale), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 62, 14], fill=(20, 20, 20))
        d.text((3, 2), "%s%s" % (T, label_suffix), fill=(255, 255, 255))
        tiles.append(im)
    if not tiles:
        return
    tw, th = tiles[0].size
    rows = (len(tiles) + cols - 1) // cols
    canvas = Image.new("RGB", (tw * cols + (cols + 1) * 4, th * rows + (rows + 1) * 4), (210, 218, 230))
    for i, t in enumerate(tiles):
        r, c = divmod(i, cols)
        canvas.paste(t, (4 + c * (tw + 4), 4 + r * (th + 4)))
    canvas.save(os.path.join(O, out))
    print("wrote", out, canvas.size)


# jump: 220x60 clip around the mascot -> crop 60..190 x 0..56, upscale 4x
sheet("j", [40, 132, 227, 312, 402, 500, 602, 722, 842, 940, 1030, 1160], (55, 0, 195, 58), 4, 4, "jump12.png", "ms")
# run: same clip, upscale 4x, 2 cols
sheet("r", [0, 90, 180, 270, 360, 450, 540, 630], (40, 0, 200, 60), 4, 2, "run8.png", "ms")
# welcome overview: full band split into two sheets (left flight / turn & right flight), crop height 130
sheet("w", [120, 300, 520, 760, 980, 1120], (0, 0, 1440, 130), 1, 1, "welcome_a_left.png", "ms")
sheet("w", [1340, 1460, 1580, 1700, 1950, 2200, 2450, 2700, 3000], (0, 0, 1440, 130), 1, 1, "welcome_b_right.png", "ms")
# welcome turn zoom: crop x 200..460, y 10..160 at 2x
sheet("w", [1120, 1220, 1340, 1460, 1580, 1700], (210, 1 - 1 + 0, 470, 160), 2, 3, "welcome_turn_zoom.png", "ms")
# 8 turn frames (one per strip frame)
sheet("t", [1240, 1302, 1339, 1368, 1392, 1421, 1458, 1520], (230, 8, 450, 160), 2, 4, "turn8_frames.png", "ms")
# turn + right flight overview
sheet("t", [520, 980, 1240, 1368, 1458, 1520, 1700, 2000, 2300, 2600, 2800], (0, 0, 1440, 130), 1, 1, "welcome_c_flow.png", "ms")
