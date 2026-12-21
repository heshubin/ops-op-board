'''计算 Round 41 页头小米各状态统一身高(H*=40px)/统一脚底基线(B*=43.4px)的校准参数。'''
TARGET_H = 40.0
TARGET_B = 43.4
STAGE = 44.0
CENTER = 22.0

# 素材透明边界比例（alpha>=24，来自 analyze_frames.py / analyze_assets.py）
IDLE = {'y0': 0.027, 'y1': 0.973, 'imgW': 299, 'imgH': 300}
WAVE = {'y0': 0.071, 'y1': 0.982, 'cellW': 132, 'cellH': 112, 'n': 6}
RUN = {'bottom': 0.964, 'avgH': 0.899, 'cellW': 114, 'cellH': 100, 'n': 8}
ACTS = [
    {'key': 'spin', 'cellW': 111, 'cellH': 126, 'f0': (0.119, 0.992), 'f11': (0.087, 0.992), 'w0': 38.8},
    {'key': 'double-bounce', 'cellW': 101, 'cellH': 108, 'f0': (0.139, 0.991), 'f11': (0.102, 0.991), 'w0': 41.2},
    {'key': 'backflip', 'cellW': 105, 'cellH': 112, 'f0': (0.107, 0.991), 'f11': (0.071, 0.991), 'w0': 41.3},
    {'key': 'peekaboo', 'cellW': 108, 'cellH': 110, 'f0': (0.109, 0.991), 'f11': (0.073, 0.991), 'w0': 43.2},
]

# 1) idle：44x44 盒内 background-size:contain 画出 44 高，内容占比 .946；以中心缩放 s 后下移 dy
orig_top = IDLE['y0'] * STAGE
orig_bot = IDLE['y1'] * STAGE
orig_h = orig_bot - orig_top
s = TARGET_H / orig_h
new_top = CENTER + (orig_top - CENTER) * s
new_bot = CENTER + (orig_bot - CENTER) * s
dy = TARGET_B - new_bot
print('IDLE: orig top=%.2f bottom=%.2f h=%.2f -> scale=%.4f dy=%.2f -> top=%.2f bottom=%.2f h=%.2f' % (
    orig_top, orig_bot, orig_h, s, dy, new_top + dy, new_bot + dy, new_bot - new_top))

# 2) wave：盒 52x44.1，仅需按 translateY 百分比校准底边
wf0 = WAVE['y0']
wh = (WAVE['y1'] - wf0) * 44.1
for pct in (0.48, 0.50, 0.52):
    box_top = CENTER - pct * 44.1
    bot = box_top + WAVE['y1'] * 44.1
    top = box_top + wf0 * 44.1
    print('WAVE translate -%.0f%%: boxTop=%.2f contentTop=%.2f bottom=%.2f h=%.2f' % (pct * 100, box_top, top, bot, wh))

# 3) run：平均身高达 40，底边均值对齐 43.4
new_h = TARGET_H / RUN['avgH']
new_w = new_h * RUN['cellW'] / RUN['cellH']
bot_off = RUN['bottom'] * new_h
box_top = TARGET_B - bot_off
pct = (CENTER - box_top) / new_h
print('RUN: newW=%.1f newH=%.2f translateY=-%.1f%% -> boxTop=%.2f contentTop=%.2f bottom=%.2f h=%.2f' % (
    new_w, new_h, pct * 100, box_top, box_top + 0.060 * new_h, box_top + RUN['bottom'] * new_h, RUN['avgH'] * new_h))

# 4) 点击动作：f0/f11 平均身高=40、底边=43.4
for g in ACTS:
    h0 = g['f0'][1] - g['f0'][0]
    h1 = g['f11'][1] - g['f11'][0]
    avg = (h0 + h1) / 2
    k = TARGET_H / (STAGE * avg)
    nh = STAGE * k
    nw = nh * g['cellW'] / g['cellH']
    botf = (g['f0'][1] + g['f11'][1]) / 2
    top = TARGET_B - botf * nh
    base_y = top + nh / 2 - CENTER
    print('ACT %-13s k=%.4f w=%.1f h=%.2f baseY=%.2f | boxTop=%.2f | f0h=%.2f f11h=%.2f top11=%.2f bot=%.2f' % (
        g['key'], k, nw, nh, base_y, top, h0 * nh, h1 * nh, top + g['f11'][0] * nh, top + botf * nh))
