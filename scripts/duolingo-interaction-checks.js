async (page) => {
  const origin = 'http://127.0.0.1:1327';
  const checks = [];
  const errors = [];
  const check = (condition, name, evidence = {}) => {
    if (!condition) throw new Error(`${name}: ${JSON.stringify(evidence)}`);
    checks.push({ name, status: 'PASS', evidence });
  };
  const open = (path = '/duolingo/') => page.goto(origin + path, { waitUntil: 'networkidle' });
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await open();
  const initial = await page.evaluate(() => ({
    src: document.querySelector('video').getAttribute('src'),
    requests: performance.getEntriesByType('resource').filter(r => r.name.endsWith('.mp4')).length,
    events: window.dataLayer.map(e => e.event),
  }));
  check(!initial.src && initial.requests === 0, 'No MP4 requested before activation', initial);
  check(initial.events.includes('campaign_view'), 'Campaign view event', initial);

  await page.keyboard.press('Tab');
  const focus = await page.evaluate(() => ({
    skip: document.activeElement.classList.contains('skip-link'),
    outline: getComputedStyle(document.activeElement).outlineWidth,
    visible: document.activeElement.getBoundingClientRect().top >= 0,
  }));
  check(focus.skip && focus.visible && focus.outline !== '0px', 'Visible keyboard focus and skip link', focus);
  await page.keyboard.press('Enter');
  check(await page.evaluate(() => document.activeElement.id === 'main'), 'Skip link focuses the main landmark');
  const button = page.getByRole('button', { name: 'Play the move 0:07 — MOVE 01' });
  await button.focus();
  const before = await page.locator('.video-stage').boundingBox();
  await page.keyboard.press('Space');
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return !v.paused && v.currentTime > .1;
  });
  const loaded = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { source: v.currentSrc, width: v.videoWidth, height: v.videoHeight, inline: v.playsInline, controls: v.controls, events: window.dataLayer.map(e => e.event) };
  });
  check(loaded.width === 1080 && loaded.height === 1920 && loaded.inline && loaded.controls, 'Keyboard playback with native inline controls', loaded);
  check(loaded.events.includes('video_play'), 'Video play event', loaded);
  const after = await page.locator('.video-stage').boundingBox();
  check(Math.abs(before.width - after.width) < .1 && Math.abs(before.height - after.height) < .1, 'No media layout shift on activation', { before, after });
  await page.screenshot({ path: 'output/playwright/duotomove-video-playing-mobile.png', scale: 'css' });

  const controls = await page.locator('video').evaluate(video => {
    video.pause();
    video.muted = true;
    video.volume = .35;
    return { paused: video.paused, muted: video.muted, volume: video.volume };
  });
  check(controls.paused && controls.muted && controls.volume === .35, 'Pause, mute, and volume state', controls);
  await page.locator('video').evaluate(video => { video.muted = false; return video.play(); });
  const resumed = await page.locator('video').evaluate(video => ({ paused: video.paused, muted: video.muted }));
  check(!resumed.paused && !resumed.muted, 'Resume and unmute', resumed);
  // Fullscreen is verified separately in a fresh native browser window:
  // scripts/duolingo-fullscreen-check.js. Keep this suite in the mobile viewport.
  await page.locator('video').evaluate(video => {
    [...video.textTracks].forEach(track => { track.mode = 'hidden'; });
  });
  await page.waitForFunction(() => [...document.querySelector('video').textTracks].every(track => track.cues?.length === 7));
  const captions = await page.locator('video').evaluate(video => [...video.textTracks].map(track => ({ language: track.language, cues: track.cues.length })));
  check(captions.length === 2, 'English and Chinese caption files load', { captions });
  await page.locator('video').evaluate(video => { video.currentTime = video.duration - .2; return video.play(); });
  await page.waitForFunction(() => document.querySelector('video').ended);
  check(await page.evaluate(() => window.dataLayer.some(e => e.event === 'video_complete')), 'Video completion event');

  // Check actual background-tab behavior, rather than synthesizing visibility.
  await page.locator('video').evaluate(video => { video.currentTime = 0; return video.play(); });
  const other = await page.context().newPage();
  await other.goto('about:blank');
  await other.bringToFront();
  await page.waitForFunction(() => document.querySelector('video').paused);
  check(await page.locator('video').evaluate(video => video.paused), 'Background tab pauses playback');
  await other.close();
  await page.bringToFront();
  await page.locator('video').evaluate(video => {
    window.addEventListener('pagehide', () => sessionStorage.setItem('duotomove-test-paused-on-leave', String(video.paused)), { once: true });
    return video.play();
  });
  await page.getByRole('link', { name: 'Strategy', exact: true }).click();
  await page.waitForURL('**/duolingo/strategy/');
  check(await page.evaluate(() => sessionStorage.getItem('duotomove-test-paused-on-leave') === 'true'), 'Navigation pauses the previous video');

  const slugs = ['iphone-duo', 'your-first-checkmate', 'beat-oscar', 'duos-worst-move', 'chess-irl', '7-days-to-make-a-move', 'duo-vs-ai'];
  for (const prefix of ['', '/zh']) {
    await open(`${prefix}/duolingo/work/iphone-duo/`);
    for (let index = 0; index < slugs.length; index++) {
      check(page.url().endsWith(`${prefix}/duolingo/work/${slugs[index]}/`), `MOVE ${index + 1} route ${prefix || '/en'}`);
      const response = await page.reload({ waitUntil: 'networkidle' });
      check(response.status() === 200, `Direct reload MOVE ${index + 1} ${prefix || '/en'}`);
      if (index > 0) check(await page.locator('video,img.video-poster').count() === 0, `Concept MOVE ${index + 1} has no fake media ${prefix || '/en'}`);
      await page.locator('.next-move').click();
    }
    check(page.url().endsWith(`${prefix}/duolingo/work/iphone-duo/`), `Next Move loops to MOVE 01 ${prefix || '/en'}`);
  }
  await page.getByRole('link', { name: /Switch to English/ }).click();
  await page.waitForURL('**/duolingo/work/iphone-duo/');
  check(await page.locator('html').getAttribute('lang') === 'en', 'Chinese to English preserves current case');
  await page.getByRole('link', { name: /切换到中文/ }).click();
  await page.waitForURL('**/zh/duolingo/work/iphone-duo/');
  check(await page.locator('html').getAttribute('lang') === 'zh-CN', 'English to Chinese preserves current case');

  await open();
  // Prevent OS mail handling and external navigation while testing the real links.
  for (const event of ['contact_click', 'social_link_click']) {
    const selector = `[data-analytics="${event}"]`;
    await page.locator(selector).first().evaluate(link => link.addEventListener('click', e => e.preventDefault(), { once: true }));
    await page.locator(selector).first().click();
    check(await page.evaluate(name => window.dataLayer.some(e => e.event === name), event), `${event} event`);
  }
  check(await page.locator('[data-analytics="contact_click"]').getAttribute('href') === 'mailto:taokevin1024@gmail.com', 'Contact uses existing email');
  await page.evaluate(() => window.addEventListener('duotomove:analytics', event => {
    if (event.detail.event === 'move_detail_click') sessionStorage.setItem('duotomove-test-detail-event', 'true');
  }));
  await page.locator('[data-analytics="move_detail_click"]').first().click();
  await page.waitForURL('**/duolingo/work/iphone-duo/');
  check(await page.locator('.case-header h1').textContent() === 'iPhone Duo × Duolingo Duo', 'Case link opens produced work');
  check(await page.evaluate(() => sessionStorage.getItem('duotomove-test-detail-event') === 'true'), 'Move detail event survives navigation');

  // Two-player fixture uses the real MP4 and existing markup; it is never written
  // into site content or represented as a second portfolio work.
  await open();
  const secondFigure = await page.locator('.video-figure').evaluate(figure => figure.outerHTML);
  await page.route(origin + '/duolingo/', async route => {
    const response = await route.fetch();
    const html = await response.text();
    await route.fulfill({ response, body: html.replace('</main>', secondFigure + '</main>') });
  });
  await open();
  check(await page.locator('video').count() === 2, 'Two-player concurrency fixture loaded');
  await page.locator('[data-play]').nth(0).click();
  await page.waitForFunction(() => !document.querySelectorAll('video')[0].paused);
  await page.locator('[data-play]').nth(1).click();
  await page.waitForFunction(() => !document.querySelectorAll('video')[1].paused);
  const concurrency = await page.locator('video').evaluateAll(videos => videos.map(video => ({ paused: video.paused, source: video.currentSrc })));
  check(concurrency[0].paused && !concurrency[1].paused, 'Only one video can play at a time', { concurrency });
  await page.unroute(origin + '/duolingo/');
  await open();
  check(await page.locator('video').count() === 1, 'Fixture removed from the actual portfolio');
  check(errors.length === 0, 'No unhandled portfolio browser exceptions', { errors });
  await page.evaluate(() => window.addEventListener('duotomove:analytics', event => {
    if (event.detail.event === 'resume_click') sessionStorage.setItem('duotomove-test-resume-event', 'true');
  }));
  await page.locator('[data-analytics="resume_click"]').click();
  await page.waitForURL(origin + '/');
  check(await page.title() === 'Kevin' && await page.locator('#about').count() === 1, 'Resume opens the existing profile');
  check(await page.evaluate(() => sessionStorage.getItem('duotomove-test-resume-event') === 'true'), 'Resume click event survives navigation');
  await page.locator('.navbar-toggler').click();
  check(await page.locator('#navbar-content a[href="/duolingo/"]').isVisible(), 'Existing mobile resume menu exposes the campaign');
  await page.locator('#navbar-content a[href="/duolingo/"]').click();
  await page.waitForURL('**/duolingo/');
  check(await page.locator('h1').textContent() === '#DuoToMove.', 'Existing resume links back to campaign');
  await page.evaluate(() => {
    ['duotomove-test-paused-on-leave','duotomove-test-detail-event','duotomove-test-resume-event'].forEach(key => sessionStorage.removeItem(key));
  });
  return { status: 'PASS', checks: checks.length, results: checks };
}
