import os

from PIL import Image, ImageDraw

BASE = r'C:\Users\Willi\rounds\round-41\shots'
names = ['worst-g1-T800', 'worst-g0-T540', 'worst-g2-T360', 'worst-g3-T340']
empty = Image.open(os.path.join(BASE, 'worst-empty.png')).convert('RGB')
ew, eh = empty.size
ep = empty.load()
tiles = []
for name in names:
    im = Image.open(os.path.join(BASE, name + '.png')).convert('RGB')
    px = im.load()
    minx, miny, maxx, maxy = ew, eh, -1, -1
    for y in range(eh):
        for x in range(ew):
            r1, g1, b1 = px[x, y]
            r0, g0, b0 = ep[x, y]
            if abs(r1 - r0) + abs(g1 - g0) + abs(b1 - b0) >= 36:
                minx = min(minx, x)
                maxx = max(maxx, x)
                miny = min(miny, y)
                maxy = max(maxy, y)
    print('%s bbox=(%d,%d,%d,%d) w=%d h=%d topDiff=%d' % (name, minx, miny, maxx + 1, maxy + 1, maxx + 1 - minx, maxy + 1 - miny, miny))
    t = im.resize((ew * 3, eh * 3), Image.LANCZOS)
    d = ImageDraw.Draw(t)
    d.rectangle((0, 0, 150, 20), fill=(255, 255, 255))
    d.text((6, 4), name, fill=(20, 20, 20))
    tiles.append(t)
sheet = Image.new('RGB', (tiles[0].width * 2, tiles[0].height * 2), (240, 240, 240))
for i, t in enumerate(tiles):
    sheet.paste(t, ((i % 2) * t.width, (i // 2) * t.height))
sheet.save(os.path.join(BASE, 'worst-montage.png'))
print('saved', sheet.size)
