import base64
import io
import re

from PIL import Image

SRC = r'd:\code\ops-op-board\src'


def read_text(name):
    return io.open(SRC + '\\' + name, encoding='utf-8', errors='ignore').read()


def extract_vars(text):
    out = {}
    for m in re.finditer(r'(--mascot-[a-z0-9-]+)\s*:\s*url\(\\?["\']?data:image/(?:webp|png);base64,([A-Za-z0-9+/=]+)', text):
        out[m.group(1)] = m.group(2)
    return out


def bbox(im, th=24):
    a = im.convert('RGBA').split()[3]
    w, h = a.size
    px = a.load()
    minx, miny, maxx, maxy = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            if px[x, y] >= th:
                minx = min(minx, x)
                maxx = max(maxx, x)
                miny = min(miny, y)
                maxy = max(maxy, y)
    return None if maxx < 0 else (minx, miny, maxx + 1, maxy + 1)


def main():
    allv = dict(extract_vars(read_text('css_mascots.html')))
    allv.update(extract_vars(read_text('MascotActAssets.js')))
    cfg = {
        '--mascot-hero': 1, '--mascot-wave': 6, '--mascot-run': 8,
        '--mascot-jump': 12, '--mascot-act-b': 12, '--mascot-act-c': 12, '--mascot-act-d': 12,
    }
    for name, n in cfg.items():
        im = Image.open(io.BytesIO(base64.b64decode(allv[name]))).convert('RGBA')
        fw = im.width / n
        print('=== %s %dx%d frames=%d cell=%.1fx%d' % (name, im.width, im.height, n, fw, im.height))
        for i in range(n):
            cell = im.crop((int(round(i * fw)), 0, int(round((i + 1) * fw)), im.height))
            bb = bbox(cell)
            if not bb:
                print('  f%d empty' % i)
                continue
            x0, y0, x1, y1 = bb
            print('  f%02d  x=[%.3f,%.3f] y=[%.3f,%.3f] w=%.3f h=%.3f' % (
                i, x0 / fw, x1 / fw, y0 / im.height, y1 / im.height, (x1 - x0) / fw, (y1 - y0) / im.height))


if __name__ == '__main__':
    main()
