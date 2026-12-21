async (page) => {
  const url = 'https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=122';
  const getApp = async () => {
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
  const times = [1660, 1780, 1850, 1950, 2050, 2200, 2350, 2550, 2700, 2800, 2880, 2960, 3040, 3070];
  const shotAt = [1780, 1850, 1950, 2050, 2200, 2350, 2550, 2700, 2800, 2880, 2960, 3040, 3070];
  const res = { metrics: [] };
  await page.setViewportSize({ width: 1536, height: 825 });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const fr = await getApp();
  if (!fr) {
    return { err: 'no app frame' };
  }
  for (const T of times) {
    const m = await fr.evaluate((T) => {
      const W = MASCOT_WELCOME;
      if (!window.__r40dom) {
        try { mascotFinishWelcome_(false); } catch (e) {}
        W.played = true;
        W.active = false;
        W.landed = false;
        mascotStartWelcome_();
        window.__r40dom = true;
      }
      mascotSleep_('welcome');
      W.start = 100000;
      mascotWelcomeFrame_(100000 + T);
      const b = W.dom.bubble;
      const br = b.getBoundingClientRect();
      const cs = getComputedStyle(b);
      const hit = [];
      document.querySelectorAll('#tabs .tab, #tabs button, #filterbar label, #filterbar select, #filterbar input, #filterbar button').forEach((n) => {
        const r = n.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) {
          return;
        }
        const ox = Math.min(br.right, r.right) - Math.max(br.left, r.left);
        const oy = Math.min(br.bottom, r.bottom) - Math.max(br.top, r.top);
        if (ox > 0.5 && oy > 0.5) {
          hit.push((n.textContent || n.tagName).trim().slice(0, 10) + ':' + Math.round(ox * oy));
        }
      });
      const g = W.geo;
      const anchor = mascotCubic_(g.pT, g.r1, g.r2, g.p3, WELCOME_GREET_TIME.trailAt);
      return {
        T: T,
        op: cs.opacity,
        tr: b.style.transform,
        fil: b.style.filter || 'none',
        rect: [Math.round(br.left), Math.round(br.top), Math.round(br.right), Math.round(br.bottom)],
        hiOp: W.dom.hi.style.opacity,
        subOp: W.dom.sub.style.opacity,
        wispOp: Array.from(W.dom.wisps).map((w) => w.style.opacity).join(','),
        hit: hit.join('|'),
        landed: W.landed,
        anchor: [Math.round(anchor.x), Math.round(anchor.y)],
        mascotOp: W.dom.fly.style.opacity
      };
    }, T);
    res.metrics.push(m);
    await page.waitForTimeout(120);
    if (shotAt.indexOf(T) >= 0) {
      await page.screenshot({
        path: 'rounds/round-40/shots/r40-T' + T + '.png',
        clip: { x: 0, y: 0, width: 1536, height: 170 }
      });
    }
  }
  res.geo = await fr.evaluate(() => {
    const g = MASCOT_WELCOME.geo;
    return {
      vw: g.vw, bandH: g.bandH, barBottom: Math.round(g.barBottom),
      lx: Math.round(g.lx), ly: Math.round(g.ly), tx: Math.round(g.tx), ty: Math.round(g.ty),
      safeRight: Math.round(mascotWelcomeSafeRight_(g))
    };
  });
  await fr.evaluate(() => {
    const W = MASCOT_WELCOME;
    mascotSleep_('welcome');
    W.start = 100000;
    W.landed = false;
    mascotWelcomeFrame_(100000 + 2350);
  });
  await page.waitForTimeout(150);
  await page.screenshot({ path: 'rounds/round-40/shots/r40-full-2350.png' });
  res.narrow = {};
  for (const [w, h] of [[1100, 825], [1038, 746]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const f2 = await getApp();
    if (!f2) {
      res.narrow[w] = { err: 'no frame' };
      continue;
    }
    const info = await f2.evaluate(() => {
      try { mascotFinishWelcome_(false); } catch (e) {}
      const W = MASCOT_WELCOME;
      W.played = true;
      W.active = false;
      W.landed = false;
      mascotStartWelcome_();
      mascotSleep_('welcome');
      W.start = 100000;
      mascotWelcomeFrame_(100000 + 2350);
      const g = W.geo;
      const br = W.dom.bubble.getBoundingClientRect();
      const hit = [];
      document.querySelectorAll('#tabs .tab, #tabs button, #filterbar label, #filterbar select, #filterbar input, #filterbar button').forEach((n) => {
        const r = n.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) {
          return;
        }
        const ox = Math.min(br.right, r.right) - Math.max(br.left, r.left);
        const oy = Math.min(br.bottom, r.bottom) - Math.max(br.top, r.top);
        if (ox > 0.5 && oy > 0.5) {
          hit.push((n.textContent || n.tagName).trim().slice(0, 10));
        }
      });
      const anchor = mascotCubic_(g.pT, g.r1, g.r2, g.p3, WELCOME_GREET_TIME.trailAt);
      return {
        vw: g.vw, bandH: g.bandH, barBottom: Math.round(g.barBottom),
        tx: Math.round(g.tx), ty: Math.round(g.ty), safeRight: Math.round(mascotWelcomeSafeRight_(g)),
        anchor: [Math.round(anchor.x), Math.round(anchor.y)],
        rect: [Math.round(br.left), Math.round(br.top), Math.round(br.right), Math.round(br.bottom)],
        hit: hit.join('|')
      };
    });
    await page.waitForTimeout(150);
    await page.screenshot({
      path: 'rounds/round-40/shots/r40-' + w + '-2350.png',
      clip: { x: 0, y: 0, width: w, height: Math.min(h, 210) }
    });
    res.narrow[w] = info;
  }
  return res;
}
