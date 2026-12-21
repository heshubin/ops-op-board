import os

from PIL import Image, ImageDraw

BASE = r'C:\Users\Willi\rounds\round-41\shots'
BEFORE = os.path.join(BASE, 'before')
rows = ['idle', 'wave-f0', 'act2-last', 'run-f0']
scale = 3
tiles = []
for name in rows:
    for label, folder in (('BEFORE', BEFORE), ('AFTER', BASE)):
        im = Image.open(os.path.join(folder, name + '.png')).convert('RGB')
        im = im.resize((im.width * scale, im.height * scale), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, 150, 20), fill=(255, 255, 255))
        d.text((6, 4), label + ' ' + name, fill=(20, 20, 20))
        tiles.append(im)
cols = 2
rows_n = len(tiles) // cols
w, h = tiles[0].size
sheet = Image.new('RGB', (cols * w, rows_n * h), (240, 240, 240))
for i, tile in enumerate(tiles):
    sheet.paste(tile, ((i % cols) * w, (i // cols) * h))
sheet.save(os.path.join(BASE, 'r41-compare.png'))
print('saved', sheet.size)
