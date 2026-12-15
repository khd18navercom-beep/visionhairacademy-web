const viewer = document.querySelector(".photo-viewer");
const cards = Array.from(document.querySelectorAll("#guide .guide-grid a"));
const photo = viewer.querySelector("[data-photo]");
const count = viewer.querySelector("[data-count]");
const previous = viewer.querySelector("[data-prev]");
const next = viewer.querySelector("[data-next]");
let current = 0;
let opener;
let touchStart;

function showPhoto(index) {
  current = Math.max(0, Math.min(cards.length - 1, index));
  photo.src = cards[current].href;
  photo.alt = cards[current].querySelector("img").alt;
  count.textContent = `${current + 1} / ${cards.length}`;
  previous.setAttribute("aria-disabled", String(current === 0));
  next.setAttribute("aria-disabled", String(current === cards.length - 1));
}

if (typeof viewer.showModal === "function") {
  cards.forEach((card, index) => {
    card.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = card;
      showPhoto(index);
      viewer.showModal();
    });
  });
  viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => opener?.focus({ preventScroll: true }));
  previous.addEventListener("click", () => showPhoto(current - 1));
  next.addEventListener("click", () => showPhoto(current + 1));
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(current + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  photo.addEventListener("touchstart", (event) => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  photo.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touchStart.clientX;
    const dy = end.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      showPhoto(current + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });
  photo.addEventListener("touchcancel", () => { touchStart = null; });
}

const videos = Array.from(document.querySelectorAll(".startup-motion-card video"));
const motionToggle = document.querySelector("[data-motion-toggle]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (videos.length && "IntersectionObserver" in window) {
  const visible = new Set();
  let enabled = !reducedMotion.matches;
  motionToggle.hidden = false;

  function updatePlayback() {
    motionToggle.textContent = enabled ? "영상 멈추기" : "영상 재생";
    videos.forEach((video) => {
      if (enabled && visible.has(video) && !viewer.open && !document.hidden) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    });
    updatePlayback();
  });

  videos.forEach((video) => {
    video.muted = true;
    video.addEventListener("playing", () => video.classList.add("is-playing"));
    for (const event of ["pause", "error"]) {
      video.addEventListener(event, () => video.classList.remove("is-playing"));
    }
    observer.observe(video);
  });
  motionToggle.addEventListener("click", () => {
    enabled = !enabled;
    updatePlayback();
  });
  reducedMotion.addEventListener("change", ({ matches }) => {
    enabled = !matches;
    updatePlayback();
  });
  cards.forEach((card) => card.addEventListener("click", updatePlayback));
  viewer.addEventListener("close", updatePlayback);
  document.addEventListener("visibilitychange", updatePlayback);
  updatePlayback();
}
