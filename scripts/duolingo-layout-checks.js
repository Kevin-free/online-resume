async (page) => {
  const origin = "http://127.0.0.1:1327";
  const viewports = [
    [1440, 900],
    [1280, 800],
    [768, 1024],
    [390, 844],
    [375, 667],
  ];
  const paths = [
    "/duolingo/",
    "/duolingo/work/iphone-duo/",
    "/duolingo/work/your-first-checkmate/",
    "/duolingo/strategy/",
    "/duolingo/lab/",
  ];
  const results = [];
  const errors = [];
  const broken = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400)
      broken.push({ url: response.url(), status: response.status() });
  });

  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    for (const prefix of ["", "/zh"]) {
      for (const path of paths) {
        await page.goto(origin + prefix + path, { waitUntil: "networkidle" });
        await page.evaluate(() =>
          window.scrollTo({ top: 0, behavior: "instant" }),
        );
        const result = await page.evaluate(() => {
          const stage = document.querySelector(".video-stage");
          const rect = stage?.getBoundingClientRect();
          const button = stage?.querySelector("button").getBoundingClientRect();
          const visible = rect
            ? Math.max(
                0,
                Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top),
              ) / rect.height
            : null;
          const nav = [...document.querySelectorAll(".site-header a")].map(
            (a) => a.getBoundingClientRect(),
          );
          const overlaps = nav.some((a, i) =>
            nav.some(
              (b, j) =>
                j > i &&
                Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1,
            ),
          );
          const clipped = [...document.querySelectorAll("h1,h2,h3,p,.eyebrow")]
            .filter((e) => {
              const style = getComputedStyle(e);
              return (
                style.display !== "none" &&
                e.clientWidth > 0 &&
                e.scrollWidth > e.clientWidth + 2 &&
                !e.closest(".comparison-scroll")
              );
            })
            .map((e) => e.textContent.trim().slice(0, 90));
          return {
            path: location.pathname,
            viewport: `${innerWidth}x${innerHeight}`,
            overflow: document.documentElement.scrollWidth - innerWidth,
            overlappingNavigation: overlaps,
            clippedText: clipped,
            videoRatio: rect
              ? Number((rect.width / rect.height).toFixed(6))
              : null,
            objectFit: stage
              ? getComputedStyle(stage.querySelector("video")).objectFit
              : null,
            videoVisibleFraction:
              visible === null ? null : Number(visible.toFixed(3)),
            playVisible: button
              ? button.top >= 0 && button.bottom <= innerHeight
              : null,
            initialVideoSource:
              stage?.querySelector("video").getAttribute("src") ?? null,
            initialMp4Requests: performance
              .getEntriesByType("resource")
              .filter((r) => new URL(r.name).pathname.endsWith(".mp4")).length,
          };
        });
        results.push(result);
        if (
          result.overflow > 1 ||
          result.overlappingNavigation ||
          result.clippedText.length ||
          result.initialVideoSource ||
          result.initialMp4Requests ||
          (result.videoRatio && Math.abs(result.videoRatio - 9 / 16) > 0.001) ||
          (result.objectFit && result.objectFit !== "contain")
        ) {
          throw new Error(`Layout regression: ${JSON.stringify(result)}`);
        }
        if (
          width >= 1280 &&
          path === "/duolingo/" &&
          (!result.playVisible || result.videoVisibleFraction < 0.5)
        ) {
          throw new Error(
            `Featured video is too far below the fold: ${JSON.stringify(result)}`,
          );
        }
        if (
          !prefix &&
          (path === "/duolingo/" || path === "/duolingo/work/iphone-duo/")
        ) {
          const name = path === "/duolingo/" ? "home" : "case";
          await page.screenshot({
            path: `output/playwright/duotomove-${name}-${width}x${height}.png`,
            scale: "css",
          });
          if (width === 1440 || width === 390) {
            await page.screenshot({
              path: `output/playwright/duotomove-${name}-${width === 1440 ? "desktop" : "mobile"}.png`,
              scale: "css",
            });
            await page.screenshot({
              path: `output/playwright/duotomove-${name}-${width === 1440 ? "desktop" : "mobile"}-full.png`,
              fullPage: true,
              scale: "css",
            });
          }
        }
        if (
          !prefix &&
          [1440, 390].includes(width) &&
          ["/duolingo/strategy/", "/duolingo/lab/"].includes(path)
        ) {
          const name = path.includes("strategy") ? "strategy" : "lab";
          await page.screenshot({
            path: `output/playwright/duotomove-${name}-${width}.png`,
            scale: "css",
          });
          await page.screenshot({
            path: `output/playwright/duotomove-${name}-${width}-full.png`,
            fullPage: true,
            scale: "css",
          });
        }
      }
    }
  }
  if (errors.length || broken.length)
    throw new Error(JSON.stringify({ errors, broken }));
  return {
    status: "PASS",
    viewportPageChecks: results.length,
    errors,
    broken,
    results,
  };
}
