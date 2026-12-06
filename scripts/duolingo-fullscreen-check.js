async (page) => {
  // Run in a fresh headed session. Chrome can reject fullscreen after device
  // metrics emulation even when the fullscreen API is enabled.
  await page.goto('http://127.0.0.1:1327/duolingo/work/iphone-duo/');
  await page.bringToFront();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.clearDeviceMetricsOverride');
  await page.locator('[data-play]').click();
  await page.locator('video').evaluate(video => {
    window.duotomoveFullscreenCheck = null;
    video.addEventListener('click', () => {
      video.requestFullscreen().then(() => {
        window.duotomoveFullscreenCheck = { granted: document.fullscreenElement === video };
      }).catch(error => {
        window.duotomoveFullscreenCheck = { granted: false, error: error.message };
      });
    }, { once: true });
  });
  await page.locator('video').click({ position: { x: 20, y: 20 } });
  await page.waitForFunction(() => window.duotomoveFullscreenCheck !== null);
  const result = await page.evaluate(() => window.duotomoveFullscreenCheck);
  if (!result.granted) throw new Error(`Fullscreen was rejected: ${JSON.stringify(result)}`);
  await page.screenshot({ path: 'output/playwright/duotomove-video-fullscreen.png', scale: 'css' });
  await page.evaluate(() => document.exitFullscreen());
  return { status: 'PASS', nativeWindow: true, ...result };
}
