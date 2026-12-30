# Round 48 实现记录

## 改动

`src/css_main.html` 的 `input[type="date"]::-webkit-calendar-picker-indicator`：

```css
position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; cursor: pointer;
/* 热区铺满输入框后，图标会跟着伪元素盒子一起放大，固定成 16px 并保留右侧留白（Round 48） */
background-repeat: no-repeat; background-position: right 8px center; background-size: 16px 16px;
```

## 说明

- Round 46 的策略不变：伪元素仍铺满整个输入框，点击任意位置展开原生选择器。
- 只给图标背景固定 `16px × 16px`、距右侧 `8px`，解决图标随伪元素盒子放大。
- 不改 JS、后端、接口、OAuth 权限和表格结构。

## 部署

- 推送前克隆测试项目对比：本地 `src` 与线上仅 `css_main.html` 一个文件有差异（本轮改动），其余文件一致。
- 测试项目推送 91 个文件，创建 **v133**，固定测试部署更新为 **@133**。
- 正式项目未推送，仍为 **v12 @12**。
