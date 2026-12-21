async (page) => {
  const appFrame = () => page.frames().find((f) => f.url().includes('/blank'));
  const out = {};
  // ---- A. reduced motion: no welcome, no frame animations, static mascot visible ----
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'load' });
  for (let i = 0; i < 200; i++) {
    const f = appFrame();
    if (f) {
      try {
        const ok = await f.evaluate(() => !!document.getElementById('timeline') && typeof OB !== 'undefined' && !!OB.data && typeof MASCOT_WELCOME !== 'undefined' && MASCOT_WELCOME.played);
        if (ok) { break; }
      } catch (e) {}
    }
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(1200);
  out.reduced = await appFrame().evaluate(() => {
    const s = document.getElementById('hdr-mascot');
    const cs = (sel) => getComputedStyle(document.querySelector(sel));
    return {
      played: MASCOT_WELCOME.played, active: MASCOT_WELCOME.active,
      hasDom: !!document.querySelector('.top-welcome'), isWelcome: document.body.classList.contains('is-welcome'),
      jumpDisplay: cs('.hdr-jump').display, waveDisplay: cs('.hdr-wave').display, runDisplay: cs('.hdr-run').display,
      idleOpacity: cs('.hdr-idle').opacity, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks), cls: s.className
    };
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // ---- B. normal load: let welcome play fully, then confirm idle 0fps & clean DOM ----
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror:' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') { errors.push('console:' + m.text().slice(0, 120)); } });
  await page.reload({ waitUntil: 'load' });
  let sawWelcome = false;
  for (let i = 0; i < 400; i++) {
    const f = appFrame();
    if (f) {
      try {
        const st = await f.evaluate(() => ({ a: typeof MASCOT_WELCOME !== 'undefined' && MASCOT_WELCOME.active, p: typeof MASCOT_WELCOME !== 'undefined' && MASCOT_WELCOME.played }));
        if (st.a) { sawWelcome = true; break; }
        if (st.p && !st.a && sawWelcome) { break; }
      } catch (e) {}
    }
    await page.waitForTimeout(30);
  }
  // wait for the 3.08s timeline + landing settle
  await page.waitForTimeout(4600);
  out.normal = await appFrame().evaluate(() => {
    const s = document.getElementById('hdr-mascot');
    const anims = document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a.animationName || a.constructor.name));
    return {
      sawWelcomeFlag: true, played: MASCOT_WELCOME.played, active: MASCOT_WELCOME.active, landed: MASCOT_WELCOME.landed,
      hasDom: !!document.querySelector('.top-welcome'), isWelcome: document.body.classList.contains('is-welcome'),
      cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks), runningAnims: anims.slice(0, 8),
      animCount: anims.length, updated: document.getElementById('hdr-updated').innerText,
      turnVar: getComputedStyle(document.documentElement).getPropertyValue('--mascot-turn').slice(0, 40),
      jumpVar: getComputedStyle(document.documentElement).getPropertyValue('--mascot-jump').slice(0, 40)
    };
  });
  out.sawWelcome = sawWelcome;
  out.errors = errors.slice(0, 10);
  return out;
}
