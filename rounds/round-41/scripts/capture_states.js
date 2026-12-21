async (page) => {
  const url = 'https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=123';
  const outDir = 'C:/Users/Willi/rounds/round-41/shots/';
  await page.setViewportSize({ width: 1536, height: 825 });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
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
  for (let i = 0; i < 60; i++) {
    const ok = await fr.evaluate(() => MASCOT_ACT.loaded);
    if (ok) {
      break;
    }
    await page.waitForTimeout(250);
  }
  const clip = await fr.evaluate(() => {
    try { mascotActEnd_(); } catch (e) {}
    const st = document.getElementById('hdr-mascot');
    st.classList.remove('is-blink', 'is-wave', 'is-act', 'is-run', 'is-land');
    const r = st.getBoundingClientRect();
    const x = Math.max(0, Math.round(r.left - 40));
    const y = Math.max(0, Math.round(r.top - 34));
    return { x: x, y: y, width: Math.round(r.width + 80), height: Math.round(r.height + 74), rect: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], loaded: MASCOT_ACT.loaded };
  });
  const shots = [];
  const snap = async (name) => {
    await page.waitForTimeout(140);
    await page.screenshot({ path: outDir + name + '.png', clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height } });
    shots.push(name);
  };
  const reset = async () => {
    await fr.evaluate(() => {
      try { mascotActEnd_(); } catch (e) {}
      const st = document.getElementById('hdr-mascot');
      st.classList.remove('is-blink', 'is-wave', 'is-act', 'is-run', 'is-land');
      const rig = document.getElementById('hdr-mascot-rig');
      if (rig) {
        rig.style.transform = '';
      }
      const sh = st.querySelector('.mascot-shadow');
      if (sh) {
        sh.style.transform = '';
        sh.style.opacity = '';
      }
      st.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    });
  };
  await reset();
  await snap('idle');
  await fr.evaluate(() => {
    const st = document.getElementById('hdr-mascot');
    st.classList.add('is-wave');
    st.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = 0; });
  });
  await snap('wave-f0');
  await reset();
  for (let g = 0; g < 4; g++) {
    await reset();
    const dur = await fr.evaluate((g) => {
      mascotPlayAct_(g);
      const A = MASCOT_ACT;
      clearTimeout(A.endTimer);
      mascotSleep_('act');
      A.start = 100000;
      mascotActFrame_(100000 + 0);
      return A.group.duration;
    }, g);
    await snap('act' + (g + 1) + '-f0');
    await fr.evaluate((dur) => {
      mascotActFrame_(100000 + dur - 1);
    }, dur);
    await snap('act' + (g + 1) + '-last');
  }
  await reset();
  await fr.evaluate(() => {
    const st = document.getElementById('hdr-mascot');
    st.classList.add('is-run');
    st.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = 0; });
  });
  await snap('run-f0');
  await reset();
  await fr.evaluate(() => {
    const st = document.getElementById('hdr-mascot');
    st.style.visibility = 'hidden';
  });
  await snap('empty');
  await fr.evaluate(() => {
    document.getElementById('hdr-mascot').style.visibility = '';
  });
  return { clip: clip, shots: shots };
}
