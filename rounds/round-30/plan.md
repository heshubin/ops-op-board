# Round 30 计划（修复空白环境胶囊占位）

- 日期：2026-12-20
- 问题：正式环境 `ENV_BADGE` 为空（`ConstantsUi.js` 中 `isProdEnv_() ? '' : '测试'`），页头 `#hdr-env` 文案为空时仍显示一个空的橙黄色圆角小块（`css_brand.html` 的 `.brand .env-badge` 以更高优先级覆盖了 `css_main.html` 的 `.env-badge:empty { display: none; }`）。
- 方案：把 `css_brand.html` 的页头胶囊选择器改为 `.brand .env-badge:not(:empty)`，只有存在文案时才应用 `inline-flex / 高度 / 内边距 / 圆角` 等样式；空文案继续走 `.env-badge:empty { display: none; }`，不占位、不显示背景和边框。
- 范围：仅 `src/css_brand.html` 一行选择器 + 中文注释，不动 JS 与数据。
