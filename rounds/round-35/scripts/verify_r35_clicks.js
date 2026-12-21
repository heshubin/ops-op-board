async (page) => {
  const frame = page.frames().find((f) => f.url().includes('/blank'));
  if (!frame) { return { err: 'no frame' }; }
  for (let i = 0; i < 100; i++) {
    const st = await frame.evaluate(() => ({ a: MASCOT_WELCOME.active, has: !!document.querySelector('.top-welcome') }));
    if (!st.a && !st.has) { break; }
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(900);
  const groups = await frame.evaluate(() => MASCOT_ACT_GROUPS.map((g) => ({ key: g.key, frames: g.frames, duration: g.duration, w: g.w, h: g.h })));
  const clicks = [];
  for (let n = 0; n < 8; n++) {
    await frame.evaluate(() => { document.getElementById('hdr-mascot').click(); });
    await page.waitForTimeout(320);
    const mid = await frame.evaluate(() => {
      const s = document.getElementById('hdr-mascot');
      const A = MASCOT_ACT;
      const fig = s.querySelector('.hdr-act');
      const strip = fig.querySelector('.strip-anim');
      return {
        last: A.last, key: A.group ? A.group.key : '', active: A.active, cls: s.className.replace('mascot-stage hdr-mascot', '').trim(),
        w: fig.style.width, h: fig.style.height, strip: strip.style.transform, fig: fig.style.transform,
        shadow: s.querySelector('.mascot-shadow').style.transform, op: s.querySelector('.mascot-shadow').style.opacity, raf: MASCOT_FX.raf
      };
    });
    const dur = groups[mid.last] ? groups[mid.last].duration : 1900;
    await page.waitForTimeout(dur - 320 + 190);
    const rest = await frame.evaluate(() => {
      const s = document.getElementById('hdr-mascot');
      return { cls: s.className.replace('mascot-stage hdr-mascot', '').trim(), raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks).join(','), animCount: document.getAnimations().filter((a) => a.playState === 'running').length };
    });
    mid.rest = rest;
    clicks.push(mid);
  }
  await frame.evaluate(() => { document.getElementById('hdr-mascot').click(); });
  await page.waitForTimeout(300);
  const first = await frame.evaluate(() => ({ key: MASCOT_ACT.group.key, strip: document.querySelector('.hdr-act .strip-anim').style.transform }));
  await frame.evaluate(() => { document.getElementById('hdr-mascot').click(); });
  await page.waitForTimeout(80);
  const second = await frame.evaluate(() => ({ key: MASCOT_ACT.group ? MASCOT_ACT.group.key : '', strip: document.querySelector('.hdr-act .strip-anim').style.transform, active: MASCOT_ACT.active, cls: document.getElementById('hdr-mascot').className.replace('mascot-stage hdr-mascot', '').trim() }));
  await page.waitForTimeout(2300);
  const settled = await frame.evaluate(() => {
    const s = document.getElementById('hdr-mascot');
    return {
      cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks).join(','),
      animCount: document.getAnimations().filter((a) => a.playState === 'running').length,
      shadowT: s.querySelector('.mascot-shadow').style.transform, shadowO: s.querySelector('.mascot-shadow').style.opacity,
      figT: s.querySelector('.hdr-act').style.transform
    };
  });
  const wave = [];
  for (let n = 0; n < 2; n++) {
    await frame.evaluate(() => { mascotPlayWave_(); });
    await page.waitForTimeout(330);
    wave.push(await frame.evaluate(() => { const s = document.getElementById('hdr-mascot'); return { cls: s.className.replace('mascot-stage hdr-mascot', '').trim(), strip: getComputedStyle(s.querySelector('.hdr-wave .strip-anim')).transform }; }));
    await page.waitForTimeout(700);
  }
  const idleEnd = await frame.evaluate(() => {
    const s = document.getElementById('hdr-mascot');
    return { cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks).join(','), animCount: document.getAnimations().filter((a) => a.playState === 'running').length };
  });
  return { groups, clicks, interrupt: { first, second }, settled, wave, idleEnd };
}
