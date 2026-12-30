/**
 * Round 46 静态单测：日期输入框整区域点击展开（纯 CSS 方案）。
 * @author William.He
 * @date 2026-12-31
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const SRC = path.join(ROOT, 'src');
const css = fs.readFileSync(path.join(SRC, 'css_main.html'), 'utf8');
const index = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');

function test(name, fn) {
  try {
    fn();
    console.log('PASS', name);
  } catch (error) {
    console.error('FAIL', name, error && error.stack);
    process.exitCode = 1;
  }
}

test('日期输入框设为相对定位且整块可点击光标', () => {
  assert(/input\[type="date"\]\s*\{[^}]*position:\s*relative[^}]*cursor:\s*pointer/.test(css));
});

test('日历图标热区铺满输入框并保留图标显示', () => {
  const match = css.match(/input\[type="date"\]::-webkit-calendar-picker-indicator\s*\{([^}]*)\}/);
  assert(match, '缺少日历图标伪元素规则');
  const body = match[1].replace(/\s+/g, '');
  ['position:absolute', 'inset:0', 'width:100%', 'height:100%', 'margin:0', 'padding:0', 'cursor:pointer', 'background-repeat:no-repeat', 'background-position:rightcenter'].forEach(part => {
    assert(body.includes(part), '缺少样式 ' + part);
  });
  assert(!body.includes('opacity:0'), '不应隐藏日历图标');
});

test('不再使用跨域 iframe 会被拦截的 showPicker', () => {
  assert(!index.includes('js_date_click'));
  const files = fs.readdirSync(SRC).filter(f => /\.(js|html)$/.test(f));
  files.forEach(f => {
    const text = fs.readFileSync(path.join(SRC, f), 'utf8');
    assert(!/\.showPicker\s*\(/.test(text), f + ' 仍调用 showPicker');
  });
});

test('禁用输入框仍保持不可点击规则', () => {
  assert(/input:disabled[^{]*\{[^}]*pointer-events:\s*none/.test(css));
});

test('样式文件行数在限制内', () => {
  const lines = css.split(/\r?\n/).length;
  assert(lines <= 800, 'css_main.html 行数过多: ' + lines);
});

console.log(process.exitCode ? 'SOME TESTS FAILED' : 'ALL PASS');
