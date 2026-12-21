from PIL import Image, ImageDraw

base = r'C:\Users\Willi\rounds\round-40\shots'
frames = [1780, 1850, 1950, 2050, 2200, 2350, 2700, 2800, 2880, 2960, 3040, 3070]
crop = (800, 36, 1400, 170)
scale = 1.5
tiles = []
for t in frames:
    im = Image.open('%s\\r40-T%d.png' % (base, t)).convert('RGB')
    im = im.crop(crop)
    im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 76, 20), fill=(255, 255, 255))
    d.text((6, 4), 'T=%d' % t, fill=(20, 20, 20))
    tiles.append(im)
cols = 2
rows = (len(tiles) + cols - 1) // cols
w, h = tiles[0].size
sheet = Image.new('RGB', (cols * w, rows * h), (240, 240, 240))
for i, tile in enumerate(tiles):
    sheet.paste(tile, ((i % cols) * w, (i // cols) * h))
sheet.save('%s\\r40-montage.png' % base)
print('saved', sheet.size)
