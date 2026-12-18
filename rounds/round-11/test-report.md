# Round 11 测试报告（P0）

- 日期：2026-12-18
- 测试环境：测试部署 @56（`AKfycbxedk4...@56`）
- 正式环境：本轮未推

## 已完成检查

1. **GAS `.html` 包装与语法**
   - `css_main.html`：`<style>` 1 开 1 闭，花括号 261/261。
   - `css_brand.html`：`<style>` 1 开 1 闭，花括号 29/29。
   - `css_ux3.html`：`<style>` 1 开 1 闭，花括号 48/48（本轮未改动）。
2. **上传内容核对**
   - 执行 `clasp push` → `clasp version "v56: P0 设计 Token 地基..."` → `clasp deploy -V 56`，`clasp deployments` 确认测试部署 @56；「PD 看板 应用」@1 未动。
   - 用测试项目 `.clasp.json` 拉到临时目录回读，`css_main.html`、`css_brand.html`、`css_ux3.html` 与本地哈希一致（`same=True`）。
3. **改动范围**
   - 只改 `src/css_main.html`、`src/css_brand.html`；未改 JS / 后端 / 数据写回；DOM 结构与 P1+ 功能未动。
   - 测试表 / 正式表业务数据本轮均未写入，无需数据清理。
4. **兼容检查（静态）**
   - U12/U13 旧变量名全部保留并映射：`--bg/--card/--ink/--sub/--line/--soft/--blue/--navy/--red/--amber/--green/--grey/--radius/--shadow/--btn-*/--brand*/--danger/--ease/--t-fast`。
   - `css_brand.html` 的 `--logo-img` 保持原样；CSS 中 `var(--line)` 等旧引用全部仍可解析到新 Token。
   - 原有 `.vis-item.is-saving` / `.kcard.is-saving` 的 `is-saving` 样式未被覆盖（新增 Saving 规则仅作用于 `button/.btn`）。

## 待核对（测试环境 @56）

- 1440 / 1024 两档分辨率下：时间轴、状态看板、风险清单、例会、抽屉/弹窗、日历页面视觉是否正常（无破版、无颜色对比异常）。
- 控制台是否 0 Error。
- 键盘 Tab 焦点环是否为统一蓝色（`--focus-ring`），鼠标点击不闪框。
- 配色变化预期：页面底色由 `#f4f6fb` 微调为冷灰 `#f6f7f9`；文字由蓝灰 `#1f2a44` 调整为中性 `#111827`；边框/辅助文字/浅底随新中性色阶略微变化；时间轴选中描边由红色改为浅蓝 `--blue-border`；其余组件级品牌红（激活 Tab、设置页签、周高亮等）按路线图留在 P1–P3 迁移。

## 后续

- 主人核对测试环境通过后再：① 推正式环境（v7）；② 进入 P1 全局壳层与加载态。
