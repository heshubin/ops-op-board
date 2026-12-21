async (page) => {
  const url = 'https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=123';
  const logs = [];
  const onConsole = (m) => {
    if (m.type() === 'error' || m.type() === 'warning') {
      logs.push(m.type() + ': ' + m.text().slice(0, 140));
    }
  };
  const nav = async (u) => {
    for (let i = 0; i < 3; i++) {
      try {
        await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 60000 });
        return true;
      } catch (e) {
        await page.waitForTimeout(1500);
      }
    }
    return false;
  };
  page.on('console', onConsole);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1536, height: 825 });
  if (!(await nav(url))) {
    page.off('console', onConsole);
    return { err: 'goto failed' };
  }
  let fr = null;
  for (let i = 0; i < 100 && !fr; i++) {
    for (const f of page.frames()) {
      try {
        if (await f.evaluate(() => typeof mascotPlayAct_ === 'function' && typeof OB === 'object')) {
          fr = f;
          break;
        }
      } catch (e) {}
    }
    if (!fr) {
      await page.waitForTimeout(250);
    }
  }
  if (!fr) {
    page.off('console', onConsole);
    return { err: 'no frame' };
  }
  await fr.evaluate(() => {
    try {
      MASCOT_WELCOME.played = true;
      clearTimeout(MASCOT_WELCOME.timer);
      mascotFinishWelcome_(false);
      document.body.classList.remove('is-welcome');
    } catch (e) {}
    if (!MASCOT_ACT.loaded) {
      mascotActLoad_();
    }
  });
  const res = {};
  const actsReady = await fr.evaluate(async () => {
    for (let i = 0; i < 120; i++) {
      if (MASCOT_ACT.loaded) {
        return true;
      }
      if (!MASCOT_ACT.loading) {
        mascotActLoad_();
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    return { loaded: MASCOT_ACT.loaded, loading: MASCOT_ACT.loading, attempts: MASCOT_ACT.attempts, hasCall: typeof callServer };
  });
  res.actsReady = actsReady;
  if (actsReady !== true) {
    page.off('console', onConsole);
    res.console = logs;
    return res;
  }
  res.sweep = await fr.evaluate(() => {
    const out = [];
    for (let g = 0; g < MASCOT_ACT_GROUPS.length; g++) {
      try { mascotActEnd_(); } catch (e) {}
      mascotPlayAct_(g);
      const A = MASCOT_ACT;
      clearTimeout(A.endTimer);
      mascotSleep_('act');
      A.start = 100000;
      const cfg = A.group;
      if (!cfg) {
        out.push({ key: 'ERR', active: A.active, loaded: A.loaded, pending: A.pending });
        continue;
      }
      const fig = document.querySelector('.hdr-act');
      let minTop = 999, maxBottom = -999, minLeft = 999, maxRight = -999, minTopT = 0;
      let f0 = null, fLast = null;
      for (let T = 0; T <= cfg.duration; T += 10) {
        mascotActFrame_(100000 + T);
        const r = fig.getBoundingClientRect();
        if (r.top < minTop) {
          minTop = r.top;
          minTopT = T;
        }
        if (r.bottom > maxBottom) { maxBottom = r.bottom; }
        if (r.left < minLeft) { minLeft = r.left; }
        if (r.right > maxRight) { maxRight = r.right; }
        if (T === 0) { f0 = { w: r.width, h: r.height, top: r.top, bottom: r.bottom, tr: fig.style.transform }; }
        if (T === cfg.duration) { fLast = { w: r.width, h: r.height, top: r.top, bottom: r.bottom, tr: fig.style.transform }; }
      }
      try { mascotActEnd_(); } catch (e) {}
      out.push({
        key: cfg.key, w: cfg.w, h: cfg.h, baseY: cfg.baseY, duration: cfg.duration,
        minTop: Math.round(minTop * 100) / 100, minTopT: minTopT,
        maxBottom: Math.round(maxBottom * 100) / 100,
        minLeft: Math.round(minLeft * 100) / 100, maxRight: Math.round(maxRight * 100) / 100,
        f0: f0, fLast: fLast
      });
    }
    const st = document.querySelector('.hdr-mascot .hdr-idle .mascot-art');
    const stRect = document.getElementById('hdr-mascot').getBoundingClientRect();
    const runStyle = getComputedStyle(document.querySelector('.hdr-run'));
    return { groups: out, stage: [Math.round(stRect.left), Math.round(stRect.top), Math.round(stRect.right), Math.round(stRect.bottom)], idleArtTransform: getComputedStyle(st).transform, runSize: [runStyle.width, runStyle.height, runStyle.transform] };
  });
  // 真实点击 → 动作 → 回到 idle
  await fr.evaluate(() => {
    mascotActEnd_();
    const st = document.getElementById('hdr-mascot');
    st.classList.remove('is-blink', 'is-wave', 'is-act', 'is-run', 'is-land');
  });
  res.click = await fr.evaluate(async () => {
    const st = document.getElementById('hdr-mascot');
    const fig = st.querySelector('.hdr-act');
    const before = { cls: st.className, actTr: fig.style.transform, tasks: mascotTaskCount_() };
    st.click();
    await new Promise((r) => setTimeout(r, 260));
    const during = {
      cls: st.className, active: MASCOT_ACT.active, key: MASCOT_ACT.group && MASCOT_ACT.group.key,
      w: fig.style.width, h: fig.style.height, tr: fig.style.transform
    };
    const t0 = performance.now();
    while (MASCOT_ACT.active && performance.now() - t0 < 4000) {
      await new Promise((r) => setTimeout(r, 50));
    }
    await new Promise((r) => setTimeout(r, 60));
    const after = { cls: st.className, active: MASCOT_ACT.active, w: fig.style.width, h: fig.style.height, tr: fig.style.transform, tasks: mascotTaskCount_(), idleOp: getComputedStyle(st.querySelector('.hdr-idle')).opacity };
    await new Promise((r) => setTimeout(r, 400));
    const later = { cls: st.className, tasks: mascotTaskCount_(), raf: MASCOT_FX.raf };
    return { before: before, during: during, after: after, later: later };
  });
  res.sync = await fr.evaluate(async () => {
    const st = document.getElementById('hdr-mascot');
    const run = st.querySelector('.hdr-run');
    OB.mascot.setSyncing(true);
    await new Promise((r) => setTimeout(r, 220));
    const on = { cls: st.className, runOp: getComputedStyle(run).opacity, runRect: (() => { const r = run.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; })() };
    OB.mascot.setSyncing(false);
    await new Promise((r) => setTimeout(r, 120));
    const land = { cls: st.className };
    await new Promise((r) => setTimeout(r, 420));
    const wave = { cls: st.className };
    await new Promise((r) => setTimeout(r, 1200));
    const idle = { cls: st.className, tasks: mascotTaskCount_(), raf: MASCOT_FX.raf };
    return { on: on, land: land, wave: wave, idle: idle };
  });
  res.reduced = await (async () => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await nav(url);
    let f2 = null;
    for (let i = 0; i < 100 && !f2; i++) {
      for (const f of page.frames()) {
        try {
          if (await f.evaluate(() => typeof mascotPlayAct_ === 'function')) {
            f2 = f;
            break;
          }
        } catch (e) {}
      }
      if (!f2) {
        await page.waitForTimeout(250);
      }
    }
    await page.waitForTimeout(1500);
    const out = f2 ? await f2.evaluate(() => ({
      played: MASCOT_WELCOME.played, active: MASCOT_WELCOME.active,
      wave: getComputedStyle(document.querySelector('.hdr-wave')).display,
      run: getComputedStyle(document.querySelector('.hdr-run')).display,
      idleOpacity: getComputedStyle(document.getElementById('hdr-mascot')).opacity
    })) : { err: 'no frame' };
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    return out;
  })();
  page.off('console', onConsole);
  res.console = logs;
  return res;
}
