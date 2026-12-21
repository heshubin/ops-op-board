async (page) => {
  const OUT = 'C:/Users/Willi/rounds/round-35/shots/';
  const frame = page.frames().find((f) => f.url().includes('/blank'));
  if (!frame) { return { err: 'no frame' }; }
  await frame.evaluate(() => { mascotActEnd_(); });
  await page.waitForTimeout(120);
  const mx = await frame.evaluate(() => Math.round(document.getElementById('hdr-mascot').getBoundingClientRect().left));
  const clip = { x: Math.max(0, mx - 95), y: 0, width: 230, height: 60 };
  const groups = await frame.evaluate(() => MASCOT_ACT_GROUPS.map((g) => ({ key: g.key, duration: g.duration, framesMs: g.framesMs })));
  const plan = [
    [130, 310, 600, 1050, 1160],
    [160, 380, 500, 850, 1100],
    [180, 410, 650, 1000, 1200],
    [160, 300, 520, 1180, 1500]
  ];
  const rows = [];
  for (let i = 0; i < groups.length; i++) {
    await frame.evaluate((i) => {
      mascotActEnd_();
      mascotPlayAct_(i);
      mascotSleep_('act');
      clearTimeout(MASCOT_ACT.endTimer);
      MASCOT_ACT.start = 100000;
    }, i);
    await page.waitForTimeout(40);
    const row = [];
    for (let j = 0; j < plan[i].length; j++) {
      const T = plan[i][j];
      const info = await frame.evaluate((T) => {
        mascotActFrame_(100000 + T);
        const s = document.getElementById('hdr-mascot');
        const fig = s.querySelector('.hdr-act');
        const strip = fig.querySelector('.strip-anim');
        const b = fig.getBoundingClientRect();
        return {
          T, cls: s.className.replace('mascot-stage hdr-mascot', '').trim(),
          rect: [Math.round(b.left * 10) / 10, Math.round(b.top * 10) / 10, Math.round(b.width * 10) / 10, Math.round(b.height * 10) / 10],
          strip: strip.style.transform, fig: fig.style.transform,
          shadow: s.querySelector('.mascot-shadow').style.transform, op: s.querySelector('.mascot-shadow').style.opacity
        };
      }, T);
      row.push(info);
      await page.screenshot({ clip: clip, path: OUT + 'g' + i + '-' + j + '.png' });
    }
    rows.push(row);
  }
  await frame.evaluate(() => { mascotActEnd_(); });
  await page.waitForTimeout(200);
  const end = await frame.evaluate(() => {
    const s = document.getElementById('hdr-mascot');
    return { cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks).join(','), animCount: document.getAnimations().filter((a) => a.playState === 'running').length };
  });
  return { vp: { w: 0 }, mx, clip, groups, rows, end };
}
