async (page) => {
  const url = 'https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=122';
  const logs = [];
  const onConsole = (m) => {
    if (m.type() === 'error' || m.type() === 'warning') {
      logs.push(m.type() + ': ' + m.text().slice(0, 140));
    }
  };
  page.on('console', onConsole);
  const findApp = async () => {
    for (let i = 0; i < 80; i++) {
      for (const f of page.frames()) {
        try {
          if (await f.evaluate(() => typeof mascotStartWelcome_ === 'function')) {
            return f;
          }
        } catch (e) {}
      }
      await page.waitForTimeout(250);
    }
    return null;
  };
  const res = {};
  await page.setViewportSize({ width: 1536, height: 825 });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const fr = await findApp();
  if (!fr) {
    page.off('console', onConsole);
    return { err: 'no frame' };
  }
  try {
    await fr.waitForFunction(() => MASCOT_WELCOME.active, { timeout: 15000 });
  } catch (e) {
    res.waitStart = 'timeout';
  }
  res.natural = await fr.evaluate(async () => {
    const out = [];
    const W = MASCOT_WELCOME;
    for (let i = 0; i < 70; i++) {
      const b = W.dom && W.dom.bubble;
      const op = b ? parseFloat(getComputedStyle(b).opacity) : -1;
      out.push({
        t: W.active ? Math.round(performance.now() - W.start) : -1,
        op: op,
        landed: !!W.landed,
        active: W.active,
        wrap: !!document.querySelector('.top-welcome')
      });
      if (!W.active) {
        break;
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    const hdr = document.getElementById('hdr-mascot');
    return {
      samples: out,
      final: {
        active: W.active, played: W.played, landed: W.landed,
        wrap: !!document.querySelector('.top-welcome'),
        body: document.body.className,
        tasks: mascotTaskCount_(), raf: MASCOT_FX.raf,
        hdr: hdr ? hdr.className : ''
      }
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const fr2 = await findApp();
  let reduced = { err: 'no frame' };
  if (fr2) {
    try {
      await fr2.waitForFunction(() => MASCOT_WELCOME.played, { timeout: 15000 });
    } catch (e) {}
    await page.waitForTimeout(1200);
    reduced = await fr2.evaluate(() => ({
      played: MASCOT_WELCOME.played,
      active: MASCOT_WELCOME.active,
      wrap: !!document.querySelector('.top-welcome'),
      hdrOpacity: getComputedStyle(document.getElementById('hdr-mascot')).opacity,
      body: document.body.className
    }));
  }
  res.reduced = reduced;
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  page.off('console', onConsole);
  res.console = logs;
  return res;
}
