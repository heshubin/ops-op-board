async (page) => {
  const OUT = 'C:/Users/Willi/rounds/round-34/shots/';
  const log = [];
  const appFrame = () => page.frames().find((f) => f.url().includes('/blank'));
  await page.reload({ waitUntil: 'load' });
  let frame = null;
  for (let i = 0; i < 300; i++) {
    frame = appFrame();
    if (frame) {
      try {
        const ok = await frame.evaluate(() => !!document.getElementById('timeline') && document.readyState !== 'loading');
        if (ok) { break; }
      } catch (e) {}
    }
    await page.waitForTimeout(30);
  }
  if (!frame) { return { err: 'no frame' }; }
  let active = false;
  for (let i = 0; i < 600; i++) {
    try {
      const st = await frame.evaluate(() => ({
        active: typeof MASCOT_WELCOME !== 'undefined' && MASCOT_WELCOME.active,
        played: typeof MASCOT_WELCOME !== 'undefined' && MASCOT_WELCOME.played,
        vis: document.visibilityState
      }));
      if (st.active) { active = true; break; }
      if (st.played && !st.active && i > 60) { log.push('welcome finished before freeze at poll ' + i); break; }
    } catch (e) {}
    await page.waitForTimeout(20);
  }
  log.push('welcome active: ' + active);
  const wInfo = [];
  if (active) {
    await frame.evaluate(() => { mascotSleep_('welcome'); MASCOT_WELCOME.start = 100000; });
    const times = [120, 300, 520, 760, 980, 1120, 1220, 1340, 1460, 1580, 1700, 1950, 2200, 2450, 2700, 2860, 3000];
    for (let i = 0; i < times.length; i++) {
      const T = times[i];
      const r = await frame.evaluate((T) => {
        MASCOT_WELCOME.start = 100000;
        mascotWelcomeFrame_(100000 + T);
        const fly = document.querySelector('.top-fly');
        const art = document.querySelector('.top-fly .mascot-art');
        const turn = document.querySelector('.top-turn');
        const strip = document.querySelector('.top-turn .strip-anim');
        const ring = document.querySelector('.top-ring');
        const b = fly ? fly.getBoundingClientRect() : null;
        return {
          T, flyOp: fly ? fly.style.opacity : '', artOp: art ? art.style.opacity : '',
          turnOp: turn ? turn.style.opacity : '', strip: strip ? strip.style.transform : '',
          ringOp: ring ? ring.style.opacity : '', landed: MASCOT_WELCOME.landed,
          fly: b ? [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)] : null
        };
      }, T);
      wInfo.push(r);
      await page.screenshot({ clip: { x: 0, y: 0, width: 1440, height: 170 }, path: OUT + 'w-' + T + '.png' });
    }
    await frame.evaluate(() => { mascotWelcomeFrame_(100000 + 3080); });
    log.push('after finish: ' + JSON.stringify(await frame.evaluate(() => ({
      active: MASCOT_WELCOME.active, landed: MASCOT_WELCOME.landed,
      hasDom: !!document.querySelector('.top-welcome'), isWelcome: document.body.classList.contains('is-welcome'),
      cls: document.getElementById('hdr-mascot').className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks)
    }))));
    await page.waitForTimeout(900);
  }
  // run state on a clean doc (no WAAPI cancel beforehand)
  await frame.evaluate(() => { OB.mascot.setSyncing(true); });
  await page.waitForTimeout(160);
  const rr = [];
  const rTimes = [0, 90, 180, 270, 360, 450, 540, 630];
  for (let i = 0; i < rTimes.length; i++) {
    const T = rTimes[i];
    const info = await frame.evaluate((T) => {
      const s = document.getElementById('hdr-mascot');
      const list = s.getAnimations({ subtree: true });
      list.forEach((a) => { a.pause(); a.currentTime = T; });
      const run = s.querySelector('.hdr-run');
      const strip = s.querySelector('.hdr-run .strip-anim');
      const speed = s.querySelector('.hdr-speed');
      const b = run.getBoundingClientRect();
      const sp = speed.getBoundingClientRect();
      const rect = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10]; };
      return {
        T, cls: s.className,
        run: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)],
        speed: [Math.round(sp.left), Math.round(sp.top), Math.round(sp.width), Math.round(sp.height)],
        dash: [...speed.querySelectorAll('i')].map(rect),
        dust: [...speed.querySelectorAll('b')].map(rect),
        z: [getComputedStyle(speed).zIndex, getComputedStyle(strip).zIndex],
        strip: getComputedStyle(strip).transform,
        anims: list.map((a) => (a.animationName || '') + '@' + Math.round(a.currentTime || 0))
      };
    }, T);
    rr.push(info);
    await page.screenshot({ clip: { x: 1140, y: 0, width: 220, height: 60 }, path: OUT + 'r-' + T + '.png' });
  }
  // let it finish naturally (fresh doc, no cancel)
  await frame.evaluate(() => { OB.mascot.setSyncing(false); });
  let settled = null;
  for (let i = 0; i < 80; i++) {
    settled = await frame.evaluate(() => {
      const s = document.getElementById('hdr-mascot');
      return { cls: s.className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks), vis: document.visibilityState };
    });
    if (!settled.cls.includes('is-land') && !settled.cls.includes('is-wave') && !settled.raf) { break; }
    await page.waitForTimeout(100);
  }
  return { log, wInfo, rr, settled };
}
