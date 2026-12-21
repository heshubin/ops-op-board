import os

from PIL import Image, ImageDraw

BASE = r'C:\Users\Willi\rounds\round-41\shots'
STAGE_LEFT = 40
STAGE_TOP = 4
STATES = ['idle', 'wave-f0', 'act1-f0', 'act1-last', 'act2-f0', 'act2-last',
          'act3-f0', 'act3-last', 'act4-f0', 'act4-last', 'run-f0']
empty = Image.open(os.path.join(BASE, 'empty.png')).convert('RGB')
ew, eh = empty.size
epx = empty.load()


def diff_bbox(name, th=36):
    im = Image.open(os.path.join(BASE, name + '.png')).convert('RGB')
    px = im.load()
    minx, miny, maxx, maxy = ew, eh, -1, -1
    for y in range(eh):
        for x in range(ew):
            r1, g1, b1 = px[x, y]
            r0, g0, b0 = epx[x, y]
            d = abs(r1 - r0) + abs(g1 - g0) + abs(b1 - b0)
            if d >= th:
                minx = min(minx, x)
                maxx = max(maxx, x)
                miny = min(miny, y)
                maxy = max(maxy, y)
    if maxx < 0:
        return None
    return (minx, miny, maxx + 1, maxy + 1)


print('clip', ew, eh, 'stage left/top', STAGE_LEFT, STAGE_TOP)
tiles = []
for name in STATES:
    bb = diff_bbox(name)
    if not bb:
        print(name, 'EMPTY')
        continue
    x0, y0, x1, y1 = bb
    print('%-10s bbox=%s  w=%d h=%d  stageRel top=%d bottom=%d bottomGap=%.0f cx=%.1f' % (
        name, bb, x1 - x0, y1 - y0, y0 - STAGE_TOP, y1 - STAGE_TOP,
        48 - (y1 + 0), (x0 + x1) / 2 - (STAGE_LEFT + 22)))
    im = Image.open(os.path.join(BASE, name + '.png')).convert('RGB')
    im = im.resize((ew * 3, eh * 3), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 150, 22), fill=(255, 255, 255))
    d.text((6, 5), name, fill=(20, 20, 20))
    d.rectangle([(x0 * 3, y0 * 3), ((x1 * 3) - 1, (y1 * 3) - 1)], outline=(37, 99, 235), width=2)
    tiles.append(im)
cols = 4
rows = (len(tiles) + cols - 1) // cols
tw, th_ = tiles[0].size
sheet = Image.new('RGB', (cols * tw, rows * th_), (240, 240, 240))
for i, t in enumerate(tiles):
    sheet.paste(t, ((i % cols) * tw, (i // cols) * th_))
sheet.save(os.path.join(BASE, 'cur-montage.png'))
print('saved', sheet.size)
