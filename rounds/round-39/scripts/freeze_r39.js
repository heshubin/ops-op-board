async (page) => {
  const OUT = 'C:/Users/Willi/rounds/round-39/shots/';
  await page.reload();
  const f = page.frames().find((x) => x.url().includes('/blank'));
  let active = false;
  for (let i = 0; i < 70; i++) {
    await new Promise((r) => setTimeout(r, 120));
    const st = await f.evaluate(() => ({ a: MASCOT_WELCOME.active, p: MASCOT_WELCOME.played, d: !!(window.OB && OB.data) }));
    if (st.a) { active = true; break; }
  }
  const geo = await f.evaluate(() => {
    mascotSleep_('welcome');
    MASCOT_WELCOME.start = 100000;
    return { vw: innerWidth, vh: innerHeight, bandH: MASCOT_WELCOME.geo.bandH, barBottom: MASCOT_WELCOME.geo.barBottom,
      lx: Math.round(MASCOT_WELCOME.geo.lx), ly: Math.round(MASCOT_WELCOME.geo.ly),
      tx: Math.round(MASCOT_WELCOME.geo.tx), ty: Math.round(MASCOT_WELCOME.geo.ty) };
  });
  const times = [1400, 1600, 1750, 1980, 2200, 2450, 2600, 2750, 2900, 2990];
  const shots = [];
  for (const T of times) {
    const info = await f.evaluate((T) => {
      mascotWelcomeFrame_(100000 + T);
      const b = document.querySelector('.top-greeting');
      const r = b ? b.getBoundingClientRect() : null;
      const wisps = [...document.querySelectorAll('.greet-wisp')].map((w) => ({ op: w.style.opacity, tf: w.style.transform }));
      const tabs = document.getElementById('tabs');
      const tr = tabs ? tabs.getBoundingClientRect() : null;
      const fbar = document.getElementById('filterbar');
      const fr = fbar ? fbar.getBoundingClientRect() : null;
      return { T, op: b.style.opacity, tf: b.style.transform, filter: b.style.filter, wisps,
        rect: r ? { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null,
        tabsRight: tr ? Math.round(tr.right) : null, tabsBottom: tr ? Math.round(tr.bottom) : null,
        fbarTop: fr && fr.height ? Math.round(fr.top) : null, fbarH: fr ? Math.round(fr.height) : null };
    }, T);
    shots.push(info);
    await page.screenshot({ clip: { x: 0, y: 0, width: geo.vw, height: 175 }, path: OUT + 'r39-T' + T + '.png' });
  }
  return { active, geo, shots };
}
