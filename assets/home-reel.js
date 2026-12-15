(() => {
  const stage = document.querySelector("[data-reel]");
  const slides = [...stage.querySelectorAll("video")];
  const toggle = stage.querySelector("[data-reel-toggle]");

  let current = 0;
  let showing = false;
  let wantsPlayback = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let attempt = null;

  function syncButton(playing) {
    toggle.toggleAttribute("data-reel-paused", !playing);
    toggle.setAttribute("aria-label", playing ? "영상 일시정지" : "영상 재생");
  }

  function homeIsVisible() {
    return !document.hidden && stage.getClientRects().length > 0;
  }

  function pauseReel() {
    attempt = null;
    slides.forEach(video => video.pause());
    syncButton(false);
  }

  function loadSlide(video) {
    if (!video.getAttribute("src")) {
      video.muted = true;
      video.src = video.dataset.src;
    }
  }

  async function playSlide(index) {
    if (!wantsPlayback || !homeIsVisible()) return;

    const request = {};
    attempt = request;
    const video = slides[index];
    const previous = slides[current];
    loadSlide(video);

    try {
      await video.play();
      if (attempt !== request) return;

      if (showing && previous !== video) {
        previous.className = "is-leaving";
        video.className = "is-current is-entering";
        setTimeout(() => {
          if (previous.className === "is-leaving") {
            previous.className = "";
            previous.currentTime = 0;
          }
        }, 430);
      } else {
        video.className = "is-current";
      }
      current = index;
      showing = true;
      syncButton(true);
      loadSlide(slides[(index + 1) % slides.length]);
    } catch {
      if (attempt === request) {
        wantsPlayback = false;
        pauseReel();
      }
    } finally {
      if (attempt === request) attempt = null;
    }
  }

  function resumeReel() {
    if (!homeIsVisible()) {
      pauseReel();
      return;
    }
    if (wantsPlayback && !attempt && slides[current].paused) {
      const index = slides[current].ended ? (current + 1) % slides.length : current;
      void playSlide(index);
    }
  }

  slides.forEach((video, index) => {
    video.addEventListener("ended", () => {
      if (current === index) void playSlide((index + 1) % slides.length);
    });
  });

  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    if (toggle.hasAttribute("data-reel-paused")) {
      wantsPlayback = true;
      const index = slides[current].ended ? (current + 1) % slides.length : current;
      void playSlide(index);
    } else {
      wantsPlayback = false;
      pauseReel();
    }
  });

  window.addEventListener("hashchange", () => {
    if (location.hash === "#courses" || location.hash === "#about") {
      window.scrollTo(0, 0);
    }
    resumeReel();
  });
  document.addEventListener("visibilitychange", resumeReel);
  window.addEventListener("pagehide", pauseReel);
  window.addEventListener("pageshow", resumeReel);

  resumeReel();
})();
