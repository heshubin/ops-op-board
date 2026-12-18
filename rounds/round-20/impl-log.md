# Round 20 实现记录（泳道负载块再收紧内间距/行距）

- 日期：2026-12-19
- 测试部署：@75 → **@76**
- 正式环境：未推，仍 v7 / @7

## 改动

1. `src/css_admin.html`
   - `.grp .lane-load`：`gap: 3px; margin-top: 4px;`（原 4px / 6px），列宽保持 `repeat(auto-fill, 48px)`、`justify-content: start`。
   - `.ld`：`padding: 1.5px 2px; line-height: 1.08;`（原 3px 2px / 1.15），`width: 48px`、`border-radius: 6px` 不变。
   - `.ld small`：`line-height: 1.08;`（字号 9.5px 不变）。
   - `.ld b`：`line-height: 1.08; margin-top: 0;`（原 1.2 / 1px；字号 11px 不变）。
   - 颜色语义（绿/黄/红/灰 Token、天数 navy）、`has-squeeze` ⚠、hover 均未动。
2. 未改 `src/js_admin_load.html` 及任何 JS/后端文件；未改负载计算、点击明细、Hover 文案。

## 发布

- `clasp push` → `clasp version "v76: 泳道负载块收紧内间距和行距、保持 48px 等宽"` → `clasp deploy -i <测试部署> -V 76`。
