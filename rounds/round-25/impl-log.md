# Round 25 实现记录（今天隐藏列时视觉 + 一键展开）

- 日期：2026-12-20
- 测试部署：@83 → **@84**（版本 84 与 85 内容相同，测试部署指向 @84，已实测）；正式未推（v7 / @7）

## 改动

1. `src/css_main.html`
   - 新增 `.vis-custom-time.board-today.is-hidden-day`：`border-left: 3px solid var(--red); opacity: .95; box-shadow: 1px 0 0 #fff, -1px 0 0 #fff;`（高于周分隔线的实线红 + 白色分隔描边）。
   - `.is-hidden-day > .vis-custom-time-marker`：`pointer-events: auto; cursor: pointer; border: 1.5px solid #fff; box-shadow: 0 2px 6px rgba(229,72,77,.35); padding: 2px 8px;` + hover 提亮/加深阴影；普通态保持原 pointer-events none。
2. `src/ConstantsUiUx3.js`
   - 新增 `TODAY_HIDDEN_SUFFIX: ' · 点击显示'`、`TODAY_HIDDEN_TITLE: '今天所在列被隐藏（周日 / 周一默认不显示），点击展开「显示全部日期」'`。
   - HELP_GROUPS 浏览与视图新增一条说明。
3. `src/js_timeline.html`：`renderToolbar` 的 `allDates` label 加 class `all-dates-switch`，供今日胶囊定位并触发同一开关。
4. 新增 `src/js_today.html`（index 在 js_item_refresh 后引入）
   - `isTodayColumnHidden()`：今天星期在 `OB.ui.VIEW.HIDDEN_WEEKDAYS` 内、`!VS.showAllDates`、且 `CAL.extra[today]` 为空时为 true。
   - `syncTodayMarker()`：切换 `.board-today.is-hidden-day`；隐藏态写胶囊文字 `今天 12/20（日）· 点击显示`、title、role=button、aria-label，普通态还原 `今天 12/20`；绑定胶囊点击：仅隐藏态生效，点击 `checkbox.click()` 勾选「显示全部日期」（走原 onchange：VS.showAllDates=true、saveViewState、setOptions hiddenDates），再同步一次状态。
   - 包装 `renderTimeline`：每次重画后同步，并给 `.all-dates-switch input` 绑定 change 后 `setTimeout(syncTodayMarker, 0)`，取消勾选可回到隐藏提示态。

## 发布

- `clasp push -f`（远程已回读哈希核对一致）→ 创建版本 84/85（内容相同）→ `clasp deploy -i <测试部署> -V 84`；`clasp deployments` 显示测试部署 @84。
