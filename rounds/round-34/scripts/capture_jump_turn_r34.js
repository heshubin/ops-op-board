async (page) => {
  const OUT = 'C:/Users/Willi/rounds/round-34/shots/';
  const log = [];
  const frame = page.frames().find((f) => f.url().includes('/blank'));
  if (!frame) { return { err: 'no frame' }; }
  // make sure no welcome overlay is running
  for (let i = 0; i < 80; i++) {
    const st = await frame.evaluate(() => ({ active: MASCOT_WELCOME.active, has: !!document.querySelector('.top-welcome'), isW: document.body.classList.contains('is-welcome') }));
    if (!st.active && !st.has && !st.isW) { break; }
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(500);
  // clean state & click jump
  await frame.evaluate(() => {
    const s = document.getElementById('hdr-mascot');
    s.classList.remove('is-blink', 'is-wave', 'is-jump', 'is-run', 'is-land');
    s.click();
  });
  const jr = [];
  const jTimes = [40, 132, 227, 312, 402, 500, 602, 722, 842, 940, 1030, 1160];
  for (let i = 0; i < jTimes.length; i++) {
    const T = jTimes[i];
    const info = await frame.evaluate((T) => {
      const s = document.getElementById('hdr-mascot');
      s.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = T; });
      const fig = s.querySelector('.hdr-jump');
      const b = fig.getBoundingClientRect();
      return { T, cls: s.className, op: getComputedStyle(s).opacity, fig: [Math.round(b.left * 10) / 10, Math.round(b.top * 10) / 10, Math.round(b.width * 10) / 10, Math.round(b.height * 10) / 10] };
    }, T);
    jr.push(info);
    await page.screenshot({ clip: { x: 1140, y: 0, width: 220, height: 60 }, path: OUT + 'j-' + T + '.png' });
  }
  await frame.evaluate(() => {
    const s = document.getElementById('hdr-mascot');
    s.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    s.classList.remove('is-jump', 'is-land');
  });
  await page.waitForTimeout(250);
  // manual welcome replay for frozen turn-frame capture
  const wInfo = [];
  await frame.evaluate(() => { mascotStartWelcome_(); mascotSleep_('welcome'); MASCOT_WELCOME.start = 100000; });
  const inv = (y) => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2);
  const turnTs = [];
  for (let k = 0; k < 8; k++) {
    const u = inv((k + 0.5) / 8);
    turnTs.push(Math.round(1100 + u * 560));
  }
  const times = [520, 980].concat(turnTs).concat([1700, 2000, 2300, 2600, 2800]);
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
    await page.screenshot({ clip: { x: 0, y: 0, width: 1440, height: 170 }, path: OUT + 't-' + T + '.png' });
  }
  await frame.evaluate(() => { mascotWelcomeFrame_(100000 + 3080); });
  await page.waitForTimeout(400);
  const after = await frame.evaluate(() => ({
    active: MASCOT_WELCOME.active, landed: MASCOT_WELCOME.landed,
    hasDom: !!document.querySelector('.top-welcome'), isWelcome: document.body.classList.contains('is-welcome'),
    cls: document.getElementById('hdr-mascot').className, raf: MASCOT_FX.raf, tasks: Object.keys(MASCOT_FX.tasks)
  }));
  log.push('turnTs: ' + turnTs.join(','));
  return { log, jr, wInfo, after };
}
