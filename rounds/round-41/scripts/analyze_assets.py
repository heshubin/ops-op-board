import base64
import io
import re
import sys

from PIL import Image

SRC = r'd:\code\ops-op-board\src'


def read_text(name):
    return io.open(SRC + '\\' + name, encoding='utf-8', errors='ignore').read()


def extract_vars(text):
    out = {}
    for m in re.finditer(r'(--mascot-[a-z0-9-]+)\s*:\s*url\(\\?["\']?data:image/(?:webp|png);base64,([A-Za-z0-9+/=]+)', text):
        out[m.group(1)] = m.group(2)
    return out


def alpha_bbox(im, th):
    a = im.convert('RGBA').split()[3]
    w, h = a.size
    px = a.load()
    minx, miny, maxx, maxy = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            if px[x, y] >= th:
                if x < minx:
                    minx = x
                if x > maxx:
                    maxx = x
                if y < miny:
                    miny = y
                if y > maxy:
                    maxy = y
    if maxx < 0:
        return None
    return (minx, miny, maxx + 1, maxy + 1)


def main():
    css = extract_vars(read_text('css_mascots.html'))
    act = extract_vars(read_text('MascotActAssets.js'))
    allv = dict(css)
    allv.update(act)
    frames = {
        '--mascot-hero': 1, '--mascot-hero-blink': 1,
        '--mascot-wave': 6, '--mascot-run': 8,
        '--mascot-jump': 12, '--mascot-act-b': 12, '--mascot-act-c': 12, '--mascot-act-d': 12,
    }
    for name in ['--mascot-hero', '--mascot-hero-blink', '--mascot-wave', '--mascot-run',
                 '--mascot-jump', '--mascot-act-b', '--mascot-act-c', '--mascot-act-d']:
        b64 = allv.get(name)
        if not b64:
            print(name, 'MISSING')
            continue
        raw = base64.b64decode(b64)
        im = Image.open(io.BytesIO(raw)).convert('RGBA')
        n = frames[name]
        fw = im.width / n
        print('=== %s  image=%dx%d frames=%d frameBox=%.2fx%d bytes=%d' % (name, im.width, im.height, n, fw, im.height, len(raw)))
        for th in (12, 48):
            boxes = []
            for i in range(n):
                box = (int(round(i * fw)), 0, int(round((i + 1) * fw)), im.height)
                cell = im.crop(box)
                bb = alpha_bbox(cell, th)
                if bb:
                    boxes.append((bb[0] + i * fw, bb[1], bb[2] + i * fw, bb[3]))
            if not boxes:
                print('  th=%d none' % th)
                continue
            hs = [(b[3] - b[1]) / im.height for b in boxes]
            ys = [(b[1] / im.height, b[3] / im.height) for b in boxes]
            allx0 = min(b[0] for b in boxes) - (0 if n == 1 else min((b[0] // fw) * fw for b in boxes))
            print('  th=%d heightFrac min=%.3f max=%.3f avg=%.3f topFrac min=%.3f avg=%.3f bottomFrac max=%.3f avg=%.3f' % (
                th, min(hs), max(hs), sum(hs) / len(hs),
                min(y[0] for y in ys), sum(y[0] for y in ys) / len(ys),
                max(y[1] for y in ys), sum(y[1] for y in ys) / len(ys)))
            # first/last frame relative x range inside frame
            if n > 1:
                rel = []
                for i, b in enumerate(boxes):
                    x0 = b[0] - i * fw
                    x1 = b[2] - i * fw
                    rel.append((round(x0 / fw, 3), round(x1 / fw, 3)))
                print('  xFrac', rel)


if __name__ == '__main__':
    main()
