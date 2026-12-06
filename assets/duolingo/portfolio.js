(() => {
  "use strict";

  // The site currently has a retired Universal Analytics property. Keep events
  // available locally; the Hugo template connects them only to a configured GA4 ID.
  const track = (event, fields = {}) => {
    const detail = {
      event,
      campaign: "DuoToMove",
      page_path: location.pathname,
      page_kind: document.body.dataset.pageKind,
      language: document.documentElement.lang,
      ...fields,
    };
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === "function") {
      const { event: name, ...parameters } = detail;
      window.gtag("event", name, parameters);
    } else {
      window.dataLayer.push(detail);
    }
    window.dispatchEvent(new CustomEvent("duotomove:analytics", { detail }));
  };

  const videos = [...document.querySelectorAll("[data-video-player] video")];
  const stopAll = (except) => {
    videos.forEach((video) => {
      if (video !== except) video.pause();
    });
  };

  document.querySelectorAll("[data-video-player]").forEach((player) => {
    const video = player.querySelector("video");
    const button = player.querySelector("[data-play]");
    const poster = player.querySelector(".video-poster");
    const message = player.closest("figure").querySelector(".media-error");
    const showError = () => {
      message.textContent = player.dataset.error;
      message.hidden = false;
    };

    button.addEventListener("click", async () => {
      stopAll(video);
      message.hidden = true;
      if (!video.getAttribute("src")) {
        video.src = video.dataset.src;
        video.load();
      }
      video.hidden = false;
      poster.hidden = true;
      button.hidden = true;
      video.focus();
      try {
        await video.play();
      } catch (error) {
        // Navigating away during load rejects play() with AbortError.
        if (error.name !== "AbortError") showError();
      }
    });

    video.addEventListener("play", () => {
      stopAll(video);
      message.hidden = true;
      track("video_play", { move_number: player.dataset.move });
    });
    video.addEventListener("ended", () => {
      track("video_complete", { move_number: player.dataset.move });
    });
    video.addEventListener("error", showError);
  });

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    if (link.dataset.analytics) {
      track(link.dataset.analytics, {
        ...(link.dataset.move ? { move_number: link.dataset.move } : {}),
        link_type:
          link.protocol === "mailto:"
            ? "email"
            : link.hostname === location.hostname
              ? "internal"
              : "external",
      });
    }
    if (
      link.origin === location.origin &&
      link.pathname !== location.pathname &&
      !link.target &&
      !event.metaKey &&
      !event.ctrlKey
    ) {
      stopAll();
    }
  });
  window.addEventListener("pagehide", () => stopAll());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
  });
  track(
    "campaign_view",
    document.body.dataset.moveNumber
      ? { move_number: document.body.dataset.moveNumber }
      : {},
  );
})();
