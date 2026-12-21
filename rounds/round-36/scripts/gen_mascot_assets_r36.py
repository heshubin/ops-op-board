# -*- coding: utf-8 -*-
"""Round 36: split mascot assets into initial inline CSS and lazy-loaded click-action strips.

Outputs:
- src/css_mascots.html: base art + blink + wave/run/turn/dami-run (critical, inline in the page)
- src/MascotActAssets.js: server constant MASCOT_ACT_ASSETS_CSS (4 click action strips, served on demand)
"""
import base64
import io
import json
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
OUT_CSS = os.path.join(ROOT, "src", "css_mascots.html")
OUT_JS = os.path.join(ROOT, "src", "MascotActAssets.js")
P = r"C:\Users\Willi\rounds\round-31"
P34 = r"C:\Users\Willi\rounds\round-34"
P35SCRIPTS = os.path.join(ROOT, "rounds", "round-35", "scripts")
PUPPETS = os.path.join(P, "puppets")


def trim_box(im, pad_ratio=0.03):
    a = np.array(im)[..., 3]
    ys, xs = np.where(a > 8)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    pad = int(max(x1 - x0, y1 - y0) * pad_ratio)
    return (max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad + 1), min(im.height, y1 + pad + 1))


def b64_webp(im, height, quality=82):
    w = max(1, round(im.width * height / im.height))
    im2 = im.resize((w, height), Image.LANCZOS)
    buf = io.BytesIO()
    im2.save(buf, "WEBP", quality=quality, method=6, alpha_quality=92)
    data = buf.getvalue()
    return base64.b64encode(data).decode("ascii"), len(data)


def strip_webp(path, quality):
    im = Image.open(path).convert("RGBA")
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=6, alpha_quality=92)
    data = buf.getvalue()
    return base64.b64encode(data).decode("ascii"), len(data), im.size


def main():
    entries = []
    m_im = Image.open(os.path.join(P, "xiaomi-wave.png")).convert("RGBA")
    box = trim_box(m_im)
    m_crop = m_im.crop(box)
    b_im = Image.open(os.path.join(PUPPETS, "hero_wave_blink.png")).convert("RGBA").crop(box)
    b_b64, b_size = b64_webp(b_im, 300, 82)
    m_b64, m_size = b64_webp(m_crop, 300, 82)
    print("mascot-hero", m_crop.size, "->", 300, m_size // 1024, "KB | blink", b_size // 1024, "KB")
    entries.append(("mascot-hero", m_b64))
    entries.append(("mascot-hero-blink", b_b64))
    for name, src, h, q in [
        ("mascot-dami", os.path.join(P, "dami.png"), 240, 82),
        ("mascot-fly", os.path.join(P, "xiaomi-fly.png"), 220, 82),
        ("mascot-flag", os.path.join(P, "xiaomi-flag.png"), 260, 82),
    ]:
        im = Image.open(src).convert("RGBA")
        im = im.crop(trim_box(im))
        b64, size = b64_webp(im, h, q)
        print(name, im.size, "->", h, size // 1024, "KB")
        entries.append((name, b64))
    for name, src, q in [
        ("mascot-wave", os.path.join(P, "wave-strip.png"), 70),
        ("mascot-run", os.path.join(P, "run8-strip.png"), 70),
        ("mascot-turn", os.path.join(P34, "turn-strip.png"), 74),
        ("mascot-dami-run", os.path.join(P, "dami-strip.png"), 62),
    ]:
        b64, size, sz = strip_webp(src, q)
        print(name, sz, size // 1024, "KB")
        entries.append((name, b64))

    lines = [
        "<!--",
        "  吉祥物 3D 形象资源（Round 36 起拆分）：首屏只内联关键素材 —— 官方 3D 软胶渲染形象 + 眨眼层 +",
        "  挥手(6帧)/快跑(8帧)/欢迎掉头转身(8帧)/大米推车(8帧)。",
        "  页头点击动作组（A 跳跃转体 / B 开心双蹦 / C 后空翻比 V / D 惊吓比心，各 12 帧）改为按需加载，",
        "  见服务端 MascotActAssets.js 与前端 js_mascot_act.html；不随首屏 HTML 下发。",
        "  由 rounds/round-36/scripts/gen_mascot_assets_r36.py 生成；base64 为纯 ASCII。",
        "  @author William.He",
        "  @date 2026-12-21",
        "-->",
        "<style>",
        "  :root {",
    ]
    for name, b64 in entries:
        lines.append('    --%s: url("data:image/webp;base64,%s");' % (name, b64))
    lines += ["  }", "</style>", ""]
    with open(OUT_CSS, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))
    css_size = len(open(OUT_CSS, encoding="utf-8").read())
    print("css_mascots size", css_size // 1024, "KB")

    lazy = []
    for name, src, q in [
        ("mascot-jump", os.path.join(P34, "jump12-strip.png"), 72),
        ("mascot-act-b", os.path.join(P35SCRIPTS, "actb-strip.png"), 62),
        ("mascot-act-c", os.path.join(P35SCRIPTS, "actc-strip.png"), 62),
        ("mascot-act-d", os.path.join(P35SCRIPTS, "actd-strip.png"), 62),
    ]:
        b64, size, sz = strip_webp(src, q)
        print("lazy", name, sz, size // 1024, "KB")
        lazy.append('--%s: url("data:image/webp;base64,%s");' % (name, b64))
    css_str = "".join(lazy)
    js = [
        "/**",
        " * 页头点击动作组帧条素材（Round 36 起按需加载）：4 组 12 帧雪碧图 WebP base64 的 CSS 变量声明串。",
        " * 不随首屏 HTML 下发；前端在首屏稳定后的空闲时调用 apiGetMascotActs() 预取并缓存到 sessionStorage，",
        " * 首次点击若素材尚未到达则先挥手过渡、到达后自动播放动作。",
        " * 由 rounds/round-36/scripts/gen_mascot_assets_r36.py 生成。",
        " *",
        " * @author William.He",
        " * @date 2026-12-21",
        " */",
        "const MASCOT_ACT_ASSETS_CSS = " + json.dumps(css_str) + ";",
        "",
    ]
    with open(OUT_JS, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(js))
    print("MascotActAssets.js size", os.path.getsize(OUT_JS) // 1024, "KB")


if __name__ == "__main__":
    main()
