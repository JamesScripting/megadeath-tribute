/* ============================================================
   History — scroll-driven time-travel interface
   ============================================================ */

const rootEl = document.documentElement;
const headerEl = document.querySelector(".chrono-header");
const heroEl = document.querySelector(".chrono-hero");
const entries = Array.from(document.querySelectorAll(".time-entry"));
const jumpButtons = Array.from(document.querySelectorAll("[data-jump]"));
const warpFill = document.querySelector("[data-warp-bar]");
const hud = document.querySelector(".chrono-hud");
const hudYear = document.querySelector("[data-hud-year]");
const hudIndex = document.querySelector("[data-hud-index]");
const hudDots = document.querySelector("[data-hud-dots]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (headerEl) {
  const syncHeaderHeight = () => {
    rootEl.style.setProperty("--header-h", `${headerEl.offsetHeight}px`);
  };

  syncHeaderHeight();
  window.addEventListener("resize", syncHeaderHeight, { passive: true });

  if (document.fonts?.ready) {
    document.fonts.ready.then(syncHeaderHeight).catch(() => {});
  }
}

/* ---------- HUD dots ---------- */

const dots = entries.map(() => {
  if (!hudDots) return null;

  const dot = document.createElement("span");
  dot.className = "hud-dot";
  dot.setAttribute("aria-hidden", "true");
  hudDots.appendChild(dot);
  return dot;
});

/* ---------- Reveal cards as they enter the viewport ---------- */

if (entries.length) {
  if (reduceMotion || !("IntersectionObserver" in window)) {
    entries.forEach((entry) => entry.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (observed) => {
        observed.forEach((item) => {
          if (!item.isIntersecting) return;
          item.target.classList.add("is-visible");
          revealObserver.unobserve(item.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
    );

    entries.forEach((entry) => revealObserver.observe(entry));
  }
}

/* ---------- Scroll progress, active waypoint, HUD ---------- */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

let activeId = null;
let ticking = false;

function setActiveEntry(entry) {
  if (!entry || entry.id === activeId) return;

  activeId = entry.id;
  const year = Number(entry.dataset.year);
  const index = Number(entry.dataset.index);

  entries.forEach((item) => item.classList.toggle("is-active", item === entry));
  dots.forEach((dot, dotIndex) => {
    dot?.classList.toggle("is-active", entries[dotIndex] === entry);
  });

  if (hudYear) hudYear.textContent = entry.dataset.year;
  if (hudIndex) {
    hudIndex.textContent = `Stop ${String(index).padStart(2, "0")} / ${String(
      entries.length
    ).padStart(2, "0")}`;
  }

  let activeButton = jumpButtons[0];
  jumpButtons.forEach((button) => {
    if (Number(button.dataset.jump) <= year) activeButton = button;
  });

  jumpButtons.forEach((button) => {
    const isActive = button === activeButton;
    button.classList.toggle("is-active", isActive);
    if (isActive) {
      button.setAttribute("aria-current", "true");
    } else {
      button.removeAttribute("aria-current");
    }
  });
}

function updateTimeline() {
  ticking = false;

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? clamp(window.scrollY / scrollable, 0, 1) : 0;

  if (warpFill) {
    warpFill.style.transform = `scaleX(${progress.toFixed(4)})`;
  }

  if (heroEl && hud) {
    const showHud = heroEl.getBoundingClientRect().bottom < window.innerHeight * 0.55;
    hud.classList.toggle("is-live", showHud);
  }

  const marker = window.innerHeight * 0.42;
  let current = entries[0];

  for (const entry of entries) {
    if (entry.getBoundingClientRect().top <= marker) {
      current = entry;
    } else {
      break;
    }
  }

  setActiveEntry(current);
}

function requestUpdate() {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(updateTimeline);
}

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", requestUpdate, { passive: true });

updateTimeline();

/* ---------- Year jump navigation ---------- */

jumpButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(`stop-${button.dataset.jump}`);
    if (!target) return;

    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  });
});
