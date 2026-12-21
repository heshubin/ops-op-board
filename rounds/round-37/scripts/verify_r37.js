async (page) => {
  const OUT = 'C:/Users/Willi/rounds/round-37/shots/';
  const appFrame = () => page.frames().find((f) => f.url().includes('/blank'));
  const f = appFrame();
  if (!f) { return { err: 'no frame' }; }
  const out = {};
  const snap = () => f.evaluate(() => {
    const d = document.documentElement;
    const main = document.querySelector('main');
    const top = document.querySelector('.topbar');
    const root = document.getElementById('ob-scrollbar');
    const thumb = document.getElementById('ob-scrollbar-thumb');
    return {
      innerW: innerWidth, clientW: d.clientWidth, bodyW: Math.round(document.body.getBoundingClientRect().width * 10) / 10,
      mainW: main ? Math.round(main.getBoundingClientRect().width * 10) / 10 : 0,
      topW: top ? Math.round(top.getBoundingClientRect().width * 10) / 10 : 0,
      sh: d.scrollHeight, ih: innerHeight, scrollable: d.scrollHeight - innerHeight > 2, scrollY: Math.round(window.pageYOffset || d.scrollTop || 0),
      ovCls: root ? root.className : 'MISSING', thumbH: thumb ? thumb.style.height : '', thumbT: thumb ? thumb.style.transform : '',
      activeTab: (document.querySelector('.tab.on') || {}).textContent || ''
    };
  });
  out.initial = await snap();
  // 1) switch all four tabs at default viewport: widths must stay identical
  out.tabsDefault = [];
  const tabs = await f.evaluate(() => [...document.querySelectorAll('.tab')].map((b, i) => ({ i, text: b.textContent.trim() })));
  for (const t of tabs) {
    await f.evaluate((i) => { document.querySelectorAll('.tab')[i].click(); }, t.i);
    await page.waitForTimeout(550);
    const s = await snap();
    s.tab = t.text;
    out.tabsDefault.push(s);
  }
  // back to timeline tab
  await f.evaluate(() => { document.querySelectorAll('.tab')[0].click(); });
  await page.waitForTimeout(500);
  // 2) scroll -> overlay shows & updates
  await f.evaluate(() => { window.scrollTo(0, 420); });
  await page.waitForTimeout(160);
  out.scrolled = await snap();
  await page.screenshot({ clip: { x: 838, y: 0, width: 200, height: 360 }, path: OUT + 'overlay-visible.png' });
  out.hitVisible = await f.evaluate(() => { const el = document.elementFromPoint(innerWidth - 6, 200); return el ? (el.id || el.className || el.tagName) : 'none'; });
  // 3) auto hide after idle
  await page.waitForTimeout(1400);
  out.autoHidden = await snap();
  await page.screenshot({ clip: { x: 838, y: 0, width: 200, height: 360 }, path: OUT + 'overlay-hidden.png' });
  out.hitHidden = await f.evaluate(() => { const el = document.elementFromPoint(innerWidth - 6, 200); return el ? (el.id || el.className || el.tagName) : 'none'; });
  // 4) synthetic mouse near right edge -> shows, then hides
  await f.evaluate(() => { window.dispatchEvent(new PointerEvent('pointermove', { clientX: innerWidth - 5, clientY: 260, pointerType: 'mouse' })); });
  await page.waitForTimeout(80);
  out.edgeShown = await snap();
  await page.waitForTimeout(1350);
  out.edgeHidden = await snap();
  // 5) drag thumb
  await f.evaluate(() => { window.scrollTo(0, 0); });
  await page.waitForTimeout(1600);
  out.beforeDrag = await snap();
  await f.evaluate(() => {
    const thumb = document.getElementById('ob-scrollbar-thumb');
    const r = thumb.getBoundingClientRect();
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: innerWidth - 5, clientY: 40, pointerType: 'mouse' }));
    thumb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'mouse', button: 0, clientX: r.left + 3, clientY: r.top + r.height / 2 }));
  });
  await page.waitForTimeout(80);
  await f.evaluate(() => { window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 7, pointerType: 'mouse', clientY: 40 + 46 })); });
  await page.waitForTimeout(200);
  out.dragging = await snap();
  await f.evaluate(() => { window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, pointerType: 'mouse', clientY: 86 })); });
  await page.waitForTimeout(150);
  out.afterDrag = await snap();
  await page.waitForTimeout(1400);
  out.afterDragHidden = await snap();
  // 6) large viewport: test tabs that are short vs long (width must stay constant)
  const vs = await page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
  await page.setViewportSize({ width: 1280, height: 1100 });
  await page.waitForTimeout(700);
  await f.evaluate(() => { window.scrollTo(0, 0); });
  out.tabsLarge = [];
  for (const t of tabs) {
    await f.evaluate((i) => { document.querySelectorAll('.tab')[i].click(); }, t.i);
    await page.waitForTimeout(600);
    const s = await snap();
    s.tab = t.text;
    out.tabsLarge.push(s);
  }
  await page.setViewportSize({ width: vs.w, height: vs.h });
  await page.waitForTimeout(400);
  return out;
}
