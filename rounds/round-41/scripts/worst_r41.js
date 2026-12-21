async (page) => {
  const url = 'https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=123';
  const dir = 'C:/Users/Willi/rounds/round-41/shots/';
  const nav = async (u) => {
    for (let i = 0; i < 3; i++) {
      try {
        await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 60000 });
        return true;
      } catch (e) {
        await page.waitForTimeout(1200);
      }
    }
    return false;
  };
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1536, height: 825 });
  if (!(await nav(url))) {
    return { err: 'goto' };
  }
  let fr = null;
  for (let i = 0; i < 100 && !fr; i++) {
    for (const f of page.frames()) {
      try {
        if (await f.evaluate(() => typeof mascotPlayAct_ === 'function')) {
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
    return { err: 'frame' };
  }
  await fr.evaluate(() => {
    MASCOT_WELCOME.played = true;
    clearTimeout(MASCOT_WELCOME.timer);
    try { mascotFinishWelcome_(false); } catch (e) {}
    document.body.classList.remove('is-welcome');
  });
  const ready = await fr.evaluate(async () => {
    for (let i = 0; i < 80; i++) {
      if (MASCOT_ACT.loaded) {
        return true;
      }
      if (!MASCOT_ACT.loading) {
        mascotActLoad_();
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    return false;
  });
  if (!ready) {
    return { err: 'acts' };
  }
  const clip = { x: 1258, y: 0, width: 152, height: 72 };
  const reset = () => fr.evaluate(() => {
    try { mascotActEnd_(); } catch (e) {}
    const st = document.getElementById('hdr-mascot');
    st.classList.remove('is-blink', 'is-wave', 'is-act', 'is-run', 'is-land');
    st.style.visibility = '';
  });
  const cases = [[1, 800], [0, 540], [2, 360], [3, 340]];
  await reset();
  await fr.evaluate(() => {
    document.getElementById('hdr-mascot').style.visibility = 'hidden';
  });
  await page.waitForTimeout(150);
  await page.screenshot({ path: dir + 'worst-empty.png', clip: clip });
  const out = [];
  for (const c of cases) {
    await reset();
    await fr.evaluate(([g, T]) => {
      mascotPlayAct_(g);
      clearTimeout(MASCOT_ACT.endTimer);
      mascotSleep_('act');
      MASCOT_ACT.start = 100000;
      mascotActFrame_(100000 + T);
    }, c);
    await page.waitForTimeout(140);
    await page.screenshot({ path: dir + 'worst-g' + c[0] + '-T' + c[1] + '.png', clip: clip });
    out.push(['g' + c[0] + '-T' + c[1]]);
  }
  // 同步结束后的空闲清理（多等 1.4s）
  await reset();
  await fr.evaluate(() => {
    OB.mascot.setSyncing(true);
  });
  await page.waitForTimeout(200);
  await fr.evaluate(() => {
    OB.mascot.setSyncing(false);
  });
  await page.waitForTimeout(2600);
  const idle = await fr.evaluate(() => ({
    cls: document.getElementById('hdr-mascot').className,
    tasks: Object.keys(MASCOT_FX.tasks),
    raf: MASCOT_FX.raf
  }));
  return { shots: out, idle: idle };
}
