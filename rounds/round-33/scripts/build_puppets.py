# -*- coding: utf-8 -*-
"""Round 31：把官方 3D 渲染图拆成可动部件（身体 / 左右手臂 / 左右腿 / 眨眼层），保留原始 3D 像素。"""
import os
import numpy as np
import cv2
from PIL import Image, ImageDraw

SRC = r"C:\Users\Willi\rounds\round-31"
OUT = r"C:\Users\Willi\rounds\round-31\puppets"
os.makedirs(OUT, exist_ok=True)


def load(name):
    im = Image.open(os.path.join(SRC, name + ".png")).convert("RGBA")
    return np.array(im)


def poly_mask(shape, pts, blur=0.0):
    h, w = shape[:2]
    m = np.zeros((h, w), np.uint8)
    arr = np.array([[int(x * w), int(y * h)] for x, y in pts], np.int32)
    cv2.fillPoly(m, [arr], 255)
    if blur > 0:
        m = cv2.GaussianBlur(m, (0, 0), blur)
    return m.astype(np.float32) / 255.0


def inpaint_fg(rgb, mask_bool, radius=9):
    m = (mask_bool.astype(np.uint8)) * 255
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    fixed = cv2.inpaint(bgr, m, radius, cv2.INPAINT_TELEA)
    return cv2.cvtColor(fixed, cv2.COLOR_BGR2RGB)


def save_rgba(arr, name):
    Image.fromarray(arr, "RGBA").save(os.path.join(OUT, name + ".png"))


def build_hero():
    im = load("xiaomi-wave")
    h, w = im.shape[:2]
    rgb = im[..., :3].copy()
    alpha = im[..., 3].astype(np.float32) / 255.0

    limbs = {
        "arm_l": {
            "poly": [(0.015, 0.20), (0.215, 0.20), (0.215, 0.415), (0.185, 0.44), (0.185, 0.55),
                     (0.235, 0.58), (0.235, 0.63), (0.10, 0.66), (0.0, 0.62)],
            "cores": [
                [(0.21, 0.29), (0.26, 0.29), (0.26, 0.445), (0.165, 0.445), (0.19, 0.37)],
                [(0.18, 0.545), (0.235, 0.575), (0.235, 0.635), (0.14, 0.635), (0.165, 0.575)],
            ],
        },
        "arm_r": {
            "poly": [(0.835, 0.48), (1.0, 0.48), (1.0, 0.78), (0.82, 0.78), (0.82, 0.60)],
            "cores": [
                [(0.82, 0.515), (0.872, 0.515), (0.885, 0.62), (0.862, 0.745), (0.82, 0.745)],
            ],
        },
        "leg_l": {
            "poly": [(0.31, 0.775), (0.495, 0.775), (0.495, 1.0), (0.31, 1.0)],
            "cores": [[(0.30, 0.74), (0.50, 0.74), (0.50, 0.826), (0.30, 0.826)]],
        },
        "leg_r": {
            "poly": [(0.505, 0.775), (0.735, 0.775), (0.735, 1.0), (0.505, 1.0)],
            "cores": [[(0.50, 0.74), (0.74, 0.74), (0.74, 0.826), (0.50, 0.826)]],
        },
    }

    base_alpha = alpha.copy()
    base_rgb = rgb.copy()
    for key, cfg in limbs.items():
        pm = poly_mask(im.shape, cfg["poly"], 0)
        core = np.zeros((h, w), np.float32)
        for cp in cfg["cores"]:
            core = np.maximum(core, poly_mask(im.shape, cp, 0))
        core_b = (core > 0.5) & (pm > 0.5) & (alpha > 0.05)
        # 先把被肢体挡住的身体区域 inpaint 出来
        if core_b.any():
            fixed = inpaint_fg(base_rgb, core_b, 11)
            # 只对核心区域更新 RGB
            base_rgb[core_b] = fixed[core_b]
            base_alpha[core_b] = 1.0
        # 多边形里非核心部分：清空（属于肢体 / 背景）
        clear = (pm > 0.5) & (~core_b)
        base_alpha[clear] = 0.0
        # 肢体精灵：原图像素 × 柔化多边形
        pm_soft = poly_mask(im.shape, cfg["poly"], 2.0)
        spr = im.copy()
        spr[..., 3] = np.clip(alpha * pm_soft * 255.0, 0, 255).astype(np.uint8)
        save_rgba(spr, "hero_" + key)
    # 身体边界核心区域轻微羽化
    base_alpha = cv2.GaussianBlur(base_alpha, (0, 0), 1.2)
    out = np.dstack([base_rgb, np.clip(base_alpha * 255.0, 0, 255).astype(np.uint8)])
    save_rgba(out, "hero_body")


def build_fly():
    im = load("xiaomi-fly")
    h, w = im.shape[:2]
    rgb = im[..., :3].copy()
    alpha = im[..., 3].astype(np.float32) / 255.0
    limbs = {
        "leg_a": {
            "poly": [(0.79, 0.645), (0.955, 0.645), (0.955, 0.925), (0.79, 0.925)],
            "cores": [[(0.77, 0.60), (0.88, 0.60), (0.88, 0.80), (0.77, 0.80)]],
        },
        "leg_b": {
            "poly": [(0.60, 0.795), (0.812, 0.795), (0.812, 1.0), (0.60, 1.0)],
            "cores": [[(0.60, 0.77), (0.79, 0.77), (0.79, 0.90), (0.60, 0.90)]],
        },
    }
    base_alpha = alpha.copy()
    base_rgb = rgb.copy()
    for key, cfg in limbs.items():
        pm = poly_mask(im.shape, cfg["poly"], 0)
        core = np.zeros((h, w), np.float32)
        for cp in cfg["cores"]:
            core = np.maximum(core, poly_mask(im.shape, cp, 0))
        core_b = (core > 0.5) & (pm > 0.5) & (alpha > 0.05)
        if core_b.any():
            fixed = inpaint_fg(base_rgb, core_b, 11)
            base_rgb[core_b] = fixed[core_b]
            base_alpha[core_b] = 1.0
        clear = (pm > 0.5) & (~core_b)
        base_alpha[clear] = 0.0
        pm_soft = poly_mask(im.shape, cfg["poly"], 2.0)
        spr = im.copy()
        spr[..., 3] = np.clip(alpha * pm_soft * 255.0, 0, 255).astype(np.uint8)
        save_rgba(spr, "fly_" + key)
    base_alpha = cv2.GaussianBlur(base_alpha, (0, 0), 1.2)
    out = np.dstack([base_rgb, np.clip(base_alpha * 255.0, 0, 255).astype(np.uint8)])
    save_rgba(out, "fly_body")


def build_blink_overlay(name, eyes, arcs_w=0.036, arcs_h=0.020, stroke=0.011, radius=(0.030, 0.030)):
    """生成与角色同画布尺寸的眨眼覆盖层：用 inpaint 无缝盖掉原眼球，再画闭眼弧，只保留眼圈区域。"""
    im = load(name)
    h, w = im.shape[:2]
    rgb = im[..., :3].copy()
    alpha = im[..., 3].astype(np.float32) / 255.0
    mask = np.zeros((h, w), np.uint8)
    for cx, cy in eyes:
        cv2.ellipse(mask, (int(cx * w), int(cy * h)), (int(radius[0] * w), int(radius[1] * h)), 0, 0, 360, 255, -1)
    filled = inpaint_fg(rgb, mask > 127, 15)
    canvas = Image.fromarray(np.dstack([filled, np.clip(alpha * 255, 0, 255).astype(np.uint8)]), "RGBA")
    d = ImageDraw.Draw(canvas)
    for cx, cy in eyes:
        x, y = cx * w, cy * h
        aw, ah = arcs_w * w, arcs_h * h
        pts = []
        for i in range(21):
            t = i / 20.0
            px = x - aw / 2 + aw * t
            py = y + ah * (1 - (2 * t - 1) ** 2) * 0.9
            pts.append((px, py))
        sw = max(2, int(stroke * w))
        d.line(pts, fill=(48, 34, 32, 255), width=sw, joint="curve")
        rr = sw / 2
        for px, py in (pts[0], pts[-1]):
            d.ellipse([px - rr, py - rr, px + rr, py + rr], fill=(48, 34, 32, 255))
    arr = np.array(canvas).copy()
    soft = cv2.GaussianBlur(mask, (0, 0), 7).astype(np.float32) / 255.0
    arr[..., 3] = np.clip(soft * 255, 0, 255).astype(np.uint8)
    Image.fromarray(arr, "RGBA").save(os.path.join(OUT, name.replace("xiaomi-", "hero_").replace("fly", "fly") + "_blink.png"))


def preview_wave():
    """预览：合成一个挥手/迈步姿态，检查切分接缝。"""
    base = Image.open(os.path.join(OUT, "hero_body.png")).convert("RGBA")
    def rot(piece, deg, ox, oy):
        im = Image.open(os.path.join(OUT, piece + ".png")).convert("RGBA")
        w, h = im.size
        arr = np.array(im)
        M = cv2.getRotationMatrix2D((ox * w, oy * h), -deg, 1.0)
        out = cv2.warpAffine(arr, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
        return Image.fromarray(out, "RGBA")
    comp = base
    comp.alpha_composite(rot("hero_leg_l", 24, 0.40, 0.81))
    comp.alpha_composite(rot("hero_leg_r", -22, 0.61, 0.81))
    comp.alpha_composite(rot("hero_arm_l", 14, 0.20, 0.56))
    comp.alpha_composite(rot("hero_arm_r", -16, 0.865, 0.55))
    bg = Image.new("RGBA", comp.size, (232, 238, 246, 255)); bg.alpha_composite(comp)
    bg.convert("RGB").resize((560, 560), Image.LANCZOS).save(os.path.join(OUT, "_preview_hero.png"))
    # 给预览图叠加网格便于定位
    p = Image.open(os.path.join(OUT, "_preview_hero.png")).convert("RGB")
    d = ImageDraw.Draw(p)
    for i in range(1, 10):
        x = int(p.width * i / 10); y = int(p.height * i / 10)
        d.line([(x, 0), (x, p.height)], fill=(120, 200, 255)); d.line([(0, y), (p.width, y)], fill=(255, 220, 120))
        d.text((x + 2, 2), str(i), fill=(0, 0, 0)); d.text((2, y + 2), str(i), fill=(0, 0, 0))
    p.save(os.path.join(OUT, "_preview_hero.png"))


def preview_fly():
    base = Image.open(os.path.join(OUT, "fly_body.png")).convert("RGBA")
    def rot(piece, deg, ox, oy):
        im = Image.open(os.path.join(OUT, piece + ".png")).convert("RGBA")
        w, h = im.size
        arr = np.array(im)
        M = cv2.getRotationMatrix2D((ox * w, oy * h), -deg, 1.0)
        out = cv2.warpAffine(arr, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
        return Image.fromarray(out, "RGBA")
    comp = base
    comp.alpha_composite(rot("fly_leg_a", 22, 0.815, 0.72))
    comp.alpha_composite(rot("fly_leg_b", -20, 0.67, 0.84))
    bg = Image.new("RGBA", comp.size, (232, 238, 246, 255)); bg.alpha_composite(comp)
    bg.convert("RGB").resize((700, 499), Image.LANCZOS).save(os.path.join(OUT, "_preview_fly.png"))


if __name__ == "__main__":
    build_hero()
    build_fly()
    build_blink_overlay("xiaomi-wave", [(0.478, 0.337), (0.649, 0.337)])
    preview_wave()
    preview_fly()
    print("done")
