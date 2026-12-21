async (page) => {
  const frame = page.frames().find((f) => f.url().includes('/blank'));
  if (!frame) { return { err: 'no frame' }; }
  await frame.evaluate(() => { mascotActEnd_(); });
  await page.waitForTimeout(120);
  const header = await frame.evaluate(() => { const b = document.querySelector('.topbar').getBoundingClientRect(); return { bottom: Math.round(b.bottom * 10) / 10, vw: innerWidth }; });
  const res = [];
  for (let i = 0; i < 4; i++) {
    const g = await frame.evaluate((i) => {
      mascotActEnd_(); mascotPlayAct_(i); mascotSleep_('act'); clearTimeout(MASCOT_ACT.endTimer);
      MASCOT_ACT.start = 100000; MASCOT_ACT.last = i;
      return { key: MASCOT_ACT.group.key, d: MASCOT_ACT.group.duration };
    }, i);
    await page.waitForTimeout(30);
    const stats = await frame.evaluate((d) => {
      const fig = document.querySelector('.hdr-act');
      let minTop = 999, maxBottom = -999, minTopT = 0, maxBottomT = 0;
      const strips = [];
      for (let t = 0; t <= d; t += 20) {
        mascotActFrame_(100000 + t);
        const b = fig.getBoundingClientRect();
        if (b.top < minTop) { minTop = b.top; minTopT = t; }
        if (b.bottom > maxBottom) { maxBottom = b.bottom; maxBottomT = t; }
      }
      return { minTop: Math.round(minTop * 10) / 10, minTopT, maxBottom: Math.round(maxBottom * 10) / 10, maxBottomT, frames: strips.length };
    }, g.d);
    await frame.evaluate(() => { mascotActEnd_(); });
    stats.key = g.key;
    res.push(stats);
  }
  await page.waitForTimeout(200);
  const idle = await frame.evaluate(() => { const s = document.getElementById('hdr-mascot'); return { cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks).join(','), animCount: document.getAnimations().filter((a) => a.playState === 'running').length }; });
  const ks = [];
  for (let n = 0; n < 3; n++) {
    await frame.evaluate(() => { document.getElementById('hdr-mascot').click(); });
    await page.waitForTimeout(350);
    ks.push(await frame.evaluate(() => ({ key: MASCOT_ACT.group.key, strip: document.querySelector('.hdr-act .strip-anim').style.transform, cls: document.getElementById('hdr-mascot').className.replace('mascot-stage hdr-mascot', '').trim() })));
    await page.waitForTimeout(2050);
  }
  const end = await frame.evaluate(() => { const s = document.getElementById('hdr-mascot'); return { cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks).join(','), animCount: document.getAnimations().filter((a) => a.playState === 'running').length }; });
  return { header, res, idle, ks, end };
}
