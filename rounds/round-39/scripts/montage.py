# -*- coding: utf-8 -*-
from PIL import Image, ImageDraw
import os

base = r'C:\Users\Willi\rounds\round-39\shots'
times = [1600, 1750, 1980, 2200, 2450, 2600, 2750, 2900]
crop = (880, 34, 1130, 162)  # left, top, right, bottom in CSS px (image is 1x here)
scale = 2
w = (crop[2] - crop[0]) * scale
h = (crop[3] - crop[1]) * scale
sheet = Image.new('RGB', (w * 2, h * 4 + 0), (240, 243, 248))
for i, t in enumerate(times):
    im = Image.open(os.path.join(base, 'r39c-T%d.png' % t)).convert('RGB')
    part = im.crop(crop).resize((w, h), Image.LANCZOS)
    x = (i % 2) * w
    y = (i // 2) * h
    sheet.paste(part, (x, y))
    d = ImageDraw.Draw(sheet)
    d.rectangle([x + 4, y + 4, x + 92, y + 26], fill=(17, 24, 39))
    d.text((x + 10, y + 8), 'T=%dms' % t, fill=(255, 255, 255))
sheet.save(os.path.join(base, 'r39-montage.png'))
print(sheet.size)
