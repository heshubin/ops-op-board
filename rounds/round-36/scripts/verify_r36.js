async (page) => {
  const appFrame = () => page.frames().find((f) => f.url().includes('/blank'));
  const out = {};
  let f = appFrame();
  if (f) { try { await f.evaluate(() => sessionStorage.clear()); } catch (e) {} }
  // 1) fresh load: no act styles at first paint, then idle prefetch
  await page.reload({ waitUntil: 'commit' });
  let t0 = Date.now();
  const readyExpr = `() => ({ ready: !!document.getElementById('timeline') && document.readyState !== 'loading' && typeof MASCOT_ACT !== 'undefined' && typeof MASCOT_WELCOME !== 'undefined', loaded: typeof MASCOT_ACT !== 'undefined' && MASCOT_ACT.loaded, loading: typeof MASCOT_ACT !== 'undefined' && MASCOT_ACT.loading, hasStyle: !!document.getElementById('mascot-act-style'), varB: getComputedStyle(document.documentElement).getPropertyValue('--mascot-act-b').slice(0, 24), varHero: getComputedStyle(document.documentElement).getPropertyValue('--mascot-hero').slice(0, 24), storeLen: (sessionStorage.getItem('ob.mascot.acts.v1') || '').length })`;
  for (let i = 0; i < 400; i++) {
    f = appFrame();
    if (f) {
      try {
        const st = await f.evaluate(eval('(' + readyExpr + ')'));
        if (st.ready) { out.early = Object.assign({ ms: Date.now() - t0 }, st); break; }
      } catch (e) {}
    }
    await page.waitForTimeout(25);
  }
  let pref = null;
  for (let i = 0; i < 600; i++) {
    f = appFrame();
    if (f) {
      try {
        const st = await f.evaluate(eval('(' + readyExpr + ')'));
        if (st.loaded) { pref = Object.assign({ ms: Date.now() - t0 }, st); break; }
      } catch (e) {}
    }
    await page.waitForTimeout(40);
  }
  out.prefetched = pref;
  await page.waitForTimeout(2200);
  f = appFrame();
  out.idle = await f.evaluate(() => { const s = document.getElementById('hdr-mascot'); return { cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks).join(','), animCount: document.getAnimations().filter((a) => a.playState === 'running').length }; });
  await f.evaluate(() => { document.getElementById('hdr-mascot').click(); });
  await page.waitForTimeout(330);
  out.click = await f.evaluate(() => ({ key: MASCOT_ACT.group ? MASCOT_ACT.group.key : '', strip: document.querySelector('.hdr-act .strip-anim').style.transform, cls: document.getElementById('hdr-mascot').className.replace('mascot-stage hdr-mascot', '').trim() }));
  await page.waitForTimeout(2300);
  // 2) reload: sessionStorage cache should inject before first paint script end (no prefetch wait)
  await page.reload({ waitUntil: 'commit' });
  t0 = Date.now();
  for (let i = 0; i < 400; i++) {
    f = appFrame();
    if (f) {
      try {
        const st = await f.evaluate(eval('(' + readyExpr + ')'));
        if (st.ready) { out.cacheEarly = Object.assign({ ms: Date.now() - t0 }, st); break; }
      } catch (e) {}
    }
    await page.waitForTimeout(25);
  }
  await page.waitForTimeout(4700);
  f = appFrame();
  out.cacheSettle = await f.evaluate(() => { const s = document.getElementById('hdr-mascot'); return { cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks).join(','), animCount: document.getAnimations().filter((a) => a.playState === 'running').length, loaded: MASCOT_ACT.loaded, loading: MASCOT_ACT.loading }; });
  // 3) pending fallback: clear cache, reload, click before assets arrive -> wave then auto-play when loaded
  await f.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'commit' });
  t0 = Date.now();
  for (let i = 0; i < 400; i++) {
    f = appFrame();
    if (f) {
      try {
        const ok = await f.evaluate(() => !!document.getElementById('timeline') && document.readyState !== 'loading' && typeof MASCOT_ACT !== 'undefined' && typeof mascotPlayAct_ === 'function');
        if (ok) { break; }
      } catch (e) {}
    }
    await page.waitForTimeout(25);
  }
  out.pendingStart = await f.evaluate(() => {
    mascotPlayAct_(0);
    return { loaded: MASCOT_ACT.loaded, pending: MASCOT_ACT.pending, loading: MASCOT_ACT.loading, cls: document.getElementById('hdr-mascot').className.replace('mascot-stage hdr-mascot', '').trim() };
  });
  let pend = null;
  for (let i = 0; i < 600; i++) {
    f = appFrame();
    if (f) {
      try {
        const st = await f.evaluate(() => ({ loaded: MASCOT_ACT.loaded, pending: MASCOT_ACT.pending, active: MASCOT_ACT.active, key: MASCOT_ACT.group ? MASCOT_ACT.group.key : '', cls: document.getElementById('hdr-mascot').className.replace('mascot-stage hdr-mascot', '').trim(), strip: document.querySelector('.hdr-act .strip-anim').style.transform }));
        if (st.loaded) { pend = Object.assign({ ms: Date.now() - t0 }, st); break; }
      } catch (e) {}
    }
    await page.waitForTimeout(50);
  }
  out.pendingAfterLoad = pend;
  await page.waitForTimeout(2400);
  f = appFrame();
  out.pendingEnd = await f.evaluate(() => { const s = document.getElementById('hdr-mascot'); return { cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks).join(','), animCount: document.getAnimations().filter((a) => a.playState === 'running').length }; });
  return out;
}
