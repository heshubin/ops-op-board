async (page) => {
  const OUT = 'C:/Users/Willi/rounds/round-39/shots/';
  await page.reload();
  const f = page.frames().find((x) => x.url().includes('/blank'));
  let active = false;
  for (let i = 0; i < 70; i++) {
    await new Promise((r) => setTimeout(r, 120));
    const st = await f.evaluate(() => ({ a: MASCOT_WELCOME.active }));
    if (st.a) { active = true; break; }
  }
  const geo = await f.evaluate(() => {
    mascotSleep_('welcome');
    MASCOT_WELCOME.start = 100000;
    return { vw: innerWidth, bandH: MASCOT_WELCOME.geo.bandH, barBottom: MASCOT_WELCOME.geo.barBottom,
      lx: Math.round(MASCOT_WELCOME.geo.lx), ly: Math.round(MASCOT_WELCOME.geo.ly),
      tx: Math.round(MASCOT_WELCOME.geo.tx), ty: Math.round(MASCOT_WELCOME.geo.ty) };
  });
  const times = [1400, 1600, 1750, 1980, 2200, 2450, 2600, 2750, 2900, 2990];
  const shots = [];
  for (const T of times) {
    const info = await f.evaluate((T) => {
      mascotWelcomeFrame_(100000 + T);
      const b = document.querySelector('.top-greeting');
      const r = b.getBoundingClientRect();
      const hitEls = ['.tab.on', '.tab', '#filterbar label', '#filterbar select', '#filterbar .switch', '#filterbar button'];
      let hitRight = 0;
      hitEls.forEach((sel) => document.querySelectorAll(sel).forEach((e) => {
        const q = e.getBoundingClientRect();
        if (q.width < 2 || q.height < 2) return;
        if (q.bottom > r.top + 2 && q.top < r.bottom - 2 && q.left < r.right && q.right > r.left) hitRight = Math.max(hitRight, q.right);
      }));
      const dots = [...document.querySelectorAll('.trail-dot')].map((d) => d.getAttribute('cy')).slice(-1)[0];
      return { T, op: b.style.opacity, tf: b.style.transform, filter: b.style.filter,
        rect: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) },
        overlapControlRight: Math.round(hitRight),
        wisps: [...document.querySelectorAll('.greet-wisp')].map((w) => w.style.opacity) };
    }, T);
    shots.push(info);
    await page.screenshot({ clip: { x: 0, y: 0, width: geo.vw, height: 165 }, path: OUT + 'r39b-T' + T + '.png' });
  }
  // 1100 窄屏：重载并冻结在峰值时刻，检查留白区是否仍放得下且不压控件
  await page.setViewportSize({ width: 1100, height: 825 });
  await page.reload();
  for (let i = 0; i < 70; i++) {
    await new Promise((r) => setTimeout(r, 120));
    const st = await f.evaluate(() => ({ a: MASCOT_WELCOME.active }));
    if (st.a) break;
  }
  const narrow = await f.evaluate(() => {
    mascotSleep_('welcome');
    MASCOT_WELCOME.start = 100000;
    mascotWelcomeFrame_(101980);
    const b = document.querySelector('.top-greeting');
    const r = b.getBoundingClientRect();
    let hit = null;
    document.querySelectorAll('.tab, #filterbar label, #filterbar select, #filterbar button').forEach((e) => {
      const q = e.getBoundingClientRect();
      if (q.width < 2 || q.bottom < r.top + 2 || q.top > r.bottom - 2 || q.right < r.left + 1 || q.left > r.right - 1) return;
      hit = (e.className || e.tagName) + ':' + Math.round(q.right);
    });
    return { vw: innerWidth, bandH: MASCOT_WELCOME.geo.bandH, barBottom: MASCOT_WELCOME.geo.barBottom,
      rect: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) },
      overlap: hit };
  });
  await page.screenshot({ clip: { x: 780, y: 0, width: 320, height: 190 }, path: OUT + 'r39b-1100.png' });
  await page.setViewportSize({ width: 1536, height: 825 });
  return { active, geo, shots, narrow };
}
